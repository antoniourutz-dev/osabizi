# Additional wings, using the same entrance widths and building palette.
def unitshelf(x,z,reagents=False):
    cabinet(x,0,z,2.605,.923,.815)
    for k in range(3):
        h=.93+.423*k
        B(x,h,z,2.65,.083,.695,oak)
        for t in range(7):
            xx=x-1.08+t*.36
            c=pick([spruce,coral,blue,lemon,sea])
            if reagents:
                cy(xx,h+.175,z,.15,.25,lightblue)
                cy(xx,h+.319,z,.178,.068,c)
            else:
                B(xx,h+.202,z,.324,.326,.353,W)
                B(xx,h+.176,z+.179,.314,.108,.023,c)
def studyboard(x,col,label):
    B(x,1.591,-4.002,3.535,1.419,.202,oak)
    B(x,1.59,-3.884,3.336,1.247,.072,col)
    text(x,1.758,-3.826,label,.474,'+ffffff')
    for j in range(3):
        B(x-.91+j*.861,1.265,-3.82,.641,.04,.034,[lemon,coral,mint][j])
def language():
    studyboard(-5,spruce,'Euskaraz')
    table(-7.661,-1.62,sea,True)
    chair(-7.486,-2.841,jade)
    cabinet(-1.69,0,-1.874,1.693,.82,1.671)
    for i in range(3):files(-2.218,.836,-2.371+i*.48)
    for i in range(3):
        x=-6.684+i*1.52
        cabinet(x,0,-3.891,1.486,.806,.743)
        if i==1:potflowers(x,.812,-3.744)
        else:files(x-.53,.813,-3.79)
    studyboard(5,'285769','Ahoz eta idatziz')
    for i in range(2):
        x=[1.54,7.592][i]
        B(x,.804,-1.818,1.47,.128,2.815,honey)
        for j in [-1,1]:
            B(x,.413,-1.818+j*1.064,1.198,.791,.102,oak)
            B(x,.9,-1.818+j*.687,.971,.053,.653,mint if i else snow)
            B(x+.217,.953,-1.812+j*.687,.348,.039,.517,W)
            B(x-.31,.96,-1.79+j*.687,.053,.039,.455,coral)
            chair(x+(.981 if i else -.716),-1.917+1.197*j,terra if i else jade)
    plant(8.988,0,-3.61,1.721,honey)
def exercise():
    for k in range(2):
        x=-7.372+k*1.24
        for j in [-1,1]:
            B(x,.589,-1.921+j*1.26,.084,1.178,.092,metal)
            B(x,.08,-1.921+j*1.26,.563,.147,.283,slate)
        B(x,1.186,-1.92,.135,.138,3.061,honey)
    for j in [-1,0,1]:
        B(-5+j*1.124,1.147,-4.021,.096,2.291,.149,oak)
    for j in range(7):B(-5,.235+j*.293,-3.907,2.33,.092,.101,honey)
    for k in [0,1,2]:cy(-1.775,.615,-2.856+k*.989,1.06,1.107,[coral,sea,lemon][k],.292,n=10)
    table(7.325,-1.651,sea)
    chair(8.014,-3.04,blue)
    cabinet(4.686,0,-3.913,3.637,.963,1.219)
    for j in range(4):
        x=3.391+.845*j
        for k in range(j+1):B(x,1.09+k*.252,-3.821,.28,.249,.281,[lemon,sea,red,orange][j])
    for h in [0,1]:
        B(1.473,.457,-2.74+h*1.572,1.154,.913,1.321,honey)
        B(1.473,.917,-2.74+h*1.572,1.34,.101,1.43,cream)
        for j in range(3):cy(1.16+j*.317,1.211,-2.749+h*1.572,.192,.463,[jade,lemon,coral][j])
def dispensary():
    for x in [-7.72,-4.848,-1.948]:unitshelf(x,-3.869)
    for x in [4.1,7.182]:unitshelf(x,-3.876,True)
    table(-7.661,-1.549,jade,True)
    coolbox(-1.606,-1.461)
    table(7.46,-1.593,blue)
    cabinet(1.51,0,-1.85,1.221,.971,2.776)
    for i in [-1,1]:
        z=-1.945+i*.661
        B(1.52,1.095,z,.876,.214,.877,snow)
        B(1.223,1.59,z,.179,.949,.441,navy)
        B(1.457,1.892,z,.586,.187,.241,ink)
        cy(1.72,1.935,z,.183,.794,ice,rx=-21)
        cy(1.72,1.441,z,.181,.239,ink)
        B(1.664,1.251,z,.55,.102,.473,slate)
def mothers():
    table(-7.623,-1.422,jade)
    chair(-7.617,-2.965,terra)
    couch(-1.487,-1.894,'ffb6a2')
    cabinet(-5,0,-3.957,3.406,.861,.784)
    potflowers(-4,.88,-3.815);files(-6.19,.88,-3.86)
    health_chair(7.213,-1.76,'db8878')
    plant(8.696,0,-3.374,1.763,cream)
    B(1.473,.309,-1.779,1.321,.595,2.097,honey)
    B(1.473,.766,-1.779,1.497,.484,2.256,cream)
    B(1.473,1.001,-1.779,1.229,.136,1.953,mint)
    for d in [-1,1]:
        for j in range(8): B(1.473+d*.725,1.248,-2.815+j*.29,.073,.664,.087,honey)
        B(1.473+d*.725,1.587,-1.78,.086,.093,2.186,wood)
    cabinet(5.031,0,-3.916,3.357,1.026,.941)
    toy(4.41,1.067,-3.862,.584)
    for j in range(4):B(5.672,1.128+j*.121,-3.852,.923,.123,.664,[sea,cream][j%2])
def dental():
    health_chair(-7.426,-1.666,'5788d1')
    B(-8.715,1.388,-1.871,.113,2.75,.121,metal)
    B(-7.991,2.711,-1.871,1.593,.124,.196,slate)
    B(-7.281,2.584,-1.861,.791,.236,.523,ice)
    B(-7.281,2.431,-1.771,.543,.089,.377,'+ffffef')
    handwash(-5.123,-3.809);cart(-1.481,-1.347)
    studyboard(5,'206775','Elkarrekin')
    for j in range(2):
        for k in range(3):chair(1.53+6.277*j,-2.794+k*1.17,[sea,lemon,terra][(k+j)%3])
    potflowers(8.763,0,-1.845)
    for j in range(2):cabinet(4.005+j*2.208,0,-3.776,2.167,.752,.633)
def more(v):
    a,b,p,q,setup={
      'farmazia':('Farmazia','Laborategia','13846b','4a77b7',dispensary),
      'errehab':('Fisioterapia','Terapia okupazionala','b65b39','ae4983',exercise),
      'hizkuntza':('Euskara Zerbitzua','Prestakuntza','14775b','8052ac',language),
      'ama':('Emagina','Edoskitze-gela',sea,coral,mothers),
      'ahoa':('Aho-osasuna','Osasun-gela',sea,coral,dental)
    }[v]
    if v in ['ama','ahoa']:local_suite(a,b)
    else:
        base(woodfloor=v!='farmazia',industrial=v=='farmazia')
        perimeter()
        banner(-5,a,p);banner(5,b,q)
        B(0,1.702,-3.463,.31,3.4,2.945,snow)
        B(0,.71,-.492,.252,1.419,3.324,ice)
        clock(-.006,2.583,-1.938)
        plant(0,0,1.86,1.132,honey)
        for x in [-8.791,8.791]:
            for j in [-1,1]:chair(x+j*.458,2.01,p if x<0 else q)
        plant(-9.081,0,3.637,.982,cream);plant(8.916,0,3.612,1.261,wood)
    setup()
