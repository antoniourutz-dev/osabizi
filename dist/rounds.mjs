import {addEncounters} from './topaketak.mjs';
import {addPhrases} from './esaldiak.mjs';
import {addConsultations} from './aholkularitza.mjs';
import {exchange,rooms,makeVisit} from './visits.mjs';
import {units,hospitals} from './centres.mjs';
import {sectors} from './wings.mjs';

// A walk is made of independent, short conversations. Each continuation is
// addressed to the same player, even if they try the other side of a line.
const pool=new Map();
export const situations=(zone,person)=>pool.get(zone+'-'+person)||[];
export function availableIn(zone,id,room,memory){
 const played=memory[zone+'-'+id]||[],list=situations(zone,id);
 return list.some(([e],i)=>e.room===room&&(!played.includes(i)||played.length===list.length))
}
function register(role,...steps){
 const zone=rooms[steps[0].room][0];
 const key=zone+'-'+role;
 if(!pool.has(key))pool.set(key,[]);
 const options=pool.get(key);
 if(!options.some(a=>a[0].q===steps[0].q))options.push(steps);
}
const line=(room,a,b,word,goal,question,correct,second,third,reply,hint=goal)=>
 exchange(room,a,b,goal,question,correct,second,third,hint,reply,word);
function pair(...args){
 const e=line(...args);
 for(const id of e.people)if(id<6)register(id,e)
}
function run(role,one,two){
 register(role,one,two);
 const colleague=one.people.find(p=>p!==role);
 if(colleague<6)register(colleague,one);
 for(const person of two.people)if(person<6)register(person,two)
}
// Hospital entrance. A handover, a physical destination, then a different voice.
run(0,
 line('desk',4,0,'hitzordu-orri','Maialenek Aneren hitzordu-orria eskatu du.','Egun on.|Erakutsiko didazu|hitzordu-orria?',
 'Bai, hona hemen. Kardiologiara nator.','Atzo irten nintzen ospitaletik.','Ez dakit zer ordu den.','Lehen solairuan dago Kardiologia. Irati duzu zain.','Anek gaurko hitzordua du eskuan.'),
 line('heart',12,0,'kardiologia','Iratik pazientea agurtu du Kardiologian.','Kaixo, Ane.|Ondo aurkitu duzu|kontsulta?',
 'Bai, harreran azaldu didate bidea.','Igogailua behean utzi dut.','Nire zita ezeztatu nahi nuke.','Ongi etorri. Eseri lasai.','Azaldu nork lagundu dizun iristen.'));
run(1,
 line('passage',2,1,'talde sanitario','Leirek medikuari mezu bat helarazi dio.','Iker,|Koldok alta-txostenari buruzko|zalantza bat du.',
 'Eskerrik asko. Bere gelara joango naiz.','Harreran jarri dut kartela.','Gaur aldatu dute menua.','Bigarren solairuko gelan dago.','Esan Koldorekin hitz egitera joango zarela.'),
 line('ward',6,1,'alta-txosten','Koldok txosteneko hitz bat argitu nahi du.','Barkatu,|zer esan nahi du|«jarraipena» hitzak?',
 'Gero ere nola zauden aztertuko dugula.','Gelako zenbakia da.','Zure bigarren abizena da.','Orain ulertu dut. Eskerrik asko.','Azaldu hitza hizkera arruntean.'));
run(2,
 line('wait',3,2,'abisatu','Jonek abisua dakar Larrialdietatik.','Leire,|Aitor anbulantzian|iritsi da.',
 'Hara joango naiz. Non dago zehazki?','Non dago sukaldeko orga?','Hitzordua atzo zen.','Anbulantzien sarreran, Koldorekin.','Galdetu elkartzeko lekua.'),
 line('bay',15,2,'entzumen','Aitorrek Koldoren eskaera azaldu du.','Koldok ez du ondo entzuten.|Aurrez aurre hitz egiteko|eskatu digu.',
 'Bai, berari begira eta poliki hitz egingo diot.','Hobeto entzuten dut nik hemendik.','Korridoretik deituko diot.','Ados. Elkarrekin hurbilduko gara.','Kontuan hartu Koldoren eskaera.'));
run(3,
 line('wait',6,3,'zeladore','Koldo lehen aldiz etorri da.','Erradiologiara joan behar dut.|Lagunduko didazu|bidea aurkitzen?',
 'Bai, Koldo. Goazen elkarrekin igogailura.','Atzo aldatu nuen hitzordua.','Gela hori garbitu berri dute.','Eskerrik asko. Zurekin joango naiz.','Eskaini laguntza.'),
 line('xray',14,3,'lagundu','Garazik Koldo hartu du Erradiologian.','Jon,|zurekin etorri da|Koldo?',
 'Bai, elkarrekin etorri gara harreratik.','Bihar etorriko da.','Beste solairuan utzi dut.','Eskerrik asko bioi. Hemendik, Koldo.','Berretsi elkarrekin etorri zaretela.'));
run(4,
 line('desk',7,4,'iradokizun','Eiderrek seinaleak hobetzeko ideia bat du.','Iradokizun bat egin nahi dut.|Nork lagunduko dit|orria betetzen?',
 'Nik lagunduko dizut. PEAZen ere baduzu laguntza.','Erradiologiako txostena behar duzu.','Igogailua beste aldean dago.','PEAZeko Nereari galdetuko diozu nirekin hitz egin dezakeen?','Esan nork lagun diezaiokeen.'),
 line('rights',4,8,'bideratu','Maialenek Eider eta Nerea elkartu nahi ditu.','Nerea,|Eiderrek iradokizun bat dauka.|Hartuko duzu?',
 'Bai, noski. Esan sartzeko, mesedez.','Zein da ohearen zenbakia?','Gaur ez dut probarik.','Orain esango diot. Eskerrik asko.'));
run(5,
 line('lift',3,5,'igogailu','Jonek matxura baten berri eman du.','Unai,|igogailuko botoi baten argia|ez da pizten.',
 'Zein botoi da? Non sumatu duzu arazoa?','Ez dago inor itxarongelan.','Kamioia kanpoan dago.','Igotzekoa, beheko solairuan. Tailerrean dute ordezko pieza.','Zehaztu non dagoen matxura.'),
 line('workshop',5,20,'egiaztatu','Unaik pieza egokia dela ziurtatu nahi du.','Hau al da|igogailurako gorde duzuen|ordezko pieza?',
 'Bai, etiketan «igogailua» ageri da.','Zure izenean dago hitzordua.','Bihar garbituko dugu gela.','Ados, erreferentzia egiaztatuko dut.'));
// Health centre. The starting roles follow different paths in the same building.
run(0,
 line('localDesk',4,0,'analitika','Maialenek zer hitzordu duen galdetu dio Aneri.','Egun on.|Zertara etorri zara|gaur?',
 'Odola ateratzera. Non itxarongo dut?','Hemen egiten dut lan.','Etxera iritsi berri naiz.','Odol-ateratzeen ondoko itxarongelan.','Anek analitika egiteko hitzordua du.'),
 line('queue',2,0,'txanda','Leirek Aneren zenbakia deitu du.','A hamalau!|Odola ateratzeko|zure txanda da.',
 'Nire zenbakia da. Sar naiteke?','A berrogei dut. Nire txanda da?','Hitzordua atzo nuen.','Bai. Hurrengo gelara, mesedez.','Anek A14 du.'));
run(1,
 line('localPassage',4,1,'hizkuntza-lehentasuna','Maialenek pazientearen nahia azaldu dio Ikerri.','Anek euskaraz|egin nahi du|gaurko kontsulta.',
 'Bai, euskaraz egingo dugu. Non dago?','Gaur ez da ostirala.','Ez dut inprimakirik behar.','Familia-medikuntzako kontsultan duzu zain.','Berretsi Aneren nahia.'),
 line('family',1,0,'arretaz entzun','Ikerrek hitza eman nahi dio Aneri.','Egun on, Ane.|Zer azaldu nahi didazu|gaur?',
 'Azken boladan nekatuta nago.','Hori da zure karpeta.','Ez dakit nora eraman duzun.','Entzuten dizut, Ane. Kontatu lasai.'));
run(2,
 line('localWait',7,2,'guraso','Eider Oihanekin etorri da.','Semeak lehen aldiz|ikusiko du txertaketa-gela.|Erakutsiko diozu?',
 'Bai, goazen bertara. Oihani ere galdetuko diot.','Bihar jasoko du txostena.','Goiko solairuan dago sukaldea.','Oihan han dago zain, aitarekin.','Haurrari ere hitza eman.'),
 line('vaccine',9,2,'ziztada','Oihanek galdera bat egin du.','Aitaren eskua|har dezaket|bitartean?',
 'Bai, nahi baduzu. Zerk lagunduko dizu?','Nork idatzi du txostena?','Etorri bakarrik bihar.','Aitaren eskua hartzeak eta zer egingo duzun jakiteak.','Oihanek konfiantza behar du.'));
run(3,
 line('localWait',6,3,'lagundu','Koldok bidea aurkitu nahi du.','Zatoz nirekin,|mesedez.|Ez dut kontsulta aurkitzen.',
 'Bai, noski. Nora joan behar duzu?','Zein egunetan jaio zinen?','Ez dut ordutegia aldatu.','Erizaintzara joan behar dut.','Eskaini laguntza eta entzun erantzuna.'),
 line('localNurse',3,2,'laguntzaile','Jonek Koldo aurkeztu du.','Leire,|Koldo nirekin etorri da.|Sar gaitezke?',
 'Galdetu diezaiogun lehenik Koldori ea zu ere sartzea nahi duen.','Bihar argituko da abisua.','Utzi inprimakia harreran.','Ados. Koldok esango digu zer nahi duen.'));
run(4,
 line('localDesk',0,4,'hitzordua aldatu','Anek ezingo du bihar etorri.','Biharko hitzordua|beste egun batera aldatzeko|zer egin dezaket?',
 'Begira ditzagun aukerak hitzorduen mahaian.','Emaitzak ordenagailuan dituzu.','Joan txertaketa-gelara.','Ongi, han elkartuko gara.','Eskaini eguna elkarrekin berrikustea.'),
 line('localForms',0,4,'ordutegi','Anek arratsaldez behar du hitzordua.','Goizez lan egiten dut.|Arratsalderako|tarterik badago?',
 'Begiratuko dut. Zer ordutatik aurrera?','Goizeko zortzietan etorriko zara?','Ez, txostena bihar.','Hiruretatik aurrera, mesedez.','Argitu zer ordutan etor daitekeen.'));
run(5,
 line('localPassage',4,5,'abisatu','Harrerara deitu dute itxarongelatik.','Unai,|zenbakiak ez dira aldatzen|pantailan.',
 'Zein itxarongelatan dago pantaila?','Gela horretan ez dago oherik.','Gaur goiz bazkaldu dut.','Odol-ateratzeetako itxarongelan. Leire han dago.','Eskatu matxuraren kokapena.'),
 line('queue',2,5,'txanda','Leirek matxura zehaztu du.','A hamalau ageri da|aspalditik.|Begiratuko duzu?',
 'Bai. Bitartean, zenbakiak ozen esango dituzu?','A hamalau da zure helbidea?','Harreran utzi dut berokia.','Ados, zenbakiak nik esango ditut.','Adostu nola jakinarazi txandak.'));


// A few situations cross services in the middle of a walk.
run(3,
 line('trauma',11,3,'makulu','Mikelek laguntza eskatu dio Joni.','Ane makuluekin dabil.|Lagunduko diozu|erradiografia egitera joaten?',
 'Bai. Berari galdetuko diot nola lagundu.','Atzo ekarri nuen gosaria.','Utzi hemen txartela.','Eskerrik asko. Ondoko gelara joan behar du.','Galdetu Aneri zer behar duen.'),
 line('xray',0,3,'lagundu','Anek bere erritmoan joan nahi du.','Hementxe geldituko gara|pixka batean,|mesedez?',
 'Bai, presarik gabe. Esan prest zaudenean.','Horixe da data.','Gaur ez dago igogailurik.','Eskerrik asko, orain hobeto.','Eman denbora.'));
run(2,
 line('ward',0,2,'izara','Anek ohea busti zaiola esan du.','Ura isuri zait.|Izara garbi bat|ekarriko didazu?',
 'Bai, arropa-gelan eskatuko dut.','Mahaia ondo dago hemen?','Bihar etorriko dira bisitariak.','Eskerrik asko.','Esan non eskatuko duzun izara.'),
 line('linen',2,20,'izara','Leirek izara bat behar du.','Asier,|badaukazu izara garbi bat|gelara eramateko?',
 'Bai, hemen daukazu.','Ohearen zenbakia aldatu da.','Gero itzuliko da Ane.','Primeran, orain eramango dut.'));
run(1,
 line('triage',2,1,'arretaz entzun','Leirek Koldoren zailtasuna azaldu du.','Koldori kosta egiten zaio|zarata artean|ondo entzutea.',
 'Boxean aurrez aurre hitz egingo diot.','Koldok ez dit oraindik deitu.','Zain egongo naiz kanpoan.','Ondo da. Zure zain dago boxean.','Bilatu hitz egiteko modu eroso bat.'),
 line('box',1,6,'entzumen','Ikerrek Koldori eroso dagoen galdetu dio.','Koldo,|hemendik ondo|entzuten didazu?',
 'Bai, eskerrik asko niri begira hitz egiteagatik.','Zein da nire txandaren zenbakia?','Atea ez da itxi.','Ongi, jarraituko dugu.'));
run(5,
 line('nurse',2,5,'ate','Erizaintzako atea ez da ondo ixten.','Unai,|ate honek zarata handia|egiten du ixtean.',
 'Zein atetan gertatzen da? Jasoko dut abisua.','Nor da zure familia-medikua?','Bihar hartuko dut hitzordua.','Erizaintzakoan. Tailerrean dute giltza.','Erregistratu kokapena.'),
 line('workshop',5,3,'ate','Unaik giltza behar du.','Jon,|non utzi duzue|erizaintzako giltza?',
 'Tailerreko armairuan dago.','Ontzia hutsik dago.','Zortziak dira.','Hemen dago, eskerrik asko.'));
run(0,
 line('family',1,0,'probaren prestaketa','Ikerrek argibideak berrikusi nahi ditu.','Ane,|baduzu galderarik|analisiari buruz?',
 'Bai, ez dakit non aurkeztu behar dudan orria.','Nire abizena Arrieta da.','Aulkia urdina da.','Gaurko hitzordua duzu. Eraman orria odola ateratzeko gelara.','Anek jakin nahi du orria non erakutsi.'),
 line('blood',0,2,'hitzordu-orri','Anek azaldu nahi du nondik datorren.','Familia-medikuarengandik nator.|Hona hemen|hitzordu-orria.',
 'Eskerrik asko, Ane. Begiratuko dugu elkarrekin?','Atzo etorri nintzen ni.','Zein da zure lanbidea?','Bai, mesedez.'));
run(4,
 line('queue',6,4,'hitzordu','Koldoren orrian pediatria ageri da.','Bilobarekin etorri naiz.|Pediatria hemen|al dago?',
 'Ez, hau odol-ateratzeetako itxarongela da. Lagunduko dizuet.','Hartuko duzu hemen txanda odola ateratzeko?','Bai, itxaron hemen.','Eskerrik asko. Kontsulta aurkitu nahi dugu.','Ez nahasi bi itxarongelak.'),
 line('kids',4,10,'pediatria','Maialenek familia iritsi dela jakinarazi du.','Amaia,|Oihan eta aitona|hemen daude.',
 'Ados, haiei deituko diet.','Gaur ez dut giltzarik.','Noiz irtengo da autobusa?','Eskerrik asko, Amaia.'));

// Distinctive encounters while walking, away from either lobby.
run(0,
 line('queue',21,0,'odol-ateratze','Norak bi ilara bereizi ditu.','Lagin bat ekarri duzu|ala odola ateratzera|zatoz?',
 'Odola ateratzera nator. Zein ilaratan jarri behar dut?','Ospitalean utzi dut berokia.','Nik ez dut inoren izenik esan.','Hemen itxaron. Leirek deituko dizu.','Zure hitzordua odola ateratzeko da.'),
 line('blood',0,2,'urduri','Anek urduri dagoela esan nahi dio Leireri.','Urduri nago.|Azalduko didazu|zer egingo duzun?',
 'Bai, noski. Hasi aurretik azalduko dizut dena.','Bigarren solairuan egingo dugu bilera.','Aldagela hutsik dago.','Horrek asko lagunduko dit, eskerrik asko.'));
run(1,
 line('trauma',11,1,'erradiografia','Mikelek Aneren galdera helarazi dio Ikerri.','Aneri erradiografia egingo diote.|Aldagelari buruzko zalantza bat du.|Galdetuko diozu Garaziri?',
 'Bai, oraintxe joango naiz Erradiologiara.','Ez dut hitzordua galdu.','Ane atzo etorri zen bisitan.','Eskerrik asko, Iker.','Adierazi nora joango zaren.'),
 line('xray',1,14,'aldagela','Ikerrek aldagela non dagoen galdetu nahi du.','Garazi,|zein aldagela erabil dezake Anek|proba egin aurretik?',
 'Hauxe. Berarekin joango naiz, nahi badu.','Anek ez du telefonorik ekarri.','Kontsulta amaitu dugu.','Jakinaraziko diot. Eskerrik asko.'));
run(2,
 line('transfer',15,2,'anbulantzia','Aitorrek Koldoren kezka azaldu dio Leireri.','Koldo gurekin etorri da|anbulantzian.|Alabari abisatu nahi dio.',
 'Boxera iristen denean, berarekin hitz egingo dut.','Alaba ni baino lehenago jaiki da.','Ez dakit zer ordu den.','Ados, han elkartuko gara.','Adierazi norekin hitz egingo duzun.'),
 line('box',2,6,'alaba','Leirek Koldori laguntza eskaini nahi dio.','Koldo,|lagunduko dizut|alabari deitzen?',
 'Bai, mesedez. Zenbakia poltsikoan daukat.','Arratsaldean emango dizut giltza.','Hori ez da nire txanda.','Ados. Elkarrekin egingo dugu deia.'));
run(3,
 line('bay',6,3,'lekualdatze','Koldok ez daki nor duen ondoan.','Barkatu,|zu etorriko zara nirekin|Larrialdietara?',
 'Bai, Jon naiz, zeladorea. Zurekin joango naiz.','Hori ez da ateko kartela.','Bihar eskatu dut hitzordua.','Eskerrik asko, Jon.','Aurkeztu zeure burua eta erantzun Koldori.'),
 line('triage',3,2,'triaje','Jonek Koldo eta Leire aurkeztu nahi ditu.','Leire,|hau Koldo da.|Elkarrekin etorri gara anbulantziatik.',
 'Kaixo, Koldo. Leire naiz, erizaina.','Arratsaldeko txanda amaitu da.','Atea ez da urdina.','Zuekin utziko dut Koldo. Gero arte.'));
run(4,
 line('rights',8,4,'iradokizun','Nereak kartel bati buruzko iradokizuna jaso du.','Hitzorduen kartela|ez da ondo ikusten aulkitik.|Begiratuko dugu?',
 'Bai, goazen hara eta ikus dezagun elkarrekin.','Bai, hemen dago nire txartela.','Telefonoz eskatu dut hitzordua.','Ados, han elkartuko gara.','Proposatu kartela elkarrekin aztertzea.'),
 line('forms',4,8,'eserleku','Maialenek arazoa aurkitu du.','Begira, Nerea.|Eserleku honetatik|landareak kartela estaltzen du.',
 'Arrazoi duzu. Loreontzia lekuz aldatzeko eskatuko dugu.','Bihar ikusiko dut medikua.','Ez dut hitzordu-orria ekarri.','Ondo da, eskerrik asko.'));
run(5,
 line('ward',20,5,'txirrin','Asierrek matxura bat jakinarazi du.','Unai,|txirrinaren euskarria|askatu egin da.',
 'Zein ohetan gertatu da?','Non dago sukalde berria?','Aldatu al duzu hitzordua?','Leiho ondokoan. Tailerrean badute ordezko bat.','Argitu zein ohetan dagoen arazoa.'),
 line('workshop',5,3,'ekarri','Unaik pieza bat jaso behar du tailerrean.','Jon,|ekarri al dute|txirrinerako euskarri berria?',
 'Bai, hemen utzi dute, mahai gainean.','Atea orain ireki dut.','Bihar emango didate alta.','Primeran. Eskerrik asko, Jon.'));


// Some of the short conversations from the guided visits also make sense in
// isolation. Keep only the self-contained lines, with neither forms nor forks.
const reuse={
 bihur:['trauma'],sorbalda:['trauma'],makulu:['trauma'],irudia:['xray'],
 taupa:['heart'],nekea:['heart'],ekoa:['heart'],intimitate:['ecg'],baimena:['surgery'],
 prest:['surgery'],esna:['recovery'],irteera:['recovery'],eus:['localDesk'],
 peaz:['desk','rights'],arrive:['bay'],arrival:['box','triage','bay'],relay:['triage'],
 sample:['blood'],fast:['family'],access:['blood'],support:['localNurse'],soap:['localNurse'],
 konts:['consult','family'],eriz:['nurse','localNurse'],shift:['linen','hall'],lunch:['ward'],
 allergy:['ward','kitchen'],sheets:['linen','ward'],clean:['ward'],belarri:['kids'],
 beldurra:['vaccine'],kontrola:['kids'],midwife:['localNurse'],ticket:['localDesk'],lagun:['wait'],
 kanpo:['forms'],larr:['triage','box'],gela:['ward'],alta:['ward'],assist:['family']
};
import {catalogue} from './visits.mjs';
for(const v of catalogue){
 if(!reuse[v.id])continue;
 for(const c of [units[8],...hospitals]){
  if(!v.kinds.includes(c.kind))continue;
  const visit=makeVisit(v.id,c,v.start[0],()=>.25);
  for(const s of visit.story){
   if(!reuse[v.id].includes(s.room)||s.fork||s.paper||s.lift||s.reminder)continue;
   for(const id of s.people)if(id<6)register(id,s)
  }
 }
}
pair('kids',9,1,'beldur','Oihanek zerbait galdetu nahi dio medikuari.','Hartza nirekin|egon daiteke|kontsultan?',
 'Bai, nola du izena zure hartzak?','Oso berandu da.','Hau ez da nire txartela.','Txiki du izena!','Egin harrera haurrari eta hartzari.');
pair('vaccine',7,4,'txertaketa','Eiderrek bi orri ditu.','Zein da|txertaketa-gelara sartzeko|hitzordu-orria?',
 'Hemen «Txertaketa» jartzen du. Begiratu data ere.','Hau da nire laneko egutegia.','Bihar al duzu ordubete libre?','Hauxe da, bai.','Bilatu gelaren izena.');
pair('heart',12,1,'kardiologia','Iratik medikuari galdetu dio.','Koldok azalpen labur bat eskatu du.|Baduzu tarterik|berarekin egoteko?',
 'Bai, esango diot orain hurbilduko naizela.','Nire ordutegia ez da aldatu.','Hori ez da nire karpeta.','Primeran, Koldori esango diot.','Eskaini tarte bat.');
pair('trauma',0,2,'min egin','Anek non duen mina erakutsi nahi du.','Orkatilak min egiten dit.|Erakutsiko dizut|non?',
 'Bai, seinalatu hatzarekin, mesedez.','Aulkia hemen geratuko da.','Atzo izan zen zure hitzordua.','Hementxe, orkatilaren kanpoaldean.','Eskatu mina non duen seinalatzeko.');
pair('surgery',13,1,'baimen','Beñatek pazientearen zalantzaren berri eman du.','Anek sinatu aurretik|beste galdera bat egin|nahi digu.',
 'Noski, entzun dezagun zer argitu nahi duen.','Orriak mahai gainean daude.','Gaur goiz amaitu dut lana.','Berari esango diot.','Eman hitza Aneri.');
pair('recovery',2,3,'manta','Leirek manta bat behar du.','Jon,|ekarriko didazu|beste manta bat?',
 'Bai, bat gehiago ekarriko dut.','Bai, izara bat.','Beste burko bat nahi duzu?','Eskerrik asko, Jon.','Zer behar du Leirek?');
pair('forms',7,4,'hitzordua aldatu','Eiderrek ordua aldatu nahi du.','Egun berean,|baina geroago,|etor naiteke?',
 'Begira dezagun ea beste ordurik dagoen.','Beste egun batean nahi duzu?','Lehenago etorriko zara, orduan.','Bai, egun horretan bertan.','Bereizi geroago eta beste egun bat.');
pair('rights',8,3,'bideratu','Nereak bidea erakusteko eskatu dio Joni.','Jon,|erakutsiko diozu Koldori|irteerarako bidea?',
 'Jakina, elkarrekin joango gara.','Koldo lehenago sartu da.','Gaur ez dut zitarik.','Eskerrik asko, Jon.','Eskaini laguntza.');
pair('kitchen',17,3,'janari-orga','Omarrek orga bati buruz galdetu du.','Zein orga|eraman behar dugu|orain?',
 'Bazkariarena, bigarren solairukoa.','Gaur fruta daukagu.','Bost minutu barru jaitsiko naiz.','Hauxe da. Eskerrik asko.','Esan zein otordu eta solairu diren.');
pair('bay',15,3,'ohatila','Aitorrek laguntza eskatu du.','Jon,|lagunduko didazu|ohatila eramaten?',
 'Bai, hemen nauzu. Nora goaz?','Ordubete falta da.','Atea hor dago.','Larrialdietako sarrerara.','Eskaini laguntza eta galdetu helmuga.');
pair('transfer',15,1,'talde sanitario','Aitorrek pazientea aurkeztu du.','Iker,|hau Koldo da.|Berak azalduko dizu zer gertatu den.',
 'Kaixo, Koldo. Zer gertatu zaizu gaur?','Zein da nire ordutegia?','Autoa kanpoan dago.','Entzun dezagun Koldok zer kontatzen digun.','Pazienteari zuzendu galdera.');
pair('bay',6,0,'lagun','Koldok ez du bakarrik geratu nahi.','Ane,|geratuko zara nirekin|alaba etorri arte?',
 'Bai, Koldo, hemen egongo naiz zurekin.','Sukaldea bigarren solairuan dago.','Norena da hau?','Eskerrik asko. Lasaiago nago.','Koldok laguntza nahi du.');


pair('pharmacy',0,23,'botika','Anek zalantza bat argitu nahi du.','Barkatu,|hemen jaso behar dut|ospitaleko botika?',
 'Ikus dezagun zer dioen hitzordu-orriak.','Hau ez da nire txostena.','Atzo afaldu nuen.','Bai, hemen daukat orria.');
pair('lab',24,3,'laborategi','Xabik kutxaren norakoa zehaztu nahi du.','Jon,|nora eraman behar duzu|kutxa hau?',
 'Laborategiko harrerara. Hori dio etiketak.','Atzo jaso nuen.','Zain egongo naiz.','Horrela da. Eskerrik asko.');
pair('physio',25,0,'errehabilitazio','Aritzek harrera egin dio Aneri.','Kaixo, Ane.|Lehen aldiz zatoz|fisioterapiara?',
 'Bai, erakutsiko didazu non utzi berokia?','Ni ez naiz Aritz.','Iaz hasi nintzen, lehen aldia da.','Bai, hemen duzu esekitokia.','Lehenengo saioa da gaurkoa.');
pair('therapy',26,2,'esku','Nahiak eguneroko ekintza bati buruz galdetu du.','Leire,|zertarako eskatu du Koldok laguntza|gaur goizean?',
 'Alkandorako botoiak lotzeko.','Goizeko zortzietan.','Txartela erakutsi digu.','Berarekin hitz egingo dut.','Azaldu zein ekintza egin nahi zuen.');
pair('language',1,22,'hizkuntza-lehentasuna','Ikerrek harrera euskaraz prestatu nahi du.','Eneko,|nola galdetuko diot pazienteari|zein hizkuntzatan egin nahi duen?',
 'Honela galdetu ahal diozu. «Zein hizkuntzatan egin nahi duzu?»','Hitzordua atzeratu egin da.','Harrera itxita dago.','Esaldi hori erabiliko dut, eskerrik asko.');
pair('classroom',27,2,'galdetu','Begoñak saioa prestatu nahi du.','Leire,|zer landu nahi zenuke|hurrengo saioan?',
 'Pazienteei azalpen laburrak nola eman.','Gela bigarren solairuan dago.','Txanda atzo aldatu nuen.','Adibide batzuk prestatuko ditut.','Esan zer ikasi nahi duzun.');
pair('midwifeRoom',19,0,'emagin','Izarok norekin duen hitzordua galdetu dio Aneri.','Egun on.|Norekin duzu|hitzordua?',
 'Emaginarekin. Izaro zara zu?','Ostegunean.','Goizeko hamarretan.','Bai, neu naiz. Ongi etorri.','Emaginaren izena Izaro da.');
pair('feeding',7,3,'lagundu','Eiderrek gela lasai bat behar du.','Barkatu,|erakutsiko didazu|edoskitze-gela non dagoen?',
 'Bai, emaginaren kontsultaren ondoan dago.','Zenbakia aldatu dugu.','Goizeko hamarretan iritsi naiz.','Mila esker laguntzagatik.');
pair('dentalRoom',28,0,'beldur','Julenek Aneren kezka entzun nahi du.','Ane,|badago kezkatzen zaituen zerbait|hasi aurretik?',
 'Bai, tresnen zaratak urduri jartzen nau.','Goian utzi dut berokia.','Beranduago etorriko dira.','Eskerrik asko esateagatik. Hitz egingo dugu horretaz.','Azaldu zerk eragiten dizun urduritasuna.');
pair('schoolRoom',29,4,'ordutegi','Alaiak tailerraren ordua argitu nahi du.','Maialen,|zer ordutarako iragarri duzue|arratsaldeko tailerra?',
 'Arratsaldeko bostetarako. Kartela ere aldatu dugu.','Osasun-gelan egingo dugu.','Bai, euskaraz da.','Ados, bostak baino lehen joango naiz.','Kartel berrian 17:00 ageri da.');


// Farmazia, errehabilitazioa eta odol-ateratzeak. Ibilbideetan galderak ez errepikatzeko.
pair('pharmacy',23,0,'botika','Farmazialariak botika nola hartu azaldu nahi dio Aneri.','Ane,|badakizu nola hartu behar duzun|botika hau?',
 'Ez oso ondo. Azalduko didazu, mesedez?','Ez oso ondo. Azalduko dizut, mesedez?','Bai, botika hemen jaso behar dut.','Bai, noski. Orrian ere idatziko dizut.','Azalpena zuk behar duzu: «azalduko didazu?».');
pair('pharmacy',23,1,'alergia','Farmazialariak alergia bat egiaztatu nahi du.','Iker,|pazienteak alergia duela esan dit.|Fitxan jasota dago?',
 'Oraintxe begiratuko dut eta esango dizut.','Oraintxe begiratuko dut eta esango didazu.','Oraintxe begiratuko duzu eta esango dizut.','Eskerrik asko. Hemen egongo naiz.','Zuk begiratuko duzu fitxa. Gero, lankideari «esango dizut» esango diozu.');
pair('pharmacy',23,2,'botika','Farmazialariak botikak prest ditu.','Leire,|botikak prest daude.|Nork jasoko ditu?',
 'Nik jasoko ditut, hamar minutu barru.','Nik jasoko dut, hamar minutu barru.','Nik jaso ditut, hamar minutu barru.','Ados, hemen izango dituzu.','Botikak pluralean daude, eta oraindik jaso gabe.');
pair('physio',25,1,'errehabilitazio','Aritzek Koldoren berri eman dio Ikerri.','Iker,|Koldok hobeto dabilela esan dit.|Eta zuri?',
 'Niri ere gauza bera esan dit.','Niri ere gauza bera esan diot.','Nik ere gauza bera esan dizut.','Ederki. Txostenean jasoko dut.','Koldok zuri esan dizu. Zuk, beraz: «niri esan dit».');
pair('queue',21,1,'galdetu','Norak Ikerren laguntza behar du.','Iker,|paziente batek galdera bat du zuretzat.|Etorriko zara?',
 'Bai, bost minutu barru joango naiz.','Bai, bost minutu barru joango zara.','Bai, duela bost minutu joango naiz.','Ongi, esango diot.','Zu joango zara, eta oraindik ez da garaia iritsi.');

// The language service offers practice, printed resources and advice.
pair('language',0,22,'hizkuntza-lehentasuna','Anek harreran zer esan jakin nahi du.','Eneko,|nola esan dezaket|euskaraz egin nahi dudala?',
 'Esan lasai «Euskaraz egin nahi nuke, mesedez».','Harrera itxita egon ohi da.','Zatoz astelehenean.','Horrela esango dut hurrengoan.');
pair('language',22,0,'ulertu','Enekok kartel baten ulergarritasuna probatu nahi du.','Erraz ulertzen al da|nora joan behar den|kartel hau irakurrita?',
 'Ez guztiz. Solairua falta da.','Aldez aurretik deitu dut.','Bihar etorriko da.','Eskerrik asko, Ane. Solairua gehituko dugu.','Esan zer informazio falta den.');
pair('classroom',27,0,'errepikatu','Ane pazienteentzako saio irekian dago.','Ane,|zer esango zenioke medikuari|azalpena ulertu ez bazenu?',
 'Esango didazu berriro, beste hitz batzuekin?','Zein da eraikinaren helbidea?','Hitzordua atzeratu nahi dut.','Oso ondo. Hori ere entseatuko dugu.','Eskatu azalpena beste modu batean emateko.');
pair('language',22,1,'azaldu','Enekok txostena argiago idazten lagundu nahi dio Ikerri.','Iker,|nola adieraziko zenuke «hobekuntza klinikoa»|pazienteak erraz ulertzeko?',
 '«Hobeto zaude» esango nioke.','«Datorren astean» esango nioke.','«Hitzordua aldatu da» esango nioke.','Bai, askoz ere argiagoa da.','Adierazi ideia bera eguneroko hitzekin.');
pair('classroom',27,1,'galdetu','Iker pazientearen iritzia entzuten ari da tailerrean.','Iker,|nola jakingo duzu|pazienteak zalantzarik duen?',
 'Galdetuko diot ea zerbait argitu nahi duen.','Txostena niretzat gordeko dut.','Nire izena errepikatuko dut.','Probatu orain zure ariketako kidearekin.','Aukeratu elkarrizketa irekiko duen galdera.');
pair('language',2,22,'langile','Leirek txandak eta eskolak uztartu nahi ditu.','Eneko,|txandaka lan egiten badut,|non begira ditzaket ikasteko aukerak?',
 'Begiratu intranetean euskara-ikastaroen deialdia.','Hau da gaurko txanda.','Harrera beste aldean dago.','Eskerrik asko. Epeak ere begiratuko ditut.');
pair('language',22,2,'hitzordu-orri','Leirek hitzordu-orriaren testua berrikusi du.','Leire,|zer falta zaio orriari|«Bihar etorri» bakarrik badio?',
 'Eguna, ordua eta lekua zehaztu behar ditugu.','Papera zuria da.','Orri bakarra nahikoa da.','Horrela saihestuko ditugu gaizki-ulertuak.','Pentsatu pazienteak zer jakin behar duen.');
pair('language',3,22,'lagundu','Jonek bidea euskaraz azaltzeko baliabideak nahi ditu.','Eneko,|badaukazu gelak eta solairuak|euskaraz azaltzeko adibiderik?',
 'Bai, plano honekin entseatuko dugu.','Jangelan egon naiz.','Hitzordu gabe etorri da.','Goazen lehenengo solairura, orduan.');
pair('classroom',27,3,'zeladore','Jonek laguntza nola eskaini landuko du.','Jon,|nola eskainiko zenioke laguntza|bidea aurkitzen ez duenari?',
 'Lagunduko dizut?','Zein da gaurko menua?','Bihar ez naiz etorriko.','Ongi. Utzi berari erabakitzen.','Egin eskaintza bat.');
pair('language',4,22,'inprimaki','Maialenek inprimakia berrikusi nahi du.','Eneko,|berrikusiko duzu inprimaki hau|inprimatu aurretik?',
 'Bai, bidali testua datu pertsonalik gabe.','Ez dut hitzordurik.','Beste solairuan utzi dut berokia.','Eredu hutsa bidaliko dizut.');
pair('language',22,4,'galdetu','Maialenek harrerako galdera adeitsu bat proposatu behar du.','Maialen,|nola eskatuko zenioke pazienteari|txartela erakusteko?',
 'Erakutsiko didazu txartela, mesedez?','Non dago nire txartela?','Dagoeneko ikusi dut.','Bai, oso egokia da harreran erabiltzeko.','Egin eskaera modu adeitsuan.');
pair('classroom',27,4,'ordutegi','Maialenek ordutegiaren aldaketa iragarri nahi du.','Maialen,|zer jarriko duzu kartel berrian|bulegoa orain hamarretan irekitzen bada?',
 'Bulegoa 10:00etan irekiko dugu.','Bulegoa 10:00etan itxiko dugu.','Bulegoa bihar itxita egongo da.','Primeran. Jar dezagun atean.','Bereizi ireki eta itxi.');
pair('language',5,22,'igogailu','Unaik abisu argia jarri nahi du.','Eneko,|nola esango dut euskaraz|igogailua ez dabilela?',
 '«Igogailua matxuratuta dago» idatz dezakezu.','Igogailua behean dago.','Zure ordutegia ez da aldatu.','Orain idatziko dut kartela.');
// Custom requests for the local team. The wording, props and contacts
// follow the wing, including for non-clinical staff.
for(const options of pool.values())for(const [e] of options)e.local=true;
const tasks={
 gizartea:[18,'aulkiak','Aulkiak','aulki','bulegoko atea','Ez da ixten.','gizarte-langilearen bulegoan'],
 lorategia:[29,'eskuoihalak','Eskuoihalak','eskuoihal','tailerreko argia','Keinuka ari da.','tailerreko sarreran'],
 farmazia:[23,'botikak','Botikak','botika','hozkailua','Atea ez da ixten.','farmaziako mahaiaren ondoan'],
 errehab:[25,'pilotak','Pilotak','errehabilitazio','barrako torlojua','Askatu egin da.','fisioterapiako gelan'],
 hizkuntza:[22,'hiztegiak','Hiztegiak','hizkuntza-lehentasuna','inprimagailua','Papera trabatu zaio.','Euskara Zerbitzuko bulegoan'],
 ama:[19,'eskuoihalak','Eskuoihalak','eskuoihal','leihoa','Ezin da itxi.','emaginaren kontsultan'],
 ahoa:[28,'aulkiak','Aulkiak','aulki','lanpara','Ez da pizten.','dentistaren kontsultan'],
 arreta:[8,'inprimakiak','Inprimakiak','inprimaki','inprimagailua','Ez du orririk inprimatzen.','erabiltzaileen arretako mahaiaren ondoan'],
 ospitalea:[4,'hitzordu-orriak','Hitzordu-orriak','hitzordu-orri','igogailua','Botoiaren argia ez da pizten.','harrera nagusiaren ondoan'],
 larrialdiak:[2,'ohatilak','Ohatilak','ohatila','ate automatikoa','Atea ez da behar bezala ixten.','Larrialdietako sarreran'],
 hezurrak:[11,'makuluak','Makuluak','makulu','argia','Keinuka ari da.','Traumatologiako sarreran'],
 kontsultak:[1,'txostenak','Txostenak','txosten','leihoa','Heldulekua askatu da.','medikuaren kontsultan'],
 bihotza:[12,'probako orriak','Probako orriak','proba','pertsiana','Ez da jaisten.','Kardiologiako leihoan'],
 zerbitzuak:[17,'erretiluak','Erretiluak','erretilu','janari-orga','Gurpil bat trabatu zaio.','sukaldeko sarreran'],
 solairua:[20,'izara garbiak','Izara garbiak','izara','txirrina','Ez du jotzen.','leiho ondoko ohean'],
 kirurgia:[13,'mantak','Mantak','manta','armairua','Ate bat askatu zaio.','susperraldiko gelan'],
 haurrak:[10,'jostailuak','Jostailuak','pediatria','baskula','Pantaila itzali egiten da.','Pediatrian'],
 auzoa:[4,'agiriak','Agiriak','agiri','txanda-makina','Ez du txartelik ematen.','osasun-zentroko harreran'],
 odola:[2,'odol-laginak','Odol-laginak','odol-lagin','itxarongelako pantaila','Ez da zenbakirik ikusten.','odola ateratzeko gelaren ondoan'],
 familia:[21,'eskuoihalak','Eskuoihalak','eskuoihal','txorrota','Tantaka ari da.','erizaintzako harraskan'],
 atarian:[15,'ohatilak','Ohatilak','ohatila','sarrerako argia','Itzalita dago.','anbulantziak uzteko lekuan']
};
for(const [zone,[staff,goods,items,word,fixture,problem,where]] of Object.entries(tasks)){
 const {left,right,a,b}=sectors[zone];
 const side=['solairua','familia','arreta','kirurgia'].includes(zone)?right:left;
 const cap=t=>t[0].toLocaleUpperCase('eu')+t.slice(1);
 const contact=staff===1?2:staff;
 const situation=(id,...args)=>register(id,line(...args));
 situation(5,side,staff,5,'egiaztatu',cap(fixture)+' aztertu behar da.',zone==='errehab'?'Barrako torlojua|askatu|egin da.':zone==='kirurgia'?'Armairuko ate bat|askatu|egin da.':cap(fixture)+'|ez dabil ondo.|'+problem,
  'Non dago zehazki? Abisua jasoko dut.','Zein da zure bigarren abizena?','Atzo ekarri zuten bazkaria.',cap(where)+'. Eskerrik asko, Unai.','Eskatu matxuraren kokapena.');
 situation(5,side,5,staff,'jakinarazi','Unai abisu baten harira etorri da.','Egun on.|'+cap(fixture)+' ikustera nator.|Orain sar naiteke?',
  'Bai, sar zaitez. Hemendik, mesedez.','Zure ordutegia badakit.','Nik ez dut hitzordurik eskatu.','Abisatuko dizut bukatutakoan.');
 situation(5,side,staff,5,'arduradun','Taldeak abisuaren jarraipena egin nahi du.',cap(fixture)+' dela eta,|norekin hitz egin dezaket|gero?',
  'Nirekin edo mantentze-lanetako arduradunarekin.','Atzo arratsaldean etorri nintzen.','Igogailua korridorearen amaieran dago.','Ados. Gero galdetuko dizuet.','Eman harremanetarako pertsona baten berri.');
 situation(3,side,staff,3,word,'Lankide batek kokapena egiaztatu nahi du.','Jon,|ikusi al dituzu|'+goods+'?',
  'Bai, '+(zone==='odola'?'odola ateratzeko gelan':where)+' ikusi ditut.','Bai, bihar hartuko dut txanda.','Ordubete barru irtengo naiz.','Hantxe begiratuko dut. Eskerrik asko.','Esan non ikusi dituzun.');
 if(zone==='hizkuntza')continue;
 situation(3,right,7,3,'lagundu','Eider lehen aldiz etorri da.','Barkatu,|«'+b+'» bilatzen ari naiz.|Leku egokian nago?',
  'Bai, hementxe. Nahi baduzu, erakutsiko dizut.','Ez, beste eraikinean dago.','Ez dut zure txostena irakurri.','Bai, erakutsi, mesedez.','Eider leku egokira iritsi da.');
 situation(3,left,3,6,'atseden hartu','Jonek Koldoren erritmoa errespetatu nahi du.','Koldo,|atseden hartu nahi duzu|aurrera egin aurretik?',
  'Bai, eseriko gara pixka batean?','Gaur aldatu didate ordua.','Hau da nire izena.','Jakina, ez dugu presarik.');
 situation(4,left,7,4,'bideratu','Eiderrek bi kartel nahasi ditu.','«'+a+'» irakurri dut.|«'+b+'» bilatzen ari naiz.|Non dago?',
  'Ondoan, eskuinean. Kartela erakutsiko dizut.','Kanpora irten eta beste eraikinera joan.','Ez dago halako kartelik hemen.','Orain ikusten dut, eskerrik asko.','Bi kartelak solairu berean daude.');
 situation(4,right,6,4,'datuen babes','Koldok datu pertsonalak eman nahi ditu.','Jende asko dago hemen.|Non hitz egin dezakegu|lasaiago?',
  'Bilatuko dugu leku lasaiago bat. Etorri nirekin.','Esan datuak ozenago, mesedez.','Utzi dena mahai horretan.','Eskerrik asko nire intimitatea zaintzeagatik.','Bilatu toki diskretu bat.');
 situation(4,side,4,staff===4?8:staff,'langile','Maialenek informazioa egiaztatu nahi du.','Barkatu,|nor da gaur|hemengo arduraduna?',
  'Lankideari galdetuko diot eta esango dizut.','Ordubete barru bukatuko da.','Hori ez da nire aulkia.','Eskerrik asko. Zure erantzunaren zain egongo naiz.');
 situation(1,side,contact,1,'talde sanitario','Ikerrek lankide baten eskaerari erantzun behar dio.','Iker,|Koldok medikuarekin hitz egin|nahi du.',
  'Berarekin hitz egingo dut. Non dago orain?','Bihar hartuko dut autobusa.','Ezin dut orain atea konpondu.','Hemen dago, '+where+'.','Galdetu Koldo non dagoen.');
 situation(1,left,6,1,'ulertu','Koldok ez du azken esaldia ulertu.','Azken zatia|hitz errazagoekin|azalduko didazu?',
  'Bai, noski. Zein hitzek sortu dizu zalantza?','Azaldu dizut lehen ere.','Harrerako telefonoa da.','Azken hitz horrek. Eskerrik asko.','Eskaini azalpena beste modu batean ematea.');
 situation(1,right,1,7,'baimen','Pazientearekin hitz egin behar da lehenik.','Koldori galdetuko diogu|nahi duen|zu hemen geratzea.',
  'Ados. Kanpoan itxarongo dut bitartean.','Koldo berandu iritsi da.','Nik ekarri dut berokia.','Eskerrik asko, Eider.');
 situation(2,left,6,2,'errepikatu','Koldok ez du ondo entzun nora joan behar duen.','Barkatu,|berriro esango didazu|nora joan behar dudan?',
  'Bai, zatoz nirekin. «'+a+'» dioen kartelera goaz.','Bihar esango dizut nire izena.','Nire txanda amaitu da.','Ah, horra! Eskerrik asko.','Adierazi lekua kartelaren laguntzaz.');
 situation(2,right,2,7,'arretaz entzun','Leirek Eiderri lagundu nahi dio.','Eider,|nahi duzu zurekin gelditzea|pixka batean?',
  'Bai, ondo etorriko zait norbaitekin hitz egitea.','Atzo eskatu nuen kopia.','Leihoko aulkia da.','Ados, hemen nago. Kontatu lasai.');
 situation(2,side,staff===2?21:staff,2,'txanda-aldaketa','Leirek lankideari mezua helarazi behar dio.','Txanda aldatzean,|esango diozu lankideari|Koldok galdetu duela?',
  'Bai, jasota utziko dut mezua.','Kartela goian dago.','Ez da nire lehen bisita.','Eskerrik asko.','Berretsi mezua jasota geratuko dela.');
 situation(0,right,0,staff,'galdetu','Anek kartela erabiliz bidea argitu nahi du.','Barkatu,|«'+b+'» bilatzen ari naiz.|Ondo etorri naiz?',
  'Bai, leku egokian zaude.','Goizeko bederatziak dira.','Hau da zure abizena.','Eskerrik asko laguntzeagatik.');
 situation(0,left,staff,0,'hizkuntza-lehentasuna','Anek euskaraz egin nahi du.','Ongi etorri.|Zein hizkuntzatan|egin nahi duzu?',
  'Euskaraz egin nahi nuke, ahal bada.','Ez dut nire txartela aldatu.','Egunero goizez etortzen naiz.','Ongi, euskaraz egingo dugu.','Esan zein hizkuntza nahiago duzun.');
 situation(0,side,0,staff,'laguntzaile','Ane laguntzailearekin iritsi da.','Lagun batekin etorri naiz.|Non itxaron dezake|bitartean?',
  'Erakutsiko dizuet non itxaron.','Gero jasoko dituzu emaitzak.','Atzo utzi nuen txartela.','Eskerrik asko bioi laguntzeagatik.');
}
addConsultations(line,register);
addPhrases(line,register);
addEncounters(line,register);
// Shuffle without replacement within a sector. A change of building or job
// never consumes the other character's encounters.
export function deal(zone,id,memory,random=Math.random,preferTrip=false,nearRoom='',affinity=null){
 const list=situations(zone,id),key=zone+'-'+id;
 let seen=memory[key]||[];
 let choices=list.filter((v,i)=>!seen.includes(i));
 if(!choices.length){choices=list.filter((v,i)=>i!==seen.at(-1));if(!choices.length)choices=list;seen=[]}
 const choose=filter=>{const keep=choices.filter(filter);if(keep.length)choices=keep};
 if(nearRoom)choose(v=>v[0].room===nearRoom);
 if(preferTrip&&id===22&&!seen.length)choose(v=>v[0].advice===-1);
 else if(preferTrip&&id!==22)choose(v=>v.length>1);
 else{
  choose(v=>v[0].q!==memory.last);
  if(random()<.73)choose(v=>v.length>1||v[0].local);
 }
 if(affinity&&choices.length>1){
  const best=Math.max(...choices.map(v=>affinity(v[0])));
  choose(v=>affinity(v[0])===best)
 }
 const episode=choices[Math.floor(random()*choices.length)],n=list.indexOf(episode);
 memory[key]=[...seen.filter(k=>k!==n),n].slice(-list.length);
 memory.last=episode[0].q;
 return episode
}
