# Continuous playable hallways. Reuse the same fixtures, room signs and
# world units as individual practice scenes. Render one seamless depth pass.
import os,sys
level=sys.argv[-1]
basefile=os.path.join(os.path.dirname(__file__),'ospitalea.py')
with open(basefile) as f: main=f.read()
exec(compile(main[:main.index('if variant:\n    with open')],basefile,'exec'))
for src in ('rooms.py','specialties.py','campus.py','extension.py'):
    with open(os.path.join(os.path.dirname(__file__),src)) as f:exec(compile(f.read(),src,'exec'))
layouts={
 'hirugarrena':[('farmazia',-23.4),('errehab',3),('hizkuntza',23.4)],
 'auzoc':[('gizartea',-10.2),('lorategia',10.2)],
 'auzob':[('ama',-10.2),('ahoa',10.2)],
 'behea':[('arreta',-20.4),('',0),('larrialdiak',20.4)],
 'lehena':[('hezurrak',-23.4),('kontsultak',3),('bihotza',23.4)],
 'bigarrena':[('zerbitzuak',-23.4),('solairua',3),('kirurgia',23.4)],
 'auzoan':[('haurrak',-30.6),('auzoa',-10.2),('odola',10.2),('familia',30.6)]}
ap=level in ['auzoan','auzob','auzoc']
upper=level in ['lehena','bigarrena','hirugarrena']
tier={'auzoc':0,'hirugarrena':3,'auzob':0,'behea':0,'lehena':1,'bigarrena':2,'auzoan':0}[level]
rooms=layouts[level]
tint=[spruce if ap else ocean,'277fa7','6856a5','17816d'][tier]
highlight=[terra if ap else 'f5b62a','24c5a6','ff9f45','fec351'][tier]
outer=rooms[-1][1]+10.2
# The corridor stays open through every wing. No walls or slabs outside
# the envelope of each exported module.
puretext=text
def block(x,y,z,w,h,d,c,*a,**kw):
    if z>5.1 or z<-6 or abs(x)>10.31 or y<-.417 or w>25 or d>21:return
    if abs(x)>9.86 and z>1 and d>4:return
    return box(x+offset,y,z,w,h,d,c,*a,**kw)
def lettering(x,y,z,*a,**kw):puretext(x+offset,y,z,*a,**kw)
gardens=lambda:None
district=lambda:None
B=block
text=lettering
for variant,offset in rooms:
    if level=='auzoc':
        with open(os.path.join(os.path.dirname(__file__),'community.py')) as source:exec(compile(source.read(),'community.py','exec'))
    elif level in ['hirugarrena','auzob']:more(variant)
    else:world()
B=box;text=puretext
# Continuous supporting structure, tile joints, wide path and wayfinding
B(0,-.303,.56,2*outer+.22,.334,11.86,slate,.084)
B(0,-.146,.773,2*outer+.1,.214,11.472,ice,.055)
B(0,-.081,.611,2*outer,.118,11.57,cream if ap else cloud)
for j in range(int(outer)+1):
    for side in (-1,1):
        x=side*(j+.5)
        for i in [0,1]:
            B(x,-.036,5.305+i*.696,.993,.067,.68,('e7eddc' if ap else 'd7edee') if not i else ('e2f1e7' if ap else 'd0e7e9'),.011)
        B(x,.017,5.144,.613,.023,.085,W,.008)
B(0,-.131,6.212,outer*2+.28,.333,.274,ice,.065)
B(0,-.051,6.315,outer*2+.28,.108,.174,tint,.029)
B(0,.006,4.633,outer*2,.011,.158,tint,.005)
B(0,.011,4.81,outer*2,.019,.069,highlight,.005)
for variant,x in rooms:
    for m in (-1,1):
        xx=x+m*5.012
        B(xx,.01,4.017,.125,.02,1.30,tint,.005)
        cy(xx,.029,4.644,.408,.029,W,.006)
        cy(xx,.047,4.644,.267,.018,tint,.006)
    if x==rooms[-1][1]:continue
    for xx in ([x+10.2,x+16.2] if upper and x<0 else [x+10.2]):
        B(xx,1.421,-1.274,.339,2.833,7.143,cream if ap else W,.04)
        B(xx,.92,1.972,.438,1.837,1.16,tint,.04)
        B(xx,2.61,2.054,.441,1.767,.502,wood if ap else slate,.04)
        B(xx,3.519,1.921,.662,.192,.741,highlight,.041)
        B(xx,1.57,2.513,.57,1.138,.284,tint,.036)
        cross(xx,1.586,2.685,.41,W,.064)
for xx in [-outer,outer]:
    B(xx,.456,2.6,.242,.935,7.05,tint,.056)
    B(xx,.982,2.6,.33,.15,7.05,wood if ap else W)
if upper:
    x=-10.2
    for j in range(6):
        for i in range(-5,5):B(x-2.5+j,-.038,i+.5,.989,.076,.988,pick(['d1eced','e9f4f4','d8efef']),.008)
    B(x,1.837,-4.931,6,3.674,.512,W)
    B(x,1.538,-4.493,4.108,3.095,.69,tint)
    for k in (-1,1):
        B(x+.861*k,1.487,-4.122,1.695,2.974,.15,'93afc9')
        B(x+.862*k,1.464,-4.013,1.495,2.85,.074,'cde0eb')
        B(x+.283*k,1.47,-3.958,.113,2.815,.088,'99b7ca')
        B(x+1.904*k,1.514,-4.001,.29,3.038,.269,slate)
    plate(x,3.305,-3.94,4.51,.809,'Igogailua   '+str(tier),.612,tint)
    B(x+2.271,1.487,-4.022,.377,.957,.298,ink)
    for k in [-1,1]:cy(x+2.27,1.506+.202*k,-3.84,.182,.094,lemon if k<0 else mint,rx=90)
    for j in range(14):B(x,.011,-3.582+.58*j,.183,.026,.284,tint)
    plant(x-2.271,0,-2.681,1.5,honey)
# Paths and a landscaped view outside, unique to this building and level.
B(0,-1.14-tier*2.7,0,180,.46,160,'80c870',0)
floorY=-.90-tier*2.7
for z in [12.4,-12.1]:
    B(0,floorY+.105,z,139,.151,6.188,'dfddd1',0)
    B(0,floorY+.197,z,139,.141,4.295,'839da8',0)
    for j in range(-29,30):B(j*2.27,floorY+.271,z,1.115,.018,.104,'fff4c4',0)
if not upper:
    exits=[-12.5] if ap else [-2.3,20.4]
    for x in exits:
        for i in range(4):B(x,-.114*i-.086,6.461+i*.432,3.857,.165,.437,W)
        for k in [-1,1]:
            B(x+k*2.036,.19,7.038,.233,.95,1.868,slate)
            B(x+k*2.036,.72,7.038,.241,.124,1.885,tint)
        B(x,-.646,8.805,4.299,.19,2.651,'f7e5cd')
        for k in range(10):B(x,-.62,10.48+k*.447,2.45,.039,.249,snow)
    if ap:
        for i in [0,1]:bike(-18+i*2.535,7.895,coral if i==0 else ocean)
    for x in range(-46,47,3):
        if any(abs(x-c)<3.54 for c in exits):continue
        B(x,-.553,7.669,2.60,.347,1.359,'f3dcc3',.085)
        for k in range(4):B(x-.876+k*.59,-.106,7.64,.745,rand(.43,.88),.854,pick(['43b672','73c467','62ae49']),.084)
else:
    for x in range(-34,35,3):
        B(x,.19,6.21,.134,.662,.203,metal)
        B(x+1.42,.335,6.237,2.84,.086,.128,snow)
for x in range(-57,58,3):
    for z in [rand(-9,-7.2),rand(16.1,18.3)]:
        tree(x+rand(-.58,.58),z,rand(.93,1.64),pick([0,1]))
for i in range(-11,12):
    x=i*5.466
    h=pick([3.81,5.43,6.82,7.15]);z=-18.51
    B(x,h/2-.56,z,5.34,h,5.424,pick(['e3ab6b','f2dfc0','bd765a','f6b8a1','d8efc6','84b5bb']))
    B(x,h-.41,z,5.437,.33,5.488,terra,.063)
    for j in range(int(h/1.49)):
        for k in range(3):
            B(x-1.6+k*1.6,.285+j*1.482,z+2.728,1.046,.88,.168,W)
            B(x-1.6+k*1.6,.285+j*1.482,z+2.82,.819,.689,.076,'6e9eaf')
for i in [-2,-1,1,2]:light('AREA',(i*17,-4,12),(i*17,0,0),702,(.92,.98,1),12)
width,height=(64,32) if level in ['auzob','auzoc'] else (96,40) if ap else (84,36)
setupcam(-22.5,31.5,width,0,0,0)
sc.render.resolution_x=width*60;sc.render.resolution_y=height*60
if level=='auzoc':
    sc.render.resolution_x=width*53;sc.render.resolution_y=height*53
sc.cycles.samples=12
sc.cycles.use_adaptive_sampling=True
sc.cycles.adaptive_min_samples=4
sc.use_nodes=True;nt=sc.node_tree;nt.nodes.clear()
bpy.context.view_layer.use_pass_z=True
rl=nt.nodes.new("CompositorNodeRLayers")
mix=nt.nodes.new("CompositorNodeComposite");nt.links.new(rl.outputs['Image'],mix.inputs['Image'])
mapr=nt.nodes.new('CompositorNodeMapRange')
nt.links.new(rl.outputs['Depth'],mapr.inputs[0]);mapr.inputs[1].default_value=25;mapr.inputs[2].default_value=95
out=nt.nodes.new('CompositorNodeOutputFile')
out.base_path='/tmp/osarender'+level;out.format.file_format='PNG';out.format.color_depth='16';out.format.color_mode='BW'
out.file_slots[0].path='depth';out.file_slots[0].save_as_render=False
nt.links.new(mapr.outputs[0],out.inputs[0])
sc.render.filepath=out.base_path+'/garden.png'
bpy.ops.render.render(write_still=True)
