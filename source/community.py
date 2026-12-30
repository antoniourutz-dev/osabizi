# A community wing with two meeting rooms, an open workshop and a sensory garden.
if variant=='gizartea':
    local_suite('Gizarte-lana','Familien gela')
    table(-7.71,-1.7,jade,True)
    chair(-7.52,-2.83,sea)
    chair(-7.43,-.41,orange)
    cabinet(-1.64,0,-1.86,1.52,1.14,1.93)
    for k in range(3):files(-2.01,1.151,-2.4+.49*k)
    cabinet(-4.81,0,-3.882,3.911,.905,.883)
    for k in [0,1]:potflowers(-6.19+k*2.7,.93,-3.69)
    cork(-5.09,1.85,-4.09)
    # A quiet, warm room with books, sofas, a rug and a children's corner.
    for i in range(5): B(5,.015,-1.82,5.48-.45*i,.01+.006*i,2.77-.35*i,['c76862','efaa7b','f9e3ac','fce5b5','f5bc77'][i],.01)
    for x in [1.55,7.63]:
        B(x,.32,-1.85,1.61,.62,2.96,terra,.17)
        B(x+(-.61 if x<5 else .61),.83,-1.85,.49,.98,3.03,'eb7955',.15)
        for k in [-1,1]:
            B(x,.73,-1.85+k*.69,1.23,.25,1.32,'f49b6a',.109)
            B(x,.687,-1.85+k*1.41,1.55,.61,.309,terra,.12)
        B(x,1.05,-1.36,.391,.651,.68,lemon,.105,ry=7)
    for k in range(3):
        cabinet(3.43+1.605*k,0,-3.787,1.57,.694,.96)
    toy(4.99,.713,-3.63,.66)
    potflowers(3.31,.72,-3.62)
    for i in range(5):B(6.11+i*.18,.95,-3.58,.155,.52,.374,[sea,red,orange,lemon,blue][i])
    # Framed miniature mountain landscape
    B(5.01,1.918,-4.091,3.198,1.196,.13,wood)
    B(5.01,1.92,-3.996,3.014,1.035,.069,'82d9e8')
    for j in range(15):
        ht=.126+.13*abs(j%8-4)
        B(3.605+j*.2,1.412+ht*.5,-3.934,.204,ht,.057,spruce)
    cy(5.58,2.164,-3.909,.39,.082,lemon,rx=90)
else:
    base(woodfloor=True)
    # Louvered pergola, workshop and community notice board
    B(-5,1.65,-4.813,10.03,3.3,.319,'ffedc8')
    for j in range(35):B(-9.85+j*.285,1.552,-4.59,.189,3.151,.155,oak)
    for x in [-9.77,-.27,.23,9.7]:
        B(x,1.786,-3.812,.33,3.571,.341,wood)
        B(x,1.57,-1.552,.282,3.14,.271,wood)
        B(x,3.394,-2.856,.32,.28,4.117,honey,rx=-8)
        B(x,3.699,-3.819,.511,.243,.531,spruce)
    for k in range(5):B(0,3.66-k*.089,-4.82+.69*k,20,.17,.222,honey)
    for x,s,c in [(-5,'Tailerra',spruce),(5,'Lorategia','9f4775')]:
        plate(x,3.083,-3.768,5,.9,s,.639,c)
        B(x,.022,1.042,4.286,.035,.212,c)
        for k in [-1,1]:
            stepwall(x+k*3.579,1,2.67,.67,c)
            B(x+k*2.236,.882,.991,.194,1.76,.337,c)
            B(x+k*2.236,1.756,.991,.253,.123,.405,honey)
        for j in range(4):B(x,.011,1.374+j*.495,.144,.019,.317,c)
        B(x,.015,3.393,9.97,.026,.13,c)
    studyboard(-5,spruce,'Auzoan elkarrekin')
    for x in [-7.545,-1.61]:
        for j in range(2):
            B(x,.784,-2.478+j*1.261,1.37,.157,1.226,cream)
            B(x,.369,-2.478+j*1.261,.734,.74,.577,wood)
            B(x,.881,-2.476+j*1.261,.603,.062,.374,sea if j else coral)
            chair(x+(.91 if x<-4 else -.862),-2.472+j*1.266,spruce)
    # Raised planters, flowering cherry trees and a garden path.
    for x in [1.45,7.68]:
        B(x,.25,-1.81,1.73,.503,2.994,wood)
        B(x,.531,-1.81,1.81,.133,3.136,honey)
        B(x,.607,-1.81,1.63,.079,2.983,'603d36')
        for k in range(5):
            for m in [-1,1]:
                xx=x+.352*m;zz=-2.941+.53*k
                B(xx,.821,zz,.627,.366,.552,pick(['39ac71','8fca48','63ba6c']),.078)
                for n in range(2):
                    B(xx+rand(-.18,.18),1.019,zz+.126*n,.165,.154,.16,pick([red,lemon,W,'f493b6']),.038)
    for x in [1.32,4.855,8.38]:
        B(x,1.49,-4.38,.349,3.417,.387,wood)
        for k in range(11):
            B(x+rand(-1.35,1.35),rand(2.132,3.841),-4.744+rand(-.611,.67),rand(.777,1.46),rand(.523,1.141),.98,pick(['e994aa','ffbdcd','ffe2df','ef9399']),.079)
    for j in range(8):
        B(4.669+rand(-.416,.416),.018,-3.73+.571*j,1.916,.028,.433,'ffe5b6',.018)
    B(0,.492,-1.566,.331,.962,4.993,spruce)
    plant(0,0,1.77,1.24,honey)
    for x in [-8.791,8.791]:
        for j in [-1,1]:chair(x+j*.458,2.01,spruce if j<0 else orange)
        plant(x,0,3.637,1.25,cream)
