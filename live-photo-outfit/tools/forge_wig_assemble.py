"""C9 review scenes: append final new wigs, one visible at a time; never overwrite."""
import bpy,pathlib,json
APP=pathlib.Path(__file__).resolve().parents[1]
PATHS=json.loads((APP/'tools/forge_paths.json').read_text())
rows=[]
for gender in ('Male','Female'):
    folder=(APP/PATHS['wigOutputs'][gender.lower()]).resolve()
    output=folder/f'Wigs_V2_{gender}_Final.blend'
    if output.exists():raise FileExistsError(output)
    bpy.ops.wm.open_mainfile(filepath=str(folder/f'template-{gender.lower()}-attempt-2.blend'))
    arm=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE')
    material=bpy.data.materials['Wig_Hair']
    roots=[]
    for id in ('spiky_short','bob','ponytail','long_straight'):
        source=folder/f'{id}-{gender.lower()}-attempt-2.blend'
        with bpy.data.libraries.load(str(source),link=False) as (src,dst):
            dst.objects=[name for name in src.objects if name.startswith('Wig_')]
        collection=bpy.data.collections.new(f'{id}_UNVERIFIED_draft')
        bpy.context.scene.collection.children.link(collection)
        loaded=[o for o in dst.objects if o]
        root=next(o for o in loaded if o.type=='EMPTY')
        for obj in loaded:collection.objects.link(obj)
        bpy.context.view_layer.update()
        world=root.matrix_world.copy()
        root.parent=arm;root.parent_type='BONE';root.parent_bone='head';root.matrix_world=world
        for obj in loaded:
            if obj.type=='MESH':obj.data.materials.clear();obj.data.materials.append(material)
            obj.hide_render=True;obj.hide_set(True)
        roots.append(root.name)
    text=bpy.data.texts.load(str(APP/'tools/wigs/wig_template.py'))
    notes=bpy.data.texts.new('READ_ME_FIRST')
    notes.write('Procedural FIRST DRAFTS. UNVERIFIED. Template visible; reveal ONE draft collection at a time.\n'
                'Use docs/WIG-TEMPLATE-README.md and manifest to distinguish ready/blocked.\n'
                'Reference Body is REST, locked and semi-transparent. Never export it with wigs.\n'
                'Generator defaults recon. Set CONFIG appRoot to mobile repo; use final config/preset paths.\n')
    bpy.ops.wm.save_as_mainfile(filepath=str(output))
    rows.append({'gender':gender,'file':str(output),'presetRoots':roots,'templateVisible':True,'referenceLocked':True})
(APP/'docs/evidence/wig-template/review-scenes.json').write_text(json.dumps(rows,indent=2)+'\n')
print('WIG_ASSEMBLE two review scenes')
