// A target is a member of the cast or a named place on the walkable map.
// An array means choose the best reply. A vertical bar separates phrase chunks.
const step=(to,goal,line,replies,hint,answer,word,move)=>({to,goal,line,replies,hint,answer,word,move});
export const routes=[
 [
 {name:'Lehen bisita',story:[
 step(4,'Esan Maialeni gaur bederatzietan duzula hitzordua','Egun on! Zertan lagun diezazuket?',['Egun on! Bederatzietan dut hitzordua.','Beste egun baterako hitzordua eskatu nahi dut.','Zenbat denbora falta da bederatziak izateko?'],'Gaur etorri zara kontsultara. Esan zer ordutan hartu behar zaituzten.','Ongi etorri, Ane! Itxarongelan eser zaitezke.','hitzordu'),
 step(6,'Galdetu Koldori ea eser zaitezkeen','Kaixo! Aulki hau libre dago.','Zure|ondoan|eser|naiteke?','Baimena eskatzeko, erabili «… naiteke?».','Bai, noski. Ni Koldo naiz. Pozten naiz zu ezagutzeaz!','eseri'),
 step(2,'Eskatu Leireri polikiago hitz egiteko','Ane, zure txanda da. Zatoz nirekin kontsultara.',['Esango didazu berriro, polikiago, mesedez?','Zenbat lagun daude itxarongelan?','Zein egunetan itzuli behar dut?'],'Ez duzu ondo ulertu. Eskatu berriro esateko.','Bai, jakina. Orain zu sartuko zara. Ni zurekin joango naiz.','errepikatu','nurse'),
 step(1,'Azaldu Ikerri non duzun mina','Kaixo, Ane. Iker naiz, zure medikua. Zer gertatzen zaizu?','Ezkerreko|eskumuturrean|dut|mina.','Ezkerreko eskua eta besoa elkartzen diren tokian duzu mina. Hasi «Ezkerreko» hitzarekin.','Ezkerreko eskumuturrean, ezta? Eskerrik asko hain argi azaltzeagatik.','eskumutur')
 ]},
 {name:'Emaitzen bila',story:[
 step(4,'Galdetu non jaso dezakezun txostena','Egun on, Ane! Berriro hemen?',['Bai. Non jaso dezaket nire txostena?','Bai. Non utzi nuen berokia?','Bai. Noiz egingo didazue proba?'],'Proba eginda dago. Dokumentua eskatu nahi duzu.','Ikerrek emango dizu, kontsultan.','txosten'),
 step(1,'Eskatu emaitzei buruzko azalpena','Hemen duzu txostena. Galderarik bai?','Azalduko|dizkidazu|emaitzak,|mesedez?','«Azalduko» da lehen hitza. Amaitu eskaera adeitasunez.','Noski. Elkarrekin irakurriko dugu txostena, pausoz pauso.','emaitza'),
 step(4,'Astelehenean lan egin behar duzu. Aldatu hitzordua beste egun batera.','Astelehenean etortzerik baduzu?',['Astelehenean ezin dut. Asteartean izan liteke?','Bai, astelehena ondo datorkit.','Zenbat denbora iraungo du kontsultak?'],'Astelehenean lan egin behar duzu. Proposatu beste egun bat.','Bai, asteartean bederatzietan. Hemen duzu hitzordu-orria.','hitzordua aldatu')
 ]}
 ],
 [
 {name:'Aneren mina',story:[
 step(2,'Galdetu Leireri nola dagoen Ane','Ane lehen aldiz etorri da. Pixka bat urduri dago.',['Badakizu zerk kezkatzen duen?','Badakizu noiz datorren hurrengo pazientea?','Nork utzi du karroa hemen?'],'Jakin nahi duzu zerk sortu dion urduritasuna.','Ez daki kontsultan zer egingo diogun. Berarekin hitz egingo duzu?','urduri'),
 step(0,'Gonbidatu Ane bere hitzekin kontatzera','Ez dakit nondik hasi…',['Lasai, Ane. Kontatuko didazu zer gertatu zaizun?','Lasai. Ba al dakizu zer ordu den?','Lehen ere etorri izan zara ospitale honetara?'],'Eman denbora eta egin galdera ireki bat.','Atzo erori nintzen. Ezkerreko eskumuturrean dut mina.','min','patient'),
 step(0,'Eskatu baimena aztertu aurretik','Eskumuturra begiratuko didazu orain?','Bai.|Azter|diezazuket|eskumuturra?','Erantzun baiezkoa eta eskatu baimena «diezazuket» erabiliz.','Bai. Eskerrik asko lehenengo galdetzeagatik.','baimen'),
 step(0,'Egiaztatu azalpena ulertu den','Dena batera esan didazu eta galdu egin naiz.',['Banan-banan azalduko dizut. Zer argitu nahi duzu lehenik?','Norekin etorri zara gaur?','Hitzordua aldatu nahi duzu?'],'Galdu egin da azalpenarekin. Eman zalantzak argitzeko aukera.','Lehenengo, zer egingo dugun jakin nahi nuke. Orain lasaiago nago.','azaldu')
 ]},
 {name:'Koldoren zalantza',story:[
 step(6,'Galdetu Koldori zer argitu nahi duen','Egun on. Proba bat daukat eta zalantza bat dut.',['Egun on, Koldo. Zer jakin nahi duzu probari buruz?','Nahi duzu beste ordu bat hartzea?','Non dago zure laguntzailea?'],'Galdera bat egiteko aukera eman nahi diozu.','Ez dakit zer proba den. Hementxe daukat hitzordu-orria.','proba'),
 step('paper','Irakurri hitzordu-orrian ageri den proba','Koldoren orrian «Ekografia · 11:00» ageri da.','Hamaiketan|ekografia|egingo|dizute.','Hasi orduarekin eta esan probaren izena.','Koldok badaki orain zer proba egingo dioten.','ekografia'),
 step(6,'Galdetu ea beste zalantzarik duen','Orain badakit nora joan behar dudan.',['Beste ezer galdetu nahi didazu?','Nork eman dizu hitzordu-orria?','Aldatu egingo al dugu ordua?'],'Utzi lekua beste galdera baterako.','Ez, eskerrik asko. Oso argi geratu zait.','galdetu')
 ]}
 ],
 [
 {name:'Lehen harrera',story:[
 step(0,'Aurkeztu zeure burua Aneri','Kaixo. Lehen aldia dut hemen. Zu al zara Leire?','Bai,|Leire|naiz,|zure erizaina.','Esan baietz, zure izena eta zure lanbidea, hurrenkera horretan.','Pozten naiz, Leire. Urduri samar nago.','erizain'),
 step(0,'Jakin zer sentitzen duen Anek','Ez dakit zer gertatuko den kontsultan.',['Zerk ematen dizu beldurra? Entzuteko prest nago.','Oinez etorri zara ala autobusez?','Zein da zure abizena?'],'Kezka adierazi du. Eman horretaz hitz egiteko aukera.','Ez dakit zer esango didaten. Nahiago dut dena poliki entzun.','beldur'),
 step(1,'Azaldu Ikerri Anek zer behar duen','Zer egin dezaket Ane lasaiago egon dadin?',['Poliki hitz egin eta pausoz pauso azaldu dena.','Eskaini beste egun baterako hitzordua.','Galdetu nor izan den lehenengo iristen.'],'Anek dena lasai entzun nahi du.','Ados. Bere erritmoan joango gara.','lasai'),
 step(0,'Esan Aneri bere txanda dela','Ni sartuko naiz orain?','Bai,|zure|txanda|da.','Baiezko erantzunarekin hasi. Nor sartuko den adierazi gero.','Eskerrik asko, Leire. Prest nago.','txanda','patient')
 ]},
 {name:'Eroso egon',story:[
 step(6,'Galdetu Koldori zer behar duen','Lepo azpian zerbait jarri nahi nuke.',['Burko bat ekartzea nahi duzu?','Manta kenduko dizut?','Aulkia beste aldera eramango dut?'],'Burua bermatzeko zerbait eskatu du.','Bai, mesedez. Burko bat primeran etorriko zait.','burko'),
 step('cart','Bilatu burkoa arropa garbiaren karroan','Goiko apalean, burkoak. Behekoan, mantak.',['Goiko apaletik hartuko dut burkoa.','Beheko apaletik hartuko dut burkoa.','Beheko apaletik hartuko dut manta.'],'Goian dago Koldok eskatu dizuna.','Burkoa baduzu. Eraman Koldori.','ekarri','pillow'),
 step(6,'Eman burkoa eta galdetu eroso dagoen','Zein azkar itzuli zaren!','Hemen duzu|burkoa.|Eroso|zaude?','Lehenik, eman burkoa. Gero, galdetu nola dagoen.','Bai, askoz hobeto. Mila esker!','erantzun','give')
 ]}
 ],
 [
 {name:'Elkarrekin bidean',story:[
 step(7,'Eskaini laguntza Eiderri','Barkatu, galdu egin naiz. Nire aitarekin etorri naiz.',['Lagunduko dizut? Nora joan nahi duzu?','Bakarrik etorri zara?','Zer ordutan hasi zara lanean?'],'Eskaini bidea elkarrekin egiteko aukera.','Bai, eskerrik asko! Igogailua bilatzen ari naiz.','lagundu'),
 step('lift','Erakutsi Eiderri non dagoen igogailua','Eiderrek galdetu dizu ea urruti dagoen igogailua.','Hementxe|dago,|harreraren|ondoan.','«Hementxe» esanda hasi eta harrera aipatu.','Iritsi zarete. Baina atea ez da ireki.','igogailu','notice'),
 step(5,'Jakinarazi matxura Unairi','Zer gertatzen da igogailuan?',['Atea ez da irekitzen. Begiratuko duzu, mesedez?','Igogailua harreraren ondoan dago.','Atea zabalik dago eta dena ondo dabil.'],'Zer egin du ateak botoia sakatu duzunean?','Bai. Jakinaraziko dizuet berriro martxan dagoenean.','ate','repair'),
 step(7,'Esan Eiderri non itxaron dezakeen','Aita itxarongelan dago. Berarekin egon naiteke?',['Bai, noski. Zurekin joango naiz aitarengana.','Bai, igogailua hor dago.','Itxarongela itxita dago.'],'Eiderren aitak, Koldok, itxarongelan jarraitzen du.','Ederki! Eskerrik asko nirekin etortzeagatik.','itxarongela','family')
 ]},
 {name:'Aulkia prest',story:[
 step(6,'Galdetu Koldori zer nahiago duen','Nekatuta nago. Aulki bat beharko nuke mugitzeko.',['Gurpil-aulkia ekartzea nahi duzu?','Itxarongelako aulkia libre utziko duzu?','Zurekin datorren lagunaren zain zaude?'],'Kontsultaraino eserita joateko aulkia behar du.','Bai, eskertuko nizuke.','gurpil-aulki'),
 step('wheel','Bilatu gurpil-aulkia korridorean','Leirek galdetu dizu norentzat den aulkia.','Koldorentzat|da.|Berak|eskatu dit.','Norentzat den argitu lehenengo. Gero esan nork eskatu dizun.','Leirek bidea libre utzi dizu.','eskatu','chair'),
 step(6,'Baieztatu Koldorekin nora doan','Hemen zaude! Orain joango gara?',['Prest zaudenean. Kontsultara joango gara, ezta?','Harrera itxita dago, ezta?','Zure alaba Eider da, ezta?'],'Helmuga baieztatu nahi duzu.','Hori da, kontsultara. Eskerrik asko, Jon.','eraman','give')
 ]}
 ],
 [
 {name:'Egun on, Ane',story:[
 step(0,'Egin harrera Aneri euskaraz','Egun on. Euskaraz egin dezakegu?',['Bai, noski! Zertan lagun diezazuket?','Zer ordutan ixten dute atea?','Zenbat denbora daramazu hemen?'],'Erantzun galderari eta eskaini arreta euskaraz.','Bederatzietan dut hitzordua. Lehen aldia dut hemen.','harrera'),
 step('paper','Egiaztatu Aneren hitzorduaren ordua','Orrian «Ane · 09:00 · Kontsulta» ageri da.','Bai,|bederatzietan|duzu|hitzordua.','Hasi «Bai» esanez. Ondoren, esan ordua.','Hitzorduaren ordua baieztatu duzu.','ordu'),
 step(0,'Esan Aneri non egon behar duen','Non itxarongo dut?',['Itxarongelan eser zaitezke. Leire etorriko da zure bila.','Bederatzietan duzu hitzordua.','Leire da gaurko erizaina.'],'«Non» galdetu dizu. Leku bat aipatu behar duzu.','Eskerrik asko. Hantxe eseriko naiz.','itxaron','wait'),
 step(2,'Esan Leireri Ane iritsi dela','Maialen, iritsi al da Ane?','Bai,|itxarongelan|dago|zure zain.','Erantzun baietz eta adierazi non dagoen.','Ederki, oraintxe joango naiz bere bila.','jakinarazi','meet')
 ]},
 {name:'Beste egun batean',story:[
 step(7,'Galdetu Eiderri zertara etorri den','Aitarekin etorri naiz. Hark hitz egin nahi du zurekin.',['Ados. Zertan lagun diezazueket?','Ados. Noiz bukatuko duzu lana?','Ados. Zure hitzordua ezeztatuko dut.'],'Utzi behar dutena azaltzen.','Aitak hitzordua aldatu nahi du. Hementxe dago Koldo.','laguntzaile'),
 step(6,'Eskaini beste egun bat Koldori','Asteazkenean ezin naiz etorri.',['Ostegunean etortzerik baduzu?','Asteazken goizean etorriko zara?','Asteazken arratsaldean hobeto?'],'Egun osoa du hartuta. Proposatu beste egun bat.','Ostegunean bai, goizean ahal bada.','aldatu'),
 step('paper','Idatzi hitzordu berria orrian','Hutsune bat geratzen da ostegunean, 10:00etan.','Ostegunean,|goizeko|hamarretan,|hemen bertan.','Hasi egunarekin. Ondoren, ordua eta lekua.','Koldok hitzordu-orri berria jaso du.','hitzordu-orri')
 ]}
 ],
 [
 {name:'Igogailua geldirik',story:[
 step(3,'Galdetu Joni zer gertatu den','Unai, igogailuak ez du ondo funtzionatzen.',['Zer gertatzen da botoia sakatzean?','Zein solairutara zoaz bihar?','Zenbat urte daramatzazu hemen?'],'Matxurari buruzko xehetasun bat behar duzu.','Argia pizten da, baina atea ez da irekitzen.','ate','notice'),
 step('lift','Jarri oharra igogailuan','Zein da bisitarientzako ohar egokia?',['Igogailua zerbitzuz kanpo dago. Barkatu eragozpenak.','Igogailua erabil dezakezue.','Kontsulta itxita dago gaur.'],'Adierazi igogailua ezin dela erabili.','Oharra jarri duzu. Eider beste bide baten bila dabil.','igogailu','sign'),
 step(7,'Bideratu Eider harrerara','Beste igogailurik badago? Nire aitak ezin ditu eskailerak igo.','Harreran|erakutsiko dizute|beste igogailurako|bidea.','Hasi «Harreran» hitzarekin eta amaitu «bidea» esanez.','Eskerrik asko! Harrerara joango naiz.','bideratu','fixed'),
 step(4,'Eman konponketaren berri Maialeni','Mantentze-taldeak konpondu du igogailua. Zer esango diegu bisitariei?',['Igogailua berriro martxan dago.','Igogailua oraindik ez dabil.','Beste solairuan dago harrera.'],'Matxura konponduta dago.','Ederki! Eskerrik asko abisatzeagatik, Unai.','jakinarazi')
 ]},
 {name:'Pasabidea libre',story:[
 step(2,'Galdetu Leireri non dagoen arazoa','Karro bat utzi dute pasabidean.',['Non dago zehazki?','Nork deitu du telefonoz?','Noiz iritsi da pazientea?'],'Leku zehatza jakin nahi duzu.','Kontsultaren ondoan, korridorearen amaieran.','korridore'),
 step('cart','Bilatu karroa kontsultaren ondoan','Jonek galdetu dizu zergatik behar duzun tokia.','Gurpil-aulkia|hemendik|pasatu|behar da.','Zer pasatu behar da hemendik? Hasi «Gurpil-aulkia» hitzarekin.','Jonek karroa jasotzeko ardura hartu du.','gurpil-aulki'),
 step(2,'Adierazi Leireri zer adostu duzuen','Nor arduratuko da karroaz?',['Jonek eramango du karroa bere lekura.','Gurpil-aulkia urdina da.','Atea zabalik dago.'],'«Nor» galdetu dizu. Aipatu lankidearen izena.','Eskerrik asko, Unai. Orain badakit norekin hitz egin.','eraman')
 ]}
 ]
];
export const places={
 lift:{x:.13,z:-4,y:2.48,spot:[.98,-2.678],word:'igogailu',name:'Igogailua'},
 paper:{x:-4.12,z:-1.38,y:1.28,spot:[-3.85,-.16],word:'hitzordu-orri',name:'Hitzordu-orria'},
 cart:{x:8.03,z:3.17,y:1.34,spot:[6.8,3.2],word:'burko',name:'Karroa'},
 wheel:{x:2.53,z:2.68,y:1.18,spot:[1.32,2.95],word:'gurpil-aulki',name:'Gurpil-aulkia'},
 counter:{x:-5.72,z:-1.17,y:1.1,spot:[-5.62,-.16],word:'harrera',name:'Harrera'},
 bed:{x:6.95,z:-1.66,y:1.1,spot:[6.97,.91],word:'ohe',name:'Ohea'},
 seats:{x:-7.9,z:1.83,y:1.12,spot:[-8,2.7],word:'itxarongela',name:'Itxarongela'},
 clock:{x:-2.19,z:-4.25,y:2.52,spot:[-1.6,-2.02],word:'ordu',name:'Erlojua'},
 hallway:{x:-.25,z:1.39,y:.02,spot:[.15,1.3],word:'korridore',name:'Korridorea'},
 consult:{x:5.9,z:-4.15,y:2.65,spot:[4.8,-2.48],word:'kontsulta',name:'Kontsulta'},
 rug:{x:-2.35,z:4.41,y:.04,spot:[-2.27,4.2],word:'ospitale',name:'Ospitalea'}
};
export const jobs=['paziente','mediku','erizain','zeladore','administrari','mantentze-lanetako ofizial','paziente','laguntzaile','administrari','paziente','pediatra','traumatologo','kardiologo','zirujau','erradiologia','anbulantzia-zerbitzu','garbiketa','sukaldari','gizarte-langile','emagin','zainketa','erizain','hizkuntza-lehentasuna','farmazia','laborategi','errehabilitazio','ibilaldi','langile','osasun-langile','komunitateko erizain'];


// In exploration mode, follow a short request and respond by acting on the room.
export const errands=[
 [7,'lift',['clock','paper'],'Aitak ezin ditu eskailerak igo. Nondik joango gara goiko solairura?','Bilatu solairu batetik bestera eramaten gaituen kabina.','Bai, igogailua! Hemendik igoko gara.'],
 [0,'paper',['counter','clock'],'Ez naiz hitzorduaren egunaz gogoratzen. Zein paperetan begiratuko dut?','Bilatu harrerako mahai gaineko agiria.','Hitzordu-orrian dago! Orain badakit noiz etorri.'],
 [0,'counter',['seats','lift'],'Ospitalera iritsi berri naiz. Non eska dezaket informazioa?','Bilatu Maialenen mahaia.','Harrera aurkitu dut. Eskerrik asko!'],
 [4,'seats',['clock','counter'],'Koldok bere txandaren zain egon behar du. Nora lagunduko diogu?','Bilatu aulkiak eta aldizkariak.','Itxarongelan badu esertzeko tokia.'],
 [6,'wheel',['bed','cart'],'Ezin dut hain urruti oinez joan. Zer erabil dezaket eserita mugitzeko?','Aulki berezi bat da. Bi gurpil handi ditu.','Hori da, gurpil-aulkia. Eskerrik asko laguntzeagatik.'],
 [2,'bed',['consult','wheel'],'Eider nekatuta dago. Non jarriko dugu burkoa, etzan dadin?','Bilatu izara urdina.','Hortxe, ohean. Eskerrik asko!'],
 [0,'consult',['wheel','bed'],'Iker medikuarekin hitz egin nahi dut. Zein kartel bilatu behar dut?','Leihoen artean dago, ohearen gainean.','«Kontsulta» dio. Oraintxe ikusi dut!'],
 [3,'clock',['lift','paper'],'Bederatzietan daukat bilera. Non ikus dezaket zer ordu den?','Goian dago, biribila da eta bi orratz ditu.','Erlojua aurkitu dut. Eskerrik asko!'],
 [1,'cart',['bed','wheel'],'Non utzi ditugu burko garbiak medikuaren gelatik gertu?','Bilatu gurpil txikiko altzaria, ohearen aurrean.','Karroaren gainean daude. Ekarri bat, mesedez.']
];

