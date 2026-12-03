"""Original Sea Breeze scenery. Run with blender -b -P art/sea-breeze/build.py."""
import bpy
import math
from pathlib import Path
from mathutils import Vector

OUT = Path(__file__).resolve().parents[2] / "src/assets/sea-breeze"
OUT.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)

def pigment(name, rgb, rough=.78, metal=0):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*rgb, 1)
    m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    return m

white = pigment('Ivory gelcoat', (.86, .86, .77), .28)
navy = pigment('Deep ocean enamel', (.025, .09, .12), .33)
copper = pigment('Persimmon enamel', (.75, .19, .105), .40)
teal = pigment('Lagoon enamel', (.055, .38, .36), .32)
jade = pigment('Jade marine canvas', (.11, .38, .33))
linen = pigment('Oat marine vinyl', (.79, .65, .43))
oak = pigment('Oiled teak', (.42, .225, .116))
black = pigment('Charcoal rubber', (.045, .059, .060))
steel = pigment('Polished stainless', (.63, .69, .65), .29, .75)
glass = pigment('Blue windshield', (.10, .25, .31), .24, .26)
straw = pigment('Reed thatch', (.64, .415, .18))
strawLight = pigment('Sunbleached reed', (.79, .565, .28))
bark = pigment('Palm trunk', (.35, .218, .12))
barkLight = pigment('Dried petiole', (.46, .32, .15))
frond = pigment('Bright palm fronds', (.20, .43, .115))
shadowFrond = pigment('Emerald fronds', (.074, .26, .079))

def box(name, p, size, material, bevel=.03):
    bpy.ops.mesh.primitive_cube_add(size=1, location=p)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(material)
    if bevel:
        m = obj.modifiers.new('Rounded joinery', 'BEVEL')
        m.width, m.segments = bevel, 2
        bpy.ops.object.modifier_apply(modifier=m.name)
        m = obj.modifiers.new('Weighted normals', 'WEIGHTED_NORMAL')
        bpy.ops.object.modifier_apply(modifier=m.name)
    return obj

def tube(name, point_a, point_b, radius, material, sides=8):
    a, b = Vector(point_a), Vector(point_b)
    delta = b - a
    bpy.ops.mesh.primitive_cylinder_add(vertices=sides, radius=radius, depth=delta.length, location=(a+b)/2)
    obj = bpy.context.object
    obj.name = name
    obj.rotation_euler = delta.to_track_quat('Z','Y').to_euler()
    obj.data.materials.append(material)
    for p in obj.data.polygons:
        p.use_smooth = len(p.vertices) == 4
    return obj

def surface(name, verts, faces, material, smooth=False):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.materials.append(material)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    for face in mesh.polygons:
        face.use_smooth = smooth
    mesh.update()
    return obj

def ring_hull(name, sections, material, sides=14):
    # Sections are length, half-width, keel height and sheer height.
    vertices = []
    for y, w, low, high in sections:
        for i in range(sides):
            a = math.tau*i/sides
            vertices.append((w*math.sin(a), y, (high+low)/2+(high-low)/2*math.cos(a)))
    faces = [tuple(reversed(range(sides)))]
    for j in range(len(sections)-1):
        for i in range(sides):
            a, b = j*sides+i, j*sides+(i+1)%sides
            faces.append((a,b,b+sides,a+sides))
    faces.append(tuple((len(sections)-1)*sides+i for i in range(sides)))
    return surface(name, vertices, faces, material, True)

def shell(name, sections, material, sides=14):
    return ring_hull(name, list(reversed(sections)), material,sides)

def export(name):
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.convert(target='MESH')
    # One draw per source material where the asset has a single transform.
    groups = {}
    for ob in list(bpy.context.selected_objects):
        key = ob.data.materials[0].name if ob.data.materials else ''
        groups.setdefault(key, []).append(ob)
    for objects in groups.values():
        bpy.ops.object.select_all(action='DESELECT')
        for ob in objects:
            ob.select_set(True)
        bpy.context.view_layer.objects.active = objects[0]
        if len(objects) > 1:
            bpy.ops.object.join()
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=str(OUT / (name+'.glb')), export_format='GLB', use_selection=True)
    bpy.ops.object.delete(use_global=False)

# For glTF +Z forward is Blender -Y.
hull = [(-3.44,.05,.22,.93),(-3.02,.52,-.19,1.04),(-2.33,1.0,-.35,1.06),(-1.35,1.32,-.44,1.01),
        (.22,1.37,-.47,.96),(1.72,1.26,-.43,.94),(2.65,1.07,-.32,.81),(2.84,.96,-.24,.78)]
shell('Yacht displacement hull', hull, white, 20)
shell('Tinted navy waterline', [(y,w*1.012,l-.015,l+(h-l)*.43) for y,w,l,h in hull], navy, 20)
box('Slatted aft swim platform',(0,2.9,.37),(1.83,.68,.12),oak,.075)
box('Aft teak deck',(0,1.24,.83),(2.13,2.34,.107),oak,.075)
box('Bow foredeck',(0,-1.65,.91),(1.68,1.86,.12),white,.075)
box('Sun pad',(0,-1.83,1.035),(1.23,1.13,.14),linen,.060)
box('Aft facing lounge',(0,1.43,.96),(1.69,.55,.19),jade,.054)
box('Backrest',(0,1.68,1.18),(1.72,.18,.42),jade,.069)
box('Cockpit counter',(.73,-.03,1.10),(.45,.55,.53),white)
box('Helm pedestal',(-.53,-.42,1.19),(.62,.42,.65),white,.066)
box('Padded helm seat',(-.54,.06,1.36),(.59,.43,.16),oak,.061)
windscreen=box('Raked three-panel windshield',(0,-.65,1.59),(1.77,.075,.49),glass,.031)
windscreen.rotation_euler.x=.25
for sx in [-1,1]:
    bends=[(sx*.11,-3.15,1.20),(sx*.61,-2.62,1.29),(sx*1.00,-1.82,1.34),(sx*1.19,-.7,1.35),(sx*1.19,.58,1.34),(sx*1.05,2.25,1.21)]
    for a,b in zip(bends,bends[1:]):
        tube('Bow rail',a,b,.027,steel)
    for a in bends[1:]:
        tube('Rail stanchion',(a[0],a[1],.91),a,.021,steel)
    for y in [-1.62,-1.16,-.70]:
        box('Porthole',(sx*1.19,y,.65),(.024,.27,.12),glass,.014)
for stair in range(3):
    box('Boarding ladder step',(.56,3.05,.35-stair*.14),(.48,.13,.04),steel,.012)
export('yacht')

sections=[(-1.54,.04,.12,.43),(-1.26,.33,-.12,.51),(-.78,.53,-.19,.43),(-.21,.56,-.23,.38),
          (.58,.49,-.19,.34),(1.30,.38,-.16,.22),(1.44,.29,-.13,.19)]
shell('Jet ski hull',sections,white)
shell('Sport deck',[(y,w*.91,h-.16,h+.045) for y,w,l,h in sections],teal)
box('Two-seat saddle',(0,.39,.39),(.49,1.01,.22),black,.079)
box('Armoured cowl',(0,-.38,.49),(.51,.68,.24),navy,.073)
tube('Steering column',(0,-.43,.52),(0,-.45,.79),.078,black)
tube('Curved handlebar',(-.34,-.38,.79),(.34,-.38,.79),.031,steel)
for side in [-1,1]:
    tube('Grip',(side*.25,-.38,.785),(side*.40,-.35,.76),.041,black)
    box('Footwell',(side*.36,.22,.26),(.14,.83,.046),black)
box('Tail stripe',(0,1.20,.247),(.61,.14,.037),copper)
export('ski')

sections=[(-1.38,.035,.02,.065),(-1.11,.22,-.027,.058),(-.65,.32,-.035,.035),
       (0,.336,-.035,.035),(.74,.267,-.03,.033),(1.18,.13,-.018,.04)]
shell('Surfboard rails',sections,linen,12)
shell('Bamboo and coral resin deck',[(y,w*.91,h-.016,h+.004) for y,w,l,h in sections],copper,12)
box('Non-slip step pad',(0,.31,.05),(.39,.46,.014),navy,.021)
surface('Stabilizer fin',[(0,.89,-.026),(0,.48,-.03),(0,.60,-.275),(0,.79,-.205)],[(0,1,2,3)],black)
export('surf')

def palm_pos(h):
    return (h*.105 + .11*math.sin(h*.81), .10*h*h/5, h)
palm_sections=[(h,palm_pos(h),.21*(1-h/7)) for h in [0,.23,.55,.98,1.45,1.98,2.48,2.94,3.40,3.82,4.22,4.51,4.68]]
verts=[]
for j,(h,(x,y,z),radius) in enumerate(palm_sections):
    for i in range(9):
        a=i*math.tau/9
        r=radius*(1+.08*math.sin(i*2.7+j*.8))
        verts.append((x+r*math.cos(a),y+r*math.sin(a),z+.025*math.sin(i+j)))
faces=[(j*9+i,j*9+(i+1)%9,(j+1)*9+(i+1)%9,(j+1)*9+i) for j in range(len(palm_sections)-1) for i in range(9)]
surface('Layered palm trunk',verts,faces,bark,True)
for j,(h,p,r) in enumerate(palm_sections[1:]):
    if j%2==0:
        tube('Leaf scar',p,(p[0],p[1],p[2]+.051),r*1.06,barkLight,9)
top=Vector(palm_pos(4.68))
for i in range(10):
    a=math.tau*i/10+.16*math.sin(i*6)
    d=Vector((math.cos(a),math.sin(a),0))
    n=Vector((-d.y,d.x,0))
    length=2.1+.36*math.sin(i*4.2)
    def spine(t):
        return top+d*(length*t)+Vector((0,0,(.58+(.35 if i%3==0 else 0))*math.sin(math.pi*t)-.58*t*t))
    vs=[]; fs=[]
    for j in range(1,13):
        t=j/13
        p=spine(t)
        width=.51*math.sin(math.pi*t)**.68
        for sign in (-1,1):
            k=len(vs)
            vs.extend([p,spine(t+.052),p+d*(.16+.19*t)+n*(width*sign)+Vector((0,0,-.09)),
                       p+d*(.29+.17*t)+n*(width*.69*sign)+Vector((0,0,-.11))])
            fs.extend([(k,k+1,k+3),(k,k+3,k+2)])
    surface('Split leaflet frond',vs,fs,frond if i%3 else shadowFrond)
    for j in range(4):
        tube('Frond midrib',spine(j/4),spine((j+1)/4),.023-(j*.004),shadowFrond,5)
export('palm')

v=[(0,0,2.83)]
n=40
for k,(r,h) in enumerate([(.53,2.72),(1.19,2.45),(1.77,2.10),(1.84,1.98)]):
    for i in range(n):
        a=math.tau*i/n
        jitter=.035*math.cos(i*8+k)
        v.append(((r+jitter)*math.cos(a),(r+jitter)*math.sin(a),h+jitter))
groups=[[],[]]
for i in range(n):
    groups[i%2].append((0,1+i,1+(i+1)%n))
    for j in range(3):
        a=1+j*n+i;b=1+j*n+(i+1)%n
        groups[(i+j)%2].append((a,a+n,b+n,b))
for i,fs in enumerate(groups):
    surface('Layered woven shade',v,fs,strawLight if i else straw)
tube('Shaped wood mast',(0,0,0),(0,0,2.81),.07,oak,10)
for i in range(8):
    a=math.tau*i/8
    tube('Awning rib',(0,0,2.58),(1.72*math.cos(a),1.72*math.sin(a),2.055),.025,oak,6)
export('umbrella')

for x in [-.29,.29]:
    box('Teak long rail',(x,0,.39),(.072,1.98,.11),oak)
    for y in [-.70,.69]:
        box('Teak foot',(x,y,.18),(.078,.12,.36),oak)
box('Soft canvas lounger',(0,.27,.468),(.602,1.39,.11),linen,.038)
back=box('Tilting back pillow',(0,-.60,.53),(.60,.54,.11),jade,.039)
back.rotation_euler.x=-.19
for y in [-.19,.19,.53,.80]:
    box('Peppermint stitch',(0,y,.525),(.572,.03,.008),strawLight,.004)
export('lounger')
