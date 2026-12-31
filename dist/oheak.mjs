import {patients} from './actors.mjs';
import {sectors} from './wings.mjs';
import {rooms} from './visits.mjs';

// Each bed has a permanent position. A patient never joins the walking roster.
export const beds=[
 ['ward','Joxe','204. gela'],['recovery','Ainara','Susperraldia'],['box','Rosa','Larrialdiak · Boxa']
].map(([room,name,place],index)=>{
 const area=sectors[rooms[room][0]];
 return {room,get name(){return patients[index]||name},place,index,area,get x(){return area.x+6.958},z:-1.971}
});
export const canCare=role=>role>=1&&role<=3;
export const bedIcon='<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5v15m0-4h20v4m0-4v-3a4 4 0 0 0-4-4h-7v7M2 13h9"/><circle cx="6.5" cy="9" r="2"/></svg>';

// Two exchanges. Each includes the patient's own words, the appropriate reply,
// two plausible replies for other contexts and a hint for the language learner.
const scripts={
 1:[
  ['erradiografia','Irudi-proba',
   ['Bihar zer proba egingo didate? Izena ahaztu zait.','Bihar erradiografia egingo dizute.','Hau zure alta-txostena da.','Zure alaba deitu dut.','Agendan «erradiografia» dago idatzita.'],
   ['Ez dut ondo entzun. Errepikatuko didazu?','Bai, noski. Bihar erradiografia egingo dizute.','Bihar etorriko da zure alaba.','Gelako zenbakia 204 da.','Probaren izena berriro entzun nahi du.'],
   'Orain bai. Bihar erradiografia egingo didate. Eskerrik asko!'],
  ['ebakuntza','Azalpena argitu',
   ['Esnatu berria naiz. Amaitu da ebakuntza?','Bai, amaitu da. Suspertzeko gelan zaude.','Goazen harrerara hitzordua hartzera.','Hemen duzu eskaera-orria.','Ebakuntza amaitu den galdetu du.'],
   ['Astiroago esango didazu non nagoen?','Bai, noski. Suspertzeko gelan zaude.','Zure hitzordua arratsaldean da.','Bihar etorriko naiz.','«Non» galderari erantzun.'],
   'Ulertu dut, suspertzeko gelan nago.'],
  ['alergia','Pazienteari entzun',
   ['Alergia bat dudala esan nahi dizut.','Entzuten dizut. Zeri diozu alergia?','Nor etorri da zurekin?','Zein da zure helbidea?','Alergiari buruz galdetu nahi diozu.'],
   ['Latexari. Ulertu didazu?','Bai, latexari diozula alergia esan didazu.','Bai, alaba etorriko dela esan didazu.','Ez duzu hitzordurik eskatu behar.','Errepikatu entzun duzun informazioa.'],
   'Hori da, latexari. Eskerrik asko entzuteagatik.']
 ],
 2:[
  ['manta','Erosotasuna',
   ['Hotzak nago. Manta bat ekarriko didazu?','Bai, hemen duzu manta. Estaliko zaitut?','Bai, hemen duzu hitzordu-orria.','Zure senideari deitzea nahi duzu?','Hotza du. Zer eskatu dizu?'],
   ['Bai, hankak ere bai, mesedez.','Hankak ere estaliko dizkizut. Hobeto zaude orain?','Burkoa aldatuko dizut.','Atea zabalduko dut.','Hankak ere estali nahi ditu.'],
   'Bai, orain goxo nago. Eskerrik asko!'],
  ['txirrin','Deitzeko botoia',
   ['Zerbait behar badut, nola deituko dizut?','Hemen duzu txirrina, ohearen ondoan.','Hau zure identifikazio-eskumuturrekoa da.','Hitzordua aldatu nahi duzu?','Deitzeko botoia bilatzen ari da.'],
   ['Ez naiz txirrinera iristen.','Hurbilduko dizut. Iristen zara orain?','Bai, korridorea luzea da.','Manta bat nahi duzu?','Txirrina eskura jarri nahi diozu.'],
   'Bai, orain eskura dut. Milesker.'],
  ['baimen','Senideari deitu',
   ['Nire alabari deituko diozu, mesedez?','Bai. Zer esatea nahi duzu?','Beste gela batean zaude.','Gurpil-aulkia ekarri dizut.','Galdetu zer mezu helarazi nahi dion.'],
   ['Hemen nagoela bakarrik.','Ados. Hemen zaudela besterik ez diot esango.','Bisita-ordutegia atean dago.','Ohearen ondoan duzu txirrina.','«Bakarrik» eta «besterik ez» esanahi berekoak dira hemen.'],
   'Hori da. Mila esker.']
 ],
 3:[
  ['lekualdatze','Gelatik irten',
   ['Nora eramango nauzu? Erradiologiara?','Bai, erradiologiara lagunduko dizut.','Harrera itxita dago.','Manta berria da hori.','Helmuga erradiologia da.'],
   ['Bidean nirekin etorriko zara?','Bai, zurekin joango naiz.','Bihar irekiko dute.','Bigarren solairuan dago.','Zure laguntza eskatzen ari da.'],
   'Ongi, prest nago.'],
  ['ohatila','Gelara itzuli',
   ['Ohatilan itzuliko naiz gelara?','Bai, ohatilan eramango zaitugu gelara.','Larrialdietako sarreran gaude.','Zure senideari deituko diot.','Lekualdatzeko modua baieztatu.'],
   ['Zein gelatara goaz?','Bigarren solairuko 206. gelara goaz.','Ohatila hemen dago.','Arratsaldean bisitak daude.','Helmuga 206. gela da.'],
   '206. gelara, ados. Eskerrik asko.'],
  ['gurpil-aulki','Bidea azaldu',
   ['Gurpil-aulkia niretzat da?','Bai, zuretzat ekarri dut.','Hitzordua bihar da.','Ez dut inprimakirik.','Berarentzat ekarri duzu.'],
   ['Nondik joango gara?','Korridoretik, igogailuraino.','Arratsaldeko lauretan.','Nire izena Jon da.','«Nondik» galderak bideari egiten dio erreferentzia.'],
   'Ados, badakit nondik joango garen.']
 ]
};
export function bedsideCase(bed,role,day){
 const [word,title,first,last,end]=scripts[role][bed.index];
 const lines=[first,last].map(([text,response,a,b,hint],i)=>{
  const choices=[a,b];choices.splice((day+bed.index+role+2*i)%3,0,response);
  return {text,response,choices,hint}
 });
 return {bed,word,title,lines,end,index:0,miss:new Set()}
}
export function callList(api,state,role,clinic){
 const {show,act,ico}=api;
 const choices=beds.map(bed=>{
  const done=state.record.beds?.includes(bed.room);
  const c=bedsideCase(bed,role,state.number);
  return act('wbed:'+bed.room,'<b>'+(done?ico('Check',18):bedIcon)+'</b><span><strong>'+bed.name+' · '+bed.place+'</strong><small>'+c.title+' · '+(done?'Artatuta':bed.room==='box'?'Beheko solairua':'Bigarren solairua')+'</small></span>'+ico('ChevronRight',18),'shiftTask '+(done?'complete':'next'))
 }).join('');
 show('Pazienteak artatu','<p class="routeNote">Aukeratu dei bat. '+(clinic?'Ospitalera joango zara. ':'')+'Joan ohe ondora, entzun pazienteari eta erantzun bi galderari. Dei bakoitza elkarrizketa bat da.</p><div class="shiftList">'+choices+'</div>'+act('wday','Gaurko txandara itzuli','soft wide'),'careList')
}
export function bedsidePanel({act,ico,panel},c){
 const {name,place}=c.bed,line=c.lines[c.index];
 let html='<div class="careHead">'+bedIcon+'<strong>'+name+' · '+place+'</strong><span>'+(line?(c.index+1)+' / 2':'Artatuta')+'</span>'+act('wbedend',ico('X',17),'leaveBed','aria-label="Itxi"')+'</div>';
 if(line){
  html+='<p class="careAsk">«'+line.text+'»</p>';
  if(c.miss.size)html+='<p role="status" class="careHelp">'+line.hint+'</p>';
  html+='<div class="careReplies">'+line.choices.map((l,i)=>act('wrespond:'+i,'<b>'+String.fromCharCode(i+65)+'</b>'+l,'opt',c.miss.has(i)?'disabled':'')).join('')+'</div>'
 }else{
  html+='<p class="careAsk">«'+c.end+'»</p><div class="careFoot">'+act('wterm:'+c.word,ico('BookOpen',18)+c.word,'word')+act('wbedend',ico('Check',18)+'Jarraitu','action')+'</div>'
 }
 panel.innerHTML='<section class="board bedCare">'+html+'</section>'
}
