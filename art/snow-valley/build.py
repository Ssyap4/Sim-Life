"""Blender 4.3. Run blender -b -P art/snow-valley/build.py from the worktree.
Blender dimensions are X, depth, height. Export converts to glTF Y-up.
"""
import bpy
import math
import random
from pathlib import Path
from mathutils import Vector

OUT = Path(__file__).resolve().parents[2] / "src/assets/snow-valley"
rng = random.Random(14735)
bpy.ops.wm.read_factory_settings(use_empty=True)
M = {}

def material(name, rgb, rough=.82, metal=0, emission=0):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*rgb, 1)
    m.use_nodes = True
    p = m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value = (*rgb, 1)
    p.inputs['Roughness'].default_value = rough
    p.inputs['Metallic'].default_value = metal
    if emission:
        p.inputs['Emission Color'].default_value = (*rgb, 1)
        p.inputs['Emission Strength'].default_value = emission
    M[name] = m

for name, rgb in {
    'larch':(.30,.140,.071),'honey':(.52,.269,.129),'grain':(.21,.093,.041),
    'dark':(.103,.057,.036),'roof':(.074,.141,.174),'white':(.82,.92,.99),
    'snowShade':(.63,.77,.89),'stone':(.222,.263,.285),'mortar':(.125,.157,.18),
    'shale':(.31,.345,.36),'iron':(.073,.10,.11),'linen':(.83,.69,.52),
    'wool':(.23,.39,.39),'rust':(.52,.146,.11),'cream':(.91,.83,.68),
    'buckle':(.68,.44,.17),'glass':(.11,.281,.33),'ice':(.32,.68,.77),
    'spruce':(.075,.195,.173),'fir':(.105,.28,.238),'light':(.96,.57,.23),
    'black':(.026,.029,.028),'orange':(.89,.27,.055),'blue':(.075,.31,.50),
    'steel':(.53,.65,.71)
}.items():
    material(name,rgb,rough=.39 if name in ['ice','steel','glass'] else .88,
             metal=.34 if name in ['steel','buckle'] else 0,emission=.61 if name=='light' else 0)

def finish(obj, name):
    obj.data.materials.append(M[name])
    return obj

def block(x,y,z,w,d,h,mat,bevel=0,rot=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x,y,z))
    obj=bpy.context.object
    obj.dimensions=(w,d,h)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    obj.rotation_euler.y=rot
    if bevel:
        mod=obj.modifiers.new('Soft crafted edges','BEVEL')
        mod.width=bevel
        mod.segments=2
        bpy.ops.object.modifier_apply(modifier=mod.name)
        mod=obj.modifiers.new('Keep broad faces flat','WEIGHTED_NORMAL')
        bpy.ops.object.modifier_apply(modifier=mod.name)
    return finish(obj,mat)

def surface(vertices,faces,mat,smooth=False):
    mesh=bpy.data.meshes.new(mat)
    mesh.from_pydata(vertices,[],faces);mesh.update()
    obj=bpy.data.objects.new(mat,mesh)
    bpy.context.collection.objects.link(obj)
    for poly in mesh.polygons:poly.use_smooth=smooth
    return finish(obj,mat)

def rod(a,b,r,mat,end=None,sides=8):
    a,b=Vector(a),Vector(b)
    bpy.ops.mesh.primitive_cone_add(vertices=sides,radius1=r,radius2=r if end is None else end,depth=(b-a).length,location=(a+b)*.5)
    obj=bpy.context.object
    obj.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler()
    return finish(obj,mat)

def disk(x,y,z,r,h,mat,sides=28):
    bpy.ops.mesh.primitive_cylinder_add(vertices=sides,radius=r,depth=h,location=(x,y,z))
    return finish(bpy.context.object,mat)

def cushion(x,y,z,w,d,h,mat,rotation=0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,location=(x,y,z))
    obj=bpy.context.object
    for v in obj.data.vertices:
        for i,k in enumerate((w,d,h)):
            a=v.co[i]
            v.co[i]=math.copysign(abs(a)**.46,a)*k*.5
    for face in obj.data.polygons:face.use_smooth=True
    obj.rotation_euler.x=rotation
    return finish(obj,mat)

def mark(name):
    bpy.ops.object.empty_add(type='PLAIN_AXES')
    bpy.context.object.name=name

def export(name):
    selected=list(bpy.context.scene.objects)
    # Merge rigid pieces with the same finish. Moving subassemblies are
    # exported separately, so a merge can never remove an interactive pivot.
    for obj in selected:obj.select_set(False)
    groups={}
    for obj in selected:
        if obj.type=='MESH':groups.setdefault(obj.data.materials[0].name,[]).append(obj)
    for mat,objects in groups.items():
        for obj in objects:obj.select_set(True)
        bpy.context.view_layer.objects.active=objects[0]
        if len(objects)>1:bpy.ops.object.join()
        objects[0].name=name+' · '+mat
        objects[0].select_set(False)
    bpy.ops.export_scene.gltf(filepath=str(OUT/(name+'.glb')),export_format='GLB',export_cameras=False,export_lights=False)
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)
    for mesh in list(bpy.data.meshes):
        if mesh.users==0:bpy.data.meshes.remove(mesh)

def glazing_wall(width, y, window=True):
    block(0,y,-.15,width,.31,.27,'stone',.026)
    if window:
        block(0,y,.31,width,.24,.62,'larch',.025)
        block(0,y,2.63,width,.25,.38,'larch',.018)
        count=round(width/1.53)
        for i in range(count+1):
            x=-width*.5+width*i/count
            block(x,y,1.53,.145,.32,2.10,'dark',.023)
        for h in [.66,1.46,2.43]:
            block(0,y+.045,h,width,.30,.095,'honey',.022)
    else:
        for i in range(13):
            block(0,y,.117+i*.215,width,.22,.21,'honey' if i%4==0 else 'larch',.024)

def roof(width,depth,base,rise):
    w=width*.5+.52;d=depth*.5+.64
    for sign in [-1,1]:
        a=sign*w
        points=[(0,-d,base+rise),(a,-d,base),(a,d,base),(0,d,base+rise)]
        surface(points+[(x,y,z-.19) for x,y,z in points],[(0,1,2,3) if sign>0 else (3,2,1,0),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],'roof')
        for i in range(22):
            y=(i/21-.5)*2*d
            rod((0,y,base+rise+.015),(a,y,base+.015),.022,'roof')
        for i in range(7):
            y=(i/6-.5)*(2*d-.12)
            rod((0,y,base+rise-.19),(a,y,base-.17),.085,'larch')
        # Sheltered edges expose the dark standing-seam roof.
        rings=19;vertices=[]
        for i in range(rings):
            y=(i/(rings-1)-.5)*2*d
            taper=.78+.12*math.sin(y*.99)+.05*math.cos(y*2.7+sign)
            for t in [0,.24,.58,taper]:
                vertices.append((sign*w*t,y,base+rise*(1-t)+.068+.08*math.sin(math.pi*t)))
        faces=[]
        for i in range(rings-1):
            for j in range(3):
                n=i*4+j;faces.append((n,n+4,n+5,n+1) if sign>0 else (n+1,n+5,n+4,n))
        surface(vertices,faces,'white',True)
        for y in [-d,d]:
            rod((0,y,base+rise-.05),(a,y,base-.05),.102,'dark')
    rod((0,-d,base+rise+.09),(0,d,base+rise+.09),.095,'snowShade')

glazing_wall(10.4,0)
export('chalet-window')
glazing_wall(11.3,0,False)
export('chalet-side')
roof(10.4,11.3,2.90,2.20)
for h in range(7):
    block(-3.65,3,3.3+h*.27,.88,.86,.265,'stone' if h%2 else 'shale',.035)
block(-3.65,3,5.08,1.04,1.03,.15,'mortar',.025)
block(-3.65,3,5.18,1.06,1.05,.08,'white',.028)
export('chalet-roof')

# Open-cut café/reception pavilion, sheltered gable with an articulated fascia.
roof(5.1,3.6,2.52,1.42)
glazing_wall(5.05,1.52)
for x in [-2.46,2.46]:
    for y in [-1.6,1.40]:block(x,y,1.25,.17,.19,2.46,'dark',.025)
export('pavilion')

# Masonry hearth. Recess is open at the front for animated flame and logs.
for row in range(8):
    for col in range(7):
        x=(col-3)*.295+(row%2-.5)*.045
        if abs(x)<.57 and 0<row<5:continue
        material_name=['mortar','stone','stone','shale'][rng.randrange(4)]
        block(x,.31,.16+row*.245,.288,.64,.236,material_name,.034)
block(0,-.17,.085,2.47,1.20,.17,'shale',.05)
block(0,.09,1.39,2.39,.97,.18,'honey',.047)
block(0,.63,.64,1.29,.19,1.19,'mortar')
for x in [-.28,.03,.35]:
    rod((x,-.32,.19),(-x*.53,.30,.24),.108,'grain',.089,9)
export('hearth')

# Sofa and bed kept to the game's real seat/root dimensions.
block(0,0,.19,2.53,.91,.26,'dark',.085)
for x in [-.60,.60]:
    cushion(x,-.025,.423,1.16,.83,.30,'wool')
    cushion(x,.37,.74,1.15,.26,.62,'wool',.15)
    cushion(x+(.22 if x<0 else -.24),.25,.75,.39,.18,.40,'linen',-.22)
for x in [-1.20,1.20]:
    cushion(x,0,.54,.27,.91,.37,'wool')
    for y in [-.35,.35]:block(x,y,.11,.14,.12,.19,'larch',.035)
cushion(-.8,-.35,.522,.34,.34,.084,'rust')
export('sofa')
block(0,0,.24,2.40,2.08,.40,'honey',.08)
cushion(0,-.02,.52,2.32,2.06,.27,'cream')
cushion(0,-.36,.65,2.32,1.32,.16,'wool')
for x in [-.55,.55]:cushion(x,.63,.70,.87,.56,.14,'linen')
block(0,.98,.79,2.47,.15,1.12,'dark',.06)
for i in range(11):block((i-5)*.205,1.071,.87,.188,.035,.83,'honey',.022)
export('bed')

def torus(major, minor, z, mat, sections=32,sides=12):
    bpy.ops.mesh.primitive_torus_add(major_segments=sections,minor_segments=sides,major_radius=major,minor_radius=minor,location=(0,0,z))
    obj=bpy.context.object
    for face in obj.data.polygons:face.use_smooth=True
    return finish(obj,mat)

# Cedar tub with inner seats and outer staves.
for i in range(35):
    a=i*math.tau/35
    obj=block(math.sin(a)*1.30,math.cos(a)*1.30,.43,.224,.108,.83,'honey' if i%3==0 else 'larch',.019)
    obj.rotation_euler.z=-a
for h,r in [(.15,.024),(.63,.024),(.865,.064)]:torus(1.31,r,h,'iron' if h<.8 else 'dark',36,7)
disk(0,0,.10,1.28,.19,'dark')
for x in [-.52,.52]:block(x,.56,.40,.82,.50,.10,'larch',.06)
for y,h in [(-1.59,.18),(-1.34,.34)]:block(0,y,h*.5,.92,.35,h,'honey',.035)
block(.91,-.77,1.00,.66,.28,.086,'honey',.038)
export('tub')

for name,palette in [('tube-vlad','rust'),('tube-alina','blue')]:
    rim=torus(.43,.156,.20,palette,36,14)
    for v in rim.data.vertices:v.co.z*=.78
    disk(0,0,.13,.38,.09,'black')
    for delta in [-.045,.047]:
        torus(.541+delta*.22,.009,.265+delta,'cream',36,5)
    for x in [-.43,.43]:
        points=[(x,-.136,.281),(x,-.100,.36),(x,.085,.36),(x,.136,.281)]
        for a,b in zip(points,points[1:]):rod(a,b,.022,'iron',sides=6)
    export(name)
# Hard ice-skate shell with curved blade, toe and ankle under the character.
cushion(0,-.046,.125,.215,.36,.19,'black')
cushion(0,.045,.253,.205,.20,.27,'black')
for z in [.24,.28,.32]:
    rod((-.082,-.036,z),(.082,-.036,z),.010,'cream',sides=5)
pts=[(-.153,.076),(-.128,.041),(.095,.034),(.163,.054),(.167,.081),(.059,.089),(-.115,.085)]
surface([(x,y,z) for x in [-.011,.011] for y,z in pts],[
    tuple(reversed(range(7))),tuple(range(7,14)),*((i,(i+1)%7,(i+1)%7+7,i+7) for i in range(7))
], 'steel')
block(0,.079,.090,.037,.04,.06,'steel');block(0,-.091,.090,.037,.04,.06,'steel')
export('skate')

def fir_tier(bottom,rise,radius,phase,mat,offset=0):
    n=12;vs=[]
    for level,(r,h) in enumerate([(radius*.25,0),(radius,.15),(radius*.68,.40),(radius*.28,.69),(.062,1)]):
        for i in range(n):
            a=phase+i*math.tau/n
            r0=r*(1+(.22 if i%2==0 else -.12))*(.91+.14*math.sin(i*17+phase))
            z=bottom+h*rise+(math.sin(i*11+phase)*.07-(.22 if i%2==0 else 0))*rise*(1-h)
            vs.append((math.cos(a)*r0*(1+offset),math.sin(a)*r0*(1+offset),z+offset*.32))
    faces=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(4) for i in range(n)]
    faces.append(tuple(reversed(range(n))))
    faces.append(tuple(range(4*n,5*n)))
    surface(vs,faces,mat,True)

rod((0,0,-.09),(.03,.02,3.7),.135,'grain',.029,9)
for i in range(7):
    radius=1.09*(1-i*.125)
    fir_tier(.53+i*.47,.88-i*.053,radius,i*.91,'spruce' if i%3 else 'fir')
    fir_tier(.61+i*.47,.88-i*.053,radius*.915,i*.91,'white',.06)
export('fir')

# Layered angular silhouettes retain readable ridge lines from ground level.
for group, offset, depth, base in [(0,13,31,9),(1,2,37,15)]:
    vertices=[];faces=[]
    for i in range(25):
        x=-51+i*4.25 +offset
        h=base+5.4*math.sin(i*.585+group)+2.25*math.sin(i*2.66+group)
        vertices.extend([(x,depth,-3),(x,depth+1.5*math.sin(i*3),h*.55),(x,depth+5*math.cos(i*.91),h)])
        if i:
            j=i*3
            faces.extend([(j-3,j,j+1,j-2),(j-2,j+1,j+2,j-1)])
    surface(vertices,faces[::2],'stone' if group==0 else 'shale')
    surface(vertices,faces[1::2],'snowShade' if group==0 else 'white')
export('mountains')
