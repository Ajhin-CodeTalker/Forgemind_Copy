"""Read-only C0 audit. No source saves, rig execution, or exports."""
import bpy, json, pathlib, hashlib
from mathutils import Vector

APP = pathlib.Path(__file__).resolve().parents[1]
ROOT = APP.parent
PATHS = json.loads((APP / 'tools/forge_paths.json').read_text())
BODY = json.loads((APP / 'tools/forge_body_config.json').read_text())
OUT = APP / 'docs/evidence/wig-template'
OUT.mkdir(parents=True, exist_ok=True)

def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()

def describe(o):
    o.data.calc_loop_triangles() if o.type == 'MESH' else None
    return dict(name=o.name, type=o.type, origin=list(o.matrix_world.translation),
                rotation=list(o.rotation_euler), scale=list(o.scale),
                parent=o.parent.name if o.parent else None, parentType=o.parent_type,
                parentBone=o.parent_bone, tris=len(o.data.loop_triangles) if o.type == 'MESH' else None,
                materials=[m.name if m else None for m in o.data.materials] if o.type == 'MESH' else [])

report = {'sources': [], 'oldGlbs': [], 'references': [], 'blender': bpy.app.version_string}
for gender, source in BODY['sources'].items():
    p = ROOT / source['blend']
    before = sha(p)
    bpy.ops.wm.open_mainfile(filepath=str(p))
    body = bpy.data.objects['Body']
    arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE' and 'head' in o.data.bones)
    arm.data.pose_position = 'REST'
    bpy.context.view_layer.update()
    head = arm.data.bones['head']
    group = body.vertex_groups.get('head')
    vertices = [body.matrix_world @ v.co for v in body.data.vertices
                if group and any(g.group == group.index and g.weight > .5 for g in v.groups)]
    evaluated = body.evaluated_get(bpy.context.evaluated_depsgraph_get())
    mesh = evaluated.to_mesh()
    world = [evaluated.matrix_world @ v.co for v in mesh.vertices]
    evaluated.to_mesh_clear()
    lo = [min(v[i] for v in vertices) for i in range(3)] if vertices else None
    hi = [max(v[i] for v in vertices) for i in range(3)] if vertices else None
    row = dict(gender=gender, file=source['blend'], sha256Before=before,
               headBoneHead=list(arm.matrix_world @ head.head_local),
               headBoneTail=list(arm.matrix_world @ head.tail_local),
               neckBoneHead=list(arm.matrix_world @ arm.data.bones['neck'].head_local),
               headWeightedBounds=[lo,hi], headWeightedVertices=len(vertices),
               bodyBounds=[[min(v[i] for v in world) for i in range(3)], [max(v[i] for v in world) for i in range(3)]],
               bones=[b.name for b in arm.data.bones],
               oldWigs=[describe(o) for o in bpy.data.objects if 'wig' in o.name.lower()],
               rigText=source['text'], rigUsesHead='head' in bpy.data.texts[source['text']].as_string(),
               sha256After=sha(p))
    report['sources'].append(row)
    folder = (APP / PATHS['wigReferences'][gender.lower()]).resolve()
    for image in sorted(folder.glob('*.png')):
        report['references'].append(dict(file=str(image.relative_to(ROOT)), sha256=sha(image), viewed=True))

for p in sorted((APP / 'assets/models/garments').rglob('*')):
    if p.suffix.lower() != '.glb' or 'wig' not in p.name.lower():
        continue
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(p))
    report['oldGlbs'].append(dict(file=str(p.relative_to(APP)), sha256=sha(p), objects=[describe(o) for o in bpy.context.scene.objects]))

report['app'] = {
    'viewer': 'src/components/V2CostumeDemo.tsx',
    'builder': 'src/utils/costumeBuilder.ts',
    'selectionAndColor': 'src/data/costumePieces.json; costume state passed into V2CostumeDemo',
    'attachmentUtility': 'src/utils/attachToBone.ts',
    'note': 'Current V2 viewer builds a rigid body-region wig via buildCostumePiece; old GLB catalog assets are separate. Head contract supports head bone attachment.'
}
(OUT / 'recon.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
print('WIG_RECON', [(r['gender'], r['headWeightedVertices'], r['headWeightedBounds']) for r in report['sources']], 'old GLBs', len(report['oldGlbs']))
