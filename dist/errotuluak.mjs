import {sectors} from './wings.mjs';
// Fictional drafts, never operational instructions. Only the editor sees drafts.
// Two texts per sector, one on each side of the hallway.
export const notices={};
const prompts={
  "Eman izena tailerrean.": "Non eman behar da izena? Aukeratu lekua adierazten duen kartela.",
  "Itxaron hemen, deitu arte.": "Aukeratu noiz arte itxaron behar den adierazten duen esaldia.",
  "Ez ahaztu izena ematea.": "Oraindik ez duzu izena eman. Aukeratu izena eman behar duzula gogorarazten dizun oharra.",
  "Itxaron zure zenbakia agertu arte.": "Aukeratu itxaronaldia noiz amaitzen den adierazten duen esaldia.",
  "Zalantzak argitzeko, eskatu laguntza.": "Zertarako eskatu behar da laguntza? Aukeratu helburua adierazten duen esaldia."
};
const add=(id,lines)=>{
 let i=0;
 for(const row of lines.trim().split('\n')){
  const [original,edit,foil,rule,falseRule]=row.split('|');
  const zone=sectors[id];
  const key=id+'-'+i;
  notices[key]={key,zone,index:i,room:i?zone.b:zone.a,type:i?'Posterra':'Kartela',
   prompt:prompts[edit||original],printed:original,answer:edit||original,options:[edit||original,edit?original:foil.split('~')[0],edit?foil:foil.split('~')[1]],
   reasons:[rule,falseRule]};
  i++
 }
};
add('gizartea',`
Gizarte-langilearekin hitz egin nahi baduzu, jo atearen.|Gizarte-langilearekin hitz egin nahi baduzu, jo atea.|Gizarte-langilearekin hitz egin nahi baduzu, jo ateko.|«Atea jo» esaten dugu barrukoei hemen gaudela jakinarazteko. Zer jo? Atea.|«Atearen» da «jo» aditzaren objektu zuzena.
Familien gela||Familiak gela~Familiek gela|Familien forma genitibo plurala da. Gela hainbat familiarentzat da.|Familia bakarraz ari gara.
`);
add('lorategia',`
Eman izena tailerrean.||Eman izena tailerrek.~Eman izena tailerrik.|Non eman izena? Tailerrean. Lekua inesiboan ematen da.|Tailerra da esaldiko subjektua.
Ez zapaldu lorei.|Ez zapaldu lorerik.|Ez zapaldu loreek.|«Lorerik» partitiboak debeku orokorra adieraz dezake, lore jakin batzuk zehaztu gabe. «Ez zapaldu loreak» ere zuzena da lore jakinei buruz ari bagara.|Loreek da objektuaren plurala.
`);
add('ospitalea',`
Erakutsi zure osasun-txartela harrera.|Erakutsi zure osasun-txartela harreran.|Erakutsi zure osasun-txartela harrerara.|«Harreran» formak txartela non erakutsi behar den adierazten du. «Harrerara» formak, berriz, norabidea.|Erakutsi aditzak beti norabidea eskatzen du.
Zure txanda iristen denean, sartu.||Zure txanda iristen denik, sartu.~Zure txanda iristen dela, sartu.|Denborazko perpausak noiz sartu adierazten du.|Sartu aditzaren ondoren bakarrik jar daiteke denborazko perpausa.
`);
add('arreta',`
Hitzordua aldatu nahi baduzu, deitu bulegora.||Hitzordua aldatu nahi ba duzu, deitu bulegora.~Hitzordua aldatu nahi baduzula, deitu bulegora.|Baldintza adierazten duen ba- adizkiari lotuta idazten da.|Baldintzazko ba beti bereiz idatzi behar da.
Zure iradokizunak jasoko dugu.|Zure iradokizunak jasoko ditugu.|Zure iradokizunak jasoko gara.|«Iradokizunak» objektu plurala da. Horregatik erabili behar da «ditugu».|Guk plurala izateak behartzen du objektua ere pluralean ematera.
`);
add('larrialdiak',`
Esan erizaina zer gertatu den.|Esan erizainari zer gertatu den.|Esan erizainaren zer gertatu den.|Nori esan? Erizainari. -ri da hemen hartzailearen marka.|Erizaina aditzaren subjektua da, eta ergatiboa behar du.
Itxaron hemen, deitu arte.||Itxaron hemen, deitu arren.~Itxaron hemen, deitu ordez.|«Deitu arte» esanda, noiz utziko diozun itxaroteari adierazten duzu. «Deitu arren» eta «deitu ordez» esapideek beste esanahi bat dute.|Arren ere denborazko muga bat da.
`);
add('atarian',`
Anbulantzientzako sarbidea||Anbulantzientzatko sarbidea~Anbulantzieko sarbidea|Zer ibilgailurentzat da sarbidea? Anbulantzientzat. Izenaren aurrean, «anbulantzientzako sarbidea» esaten dugu.|-entzat kasuari zuzenean -ko erantsi behar zaio beti, t galdu gabe.
Ez utzi ibilgailurik hemen.||Ez utzi ibilgailurik hemenak.~Ez utzi ibilgailuakrik hemen.|Ezezko agindu honetan izena partitiboan dago, artikulurik gabe.|Partitiboak artikulu plurala ere behar du.
`);
add('hezurrak',`
Ohe ondoa utzi makuluak.|Ohe ondoan utzi makuluak.|Ohe ondoko utzi makuluak.|Makuluak non utzi behar diren adierazten da. Ondoan leku-marka da.|Utzi aditzarekin beti nora erabili behar da.
Erantzi berokia sartu aurretik.||Erantzi berokia sartu aurrekoa.~Erantzi berokia sartuko aurretik.|«Sartu aurretik» esatean, ekintzen hurrenkera adierazten dugu. Lehenik, berokia erantzi. Gero, sartu.|Aurretik hitzak geroaldiko adizkia eskatzen du.
`);
add('kontsultak',`
Medikuak deitzen dizunean, sartu.||Medikua deitzen dizunean, sartu.~Medikuari deitzen dizunean, sartu.|Nork deitzen dizu? Medikuak. -k ergatiboa da hemen.|Deitzen dizu aditzarekin nork kasurik ez dago.
Alergiarik ba duzu, jakinarazi erizainari.|Alergiarik baduzu, jakinarazi erizainari.|Alergiarik baduzula, jakinarazi erizainari.|Aginduak baldintza bat du. Baldintzazko ba- aurrizkia aditzari lotuta idazten da.|Baldintza osatzeko, -ela gehitu behar da beti.
`);
add('bihotza',`
Hitzorduaren ordua aldatu da.||Hitzorduari ordua aldatu da.~Hitzorduak ordua aldatu da.|Zeren ordua? Hitzorduaren ordua. «-aren» genitibo singularraren marka da hemen.|Hitzorduak egin du aldaketa, beraz, ergatiboa dagokio.
Galdetu proba zenbat iraungo duen.|Galdetu probak zenbat iraungo duen.|Galdetu probari zenbat iraungo duen.|Zerk iraungo du? Probak. «Iraun» aditzarekin «du» erabiltzen dugu hemen, eta subjektua ergatiboan doa.|Proba iraupenaren hartzailea denez, datiboa behar du.
`);
add('zerbitzuak',`
Erretilu bakoitzak bere etiketa dute.|Erretilu bakoitzak bere etiketa du.|Erretilu bakoitzak bere etiketa dira.|«Bakoitzak» esanda, erretiluak banan-banan hartzen ditugu kontuan. Horregatik erabiltzen dugu «du».|Bakoitzak hitzaren amaierako -ak beti da pluralaren marka.
Utzi izara garbiak apalean.||Utzi izara garbiak apaleko.~Utzi izara garbiek apalean.|Zer utzi? Izara garbiak. Ez dira ekintzaren egileak.|Izarak pluralean daudenez, -ek amaiera dagokie edozein kasutan.
`);
add('solairua',`
Atea ez da ondo itxiten.|Atea ez da ondo ixten.|Atea ez da ondo itxitzen.|«Itxi» aditzaren forma burutugabe estandarra «ixten» da.|-tzen eranstean partizipioa beti osorik mantentzen da.
Bisitariek atea jo behar du.|Bisitariek atea jo behar dute.|Bisitariek atea jo behar dituzte.|Bisitariek subjektu plurala da. Atea, berriz, objektu singularra.|Subjektua plurala den bakoitzean dituzte erabili behar da.
`);
add('kirurgia',`
Egiaztatu zein den zure gela.||Egiaztatu zein dela zure gela.~Egiaztatu zein da zure gela.|Zehar-galderan, zein den erabiltzen da. Zein da? galdera zuzena da.|Zehar-galderak -ela du beti amaieran.
Deitu erizainari laguntza behar ba duzu.|Deitu erizainari laguntza behar baduzu.|Deitu erizainari laguntza behar baduzun.|Baldintzazko ba- adizkiari itsasten zaio.|Ba partikula beti doa hitz beregain gisa, baldintzetan ere bai.
`);
add('farmazia',`
Ekarri hitzordu-orria farmaziara.||Ekarri hitzordu-orria farmaziako.~Ekarri hitzordu-orriak farmaziarekiko.|Farmaziara norabidea da. Farmaziako hitzak beste izen bat zehazten du.|Farmaziako formak bakarrik adierazten du norabidea.
Langileentzatko sarrera.|Langileentzako sarrera.|Langileeko sarrera.|Norentzat da sarrera? Langileentzat. Izenaren aurrean, «langileentzako sarrera» esaten dugu.|-entzat kasuari -ko erantsita, azken t beti gordetzen da.
`);
add('errehab',`
Saioa 10:00ean hasiko da.|Saioa 10:00etan hasiko da.|Saioa 10:00tan hasiko da.|10:00etan idazten da, eta «hamarretan» irakurtzen da. Aldiz, 10:30ean idazten da, eta «hamar eta erdietan» irakurtzen da.|Bi puntuen ondoko zeroek singularra eskatzen dute.
Jarri aulkia mahaiaren ondoan.||Jarri aulkia mahaiari ondoan.~Jarri aulkia mahaiaren ondorenko.|Ondoan leku-izenak aurrean genitiboa izan dezake.|Mahaiari da hemen leku-kasua.
`);
add('hizkuntza',`
Bidali zalantzak Euskara Zerbitzuari.||Bidali zalantzak Euskara Zerbitzuaren.~Bidali zalantzak Euskara Zerbitzuarengandik.|Mezuaren hartzailea datiboan eman da. Nori bidali?|Zerbitzuarengandik formak mezua jasotzen duena adierazten du.
Ez ahaztu izena ematearen.|Ez ahaztu izena ematea.|Ez ahaztu izena emateari.|Zer ez duzu ahaztu behar? Izena ematea. «Izena ematea» da «ahaztu» aditzaren objektua hemen.|Ahaztu aditzak hemen nori eskatzen du.
`);
add('haurrak',`
Gurasoek haurrekin sartuko dira.|Gurasoak haurrekin sartuko dira.|Gurasoak haurrekin sartuko dute.|Sartuko dira aditzarekin nor dugu. Gurasoak sartuko dira.|Gurasoak pertsonak direnez, beti -ek erabili behar da.
Ekarri txertaketa-txartela, mesedez.||Ekarri txertaketa-txartelari, mesedez.~Ekarri txertaketa-txartelaren, mesedez.|Zer ekarri? Txartela. Ez da ekintzaren hartzailea.|Ekarri aditzarekin objektua datiboan eman behar da beti.
`);
add('auzoa',`
Hemen eska ditzakezu hitzordua.|Hemen eska dezakezu hitzordua.|Hemen eska dezakezu hitzorduak.|«Hitzordua» singularra da. Horregatik esaten dugu «hitzordua eska dezakezu». Pluralean, «hitzorduak eska ditzakezu».|Dezakezu eta ditzakezu berdinak dira objektu singularrarekin.
Zein ordutan etor zaitezke?||Zein ordutan etor dezakezu?~Zein ordutan etor zaitezkeen?|Etorri aditzarekin nor saileko ahalera dagokio galdera zuzenari.|Galdera guztiei -(e)n gehitzen zaie, zuzenak izan arren.
`);
add('odola',`
Itxaron zure zenbakia agertu arte.||Itxaron zure zenbakia agertu arren.~Itxaron zure zenbakia agertu baino.|«Agertu arte» esanda, zure zenbakia agertzen denean amaituko dela itxaronaldia adierazten da. «Arren» erabiliz gero, esanahia aldatu egiten da.|Baino hitzak bere kabuz markatzen du noiz arte itxaron.
Zorabioa sentitzen baduzu, esaiozu erizainari.||Zorabioa sentitzen baduzu, esazue erizainari.~Zorabioa sentitzen baduzu, esaiozu erizainak.|Hartzailea erizainari da eta solaskidea zu. Esaiozu bi horiekin dator bat.|Zu hartzaile plurala da. Esazue behar du.
`);
add('familia',`
Galdetu medikuari noiz itzuli behar duzula.|Galdetu medikuari noiz itzuli behar duzun.|Galdetu medikuari noiz itzuli behar duzu.|Noiz hitzak zehar-galdera irekitzen du. Duzun da mendeko adizkia.|Galdetu aditzaren osagarri guztiak -ela bidez osatzen dira.
Zalantzak argitzeko, eskatu laguntza.||Zalantzak argitzekoan, eskatu laguntza.~Zalantzak argitzeari, eskatu laguntza.|«Zalantzak argitzeko» esapideak helburua adierazten du. «Argitzekoan» esanda, berriz, unea adieraz dezakegu.|Helburua adierazteko datiboa bakarrik erabil daiteke.
`);
add('ama',`
Emaginarekin hitz egin nahi duzu?||Emaginatik hitz egin nahi duzu?~Emaginarekin hitz egin nahi zara?|Norekin hitz egin? Emaginarekin. Solaskidea adierazten du.|Solaskidea adierazteko -tik erabiltzen da.
Aulkia erabili ondoren, utzi bere tokia.|Aulkia erabili ondoren, utzi bere tokian.|Aulkia erabili ondoren, utzi bere tokiko.|Utzi aditzarekin hemen non adierazten da. Bere tokian utzi.|Bere tokiko hitzak bakarrik adierazten du non utzi.
`);
add('ahoa',`
Esan dentistari non duzu mina.|Esan dentistari non duzun mina.|Esan dentistari non duzula mina.|Non duzun mina zehar-galdera da. Mendeko adizkiak -(e)n du.|Esan aditzaren ondoren beti -ela behar da, baita non dagoenean ere.
Tailerra asteazkenean izango da.||Tailerra asteazkenari izango da.~Tailerra asteazkeneko izango da.|Noiz izango da? Asteazkenean. Asteazkeneko tailerra ere zuzena da.|Asteko egunekin beti -ko erabili behar da.
`);
export const sectorTexts=key=>[notices[key+'-0'],notices[key+'-1']];
