"""Render exported rest bodies; original blend files are never opened/saved."""
import bpy, pathlib, json, math
from mathutils import Vector
root=pathlib.Path(__file__).resolve().parents[2]
cfg=json.loads(pathlib.Path(__file__).with_name('forge_body_config.json').read_text())
out=root/'forgemind-mobile/docs/evidence/body-reexport'
for gender,source in cfg['sources'].items():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    folder=(root/source['blend']).parent
    bpy.ops.import_scene.gltf(filepath=str(folder/f'3D_Model_{gender}_V2_rigged.glb'))
    bpy.context.view_layer.update()
    contract=json.loads((folder/f'3D_Model_{gender}_V2_contract.json').read_text())
    bodies=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.name==contract['body_node']]
    points=[o.matrix_world@Vector(c) for o in bodies for c in o.bound_box]
    lo=Vector(tuple(min(p[i] for p in points) for i in range(3)))
    hi=Vector(tuple(max(p[i] for p in points) for i in range(3)))
    center=(lo+hi)/2; height=hi.z-lo.z
    for o in bodies:
        mat=bpy.data.materials.new('PreviewBody'); mat.diffuse_color=cfg['render']['bodyColor']
        o.data.materials.clear(); o.data.materials.append(mat)
    scene=bpy.context.scene; scene.render.engine='BLENDER_WORKBENCH'
    scene.display.shading.light='STUDIO'; scene.display.shading.color_type='MATERIAL'
    scene.display.shading.background_type='WORLD'; scene.world=bpy.data.worlds.new('PreviewWorld')
    scene.world.color=cfg['render']['background'][:3]
    scene.render.resolution_x=scene.render.resolution_y=cfg['render']['resolution']; scene.render.resolution_percentage=100
    bpy.ops.object.camera_add(); camera=bpy.context.object; scene.camera=camera
    camera.data.type='ORTHO'; camera.data.ortho_scale=height*1.15
    for view,direction in [('front',Vector((0,-1,0))),('side',Vector((1,0,0)))]:
        camera.location=center+direction*height*2
        camera.rotation_euler=(center-camera.location).to_track_quat('-Z','Y').to_euler()
        bpy.context.view_layer.update()
        print('PREVIEW_FRAME',gender,view,'bounds',list(lo),list(hi),'camera',list(camera.location),'ortho',camera.data.ortho_scale)
        scene.render.filepath=str(out/f'{gender.lower()}-{view}.png')
        bpy.ops.render.render(write_still=True)
    print('BODY_PREVIEW',gender)
