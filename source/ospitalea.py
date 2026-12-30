# Rebuild from the project directory with Blender 4.3, background mode.
import bpy, math, mathutils, random, os, sys, json
from math import sin,cos,pi,radians as rad
from mathutils import Vector
from functools import lru_cache
rng=random.Random(855)
pick=rng.choice
rand=rng.uniform
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
campus=('auzoa','familia','odola','atarian','etxean','zerbitzuak','autoa')
special=('haurrak','hezurrak','bihotza','kirurgia')
variant=next((x for x in args if x in ('kontsultak','arreta','solairua','larrialdiak','zentroa')+special+campus), '')
face='faces' in args
proof='proof' in args
sc.render.engine="CYCLES"
sc.cycles.samples=4 if proof else (30 if face else (16 if variant in special or variant in campus else 21 if variant else 44))
sc.cycles.use_denoising=False
sc.cycles.max_bounces=4
sc.cycles.diffuse_bounces=2
sc.cycles.glossy_bounces=1
sc.cycles.use_adaptive_sampling=True
sc.render.use_persistent_data=True
sc.render.film_transparent=True
sc.render.image_settings.file_format='PNG'
sc.render.image_settings.color_mode='RGBA'
sc.render.resolution_percentage=100
sc.view_settings.view_transform='Khronos PBR Neutral'
sc.world=bpy.data.worlds.new("Zerua")
sc.world.use_nodes=True
sky=sc.world.node_tree.nodes.get('Background')
sky.inputs['Color'].default_value=(.75,.88,1,1)
sky.inputs['Strength'].default_value=.67
def light(typ,pos,target,power,col,size):
    data=bpy.data.lights.new('Argia',typ);data.energy=power;data.color=col
    if typ=='SUN':data.angle=size
    else:data.shape='DISK';data.size=size
    ob=bpy.data.objects.new('Argia',data);sc.collection.objects.link(ob)
    ob.location=pos;ob.rotation_euler=(Vector(target)-ob.location).to_track_quat('-Z','Y').to_euler()
light('SUN',(-8,-5,13),(0,0,0),2.04,(1,.90,.76),.22)
light('AREA',(2,-5,12),(0,0,0),610,(.92,.98,1),10)
if face:light('AREA',(1,2,4),(0,0,1.3),80,(1,.90,.8),2.3)
cam=bpy.data.cameras.new("Kamera");co=bpy.data.objects.new('Kamera',cam)
sc.collection.objects.link(co);sc.camera=co
def setupcam(aw,el,w,x,y,z):
    a=rad(aw);p=rad(el)
    cam.type='ORTHO';cam.ortho_scale=w
    dir=Vector((sin(a)*cos(p),-cos(a)*cos(p),sin(p)))
    co.location=Vector((x,-z,y))+dir*60
    co.rotation_euler=(-dir).to_track_quat('-Z','Y').to_euler()
@lru_cache(None)
def mat(c):
    glow=c.startswith('+');h=c.strip('#+')
    def fn(u):
        s=int(u,16)/255
        return s/12.92 if s<.04045 else ((s+.055)/1.055)**2.4
    rgb=tuple(fn(h[i:i+2]) for i in [0,2,4])+(1,)
    m=bpy.data.materials.new(c);m.use_nodes=True
    nd=m.node_tree.nodes.get('Principled BSDF')
    nd.inputs['Base Color'].default_value=rgb
    nd.inputs['Roughness'].default_value=.67
    if glow:
        nd.inputs['Emission Color'].default_value=rgb
        nd.inputs['Emission Strength'].default_value=.58
    return m
V=[(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]
F=[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
@lru_cache(None)
def mesh(w,d,h,c,n):
    if n==0:v=[(x*w/2,y*d/2,z*h/2) for x,y,z in V];f=F
    else:
        v=[(cos(i*2*pi/n)*w/2,sin(i*2*pi/n)*d/2,j*h/2) for j in [-1,1] for i in range(n)]
        f=[list(reversed(range(n))),list(range(n,n*2))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    m=bpy.data.meshes.new(c);m.from_pydata(v,[],f);m.materials.append(mat(c));m.update()
    return m
def box(x,y,z,w,h,d,c,b=.026,r=0,rx=0,n=0,ry=0):
    ob=bpy.data.objects.new('B',mesh(w,d,h,c,n));sc.collection.objects.link(ob)
    ob.location=(x,-z,y);ob.rotation_euler=(rad(rx),rad(ry),rad(r))
    if b>.0001:
        be=ob.modifiers.new('B','BEVEL');be.width=min(b,w*.44,h*.44,d*.44);be.segments=2
        be.harden_normals=True
    return ob
B=box
def cy(x,y,z,w,h,c,b=.015,rx=0,n=16,ry=0):return B(x,y,z,w,h,w,c,b,0,rx,n,ry)
font=bpy.data.fonts.load('/usr/share/fonts/truetype/artifacts/nunito/Nunito_700Bold.ttf')
def text(x,y,z,s,size,c,dep=.012):
    m=bpy.data.curves.new('T','FONT');m.font=font;m.body=s;m.size=size;m.align_x='CENTER';m.align_y='CENTER';m.extrude=dep;m.bevel_depth=.005;m.bevel_resolution=1;m.materials.append(mat(c))
    ob=bpy.data.objects.new('T',m);sc.collection.objects.link(ob);ob.location=(x,-z,y);ob.rotation_euler=(pi/2,0,0)
def cross(x,y,z,sz,c,d=.09):
    B(x,y,z,sz,.36*sz,d,c,.03)
    for k in (-1,1):B(x,y+k*sz*.33,z,.36*sz,.34*sz,d,c,.022)
W='fffdf2';snow='f4fbfc';cream='fff4d8';cloud='cce0ec';ice='b3d3de';slate='567694';metal='8babbf';ink='173f5c';navy='234362';ocean='06778a';blue='3189cd';lightblue='72c7e9';sea='1babaa';aqua='47d3bb';mint='abedda';pine='0d706d';red='ff5b50';coral='fb795f';lemon='ffc33f';orange='f4973d';oak='e7ab69';wood='c6814b';honey='f9cc8f'
def plant(x,y,z,s=1,pot=W):
    cy(x,y+.22*s,z,.54*s,.44*s,pot,.035*s,n=8)
    cy(x,y+.425*s,z,.57*s,.09*s,pot,.012,n=8)
    cy(x,y+.477*s,z,.46*s,.02*s,'72523b',.004,n=8)
    for i in range(7):
        a=i*360/7
        B(x+.18*s*sin(rad(a)),y+(.71+rand(-.09,.09))*s,z+.18*s*cos(rad(a)),.187*s,rand(.48,.74)*s,.125*s,pick(['339859','4db85b','2ba36c','78c751']),.034*s,a,rand(24,46))
    B(x,y+.93*s,z,.2*s,.92*s,.2*s,'80d052',.04,18,-6)
def potflowers(x,y,z):
    cy(x,y+.125,z,.25,.25,'65cabb')
    for i in range(4):
        xx=x+rand(-.11,.11);zz=z+rand(-.08,.08);yy=y+rand(.35,.52)
        B(xx,y+.29,zz,.025,.32,.025,'40ad61',0)
        B(xx,yy,zz,.12,.12,.12,pick([red,lemon,W]),.028,r=rand(-20,20))
def window(x,w,y=1.99,h=1.96):
    B(x,y,-4.755,w+.17,h+.18,.14,metal)
    B(x,y,-4.665,w,h,.14,'+8adcf4')
    for i in range(3):
        B(x-w/2+w*(.17+.33*i),y-h/2+.24,-4.58,w*.33,.5,.04,pick(['+7bcdae','+7acec7','+b5e597']))
    for i in [1,-1]:
        B(x+i*w*.5,y,-4.54,.105,h+.15,.18,W)
        B(x,y+i*h*.5,-4.54,w+.18,.105,.18,W)
    B(x,y,-4.55,.105,h,.14,W)
    B(x,y+.28,-4.53,w,.085,.12,W)
    B(x,y-h/2-.03,-4.48,w+.28,.125,.36,honey)
    for i in [-.27,.23]:B(x+w*i,y+.18,-4.582,.105,h*.54,.018,'+bdeff7',.008,0,0,0,23)
def screen(x,y,z):
    B(x,y+.135,z,.10,.27,.15,slate);B(x,y+.03,z,.51,.06,.33,metal)
    B(x,y+.41,z,.85,.51,.1,navy,.04)
    B(x,y+.41,z+.055,.783,.45,.012,'+3c98b2')
    B(x-.205,y+.41,z+.07,.29,.34,.02,'+98e4ec')
    for i in range(3):B(x+.165,y+.52-.08*i,z+.072,.32,.026,.014,'+afe4ef',0)
    B(x,y+.031,z+.37,.69,.07,.22,slate)
    for i in range(3):B(x,y+.067,z+.31+i*.055,.61,.012,.033,ice,.005)
def chair(x,z,c,flip=1):
    for i in (-1,1):
        for j in (-1,1):B(x+i*.35,.27,z+j*.31,.078,.54,.088,slate)
        B(x+i*.38,.59,z,.06,.32,.09,slate)
        B(x+i*.38,.77,z,.085,.08,.56,slate)
    B(x,.49,z,.75,.19,.72,c,.07)
    B(x,.87,z-.325*flip,.78,.71,.18,c,.07,0,-6*flip)
def cabinet(x,y,z,w,h,d):
    B(x,y+h/2,z,w,h,d,snow)
    B(x,y+h+.04,z,w+.055,.08,d+.05,honey)
    for i in range(3):
        B(x,y+h*(i+.58)/3,z+d*.50,w-.075,h*.28,.062,cloud)
        B(x,y+h*(i+.58)/3+.03,z+d*.5+.065,.27,.043,.09,slate)
def clock(x,y,z):
    cy(x,y,z,.82,.16,navy,rx=90,n=32);cy(x,y,z+.095,.72,.04,W,rx=90,n=32)
    for i in range(12):
        a=pi*i/6
        B(x+.307*sin(a),y+.307*cos(a),z+.12,.028,.058,.022,slate,.003,0,0,0,i*30)
    B(x+.102,y+.06,z+.15,.036,.26,.025,ink,.006,0,0,0,60)
    B(x-.075,y+.043,z+.15,.047,.19,.03,ink,.008,0,0,0,-60)
    cy(x,y,z+.172,.065,.028,coral,rx=90)
def world():
    if variant in campus:
        build_campus(variant)
        return
    # Lawn, approaches, roads and planted roof garden
    B(0,-.8,0,68,.44,60,'85d27a',0)
    for x,z,w,d in [(-14,2,4.7,40),(0,10.15,52,4.8),(0,-12.1,52,4.3),(16,0,4.3,40)]:
        B(x,-.56,z,w+.42,.12 if w<10 else .13,d+.42,'eef3d8',.008)
        B(x,-.51,z,w,.16 if w<10 else .17,d,'8dafbb',0)
    for i in range(-10,11):
        B(i*2,-.411,10.15,1,.008,.105,W,0)
        B(-14,-.424,i*2,.105,.008,1,W,0)
    for i in range(12):B(-3.2,-.412,7.99+.39*i,2,.02,.20,W,0)
    B(0,-.51,0,21.5,.4,11.44,'b6cfd1',.14)
    B(-2.95,-.47,6.45,3.8,.22,3.8,'e2d9bf')
    for x in range(-10,11):B(x,-.425,6.934,.995,.18,1.24,'eedebf',.018)
    B(0,-.285,0,20.56,.49,10.28,'7b9dba',.10)
    B(0,-.13,0,20.63,.19,10.35,W,.065)
    B(0,-.08,0,20.38,.13,10.09,ice,.02)
    for i in range(-10,10):
        for j in range(-5,5):
            color=pick(['d9eeee','e6f4f4','e0eff0','d9e8eb'])
            if j in [-5,-4] and i>=3:color=pick(['c0e8ef','cbeaf2'])
            if i>=3 and j in [-3,-2,-1]:color=pick(['cce7ef','dbeff2'])
            if i< -5 and j>=2:color='ffe6bc' if (i+j)%2==1 else 'ffedcb'
            B(i+.5,-.034,j+.5,.985,.068,.985,color,.009)
    if variant and variant!='zentroa':
        if variant in special:specialty(variant)
        else:new_floor(variant)
        gardens()
        return
    # Colored bands on the floor lead to the lift and exam area
    for x,z,w,d in [(-2.22,3.22,.13,3.56),(1.39,1.45,7.34,.13),(5,.29,.13,2.24),(-.38,-.50,.13,3.8)]:
        B(x,.004,z,w,.006,d,'64d3c4',0)
    for x,z,w,d in [(-2.44,3.12,.11,3.76),(-3.82,1.295,2.86,.11),(-5.22,.97,.11,.73)]:B(x,.006,z,w,.009,d,'ffc251',0)
    B(-2.33,.012,4.43,3.45,.027,1,'138f98')
    for i in range(8):B(-2.33,.027,4.07+i*.10,3.16,.009,.023,'47b8b2',0)
    # Rear wall, glazed panels and trim
    B(0,1.8,-4.97,20.36,3.64,.42,'e2f0f3',.055)
    B(0,.67,-4.735,20.14,1.3,.14,'8acbc9')
    B(0,1.34,-4.675,20.14,.11,.12,W)
    B(0,.12,-4.68,20.13,.24,.14,slate)
    B(0,3.6,-4.93,20.57,.23,.71,W,.055)
    B(0,3.438,-4.68,20.36,.135,.18,sea)
    for x in [-10,9.98]:
        B(x,1.78,-3.04,.36,3.55,3.78,ice,.06)
        B(x,3.57,-3.14,.49,.21,3.9,W)
        B(x,1.65,-1.2,.43,3.42,.34,snow)
        B(x,.53,1.94,.27,1.05,6.24,'b2d8e2')
        B(x,1.06,1.94,.4,.12,6.3,W)
        B(x,.18,1.94,.31,.2,6.21,slate)
        B(x,.78,1.94,.31,.163,6.21,sea)
    for x in [-8.26,-2.62,3.47,8.19]:window(x,2.26 if x<0 else 2.64)
    # Central reception
    B(-5.472,4.104,-4.964,1.90,1.633,.56,ocean,.138)
    B(-5.472,4.137,-4.681,1.783,1.513,.199,sea,.118)
    cross(-5.472,4.14,-4.543,1.164,snow,.298)
    B(-5.48,1.72,-4.57,3.72,3.4,.31,'d77450' if variant else '149f9d')
    for i in range(19):B(-7.23+.194*i,1.73,-4.36,.162,3.35,.105,'f8a071' if variant else '32b9ae',.019)
    if not variant:B(-5.48,2.53,-4.20,3.93,1.00,.24,ocean,.118)
    if not variant:text(-5.11,2.52,-4.039,'Harrera',.724,'+ffffff')
    if not variant:cross(-6.9,2.55,-4.02,.58,W)
    cabinet(-6.66,0,-3.98,1.61,.91,.74)
    cabinet(-4.84,0,-3.98,1.9,.91,.74)
    for i in range(7):
        B(-7.24+i*.16,1.24,-3.97,.148,.49,.35,pick([ink,sea,snow,coral,lemon,blue]),.014)
        B(-7.24+i*.16,1.27,-3.79,.082,.14,.012,W,0)
    potflowers(-4.45,1.02,-4.04)
    B(-5.72,.49,-1.4,5.75,1,.95,'dda46a',.105)
    for i in range(29):B(-8.40+i*.193,.48,-.908,.161,.87,.053,honey,.012)
    B(-5.72,1.035,-1.4,5.93,.16,1.12,W,.065)
    B(-5.72,.12,-.899,5.66,.16,.12,wood)
    B(-5.72,.605,-.841,2.12,.76,.14,sea,.043)
    cross(-5.72,.62,-.733,.55,W)
    screen(-6.83,1.119,-1.43)
    B(-4.04,1.163,-1.393,.68,.069,.48,ocean,.018,-8)
    B(-4.04,1.218,-1.393,.62,.042,.41,snow,.013,-8)
    cy(-7.88,1.247,-1.47,.186,.265,lemon)
    for i in range(4):B(-7.934+i*.035,1.395,-1.46,.032,.29,.031,pick([red,ocean,slate]),.007,0,0,0,i*8-12)
    plant(-8.34,1.1,-1.35,.61,'dc8261')
    potflowers(-3.35,1.095,-1.43)
    plant(-9.13,0,-2.44,1.32,'f6bd65')
    plant(-2.48,0,-3.62,1.23,W)
    # lift
    B(.11,1.55,-4.489,3.53,3.16,.59,slate,.055)
    B(.11,1.435,-4.16,3.01,2.84,.18,navy)
    for k in [-1,1]:
        x=.11+k*.68
        B(x,1.348,-4.025,1.332,2.691,.12,'b1ccdb')
        B(x+.11,1.352,-3.952,.79,2.645,.04,'c2dbe6')
        B(x-.51,1.347,-3.958,.113,2.67,.04,'a3bed4')
        B(.11+k*1.63,1.49,-4.046,.34,2.982,.32,ice)
    B(.11,3.006,-4.046,3.67,.604,.46,navy,.06)
    text(.11,3.014,-3.797,'Igogailua',.49,W)
    B(1.748,1.14,-3.825,.21,.53,.12,ink)
    cy(1.748,1.269,-3.736,.092,.049,'+70eed1',rx=90)
    cy(1.748,1.05,-3.736,.092,.049,'+f7faff',rx=90)
    B(.106,.016,-3.883,3.03,.024,.33,metal)
    clock(-2.19,2.52,-4.20)
    if variant=='zentroa':primary()
    else:
        # Consultation
        B(5.89,1.67,-4.5,2.40,3.36,.51,lightblue)
        B(5.89,2.628,-4.136,3.923,.85,.29,'2676ae',.07)
        text(5.89,2.63,-3.963,'Kontsulta',.68,'+ffffff')
        B(5.756,1.513,-4.195,1.364,.805,.17,snow)
        B(5.756,1.513,-4.073,1.233,.637,.09,ink)
        for i in range(7):B(5.34+i*.137,1.47+sin(i*1.3)*.07,-4.017,.17,.037,.018,'+68ffe0',.006,0,0,0,32*cos(i*1.3))
        cabinet(3.21,0,-3.94,1.42,.94,.74)
        potflowers(2.84,1.063,-3.97)
        for i in range(3):
            cy(3.29+i*.187,1.207,-3.936,.15,.29,W)
            cy(3.29+i*.187,1.383,-3.936,.154,.075,[sea,blue,lemon][i])
        # Care bed
        x=6.958;z=-1.971
        B(x,.492,z,1.823,.26,3.57,slate,.057)
        for k in [-1,1]:
            for m in [-1,1]:
                cy(x+.706*k,.182,z+1.414*m,.33,.15,navy,.028,rx=90)
                cy(x+.706*k,.182,z+1.414*m+.073,.18,.072,ice,rx=90)
                B(x+.706*k,.335,z+1.414*m,.112,.29,.121,metal)
            B(x,1.012,z+1.751*k,1.997,.895,.164,snow,.092)
            B(x,1.073,z+1.751*k+.096,1.447,.446,.09,lightblue,.052)
            B(x+.925*k,1.071,z-.341,.085,.12,1.94,ice)
            for j in [-1,0,1]:B(x+.925*k,.875,z-.341+j*.913,.095,.46,.095,ice)
        B(x,.736,z,1.867,.353,3.452,W,.09)
        B(x,.983,z-1.159,1.358,.296,.73,snow,.114)
        B(x,.938,z+.538,1.9,.212,2.25,'4eb5e5',.093)
        B(x,1.039,z-.407,1.897,.084,.331,'bae8f5',.045)
        for k in [-1,1]:B(x+.885*k,.818,z+.53,.17,.358,2.139,'3ca2d5',.058)
        x=8.251;z=-2.938
        cy(x,1.173,z,.052,2.129,metal)
        B(x,2.203,z,.749,.052,.059,slate)
        B(x-.238,1.887,z,.278,.475,.143,snow)
        B(x-.238,1.858,z+.088,.216,.172,.028,sea)
        B(x-.238,2.119,z,.04,.16,.04,metal)
        for k in [-1,1]:B(x,.094,z,.68,.107,.099,slate,.03,k*45)
        # Privacy screen
        for i in range(13):
            B(9.329+.069*(-1)**i,1.46,-3.6+i*.29,.16,2.176,.321,('4ecbbf' if i%2 else '7fe1ca'),.04)
        B(9.329,2.606,-1.89,.12,.096,3.934,snow)
        for i in [-3.76,-.044]:B(9.329,1.358,i,.081,2.629,.081,slate)
        plant(9.06,0,.738,1.07,oak)
    # Chairs and magazines
    for i,c in enumerate([blue,sea,lemon,sea]):chair(-8.59+i*.995,1.735,c)
    B(-7.045,.255,3.534,.838,.507,.718,wood,.087)
    B(-7.045,.52,3.534,1.738,.147,.872,honey,.059)
    for i in range(3):
        B(-7.314+.106*i,.639+i*.046,3.523,.53,.05,.443,[snow,lemon,sea][i],.01,i*15)
    potflowers(-6.54,.589,3.578)
    plant(-9.416,0,3.838,1.093,'e8996c')
    # water dispenser
    x=-9.2;z=.119
    B(x,.601,z,.717,1.209,.683,W,.076)
    B(x,.802,z+.34,.514,.393,.032,slate)
    for i in [-1,1]:B(x+.097*i,.915,z+.414,.093,.112,.134,blue if i==-1 else red)
    cy(x,1.522,z,.544,.712,lightblue,.092)
    cy(x,1.263,z,.586,.133,blue)
    for i in range(2):cy(x,1.5+i*.169,z,.561,.044,'9fe6f1')
    # Wheelchair
    x=2.596;z=2.672
    B(x,.488,z,.816,.135,.711,navy)
    B(x,.905,z-.337,.842,.76,.114,'23547d')
    for i in [-1,1]:
        xx=x+i*.476
        cy(xx,.444,z-.174,.873,.118,navy,.018,n=24,ry=90)
        cy(xx-i*.074,.444,z-.174,.74,.088,metal,.018,n=24,ry=90)
        cy(xx-i*.13,.444,z-.174,.594,.031,slate,.015,n=24,ry=90)
        cy(xx-i*.17,.444,z-.174,.191,.076,cloud,.015,n=16,ry=90)
        B(xx,.807,z-.325,.059,.962,.059,ice)
        B(xx,1.275,z-.448,.089,.092,.342,ink)
        B(xx,.829,z+.032,.112,.089,.604,navy)
        B(xx,.402,z+.395,.06,.624,.067,slate)
        cy(xx,.119,z+.394,.225,.104,ink,ry=90)
        B(xx-i*.236,.182,z+.586,.365,.061,.274,slate)
    if variant=='zentroa':pass
    else:
        # utility cart
        x=8.036;z=3.134
        for k in [-1,1]:
            for m in [-1,1]:
                cy(x+.572*k,.125,z+.297*m,.223,.126,navy,rx=90)
                B(x+.572*k,.619,z+.297*m,.065,.914,.065,metal)
            B(x,.592+k*.385,z,1.344,.097,.823,ice)
        B(x,.523,z,1.126,.428,.645,sea)
        B(x,.49,z+.359,.351,.056,.075,W)
        for i in range(3):B(x-.215,1.10+i*.092,z,.657,.11,.54,[W,mint,snow][i],.048)
        for i in range(2):cy(x+.32+.183*i,1.181,z,.16,.343,lemon if i==0 else blue)
    # Garden
    gardens()

def tree(x,z,s=1,kind=0):
    def part(dx,dy,dz,w,h,d,c):B(x+s*dx,-.58+s*dy,z+s*dz,w*s,h*s,d*s,c,.067*s)
    part(0,1.04,0,.37,2.1,.37,'97613f')
    if kind==1:
        for i,col in enumerate(['21896c','279c72','48b66d','76c960']):
            part(0,1.34+.587*i,0,1.98-.43*i,.79,1.98-.43*i,col)
        return
    palette=pick([['499f50','6fbd43','91d53d'],['1d9563','36b568','79cf4f'],['23a574','48ba77','8cd753'],['489e67','53b568','9dce47']]) if kind==0 else ['de6f51','ea895d','f7aa56']
    part(0,1.964,0,2.076,1.151,2.039,palette[0])
    part(-.142,2.611,.03,1.83,.846,1.693,palette[1])
    part(-.36,3.151,.153,1.06,.394,1.04,palette[2])
    part(-.663,2.149,.64,1.236,.803,1.16,palette[1])
    part(.619,2.256,.727,.797,.874,.843,palette[1])
    part(.645,2.17,-.654,1.084,.697,.793,palette[0])
    part(.896,1.977,-.235,.705,.791,1.092,palette[1])
def gardens():
    for x,z,s,k in [(-11.5,-4.42,1.29,0),(-11.76,-.77,1.13,1),(-10.99,2.53,.81,0),(11.31,-3.18,1.51,0),(12.97,.59,1.22,1),(11.78,4.52,1,0),(10.7,7.44,1.17,1),(14,6,1.13,2),(14,-5,1.49,1),(-16,4,1.2,0),(-17.8,2,1.02,1),(-16.9,-1,1.36,0),(-17,-6,1,1),(-6.85,-7.21,1.19,1),(-9.85,-7.57,1.28,0),(-3.89,-8.51,.91,0),(.49,-7.69,1.12,1),(4.16,-7,.89,0),(9.41,-6.751,1.23,1),(11.802,-7.6,1.17,0),(-8.609,8.059,.831,0)]:
        tree(x,z,s,k)
    for i in range(-10,10):
        tree(i*2.7,-16+rand(-1,1),rand(.9,1.75),pick([0,0,1]))
        tree(i*2.8,15.75+rand(-.9,.9),rand(.86,1.5),pick([0,1,1]))
    for x,z,l in [(-7.448,5.844,10),(7.13,5.954,11),(10.86,-5.95,5),(-8,-6.14,9),(-1.28,-7.261,7),(8.205,-7.702,9),(12.476,2.769,6),(-16.717,1,5),(13,-1,5),(-9.713,7.856,7),(-10.476,-6.2,8)]:
        for j in range(l):
            xx=x+(j-l*.5)*.505;zz=z+rand(-.10,.10);y=rand(.41,.686)
            B(xx,-.54+y*.5,zz,.685,y,.723,pick(['3da76d','59b955','92d14d','5ac565']),.091)
            for k in range(2):
                if rng.random()<.54:B(xx+rand(-.19,.19),y-.54,zz+rand(-.21,.23),.163,.169,.162,pick([W,'ff7e80',lemon]),.021,r=rand(-15,15))
    for i in range(380):
        x=rand(-21,21);z=rand(-16,15)
        if abs(x)<10.3 and abs(z)<5.35:continue
        B(x,-.58,z,rand(.16,.76),.063,rand(.16,.59),pick(['96d566','a8de72','73c769','74ca7d']),.006)
    # Front entrance steps and seat
    for i in range(3):B(-2.33,-.08*(i+1)-.132,5.286+i*.277,3.756,.237,.416,W,.018)
    for i in [1,-1]:B(-2.33+i*1.987,.218,5.675,.22,.975,.22,slate)
    for i in range(4):B(1.524,.022,5.468+i*.218,2.22,.119,.192,oak)
    for i in [1,-1]:B(1.524+i*.791,-.21,5.834,.153,.477,.757,slate)
    for i in range(2):B(1.524,.241+i*.217,5.467,2.22,.205,.135,wood)
    if variant=='zentroa' or variant in campus:return
    # Emergency vehicle on the access road, visible at the edge of the scene
    x=-13.97;z=4.837
    def a(dx,dh,dz,w,h,d,c,b=.043):B(x+dx,-.432+dh,z+dz,w,h,d,c,b)
    a(0,.587,0,1.981,.53,4.38,snow,.113)
    a(0,1.561,-.627,2.018,1.709,3.169,W,.114)
    a(0,1.216,1.386,1.969,.86,1.68,W,.131)
    a(0,1.703,1.201,1.901,.76,1.083,navy,.073)
    a(0,1.758,1.752,1.595,.508,.024,'437d97')
    a(0,2.128,1.219,1.947,.17,1.163,W)
    a(0,2.31,1.37,1.26,.209,.266,blue)
    for k in [-1,1]:
        a(k*.487,2.326,1.37,.319,.239,.29,'+42bffb')
        a(k*.988,.986,0,.089,.29,4.25,'fa7353')
        a(k*1.02,1.783,-.7,.104,.76,.268,sea)
        a(k*1.02,1.784,-.7,.104,.268,.76,sea)
        a(k*.671,.849,2.243,.402,.22,.094,'+ffe096')
        a(k*.887,1.69,1.588,.129,.808,.138,W)
        for t in [-1,1]:
            cy(x+k*.93,-.016,z+t*1.474,.775,.294,navy,ry=90)
            cy(x+k*1.085,-.016,z+t*1.474,.441,.098,ice,ry=90)
    a(0,.645,2.221,.747,.308,.112,slate)
    a(0,.393,2.191,1.984,.14,.21,slate)
def render_world():
    world()
    setupcam(-22.5,31.5,40,0,0,0)
    sc.render.resolution_x=1440 if proof else (3000 if variant in special or variant in campus else 3200 if variant else 4240)
    sc.render.resolution_y=round(sc.render.resolution_x*.6)
    sc.use_nodes=True;nt=sc.node_tree;nt.nodes.clear()
    bpy.context.view_layer.use_pass_z=True
    rl=nt.nodes.new("CompositorNodeRLayers")
    mix=nt.nodes.new("CompositorNodeComposite");nt.links.new(rl.outputs['Image'],mix.inputs['Image'])
    mapr=nt.nodes.new('CompositorNodeMapRange')
    nt.links.new(rl.outputs['Depth'],mapr.inputs[0]);mapr.inputs[1].default_value=46;mapr.inputs[2].default_value=74
    out=nt.nodes.new('CompositorNodeOutputFile')
    out.base_path='/tmp/osarender'+variant;out.format.file_format='PNG';out.format.color_depth='16';out.format.color_mode='BW'
    out.file_slots[0].path='depth';out.file_slots[0].save_as_render=False
    nt.links.new(mapr.outputs[0],out.inputs[0])
    sc.render.filepath=out.base_path+'/garden.png'
    bpy.ops.render.render(write_still=True)
if variant:
    with open(os.path.join(os.path.dirname(__file__),'rooms.py'),encoding='utf-8') as f:exec(compile(f.read(),'rooms.py','exec'))
if variant in special:
    with open(os.path.join(os.path.dirname(__file__),'specialties.py'),encoding='utf-8') as f:exec(compile(f.read(),'specialties.py','exec'))
if variant in campus:
    for source in ['specialties.py','campus.py']:
        with open(os.path.join(os.path.dirname(__file__),source),encoding='utf-8') as f:exec(compile(f.read(),source,'exec'))
if not face:render_world()

def euskaraz_pin(x,y,z,w,h,d):
    # Put the original emblem on the jersey as a UV-mapped disc.
    n=72
    rim=[(cos(2*pi*i/n),sin(2*pi*i/n)) for i in range(n)]
    geo=bpy.data.meshes.new('Euskaraz')
    geo.from_pydata([(x+u*w/2,-z-d/2,y+v*h/2) for u,v in rim],[],[list(range(n))])
    uv=geo.uv_layers.new()
    for i,(u,v) in enumerate(rim):
        uv.data[i].uv=((152.5+142.5*u)/303,1-(144.5-139.5*v)/289)
    m=bpy.data.materials.new('Euskaraz');m.use_nodes=True
    nd=m.node_tree.nodes
    texture=nd.new('ShaderNodeTexImage')
    texture.image=bpy.data.images.load(os.path.abspath('dist/art/euskaraz.webp'))
    m.node_tree.links.new(texture.outputs['Color'],nd.get('Principled BSDF').inputs['Base Color'])
    geo.materials.append(m)
    pin=bpy.data.objects.new('Euskaraz',geo);sc.collection.objects.link(pin)
    return pin

if face:
    actors=json.load(open('/tmp/osarender/actors.json'))
    sc.render.resolution_x=444;sc.render.resolution_y=444
    setupcam(-18,10,1.58,0,1.462,0)
    for i,parts in enumerate(actors):
        if i!=2 and 'bun' in args:continue
        if i!=8 and 'nerea' in args:continue
        if i<9 and 'staff' in args:continue
        if i<15 and 'service' in args:continue
        if i<22 and 'extension' in args:continue
        if i!=22 and 'eneko' in args:continue
        if i==22:setupcam(-12,5,1.86,0,1.33,0)
        elif i==2 or i>=8:setupcam(-18,10,1.779,0,1.56,0)
        objects=[euskaraz_pin(*p[:6]) if i==22 and p[6]=='1b308c' else B(*p[:8]) for p in parts]
        sc.render.filepath='/tmp/osarender/hero%d.png'%i
        bpy.ops.render.render(write_still=True)
        for obj in objects:bpy.data.objects.remove(obj,do_unlink=True)

