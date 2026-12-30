// Dialogue practice. The two home services share the resident's apartment, not a workflow.
const left=(z,n)=>[z,n,[-5.027,-.591],[-3.264,-.938],[-4.238,3.246]];
const right=(z,n)=>[z,n,[3.307,-.671],[5.19,-.928],[4.368,3.719]];
export const locations={
 blood:right('odola','Odol-ateratzeak'),queue:left('odola','Itxarongela'),
 family:left('familia','Familia-medikuntza'),localNurse:right('familia','Erizaintza'),
 home:right('etxean','Etxeko zainketak'),door:left('etxean','Etxeko ataria'),
 hospitalHome:right('etxean','Etxeko ospitalizazioa'),
 bay:['atarian','Anbulantziak',[-.41,.84],[1.52,.11],[-.68,1.98]],
 transfer:['atarian','Larrialdietako sarrera',[2.4,-1.77],[4.1,-1.97],[1.26,2.64]],
 kitchen:left('zerbitzuak','Sukaldea'),linen:right('zerbitzuak','Arropa-gela')
};
export const props={
 queue:[[-7.65,2.94,-1.31,'txanda'],[-5.7,1.19,-2.61,'eserleku']],
 blood:[[7.05,1.63,-1.52,'aulki'],[1.65,1.7,-1.35,'odol-lagina']],
 family:[[-6.58,1.64,-1.97,'mahai'],[-3.51,2.12,-3.65,'familia-medikua']],
 localNurse:[[7.1,1.73,-1.4,'zainketa']],home:[[7.21,1.55,-1.28,'etxe'],[1.5,2.08,-1.39,'etxeko zainketak']],
 door:[[-6.21,2.88,-3.61,'txirrin']],hospitalHome:[[7.21,1.55,-1.28,'etxeko ospitalizazioa']],
 bay:[[-4.65,3.58,.33,'anbulantzia']],transfer:[[-4.42,3.52,.3,'garraio sanitario'],[5.72,2.78,-2.16,'larrialdi']],
 kitchen:[[-1.59,1.95,-1.45,'janari-orga'],[-6.39,1.66,-1.13,'erretilu']],
 linen:[[7.04,1.71,-1.16,'izara'],[1.71,1.77,-1.46,'eskuoihal']]
};
const lists={
 blood:['odol-ateratze','odol-analisi','txanda','baraurik','probaren prestaketa','izen-abizen','identifikazioa egiaztatu','orratz','ziztada','zorabio','beso','odol-lagina','laborategi','analitika','analisi-emaitza'],
 bay:['anbulantzia','anbulantzia-zerbitzu','larrialdi','premiazko arreta','larrialdi-gela','eroriko','garraio sanitario','talde sanitario','arreta koordinatua','lekualdatze','triaje','ohatila','entzumen','arretaz entzun','hizkuntza-lehentasuna','abisatu'],
 family:['familia-medikua','emagin','komunitateko erizain','gizarte-langile','gizarte-laguntza','konfidentzialtasun','datu pertsonal','datuen babes','lehentasunezko hizkuntza','egiaztatu','erabiltzaile','farmazia','komun irisgarri','sarrera nagusi','ordutegiz kanpo'],
 home:['etxe','etxeko zainketak','txirrin','zaintzaile nagusia','atseden hartu','higiene pertsonal','zaindu','baimena eman','harremanetan jarri','ordubete'],
 hospitalHome:['etxeko ospitalizazioa','ospitaleratze','talde sanitario','alta-txosten','zainketa','etxe','baieztatu','txanda-aldaketa','harremanetan jarri'],
 kitchen:['sukaldari','janari','otordu','dieta','gosari','janari-orga','erretilu','elikagai','alergia','fruta','bazkaldu','mahai','arduradun'],
 linen:['odol-analisi','garbiketa','garbitu','izara','ohea egin','oheko baranda','ohe-zenbaki','identifikazio-eskumuturreko','oihal','langile','xaboi','eskuoihal','txanda-aldaketa','higiene pertsonal']
};
export const dept={},topics={};
for(const [id,words] of Object.entries(lists)){
 const [zone,label]=locations[id],title=id==='linen'?'Solairuko zaintza':label;
 dept[id]=[zone,title,words.join(' ')];
 topics[id]=[title,words]
}
const ap=['ap'],ed=['tx'],h=['tx','sa'];
export const jobsList=[
 ['sample','Odola ateratzera',ap,[0,2],'Zenbakia, nortasuna eta ziztadaren aurreko zalantzak','blood'],
 ['fast','Baraurik joan behar dut?',ap,[0,1],'Argibideak kontsultatu eta galderak egin','blood'],
 ['result','Analisi-emaitzak',ap,[0,2],'Laborategia, Osasun Karpeta eta azalpena','blood'],
 ['access','Nondik joango gara?',ap,[0,3],'Koldorekin bide irisgarria aurkitu','blood',{0:6}],
 ['ticket','Pantaila ez dabil',ap,[4,5],'Abisua eman eta txanden berri beste modu batera eman','blood'],
 ['arrival','Anbulantzian iritsi gara',ed,[0,3],'Koldoren etorrera, taldearen harrera eta boxeko elkarrizketa','bay',{0:6,3:15}],
 ['relay','Larrialdietako erreleboa',ed,[2,3],'Aitorrek eta Leirek informazioa partekatuko dute Koldorekin','bay',{3:15}],
 ['follow','Senidearen zain',ed,[0,2],'Koldori galdetu nori eta zer esan','bay',{0:6}],
 ['ride','Lekualdatzea',ed,[3,5],'Larrialdietako sarbidea libre utzi eta taldea gidatu','bay'],
 ['assist','Aulkia non utziko dugu?',ap,[0,3],'Koldori galdetu nola lagundu kontsultara sartzen','family',{0:6}],
 ['soap','Xaboi-ontzia hondatuta',ap,[2,5],'Erizaintzako harraskaren matxura azaldu','family'],
 ['report','Txostena elkarrekin irakurri',ap,[0,1],'Azken analitika argitu eta galdera bat prestatu','family'],
 ['midwife','Emaginarekin hitz egin nahi dut',ap,[0,4],'Hitzordua eskatu eta lehen kontsulta prestatu','family'],
 ['support','Nork lagunduko digu?',ap,[0,2],'Zaintzailearen kezka eta gizarte-langilearen laguntza','family',{0:7}],
 ['visit','Erizaina etxean',ap,[0,2],'Atea jo, nor zaren esan eta sartzeko baimena eskatu','home',{0:6,2:21}],
 ['care','Zaintzaileak ere atseden behar du',ap,[0,2],'Eiderrek eta Norak etxeko egunerokoa aztertuko dute','home',{0:7,2:21}],
 ['return','Ospitaletik etxera',h,[0,1],'Adostutako etxeko ospitalizazioa eta etxeko lehen bisita','hospitalHome',{0:6}],
 ['call','Zein talde dator gaur?',h,[0,2],'Taldea identifikatu eta hurrengo deia argitu','hospitalHome',{0:6}],
 ['tray','Noren erretilua da?',h,[3,4],'Sukaldetik gelara, etiketa eta otordua egiaztatu','kitchen',{3:20,4:17}],
 ['allergy','Zer osagai ditu?',h,[0,2],'Elikagai bati buruzko zalantza sukaldearekin argitu','kitchen'],
 ['lunch','Bazkaltzeko ordua',h,[0,3],'Mahaia prestatu eta pazientearen autonomia errespetatu','kitchen',{3:20}],
 ['clean','Garbitzera etorri naiz',h,[0,5],'Gelara sartzeko baimena eta une egokia','linen',{5:16}],
 ['sheets','Izara garbiak behar ditugu',h,[3,5],'Arropa-gelatik solairura, eskaera eta entrega','linen',{3:20,5:16}],
 ['shift','Txanda aldatzean',h,[2,3],'Pazientearen eskaera hurrengo lankideari helarazi','linen',{3:20}],
 ['wardtest','Odol-analisia gelan',h,[0,2],'Ospitalean, izen-abizenak eta eskumuturrekoa','linen']
].map(([id,name,kinds,start,description,area,actors])=>({id,name,kinds,start,description,area,actors}));


export function workday({id,story,visit,exchange,note,task,toss,pick}){
 note('training','portfolio');
 const s=(room,a,b,word,goal,question,correct,second,third,reply,hint=goal,meta={})=>exchange(room,a,b,goal,question,correct,second,third,hint,reply,word,meta);
 const add=(...items)=>story.push(...items);
 const fork=(title,...branches)=>{story.at(-1).fork=[title,branches.map(([label,...steps])=>[label,label,steps])]};
 const bloodId=(r='blood')=>s(r,2,0,'identifikazioa egiaztatu','Leirek Aneren nortasuna egiaztatu nahi du.','Esango dizkidazu|zure izen-abizenak|eta jaiotze-data?',
  'Ane Arrieta naiz. 1993ko maiatzaren 4an jaio nintzen.','Gaur zortzietan nuen hitzordua.','Bi abizen dauzkat.','Eskerrik asko, Ane.','Pertsonaiaren fikziozko datuak erabili.');
 const warning=()=>s('blood',0,2,'zorabio','Anek aurrekoan zer gertatu zitzaion kontatu nahi du.','Azken aldian,|odola atera zidatenean,|zorabiatu egin nintzen.',
  'Eskerrik asko esateagatik. Nola zaude orain?','Ondo da. Nori eman diozu orria?','Zein egunetan izan zen kontsulta?','Orain ondo nago, baina urduri.','Galdetu oraingo egoeraz.');
 const fear=()=>s('blood',0,2,'orratz','Anek ez du orratza ikusi nahi.','Orratzak beldurra ematen dit.|Beste aldera begiratuko dut.|Abisatuko didazu?',
  'Bai, hasi aurretik esango dizut.','Emaitzak ikusi nahi dituzu?','Begira zer ordu den.','Bai, horrek lagunduko dit.','Adostu noiz emango diozun abisua.');
 const sample=()=>s('blood',0,2,'odol-lagina','Anek odol-laginaren ibilbideaz galdetu du.','Nora eramango duzue|hartu didazuen|odol-lagina?',
  'Laborategira bidaliko dugu, azter dezaten.','Harreran hartuko duzu hitzordua.','Hori ez da zure eserlekua.','Orain ulertu dut. Eskerrik asko!','Lagina aztertzen den lekua aipatu.');
 const report=(r,p)=>s(r,0,p,'analisi-emaitza','Anek jakin nahi du non kontsultatu txostena.','Non ikusi ahal izango ditut|odol-analisiaren emaitzak,|prest daudenean?',
  'Osasun Karpetan begiratu dezakezu, txostena eskuragarri dagoenean.','Itxarongelako pantailan ikusiko dituzu.','Zitako paperean daude dagoeneko.','Ongi. Zalantzak baditut, kontsultan galdetuko dut.','Bilatu norberaren osasun-informazioa.',{document:'Osasun Karpeta',paper:[
   task('Aukeratu txostena','Anek odol-analisiaren txostena aurkitu nahi du bere Osasun Karpetan.','Analitika','Alta-txostena','Hitzorduak','Aukeratu laborategiko probari dagokion hitza.'),
   task('Zein da azkena?','Bi analitika ageri dira, urte berekoak. Ekainean egin zioten azkena.','Ekainak 11 · Analitika','Martxoak 7 · Analitika','Ekainak 12 · Erradiologia','Begiratu proba mota eta hilabetea.')
  ]});
 const consult=()=>s('family',0,1,'familia-medikua','Ane familia-medikuarengana itzuli da txostena argitzera.','Azken analitikako|hitz hau|azalduko didazu?',
  'Bai. Zein hitzek sortu dizu zalantza?','Noiz joango zara odola ateratzera?','Beste zentro batekoa zara?','Bigarren lerroko honek.','Zehaztu zer ez duen ulertu.');
 const clear=()=>s('family',1,0,'ulertu','Ikerrek azalpena ulertu den egiaztatu nahi du.','Zer geratu zaizu|argitzeko,|Ane?',
  'Lehenengo zatia ulertu dut. Azkena errepikatuko didazu?','Nora eraman duzu aulkia?','Taldea beste solairuan dago.','Bai, beste era batera azalduko dizut.');
 if(['sample','fast','result','report','wardtest'].includes(id))note('bloodwork','carpeta');
 if(visit.area==='bay')note('emerg','emerg');
 switch(id){
 case 'sample':{
  const [code,reading,near]=pick([['A14','hamalau','berrogei'],['A15','hamabost','bost'],['A16','hamasei','sei'],['A18','hemezortzi','zortzi'],['A40','berrogei','hamalau']]);
  visit.ticket=code;
  const [time,clock]=pick([['08:20','Zortziak eta hogei'],['08:30','Zortzi eta erdiak'],['09:15','Bederatziak eta laurden']]);
  add(s('queue',2,0,'txanda','Hurrengo txanda iritsi da. Aneren zenbakia '+code+' da.','A '+reading+'!|Odola ateratzeko|zure txanda da.',
   'Nire zenbakia da. Nora joan behar dut?','A '+near+' dut. Nire txanda da?','Atzo eman zidaten txostena.','Eskuineko gelara, mesedez.',code+' ageri da pantailan.',{document:'Gaurko hitzordua',paper:[
   task('Itxarongelako pantaila','Aneren txartela · '+code+'. Zer zenbaki esan du Leirek?','A '+reading,'A '+near,'A lau',code+' irakurtzeko, hasi honela: «A '+reading.slice(0,4)+'…».'),
   task('Zein ate?',time+' · Odol-ateratzeak. Zein da Aneren gela?','Odol-ateratzeak','Txertaketa','Familia-medikuntza','Begiratu hitzordu-orriari.'),
   task('Zer ordu da?','Hitzordua · '+time+'. Nola esan ordua euskaraz?',clock,'Zazpi eta erdiak','Hamarrak eta laurden','Begiratu orduari eta minutuei.')
  ]}),bloodId());
  fork('Zer esan nahi diozu Leireri?',['Aurreko zorabioa aipatu',warning()],['Orratzaren beldurra azaldu',fear()]);
  add(s('blood',2,0,'odol-ateratze','Leirek Aneri baimena eskatu dio.','Prest zaude?|Has gaitezke|odola ateratzen?',
    'Bai, orain prest nago.','Bihar etorriko da nire laguna.','Zein da nire zenbakia?','Ados, Ane. Hemen nago zurekin.','Ane ados dago eta prest dago.'),sample());
  if(toss())add(report('blood',2));break
 }
 case 'fast':
  add(s('family',0,1,'baraurik','Anek ez daki bere probarako baraurik joan behar duen.','Odola ateratzeko|baraurik joan|behar al dut?',
   'Begira ditzagun zure probarako jarraibideak elkarrekin.','Zer koloretakoa da orria?','Hitzordua beste egun batera aldatuko dugu?','Hemen daukat orria.','Argitu zer eskatzen duen proba horrek.'),
   s('family',1,0,'probaren prestaketa','Ikerrek argibideak non dauden erakutsi nahi dio.','Ikusten duzu|prestaketari buruzko atala|orri honetan?',
    'Bai, hemen. Irakurriko dugu elkarrekin?','Lehenengo solairuan egon naiz.','Ez dut txartelik galdu.','Bai, banan-banan argituko ditugu zalantzak.'),bloodId(),toss()?fear():warning());break;
 case 'result':add(sample(),report('blood',2),consult(),clear());break;
 case 'report':add(consult(),clear(),report('family',1));break;
 case 'access':
  add(s('localPassage',6,3,'komun irisgarri','Koldok komun irisgarria aurkitu nahi du.','Barkatu,|non dago|komun irisgarria?',
   'Hemen ondoan dago. Erakutsiko dizut bidea?','A14 ageri da pantailan.','Zure hitzordua arratsaldean da.','Bai, eta gero odola ateratzera joan behar dut.'),
   s('queue',3,6,'lagundu','Jonek Koldoren nahia errespetatu nahi du.','Hemen itxarongo dugu|ala bakarrik geratu|nahi duzu?',
    'Nahiago dut nirekin geratzea deitu arte.','Non dago nire txostena?','Atzo hartu nuen hitzordua.','Ondo da, zurekin geratuko naiz.','Koldok laguntza nahi du.'),
   s('blood',6,2,'entzumen','Koldok aurrez aurre hitz egin nahi du.','Ez dut ondo entzuten.|Aurrez aurre|hitz egingo dugu?',
    'Bai, hemen jarriko naiz, zure aurrean.','Bihar etorri beharko duzu?','Zein da zure helbidea?','Horrela askoz hobeto.'));break;
 case 'ticket':
  add(s('localDesk',4,5,'abisatu','Maialenek matxura non dagoen adierazi nahi du.','Odola ateratzeko itxarongelan|pantaila piztuta dago,|baina zenbakia ez da aldatzen.',
   'Itxarongelakoa, ezta? Begiratzera joango naiz.','Harrerako telefonoa konponduta dago.','Gelan ez da urik falta.','Bai, A14 ageri da aspalditik.'),
   s('queue',5,2,'txanda','Unaik arazoaren berri eman dio Leireri.','Zenbakia ez da aldatzen.|Nola deituko diezue|pazienteei bitartean?',
    'Txartelaren zenbakia ozen esango dugu.','Pantaila beste gelan dago.','Ez dakit zer ordu den.','Ados, konpontzen dudanean esango dizut.'),
   s('queue',5,4,'egiaztatu','Konponketa egiaztatu behar dute.','Zenbakia aldatu dut.|Ondo ikusten da|orain?',
    'Bai, zenbaki berria ageri da.','Ez da inor etorri kontsultara.','Telefonoa okupatuta dago.','Primeran. Abisua itxiko dut.','Konponketak funtzionatu du.',{ticket:'A15'}));break;


 case 'arrival': case 'relay': case 'follow': {
   const fall=toss();
   const event=fall?'eroriko bat izan du':'etxean gaizki sentitu da';
   const heard=s('triage',6,2,'entzumen','Koldok hobeto ulertu nahi du Leireren galdera.','Zarata handia dago.|Niri begira|hitz egingo didazu?',
    'Bai, Koldo. Horrela hobeto entzuten didazu?','Korridore horretatik etorri zara?','Non dago orria?','Bai, askoz hobeto.');
   const language=s('triage',6,2,'hizkuntza-lehentasuna','Koldok hizkuntza aukeratu nahi du.','Euskaraz hitz egin|nahi nuke.|Posible al da?',
    'Bai, noski. Euskaraz egingo dugu.','Laster aldatuko dugu gela.','Zein da zure bigarren abizena?','Eskerrik asko. Horrela hobeto moldatzen naiz.');
   if(id==='arrival')add(s('bay',15,6,'anbulantzia','Anbulantzia Txagorritxura iritsi da. Aitorrek Koldo lasaitu nahi du.','Koldo,|ospitalera iritsi gara.|Zurekin joango naiz.',
    'Eskerrik asko, Aitor. Nork hartuko nau orain?','Bihar zein autobus hartu behar dut?','Hona nire gosaria.','Larrialdietako Leire erizainak. Aurkeztuko dizut.','Galdetu norengana joango zaren.'));
   if(id!=='follow'){
    add(s(id==='arrival'?'transfer':'bay',15,2,'arreta koordinatua','Aitorrek Koldo aurkeztu dio Leireri.','Leire,|hau Koldo da.|Gaur '+event+'.',
     'Kaixo, Koldo. Kontatuko didazu zer gertatu zaizun?','Itxarongelan dagoenari galdetuko diot.','Zeinen izenean dago hitzordua?','Eskerrik asko, Leire. Koldok berak azalduko dizu.','Zuzendu galdera Koldori.',{along:6}),
     s('triage',2,6,fall?'eroriko':'ondoez','Leirek Koldoren bertsioa entzun nahi du.','Koldo,|zer gertatu zaizu|gaur goizean?',
      fall?'Etxean erori naiz. Eskumuturrean mina dut.':'Etxean nengoela gaizki sentitu naiz. Oraindik zorabiatuta nago.','Nire alaba arratsaldean etorriko da.','Ez dakit zer ordu den.','Ulertu dizut. Zurekin nago.','Kontatu zer gertatu den eta nola zauden.'));
    fork('Zerk lagunduko dio Koldori?',['Aurrez aurre hitz egin',heard],['Euskaraz egin',language]);
   }else{
    add(s('bay',6,2,'larrialdi','Koldok alabari non dagoen esan nahi dio.','Alaba nire bila dabil.|Esango diogu|Larrialdietan nagoela?',
     'Bai. Nori eman nahi diozu abisua?','Noiz duzu anbulatorioan hitzordua?','Zein da zure ohe-zenbakia?','Eiderri, nire alabari.','Argitu nor den hartzailea.',{along:15}),toss()?heard:language);
   }
   add(s('box',2,6,'baimen','Leirek argitu nahi du Koldok zer kontatu nahi dion alabari.','Eiderri deitzean,|zer esan diezaioket|zure izenean?',
    'Hemen nagoela bakarrik. Gainerakoa neuk kontatuko diot.','Eider ni baino gazteagoa da.','Ez dut gosaririk eskatu.','Ados. Non zauden bakarrik esango diot.','Koldok berak kontatuko ditu xehetasunak.'));
   fork('Nork emango dio abisua Eiderri?',['Leirek',s('ewait',2,7,'konfidentzialtasun','Eider itxarongelan dago. Leirek Koldoren nahia errespetatu du.','Eider,|Koldok hemen dagoela|esateko eskatu dit.',
    'Eskerrik asko. Berarekin hitz egin arte itxarongo dut.','Zein da nire txandaren zenbakia?','Utzi hemen haren arropa, mesedez.','Ongi, Eider.','Errespetatu aitak zer kontatu nahi duen.')],
    ['Koldok berak',s('box',6,2,'deitu','Koldok alaba berak deitu nahi du.','Pentsatu dut|neuk deituko diodala|Eiderri.',
     'Ondo da. Telefonoa hurbilduko dizut?','Zein ordutan heldu zen anbulantzia?','Nik hartuko dut zure ordez hitzordua.','Bai, eskerrik asko.','Lagundu Koldori berak deitzen.')]);break
 }
 case 'ride':
  add(s('bay',3,5,'sarrera nagusi','Jonek oztopoa non dagoen argitu du.','Orgatxo bat dago|anbulantzien sarbidean,|ez sarrera nagusian.',
   'Ulertuta. Anbulantzien sarbidea libre utziko dugu.','Sarrera nagusira joango naiz, beraz.','Zita aldatu nahi duzu?','Bai, sarbide horixe da.'),
   s('transfer',5,15,'lekualdatze','Unaik teknikariari bidea libre dagoela esan dio.','Oztopoa kendu dugu.|Sarbidea libre dago|orain.',
    'Eskerrik asko. Taldeari jakinaraziko diot.','Hau da gaurko menua.','Sarreran utziko dut orgatxoa berriro.','Ongi, Aitor.'),
   s('transfer',15,3,'ohatila','Aitorrek Joni laguntza eskatu nahi dio.','Jon,|lagunduko didazu|ohatila eramaten?',
    'Bai. Elkarrekin eramango dugu.','Ez dut paperik behar.','Ez dakit zein den haren abizena.','Eskerrik asko, Jon.','Eskaini laguntza.'));break;
 case 'assist':
  add(s('localWait',3,6,'gurpil-aulki','Jonek galdetu nahi dio Koldori zer laguntza behar duen.','Koldo,|gurpil-aulkia hurbilduko dizut|ala oinez joango gara?',
   'Oinez joango naiz zurekin. Gertu utziko dugu aulkia?','Aulkia urdina da.','Familiako medikuak gaur hartuko nau.','Bai, hemen utziko dugu, eskura.','Koldok oinez joan nahi du, aulkia gertu duela.'),
   s('localPassage',6,3,'ibilaldi','Koldok erritmoa moteltzeko eskatu dio Joni.','Polikiago joango gara?|Nekatuta|nago.',
    'Bai, noski. Nahi duzunean geldituko gara.','Beste gelako aulkia da hori.','Bai, goizeko zortziak dira.','Eskerrik asko, orain hobeto.'),
   s('family',6,1,'atseden hartu','Koldok arnasa hartzeko tartea eskatu nahi du.','Eser naiteke?|Atseden pixka bat|hartu nahi dut.',
    'Bai, hartu behar duzun denbora. Nola zaude?','Atea ez da itxi.','Atzo irakurri nuen txostena.','Eserita hobeto nago.'));break;
 case 'soap':
  add(s('localNurse',2,5,'xaboi','Leirek zer konpondu behar den azaldu dio Unairi.','Xaboi-ontzia beteta dago,|baina sakatuta ere|ez da xaboirik ateratzen.',
   'Erizaintzako kontsultako ontzia da, ezta?','Ura ez da berotzen, beraz.','Bai, komuneko argia itzalita dago.','Bai, harraskaren ondoan dagoena.','Baieztatu zein ontzi den.'),
   s('localNurse',5,2,'aldatu','Unaik pieza bat aldatu behar du.','Pieza hau|aldatu behar dut.|Noiz egongo da gela libre?',
    toss()?'Hamar minutu barru, hurrengo bisita baino lehen.':'Orain libre dago. Abisatuko didazu amaitzean?','Gela bigarren solairuan dago.','Ontzia beteta dago.','Ados. Bukatutakoan esango dizut.','Esan noiz sar daitekeen.'),
   s('localNurse',5,2,'egiaztatu','Unaik Leireri eskatu dio konponketa egiaztatzeko.','Pieza aldatu dut.|Probatuko duzu|orain?',
    'Bai, orain xaboia ateratzen da.','Ura bero dago.','Ez da papera falta.','Ongi, eskerrik asko.','Matxura konponduta dago.'));break;
 case 'midwife':
  add(s('localDesk',0,4,'emagin','Anek emaginarekin hitzordua eskatu du.','Egun on.|Emaginarekin hitz egin|nahi nuke.',
   'Egun on, Ane. Begiratuko dugu non eta noiz har zaitzakeen?','Non utzi dituzu makuluak?','Zein gelatatik zatoz?','Bai, goizez ahal bada.'),
   s('localNurse',19,0,'hitzordu','Izaro emaginak gaurko kontsulta hasi du.','Kaixo, Ane.|Izaro naiz, emagina.|Zerk ekarri zaitu?',
    'Haurdunaldiari buruzko galdera batzuk ekarri ditut.','Atzo galdu nuen autobusa.','Zein da fakturaren zenbakia?','Nondik hasi nahi duzu?','Esan zeri buruz hitz egin nahi duzun.'),
   s('localNurse',0,19,'galdetu','Anek ez du galderarik ahaztu nahi.','Galderak idatzita ekarri ditut.|Banan-banan ikusiko ditugu,|mesedez?',
    'Jakina. Zein da lehena?','Gero arte, Ane.','Orri hori harreran utziko dut.','Eskerrik asko, Izaro.'));break;
 case 'support':case 'care':{
  const community=id==='support',room=community?'localNurse':'home',n=community?2:21;
  add(s(room,7,n,'zaintzaile nagusia','Eiderrek aita zaintzeko dituen zailtasunak aipatu nahi ditu.','Aitaren zaintzaile nagusia naiz.|Lanetik irten eta|berarengana joaten naiz.',
   'Eta zu nola zaude, Eider?','Nola idazten da kale horren izena?','Zein da zure aitaren txanda?','Oso nekatuta nago azkenaldian.','Galdetu zaintzailearen egoeraz.'),
   s(room,n,7,'atseden hartu','Erizainak Eiderrek zer behar duen jakin nahi du.','Zer behar zenuke|eguneroko lanak|errazteko?',
    toss()?'Tarte bat atseden hartzeko.':'Etxean laguntza behar genuke goizetan.','Non geratzen da harrera?','Hurrengo asteartean irekita dago?','Nahi baduzu, gizarte-langilearekin hitz egiteko modua bilatuko dugu.','Zehaztu zer laguntza behar duzun.'));
  fork('Nola jarraitu nahi du Eiderrek?',['Laguntzei buruz galdetu',s('localNurse',7,18,'gizarte-laguntza','Eider Lur gizarte-langilearekin elkartu da.','Zer laguntza mota|eska genezake|etxean zaintzeko?',
    'Azter dezagun zuen egoera eta zer aukera dituzuen.','Zenbat aldiz jarri dizute txertoa?','Etxeko txirrina konponduko dut.','Gure egunerokoa kontatuko dizut.','Entzun familiaren beharrak.')],
   ['Aitarekin hitz egin',s('home',7,6,'arretaz entzun','Eiderrek aitaren iritzia jakin nahi du.','Aita,|laguntza eskatzea pentsatu dut.|Zuk zer deritzozu?',
    'Ondo iruditzen zait. Elkarrekin begiratuko dugu?','Hitzordua atzo zen.','Ekarri orduko aldizkaria.','Bai, biok erabakiko dugu.','Koldok parte hartu nahi du.')]);break
 }
 case 'return':case 'call':case 'visit':{
  const apVisit=id==='visit',n=apVisit?21:2,room=apVisit?'home':'hospitalHome';
  if(id==='return')add(s('ward',1,6,'etxeko ospitalizazioa','Ikerrek Koldorekin adostutakoa gogoratu nahi du.','Etxeko ospitalizazioa adostu dugu.|Gogoratzen duzu|nor etorriko den?',
    'Ospitaleko taldea etorriko da etxera, ezta?','Harrerako langilea etorriko da bazkaltzera.','Ez nuen eskatu taxirik.','Bai, ospitaleko taldearekin egongo zara harremanetan.','Bereizi ospitaleko taldea eta osasun-zentrokoa.'));
  add(s('door',n,6,'txirrin','Txirrinak jo du. Erizainak nor den esan eta sartzeko baimena eskatu du.',apVisit?'Egun on, Koldo.|Nora naiz, osasun-zentroko erizaina.|Sar naiteke?':'Egun on, Koldo.|Leire naiz, etxeko ospitalizazioko erizaina.|Sar naiteke?',
    'Bai, pasa, mesedez. Egongelan egongo gara.','Atzo izan zen kontsulta.','Lehen solairuan dago igogailua.','Eskerrik asko, Koldo.','Koldok sartu eta egongelara joateko esan dio.'),
   s(room,n,6,'baimena eman','Koldok erabakiko du nor egongo den berarekin.','Eider hemen dago.|Nahi duzu|gurekin geratzea?',
    'Bai. Nirekin geratzea nahi dut.','Gaur ez dut gutunik jaso.','Nire alaba duela ordubete iritsi da.','Ongi, hirurok hitz egingo dugu.','Koldok alaba ondoan nahi du.'));
  if(apVisit)add(s(room,6,n,'etxeko zainketak','Koldok eguneroko zailtasun bat azaldu nahi du.','Azkenaldian|asko kostatzen zait|bakarrik janztea.',
   'Zer da zailena zuretzat?','Sartu nahi duzu egongelara?','Zein da zure etxeko zenbakia?','Alkandorako botoiak lotzea.','Galdetu zehazki zerk ematen dion lana.',{along:7}));
  add(s(room,7,n,'harremanetan jarri','Eiderrek zalantzak argitzeko bidea eskatu du.','Zalantzarik izanez gero,|norekin jarriko gara|harremanetan?',
   apVisit?'Ikus dezagun nola jarri harremanetan osasun-zentroko taldearekin.':'Begira dezagun etxeko ospitalizazioko taldeak emandako harremanetarako orria.',
   'Hemen dago gaurko menua.','Txirrina behean dago.','Ongi, eskura utziko dugu.','Berrikusi taldeak emandako informazioa.',{along:6}));break
 }


 case 'tray':case 'allergy':case 'lunch':{
  const doubt=s('ward',0,2,'alergia','Anek alergia bat aipatu nahi du jan aurretik.','Fruitu lehorrei alergia diet.|Ba al dakizu|zer osagai dituen postreak?',
   'Argitu dezagun sukaldeko arduradunarekin.','Nor etorri zaizu bisitan?','Zein ordutan iritsi da orga?','Eskerrik asko, erantzunaren zain egongo naiz.','Osagaiak egiaztatu behar dira.');
  const ask=s('kitchen',2,17,'elikagai','Leirek postrearen osagaiei buruz galdetu dio Omarri.','Alergia bat dela eta,|postrearen osagaiak|egiaztatu behar ditugu.',
    'Begira dezagun fitxa arduradunarekin, erantzun aurretik.','Gaur goiz iritsi da postrea.','Zein da sukaldeko telefonoa?','Ongi, egiaztatu arte itxarongo dugu.','Ez egin baieztapenik datuak egiaztatu gabe.');
  const delivery=s('kitchen',17,20,'janari-orga','Omarrek jakin nahi du zein orga behar duen Asierrek.','Asier,|zein solairutara|eramango duzu orga?',
   'Bigarrenera. Bigarren solairukoa behar dut.','Bihar gosalduko dut.','Beste bi aulki behar ditut.','Hau da bigarren solairukoa.','Bigarren solairua da helmuga.',{document:'Otorduak',paper:[
    task('Irakurri etiketa','Bigarren solairuko bazkaria eskatu dute. Zein orga da?','2. solairua · Bazkaria','2. solairua · Gosaria','1. solairua · Bazkaria','Alderatu solairua eta otordua.')
   ]});
  const name=s('ward',20,0,'erretilu','Asierrek erretiluko izena egiaztatu nahi du.','Egun on.|Esango dizkidazu|zure izen-abizenak?',
   'Ane Arrieta naiz.','Ez dakit zer ordu den.','Leihoko ohea da nirea.','Eskerrik asko. Begiratuko dut zer dioen etiketak.','Ohearen ordez, esan izen-abizenak.');
  const table=s('ward',0,20,'bazkaldu','Anek bazkaltzeko mahaia hurbilago nahi du.','Mahaia hurbilduko didazu?|Horrela neuk|bazkalduko dut.',
   'Hemen ondo dago ala hurbilago nahi duzu?','Atzo iritsi zen zure bisita.','Zer egun da gaur?','Hemen primeran. Eskerrik asko.','Egokitu mahaia pazientearen nahiera.');
  if(id==='tray')add(delivery,name,table);
  if(id==='lunch')add(table,s('ward',20,0,'otordu','Asierrek jakin nahi du Anek bazkaltzen amaitu duen.','Amaitu duzu?|Jaso dezaket|erretilua?',
   'Oraindik ez. Fruta falta zait.','Bihar ekarriko ditut paperak.','Osasun-zentroa gertu dago.','Ongi, gero itzuliko naiz.','Anek postrea jan nahi du oraindik.'));
  if(id==='allergy')add(doubt,ask,s('ward',2,0,'arduradun','Leirek egindako kontsultaren berri eman dio Aneri.','Arduraduna osagaiak egiaztatzen ari da.|Erantzuna dudanean|esango dizut.',
   'Ados. Eskerrik asko galdetzeagatik.','Bihar hartu nahi dut hitzordua.','Beste ohe bat nahi dut.','Bai, Ane. Itzuliko naiz.'));
  break
 }
 case 'clean':
  add(s('ward',16,0,'garbiketa','Mirenek gelara sartzeko baimena eskatu du.','Kaixo, Miren naiz.|Garbitzera etorri naiz.|Sar naiteke?',
   'Une bat, mesedez. Janzten ari naiz.','Ez dakit noiz etorriko den autobusa.','Egun ona egin du.','Jakina, kanpoan itxarongo dut.','Anek tarte bat behar du.'),
   s('hall',16,20,'garbitu','Mirenek egoera azaldu dio Asierri korridorean.','Gela hori|geroago garbituko dut.|Abisatuko didazu?',
    'Bai, prest dagoenean abisatuko dizut.','Zer ordu da?','Ez dut postrerik nahi.','Eskerrik asko, Asier.'),
   s('ward',0,16,'baimena eman','Anek amaitu du eta Mireni sartzeko esan dio.','Orain bai, Miren.|Bukatu dut.|Sartu lasai.',
    'Eskerrik asko. Hemendik hasiko naiz.','Bihar da astelehena.','Osasun-txartela falta da.','Ondo da, eskerrik asko.'));break;
 case 'sheets':{
  const amount=pick(['bi','hiru','lau']);
  add(s('linen',20,16,'izara','Asierrek zenbat izara behar dituen esan du.','Bigarren solairurako|'+amount+' izara garbi|behar ditugu.',
   'Ados, '+amount+' izara bigarren solairurako.','Eskuoihal bat bigarren solairurako.','Lehen solairurako '+amount+' izara, beraz.','Hori da, Miren.','Errepikatu kopurua eta solairua.'),
   s('hall',20,2,'ohea egin','Asierrek izarak ekarri ditu solairura.','Hemen ditugu|ohea egiteko|izara garbiak.',
    'Eskerrik asko. Galdetuko diot Aneri ea une egokia den.','Zein da hitzorduaren kodea?','Astelehenean dut kontsulta.','Ados. Hemen egongo naiz.'),
   s('ward',2,0,'aldatu','Leirek Aneri une egokia den galdetu dio.','Ane,|orain alda ditzakegu|izara hauek?',
    'Bai, orain ondo datorkit.','Atzo ekarri nuen orria.','Zer ordu da kontsulta?','Ongi, Asierri esango diot.','Ane ados dago.'));break
 }
 case 'shift':
  add(s('hall',2,20,'txanda-aldaketa','Leirek txanda bukatu aurretik eskaera bat gogorarazi dio Asierri.','Anek eskuoihal bat eskatu du.|Eramango diozu,|mesedez?',
   'Bai, nik eramango diot eskuoihala.','Bai, izara behar du.','Orain utziko dut burkoa harreran.','Eskerrik asko, Asier.','Gogoratu zer eskatu duen Anek.'),
   s('linen',20,16,'eskuoihal','Asier arropa-gelara sartu da.','Non daude|eskuoihal garbiak,|Miren?',
    'Goiko apalean, izaren ondoan.','Ordubete barru irtengo naiz.','Oraintxe bazkaldu dut.','Hemen daude, bai. Eskerrik asko.'),
   s('ward',20,0,'higiene pertsonal','Asierrek eskuoihala eraman dio Aneri.','Hona eskuoihala.|Zerbait gehiago|behar duzu?',
    'Bai, xaboia ere behar dut, mesedez.','Gela hau handia da.','Atzo iritsi zen medikua.','Ongi, oraintxe ekarriko dizut.','Anek beste zerbait ere behar du garbitzeko.'));break;
 case 'wardtest':
  add(s('ward',2,0,'odol-analisi','Leirek gelan bertan egingo duten probaren berri eman dio Aneri.','Egun on, Ane.|Odola ateratzera etorri naiz.|Hitz egin dezakegu?',
   'Bai. Hasi aurretik galdera bat egin nahi dizut.','Beste gelakoa da erretilua.','Zein da bisita-ordutegia?','Bai, noski. Esan lasai.'),
   s('ward',0,2,'identifikazio-eskumuturreko','Anek argitu nahi du zergatik begiratzen dioten eskumuturrekoari.','Zergatik begiratzen diozu|nire identifikazio-eskumuturrekoari,|Leire?',
    'Zure datuak egiaztatzeko.','Ohearen zenbakia aldatzeko.','Bisita-ordua gogoratzeko.','Ulertu dut, eskerrik asko.'),bloodId('ward'),report('ward',2));break;
 default:throw Error('Bisita ezezaguna '+id)
 }
}

