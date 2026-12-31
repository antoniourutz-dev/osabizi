# Seventeen fictional entrances. All furnishings are real meshes, with
# the same lighting, perspective and depth pass as the connected suites.
hand=entry['hand']
style=entry['design']
seq=entry['index']
rng.seed(441+seq)
def part(x,y,z,w,h,d,c,b=.026,r=0,rx=0,n=0,ry=0):
    return box(x*hand,y,z,w,h,d,c,b,r*hand,rx,n,ry*hand)
def label(x,y,z,s,size,c,dep=.012):
    return letters(x*hand,y,z,s,size,c,dep)
letters=text
text=label
B=part
wall=['dbf3f5','f5ddb1','e9f2d9','cdebf0','ffdfa4','f1bd98','dee6ff','f9e3b9','ede5fb','d5f8ee','ffebcc','fbe6cf','deeafc','efdbbb','fff5cf','e1f4dd','f4dcdf','bde8ed'][seq]
timber=style in ['timber','forest','mountain','library','greenhouse','palm']
historic=style in ['brick','arcade','clock','factory']
bright=style in ['wetland','glass','gallery','portholes','deco','atrium']
material=oak if timber else 'b97957' if historic else 'e4e9ec'
def arch(x,y,z,r,c,thickness=.19):
    for j in range(13):
        a=j*pi/12
        B(x+r*cos(a),y+r*sin(a),z,thickness,.27*r,.277,c,.019,ry=-j*15)
    for k in (-1,1):
        B(x+k*r,y*.5,z,thickness,y,.277,c)
        B(x+k*r,.16,z,.36,.32,.422,material)
def circular(x,y,z,d,c):
    cy(x,y,z,d,.126,c,.025,90,32)
def frond(x,z,h,col):
    B(x,h*.5,z,.157,h,.167,wood)
    for i in range(9):
        a=i*pi*2/9
        B(x+sin(a)*.37,h+.128*sin(i*2),z+cos(a)*.37,.327,.15,1.08,col if i%2 else '4bb964',.055,-i*40,16)
def leaves(x,z,h,pink=False):
    for q in range(4):B(x+.09*(q%2),h*q/4+.14,z,.212,h/3.5,.235,'945434',.031)
    for j in range(10):
        a=j*2*pi/10
        c=pick(['ef85a7','feabbd','ffcad3'] if pink else ['76b842','2a9761','40965e','9dd349'])
        B(x+.51*cos(a),h+.21*sin(j*2.9),z+.34*sin(a),.75,.68,.641,c,.108)
    B(x,h+.5,z,.998,.58,.82,'ffc4d8' if pink else '80cc59',.11)
def planter(x,z,w):
    B(x,.26,z,w,.52,.71,material,.05)
    B(x,.515,z,w+.077,.139,.81,W)
    for j in range(int(w*3)):
        u=x-w/2+.24+j*.316
        B(u,.749,z,.326,rand(.3,.6),.54,pick(['85ce57','179469','3eae78']),.05)
        if j%2:B(u,1,z,.16,.152,.176,pick([coral,W,lemon,stripe]),.025)
# Each interior uses a different pattern of ceramic tiles or wood slats.
for i in range(-10,10):
    for j in range(-5,5):
        c=pick(['f4c985','f8d59d','f2c187','eec38a']) if timber else pick([wall,'fdfbf4','f9edda']) if historic else pick(['e0f0ef','f1f8f6','eaf2f4'])
        if timber:
            for t in (0,1):B(i+.5,-.034,j+.25+t*.5,.989,.068,.491,c,.008)
        else:
            if (i+j+seq)%4==0 and (abs(i+.5)>7 or j==-3):c=wall
            B(i+.5,-.034,j+.5,.989,.068,.989,c,.008)
B(0,1.81,-4.982,20.36,3.7,.401,wall)
B(0,.29,-4.756,20.29,.58,.149,tone)
B(0,3.667,-5.012,20.41,.19,.754,tone)
for k in [-1,1]:
    B(k*10,1.787,-3.15,.282,3.59,3.59,wall)
    B(k*10,3.58,-3.15,.379,.201,3.59,material)
    B(k*10,1.648,-1.36,.28,3.296,.265,tone)
if historic:
    for row in range(10):
        for j in range(16):
            u=-9.37+1.23*j+.52*(row%2)
            if u<9.5:B(u,.192+.352*row,-4.744,1.207,.336,.106,pick(['d68c6e','c27660','b06b4d'] if style in ['factory','brick'] else ['e7cda7','ead5b4','fde1b5']),.02)
if style in ['portholes','sundial','honeycomb']:
    for x in [-8.65,-2.61,2.61,8.65]:
        circular(x,2.11,-4.49,2.245,tone)
        circular(x,2.11,-4.39,1.973,W)
        circular(x,2.11,-4.28,1.796,'80dbea')
        B(x,2.11,-4.162,1.81,.067,.086,W);B(x,2.11,-4.162,.069,1.807,.064,W)
elif style in ['arcade','brick','clock']:
    for x in [-8.5,-2.55,2.55,8.5]:
        B(x,1.509,-4.619,1.863,2.478,.12,'8fd1df')
        circular(x,2.469,-4.554,1.857,'8fd1df')
        arch(x,2.442,-4.258,.987,cream if style=='brick' else tone)
        B(x,1.717,-4.358,.088,3,.13,W)
        B(x,2.401,-4.353,1.985,.087,.13,W)
else:
    for x in [-8.63,-2.769,2.769,8.63]:
        window(x,2.55 if bright else 2.118,2.073,2.761 if bright or timber else 2.26)
        B(x,.783,-4.408,2.58,.133,.637,material)
        if timber:planter(x,-4.113,1.907)
# Roof profiles have deliberately different silhouettes.
for k in [-1,1]:
    if style in ['greenhouse','glass','mountain','factory','timber']:
        for j in range(3):
            u=k*(4.67+j*2.143)
            if style=='factory':
                B(u,4.217,-4.98,2.27,.14,1.113,tone,.032,ry=-k*24)
                B(u+.95*k,4.17,-4.98,.166,.9,1.09,slate)
            else:
                for d in (-1,1):
                    B(u+d*.533,4.11,-5.02,1.297,.14,1.324,material if timber else tone,.026,ry=d*29)
            B(u,3.978,-5,2.036,.531,.169,'96dbdb' if bright or style=='greenhouse' else wall)
            B(u,4.037,-4.612,.107,.743,.177,tone)
    elif style=='atrium':
        for j in range(4):
            x=k*(4.44+j*1.573)
            B(x,4.05,-5.01,1.52,.68,.821,'80cad7',.054)
            B(x,4.431,-5.01,1.596,.156,.984,W)
            B(x,4.581,-5.01,1.39,.147,.814,stripe)
            B(x,4.034,-4.593,.084,.646,.168,tone)
    elif style in ['palm','forest','library','wetland']:
        planter(6.754*k,-4.973,5.875)
        for j in range(8):
            x=k*(3.92+j*.77)
            B(x,3.95,-4.99,.718,rand(.4,1.06),.72,pick(['409954','256951','99c243','489b68']),.08)
            if j%2:B(x,4.298,-4.612,.268,.24,.25,stripe,.052)
    elif style in ['arcade','brick','clock']:
        B(k*6.817,3.861,-5,6.374,.284,1.16,'b55e3c' if style!='clock' else '60798b')
        for q in range(21):B(k*(3.87+.292*q),4.063,-5,.179,.146,1.162,material,.042)
        for x in [4.23,7.32,9.78]:B(x*k,4.142,-5,.337,.623,.372,wall);cy(x*k,4.501,-5,.438,.191,tone)
    else:
        for i in range(13):
            x=k*(3.836+i*.486)
            h=.3+.625*(.5+.5*cos(i*.61+seq))
            B(x,3.747+h*.5,-4.956,.457,h,.55,stripe if i%3==0 else tone)
        B(k*6.896,3.727,-5.015,6.28,.135,.984,W)
# The centre is identifiable inside and out. Text remains legible whichever side hosts reception.
B(0,4.172,-4.993,7.612,1.225,.6,tone,.116)
B(0,3.655,-4.667,7.275,.077,.055,stripe)
text(.294,4.214,-4.651,entry['name'],min(.87,11/len(entry['name'])),'+ffffff')
cross(-3.19,4.232,-4.623,.709,stripe,.113)
for k in (-1,1):
    x=5.52*k
    if style in ['deco','glass','timber','palm','greenhouse','library']:
        for j in range(17):B(x-1.865+j*.23,1.812,-4.48,.204,3.603,.281,material if j%2 else wall)
    plate(x,3.041,-4.034,4.87,.932,'Harrera' if k<0 else ('Hitzorduak' if ap else 'Kontsulta'),.71,tone if k<0 else '23425a')
    B(x,2.564,-4.017,4.54,.058,.201,stripe)
if not ap:
    B(0,1.652,-4.592,3.49,3.302,.44,tone)
    for k in [-1,1]:
        B(.784*k,1.427,-4.278,1.539,2.868,.21,'adcfdf')
        B(.784*k,1.527,-4.153,1.362,2.498,.061,'d3e6ee')
        B(.236*k,1.47,-4.086,.092,2.693,.084,'95b2ca')
    plate(0,3.113,-4.098,3.78,.728,'Igogailua',.532,'1d415b')
    bed()
    if style=='arcade':arch(0,2.128,-4.071,1.787,tone,.21)
else:
    B(0,1.804,-4.544,2.946,3.513,.358,tone,.096)
    if style in ['greenhouse','timber','palm','forest']:
        planter(0,-3.997,2.522)
        if style=='palm':frond(.06,-3.969,2.762,'036854')
        else:leaves(0,-3.997,2.627,style=='greenhouse')
    elif style in ['wetland','portholes']:
        B(0,1.608,-4.142,3.32,2.543,.536,'0e5573')
        B(0,1.626,-3.855,3,2.26,.089,'3cb9cb')
        for i in range(9):
            u=-1.25+i*.312
            B(u,.752,-3.731,.132,rand(.246,.93),.085,'097967',.026,ry=rand(-15,15))
            cy(u,rand(1.09,2.635),-3.68,.084,.05,W,rx=90)
        for u,h in [(-.814,2.149),(.626,1.884),(-.198,1.431)]:
            B(u,h,-3.708,.544,.244,.09,lemon,.061)
            B(u-.35,h,-3.694,.172,.31,.077,coral,.047)
            B(u+.14,h+.029,-3.64,.048,.048,.028,ink)
        B(0,.287,-3.974,3.43,.565,.529,tone)
        if style=='wetland':
            for j in range(4):B(0,3.084,-4.069,3.54-j*.31,.071,.76-j*.119,'95ede0',ry=6-j*4)
    elif style=='clock':
        circular(0,2.198,-4.217,2.474,'ffc754');circular(0,2.198,-4.013,2.19,cream)
        for a in range(12):B(.915*cos(a*pi/6),2.198+.915*sin(a*pi/6),-3.917,.06,.147,.079,tone,ry=a*30)
        B(-.321,2.411,-3.884,.123,.867,.113,navy,ry=-57)
        B(.302,2.563,-3.854,.097,1.043,.12,ink,ry=38)
        circular(0,2.198,-3.751,.215,coral)
    elif style=='library':
        for j in range(5):B(0,.47+j*.584,-4.099,2.954,.075,.648,honey);files(-1.301,.51+j*.584,-4.084);files(.104,.51+j*.584,-4.084)
    elif style in ['honeycomb','sundial']:
        for j in range(7):
            a=2*pi*j/6
            circular(0 if j==6 else .935*sin(a),1.977 if j==6 else 1.977+.935*cos(a),-4.237,1.166 if j==6 else .583,stripe if j%2==0 else W)
        if style=='honeycomb':
            for j in range(3):cy(-.903+j*.91,.72,-4.198,.791,.208,oak,rx=90,n=6)
    elif style in ['brick','mountain','factory']:
        B(0,1.981,-4.269,2.746,2.645,.155,honey)
        B(0,1.981,-4.138,2.537,2.411,.103,'9edbe5')
        for j in range(13):
            ht=.42+.232*abs((j+2)%8-4)
            B(-1.16+j*.193,.803+ht*.5,-4.018,.198,ht,.056,'376f5e')
            B(-1.16+j*.193,.803+ht,-4.008,.204,.107,.071,W)
        circular(.489,2.541,-4.019,.442,stripe)
        if style=='brick':arch(0,1.839,-3.863,1.46,cream)
    else:
        for j in range(6):B(0,1.946,-4.33+j*.059,2.75-j*.296,2.82-j*.296,.12,wall if j%2==0 else tone,.069)
        cross(0,1.956,-3.877,.835,stripe,.142)
    if style!='clock':clock(-5.663,1.825,-4.061)
    cork(5.413,1.724,-4.085)
    table(7.43,-1.457,tone,True);chair(7.42,-2.716,stripe)
    if style in ['palm','wetland','timber','forest','mountain']:
        if style=='palm':frond(8.99,-1.871,2.525,tone)
        else:leaves(8.969,-1.966,2.308,style=='timber')
    elif style in ['library','deco','sundial','brick','factory']:
        unitshelf(8.017,-3.798)
    else:plant(8.946,0,-1.68,2.06,cream)
# Different desk profiles, seating groups and display islands.
cabinet(-5.72,0,-3.992,4.21,.912,.944)
files(-7.281,.937,-3.92);potflowers(-4.116,.954,-3.78)
if seq%3==0:
    for j in [-1,1]:
        x=-5.66+j*1.336
        B(x,.493,-1.402,2.544,.995,.911,tone,.102)
        B(x,1.056,-1.401,2.666,.158,1.011,material if timber else W,.069)
        for q in range(3):B(x,.236+q*.244,-.928,2.283,.048,.067,stripe)
    B(-5.66,.48,-1.32,.194,.946,.47,material)
elif seq%3==1:
    B(-5.655,.517,-1.434,5.063,1.044,.82,material,.082)
    B(-5.655,1.085,-1.42,5.443,.149,1.017,tone,.073)
    for j in (-1,1):
        B(-5.652+j*2.544,.493,-1.429,.46,.99,1.076,tone,.067)
        B(-5.652+j*2.544,1.089,-1.403,.607,.143,1.103,stripe,.043)
    for j in range(23):B(-7.91+j*.207,.506,-.991,.146,.898,.066,wall if j%2 else W)
else:
    B(-5.68,.511,-1.46,5.42,1.019,.818,tone,.08)
    B(-5.68,1.046,-1.459,5.8,.149,1,material,.059)
    for j in range(24):
        B(-8.321+j*.231,.487,-.951,.208,.873,.147,material if j%3 else stripe)
    for k in [-1,1]:cy(-5.68+k*2.619,1.08,-1.461,.991,.168,material,n=12)
B(-5.66,.563,-.859,1.123,.833,.155,tone,.076)
cross(-5.66,.559,-.75,.596,cream)
screen(-6.984,1.173,-1.5);plant(-3.491,1.168,-1.36,.536,stripe)
B(-4.567,1.184,-1.273,.72,.061,.46,tone);B(-4.57,1.224,-1.274,.672,.032,.416,W)
if seq%2==0:
    for j in range(4):chair(-8.334+j*.873,1.731,stripe if j%2 else tone)
    B(-7.026,.321,3.547,1.43,.511,.677,material,.072)
    if style=='greenhouse':potflowers(-7.219,.629,3.636)
    else:toy(-7.04,.625,3.5,.572)
else:
    B(-7.09,.336,1.746,3.604,.57,.86,tone,.15)
    B(-7.09,.891,1.371,3.668,.797,.237,tone,.112)
    for x in [-8.19,-5.93]:B(x,.741,1.586,.564,.492,.286,stripe,.069)
    planter(-7.06,3.442,1.341)
if seq%4==0:
    for k in (-1,1):chair(8.039+k*.462,3.081,tone if k<0 else stripe)
elif seq%4==1:
    planter(8.066,3.217,1.967)
    if style=='palm':frond(8.066,3.217,2.17,'32a16b')
elif seq%4==2:
    B(8.137,.263,3.071,1.799,.486,.819,tone,.057)
    B(8.137,.54,3.071,1.896,.093,.891,honey)
    for j in range(3):toy(7.564+j*.527,.6,3.083,.424+j*.154)
else:
    for j in range(2):B(8.117,.23+j*.685,3.13,1.99,.102,.744,wood);files(7.58,.292+j*.685,3.13)
    for k in (-1,1):B(8.13+.987*k,.721,3.13,.124,1.432,.744,tone)
    B(8.13,1.399,3.13,2.082,.104,.826,honey)
plant(-9.143,0,-1.634,1.494,stripe)
plant(-9.147,0,3.851,1.39,cream)
# Inlaid path from the actual door to the desk.
B(-2.31,.016,3.104,.126,.024,2.945,tone)
B(-3.439,.017,1.684,2.38,.026,.124,tone)
B(-4.572,.019,.976,.125,.027,1.516,tone)
for j in range(14):B(-1.666+j*.485,.016,1.681,.276,.021,.104,stripe)
B(-2.31,.026,4.48,3.29,.042,.965,tone)
for j in range(6):B(-2.31,.05,4.14+j*.134,3.069,.016,.028,stripe)
text=letters
B=box
if seq%2==0:bike(-7.1*hand,7.873,tone)
else:hedges(-6.68*hand)
hedges(2.094*hand)
