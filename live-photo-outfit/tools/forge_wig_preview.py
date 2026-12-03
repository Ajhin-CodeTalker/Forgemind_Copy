"""Render existing new blends without saving them; never overwrite previews."""
import bpy,json,pathlib,sys,argparse,math,shutil
from mathutils import Vector
APP=pathlib.Path(__file__).resolve().parents[1]
PATHS=json.loads((APP/'tools/forge_paths.json').read_text())
CFG=json.loads((APP/'tools/wigs/wig_config.json').read_text())
p=argparse.ArgumentParser();p.add_argument('--gender',required=True);p.add_argument('--blend',default='');p.add_argument('--id',default='template')
a=p.parse_args(sys.argv[sys.argv.index('--')+1:])
folder=(APP/PATHS['wigOutputs'][a.gender.lower()]).resolve()
blend=pathlib.Path(a.blend) if a.blend else folder/f'Wigs_V2_{a.gender}.blend'
bpy.ops.wm.open_mainfile(filepath=str(blend))
scene=bpy.context.scene
for obj in scene.objects:
    if obj.type=='MESH' and not obj.name.startswith('Wig_'):
        for mat in obj.data.materials:
            color=list(mat.diffuse_color);color[3]=1;mat.diffuse_color=color
scene.render.engine='BLENDER_WORKBENCH'
scene.display.shading.light='STUDIO';scene.display.shading.color_type='MATERIAL'
scene.display.shading.show_shadows=True;scene.display.shading.show_cavity=True
scene.world=scene.world or bpy.data.worlds.new('Preview_world')
scene.display.shading.background_type='WORLD';scene.world.color=CFG['render']['background'][:3]
scene.render.resolution_x=scene.render.resolution_y=CFG['render']['resolution'];scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.view_settings.view_transform='Standard'
wig=[o for o in scene.objects if o.type=='MESH' and o.name.startswith('Wig_')]
points=[o.matrix_world@v.co for o in wig for v in o.data.vertices]
lo=Vector([min(v[i] for v in points) for i in range(3)]);hi=Vector([max(v[i] for v in points) for i in range(3)])
center=(lo+hi)/2
extent=max(hi-lo)
camera_data=bpy.data.cameras.new('Preview_camera');camera=bpy.data.objects.new('Preview_camera',camera_data)
scene.collection.objects.link(camera);scene.camera=camera;camera_data.type='ORTHO';camera_data.ortho_scale=extent*1.5
for view,direction in CFG['render']['views'].items():
    target=folder/'preview'/f'{a.id}-{a.gender.lower()}-{view}.png'
    copy=APP/'docs/evidence/wig-template/preview'/target.name
    if target.exists() or copy.exists():raise FileExistsError(target)
    camera.location=center+Vector(direction)*extent*4
    camera.rotation_euler=(center-camera.location).to_track_quat('-Z','Y').to_euler()
    scene.render.filepath=str(target)
    bpy.ops.render.render(write_still=True)
    copy.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(target,copy)
print('WIG_PREVIEW',a.gender,a.id,4)
