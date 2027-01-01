import {dept,topics,jobsList,locations,props,workday} from './workdays.mjs';
// Department names, practice words and case entry roles. Departments represent
// the OSI's service portfolio. The architecture and all case data are invented.
export const areas={
 kids:['haurrak','Pediatria','pediatra pediatria guraso alaba baskula pisatu neurtu belarri entzumen begi negar lasaitu lagun harrera'],
 vaccine:['haurrak','Txertaketa','txerto txertaketa txertaketa-egutegi egutegi dosi ziztada orratz xiringa sinadura babes baimen galdetu lagundu'],
 trauma:['hezurrak','Traumatologia','traumatologia traumatologo orkatila bihurdura sorbalda ukondo belaun orpo oin beso hanka hezur ubeldura hantura benda makulu erori'],
 xray:['hezurrak','Erradiologia','erradiologia erradiografia ekografia irudi plaka ukondo lepauztai aldagela etzan zutik mugitu ezker azterketa'],
 heart:['bihotza','Kardiologia','kardiologo kardiologia bihotz pultsu ekokardiograma neke zorabio arnasestu bularralde ibili eskailera atseden ibilaldi'],
 ecg:['bihotza','Elektrokardiograma','elektrokardiograma bihotz etzan azal bular torax lagundu esku ulertu beldur errepikatu'],
 surgery:['kirurgia','Kirurgia','kirurgia ebakuntza ebakuntza-gela zirujau anestesia sinatu sinadura eskatu baimen egutegi ohatila eraman'],
 recovery:['kirurgia','Susperraldia','esnatu manta ohe erizaintza ondoez zauri jostura sendaketa puntu zaindu alta-txosten galdetu erantzun']
};
const specialTerms={surgery:['baimen informatu','baimena eman'],heart:['tentsio arterial','arnasa hartu'],recovery:['alta eman'],trauma:['min egin','hatz lodi'],kids:['hitzordu-orri'],ecg:['arnasa hartu']};
export const collections=Object.fromEntries(Object.entries(areas).map(([id,[,name,list]])=>[id,[name,[...list.split(' '),...(specialTerms[id]||[])]]]));
collections.admin=['Pazientearen arreta',['abizen','agiri','helbide','harrera','erreklamazio','kexa','iradokizun','inprimaki','ziurtagiri','eskabide','izen','hitzordu','hitzordua aldatu','sinadura','sinatu','ordutegi','deitu']];
collections.hospital=['Ospitalean',['ospitale','ospitaleratze','anbulatorio','larrialdi','triaje','irten','eskailera','igogailu','zeladore','korridore','laguntzaile','harrera','bisitari','itxarongela','ohe','txosten mediko','osasun-langile']];
const a=['ap'],o=['out'],t=['tx'];
export const practice=[
 ['izena','Zein txartel erabili?',a,[0,4],'Haurraren hitzordua eta lehen bisita','kids',{0:7}],
 ['peluxe','Hartza ere etorri da',a,[0,1],'Oihani hitza eman eta pisua neurtu','kids',{0:9,1:10}],
 ['belarri','Belarrian mina',a,[0,1],'Mina non dagoen adierazi','kids',{0:9,1:10}],
 ['kontrola','Aldizkako kontrola',a,[0,2],'Hazkundea eta gurasoaren galderak','kids',{0:9}],
 ['kartilla','Zer dakar kartillak?',a,[0,2],'Txertaketa-kartilla elkarrekin irakurri','vaccine',{0:7}],
 ['beldurra','Ziztadak beldurra ematen dit',a,[0,2],'Haurrak nola lagundu aukeratzen du','vaccine',{0:9}],
 ['egutegi','Hurrengo hitzordua',a,[0,2],'Egutegia eta jarraibideak ulertu','vaccine',{0:7}],
 ['bihur','Eskaileretan erori naiz',o,[0,1],'Orkatila eta erradiografia','trauma',{1:11}],
 ['sorbalda','Eskuinean ala ezkerrean?',o,[0,1],'Gorputz-atala eta aldea argitu','trauma',{1:11}],
 ['makulu','Makuluak non daude?',o,[0,3],'Lekualdaketa eta autonomia','trauma',{}],
 ['plaka','Bi proba, bi orri',o,[0,3],'Proba egokia eta kokapena bereizi','xray',{}],
 ['irudia','Plaka ala erradiografia?',o,[0],'Terminologia erraz ulertu','xray',{}],
 ['taupa','Taupadak azaldu',o,[0,1],'Noiz eta non nabaritu dituen kontatu','heart',{1:12}],
 ['nekea','Ibilaldian nekatuta',o,[0,1],'Jarduera eta atsedenaldia bereizi','heart',{1:12}],
 ['ekoa','Antzeko bi hitz',o,[0,1],'Ekokardiograma eta elektrokardiograma','heart',{1:12}],
 ['intimitate','Gortina itxi, mesedez',o,[0,2],'Intimitatea probaren aurretik','ecg',{}],
 ['baimena','Sinatu aurretik',t,[0,1],'Zirujauari zalantzak azaldu','surgery',{1:13}],
 ['prest','Ebakuntza-gelara bidean',t,[0,3],'Nork lagunduko dit?','surgery',{}],
 ['esna','Esnatu berritan',t,[0,2],'Giroa eta erosotasuna zaindu','recovery',{}],
 ['irteera','Familiari abisua',t,[0,2],'Nori eman berriak eta zer esan','recovery',{}]
].map(([id,name,kinds,start,description,area,actors])=>({id,name,kinds,start,description,area,actors}));
export const firstActor=(v,n)=>v.actors?.[n]??n;
export const moreRooms=Object.fromEntries(Object.entries(areas).map(([id,[zone,name]],i)=>[id,i%2?
 [zone,name,[3.307,-.671],[5.19,-.928],[4.368,3.719]]:
 [zone,name,[-5.027,-.591],[-3.264,-.938],[-4.238,3.246]]]));
export function specialtyCase({id,story,visit,say,exchange,note,task,toss,pick}){
 if(dept[visit.area])return workday({id,story,visit,exchange,note,task,toss,pick});
 const tag={family:true};
 const childHello=()=>say('kids',10,9,'Amaia pediatrak haurra agurtu du.','Kaixo!|Amaia naiz.|Zein da zure izena?',
  'Oihan naiz. Hartza ere ekarri dut.','Bihar deituko dut harrerara.','Zenbat balio du aulkiak?',
  'Esan zure izena eta aurkeztu ekarri duzun laguna.','Ongi etorri bioi!','pediatra',tag);
 const weigh=()=>say('kids',2,9,'Leirek baskula erakutsi dio Oihani.','Baskula hau|zertarako den|badakizu?',
  'Pisatzeko, ezta? Hartza ere pisatuko dugu?','Hitzordua aldatzeko da.','Argazkiak ateratzeko da.',
  'Baskulak pisua neurtzen du.','Bai. Zuk erabaki nor izango den lehena.','baskula',tag);
 const family=()=>say('kids',7,10,'Eiderrek semearen zalantza aipatu nahi du.','Oihanek galdera bat du.|Berak azalduko dizu,|ados?',
  'Bai, Oihan. Zer jakin nahi duzu?','Zuk kontatuko didazu dena, Eider.','Txartela nork ekarri du?',
  'Entzun haurrak berak esan nahi duena.','Eskerrik asko hari entzuteagatik.','guraso',tag);
 const afraid=()=>say('vaccine',9,2,'Oihanek ziztadaren beldur dela esan nahi du.','Ziztadak|beldurra ematen|dit.',
  'Ulertzen dut. Zerk lagunduko lizuke?','Ez duzu horri buruz hitz egin behar.','Noiz joango zara eskolara?',
  'Onartu haurraren sentimendua. Galdetu nola lagun diezaiokezun.','Zer egingo duzun jakin nahi dut.','ziztada',tag);
 const read=()=>say('vaccine',7,2,'Eiderrek kartilla ekarri du.','Hona hemen|Oihanen|txertaketa-kartilla.',
  'Eskerrik asko. Begiratuko dugu elkarrekin?','Alta-txostena al da?','Ez dut entzun noren txanda den.',
  'Haurrarekin datorren helduari eskaini kartilla begiratzea.','Bai, azalduko didazu non dagoen data?','txertaketa',{family:true,document:'Txertaketa-kartilla',paper:[
   task('Aurkitu data','Txertoa zein egunetan jarri zioten ikusi nahi du Eiderrek. Zein ataletan begiratuko du?','Data','Etiketa, izena eta lotea','Zigilua edo sinadura','Bilatu noiz gertatu zen adierazten duen hitza.'),
   task('Zer dago erregistratuta?','Zein ataletan ageri da txertoaren izen komertziala?','Etiketa, izena eta lotea','Data','Zigilua edo sinadura','Erreparatu etiketari.')
  ]});
 const details=()=>say('vaccine',7,2,'Egutegia eta kartilla bereizi nahi ditu Eiderrek.','Zer ikus dezaket|txertaketa-egutegian,|mesedez?',
   'Zein txerto aurreikusten diren eta noiz.','Hurrengo hitzorduaren ordu zehatza.','Pediatraren kontsulta-zenbakia.',
   'Egutegian txertoak adinaren arabera ageri dira.','Ondo. Hitzorduaren ordua beste orrian begiratuko dut.','txertaketa-egutegi',tag);
 const question=()=>say('vaccine',7,2,'Eiderrek jasotako azalpena berretsi nahi du.','Ez ditut|azken argibideak|ondo ulertu.',
   'Berriro azalduko dizkizut. Zein zatitan duzu zalantza?','Bihar al da zure urtebetetzea?','Beste gela batean itxaron zenuen?',
   'Galdetu zein atal azaldu behar den berriz.','Azken zatia, mesedez.','errepikatu',tag);
 const films=()=>say('xray',14,0,'Garazik hitzordu-orria eskatu dio Aneri.','Zein proba|ageri da|zure hitzordu-orrian?',
   'Erradiografia bat. Hauxe da orria.','Txertaketa-kartilla ekarri dut.','Ez dakit non dagoen eskailera.',
   'Anek X izpien bidezko irudia egiteko hitzordua dauka.','Bai, hemen egingo dugu erradiografia.','erradiografia');
 const explainFilm=()=>say('xray',0,14,'Anek bi izen entzun ditu proba bererako.','Plaka eta erradiografia|gauza bera dira|kasu honetan?',
   'Bai. Hemen, plaka esatean, erradiografiaz ari gara.','Bi hitzordu behar dituzu, bat bakoitzerako.','Bata txertoa da, bestea egutegia.',
   'Hizkera arruntean izen bat baino gehiago erabil daiteke proba honetarako.','Orain ulertu dut. Proba bakarra da.','plaka');
 const side=pick(['ezkerreko','eskuineko']),other=side==='ezkerreko'?'eskuineko':'ezkerreko';
 const part=pick(['sorbalda','ukondoa','belauna']);
 const simple=(word)=>word.charAt(0).toUpperCase()+word.slice(1);
 const sideCheck=(room,doctor)=>say(room,doctor,0,'Orrian «'+simple(side)+' '+part+'» ageri da.','Zein alde den|esango didazu|berriro?',
   simple(side)+' '+part+' da.',simple(other)+' '+part+' da.','Bi aldeak dira.',
   'Aurreko orrian idatzitakoa gogoratu. '+simple(side)+' '+part+'.','Ados. Orrian ere halaxe dago.','gorputz',{reminder:'Hitzordu-orria · '+simple(side)+' '+part});
 const heartTests=()=>say('heart',0,12,'Bi probaren izenek antz handia dute.','Ekokardiograma eta elektrokardiograma|proba bera|al dira?',
   'Ez. Ekokardiograman bihotzaren irudiak ikusten dira. Elektrokardiograman, berriz, bihotzaren jarduera elektrikoa.','Bai, izen beraren bi aldaera dira.','Bai, begietako bi azterketa dira.',
   'Ez nahasi irudia eta jarduera elektrikoaren erregistroa.','Zein daukat nik gaur?','ekokardiograma');
 const ecg=()=>say('ecg',2,0,'Aneren orrian EKG ageri da.','Hemen egingo dugu|elektrokardiograma.|Baduzu zalantzarik?',
   'Bai. Zer erregistratzen du proba honek?','Zer egun da gaur?','Nora joan behar dut txertoa hartzera?',
   'Galdetu zer jasotzen duen erregistroak.','Bihotzaren jarduera elektrikoa erregistratzen du.','elektrokardiograma');
 const curtain=()=>say('ecg',0,2,'Anek intimitatea nahi du proba hasi aurretik.','Gortina itxiko duzu,|mesedez,|hasi aurretik?',
   'Bai, noski. Esan eroso zaudenean.','Hurrengo zita aldatu nahi duzu?','Lehenengo esan zein den zure helbidea.',
   'Erantzun eskaerari zuzenean.','Eskerrik asko. Orain bai.','baimen');
 const askAgain=()=>say('surgery',0,13,'Anek zalantza bat argitu nahi du erabaki aurretik.','Itxaron, mesedez.|Galdera bat|egin nahi nuke.',
   'Jakina. Zer argitu nahi duzu?','Norbait zain al duzu kanpoan?','Nork erakutsi dizu bidea?',
   'Eman aukera galderak egiteko.','Azken azalpena ez dut ondo ulertu.','galdetu');
 const blanket=()=>say('recovery',0,2,'Ane esnatu berri da eta hotzak dago.','Hotzak nago.|Manta bat ekarriko didazu,|mesedez?',
   'Bai, oraintxe ekarriko dizut.','Noiz jaso zenuen hitzordua?','Aulkia mugitu nahi duzu?',
   'Anek estaltzeko zerbait nahi du.','Eskerrik asko. Hobeto nago.','manta');
 const awake=()=>say('recovery',2,0,'Leirek Aneri non dagoen azaldu dio.','Ane, Leire naiz,|erizaina.|Suspertzeko gelan zaude.',
   'Eskerrik asko. Zer gertatu da?','Kartilla nire semearena da.','Zein da nire zentroko posta-kodea?',
   'Ane esnatu berria da eta non dagoen jakin nahi du.','Ebakuntza amaitu da. Hemen gaude zurekin.','esnatu');
 note('training','portfolio');
 if(visit.area==='vaccine')note('vaccine','vaccine','cardBook');
 switch(id){
 case 'izena':
  note('child','web');
  say('desk',7,4,'Eiderrek semearentzat zita hartu nahi du.','Noren OTIa|erabili behar dut|pediatriako hitzordua eskatzeko?',
   'Oihanena. Haurrak bere osasun-txartela du.','Beti helduarena.','Edozein seniderena erabil dezakezu.',
   'Hitzordua haurrarentzat da.','Ados, haurraren datuak erabiliko ditut.','agiri',
   {document:'Pediatriako web-zita',paper:[task('Aukeratu profila','Eiderrek Oihanentzat eskatu nahi du zita.','Oihan · Haurraren OTIa','Eider · Amaren OTIa','Beste senide baten OTIa','Hautatu hitzordua izango duen pertsona.')]});
  childHello();family();weigh();break;
 case 'peluxe':case 'kontrola':{
  if(id==='peluxe')childHello();else weigh();
  const bear=exchange('kids',9,2,'Oihanek hartza pisatu nahi du lehenik.','Lehenengo hartza|pisatu dezakegu,|mesedez?',
   'Noski. Begira nola jarri dudan baskulan.','Bihar joango gara parkera.','Ez dut giltzarik ekarri.',
   'Eman haurrari aukera ekimena hartzeko.','Orain nire txanda da!','pisatu',tag);
  const own=exchange('kids',9,2,'Oihanek bere kabuz probatu nahi du.','Ni izango naiz|lehena.|Prest nago!',
    'Ados. Hemen egongo naiz zurekin.','Zure amaren abizena behar dut.','Arratsaldean itzuliko naiz.',
    'Aitortu Oihanen erabakia.','Ondo! Hartza nire ondoan utziko dut.','zutik',tag);
  if(id==='peluxe')weigh();
  story.at(-1).fork=['Nor pisatuko dugu lehenengo?',[
   ['Hartza lehenik','Hartza izan da lehena.',[bear]],['Ni lehenik','Oihan izan da lehena.',[own]]
  ]];
  say('kids',7,2,'Eiderrek hazkundeari buruz galdetu nahi du.','Eta altuera|ere neurtuko|diozue gaur?',
    'Bai, orain neurtuko dugu.','Ez dakit non dauden makuluak.','Hori ez da ordua.',
    'Gaurko kontrolean altuera ere neurtuko dute.','Oso ondo. Oihan, erakutsi nahi didazu zenbat hazi zaren?','neurtu',tag);
  break
 }
 case 'belarri':{
  const sideName=simple(side);
  say('kids',9,10,'Oihanek belarriko mina azaldu nahi du.',sideName+' belarrian|dut|mina.',
   'Noiz hasi zitzaizun mina, Oihan?','Zein ordu da?','Non dago amaren hitzordua?',
   'Galdetu haurrari noiz hasi zitzaion mina.','Atzo gauean.','belarri',tag);
  say('kids',10,9,'Oihanek berak azaldu du zein belarri den.','Erakutsiko didazu|zein belarri|den?',
    sideName+' belarria. Hauxe da.',simple(other)+' belarria.','Belaunean dut mina.',
    'Gogora ekarri lehen esandakoa. '+sideName+' belarria da.','Eskerrik asko, Oihan.','entzumen',tag);
  say('kids',10,9,'Amaiak haurrari bere iritzia eskatu dio.','Belarria begiratu aurretik,|tresna ikusi|nahi duzu?',
   'Bai, mesedez. Erakutsiko didazu?','Bihar joango naiz eskolara.','Nik ez dut txartelik galdu.',
   'Oihanek tresna nolakoa den ikusi nahi du.','Hemen duzu. Ikusten duzu argitxoa?','aztertu',tag);
  break
 }
 case 'kartilla':read();details();question();break;
 case 'egutegi':details();if(toss())read();question();
  say('vaccine',2,7,'Egiaztatu Eiderrek bi dokumentuak bereizten dituela.','Non bilatuko duzu|hitzorduaren ordu|zehatza?',
    'Hitzordu-orrian.','Txertaketa-egutegian.','Lote-zenbakiaren ondoan.',
    'Hitzordua eta txertaketa-egutegia bereizi.','Hori da, Eider.','egutegi',tag);break;
 case 'beldurra':{
  afraid();
  const option=(q,resp,word)=>exchange('vaccine',9,2,'Oihanek zer nahi duen azaldu du.',q,resp,'Ez dago horretaz hitz egiteko astirik.','Ez dakit zein egun den.',
    'Errespetatu haurrak aukeratu duena.','Ados, horrela hobeto.',''+word,tag);
  story.at(-1).fork=['Zerk lagunduko lioke Oihani?',[
   ['Ama ondoan edukitzeak','Ama ondoan',[option('Ama|nirekin gera daiteke,|mesedez?','Bai, eta nik egingo duguna azalduko dizut.','guraso')]],
   ['Hartza besarkatzeak','Hartza besoetan',[option('Hartza|besoetan eduki|dezaket?','Bai, hartza zurekin egongo da.','lasaitu')]]
  ]];
  say('vaccine',2,9,'Leirek ulertzeko moduan azalduko dio Oihani.','Zertarako etorri zaren|gogoratzen duzu,|Oihan?',
   'Txertoa hartzera. Zer egingo duzu lehenengo?','Hitzordua bertan behera uztera.','Liburu bat erostera.',
   'Oihan txertaketa-gelan dago.','Pauso bakoitza azalduko dizut, hasi aurretik.','txerto',tag);
  question();break
 }
 case 'bihur':
  say('trauma',11,0,'Ane eskaileretan erori zen atzo.','Nola erori zinen?|Non hartu zenuen|min?',
   'Eskailerak jaistean orkatila bihurritu nuen.','Ez dakit non dagoen igogailua.','Gaur etorri naiz lehendabizikoz.',
   'Azaldu zer gertatu zen eta zein gorputz-ataletan.','Orkatilan, ados. Zer nabaritzen duzu gaur?','orkatila');
  say('trauma',0,11,'Anek aldaketa bat nabaritu du orkatilan.','Gaur goizean|gehiago puztu|zait.',
   'Ados. Non nabaritzen duzu hantura?','Etorri al da zure laguntzailea?','Librea dago aulki hau?',
   'Galdetu zein tokitan dagoen puztuta.','Hemen, kanpoaldean.','puztu');
  films();if(toss())explainFilm();
  say('trauma',0,11,'Ane irudiei buruzko azalpenaren zain dago.','Erradiografia ikustean,|azalduko didazu|zer ageri den?',
   'Bai. Irudia elkarrekin ikusiko dugu.','Atzo ez zegoen hitzordurik.','Makuluak korridorean daude.',
   'Hitz egin irudiari buruz, emaitzarik aurreratu gabe.','Eskerrik asko, Mikel.','irudi');break;
 case 'sorbalda':
  say('trauma',0,11,'Ane alde bat zehazten ari da.',simple(side)+'|'+part+'k|min egiten dit.',
   'Erakutsiko didazu non zehazki?','Nora joan zara oporretan?','Zenbat denbora eman duzu itxarongelan?',
   'Galdetu zehazki non duen mina.','Hementxe. Hauxe da tokia.','min egin');
  sideCheck('trauma',11);sideCheck('xray',14);if(toss())explainFilm();break;
 case 'makulu':
  say('passage',0,3,'Ane makuluen bila dabil.','Barkatu,|ikusi dituzu|nire makuluak?',
   'Bai, aulkiaren ondoan daude. Hurbilduko dizkizut?','Bihar duzu hitzordua.','Ez duzu telefonoa galdu.',
   'Hurbildu nahi dizkiozun galdetu.','Bai, mesedez.','makulu');
  say('trauma',3,0,'Jonek laguntza eskaini dio Aneri.','Laguntza behar duzu|kontsultan|sartzeko?',
   'Neu sar naiteke. Eutsiko diozu ateari?','Gaur goizean iritsi da medikua.','Bihar egingo dute proba.',
   'Anek autonomiaz ibili nahi du.','Bai, irekita edukiko dut atea.','ibili');
  say('trauma',11,0,'Mikel traumatologoak Aneri entzun nahi dio.','Zer moduz zabiltza|makuluekin|azkenaldian?',
   'Etxean ondo, baina eskaileretan zalantzak ditut.','Bihar etorriko da zeladorea.','Nik ez dut errezetarik ekarri.',
   'Azaldu zerk ematen dizun kezka.','Zalantza horiek argituko ditugu.','traumatologo');break;
 case 'plaka':
  say('passage',3,0,'Orriko proba erradiografia da.','Zer jartzen du|zure hitzordu-orrian,|Ane?',
   'Erradiologia. Erradiografia bat egin behar didate.','Pediatria. Umearekin nator.','Elektrokardiograma bat.',
   'Irudi-proba bat da.','Zatoz, lagunduko dizut.','erradiologia',
   {document:'Aneren bi hitzorduak',paper:[task('Orria aukeratu','Gaurko hitzordua erradiografia egiteko da. Zein orri erakutsiko du Anek?','Erradiologia · Gaur','Kardiologia · Bihar','Pediatria · Atzo','Begiratu egunari eta zerbitzuari.')]});
  films();explainFilm();break;
 case 'irudia':
  explainFilm();films();
  say('xray',0,14,'Anek ez du azken esaldia entzun.','Esango didazu|berriz zein den|aldagela?',
   'Bai, nik erakutsiko dizut bidea.','Orain ez dut txostenik.','Aldatu egin da eguraldia.',
   'Anek arropa aldatzeko gela aurkitu nahi du.','Mila esker laguntzeagatik.','aldagela');
  sideCheck('xray',14);break;
 case 'nekea':case 'taupa':{
  const tired=id==='nekea';
  const when=pick(['eskailerak igotzean','etxera oinez itzultzean','paseoan ibiltzean']);
  say('heart',12,0,tired?'Anek nekea aipatu nahi du.':'Anek taupadak ohi baino gehiago nabaritzen ditu.','Irati naiz,|kardiologoa.|Zerk kezkatzen zaitu?',
   tired?'Azkenaldian lehen baino gehiago nekatzen naiz.':'Batzuetan bihotz-taupadak ohi baino gehiago nabaritzen ditut.','Zein solairutan dago traumatologia?','Nire hitzordua ezeztatu nahi nuke.',
   'Zure kezka zeure hitzekin azaldu.','Ados. Noiz gertatzen zaizu? ',tired?'neke':'bihotz');
  say('heart',0,12,'Azaldu noiz gertatzen den.',simple(when)+'|nabaritzen dut|gehienbat.',
   'Eta atseden hartzean, zer nabaritzen duzu?','Noren izenean dago gutuna?','Zein da zure posta-kodea?',
   'Alderatu jarduera eta atsedena.','Atseden hartzean gutxiago nabaritzen dut.','atseden');
  say('heart',12,0,'Irati entzundakoa egiaztatzen ari da.','Beraz, '+when+'|nabaritzen duzu,|ezta?',
   'Bai, hori da. Atsedenean gutxiago.','Ez, beti lo nagoenean bakarrik.','Ez, gaur lehenengo aldiz.',
   'Gogoratu Anek esan duena.','Ados, ondo ulertu dut esan didazuna.','kardiologo');
  if(toss())ecg();
  break
 }
 case 'ekoa':
  heartTests();
  say('heart',12,0,'Orriko EKG laburdura argitu nahi du Anek.','Gaur elektrokardiograma|daukazu,|Ane.',
   'Beraz, gaur jarduera elektrikoa erregistratuko duzue, ezta?','Orduan, bi probak berdinak dira.','Beraz, nire semearen txertoa da.',
   'Kasu honetan EKG da orrian ageri dena.','Hori da, gaur EKG egingo dugu.','kardiologia');
  ecg();if(toss())curtain();break;
 case 'intimitate':
  ecg();curtain();
  say('ecg',0,2,'Anek azalpen labur bat eskatu nahi du.','Esango didazu|zer egingo duzun|ukitu aurretik?',
   'Jakina. Pausoz pauso azalduko dizut zer egingo dudan. Hasi aurretik, baimena eskatuko dizut.','Nork eman dizu hitzordua?','Non dago zure jaka?',
   'Erantzun errespetuz eta egiaztatu eroso dagoela.','Eskerrik asko lehenengo galdetzeagatik.','azaldu');break;
 case 'baimena':
  say('consult',0,13,'Anek dokumentua ulertu nahi du.','Zer esan nahi du|baimen informatua|esamoldeak?',
   'Zer egin nahi dizuten eta zer aukera eta arrisku dauden ulertu ondoren, zuk zeuk askatasunez baimena ematea.','Hitzordu baten eguna aukeratzea.','Ospitalean igarotako egun kopurua.',
   'Garrantzitsua da ulertzea eta norberak erabakitzea.','Hortaz, nire zalantzak argitu nahi ditut.','baimen informatu');
  askAgain();
  say('surgery',13,0,'Anek badu oraindik galdetu beharreko zerbait.','Zein azalpen|errepikatzea|nahi duzu?',
   'Anestesiari buruzkoa. Norekin hitz egin dezaket?','Non utzi ditut nire oinetakoak?','Joan al da autobusa?',
   'Anestesiari buruzko zalantza du.','Anestesia-taldearekin argituko dugu, jarraitu aurretik.','anestesia');break;
 case 'prest':
  say('hall',3,0,'Ane urduri dago ebakuntza aurretik.','Kaixo, Jon naiz.|Zurekin joango naiz|kirurgia-gunera.',
   'Eskerrik asko. Nor egongo da han nirekin?','Deitu al diozu nire pediatrari?','Nahiago dut txertoa bihar hartu.',
   'Anek jakin nahi du nork egingo dion harrera.','Leire erizainak hartuko zaitu.','kirurgia');
  say('surgery',2,0,'Leirek bere burua aurkeztu du.','Leire naiz,|ebakuntza-gelako|erizaina.',
   'Kaixo, Leire. Zirujauarekin hitz egin nahi nuke.','Non dago txertaketa-kartilla?','Zein da hurrengo autobusaren ordua?',
   'Anek Beñat zirujauarekin hitz egin nahi du.','Bai, Beñati esango diot.','ebakuntza-gela');
  askAgain();break;
 case 'esna':
  awake();blanket();
  say('recovery',0,2,'Anek ez du dena ondo entzun.','Esango didazu berriro|zein gelatan|nagoen?',
    'Suspertzeko gelan zaude. Leire naiz, zure erizaina.','Etxeko helbidea aldatu nahi duzu?','Hona hemen zure hitzordu-kodea.',
    'Errepikatu lekua eta nor zaren.','Eskerrik asko, Leire.','erizaintza');break;
 case 'irteera':
  awake();
  say('recovery',2,0,'Anek Eiderri bakarrik eman nahi dio abisua.','Zure berri|norbaiti ematea nahi duzu?|Nori?',
    'Eiderri bakarrik, mesedez.','Itxarongelan dauden guztiei.','Ez dakit zer ordu den.',
    'Egiaztatu nori baimentzen dion Anek.','Ados. Eiderri soilik.','baimena eman');
  say('ward',0,7,'Geroago, gelan, Anek laguntza eskatu dio Eiderri.','Nirekin geratuko zara|azalpenak entzuten|ditudan bitartean?',
    'Bai, nahi baduzu, oharrak hartuko ditut.','Ez dut eskailerarik ikusi.','Beste hitzordu bat eskatu nahi duzu?',
    'Eskaini laguntza Aneren erabakia errespetatuz.','Oso ondo. Biok batera entzungo dugu.','lagun');
  if(toss())blanketInRoom();
  break;
 }
 function blanketInRoom(){
  say('ward',0,7,'Aneren manta aulkian dago.','Hurbilduko didazu|aulki gaineko|manta?',
    'Hementxe duzu, Ane.','Orain korridorean nago.','Bihar da hitzordua.',
    'Eman eskatu dizuna.','Eskerrik asko, Eider.','manta')
 }
}

// [x, y, z, word] shares the Blender scene coordinates. The pin can be opened
// at any time on the way to the conversation and never advances a turn.
export const objects={
 kids:[[-1.44,.64,-1.03,'baskula'],[-2.28,1.96,-3.22,'neurtu']],
 vaccine:[[8.74,1.68,-3.1,'txerto'],[7.12,1.04,-1.69,'aulki']],
 trauma:[[-8.75,1.74,-3.25,'makulu'],[-4.86,1.61,-4.01,'erradiografia'],[-1.65,1.26,-1.45,'etzan']],
 xray:[[7.17,2.1,-.58,'erradiografia'],[4.89,1.57,-3.99,'plaka']],
 heart:[[-5.06,1.62,-3.86,'bihotz'],[-1.61,1.48,-1.48,'elektrokardiograma']],
 ecg:[[1.52,1.58,-1.35,'elektrokardiograma'],[7.07,1.27,-1.43,'etzan']],
 surgery:[[-7.16,2.94,-1.22,'ebakuntza-gela'],[-7.38,1.19,-1.14,'ohatila']],
 recovery:[[6.96,1.36,-1.39,'ohe'],[1.69,1.46,-1.23,'pultsu']]
};

Object.assign(areas,dept);
Object.assign(collections,topics);
practice.unshift(...jobsList);
Object.assign(moreRooms,locations);
Object.assign(objects,props);
