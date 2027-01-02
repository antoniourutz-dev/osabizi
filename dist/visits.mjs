import {practice,firstActor,specialtyCase,moreRooms} from './areas.mjs';
import {units,hospitals,centres,compatible} from './centres.mjs';
// id, title, compatible centres, possible starting characters, summary
export const catalogue=[
 ['eus','Euskaraz, mesedez',['ap'],[0,4],'Hizkuntza-lehentasuna eta kontsulta'],
 ['zita','Web bidezko hitzordua',['ap'],[0,4],'Arrazoia, eguna, ordua eta berrespena'],
 ['berri','Eguna aldatu',['ap'],[0,4],'Zita ezeztatu eta beste bat hartu'],
 ['helbidea','Bi orri, bi zentro',['ap'],[0,4],'Gaurko orria, zentroa eta helbidea identifikatu'],
 ['telefonoz','Telefonoz eskatu nahi dut',['ap'],[0,4],'Zenbakiak ulertu eta kontsulta mota bereizi'],
 ['galdu','Txartela galdu dut',['ap'],[0,4],'OTIa galdu duen heldu baten eskaera'],
 ['lapur','Txartela lapurtu didate',['ap'],[0,4],'Eskabidea eta salaketaren kopia'],
 ['orria','Erreklamazio bat',['ap'],[0,4],'Orria eskatu eta zentroan aurkeztu'],
 ['konts','Kontsultako zalantzak',['ap','out'],[0,1],'Azalpena argitu eta ulertutakoa egiaztatu'],
 ['eriz','Nirekin etorriko zara?',['ap','out'],[0,2],'Intimitatea eta laguntzailearen lekua'],
 ['peaz','Pazientearen arreta',['tx','sa','out'],[0,4],'Kexa, iradokizuna edo esker ona PEAZen'],
 ['kanpo','Zein zenbakitara deitu?',['out'],[0,4],'Kanpo-kontsultetako hitzordua'],
 ['larr','Larrialdietako bisita',['tx'],[0,2],'Triajetik boxera, elkarrizketaz elkarrizketa'],
 ['gela','Gelako bisita',['tx','sa'],[0,1,2],'Logelako egonaldia eta zaintza'],
 ['lagun','Bidean lagun',['tx','sa','out'],[0,3],'Zeladorearekin, itxarongelatik kontsultara'],
 ['igog','Igogailua geldirik',['tx','sa','out'],[3,5],'Abisua, beste bidea eta konponketa'],
 ['argi','Argia keinuka',['tx','sa'],[2,5],'Matxuraren berri eman eta egiaztatu'],
 ['atea','Atea trabatuta',['tx','sa'],[3,5],'Mantentze-taldea eta lekualdaketa'],
 ['dei','Gelara deitu nahi dut',['tx','sa'],[0,2],'Senidea, egoitza eta ohe-zenbakia'],
 ['alta','Etxera itzultzean',['tx','sa'],[0,1],'Alta-txostena eta azken zalantzak']
].map(([id,name,kinds,start,description])=>({id,name,kinds,start,description}));
import {adventures,buildAdventure,moments,buildScene} from './abenturak.mjs';
import {cases as hospitalCases,hospitalVisit} from './ospitalean.mjs';
catalogue.push(...practice,...adventures,...hospitalCases);
import {extensionRooms} from './wings.mjs';
export const rooms={...extensionRooms,...moreRooms,
 desk:['ospitalea','Harrera',[-4.83,-.18],[-5.753,-2.62],[-2.56,3.54]],
 wait:['ospitalea','Itxarongela',[-4.615,2.811],[-2.81,2.34],[-2.33,4.27]],
 lift:['ospitalea','Igogailua',[-1.035,-1.941],[.98,-2.206],[-1.28,2.56]],
 passage:['ospitalea','Korridorea',[-.156,1.43],[1.812,1.15],[-2.7,3.307]],
 chair:['ospitalea','Gurpil-aulkia',[3.836,2.662],[5.794,2.365],[.278,3.806]],
 consult:['kontsultak','Medikuaren kontsulta',[-5.055,-.611],[-3.244,-.882],[-4.825,3.282]],
 nurse:['kontsultak','Erizaintzako kontsulta',[3.302,-.663],[5.235,-.905],[4.32,3.446]],
 forms:['arreta','Hitzorduak',[-5.088,-.581],[-3.264,-.937],[-4.29,3.357]],
 rights:['arreta','Pazientearen arreta · PEAZ',[3.273,-.656],[5.223,-.927],[4.29,3.263]],
 workshop:['solairua','Mantentze-lantegia',[-5.097,-.602],[-3.237,-.862],[-4.375,3.14]],
 ward:['solairua','Ospitaleko gela',[3.306,-.607],[5.243,-.926],[4.488,3.778]],
 hall:['solairua','Solairuko korridorea',[2.512,3.183],[4.553,2.976],[-2.215,3.076]],
 triage:['larrialdiak','Triajea',[-5.101,-.514],[-3.22,-.941],[-4.818,3.66]],
 box:['larrialdiak','Larrialdietako boxa',[3.248,-.578],[5.227,-.931],[4.721,3.246]],
 ewait:['larrialdiak','Larrialdietako itxarongela',[-4.52,3.461],[-2.539,3.061],[-6.492,3.71]]
};
export const localRooms={desk:'localDesk',wait:'localWait',passage:'localPassage',forms:'localForms'};
for(const [common,local] of Object.entries(localRooms))rooms[local]=['auzoa',...rooms[common].slice(1)];
rooms.localForms=['auzoa','Hitzorduak',[3.686,-.223],[5.387,-.598],[4.331,3.718]];
Object.assign(localRooms,{consult:'family',nurse:'localNurse'});
const any=a=>a[Math.floor(Math.random()*a.length)];
export function draw(start,memory={},forced,site,campus){
 const allowed=k=>!campus||(campus==='ap')===(k==='ap');
 let opts=catalogue.filter(v=>v.start.includes(start));
 if(!forced){
  opts=opts.filter(v=>v.kinds.some(allowed));
  // The six main roles lead to related characters. Other jobs are available
  // from the room cards, or by changing roles during a visit.
  if(campus&&start>=3)opts=opts.filter(v=>firstActor(v,start)===start);
  // Use a bag per initial role so popular scenarios never crowd out the others.
  const prior=(memory[start]||[]).filter(id=>opts.some(v=>v.id===id));
  if(!prior.length){
   const first=(campus==='ap'?['sample','fast','sample','access','midwife','ticket']:
      campus?['arrival','bihur','relay','ride','peaz','igog']:['eus','bihur','larr','lagun','peaz','igog'])[start];
   opts=opts.filter(v=>v.id===first)
  }
  opts.sort((a,b)=>prior.indexOf(a.id)-prior.indexOf(b.id));
  const top=prior.indexOf(opts[0].id);
  opts=opts.filter(v=>prior.indexOf(v.id)===top);
 }
 const choice=forced?catalogue.find(c=>c.id===forced):any(opts);
 let options=centres.filter(c=>compatible(choice,c)&&(forced||allowed(c.kind)));
 const unit=options.find(c=>c.key===site)||(!forced&&!memory[start]?.length&&choice.id==='eus'?units[8]:any(options));
 const player=choice.start.includes(start)?start:choice.start[0];
 return makeVisit(choice.id,unit,player)
}
// In every exchange the same two lines can be played from opposite perspectives.
// Speaker asks by composing a sentence. Partner picks a response in context.
export function exchange(room,asker,responder,intent,question,correct,second,third,hint,answer,word,extra={}){
 const q=question.replaceAll('|',' ');
 return {room,people:[asker,responder],q,a:correct,word,
  sides:{
   [asker]:{to:responder,goal:intent,line:intent,replies:question,hint:'Hasi honela: «'+question.split('|')[0]+'…». '+hint,answer:correct,word,compose:true},
   [responder]:{to:asker,goal:intent,line:q,replies:[correct,second,third],hint,answer,word}
  },...extra}
}
const task=(title,body,ok,a,b,hint)=>({title,body,answers:[ok,a,b],hint});
function webSteps(change,slot){
 const results=[
 task('Identifikazioa','Ane bere hitzordua kudeatzen ari da. Zer eskatzen du webguneak?','OTI zenbakia, lehen abizena eta jaiotze-data','NANa eta posta-kodea','Izen-abizenak eta telefonoa','Begiratu osasun-txartelari. Zein zenbaki, abizen eta data behar dituzu? Ez erabili benetako daturik.')
 ];
 if(change) results.push(
 task('Oraingo hitzordua','Bihar duzu zita. Ezingo zara joan. Zein aukera behar duzu?','Nire hitzordua kontsultatu edo ezeztatu','Beste zita bat eskatu zuzenean','Txartela berritu','Begiratu lehenengo zein hitzordu duzun.'),
 task('Hitzordu-kodea','Web bidez eskatu zenuen zita. Zein datu erabiliko duzu orain?','Gordetako hitzordu-kodea','Kontsultaren ateko zenbakia','Osasun-zentroko telefonoa','Hitzordua berrestean eman zizuten kodea.'),
 task('Egiaztatu eguna','Pantailan biharko zita ageri da. Hori da bertan behera utzi nahi duzuna.','Ezeztatu hitzordua eta eskatu beste bat','Idatzi beste data bat lehengoaren gainean','Utzi bi hitzorduak indarrean','Web bidez ezin da data zuzenean aldatu.')
 );
 results.push(
 task('Arrazoia','Beste zita bat eskatu duzu. Osasunari buruzko zalantza bat argitu nahi duzu profesionalarekin.','Osasun-arrazoia → Zalantzak argitu','Izapideak → Datuak aldatu','Osasun-arrazoia → Zauria zaindu','Zer argitu nahi duzu? Zehaztu osasunari buruzko galdera dela.'),
 task('Eguna eta modalitatea','Anek ostiralean bakarrik har dezake deia. Jokoan telefono bidezko hitzordua eskaini diote.','Ostirala · Telefonoz','Asteazkena · Telefonoz','Ostirala · Aurrez aurre','Aukeratu eguna eta erreparatu eskainitako modalitateari.'),
 task('Ordua','Anek '+(slot==='09:30'?'goizeko hamarretan hasten du lana. Aurretik':'goizeko hamaiketan amaitzen du lana. Gero')+' hitz egin nahi du.','Ostirala · '+slot,'Ostirala · '+(slot==='09:30'?'11:30':'09:30'),'Beste egun bat bilatu','Begiratu noiz duen tartea Anek.'),
 task('Berrespena','Zita baieztatu da jokoan. Ostirala, '+slot+', telefonoz. Zer gordeko duzu?','Hitzorduaren kodea','Zentroaren posta-kodea','Igogailuko zenbakia','Gero hitzordua kontsultatzeko edo ezeztatzeko balioko dizu.')
 );
 return results
}
export function shortEncounters(clinic){
 return moments.map(x=>{
  const e=buildScene(x,exchange);
  if(clinic)e.room=localRooms[e.room]||e.room;
  return e
 })
}
export function makeVisit(id,c,start,random=Math.random,edition){
 const spec=catalogue.find(v=>v.id===id);
 if(!compatible(spec,c)||!spec.start.includes(start))throw Error('Zentroa edo rola ez dator bat.');
 const pick=a=>a[Math.floor(random()*a.length)];
 const toss=()=>random()<.5;
 const story=[],refs=new Set(),guide=new Set();
 const note=(r,...keys)=>{if(r)guide.add(r);keys.forEach(k=>refs.add(k))};
 const say=(...a)=>story.push(exchange(...a));
 const ap=c.kind==='ap',slot=toss()?'09:30':'11:30';
 const pref=()=>say('desk',0,4,'Anek euskaraz egin nahi du.','Euskara nahiago dudala|jasoko duzue nire fitxan,|mesedez?',
 'Bai. Hemen, kontsultan edo Osasun Karpetan adieraz dezakezu.','Medikua aldatu behar duzu lehenik.','Ospitalera joan behar duzu horretarako.',
 'Hizkuntza-lehentasuna erregistratzeko hainbat bide daude.','Eskerrik asko. Hemen egin nahi dut.','eskatu');
 const wait=()=>say('wait',2,0,'Zarata dago eta Anek ez du ondo entzun.','Ane,|zure txanda da.|Etorri nirekin, mesedez.',
 'Barkatu, esango didazu berriro, polikiago?','Hitzordua beste egun baterako nahi dut.','Bihar ere etorri behar dut?',
 'Eskatu berriz esateko.','Bai, noski. Orain sartuko gara biok.','errepikatu');
 const worry=(room='nurse',who=2)=>say(room,0,who,'Ane kezkatuta dago.','Urduri nago.|Ez dakit|zer egingo dugun.',
 'Lasai. Zer argitu nahi duzu hasi aurretik?','Aldatuko dugu hitzorduaren eguna?','Zein kale hartu duzu etortzeko?',
 'Utzi kezka azaltzen.','Lehenengo, zer egingo dugun jakin nahi nuke.','urduri');
 const ask=(room='consult')=>say(room,1,0,'Ane eskumuturraz ari da.','Zer gertatu zaizu?|Kontatuko didazu|zure hitzekin?',
 'Atzo erori nintzen. Ezkerreko eskumuturrean dut mina.','Berokia etxean utzi dut.','Ez dakit non dagoen igogailua.',
 'Azaldu noiz eta non hartu zenuen min.','Ezkerreko eskumuturrean, ezta?','eskumutur');
 const permission=(room='consult')=>say(room,1,0,'Azterketaren aurretik, eskatu baimena.','Begiratu|diezazuket|eskumuturra?',
 'Bai. Azalduko didazu lehenengo zer egingo duzun?','Noiz iritsi da nire laguna?','Non dago harrerako mahaia?',
 'Erantzun baimenari eta eskatu azalpena.','Bai, pausoz pauso azalduko dizut.','baimen');
 const explain=(room='consult')=>say(room,0,1,'Txosteneko hitz bat ez dago argi.','Ez dut|hitz hau|ondo ulertu.',
 'Seinalatuko didazu hitza? Elkarrekin irakurriko dugu.','Non utzi duzu osasun-txartela?','Datorren hilean deituko dizute agian.',
 'Galdetu zein hitz den eta eskaini laguntza.','Hau da, bigarren lerrokoa.','txosten');
 const recap=(room='consult',staff=1)=>say(room,staff,0,'Egiaztatu zer ulertu duen Anek.','Zer ulertu duzu?|Zure hitzekin|esango didazu?',
 'Bai. Nire hitzekin kontatuko dizut. Zerbait gaizki ulertu badut, esan.','Aulkia libre al dago?','Hitzordurik ez dut eskatu.',
 'Azaldu entzundakoa zure hitzekin.','Ados. Galdetu lasai.','ulertu');
 const second=(room='nurse')=>say(room,0,2,'Anek azalpena zatika entzun nahi du.','Azalduko didazu|pausoz pauso,|mesedez?',
 'Bai. Nondik hastea nahi duzu?','Zeinen izenean dago hitzordua?','Nahi duzu aulkia beste aldera mugitzea?',
 'Eman azalpena poliki entzun ahal izateko aukera.','Hasieratik, mesedez.','azaldu');
 const privateTalk=(room,who)=>say(room,who,0,'Anek aukeratu dezake laguntzailea barruan geratuko den.','Nahi duzu|zure laguna|hemen geratzea?',
 'Une batez bakarka hitz egin nahi dut zurekin.','Ez dakit zein egun den.','Bihar lagunduko didazu igogailura?',
 'Anek intimitatea nahi du orain.','Jakina. Bakarka hitz egingo dugu.','laguntzaile',{privacy:true});
 const under=(room='ward',who=2)=>say(room,0,who,'Anek erosoago egon nahi du.','Beste burko bat|ekarriko didazu,|mesedez?',
 'Bai, hemen duzu beste burkoa. Erosoago zaude orain?','Bihar al duzu hitzordua?','Argia itzaliko dut?',
 'Burua bermatzeko zerbait eskatu du.','Bai, askoz hobeto. Eskerrik asko!','burko');
 const refer=()=>say('passage',0,3,'Ane lehen aldiz etorri da.','Barkatu,|lagunduko didazu|kontsultara joaten?',
 'Bai, noski. Nahi baduzu, elkarrekin joango gara.','Ondo dago. Ni etxera noa.','Nork eskatu dizu txostena?',
 'Erakutsi bidea eta eskaini laguntza.','Eskerrik asko, Jon. Elkarrekin joango gara.','lagundu');
 const handoff=(room='nurse')=>say(room,2,1,'Leirek Aneren nahia azaldu dio Ikerri.','Anek azalpenak|poliki entzun|nahi ditu.',
 'Ados, pausoz pauso azalduko diot.','Zein ordutan dugu bilera?','Joan al da dagoeneko?',
 'Errespetatu Anek eskatutako erritmoa.','Eskerrik asko. Hori lagungarria izango da.','lasai');
 const address=()=>say('desk',0,4,'Anek bere osasun-zentroa egiaztatu nahi du.','Hau al da|nire hitzordu-orrian|ageri den zentroa?',
 c.name+' da hau. Helbidea egiaztatuko dugu.','Bihar arratsaldean etorri behar duzu.','Zure azterketa amaitu da.',
 'Egiaztatu zentroa eta helbidea.','Bai, '+c.address+' ageri da. Leku egokian nago.','hitzordu-orri');
 const first=firstActor(spec,start);
 const visit={...spec,centre:c,story,start,first,refs,guide,log:[],changes:0,prefer:first,decisions:[]};
 if(ap)note(null,'araba');else note(null,c.kind==='out'?'out':'araba');
 const variant=pick([0,1,2]);
 if(spec.adventure)buildAdventure(spec,visit,exchange,edition===undefined?toss():edition===1);
 else if(spec.hospital){hospitalVisit(visit,exchange);refs.add('portfolio')}
 else if(spec.area)specialtyCase({id,story,visit,say,exchange,note,task,toss,pick});
 else switch(id){
 case 'eus':{
  note('eus','eus');pref();
  const askPro=exchange('desk',0,4,'Anek euskaraz dakien medikua nahi du.','Mediku euskalduna|aukeratzeko modurik|ba al dut?',
  'Ikus dezagun zer aukera dauden zure zentroan.','Edozein mediku aukera dezakezu beti.','Ezin da horri buruz harreran galdetu.',
  'Harreran galdetu daiteke aldaketa egiteko aukerez.','Eskerrik asko aukerak begiratzeagatik.','mediku');
  story.at(-1).fork=['Zer eskatu nahi du Anek?',[
   ['Mediku euskalduna aukeratu nahi dut.','Profesionala aukeratzeko informazioa',[askPro]],
   ['Gaurko kontsultan euskaraz egin nahi dut.','Euskarazko kontsulta',[]]
  ]];
  if(toss())wait();
  say('consult',1,0,'Ane medikuarekin euskaraz arituko da.','Egun on, Ane.|Euskaraz|egingo dugu?',
   'Bai, eskerrik asko. Poliki hitz egingo dugu?','Hitzordua bertan behera utzi nahi dut.','Ez dut inorekin hitz egin nahi.',
   'Harreran adierazi duen hizkuntza gogoratu.','Jakina, euskaraz eta lasai.','kontsulta');
  toss()?ask():explain();
  say('consult',1,0,'Ikusi zer gogoratzen duen Anek hizkuntza aukeratzeari buruz.','Hurrengoan ere|euskaraz egin nahi baduzu,|zer esango duzu?',
   'Euskaraz egin nahi nuke. Jasoko duzue nire lehentasuna?','Beste txartel bat eskatu nahi dut.','Noiz iritsiko da hurrengo autobusa?',
   'Hizkuntza aukeratu eta eskatu erregistratzeko.','Hori da, Ane. Hemen ere adieraz dezakezu.','ulertu');break
 }
 case 'zita':case 'berri':{
  const changing=id==='berri';note('web','web');if(changing)note('change','web');
  if(toss())address();
  say('forms',0,4,changing?'Ane ezin da bihar etorri.':'Anek webgunea erabili nahi du.',changing?'Webeko hitzordua|beste egun baterako|nahi nuke.':'Lagunduko didazu|web bidez|hitzordua eskatzen?',
   changing?'Lehendik duzuna ezeztatu eta beste bat eskatu behar duzu.':'Bai. Zuk zeuk sartuko dituzu datuak zure mugikorrean.',
   changing?'Aldatu zuzenean lehengo data.':'Ospitaleko PEAZera joan behar duzu lehenik.','Ez dago web bidez kudeatzerik.',
   'Lehen mailako arretako hitzordua da. Jokoan, ez erabili benetako daturik.','Nire mugikorrean egingo dut, pausoz pauso.',changing?'hitzordua aldatu':'hitzordu',
   {paper:webSteps(changing,slot),document:'Web-zita · Lehen mailako arreta'});
  say('forms',4,0,'Egiaztatu ostiraleko hitzordu berria.','Zer egunetan,|zer ordutan eta nola|egingo da kontsulta?',
   slot==='09:30'?'Ostiralean, bederatzi eta erdietan, telefonoz. Kodea gordeta daukat.':'Ostiralean, hamaika eta erdietan, telefonoz. Kodea gordeta daukat.','Ostiralean joango naiz ospitalera.','Bihar etorriko naiz, lehengo orduan.',
   'Gogoratu pantailako eguna, modalitatea eta ordua.','Ondo. Badakizu noiz espero dezakezun deia.','ordu');
  if(variant===1)say('forms',0,4,'Kodea galduta ere, badago beste bide bat.','Eta kodea|galtzen badut,|zer egin dezaket?',
   'Lehen mailako arretako hitzordua Osasun Karpetan ere ezezta dezakezu.','Ezin izango duzu inoiz ezeztatu.','Webean asmatutako kode bat erabili.',
   'Osasun Karpetan koderik gabe kudea daitezke lehen mailako zitak.','Ados. Gogoan hartuko dut.','galdetu');
  break
 }
 case 'helbidea':{
  note('centreInfo');
  const alternatives=units.filter(u=>u.key!==c.key);
  const similar=alternatives.find(u=>u.name.startsWith('Aranbizkarra')&&c.name.startsWith('Aranbizkarra'))||pick(alternatives);
  const third=pick(alternatives.filter(u=>u!==similar));
  const card=c.name+' · '+c.address;
  const twins=c.name.startsWith('Aranbizkarra');
  say('forms',0,4,'Anek bi hitzordu-orri ekarri ditu.','Bi orri ditut.|Begiratuko dugu|gaurkoa zein den?',
   'Bai. Ikus ditzagun data eta zentroaren izena.','Goazen zuzenean kontsultara.','Biek egun bera izango dute.',
   'Begiratu egunari eta tokiari.','Ados. Gaurkoa nahi dut.','hitzordu-orri',
   {document:'Hitzordu-orriak',paper:[
    task('Gaurko hitzordua','Bilatu gaurko orria. Bi egunetarako hitzorduak dituzu.','Gaur · '+c.name,'Bihar · '+similar.name,'Ez dago gaurko orririk','Begiratu egunari. Ez da nahikoa zentroaren izena irakurtzea.'),
    task('Zein helbidetan?','Gaurko hitzordua · '+card+'. Zein helbide aukeratuko duzu?',c.address,similar.address,third.address,'Irakurri kalearen izena eta atariko zenbakia.')
   ]});
  say('forms',4,0,'Irakurri orrian ageri den zentroaren izena.',twins?'Bi orrietan Aranbizkarra ageri da.|Zein zentrotan duzu|gaur hitzordua?':'Zentroaren izena|irakurriko|didazu?',
    c.name+'.',similar.name+'.',third.name+'.','Bilatu gaurko data daraman orria.','Hauxe da, bai.','izen',{reminder:'Gaur · '+card});
  wait();break
 }
 case 'telefonoz':{
  note('phone','web','araba');
  say('desk',0,4,'Anek telefonoz eskatu nahi du hitzordua.','Ez dut Internetik.|Telefonoz eska dezaket|hitzordua?',
   'Bai. Zentroko fitxan ageri da hitzordua eskatzeko telefonoa.','Web bidez bakarrik har dezakezu.','Ospitaleko erreklamazio-orria bete behar duzu.',
   'Hitzordu bat hartzeko modu bat baino gehiago dago.','Esango didazu zein den zenbakia?','deitu',
   {document:'Hitzordua telefonoz',paper:[
    task('Zein zenbaki?','Zentroaren fitxa · '+c.short+' · Hitzordua telefonoz eskatzeko, 900 20 30 50. Zein aukeratuko du Anek?','900 20 30 50 · Hitzordua','945 007 500 · AUOko kanpo-kontsultak','945 007 517 · Kanpo-kontsultetako PEAZ','Bilatu lehen mailako arretako hitzordua eskatzeko telefonoa. Ez da deirik egingo.')
   ]});
  say('desk',4,0,'Maialenek zenbakia zatika esan dio.','Bederatziehun, hogei,|hogeita hamar, berrogeita hamar.|Idatzi duzu?',
   'Bai, 900 20 30 50. Eskerrik asko.','Bai, bederatziehun eta gero berrogei, ezta?','Bai, bihar goizeko hamarretan izango da.',
   'Alderatu entzundako lau zenbaki multzoak.','Oso ondo. Hori da zenbakia.','errepikatu');
  say('desk',0,4,'Anek aurrez aurreko kontsulta nahi du.','Telefonoz eskatzen badut,|kontsulta ere telefonoz|izango da?',
   'Ez nahitaez. Galdetu zein aukera dauden.','Bai, beti.','Ez, beti izango da aurrez aurre.',
   'Bereizi hitzordua eskatzeko bidea eta kontsulta mota.','Orduan, aurrez aurrekoa izan daitekeen galdetuko dut.','hitzordu');break
 }
 case 'galdu':case 'lapur':{
  const theft=id==='lapur';note(theft?'stolen':'lost','card');
  if(toss())address();
  say('desk',0,4,theft?'Aneri zorroa lapurtu diote.':'Anek ez du bere osasun-txartela aurkitzen.',theft?'Osasun-txartela|lapurtu|didate.':'Osasun-txartela|galdu|dut.',
   'Hau zure osasun-zentroa da. Bete dezagun eskabidea.','Ospitaleko triajean eskatuko dizute.','Ez da ezer bete behar.',
   'Eskaera norberaren osasun-zentroan egiten da.','Zein agiri ekarri behar ditut?','harrera',
   {document:'OTIa · '+(theft?'Lapurretagatik':'Galtzeagatik'),paper:[
    task('Eskabidea','Ane heldua da eta NANa dauka. Zer egin behar du bere osasun-zentroan?','OTIaren eskabidea bete','Ospitaleko zita ezeztatu','Alta-txostena eskatu','Identifikatu zein txartel eskatu duen.'),
    theft?task('Agiria','Anek lapurreta salatu du. Zer eraman behar du?','Salaketaren kopia','Kontsultako hitzordu-orria','Laneko ordutegia','Lapurreta salatu izanaren agiria da.'):
     task('Agiriak','Galera izan da. Zein agiri prestatu ditu Anek?','NANaren kopia eta Euskadiko udalerri bateko errolda-ziurtagiria','Lapurreta-salaketaren kopia','NANaren kopia bakarrik','OTIa galduz gero, errolda-ziurtagiria aurkeztu behar da beti.')
   ]});
  say('desk',4,0,'Egiaztatu eskabidearekin batera doazen agiriak.','Zer ekarri duzu|eskabidearekin|batera?',
    theft?'Lapurreta-salaketaren kopia.':'NANaren kopia eta errolda-ziurtagiria.','Hitzorduaren kodea bakarrik.','Probaren emaitzak.',
    theft?'Lapurreta salatu du Anek.':'Gogoratu Anek zer agiri ekarri dituen eskabidearekin batera.','Eskerrik asko, eskaera aztertuko dugu.','ekarri');
  if(variant!==0)say('desk',0,4,'Anek iraungitze-datari buruzko zalantza du.','Eta iraungitze-data|pasatzen denean,|berritu behar dut?',
   'Ez. Iraungita egoteagatik bakarrik ez duzu berritu behar.','Bai, hilero berritzen da.','Egun horretan ospitalera joan behar duzu.',
   'Iraungitze-data ez da berez berritzeko arrazoia.','A, ulertu dut. Eskerrik asko!','ulertu');
  break
 }
 case 'orria':case 'peaz':{
  const atCentre=id==='orria';
  note(atCentre?'primary':'hospital','peaz','araba');
  if(variant===0)note(null,'eus');
  const question=[
   'Zer gertatu zaizu|euskarazko arreta|eskatu duzunean?',
   'Zer aldatuko zenuke|kontsultara errazago|iristeko?',
   'Zer esan nahi diozu|hain ondo zaindu zaituen|taldeari?'
  ][variant];
  const clue=['Gogoratu zein hizkuntzatan eskatu duzun arreta.','Pentsatu nola erraztu daitekeen kontsultarako bidea.','Gogoratu nolako arreta jaso duzun.'][variant];
  const opening=['Euskaraz eskatu dut arreta, baina ez naute ulertu.','Seinale argiagoak jarriko nituzke kontsultara iristeko.','Oso ondo zaindu naute. Taldeari eskerrak eman nahi dizkiot.'][variant];
  const type=['Kexa bat','Iradokizun bat','Esker ona'][variant];
  const need=variant===0?'Kexa bat|aurkeztu nahi dut.|Non egin dezaket?':variant===1?'Iradokizun bat|egin nahi dut.|Nora jo dezaket?':'Taldea zoriondu|nahi nuke.|Nola egin dezaket?';
  say('desk',0,4,opening,need,atCentre?'Hementxe eska dezakezu orria. Nahi baduzu, emango dizut.':'Hemen eska dezakezu orria. PEAZek ere lagunduko dizu.',
   'Web bidezko hitzorduaren kodea behar duzu.','Medikuari soilik esan diezaiokezu.',
   'Orria zentroan bertan eska daiteke.','Orria nahi nuke, mesedez.','eskatu',
   {document:atCentre?'Osasun-zentroa · Erreklamazio-orria':'PEAZ · '+c.short,paper:[
     task('Zer adierazi nahi du Anek?',opening,type,...['Kexa bat','Iradokizun bat','Esker ona'].filter(x=>x!==type),'Erreparatu Aneren asmoari.'),
     atCentre?task('Orria aurkeztu','Anek idatzita dauka mezua. Non utz dezake?','Osasun-zentroan bertan','Kanpo-kontsultetako hitzorduen telefonoan','Larrialdietako box batean','Orria eskatu duzun zentroan bertan.'):
      task('Norekin hitz egin?','Aneren bisita hemen izan da. '+c.name+' · '+c.address.replace(/\.$/,'')+'. Zein da egoitza horretako PEAZ? ', c.short+' · '+c.peaz,...hospitals.filter(h=>h!==c).map(h=>h.short+' · '+h.peaz),'Begiratu egoitzaren izenari. PEAZ bakoitzak bere telefonoa du.')
   ]});
  const room=atCentre?'desk':'rights',officer=atCentre?4:8;
  say(room,officer,0,'Azaldu mezua zeure hitzekin.',question,
    opening,...['Euskaraz eskatu dut arreta, baina ez naute ulertu.','Seinale argiagoak jarriko nituzke kontsultara iristeko.','Oso ondo zaindu naute. Taldeari eskerrak eman nahi dizkiot.'].filter(a=>a!==opening),
    clue,'Ados. Jaso dugu zure mezua.','jakinarazi');
  say(room,0,officer,'Anek jakin nahi du zer gertatuko den orain.','Zer egingo duzue|nire mezuarekin|orain?',
   atCentre?'Hemen aztertuko dugu edo Arabako ESIko PEAZera bideratuko dugu.':'PEAZen jaso eta dagokion zerbitzuari helaraziko diogu.',
   'Medikuarekin zita hartu behar duzu nahitaez.','Berehala emango dizugu behin betiko erantzuna.',
   'Azaldu nork bideratuko duen, eperik agindu gabe.','Eskerrik asko entzuteagatik.','bideratu');break
 }
 case 'kanpo':{
  note('out','out','araba','web');
  if(start===0&&toss())refer();
  say('forms',0,4,'Anek ezin du espezialistaren kontsultara etorri.','Hitzordu hau|aldatu nahi nuke.|Nora deitu behar dut?',
   'Jarri harremanetan AUOko kanpo-kontsultekin.','Lehen mailako web-zitan ezeztatu.','Joan zuzenean triajera.',
   'Ez da osasun-zentroko web-zita bat.','Zein da telefonoa?','hitzordua aldatu',
   {document:'AUO · Kanpo-kontsultak',paper:[
    task('Zerbitzua aukeratu','Hitzorduari buruz galdetu nahi duzu. Begiratu zerbitzuari.','Kanpo-kontsultak · 945 007 500','Kanpo-kontsultetako PEAZ · 945 007 517','Santiagoko PEAZ · 945 007 660','Hitzorduen zerbitzua behar duzu. PEAZek kexak eta bestelako mezuak jasotzen ditu.')
   ]});
  say('forms',4,0,'Anek hitzordu-orria dauka eskuan.','Zein hitzorduri buruz|galdetu nahi duzu,|mesedez?',
   'Kanpo-kontsultetakoari buruz. Beste egun bat eskatu nahi nuke.','Nire familia-medikuaren izena aldatu nahi dut.','Iradokizun bat idatzi nahi dut.',
   'Adierazi zerbitzua eta eskaera.','Begira dezagun zer aukera dauden.','hitzordu-orri');
  break
 }
 case 'konts':{
  if(ap)note('eus','eus');
  const plan=variant===0;
  if(plan){ask();permission()}else{explain();worry('consult',1)}
  if(variant===2)privateTalk('consult',1);
  recap();
  if(ap){
   say('consult',0,1,'Anek euskara du nahiago.','Hemen bertan|adieraz dezaket|nahiago dudan hizkuntza?',
    'Bai, kontsultan ere erregistra daiteke.','Hori ospitalean soilik egin daiteke.','Ezin da aukeratu.',
    'Kontsulta hiru bideetako bat da.','Euskara, mesedez.','galdetu');
  }else if(toss())referBack();
  break
 }
 case 'eriz':case 'larr':{
  const ed=id==='larr';if(ed)note('emerg','emerg');
  const area=ed?'triage':'nurse';
  if(!ed&&toss())wait();
  if(ed){
   say('triage',2,0,'Ane Txagorritxuko triaje-gelan dago.','Kaixo, Ane.|Zer gertatu zaizu?|Entzuten dizut.',
     'Atzo erori nintzen. Ezkerreko eskumuturrean dut mina.','Hitzordua aldatzera nator.','Non jasoko dut errolda-ziurtagiria?',
     'Kontatu gertatutakoa eta non duzun mina.','Ados, Ane. Eskerrik asko azaltzeagatik.','min');
  }else worry(area);
  second(area);
  if(ed){
   if(toss())say('ewait',0,2,'Anek ez du entzun deia.','Ni al naiz|sartu behar duena|orain?',
    'Bai, Ane. Lagunduko dizut boxera.','Atzo zen zure hitzordua.','Bihar al duzu txanda?',
    'Gonbidatu Ane zurekin joatera.','Ados, zurekin noa.','txanda');
   permission('box');recap('box');
  }else{
   const alone=exchange(area,0,2,'Anek bakarka hitz egitea erabaki du.','Nahiago dut|zurekin bakarrik|hitz egin.',
    'Jakina. Bakarka hitz egingo dugu.','Zure lagunak erabakiko du hori.','Itxarongelan hitz egingo dugu denon aurrean.',
    'Errespetatu Anek hartutako erabakia.','Eskerrik asko, orain eroso nago.','baimen',{privacy:true});
   const together=exchange(area,0,7,'Anek laguna ondoan nahi du.','Eider,|nirekin geratuko zara|pixka batean?',
    'Bai, hemen geratuko naiz zurekin.','Bihar al da zure hitzordua?','Nik ez dut txartelik galdu.',
    'Anek lagun bat nahi du ondoan.','Eskerrik asko. Lasaiago nago.','laguntzaile',{companion:true});
   story.at(-1).fork=['Zer nahi du Anek?',[
    ['Bakarka hitz egin nahi dut.','Bakarka hitz egitea',[alone]],
    ['Eider nirekin geratzea nahi dut.','Eiderren laguntza',[together]]
   ]];
   handoff('consult');
   recap('consult')
  }
  break
 }
 case 'dei':{
  const tel=c.kind==='tx'?'945 000 882':'945 000 887';
  const otherTel=c.kind==='tx'?'945 000 887':'945 000 882';
  const relative=pick(['senide batek','amak','lagunak']);
  note('call','araba');
  say('ward',0,2,'Anek dei bat jaso nahi du gaur.','Nire '+relative+'|gelara deitu|nahi dit.',
   'Ados. Gela honetara deitzeko modua azalduko dizut.','Hitzordu bat hartu behar du web bidez.','Eraman eskabidea PEAZera.',
   'Ospitalean dagoen norbaiti telefonoz deitu nahi dio.','Eiderri ere azalduko diogu, nirekin etorri da.','ohe');
  say('ward',0,7,'Eider etxera joatekoa da. Anek laguntza eskatu dio.','Galdetuko duzu|nola deitu|nire gelara?',
    'Bai, harreran galdetuko dut irten aurretik.','Bihar eskatuko dut hitzordua.','Ez dakit non dagoen zure txartela.',
    'Anek gelara deitzeko informazioa behar du.','Bikain, Eider. Gero hitz egingo dugu.','laguntzaile');
  say('desk',7,4,'Eiderrek kanpotik deitzeko argibideak behar ditu.','Nola deitu dezaket|etxetik|Aneren gelara?',
   'Deitu egoitza honetako gelen telefono-zenbakira. Erantzungailuak ohe-zenbakia eskatuko dizu.','Kontsultako kodea eta data beharko dituzu.','Deitu zuzenean PEAZera kexa bat jartzeko.',
   'Gelen telefonoa eta ohe-zenbakia behar dira.','Zein zenbaki da hemen?',
   'ospitale',{document:c.short+' · Gelara deitu',paper:[
    task('Gelen telefonoa',c.name+' egoitzan dago Ane. Nola deituko duzu kanpotik?',c.short+' · Gelak · '+tel,(c.kind==='tx'?'Santiago':'Txagorritxu')+' · Gelak · '+otherTel,c.short+' · PEAZ · '+c.peaz,'Begiratu ospitalearen izena eta aukeratu gelen telefonoa.'),
    task('Erantzungailua','Zein zenbaki eskatuko dizu erantzungailuak?','Ohe-zenbakia','Hitzordu-kodea','OTI zenbakia','Erantzungailuak ohe-zenbakia eskatuko du, ez gelako atean ageri den zenbakia. Galdetu Aneri aldez aurretik.')
   ]});
  say('desk',4,7,'Egiaztatu Eiderrek urratsak ulertu dituela.','Badakizu orain|zer egin|behar duzun?',
   'Bai. '+tel+' zenbakira deitu eta ohe-zenbakia eman behar dut.','Bai, hitzordu bat eskatu eta kodea gorde.','Bai, PEAZera deituko dut.',
   'Gogoratu zein datu eskatuko duen erantzungailuak.','Hori da. Ondo izan!','ulertu');
  break
 }
 case 'gela':case 'alta':{
  if(id==='alta'){
   say('ward',0,1,'Ane etxera joatekoa da.','Alta-txostena|elkarrekin irakurriko dugu|joan aurretik?',
   'Bai, noski. Zein atal argitu nahi duzu?','Hitzordua atzo zen.','Non dago mantentze-lanetako langilea?',
   'Eman tartea azken galderak egiteko.','Azken zatia ez dut ulertu.','txosten');
   explain('ward')
  }else if(start===1){
   worry('ward',1);privateTalk('ward',1);
  }else{
   if(toss()){under();worry('ward')}else{worry('ward');under()}
   if(variant===0)privateTalk('ward',2);
  }
  if(id==='alta'){
   const day=toss()?'asteartean':'ostegunean';
   say('ward',1,0,'Adibideko txostenean hurrengo hitzordua ageri da.','Hurrengo bisita '+day+' da,|hamarretan.|Ondo datorkizu?',
     'Bai. Eguna eta ordua idatziko ditut.','Beste burko bat nahi nuke.','Non dago hitzorduen telefonoa?',
     'Gogoratu eguna eta ordua.','Ondo da. Egiaztatu dezagun elkarrekin.','hitzordu');
   say('ward',1,0,'Ikusi zer gogoratzen duen Anek.','Zer egunetan|eta zer ordutan|duzu hurrengo hitzordua?',
     day[0].toUpperCase()+day.slice(1)+', goizeko hamarretan.',(day==='asteartean'?'Ostegunean':'Asteartean')+', goizeko hamarretan.','Astelehenean, arratsaldeko lauretan.',
     'Txostenean ageri da. Hitzordua '+day+' da, hamarretan.','Bai, ondo ulertu duzu.','ordu');
  }else recap('ward',start===1?1:2);
  if(id==='alta'||variant===1)referBack('hall');
  break
 }
 case 'lagun':{
  const area=c.kind==='out'?'consult':'ward',where=area==='ward'?'gelara':'kontsultara';
  say('wait',3,0,'Ane zain dago. Jonek bere burua aurkeztu du.','Kaixo, Jon naiz,|zeladorea.|Lagunduko dizut?',
   'Bai, mesedez. Ez dakit nondik joan '+where+'.','Ez dut hitzordua aldatu nahi.','Ez dakit zer ordu den.',
   'Eskatu bidea erakusteko.','Ados. Elkarrekin joango gara.','zeladore');
  if(toss())say('chair',3,0,'Anek nekea aipatu du.','Gurpil-aulkia|hurbiltzea|nahi duzu?',
   'Ez, eskerrik asko. Nahiago dut poliki ibili.','Ni bihar etorriko naiz.','Txartela galdu dut.',
   'Anek oinez egin nahi du bidea, presarik gabe.','Ondo da. Zure erritmoan joango gara.','gurpil-aulki');
  say('passage',0,3,'Anek ahaztu egin du bidea.','Goazen|poliki,|mesedez.',
   'Bai, zurekin joango naiz '+where+'.','Hitzordua bertan behera utziko dut.','Eman al didazu txostena?',
   'Errespetatu Aneren erritmoa.','Eskerrik asko, Jon.','eraman');
  say(area,3,0,'Iritsi dira. Baieztatu non dauden.','Hementxe gaude.|Ondo zaude|hemen?',
   'Bai, eskerrik asko laguntzeagatik.','Zer egun da gaur?','Telefonoa berritu nahi dut.',
   'Laguntza eskertu du Anek.','Ez horregatik.','lagundu');
  if(area==='ward')under();else explain();
  break
 }
 case 'igog':case 'atea':case 'argi':{
  const door=id==='atea',light=id==='argi',who=light?2:3,room=light?'ward':door?'hall':'lift';
  const thing=door?'Atea':light?'Argia':'Igogailua';
  const problem=light?'Gelako argia|keinuka|ari da.':door?'Korridoreko atea|trabatuta|dago.':'Igogailua|ez dabil|ondo.';
  say(room,who,5,'Matxura bat dago. '+thing+' aztertu behar da.',problem,
   'Eskerrik asko abisuagatik. Non dago zehazki?','Nork eskatu du hitzordua?','Zein egunetan dator medikua?',
   'Kokatu matxura konpondu aurretik.','Hementxe. Erakutsiko dizut.',light?'jakinarazi':door?'ate':'igogailu',{lift:id==='igog'?'broken':''});
  if(light) say('ward',2,0,'Esku hartu aurretik, azaldu zer gertatzen den.','Ane,|argia konpontzera|etorri dira.',
    'Ados. Zer egingo duzue orain?','Non galdu duzu karroa?','Hitzordua goizean zen.',
    'Eskatu informazioa.','Une egokia adostuko dugu zurekin.','azaldu');
  else say(room,3,0,'Ane ez dadila bide horretatik joan.','Bide hau|itxita dago.|Etorri nirekin.',
    'Erakutsiko didazu beste bidea, mesedez?','Non jaso dezaket txostena?','Hemen al dago nire txartela?',
    'Eskatu beste bide bat.','Bai, lagunduko dizut.','korridore',{lift:id==='igog'?'sign':''});
  const item=pick(['kokapena','arazoa']);
  say('workshop',5,who,'Unaik abisua egiaztatu nahi du.',item==='arazoa'?'Zehaztuko didazu|zer matxura|den?':'Berretsiko didazu|matxuraren|kokapena?',
    item==='arazoa'?problem.replaceAll('|',' '):light?'Pazientearen gelan dago.':door?'Solairuko korridorean dago.':'Igogailuaren ondoan gaude.',
    'Ez dakit zer ordu den.','Gaur etorriko da bisitaria.',
    item==='arazoa'?'Gogoratu zer ez dabilen ondo.':'Adierazi lekua.','Ongi, horrela jasoko dut abisua.','erantzun');
  if(toss())say('workshop',who,5,'Taldeak jakin nahi du noiz itzul daitekeen.','Konpondu bezain laster,|abisatuko diguzu,|mesedez?',
   'Bai, egiaztatutakoan abisatuko dizuet.','Eraman karroa kontsultara.','Aulki hau libre dago.',
   'Adostu noiz emango duzun abisua.','Ados, zure abisuaren zain egongo gara.','jakinarazi');
  say(room,5,who,'Konponketaren ostean, egiaztapena amaitu da.',thing+'|berriz ere|ondo dabil.',
   'Eskerrik asko. Taldeari jakinaraziko diot.','Zeinen izenean dago hitzordua?','Nork hartu du txartela?',
   'Berretsi mezua eta zabaldu taldean.','Ondo, lana amaituta dago.','jakinarazi',{lift:id==='igog'?'fixed':''});
  break
 }
 }
 function referBack(room='passage'){
  say(room,0,3,'Anek irteera aurkitu nahi du.','Barkatu,|nondik joan naiteke|irteerara?',
   'Hemendik. Nahi baduzu, lagunduko dizut.','Bihar duzu hitzordua.','Ez dut orririk ekarri.',
   'Adierazi irteerarako bidea.','Eskerrik asko. Orain bai!','korridore')
 }
 // Optional encounters are offered between rooms. Never interrupt a clinical exchange.
 const extra=(q,yes,actions)=>[q,[[yes,yes,actions],['Oraingo ibilbideari jarraitu','',[]]]];
 if(['galdu','lapur','orria','zita','berri','kanpo','konts','lagun','gela','alta','peaz'].includes(id)&&toss()){
  const last=story.at(-1);
  if(!last.paper&&!last.fork){
   const rest=exchange('wait',6,0,'Koldok lekua eskaini dio Aneri.','Eseri nahi duzu?|Ondoko aulkia|libre dago.',
    'Bai, eskerrik asko. Zure ondoan eseriko naiz.','Ez dakit nora eraman duzun gaixoa.','Hitzordua beste egun baterako nahi dut.',
    'Koldok eserlekua eskaini du. Eskertu eta onartu.','Ongi, ni Koldo naiz.','eserleku');
   const lost=exchange('passage',7,3,'Eiderrek irteera aurkitu nahi du.','Barkatu,|zein da|irteerako bidea?',
    'Zatoz, Eider. Nik erakutsiko dizut bidea.','Zure txanda bihar izango da.','Bai, nirekin hitz egin du medikuak.',
    'Lagun iezaiozu irteera aurkitzen.','Eskerrik asko. Orain badakit nondik irten.','korridore');
   const seat=ap&&id!=='konts'&&toss();
   last.fork=seat?extra('Aulkia eskaini dio Koldok Aneri.','Koldorekin hitz egin',[rest]):extra('Bitartean, Eider galdu egin da korridorean.','Eiderri lagundu',[lost])
  }
 }
 if(ap){
  const localize=items=>{for(const e of items){
    e.room=localRooms[e.room]||e.room;
    if(e.fork)for(const branch of e.fork[1])localize(branch[2])
  }};
  localize(story)
 }
 return visit
}
