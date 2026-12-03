"""Wigs V2: procedural FIRST DRAFTS; never learns; never overwrites an asset.

Scripting tab: open this text, set CONFIG appRoot if __file__ unavailable,
change STAGE and CONFIG preset; run. Headless: blender -b --python <this> --
--app-root <mobile root> --stage template --gender Male --preset <json>.
All artistic/fit values are data in wig_config.json and the preset.
"""
import bpy, math, json, pathlib, sys, argparse, hashlib
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

CONFIG = {'appRoot': '', 'config': 'tools/wigs/wig_config_attempt2.json', 'preset': 'tools/wigs/preset_template_attempt2.json'}
STAGE = 'recon'  # recon | template | apply | check | export

def arguments():
    p=argparse.ArgumentParser()
    p.add_argument('--app-root', default=CONFIG['appRoot'])
    p.add_argument('--stage', default=STAGE, choices=['recon','template','apply','check','export'])
    p.add_argument('--gender', default='Male', choices=['Male','Female'])
    p.add_argument('--preset', default=CONFIG['preset'])
    p.add_argument('--config', default=CONFIG['config'])
    p.add_argument('--attempt', type=int, default=0)
    p.add_argument('--render', action='store_true')
    argv=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
    return p.parse_args(argv)

def read(p): return json.loads(p.read_text(encoding='utf-8'))
def write_new(p, data):
    if p.exists(): raise FileExistsError('Never overwrite: '+str(p))
    p.parent.mkdir(parents=True,exist_ok=True)
    p.write_text(json.dumps(data,indent=2)+'\n',encoding='utf-8')
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()

def validate(preset, schema):
    # Blender does not ship jsonschema. Validate this schema's supported keywords.
    def visit(value, rule, path):
        types={'object':dict,'array':list,'string':str,'number':(int,float),'integer':int}
        if 'type' in rule and (not isinstance(value,types[rule['type']]) or isinstance(value,bool)):
            raise ValueError(path+' invalid type')
        if 'enum' in rule and value not in rule['enum']: raise ValueError(path+' invalid enum')
        if 'const' in rule and value!=rule['const']: raise ValueError(path+' invalid const')
        if isinstance(value,dict):
            for key in rule.get('required',[]):
                if key not in value: raise ValueError(path+' missing '+key)
            for key,v in value.items():
                if key not in rule.get('properties',{}) and rule.get('additionalProperties') is False: raise ValueError(path+' unknown '+key)
                visit(v,rule.get('properties',{}).get(key,{}),path+'.'+key)
        elif isinstance(value,list):
            if len(value)<rule.get('minItems',0) or len(value)>rule.get('maxItems',math.inf): raise ValueError(path+' item count')
            for i,v in enumerate(value): visit(v,rule.get('items',{}),path+str(i))
        elif isinstance(value,(int,float)):
            if not math.isfinite(value) or value<rule.get('minimum',-math.inf) or value>rule.get('maximum',math.inf): raise ValueError(path+' range')
        elif isinstance(value,str) and 'pattern' in rule:
            import re
            if not re.search(rule['pattern'],value): raise ValueError(path+' pattern')
    visit(preset,schema,'preset')

def source_reference(app, paths, bodycfg, gender, cfg):
    source=app.parent/bodycfg['sources'][gender]['blend']
    before=sha(source)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    with bpy.data.libraries.load(str(source),link=False) as (src,dst):
        dst.objects=list(src.objects)
    for obj in dst.objects:
        if obj: bpy.context.scene.collection.objects.link(obj)
    body=bpy.data.objects[cfg['names']['body']]
    arm=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE' and cfg['names']['bone'] in o.data.bones)
    # Rest reference only. No source pose/export is changed or saved.
    arm.data.pose_position='REST'
    bpy.context.view_layer.update()
    deps=bpy.context.evaluated_depsgraph_get()
    evaluated=body.evaluated_get(deps)
    mesh=evaluated.to_mesh()
    mesh.calc_loop_triangles()
    verts=[evaluated.matrix_world@v.co for v in mesh.vertices]
    tris=[tuple(t.vertices) for t in mesh.loop_triangles]
    evaluated.to_mesh_clear()
    bvh=BVHTree.FromPolygons(verts,tris,all_triangles=True)
    group=body.vertex_groups[cfg['names']['bone']]
    head=[body.matrix_world@v.co for v in body.data.vertices if any(g.group==group.index and g.weight>cfg['landmarks']['headWeightMinimum'] for g in v.groups)]
    lo=Vector([min(v[i] for v in head) for i in range(3)])
    hi=Vector([max(v[i] for v in head) for i in range(3)])
    center=(lo+hi)/2
    radius=(hi-lo)/2
    bone=arm.data.bones[cfg['names']['bone']]
    landmarks=dict(center=list(center),radius=list(radius),bounds=[list(lo),list(hi)],
                   hairline=lo.z+(hi.z-lo.z)*cfg['landmarks']['hairlineHeightFraction'],
                   ears=lo.z+(hi.z-lo.z)*cfg['landmarks']['earHeightFraction'],
                   jaw=lo.z+(hi.z-lo.z)*cfg['landmarks']['jawHeightFraction'],
                   neck=list(arm.matrix_world@arm.data.bones['neck'].head_local),
                   headMatrix=[list(row) for row in arm.matrix_world@bone.matrix_local])
    reference=bpy.data.collections.new('Reference_REST_locked')
    bpy.context.scene.collection.children.link(reference)
    for obj in list(bpy.context.scene.objects):
        if obj not in (body,arm):
            bpy.data.objects.remove(obj,do_unlink=True)
        else:
            for c in list(obj.users_collection): c.objects.unlink(obj)
            reference.objects.link(obj)
            obj.hide_select=True
            obj.hide_render=obj==arm
            obj.display_type='SOLID'
            obj.color=cfg['render']['referenceColor']
    mat=bpy.data.materials.new('Reference_Grey_translucent')
    mat.diffuse_color=cfg['render']['referenceColor']
    body.data.materials.clear()
    body.data.materials.append(mat)
    return dict(body=body,arm=arm,bvh=bvh,center=center,radius=radius,landmarks=landmarks,
                source=str(source),hash=before)

def inside(bvh,p,cfg):
    votes=0
    eps=cfg['gate']['rayEpsilon']
    for direction in cfg['gate']['rayDirections']:
        d=Vector(direction).normalized()
        origin=p.copy(); hits=0
        while True:
            loc,normal,index,distance=bvh.ray_cast(origin,d)
            if loc is None: break
            hits+=1; origin=loc+d*eps
            if hits>100: raise RuntimeError('Ray intersection iteration limit')
        votes+=hits%2
    return votes>=2

def safe_point(ref,p,cfg):
    loc,n,idx,gap=ref['bvh'].find_nearest(p)
    # Signed nearest normal handles smooth surface projection; independent ray vote
    # in CHECK catches disagreements. Two bounded projection passes, no retry loop.
    for _ in range(2):
        if (p-loc).dot(n)<0 or gap<cfg['mesh']['projectionGap']:
            p=loc+n*cfg['mesh']['projectionGap']
            loc,n,idx,gap=ref['bvh'].find_nearest(p)
    return p

def surface(ref,theta,phi,offset,cfg):
    d=Vector((math.sin(theta)*math.sin(phi),-math.sin(theta)*math.cos(phi),math.cos(theta)))
    # Ellipsoid based on measured head geometry; never image coordinates.
    return ref['center']+Vector([d[i]*ref['radius'][i] for i in range(3)])+d*offset

def object_mesh(name,verts,faces,weights,collection,root,material,cfg):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces); mesh.update()
    obj=bpy.data.objects.new(name,mesh); collection.objects.link(obj)
    obj.parent=root; obj.data.materials.append(material)
    group=obj.vertex_groups.new(name=cfg['names']['weightGroup'])
    for i,w in enumerate(weights): group.add([i],w,'REPLACE')
    for polygon in mesh.polygons: polygon.use_smooth=True
    # Preserves sway exactly through glTF vertex splits and importer verification.
    attr=mesh.attributes.new(name='_SWAY',type='FLOAT',domain='POINT')
    for i,w in enumerate(weights): attr.data[i].value=w
    return obj

def build(ref,preset,cfg,gender):
    names=cfg['names']; settings=cfg['mesh']; attr=preset['attributes']
    root=bpy.data.objects.new(names['root'].format(preset=preset['id'].title(),gender=gender),None)
    collection=bpy.data.collections.new(root.name)
    bpy.context.scene.collection.children.link(collection); collection.objects.link(root)
    root.parent=ref['arm']; root.parent_type='BONE'; root.parent_bone=names['bone']
    bpy.context.view_layer.update()
    root.matrix_world=Matrix.Identity(4)
    root['preset']=json.dumps(preset); root['labelStatus']='UNVERIFIED'; root['draft']=True
    material=bpy.data.materials.new(names['material']); material.diffuse_color=cfg['material']['color']
    material.use_nodes=True
    bsdf=material.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value=cfg['material']['color']
    bsdf.inputs['Roughness'].default_value=cfg['material']['roughness']
    verts=[];faces=[];weights=[]
    rows=settings['capRings']; cols=settings['capSegments']
    for r in range(rows+1):
        # Small finite polar radius avoids a ring of duplicate pole vertices.
        t=(r+1)/(rows+1)
        for c in range(cols):
            phi=2*math.pi*c/cols
            end=settings['capFrontPolar']+(settings['capBackPolar']-settings['capFrontPolar'])*(1-math.cos(phi))/2
            if abs(abs(math.sin(phi))-1)<settings['sideburnAzimuthWidth']:
                end=max(end,settings['capSideburnPolar'])
            p=surface(ref,t*end,phi,settings['capOffset'],cfg)
            verts.append(safe_point(ref,p,cfg));weights.append(0)
    for r in range(rows):
        for c in range(cols):
            a=r*cols+c;b=r*cols+(c+1)%cols
            faces.append((a,b,b+cols,a+cols))
    faces.append(tuple(reversed(range(cols))))
    objects=[object_mesh(names['cap'],verts,faces,weights,collection,root,material,cfg)]
    for layer in preset['layers']:
        verts=[];faces=[];weights=[]
        count=layer['lockCount']; n=settings['lengthSegments']; w=settings['widthSegments']
        for lock in range(count):
            frac=(lock+.5)/count
            phi=layer['azimuthStart']+(layer['azimuthEnd']-layer['azimuthStart'])*frac
            base=len(verts)
            for side in range(2):
                for row in range(n+1):
                    t=row/n
                    length=layer['length']*attr['overallLength']
                    theta=layer['rootPolar']+t*length*settings['lengthPolarScale']
                    spread=layer['spread']+layer['tilt']*t
                    if layer['name']=='Wig_Fringe' and attr['fringeType']=='center-parted':
                        spread+=(1 if phi>=0 else -1)*settings['centerPartSpread']*t
                    if attr['parting']=='left': spread+=settings['centerPartSpread']*t
                    if attr['parting']=='right': spread-=settings['centerPartSpread']*t
                    for col in range(w+1):
                        u=col/w*2-1
                        taper=layer['taper']
                        if attr['tipShape']=='blunt':taper=settings['bluntTipWidth']
                        if attr['tipShape']=='sharp':taper=settings['sharpTipWidth']
                        power=settings['roundTipPower'] if attr['tipShape']=='round' else settings['tipSoftPower']
                        width=layer['width']*max(taper,(1-t)**power)
                        angle=phi+spread+u*width/2
                        offset=layer['clearance']*attr['volume']+layer['rootOffset']
                        offset+=(1-u*u)*settings['ridge']
                        if attr['silhouette']=='spiky': offset+=t*t*ref['radius'].z*length
                        wave=math.sin(t*math.pi*settings['curlFrequency'])*layer['curl']*ref['radius'].x
                        if attr['silhouette'] in ('wavy','curly'): offset+=wave
                        offset+=(1 if side==0 else -1)*settings['thickness']/2
                        p=surface(ref,min(theta,settings['maxPolar']),angle,offset,cfg)
                        if theta>settings['maxPolar']:
                            p.z-=(theta-settings['maxPolar'])*ref['radius'].z*settings['hangScale']
                        if attr['structure'] in ('ponytail','twin-tails','bun') and layer['name']=='Wig_Back':
                            target=ref['center']+Vector((0,ref['radius'].y*(1+attr['volume']),0))
                            target.z=p.z
                            if attr['structure']=='twin-tails': target.x=math.copysign(ref['radius'].x,math.sin(phi))
                            if attr['structure']=='bun': target.z=ref['center'].z+ref['radius'].z
                            p=p.lerp(target,t*t)
                        verts.append(safe_point(ref,p,cfg));weights.append(t)
            stride=w+1; plane=(n+1)*stride
            for side in range(2):
                for row in range(n):
                    for col in range(w):
                        a=base+side*plane+row*stride+col
                        face=(a,a+1,a+1+stride,a+stride)
                        faces.append(face if side==0 else tuple(reversed(face)))
            for row in range(n):
                for col in (0,w):
                    a=base+row*stride+col
                    faces.append((a,a+stride,a+stride+plane,a+plane))
            for row in (0,n):
                for col in range(w):
                    a=base+row*stride+col
                    faces.append((a,a+plane,a+plane+1,a+1))
        objects.append(object_mesh(layer['name'],verts,faces,weights,collection,root,material,cfg))
    bpy.context.view_layer.update()
    return root,objects

def check(ref,objects,preset,cfg,gender):
    rows=[];allpoints=[]
    for obj in objects:
        obj.data.calc_loop_triangles()
        points=[obj.matrix_world@v.co for v in obj.data.vertices]
        gaps=[ref['bvh'].find_nearest(p)[3] for p in points]
        ins=sum(inside(ref['bvh'],p,cfg) for p in points)
        sway=[obj.data.attributes['_SWAY'].data[i].value for i in range(len(points))]
        rows.append(dict(name=obj.name,tris=len(obj.data.loop_triangles),vertices=len(points),insideVerts=ins,
                         minGap=min(gaps),swayMin=min(sway),swayMax=max(sway),
                         material=[m.name for m in obj.data.materials]))
        allpoints+=points
    tris=sum(r['tris'] for r in rows)
    checks=dict(triBudget=cfg['gate']['trianglesMin']<=tris<=cfg['gate']['trianglesMax'],
                insideVerts=sum(r['insideVerts'] for r in rows)==0,
                minimumGap=min(r['minGap'] for r in rows)>=cfg['gate']['minimumGap'],
                layers={r['name'].split('.')[0] for r in rows}==set(cfg['gate']['requiredLayers']),
                sway=all((r['swayMin']==0 and r['swayMax']==(0 if r['name'].startswith(cfg['names']['cap']) else 1)) for r in rows),
                material=all(r['material']==[cfg['names']['material']] for r in rows),
                headParent=all(o.parent.parent_bone==cfg['names']['bone'] for o in objects),
                bbox=max(p.x for p in allpoints)-min(p.x for p in allpoints)<=ref['radius'].x*2*cfg['gate']['bboxMaxHeadWidths'])
    return dict(id=preset['id'],gender=gender,status='ready' if all(checks.values()) else 'blocked',
                proceduralFirstDraft=True,labelStatus='UNVERIFIED',checks=checks,layers=rows,tris=tris,
                insideVerts=sum(r['insideVerts'] for r in rows),minGap=min(r['minGap'] for r in rows),
                landmarks=ref['landmarks'],sourceHashBefore=ref['hash'],sourceHashAfter=sha(pathlib.Path(ref['source'])),
                bbox=[[min(p[i] for p in allpoints) for i in range(3)],[max(p[i] for p in allpoints) for i in range(3)]],
                limitation='Vertex inside/gap gate; triangle crossings and visual target require separate review.')

def main():
    args=arguments()
    if args.app_root: app=pathlib.Path(args.app_root).resolve()
    else:
        candidates=[pathlib.Path(__file__).resolve().parents[2]] if '__file__' in globals() else []
        app=next((p for p in candidates if (p/'tools/forge_paths.json').exists()),None)
        if app is None: raise ValueError('Set CONFIG appRoot to the mobile repository for Scripting/shared copies')
    cfg=read(app/args.config);paths=read(app/cfg['pathsConfig']); bodycfg=read(app/cfg['bodyConfig'])
    shared=(app/paths['wigShared']).resolve()
    presetpath=pathlib.Path(args.preset) if args.preset else shared/cfg['preset']
    if not presetpath.is_absolute():presetpath=app/presetpath
    preset=read(presetpath);validate(preset,read(shared/'wig_schema.json'))
    ref=source_reference(app,paths,bodycfg,args.gender,cfg)
    evidence=app/cfg['evidence'];suffix=f"{preset['id']}-{args.gender.lower()}-attempt-{args.attempt}"
    if args.stage=='recon':
        write_new(evidence/(suffix+'-landmarks.json'),ref['landmarks']);return
    root,objects=build(ref,preset,cfg,args.gender)
    result=check(ref,objects,preset,cfg,args.gender)
    result['presetFile']=str(presetpath)
    result['presetSha256']=sha(presetpath)
    result['configSha256']=sha(app/args.config)
    output=(app/paths['wigOutputs'][args.gender.lower()]).resolve()
    if args.stage in ('template','apply'):
        blend=output/(f"Wigs_V2_{args.gender}.blend" if preset['id']=='template' and args.attempt==0 else suffix+'.blend')
        if blend.exists():
            revision=1
            while (output/(suffix+f'-run-{revision}.blend')).exists():revision+=1
            suffix+=f'-run-{revision}'
            blend=output/(suffix+'.blend')
        bpy.ops.wm.save_as_mainfile(filepath=str(blend))
        result['blend']=str(blend.relative_to(app.parent))
    write_new(evidence/(suffix+'-'+args.stage+'-check.json'),result)
    print('WIG_CHECK',suffix,result['status'],result['tris'],result['insideVerts'],result['minGap'])
    if args.stage=='export':
        glb=output/'export'/(suffix+'.glb')
        if glb.exists():raise FileExistsError(glb)
        bpy.ops.object.select_all(action='DESELECT')
        # World-frame export, detached in memory only. No body/armature/new bones.
        for obj in objects:
            matrix=obj.matrix_world.copy();obj.parent=None;obj.matrix_world=matrix;obj.select_set(True)
        bpy.context.view_layer.objects.active=objects[0]
        bpy.ops.export_scene.gltf(filepath=str(glb),export_format='GLB',use_selection=True,
                                  export_yup=True,export_apply=True,export_attributes=True)
        write_new(evidence/(suffix+'-export.json'),{'file':str(glb),'sha256':sha(glb),'status':result['status']})

if __name__=='__main__':main()
