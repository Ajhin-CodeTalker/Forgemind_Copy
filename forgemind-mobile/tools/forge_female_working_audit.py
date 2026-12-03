import bpy,json,pathlib
app=pathlib.Path(__file__).resolve().parents[1]
paths=json.loads((app/'tools/forge_paths.json').read_text())
folder=app/paths['garmentWorking']['female']
source=folder/'3D_Model_Female_V2_Garments.blend'
bpy.ops.wm.open_mainfile(filepath=str(source))
rows=[{'name':o.name,'type':o.type,'modifiers':[{'type':m.type,'target':m.object.name if m.type=='ARMATURE' and m.object else None} for m in o.modifiers], 'vertexGroups':len(o.vertex_groups)} for o in bpy.data.objects if o.type=='MESH']
out=app/paths['evidence']/'female-working-audit.json'
out.write_text(json.dumps({'source':str(source),'objects':rows,'saved':False,'comparison':'Working mesh modifier/group metadata only. Exported original GLB skins and WEIGHTS_0 separately measured in fit/*.json. Modifier linkage is not exported skinning.'},indent=2))
print('FEMALE_WORKING_AUDIT',len(rows))
