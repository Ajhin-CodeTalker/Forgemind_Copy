"""Construct simple draft shells from verified bodies. New sources/exports only."""
import bpy, pathlib, json, math, sys
from mathutils import Vector
from mathutils.bvhtree import BVHTree
app=pathlib.Path(__file__).resolve().parents[1]
paths=json.loads((app/'tools/forge_paths.json').read_text())
cfg=json.loads((app/'tools/forge_new_garments.json').read_text())
attempt=int(sys.argv[sys.argv.index('--')+1]) if '--' in sys.argv else 1
offset=cfg['clearanceMM'][attempt-1]/1000
report=[]
for gender in ['male','female']:
    proper=gender.title()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(app/paths['appBodies']/f'3D_Model_{proper}_V2_rigged.glb'))
    bpy.context.view_layer.update()
    contract=json.loads((app/paths['appBodies']/f'3D_Model_{proper}_V2_contract.json').read_text())
    body=bpy.data.objects[contract['body_node']]
    deps=bpy.context.evaluated_depsgraph_get(); evaluated=body.evaluated_get(deps)
    mesh=evaluated.to_mesh(); verts=[body.matrix_world@v.co for v in mesh.vertices]
    faces=[list(p.vertices) for p in mesh.polygons]
    normals=[(body.matrix_world.to_3x3()@v.normal).normalized() for v in mesh.vertices]
    height=max(v.z for v in verts)-min(v.z for v in verts)
    bvh=BVHTree.FromPolygons(verts,faces)
    bounds=[min(v.y for v in verts),max(v.y for v in verts)]
    contract=json.loads((app/paths['appBodies']/f'3D_Model_{proper}_V2_contract.json').read_text())
    bones={b['name']:b for b in contract['bones']}
    primary=bpy.data.materials.new(cfg['primaryMaterial']);primary.diffuse_color=cfg['primaryColor']
    trim=bpy.data.materials.new(cfg['trimMaterial']);trim.diffuse_color=cfg['trimColor']
    built=[]
    for name,rule in cfg['pieces'].items():
        low,high=[height*x for x in rule['range']]; mode=rule['mode']
        vv=[];ff=[]
        if mode=='cape':
            width=(max(v.x for v in verts)-min(v.x for v in verts))*rule['widthFraction']
            back=bounds[1]+rule['backGapMM']/1000
            vv=[(-width/2,back,high),(width/2,back,high),(-width*0.65,back+offset,low),(width*0.65,back+offset,low)]
            ff=[(0,2,1),(1,2,3)]
        elif mode=='collar':
            neck=Vector(bones['neck']['head'])
            neckverts=[v for v in verts if abs(v.z-neck.z)<offset*2]
            if not neckverts:raise RuntimeError('No neck slice')
            rx=max(abs(v.x-neck.x) for v in neckverts)+offset
            ry=max(abs(v.y-neck.y) for v in neckverts)+offset
            count=cfg['segments']
            for z in [low,high]:
                for i in range(count):
                    angle=2*math.pi*i/count
                    vv.append((neck.x+rx*math.cos(angle),neck.y+ry*math.sin(angle),z))
            for i in range(count):
                j=(i+1)%count
                # Open front gap.
                if math.sin(2*math.pi*i/count)<-0.8:continue
                ff.append((i,j,j+count,i+count))
        else:
            selected=[i for i,v in enumerate(verts) if low<=v.z<=high]
            remap={i:j for j,i in enumerate(selected)}
            for i in selected:
                q=verts[i]+normals[i]*offset
                if mode=='baggy':
                    center=Vector(bones['thigh.L' if q.x>0 else 'thigh.R']['head'])
                    direction=Vector((q.x-center.x,q.y-center.y,0))
                    if direction.length: q+=direction.normalized()*rule['volumeMM']/1000
                if mode=='coat' and q.z<height*0.55:
                    direction=Vector((q.x,q.y,0))
                    if direction.length:q+=direction.normalized()*rule['flareMM']/1000*(height*0.55-q.z)/(height*0.25)
                vv.append(tuple(q))
            ff=[tuple(remap[i] for i in f) for f in faces if all(i in remap for i in f)]
        data=bpy.data.meshes.new(name);data.from_pydata(vv,[],ff);data.update()
        obj=bpy.data.objects.new(name,data);bpy.context.collection.objects.link(obj)
        obj.data.materials.append(primary)
        if mode=='cape':
            obj.data.materials.append(trim)
            obj.data.polygons[-1].material_index=1
        built.append(obj)
        bpy.ops.object.select_all(action='DESELECT');obj.select_set(True);bpy.context.view_layer.objects.active=obj
        target=app/paths['garmentNew']/f'attempt-{attempt}'/proper/f'{name}_{proper}.glb'
        target.parent.mkdir(parents=True,exist_ok=True)
        if target.exists():raise RuntimeError('Never overwrite existing new asset: '+str(target))
        bpy.ops.export_scene.gltf(filepath=str(target),export_format='GLB',use_selection=True,export_apply=True,export_yup=True,export_animations=False)
        report.append({'gender':gender,'name':name,'attempt':attempt,'vertices':len(vv),'faces':len(ff),'file':str(target),'draft':True})
    evaluated.to_mesh_clear()
    for o in bpy.context.scene.objects:
        if o not in built:o.hide_select=True;o.hide_render=True
    source=app/paths['garmentWorking'][gender]/f'New_Garments_V2_{proper}_attempt{attempt}.blend'
    if source.exists():raise RuntimeError('Never overwrite source: '+str(source))
    bpy.ops.wm.save_as_mainfile(filepath=str(source))
out=app/paths['evidence'];out.mkdir(parents=True,exist_ok=True)
(out/f'new-construction-{attempt}.json').write_text(json.dumps(report,indent=2))
print('NEW_GARMENTS',len(report),'drafts, attempt',attempt)
