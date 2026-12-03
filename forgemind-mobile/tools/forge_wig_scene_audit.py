"""Reopen final scenes and independently audit saved review structure."""
import bpy,pathlib,json
APP=pathlib.Path(__file__).resolve().parents[1]
paths=json.loads((APP/'tools/forge_paths.json').read_text());rows=[]
for gender in ('Male','Female'):
    file=(APP/paths['wigOutputs'][gender.lower()]/f'Wigs_V2_{gender}_Final.blend').resolve()
    bpy.ops.wm.open_mainfile(filepath=str(file));bpy.context.view_layer.update()
    roots=[o for o in bpy.context.scene.objects if o.type=='EMPTY' and o.name.startswith('Wig_')]
    body=bpy.data.objects['Body']
    row=dict(gender=gender,file=str(file),roots=[dict(name=o.name,bone=o.parent_bone,
        worldIdentityError=max(abs(o.matrix_world[i][j]-(1 if i==j else 0)) for i in range(4) for j in range(4)),
        hidden=o.hide_get(),children=len(o.children)) for o in roots],
        bodyLocked=body.hide_select,rest=body.find_armature().data.pose_position=='REST',
        generatorEmbedded=any(t.name.startswith('wig_template') for t in bpy.data.texts))
    row['pass']=len(roots)==5 and row['bodyLocked'] and row['rest'] and row['generatorEmbedded'] and all(r['bone']=='head' and r['children']==5 and r['worldIdentityError']<1e-5 for r in row['roots'])
    rows.append(row)
out=APP/'docs/evidence/wig-template/final-scenes-audit.json'
if out.exists():raise FileExistsError(out)
out.write_text(json.dumps(rows,indent=2)+'\n')
assert all(r['pass'] for r in rows),rows
print('WIG_SCENES two reopened; five roots each; head-parented identity frame; locked rest reference')
