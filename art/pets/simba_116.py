"""Build the new Simba skin on the approved armature (Blender 4.3+).

Rebuild: blender -b --python art/pets/simba_116.py
Export the opened .blend: append -- --export /path/to/simba.glb
The previous .blend is the bind-pose reference. Its meshes are discarded.
"""
from math import atan2, cos, exp, pi, sin, sqrt
from pathlib import Path
import sys

import bpy
import numpy as np
from mathutils import Euler, Vector

HERE = Path(__file__).resolve().parent
PROJECT = HERE.parents[1]
sys.dont_write_bytecode = True
sys.path.insert(0, str(HERE.parent / 'characters'))
from compact import compact
from mesh import Mesh, blend, linear, profile, ramp, rgb, skin, solid, xyz

TAU = 2*pi
HONEY = rgb('c65d18')
ORANGE = rgb('e77d23')
AMBER = rgb('a14012')
SHADOW = rgb('71300e')
STRIPE = rgb('582509')
CREAM = rgb('ead0a4')


def clamp(x):
    return min(1, max(0, x))


def bell(x):
    return exp(-x*x)


def mix_weights(a, b, t):
    return {name: a.get(name, 0)*(1-t)+b.get(name, 0)*t for name in sorted(a.keys() | b.keys())}


def samples(n):
    return [i/n for i in range(n)]


def pigment(c, x, y, z):
    # Low-frequency grading is painted into the skin. A shared texture adds
    # fine fibres without turning the close-up into a noisy fur shader.
    m = .040*sin(x*144 + sin(y*94)*1.3)*sin(z*123+y*58)
    return tuple(clamp(v+m) for v in c)


def vertex(p, color, weights, uv=None):
    if uv is None:
        x, y, z = p
        uv = (.65+.33*clamp((z+1.37)/2.1), .025+.95*clamp((y+.34*x)/.92))
    return (p, pigment(color, *p), weights, uv)


def append(mesh, point):
    p, c, w, uv = point
    mesh.points.append(p)
    mesh.colors.append((*linear(c), 1))
    mesh.weights.append(w)
    mesh.uvs.append(uv)
    return len(mesh.points)-1


def ellipsoid(mesh, center, size, color, weight, around=14, rows=8):
    rings = []
    for i in range(rows+1):
        angle = pi*(.004+.992*i/rows)
        row = []
        for f in samples(around):
            a = f*TAU
            p = (center[0]+size[0]*sin(angle)*sin(a),
                 center[1]+size[1]*cos(angle),
                 center[2]+size[2]*sin(angle)*cos(a))
            row.append(vertex(p, color, weight))
        rings.append(row)
    mesh.grid(rings, closed=True, caps=True)


def body_color(p):
    x, y, z = p
    underside = .52*(1-ramp(.268, .410, y))
    saddle = ramp(.45, .60, y)
    color = blend(blend(HONEY, AMBER, .56*saddle), CREAM, underside)
    bib = ramp(.13, .43, z)*bell(x/.053)*(1-ramp(.46, .56, y))
    color = blend(color, CREAM, .56*bib)
    # Irregular mackerel stripes and a broken dorsal stripe, continuous through
    # the hip and shoulder junctions because both use the same local field.
    phase = z*38 + 2.7*(y-.42) + .57*sin(z*17+y*10) + 1.15*sin((y-.33)*9)**2
    band = ramp(.15, .95, cos(phase))
    flank = ramp(.043, .099, abs(x))*(.66+.34*ramp(.28, .53, y))
    broken = .79+.21*sin(y*25+z*13+2*abs(x))**2
    dorsal = bell(x/.029)*ramp(.51,.60,y)*(.61+.16*sin(z*30))
    return blend(color, STRIPE, clamp(.93*band*flank*broken+dorsal))


def body_weights(z):
    if z < -.21:
        return skin('Pelvis', 'Spine', (z+.50)/.29)
    if z < .26:
        return skin('Spine', 'Chest', (z+.21)/.47)
    return skin('Chest', 'Neck', (z-.26)/.22)


TRUNK = [(-.565,.009,.021,.452),(-.545,.056,.073,.457),(-.514,.090,.100,.457),
         (-.468,.111,.111,.457),(-.402,.128,.116,.451),(-.323,.128,.117,.448),
         (-.230,.126,.113,.455),(-.092,.122,.121,.453),
         (.072,.139,.140,.449),(.205,.154,.164,.441),(.300,.132,.157,.461),
         (.364,.108,.132,.511),(.429,.091,.100,.553),(.490,.072,.077,.589),
         (.535,.044,.057,.604),(.550,.012,.022,.607)]


def edge_loop(lo, hi, left, right):
    return ([(lo,j) for j in range(left,right)] + [(i,right) for i in range(lo,hi)] +
            [(hi,j) for j in range(right,left,-1)] + [(i,left) for i in range(hi,lo,-1)])


def build_body(mesh):
    sides = 40
    labels = sorted({TRUNK[0][0]+(TRUNK[-1][0]-TRUNK[0][0])*i/43 for i in range(44)}
                    | {-.516,-.293,.115,.305})
    # Two rows of quadrilateral limb openings. The rings below them share
    # indices with the torso, with a continuous deformation at shoulder/hip.
    portals = []
    for fore, low, high in ((False,-.516,-.293),(True,.115,.305)):
        upper=10 if fore else 9
        lower=17 if fore else 18
        for side, tag, left, right in ((1,'R',upper,lower),(-1,'L',sides-lower,sides-upper)):
            portals.append((fore,side,tag,labels.index(low),labels.index(high),left,right))
    grid = []
    for i,z in enumerate(labels):
        width, depth, center = profile(TRUNK, z)
        row = []
        for j in range(sides):
            a = TAU*j/sides
            # The rump's top follows the sacrum; its underside tucks in
            # between the thighs instead of continuing as a round shell.
            tuck=.044*ramp(.30,.54,-z)*max(0,-cos(a))**2
            p = (sin(a)*width, center+cos(a)*depth+tuck, z)
            weights = body_weights(z)
            for fore,side,tag,lo,hi,left,right in portals:
                if lo <= i <= hi and left <= j <= right:
                    on_edge=j in (left,right)
                    t=(.23 if on_edge else .56) if fore else (.24 if on_edge else .51)
                    weights=mix_weights(weights, solid(('Fore' if fore else 'Hind')+tag), t)
                    break
            row.append(append(mesh,vertex(p,body_color(p),weights)))
        grid.append(row)
    for i in range(len(grid)-1):
        for j in range(sides):
            if any(lo<=i<hi and left<=j<right for _,_,_,lo,hi,left,right in portals):
                continue
            k=(j+1)%sides
            mesh.faces.append((grid[i][j],grid[i][k],grid[i+1][k],grid[i+1][j]))
    mesh.faces.extend((tuple(reversed(grid[0])),tuple(grid[-1])))
    for fore,side,tag,lo,hi,left,right in portals:
        name=('Fore' if fore else 'Hind')+tag
        outline=[grid[i][j] for i,j in edge_loop(lo,hi,left,right)]
        limb(mesh, outline, fore, side, name)


def limb(mesh, outline, fore, side, name):
    z0 = .25 if fore else -.388
    x0 = side*(.105 if fore else .115)
    # Hip muscle, hock, ankle and four front toes. Profile values are tied to
    # actual joint heights so they hold when the existing two-bone IK folds.
    sections = [(.030,.019,.036,.034),(.038,.035,.060,.036),(.060,.041,.067,.028),
                (.085,.038,.047,.012 if fore else -.028),(.119,.027,.030,-.006 if fore else -.038),
                (.178,.026,.031,-.018 if fore else .005),(.265,.034,.038,-.025 if fore else .080),
                (.325,.042,.052,-.018 if fore else .059),(.380,.057 if fore else .054,.065 if fore else .079,0 if fore else .012),
                (.433,.070 if fore else .066,.084 if fore else .095,0 if fore else -.011)]
    portal_origin=Vector(tuple(sum(mesh.points[i][axis] for i in outline)/len(outline) for axis in range(3)))
    angles = [atan2(mesh.points[i][0]-portal_origin.x,mesh.points[i][2]-portal_origin.z) for i in outline]
    # The portal perimeter samples the long and short sides at different
    # lengths. Keep those angular positions on the cuff to avoid twisted faces.
    previous = outline
    for ring in range(1,18):
        t = ring/17
        y = .427-(.427-.030)*t
        w,d,z = profile(sections,y)
        row = []
        for k,a in enumerate(angles):
            outer = Vector(mesh.points[outline[k]])
            x = x0+w*sin(a)
            toe = cos(a)
            toe_ridge = .004*max(0,toe)**2*cos(11*a)*(1-ramp(.045,.079,y))
            p=(x,y,z0+z+(d+toe_ridge)*toe)
            cuff = ramp(.00,.22 if fore else .32,t)
            pos=tuple(outer.lerp(Vector(p),cuff))
            shade=body_color(pos)
            natural=blend(HONEY,ORANGE,.39*(1-ramp(.04,.31,y)))
            off=side*.22 if fore else .65
            rings=ramp(.21,.89,cos(y*55+a*.44+off+1.05*sin(a+y*8)))
            natural=blend(natural,STRIPE,.67*rings*ramp(.05,.17,y))
            color=blend(shade,natural,ramp(.05,.27,t))
            weights=(skin(name+'Paw',name+'Knee',(y-.076)/.185) if y<.22 else
                     skin(name+'Knee',name,(y-.228)/.159))
            weights=mix_weights(mesh.weights[outline[k]],weights,cuff)
            row.append(append(mesh,vertex(pos,color,weights)))
        for j,index in enumerate(previous):
            k=(j+1)%len(row)
            mesh.faces.append((index,previous[k],row[k],row[j]))
        previous=row
    mesh.faces.append(tuple(previous))
    pad=rgb('8d594d')
    for j in (-1,0,1):
        ellipsoid(mesh,(x0+j*.018,.030,z0+.083),(.009,.004,.013),pad,solid(name+'Paw'),8,4)
    ellipsoid(mesh,(x0,.030,z0+.041),(.025,.0038,.023),rgb('805447'),solid(name+'Paw'),10,5)


HEAD = [(.490,.009,.049,.028,.505),(.508,.049,.093,.052,.509),(.527,.079,.124,.066,.505),
        (.549,.101,.140,.079,.502),(.574,.113,.139,.089,.500),(.599,.124,.126,.100,.496),
        (.625,.130,.118,.100,.492),(.654,.127,.106,.096,.486),(.686,.106,.086,.084,.480),
        (.713,.074,.063,.065,.477),(.735,.025,.025,.030,.474),(.740,.002,.003,.003,.474)]


def head_front(x,y):
    width, forward, _, center=profile(HEAD,y)
    base=center+forward*sqrt(max(.001,1-(x/max(.002,width))**2))
    nasal=.035*bell(x/.036)*bell((y-.575)/.052)
    bridge=.013*bell(x/.052)*bell((y-.627)/.042)
    pads=.024*bell((abs(x)-.042)/.028)*bell((y-.546)/.021)
    socket=.021*bell((abs(x)-.078)/.033)*bell((y-.628)/.023)
    cheek=.009*bell((abs(x)-.103)/.022)*bell((y-.582)/.027)
    groove=.005*bell(x/.010)*bell((y-.547)/.015)
    return base+nasal+bridge+pads-socket+cheek-groove


def frontal_angle(x,y):
    width=profile(HEAD,y)[0]
    ratio=max(-.999,min(.999,x/max(.002,width)))
    return atan2(ratio,sqrt(1-ratio*ratio))


def face_uv(a,y):
    return (.014+.595*((a+pi)/TAU), .018+.964*((y-.490)/.250))


def face_weights(a,y):
    if cos(a)<-.35:
        return skin('Neck','Head',(y-.499)/.104)
    jaw=.88*(1-ramp(.514,.548,y))*ramp(.42,.85,cos(a))
    return mix_weights(solid('Head'),solid('Jaw'),jaw)


def face_color(p,a):
    x,y,z=p
    front=ramp(.12,.86,cos(a))
    color=blend(HONEY,ORANGE,.37*front)
    chin=(1-ramp(.533,.561,y))*front*(1-.45*ramp(.055,.108,abs(x)))
    whisker_pad=bell((abs(x)-.041)/.031)*bell((y-.546)/.022)*front
    outer_eye=bell((abs(x)-.076)/.052)*bell((y-.624)/.033)*front
    color=blend(color,CREAM,max(.76*chin,.88*whisker_pad,.43*outer_eye))
    back=max(0,-cos(a))*ramp(.15,.92,cos(y*107+z*16))*ramp(.596,.69,y)
    return blend(color,STRIPE,.42*back)


def build_face(coat,detail):
    h,w=42,68
    ys=[.490+.250*i/h for i in range(h+1)]
    theta=[-pi+TAU*j/w for j in range(w)]
    rows=[]
    # Bridge the eyelid rings directly onto the eye sockets in the skull.
    sockets=((16,29,21,32,-1,'L'),(16,29,36,47,1,'R'))
    for i,y in enumerate(ys):
        width,_,back,center=profile(HEAD,y)
        ring=[]
        for j,a in enumerate(theta):
            x=width*sin(a)
            z=head_front(x,y) if cos(a)>=0 else center+back*cos(a)
            p=(x,y,z)
            ring.append(append(coat,vertex(p,face_color(p,a),face_weights(a,y),face_uv(a,y))))
        rows.append(ring)
    for i in range(h):
        for j in range(w):
            if any(lo<=i<hi and left<=j<right for lo,hi,left,right,_,_ in sockets):
                continue
            k=(j+1)%w
            coat.faces.append((rows[i][j],rows[i][k],rows[i+1][k],rows[i+1][j]))
    coat.faces.extend((tuple(reversed(rows[0])),tuple(rows[-1])))
    # At the back of the head, the face texture wraps within its atlas region.
    # Only the loops of the seam need separate UVs, not separate geometry.
    coat.face_uv_seam={face_index for face_index,face in enumerate(coat.faces)
                       if any(coat.uvs[i][0]<.02 for i in face) and
                       any(.598<coat.uvs[i][0]<.612 for i in face)}
    for lo,hi,left,right,side,tag in sockets:
        build_socket(coat,detail,[rows[i][j] for i,j in edge_loop(lo,hi,left,right)],side,tag)


EYE_CENTER_X = .074
EYE_CENTER_Y = .630
EYE_HALF_WIDTH = .0315


def aperture(a, side, radius, closed=0):
    u=cos(a)
    x=side*(EYE_CENTER_X+EYE_HALF_WIDTH*u*radius)
    y=EYE_CENTER_Y+.007*u*radius-.0015*closed
    height=(.0193 if sin(a)>0 else .0168)*sin(a)*(1-.11*abs(u))
    return x,y+height*radius*(1-.985*closed)


def build_socket(coat,detail,outline,side,tag):
    name='Blink'+tag
    phases=[atan2((coat.points[index][1]-EYE_CENTER_Y)/.034,
                  (side*coat.points[index][0]-EYE_CENTER_X)/.051) for index in outline]

    def lid(index,a,blend_in,closed):
        x0,y0,_=coat.points[index]
        k=closed*blend_in**1.25
        x1,y1=aperture(a,side,1,k)
        x=x0+(x1-x0)*blend_in
        y=y0+(y1-y0)*blend_in
        phi=frontal_angle(x,y)
        z=head_front(x,y)+.0075*sin(pi*blend_in)*(.55+.45*k)-.0022*blend_in
        p=(x,y,z)
        shadow=(.88 if sin(a)>0 else .66)*ramp(.76,1,blend_in)
        c=blend(face_color(p,phi),rgb('3b261b'),shadow)
        return vertex(p,c,solid('Head'),face_uv(phi,y))

    previous=outline
    morph=coat.keys.setdefault(name,{})
    for blend_in in (.25,.46,.65,.82,.92,1):
        row=[]
        for i,a in zip(outline,phases):
            j=append(coat,lid(i,a,blend_in,0))
            morph[j]=lid(i,a,blend_in,1)[0]
            row.append(j)
        for j,i in enumerate(previous):
            k=(j+1)%len(row)
            coat.faces.append((i,previous[k],row[k],row[j]))
        previous=row

    def eye_vertex(a,r,close):
        x,y=aperture(a,side,r,close)
        _,open_y=aperture(a,side,r)
        z=head_front(x,y)-.0018+.0135*(1-r*r)*(1-close)
        u=.023+.72*clamp(.5+(side*x-EYE_CENTER_X)/.069)
        v=.023+.94*clamp(.5+(open_y-EYE_CENTER_Y)/.047)
        return ((x,y,z),(1,1,1),solid('Eye'+tag),(u,v))

    gaze=[[eye_vertex(a,.001+.999*i/11,0) for a in phases] for i in range(12)]
    start=detail.grid(gaze,closed=True)
    detail.deformation(name,start,[eye_vertex(a,.001+.999*i/11,1)[0] for i in range(12) for a in phases])


def build_ear(coat, side, tag):
    ridges=[(.650,.042,.030,.081,.467),(.692,.052,.031,.093,.456),(.725,.049,.025,.104,.449),
            (.756,.037,.020,.116,.445),(.790,.023,.014,.132,.440),(.819,.007,.006,.143,.434),
            (.829,.0016,.002,.147,.431)]
    rows=[]
    for i in range(17):
        y=.650+.179*i/16
        rx,rz,x,z=profile(ridges,y)
        row=[]
        for u in samples(34):
            a=u*TAU
            front=max(0,cos(a))
            hollow=front**4*ramp(.672,.722,y)*(1-.68*ramp(.786,.829,y))
            p=(side*x+sin(a)*rx,y,z+cos(a)*rz-.025*hollow)
            edge=blend(HONEY,AMBER,.64*(1-front))
            warm=blend(rgb('804329'),rgb('c2784d'),.35+.44*ramp(.705,.824,y))
            edge_fur=.32*bell((abs(sin(a))-.57)/.211)*front*ramp(.685,.738,y)
            color=blend(blend(edge,warm,hollow*.95),CREAM,edge_fur)
            row.append(vertex(p,color,skin('Head','Ear'+tag,(y-.653)/.086)))
        rows.append(row)
    coat.grid(rows,closed=True,caps=True)


def muzzle(coat, details):
    jaw=solid('Jaw')
    nose=[
        (-.026,.581,.664),(-.020,.586,.670),(-.010,.584,.677),(0,.583,.679),(.010,.584,.677),
        (.020,.586,.670),(.026,.581,.664),(.022,.571,.669),(.012,.572,.678),
        (0,.556,.678),(-.012,.572,.678),(-.022,.571,.669)
    ]
    rows=[]
    for scale,depth,c in ((1,-.009,'633122'),(1,0,'88442c'),(.78,.005,'b36246'),(.08,.007,'bf7053')):
        rows.append([vertex((x*scale,.577+(y-.577)*scale,z+depth),rgb(c),solid('Head')) for x,y,z in nose])
    coat.grid(rows,closed=True,caps=True)
    whisker_start=len(details.uvs)
    for side in (-1,1):
        marks=[(.002,.555,.0012),(.003,.544,.00105),(.022,.537,.00115),(.048,.532,.0011),(.073,.539,.00045)]
        coat.cord([((side*x,y,head_front(side*x,y)+.001),r) for x,y,r in marks],
                  rgb('673f29'),jaw,sides=5)
        ellipsoid(coat,(side*.017,.575,.677),(.006,.0044,.0032),rgb('683d2c'),solid('Head'),12,6)
        for i in range(6):
            x=side*(.033+i%3*.011)
            y=.548+(i//3)*.008
            z=head_front(x,y)
            ellipsoid(coat,(x,y,z+.0008),(.0020,.0013,.0010),rgb('9a6441'),solid('Head'),7,4)
        for i in range(5):
            x=side*(.043+i*.0022)
            y=.555-i*.0068
            z=head_front(x,y)+.002
            length=.151-.008*(i%3)
            drop=(i-2)*.020
            details.cord([((x,y,z),.00083),
                          ((side*.087,y+.010-drop*.26,z+.028),.00067),
                          ((side*(length-.014),y+.008-drop*.63,z+.047),.00051),
                          ((side*(length+.043),y+.002-drop,z+.042),.00028),
                          ((side*(length+.062),y-.007-drop*1.15,z+.015),.00012)],
                         rgb('e1cdb1'),solid('Head'),sides=4)
        for i in range(2):
            x=side*(.054+i*.014)
            y=.666-i*.005
            z=head_front(x,y)+.001
            details.cord([((x,y,z),.00061),((x+side*.012,y+.032,z+.015),.00042),
                          ((x+side*.027,y+.057,z+.023),.00015)],rgb('bca07c'),solid('Head'),sides=4)
    details.uvs[whisker_start:]=[(.89,.5)]*(len(details.uvs)-whisker_start)


def build_tail(mesh, rig):
    radii=[.052,.049,.041,.030,.021,.008]
    sections=[]
    for i,w in enumerate(radii):
        x,z,y=rig.data.bones['Tail'+str(i)].head_local
        sections.append((z,x,y,w))
    sections.append((1.355,.079,.684,.001))
    rows=[]
    for i in range(38):
        v=i/37
        depth=.498+.857*v
        x,y,w=profile(sections,depth)
        tip=ramp(.57,1,v)
        x+=.073*tip
        y-=.103*tip
        k=next((j for j in range(5) if depth<=sections[j+1][0]),4)
        t=(depth-sections[k][0])/(sections[k+1][0]-sections[k][0])
        weights=skin(f'Tail{k}',f'Tail{k+1}',t)
        if i<4:
            weights=mix_weights(solid('Pelvis'),weights,ramp(0,4,i))
        row=[]
        for u in samples(18):
            a=u*TAU
            band=ramp(.12,.87,cos(v*43+.32*sin(a*2)+.32*sin(v*9)))
            color=blend(blend(HONEY,AMBER,.49*max(0,cos(a))),SHADOW,clamp(.95*band*ramp(.02,.17,v)+.86*ramp(.91,1,v)))
            row.append(vertex((x+w*sin(a),y+w*.97*cos(a),-depth),color,weights))
        rows.append(row)
    mesh.grid(rows,closed=True,caps=True)


def write_texture(name, color):
    import struct
    import zlib
    height,width=color.shape[:2]
    pixels=(np.clip(color,0,1)*255+.5).astype(np.uint8)[::-1]
    def chunk(tag,data):
        return struct.pack('!I',len(data))+tag+data+struct.pack('!I',zlib.crc32(tag+data))
    data=b''.join(b'\x00'+row.tobytes() for row in pixels)
    path=HERE/name
    path.write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('!2I5B',width,height,8,2,0,0,0))+
                     chunk(b'IDAT',zlib.compress(data,9))+chunk(b'IEND',b''))
    image=bpy.data.images.load(str(path),check_existing=False)
    image.pack()
    return image


def array_ramp(a,b,x):
    t=np.clip((x-a)/(b-a),0,1)
    return t*t*(3-2*t)


def make_coat_texture():
    v,u=np.mgrid[0:512,0:768]/np.array([511,767])[:,None,None]
    a=((u-.014)/.595-.5)*TAU
    y=.490+.250*(v-.018)/.964
    x=np.abs(np.sin(a))*np.interp(y,[p[0] for p in HEAD],[p[1] for p in HEAD])
    forehead=(y-.630)/.100
    center=.010+.015*np.clip(forehead,0,1)+.016*np.sin(forehead*pi)**2
    brow=.048+.023*np.clip(forehead,0,1)+.007*np.sin(forehead*11)
    grain=.041*np.sin(618*u+6*np.sin(v*41+u*5))+.026*np.sin(812*u+v*75)*np.sin(211*v+u*60)
    grain+=.023*np.sin(461*u-43*v+3*np.sin(u*19-v*29))
    mottle=.044*np.sin(139*u+11*v)*np.sin(191*v-53*u)+.025*np.sin(81*u-51*v+4*np.sin(v*25))
    fade=array_ramp(.635,.659,y)*array_ramp(.17,.70,np.cos(a))
    waved=.0018*np.sin(104*x+y*168)+.0012*np.sin(y*287+a*27)
    m=np.maximum(np.exp(-((x-center-waved)/(.005+.003*np.clip(forehead,0,1)))**2),
                 .92*np.exp(-((x-brow-waved)/.0062)**2))*fade
    cheek_gate=array_ramp(.061,.108,x)*array_ramp(-.38,.33,np.cos(a))
    cheek=cheek_gate*(.85*np.exp(-((y-.579-.021*array_ramp(.060,.123,x)-waved)/.0084)**2)+
                      .76*np.exp(-((y-.552-.023*array_ramp(.060,.123,x)-waved)/.0071)**2))
    nasal=.21*np.exp(-((x-.019)/.006)**2-((y-.606)/.019)**2)*array_ramp(.45,.87,np.cos(a))
    face=np.stack((.979+grain*.58+mottle*.44-.45*m-.31*cheek-nasal*.45,
                   .951+grain*.61+mottle*.53-.58*m-.41*cheek-nasal*.61,
                   .911+grain*.65+mottle*.58-.63*m-.52*cheek-nasal*.74),axis=-1)
    sep=.020*np.sin(398*v+16*np.sin(u*32))+.018*np.sin(681*v+u*94)+.013*np.sin(235*v-80*u)*np.sin(u*171+v*243)
    fur=np.stack((.979+sep+mottle*.56,.967+sep+mottle*.62,.951+sep+mottle*.66),axis=-1)
    return write_texture('simba-116-coat.png',np.where((u<.63)[:,:,None],face,fur))


def make_iris_texture():
    v,u=np.mgrid[0:128,0:128]/127
    x=2*((u-.023)/.72-.5)
    y=2*((v-.023)/.94-.5)
    radius=np.sqrt((x*1.04)**2+(y*.94)**2)
    a=np.arctan2(y*.94,x*1.04)
    fibers=.5+.5*np.sin(a*50+2*np.sin(a*17)+radius*16)
    pits=.5+.5*np.sin(a*28-radius*23+np.sin(a*7))
    olive=array_ramp(.36,.88,radius)
    dark=array_ramp(.74,1.00,radius)
    gold=np.stack((.86-.14*olive+.08*fibers-.46*dark,
                   .56-.11*olive+.07*fibers-.34*dark,
                   .18+.07*olive+.06*pits-.18*dark),axis=-1)
    pupil=(np.abs(x+.012)/.207)**1.62+(np.abs(y-.032)/.71)**2
    edge=array_ramp(.89,1.06,pupil)[:,:,None]
    iris=edge*gold+(1-edge)*np.array([.055,.043,.033])
    # Small painted catchlight keeps the eye readable under the game's
    # diffuse overhead light without adding another mesh or light.
    highlight=(1-array_ramp(.28,1,((x+.22)/.12)**2+((y-.37)/.14)**2))[:,:,None]
    iris=iris*(1-.79*highlight)+np.array([1,.96,.85])*.79*highlight
    return write_texture('simba-116-iris.png',np.where((u<.755)[:,:,None],iris,1))


def finalise(obj, mesh, image):
    uv=obj.data.uv_layers.new(name='Paint atlas')
    for loop in obj.data.loops:
        u,v=mesh.uvs[loop.vertex_index]
        uv.data[loop.index].uv=(u,v)
    for i in getattr(mesh,'face_uv_seam',set()):
        face=obj.data.polygons[i]
        if len(face.vertices)!=4:
            continue
        for loop in face.loop_indices:
            u,v=uv.data[loop].uv
            if u<.02:
                uv.data[loop].uv=(u+.595,v)
    material=obj.data.materials[0]
    nodes=material.node_tree.nodes
    links=material.node_tree.links
    fibre=nodes.new('ShaderNodeTexImage')
    fibre.image=image
    multiply=nodes.new('ShaderNodeMixRGB')
    multiply.blend_type='MULTIPLY'
    multiply.inputs[0].default_value=1
    color=next(node for node in nodes if node.type=='VERTEX_COLOR')
    shader=nodes.get('Principled BSDF')
    links.new(color.outputs['Color'],multiply.inputs[1])
    links.new(fibre.outputs['Color'],multiply.inputs[2])
    links.new(multiply.outputs[0],shader.inputs['Base Color'])
    shader.inputs['Specular IOR Level'].default_value=.32 if 'Iris' in mesh.material else .27
    bpy.context.view_layer.objects.active=obj
    obj.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.delete_loose()
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    obj.select_set(False)


def write_assets():
    bpy.ops.wm.open_mainfile(filepath=str(HERE/'simba.blend'))
    rig=next(obj for obj in bpy.context.scene.objects if obj.type=='ARMATURE')
    for obj in list(bpy.context.scene.objects):
        if obj != rig:
            bpy.data.objects.remove(obj,do_unlink=True)
    for joint in rig.pose.bones:
        joint.matrix_basis.identity()
    coat=Mesh('Simba coat and eyelids','Matte ginger tabby coat',.88)
    detail=Mesh('Simba eyes and vibrissae','Iris and whiskers',.45)
    build_body(coat)
    build_face(coat,detail)
    for side, tag in ((-1,'L'),(1,'R')):
        build_ear(coat,side,tag)
    muzzle(coat,detail)
    build_tail(coat,rig)
    finalise(coat.build(rig),coat,make_coat_texture())
    finalise(detail.build(rig),detail,make_iris_texture())
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                view=area.spaces.active
                view.region_3d.view_location=xyz((0,.45,-.19))
                view.region_3d.view_rotation=Euler((1.23,0,.78),'XYZ').to_quaternion()
                view.region_3d.view_distance=2.58
                view.overlay.show_overlays=False
                view.shading.color_type='VERTEX'
    bpy.context.view_layer.objects.active=rig
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE/'simba-116.blend'),compress=True)
    export_glb(PROJECT/'src/assets/pets/simba.glb')


def export_glb(output):
    bpy.context.scene.frame_set(1)
    bpy.ops.export_scene.gltf(filepath=str(output),export_format='GLB',export_animations=False,
        export_extras=True,export_skins=True,export_morph_normal=False,
        export_try_sparse_sk=True,export_try_omit_sparse_sk=True,
        export_vertex_color='ACTIVE',export_all_vertex_colors=False,
        export_image_format='JPEG',export_image_quality=92,
        export_draco_mesh_compression_enable=False)
    compact(output)


if __name__=='__main__':
    if '--' in sys.argv:
        import argparse
        parser=argparse.ArgumentParser()
        parser.add_argument('--export',type=Path,required=True)
        export_glb(parser.parse_args(sys.argv[sys.argv.index('--')+1:]).export.resolve())
    else:
        write_assets()
