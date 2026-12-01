"""Export garment-only overlays for the approved resident rigs."""
import sys
from pathlib import Path
from math import sin, cos, pi
import bpy

ROOT = Path(__file__).resolve().parents[2]
ART = ROOT / 'art/characters'
sys.dont_write_bytecode = True
sys.path.insert(0,str(ART))
from export import export
from model import Resident
from wardrobe import lower_mesh, sneakers
from mesh import Mesh, blend, rgb, skin, solid, ramp, steps

def coat(r, color, detail):
    h,s,n=r.hip,r.shoulder,r.neck
    m=Mesh('Down jacket with baffled panels','Matte ripstop',.86)
    width=.212 if r.woman else .232
    z=.143 if r.woman else .153
    shape=[(h-.069,width,.135,-.005),(h-.027,width+.006,z,-.006),(h+.10,width-.016,z,-.009),
           (s-.095,width+.012,z+.013,-.009),(s,width,.112,-.010),(s+.059,.120,.09,-.010),
           (n-.016,.090,.079,-.014),(n+.039,.085,.075,-.014)]
    def warp(x,y,z,a,t):
        baffle=.012*sin(6*pi*t)**2
        return x+sin(a)*baffle,y,z+cos(a)*baffle
    def paint(t,a):
        seam=(.5+.5*cos(t*12*pi))**12
        return blend(color,detail,.15*seam+.20*max(0,-cos(a)))
    m.lathe(shape,(0,0,0),paint,lambda t:skin('Pelvis','Chest',ramp(.04,.44,t)),rings=44,sides=23,warp=warp)
    r.sleeves(m,color,detail,True,style='zip')
    for t in range(7):
        a=h-.06+t*(n-h+.09)/7
        b=h-.06+(t+1)*(n-h+.09)/7
        from mesh import profile
        _,az,center=profile(shape,a);_,bz,end=profile(shape,b)
        m.cord([((0,a,az+center+.013),.004),((0,b,bz+end+.013),.004)],detail,
               skin('Pelvis','Chest',ramp(.04,.44,t/7)),sides=5)
    for side,suffix in [(-1,'L'),(1,'R')]:
        x=side*r.arm_x;y=s-r.arm-r.forearm
        m.lathe([(y-.085,.012,.014,0),(y-.073,.035,.038,0),(y-.028,.045,.039,0),
                 (y+.030,.040,.034,0)],(x,0,0),lambda t,a:detail,lambda t:solid('Wrist'+suffix),rings=9,sides=16)
    # Ribbed knit beanie, kept a separate accessory in the fit registry.
    cap=Mesh('Rib knit beanie','Wool pigment',.95)
    top=r.portrait.height
    cap.lathe([(top+.055,.148,.142,-.010),(top+.081,.151,.146,-.015),
               (top+.113,.148,.139,-.016),(top+.177,.110,.106,-.019),
               (top+.216,.062,.060,-.023),(top+.226,.011,.010,-.023)],
              (0,0,0),lambda t,a:blend(detail,color,.22+.16*cos(a*28)**2),lambda t:solid('Head'),rings=21,sides=27)
    return m,cap

for role in ('vlad','alina'):
    bpy.ops.wm.open_mainfile(filepath=str(ART/'remake'/(role+'.blend')))
    r=Resident(role);rig=bpy.data.objects['Resident']
    for obj in list(bpy.context.scene.objects):
        if obj != rig:bpy.data.objects.remove(obj,do_unlink=True)
    colors=('356574','182e38','293d50') if role=='vlad' else ('ba6357','623d4c','665967')
    color,detail,lower=map(rgb,colors)
    jacket,cap=coat(r,color,detail)
    r.garment(rig,jacket,'upper','snow-visit')
    r.garment(rig,cap,'accessory','snow-visit')
    r.garment(rig,lower_mesh(r,'winter trousers',lower,'cargo' if role=='vlad' else 'joggers'),'lower','snow-visit')
    boot=sneakers(r,rgb('2c333b'),rgb('886d58'),'high')
    r.garment(rig,boot,'footwear','snow-visit')
    export(ROOT/'src/assets/snow-valley'/('winter-'+role+'.glb'),animate=False)
