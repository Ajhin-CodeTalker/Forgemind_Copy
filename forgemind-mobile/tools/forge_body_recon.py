"""Read-only Blender source inspection. Never saves source blend files."""
import bpy, json, pathlib, sys

root = pathlib.Path(__file__).resolve().parents[2]
out = root / 'forgemind-mobile/docs/evidence/body-reexport'
out.mkdir(parents=True, exist_ok=True)
rows = []
for gender in ('Male', 'Female'):
    folder = root / 'forgemind-ai/chracters_datasets' / (gender + '_3D_Model')
    candidates = [folder / ('3D_Model_' + gender + '_V2.blend')]
    if gender == 'Female':
        candidates += [folder / '3D_Model_Female_V2_Verify_Tested_Working.blend', folder / '3D_Model_Female_V2_Bind.blend']
    for path in candidates:
        bpy.ops.wm.open_mainfile(filepath=str(path))
        row = {'file': str(path.relative_to(root)), 'gender': gender,
               'objects': [{'name': o.name, 'type': o.type, 'bones': len(o.data.bones) if o.type == 'ARMATURE' else None} for o in bpy.data.objects], 'texts': []}
        for t in bpy.data.texts:
            code = t.as_string()
            match = 'reset_pose' in code and 'STAGE' in code
            row['texts'].append({'name': t.name, 'length': len(code), 'rig_candidate': match})
            if match:
                target = out / (path.stem + '_' + pathlib.Path(t.name).name + '.py')
                target.write_text(code, encoding='utf-8')
        rows.append(row)
(out / 'source-recon.json').write_text(json.dumps(rows, indent=2), encoding='utf-8')
print('FORGE_RECON', [(r['file'], [(t['name'], t['rig_candidate']) for t in r['texts']]) for r in rows])
