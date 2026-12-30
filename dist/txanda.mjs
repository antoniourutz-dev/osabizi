import {notices} from './errotuluak.mjs';
import {apFloor} from './wings.mjs';

// A shift belongs to a local calendar day, even across a daylight-saving change.
const madrid=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'});
export const dateKey=(now=new Date())=>madrid.format(now);
export function shift(memory,role,clinic,date=dateKey()){
 if(memory.shift?.date!==date)memory.shift={date,roles:{},enekoCalled:false};
 const day=memory.shift,number=Math.floor(Date.parse(date)/86400000);
 const key=role+(clinic?'a':'h');
 const record=day.roles[key]??={talks:0,signs:[],practice:false,helped:false};
 const count=role===22?record.signs.length+Number(record.helped):record.talks+Number(record.practice);
 return {day,record,number,count}
}
export function todaysSigns({number,record},clinic){
 const local=Object.values(notices).filter(t=>!!apFloor(t.zone.id)===clinic);
 const picked=record.signs.map(k=>notices[k]).filter(Boolean);
 for(let i=0;picked.length<2&&i<local.length;i++){
  const t=local[(number*2+i)%local.length];
  if(!picked.includes(t))picked.push(t)
 }
 return picked
}
const hand='X-ray_of_normal_hand_by_dorsoplantar_projection.jpg';
const elbow='X-ray_of_normal_elbow_by_anteroposterior_projection.jpg';
const knee='X-ray_of_a_normal_knee_by_';
// target centres are percentages of each untrimmed film, in source coordinates
export const films=[
 ['Belauna · aurretik','belauna',knee+'anteroposterior_projection.jpg',[
  ['izterrezur',48,22],['tibia',48,76],['perone hezur',21,84]]],
 ['Eskua','eskua',hand,[
  ['hatz-hezur',45,32],['metakarpo',41,58],['erradio',39,93]]],
 ['Ukondoa','ukondoa',elbow,[
  ['humero',47,21],['kubitu',38,67],['erradio',54,76]]],
 ['Belauna · albotik','belauna-albotik',knee+'lateral_projection.jpg',[
  ['errotula',17,37],['tibia',61,75],['izterrezur',51,23]]]
];
const entries=[
 ['izterrezur','Aldakaren eta belaunaren arteko hezur luzea.','Izterrezurraren beheko muturra ikusten da.'],
 ['tibia','Zangoko bi hezurretatik lodiagoa, barrualdean dagoena.','Tibia eta perone hezurra elkarren ondoan daude.'],
 ['perone hezur','Zangoaren kanpoaldeko hezur mehea.','Perone hezurra tibiaren ondoan dago.'],
 ['errotula','Belaunaren aurrealdeko hezur txikia. Belaunezur ere esaten zaio.','Alboko irudian ondo ikusten da errotula.'],
 ['humero','Sorbaldaren eta ukondoaren arteko hezurra.','Humeroaren beheko aldea ikusten dugu hemen.'],
 ['erradio','Besaurrean, erpuruaren aldean dagoen hezurra.','Erradioa eskumuturreraino iristen da.'],
 ['kubitu','Besaurrean, hatz txikiaren aldean dagoen hezurra.','Hau kubitua da, eta bestea erradioa.'],
 ['hatz-hezur','Hatz bat osatzen duten hezurretako bakoitza. Falange ere esaten zaio.','Erdiko hatzaren hatz-hezur bat da hau.'],
 ['metakarpo','Eskumuturraren eta hatzen arteko bost hezurrek osatutako multzoa.','Metakarpoko hezur bat seinalatu dut.'],
 ['bisturi','Helduleku luzea eta xafla zorrotz laburra dituen tresna.','Hemen duzu bisturia.'],
 ['Mayo artaziak','Bi eraztun eta aho sendo eta laburrak dituzten artazi kirurgikoak.','Hona hemen Mayo artaziak.'],
 ['Farabeuf bereizgailu','Bi muturrak angelu zuzenean tolestuta dituen xafla metalikoa.','Hemen duzu Farabeuf bereizgailua.'],
 ['disekzio-pintzak','Mutur batean lotuta dauden bi beso elastikoko pintzak, eraztunik gabeak.','Hona hemen disekzio-pintzak.'],
 ['Moskito pintzak','Eraztunak, ixteko koskak eta mutur estu eta luzeak dituzten pintza txikiak.','Moskito pintzak erretiluan daude.'],
 ['portaorratz','Josturako orratzari eusteko tresna, mutur labur eta sendoa duena.','Hemen duzu portaorratza.'],
 ['saio-hodi','Lagin bat gordetzeko hodi txiki eta estua.','Saio-hodiak euskarrian daude.'],
 ['gaza','Hari finez egindako ehun arina.','Gaza bat nahi duzu?'],
 ['eskularru','Eskua eta hatzak estaltzen dituen babes-jantzia.','Hemen duzu eskularru-pare bat.'],
 ['iturri','Urari bidea ireki edo ixten dion gailua.','Komuneko iturria tantaka ari da.'],
 ['entxufe','Tresna elektrikoak sarera konektatzeko hargunea.','Entxufea askatuta dago.'],
 ['bonbilla','Argia ematen duen lanpararen osagaia.','Korridoreko bonbilla erre da.']
];
export const extraWords=Object.fromEntries(entries.map(([w,d,sample])=>[w,{d,sample,source:'OsaBizi'}]));
// A request, its visual or verbal cue, and a plausible response.
export const trays={
 surgery:[
  ['bisturi','Bisturia, mesedez.','blade'],
  ['Mayo artaziak','Mayo artaziak pasatuko dizkidazu?','scissors'],
  ['Farabeuf bereizgailu','Farabeuf bereizgailua behar dut.','retractor'],
  ['disekzio-pintzak','Disekzio-pintzak, mesedez.','forceps'],
  ['Moskito pintzak','Moskito pintzak pasatuko dizkidazu?','mosquito'],
  ['portaorratz','Portaorratza, mesedez.','holder']],
 blood:[
  ['saio-hodi','Saio-hodia emango didazu?','tube'],['gaza','Gaza bat, mesedez.','gauze'],
  ['eskularru','Eskularruak non daude?','glove'],['xiringa','Xiringa, mesedez.','syringe']]
};
const messages={
 patient:[
  ['hitzordu-orri','Orri honetan dituzu kontsultaren eguna, ordua eta lekua.','Zein agiri eman dizute?','Bai, hitzordu-orria badut.'],
  ['itxarongela','Eseri, mesedez. Zure txanda denean deituko dizugu.','Non eseriko zara?','Itxarongelan geratuko naiz.'],
  ['harrera','Sarrerako erakusmahaira joan eta eman zure izena.','Nora joan behar duzu?','Harreran eman behar dut izena.'],
  ['igogailu','Bigarren solairura joan behar duzu. Ezin bazara eskaileretatik igo, sakatu botoia.','Zer erabiliko duzu igotzeko?','Igogailua non dago?'],
  ['kontsultategi','Zure txanda da. Sartu, medikua zain duzu.','Zein gelatara sartuko zara?','Kontsultategira sartuko naiz.']],
 transport:[
  ['ohatila','Pazienteak etzanda egin behar du joan-etorria.','Zer ekarriko duzu?','Ohatila ekarriko dut.'],
  ['gurpil-aulki','Eserita joan nahi nuke, ezin naiz oinez joan.','Zer eskainiko diozu?','Gurpil-aulkia ekarriko dizut.'],
  ['manta','Hotzak nago. Estaliko nauzu, mesedez?','Zer eskatu dizu?','Manta bat ekarriko dizut.'],
  ['makulu','Ibiltzean, besapean edo besaurrean bermatzeko euskarriak utzi ditut gelan.','Zer falta zaio?','Makuluak ekarriko dizkizut.'],
  ['burko','Buruaren azpian zerbait biguna jar dezaket?','Zer behar du?','Hona hemen burkoa.']],
 admin:[
  ['ziurtagiri','Lanean aurkezteko agiria behar dut, gaur hemen egon naizela frogatzeko.','Zer eskatu dizu?','Bertaratze-ziurtagiria nahi duzu?'],
  ['iradokizun','Itxarongelan erloju bat jartzea proposatu nahi nuke.','Nola jasoko duzu proposamena?','Zure iradokizuna jasoko dugu.'],
  ['erreklamazio','Ez nago ados jasotako arretarekin. Kexa idatziz aurkeztu nahi dut.','Zein izapide egin nahi du?','Erreklamazio-orria nahi duzu?'],
  ['hitzordua aldatu','Ostiralean ezin dut etorri. Beste egun batean etor naiteke?','Zer egin nahi du?','Hitzordua aldatu nahi duzu?'],
  ['hizkuntza-lehentasuna','Euskaraz artatzea nahi dut. Nire fitxan jaso daiteke?','Zeri buruz ari da?','Zure hizkuntza-lehentasuna jasoko dugu.']],
 repairs:[
  ['txirrin','Deitzeko botoia sakatu dut, baina ez da soinurik entzuten.','Zer dago matxuratuta?','Txirrina aztertzera etorri naiz.'],
  ['ate','Heldulekua mugitzen da, baina ezin dugu gelatik irten.','Zer dago trabatuta?','Atea ez da irekitzen.'],
  ['iturri','Ura tantaka ari da, guztiz itxita egon arren.','Zer aztertu behar da?','Komuneko iturria aztertuko dugu.'],
  ['entxufe','Kablea konektatzeko hormako hargunea askatu egin da.','Zer aipatu du?','Entxufearen abisua jaso dugu.'],
  ['bonbilla','Sabaiko lanparak ez du argirik ematen.','Zein pieza aipatu dezakezu?','Bonbilla erre ote da?']]
};
const branches=[
 ['patient','Mezuak ulertu','wait','localWait'],['film','Erradiografia irakurri','xray','family'],
 ['surgery','Kirurgiako tresnak','surgery','blood'],['transport','Lekualdaketak','chair','localPassage'],
 ['admin','Eskaerak bereizi','rights','localForms'],['repairs','Matxuren berri eman','workshop','localDesk']
];
const rotate=(list,n)=>list.slice(n%list.length).concat(list.slice(0,n%list.length));
export function taskFor(role,clinic,number,round=0){
 const [base,title,h,a]=branches[role],room=clinic?a:h;
 const kind=room==='blood'?'blood':base;
 const film=kind==='film'?films[(number+round+(clinic?1:0))%films.length]:null;
 const list=film?.[3]||trays[kind]||messages[kind];
 const start=number+round*3;
 const selected=rotate(list,start).slice(0,3);
 const questions=selected.map((item,i)=>{
  const choices=rotate(list.filter(x=>x!==item),start+i).slice(0,2);
  // Both ring clamps have a similar silhouette. Avoid relying on scale alone.
  if(trays[kind]&&['holder','mosquito'].includes(item[2])){
   const similar=choices.findIndex(x=>['holder','mosquito'].includes(x[2]));
   if(similar!==-1)choices[similar]=list.find(x=>x!==item&&!choices.includes(x)&&!['holder','mosquito'].includes(x[2]))
  }
  choices.splice((start+i*2+Math.floor(start/3))%3,0,item);
  return {item,choices}
 });
 return {role,room,kind,film,questions,title:kind==='blood'?'Odola ateratzeko materiala':title}
}
