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
 ('kuzya',Design('Кузя',False,1.025,1.02,1.04,1.09,1.13,1.08,1.02,1.04,'e1b699','61452e','contact-fringe','hoodie','667650','465066','c1c7b1')),
 ('yura',Design('Юра',False,1.085,1.04,.98,.87,.89,.98,.96,.96,'cf9e80','483b32','contact-buzz','tee','c4bcb0','41434a','dedbd4')),
 ('vityok',Design('Витёк',False,1.015,.87,.79,.84,.86,1.12,.93,.95,'d4aa8e','292426','contact-shortpart','track-stripes','292c34','30343d','f2f1e9',False,.25)),
 ('vanya',Design('Ваня',False,1.085,1.08,1.02,1.03,1.01,.87,1.12,1.10,'e5bfa6','171719','contact-vlad-fade','track','70454a','415674','c3b8b2')),
 ('alisa',Design('Алиса',True,1.00,1.00,1.12,1.08,1.10,.88,1.15,.98,'e5bca4','623027','waves','sweatshirt','b9a2c2','8fa9bd','e0d9ce')),
 ('alinaMom',None), # Preserve the approved model byte-for-byte; never resculpt.
 ('ksyusha',Design('Ксюша',True,1.045,.90,.87,.79,.91,1.16,.90,1.08,'efcbb4','c2a371','straight','bomber','66829c','656c71','a9bdc9')),
 ('sonya',Design('Соня',True,.965,1.03,1.18,1.20,1.10,1.01,1.05,.94,'d9ab91','302724','bun','rollneck','b89883','526479','d9c2ad')),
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
    parser.add_argument('--only',choices=[id for id,_ in CONTACTS])
    args=parser.parse_args(sys.argv[sys.argv.index('--')+1:])
    args.output_dir.mkdir(parents=True,exist_ok=True)
    args.preview_dir.mkdir(parents=True,exist_ok=True)
    for index,(id,design) in enumerate(CONTACTS):
        if args.only and id!=args.only: continue
        if id=='alinaMom':
            original=HERE.parent.parent/'src/assets/neighbors/neighbor-01.glb'
            assert hashlib.sha256(original.read_bytes()).hexdigest()=='99d12cfba7d61d19a431b7b8f12807e9f19ee6fbfedeea6189b0009b6f68ad67'
            shutil.copyfile(original,args.output_dir/(id+'.glb'))
            # Import for preview only; the approved GLB is never re-exported.
            bpy.ops.wm.read_factory_settings(use_empty=True)
            if bpy.context.scene.world is None:
                bpy.context.scene.world=bpy.data.worlds.new('Studio')
            bpy.ops.import_scene.gltf(filepath=str(original.resolve()))
            preview((args.preview_dir/(id+'-full.png')).resolve(),(0,0,.94),(2.1,-6,2.4),2.32)
            preview((args.preview_dir/(id+'-face.png')).resolve(),(0,0,1.70),(0,-5,1.85),.62)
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
        preview((args.preview_dir/(id+'-full.png')).resolve(),(0,0,height*.55),((5.5 if id=='vityok' else 2.1),-6,2.4),height*1.35)
        preview((args.preview_dir/(id+'-face.png')).resolve(),(0,0,height),(0,-5,height+.15),.62)
        if id=='alisa':
            for label,x in (('left',-3.5),('right',3.5)):
                preview((args.preview_dir/(id+'-'+label+'.png')).resolve(),(0,0,height-.02),(x,-5,height+.03),.65)
        print('CONTACT_ART_OK',id,flush=True)

if __name__=='__main__': main()
