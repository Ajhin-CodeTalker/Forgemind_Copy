"""Reset/verify/export using the exact embedded rig script, without saving blends.

Default is inspection only. Pass -- --export to back up and replace source exports.
All exporter calls are guarded by verify ALL PASS and independent rest-pose checks.
"""
import bpy, pathlib, json, io, contextlib, hashlib, shutil, datetime, math, sys
from mathutils import Vector

root = pathlib.Path(__file__).resolve().parents[2]
cfg = json.loads(pathlib.Path(__file__).with_name('forge_body_config.json').read_text())
out = root / 'forgemind-mobile/docs/evidence/body-reexport'
out.mkdir(parents=True, exist_ok=True)
do_export = '--export' in sys.argv
stamp = datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%SZ')
rows = []
def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

for gender, source in cfg['sources'].items():
    path = root / source['blend']
    bpy.ops.wm.open_mainfile(filepath=str(path))
    code = bpy.data.texts[source['text']].as_string()
    ns = {'__name__': 'forge_embedded_rig'}
    exec(compile(code, source['text'], 'exec'), ns)
    # Resolve Body explicitly: source scenes contain garments too.
    ns.update(GENDER=gender.lower(), MESH_NAME='Body', OUT_DIR=str(path.parent))
    arm = ns['get_armature']()
    before = [{'name': b.name, 'rotation': list(b.rotation_euler), 'location': list(b.location), 'scale': list(b.scale)} for b in arm.pose.bones]
    log = io.StringIO()
    with contextlib.redirect_stdout(log):
        ns['STAGE'] = 'reset_pose'
        ns['STAGES']['reset_pose']()
        bpy.context.view_layer.update()
        ns['STAGE'] = 'verify'
        verified = ns['STAGES']['verify']()
    bones = []
    for b in arm.pose.bones:
        expected = cfg['expectedDirections'].get(b.name)
        direction = (b.tail - b.head).normalized()
        bones.append({'name': b.name, 'location': list(b.location), 'scale': list(b.scale),
                      'rotationQuaternion': list(b.rotation_euler.to_quaternion()),
                      'basisIdentityError': max(abs(b.matrix_basis[i][j] - (1 if i == j else 0)) for i in range(4) for j in range(4)),
                      'restHead': list(arm.matrix_world @ b.bone.head_local),
                      'restTail': list(arm.matrix_world @ b.bone.tail_local),
                      'poseHead': list(arm.matrix_world @ b.head),
                      'poseTail': list(arm.matrix_world @ b.tail),
                      'expectedDirection': expected,
                      'directionAngleDegrees': math.degrees(direction.angle(Vector(expected))) if expected else None})
    pose_ok = all(b['basisIdentityError'] <= cfg['tolerance']['pose'] for b in bones)
    limb_ok = all(b['directionAngleDegrees'] is None or b['directionAngleDegrees'] <= cfg['tolerance']['limbAngleDegrees'] for b in bones)
    row = {'gender': gender, 'source': source, 'sourceBlendHashBefore': digest(path), 'beforePose': before,
           'scriptVerifyAllPass': verified, 'poseIdentityPass': pose_ok, 'limbDirectionPass': limb_ok,
           'bones': bones, 'exported': False, 'backups': []}
    if do_export and verified and pose_ok and limb_ok:
        stem = f'3D_Model_{gender}_V2'
        for suffix in ('_rigged.glb', '_contract.json'):
            target = path.parent / (stem + suffix)
            if target.exists():
                backup = target.with_name(target.stem + '_backup_' + stamp + target.suffix)
                if backup.exists():
                    raise RuntimeError('Backup already exists: ' + str(backup))
                shutil.copy2(target, backup)
                row['backups'].append({'original': str(target.relative_to(root)), 'backup': str(backup.relative_to(root)), 'sha256': digest(backup)})
        with contextlib.redirect_stdout(log):
            ns['STAGE'] = 'export'
            ns['STAGES']['export']()
        row['exported'] = True
        row['outputHash'] = digest(path.parent / (stem + '_rigged.glb'))
    row['sourceBlendHashAfter'] = digest(path)
    row['sourceBlendUntouched'] = row['sourceBlendHashAfter'] == row['sourceBlendHashBefore']
    (out / (gender.lower() + '-stages.txt')).write_text(log.getvalue(), encoding='utf-8')
    rows.append(row)
    (out / ('export.json' if do_export else 'preflight.json')).write_text(json.dumps(rows, indent=2), encoding='utf-8')
    print('FORGE_BODY', gender, 'verify', verified, 'pose', pose_ok, 'limbs', limb_ok, 'exported', row['exported'])
