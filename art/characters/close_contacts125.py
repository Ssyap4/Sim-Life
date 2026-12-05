"""Seven new close-contact models plus the owner's unchanged approved mother model.

First-pass appearances; unprovided physical proportions are provisional.
The reference photo is deliberately not stored or used as a texture.
"""
import argparse
import hashlib
import shutil
from pathlib import Path
import sys
import bpy
from mathutils import Vector

HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE))
from neighbors import Design, Neighbor
from compact import compact

# Stable IDs match the authored contact directory. Eyewear is never generated.
CONTACTS=(
 ('kuzya',Design('Кузя',False,1.04,1.02,1.04,1.00,1.01,1.05,1.00,.98,'dfb393','46382c','swept','hoodie','4e626c','465066','adb8be')),
 ('yura',Design('Юра',False,1.02,1.07,1.06,1.10,1.02,.98,.98,1.03,'e0b294','382e29','buzz','tee','374c56','41434a','b9bdbb')),
 ('vityok',Design('Витёк',False,1.035,.98,.96,1.03,1.00,1.07,.99,1.02,'dfb69a','4c3b2d','undercut','track-stripes','30353e','30343d','dedfdb')),
 ('vanya',Design('Ваня',False,1.06,1.05,1.01,1.00,.98,.94,1.06,.96,'ddb092','3d312b','sidepart','track','4e6171','415674','b0b9c3')),
 ('alisa',Design('Алиса',True,1.00,.99,1.02,.95,1.06,.98,1.08,1.00,'e7c1aa','825437','waves','sweatshirt','b9a2c2','8fa9bd','e0d9ce')),
 ('alinaMom',None), # Preserve the approved model byte-for-byte; never resculpt.
 ('ksyusha',Design('Ксюша',True,1.035,.93,.91,.89,1.02,1.12,.96,1.03,'edc7ae','9b704d','straight','bomber','66829c','656c71','a9bdc9')),
 ('sonya',Design('Соня',True,.98,1.02,1.09,1.07,1.13,.91,1.05,1.05,'e4b89c','503d32','pony','rollneck','b89883','526479','d9c2ad')),
)

def export_contact(path):
    supported=bpy.ops.export_scene.gltf.get_rna_type().properties.keys()
    options=dict(filepath=str(path),export_format='GLB',export_animations=False,
        use_selection=True,export_extras=True,export_materials='EXPORT',
        export_all_vertex_colors=False,export_skins=True,export_morph_normal=False)
    bpy.ops.export_scene.gltf(**{k:v for k,v in options.items() if k in supported})
    compact(path)

def preview(path,target,eye,scale):
    scene=bpy.context.scene
    camera=bpy.data.objects.new('QA camera',bpy.data.cameras.new('QA camera'))
    scene.collection.objects.link(camera)
    camera.location=eye
    camera.rotation_euler=(Vector(target)-camera.location).to_track_quat('-Z','Y').to_euler()
    camera.data.type='ORTHO'
    camera.data.ortho_scale=scale
    scene.camera=camera
    scene.render.engine='BLENDER_WORKBENCH'
    shading=scene.display.shading
    shading.light='STUDIO'
    shading.color_type='VERTEX'
    shading.show_shadows=True
    shading.show_cavity=True
    shading.cavity_type='BOTH'
    shading.background_type='WORLD'
    scene.world.color=(.20,.20,.20)
    scene.render.resolution_x=600
    scene.render.resolution_y=800
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='PNG'
    scene.render.filepath=str(path)
    bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(camera,do_unlink=True)

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--output-dir',type=Path,required=True)
    parser.add_argument('--preview-dir',type=Path,required=True)
    args=parser.parse_args(sys.argv[sys.argv.index('--')+1:])
    args.output_dir.mkdir(parents=True,exist_ok=True)
    args.preview_dir.mkdir(parents=True,exist_ok=True)
    for index,(id,design) in enumerate(CONTACTS):
        if id=='alinaMom':
            original=HERE.parent.parent/'src/assets/neighbors/neighbor-01.glb'
            assert hashlib.sha256(original.read_bytes()).hexdigest()=='99d12cfba7d61d19a431b7b8f12807e9f19ee6fbfedeea6189b0009b6f68ad67'
            shutil.copyfile(original,args.output_dir/(id+'.glb'))
            print('CONTACT_ART_PRESERVED',id,flush=True)
            continue
        assert not design.glasses
        bpy.ops.wm.read_factory_settings(use_empty=True)
        if bpy.context.scene.world is None:
            bpy.context.scene.world=bpy.data.worlds.new('Studio')
        model=Neighbor(design,index+14)
        rig=model.build()
        rig['closeContactId']=id
        rig['eyewear']=False
        bpy.ops.object.select_all(action='DESELECT')
        rig.select_set(True)
        for part in rig.children: part.select_set(True)
        bpy.context.view_layer.objects.active=rig
        export_contact((args.output_dir/(id+'.glb')).resolve())
        height=model.portrait.height
        preview((args.preview_dir/(id+'-full.png')).resolve(),(0,0,height*.55),(2.1,-6,2.4),height*1.35)
        preview((args.preview_dir/(id+'-face.png')).resolve(),(0,0,height),(0,-5,height+.15),.62)
        print('CONTACT_ART_OK',id,flush=True)

if __name__=='__main__': main()
