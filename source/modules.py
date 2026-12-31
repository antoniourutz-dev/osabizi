# Orthographic service modules. One render per suite, reusable in any order.
from pathlib import Path
import os,sys
piece=sys.argv[-1]
src=Path(__file__).parent
main=(src/'ospitalea.py').read_text()
exec(compile(main[:main.index('if variant:\n    with open')],str(src/'ospitalea.py'),'exec'))
for f in ('rooms.py','specialties.py','campus.py','extension.py'):
    exec(compile((src/f).read_text(),str(src/f),'exec'))
outdir='/tmp/osa-modules/'+piece
os.makedirs(outdir,exist_ok=True)
sites=json.load(open('/tmp/osa-modules/zentroak.json'))
entry=next((x for x in sites if x['code']==piece),None)
wide=piece=='parkea'
ap=entry['clinic'] if entry else piece in ['haurrak','odola','familia','ama','ahoa','gizartea','lorategia']
tone=entry['ink'][1:] if entry else (spruce if ap else ocean)
stripe=entry['accent'][1:] if entry else (terra if ap else lemon)
def block(x,y,z,w,h,d,c,*a,**kw):
    if z>5.1 or z<-5.65 or abs(x)>10.27 or y<-.417 or w>21 or d>12:return
    if abs(x)>9.86 and z>1 and d>4:return
    if y<0 and (w>20.39 or d>10.9):return
    return box(x,y,z,w,h,d,c,*a,**kw)
def deck(width):
    box(0,-.303,.56,width+.03,.334,11.86,slate,.037)
    box(0,-.146,.773,width+.02,.214,11.472,ice,.041)
    box(0,-.081,.611,width+.01,.118,11.57,cream if ap else cloud)
    for i in range(int(width)):
        x=i+.5-int(width)/2
        for j in [0,1]:
            box(x,-.036,5.305+j*.696,.993,.067,.68,('e7eddc' if ap else 'd7edee') if not j else ('e2f1e7' if ap else 'd0e7e9'),.011)
    box(0,-.131,6.212,width+.02,.333,.274,ice,.035)
    box(0,-.051,6.315,width+.02,.108,.174,tone,.019)
    box(0,.006,4.633,width,.011,.158,tone,.005)
    box(0,.011,4.81,width,.019,.069,stripe,.005)
def steps(x):
    for i in range(4):box(x,-.114*i-.086,6.461+i*.432,3.55,.165,.437,W)
    for k in (-1,1):
        box(x+k*1.873,.19,7.038,.233,.95,1.868,slate)
        box(x+k*1.873,.72,7.038,.241,.124,1.885,tone)
    box(x,-.646,8.805,3.984,.19,2.651,'f7e5cd')
    for k in range(5):box(x,-.62,10.48+k*.447,2.45,.039,.249,snow)
def hedges(x):
    box(x,-.553,7.669,2.16,.347,1.359,'f3dcc3',.085)
    for k in range(3):
        box(x-.648+k*.64,-.106,7.64,.745,rand(.43,.88),.854,pick(['43b672','73c467','62ae49']),.084)
        box(x-.648+k*.64,.29,7.64,.155,.19,.146,pick([coral,W,lemon]))
if wide:
    B(0,-1.14,0,180,.46,160,'80c870',0)
    for z in [12.4,-12.1]:
        B(0,-.8,z,139,.151,6.188,'dfddd1',0)
        B(0,-.705,z,139,.141,4.295,'839da8',0)
        for j in range(-29,30):B(j*2.27,-.63,z,1.115,.018,.104,'fff4c4',0)
    for x in range(-57,58,3):
        for z in [rand(-9,-7.2),rand(16.1,18.3)]:tree(x,z,rand(.93,1.64),pick([0,1]))
    for i in range(-11,12):
        x=i*5.466
        h=pick([3.81,5.43,6.82,7.15]);z=-18.51
        B(x,h/2-.56,z,5.34,h,5.424,pick(['e3ab6b','f2dfc0','bd765a','f6b8a1','d8efc6','84b5bb']))
        B(x,h-.41,z,5.437,.33,5.488,terra,.063)
        for j in range(int(h/1.49)):
            for k in range(3):
                B(x-1.6+k*1.6,.285+j*1.482,z+2.728,1.046,.88,.168,W)
                B(x-1.6+k*1.6,.277+j*1.482,z+2.82,.819,.689,.076,'6e9eaf')
elif piece=='igogailua':
    deck(6)
    for j in range(6):
        for i in range(-5,5):B(-2.5+j,-.038,i+.5,.989,.076,.988,pick(['d1eced','e9f4f4','d8efef']),.008)
    B(0,1.837,-4.931,6,3.674,.512,W)
    B(0,1.538,-4.493,4.108,3.095,.69,tone)
    for k in [-1,1]:
        B(.861*k,1.487,-4.122,1.695,2.974,.15,'93afc9')
        B(.862*k,1.464,-4.013,1.495,2.85,.074,'cde0eb')
        B(.283*k,1.47,-3.958,.113,2.815,.088,'99b7ca')
        B(1.904*k,1.514,-4.001,.29,3.038,.269,slate)
    plate(0,3.305,-3.94,4.51,.809,'Igogailua',.612,tone)
    for k in [-1,1]:cy(2.27,1.506+.202*k,-3.84,.182,.094,lemon if k<0 else mint,rx=90)
    for j in range(14):B(0,.011,-3.582+.58*j,.183,.026,.284,tone)
else:
    deck(20.4)
    gardens=lambda:None
    district=lambda:None
    B=block
    variant=piece
    if entry:
        exec(compile((src/'harrerak.py').read_text(),'harrerak.py','exec'))
    elif piece in ['gizartea','lorategia']:
        exec(compile((src/'community.py').read_text(),'community.py','exec'))
    elif piece in ['farmazia','errehab','hizkuntza','ama','ahoa']:more(piece)
    else:world()
    B=box
    for side in (-1,1):
        x=side*10.08
        B(x,1.421,-1.274,.222,2.833,7.143,cream if ap else W,.04)
        B(x,.92,1.972,.238,1.837,1.16,tone,.04)
        B(x,2.61,2.054,.241,1.767,.502,wood if ap else slate,.04)
        B(x,3.519,1.921,.286,.192,.741,stripe,.041)
    if entry:steps(-2.31*entry['hand'])
    elif piece=='larrialdiak':steps(0)
    elif ap:hedges(4.5);hedges(-4.5)
    else:
        for x in range(-10,11,4):B(x,.19,6.21,.134,.662,.203,metal)
        B(0,.335,6.237,20.4,.086,.128,snow)
width,height=(96,40) if wide else (28,20)
ppm=37 if wide else 58
setupcam(-22.5,31.5,width,0,0,0)
sc.render.resolution_x=width*ppm;sc.render.resolution_y=height*ppm
sc.cycles.samples=6 if wide else 14
sc.cycles.adaptive_min_samples=4
if not wide:
    sc.use_nodes=True;nt=sc.node_tree;nt.nodes.clear()
    bpy.context.view_layer.use_pass_z=True
    rl=nt.nodes.new("CompositorNodeRLayers")
    mix=nt.nodes.new("CompositorNodeComposite");nt.links.new(rl.outputs['Image'],mix.inputs['Image'])
    mapr=nt.nodes.new('CompositorNodeMapRange')
    nt.links.new(rl.outputs['Depth'],mapr.inputs[0]);mapr.inputs[1].default_value=25;mapr.inputs[2].default_value=95
    out=nt.nodes.new('CompositorNodeOutputFile')
    out.base_path=outdir;out.format.file_format='PNG';out.format.color_depth='16';out.format.color_mode='BW'
    out.file_slots[0].path='depth';out.file_slots[0].save_as_render=False
    nt.links.new(mapr.outputs[0],out.inputs[0])
sc.render.filepath=outdir+'/garden.png'
bpy.ops.render.render(write_still=True)
