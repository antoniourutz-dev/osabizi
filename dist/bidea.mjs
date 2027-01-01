import {emblem,colors} from './zentroak.mjs';
import {dictionary} from './words.mjs';
import {situations} from './rounds.mjs';
import {exchange,rooms} from './visits.mjs';
import {sectorTexts} from './errotuluak.mjs';
import {taskFor} from './txanda.mjs';
import {sectors} from './wings.mjs';
import {cast} from './actors.mjs';
import {menuButton} from './gidatu.mjs';
import {floorMap} from './planoa.mjs';

// Each destination has three chapters. A chapter can stay in progress for
// several days. Revisiting a finished route rotates cases and visual exercises.
const community=[
 [4,'localDesk','Ane,|gizarte-langilearekin elkartzeko|etorri zara?','Bai. Non dago haren bulegoa?','Agur, bihar itzuliko naiz giltzaren bila.','Atzo euria egin zuen.','C hegalean. Lur duzu zain.','Galdetu bulegoa non dagoen.','gizarte-langile'],
 [18,'localPassage','Iker,|Eiderrek zurekin hitz egin nahi du.|Baduzu tarterik?','Bai. Non dago Eider?','Nire abizena da.','Tailerra atzo izan zen.','Familien gelan dago, C hegalean.','Galdetu non dagoen zure zain.','galdetu'],
 [18,'localPassage','Leire,|Koldo alabaren bila dabil.|Lagunduko diozu?','Bai, non dago Koldo?','Atea konpondu dut.','Ez dut inprimagailurik.','C hegalean, familien gelan.','Egiaztatu Koldoren kokapena.','lagundu'],
 [4,'localDesk','Jon,|Lurrek gurpil-aulkiarekin laguntza behar du.|Joango zara?','Bai. Non elkartuko gara?','Ez dut izena gogoratzen.','Bihar ekarriko dut txostena.','Gizarte-laneko bulegoan, C hegalean.','Galdetu elkartzeko lekua.','gurpil-aulki'],
 [18,'localPassage','Maialen,|Koldok bi hitzordu nahasi ditu.|Laguntzerik bai?','Bai. Non dago nire zain?','Bihar itxiko dugu leihoa.','Ez naiz Koldo.','Nire bulegoan, C hegalean.','Galdetu pazientea non dagoen.','hitzordu'],
 [4,'localDesk','Unai,|Eiderrek ate baten berri eman digu.|Begiratuko diozu?','Bai. Zein ate da?','Argia piztu dut.','Ez dut izena eman.','Familien gelakoa, C hegalean. Eider han dago.','Galdetu zer ate den.','ate']
];
const firstRoom=(role)=>{
 const [who,room,q,a,b,c,reply,hint,w]=community[role];
 return exchange(room,who,role,hint,q,a,b,c,hint,reply,w)
};
const themes=[
 ['odola','familia','haurrak'],['haurrak','familia','odola'],['ama','ahoa','odola'],
 ['familia','odola','haurrak'],['haurrak','odola','familia'],['ahoa','ama','familia'],
 ['odola','familia','ama'],['familia','odola','ahoa'],['ama','ahoa','haurrak'],
 ['haurrak','odola','ahoa'],['odola','familia','ahoa'],['familia','odola','ama'],
 ['ama','ahoa','familia'],['odola','familia','ama'],['haurrak','familia','ahoa']
];
const hospital=[
 [['larrialdiak','atarian','arreta'],['farmazia','errehab','hizkuntza']],
 [['solairua','zerbitzuak','kirurgia'],['errehab','hizkuntza','farmazia']]
];
const entrancePicks=[[0,1,1,0,1,1],[1,0,1,1,0,0]];
export function chapterTitles(site){
 if(!site.clinic)return [site.title,site.code==='tx'?'Larrialdietako taldea':'Solairuko gorabeherak','Beste lanbide batzuk'];
 const t=themes[site.seed];
 const names=['Harreratik kontsultara','Auzoko topagunea',sectors[t[0]].label+' · '+sectors[t[1]].label];
 return order(site).map((id,i)=>i?names[id]:site.title)
}
function order(site){
 if(!site.clinic)return [0,1,2];
 return [[1,0,2],[0,2,1],[2,1,0],[1,2,0],[0,1,2],[2,0,1]][site.seed%6]
}
const goal=(e)=>sectors[rooms[e.room][0]];
function linked(site,role,round){
 const pool=situations(site.clinic?'auzoa':'ospitalea',role).filter(s=>s.length===2&&s.every(e=>Array.isArray(e.sides[role].replies))&&
   !(site.code==='oz13'&&['kids','vaccine'].includes(s[1].room))&&!(site.code==='sa'&&s[1].room==='bay'));
 if(site.clinic&&role===3){
  const first=exchange('localWait',6,3,'Lagundu Koldori.','Jon,|odola ateratzera nator.|Lagunduko didazu?','Bai, goazen elkarrekin.','Bihar itxita egongo da.','Inprimagailua ez dabil.','Eskaini laguntza.','Eskerrik asko, ez dut gela ezagutzen.','lagundu',{travel:'together'});
  const second=exchange('blood',2,3,'Adierazi zergatik etorri zareten.','Kaixo, Jon.|Koldo zurekin dator?|Zertara etorri da?','Odola ateratzera etorri da.','Aldagela aurkitu nahi du.','Lanera etorri da.','Gogoratu Koldoren hitzordua.','Ongi, Koldo. Zatoz nirekin, mesedez.','lagundu',{reminder:'Koldo odola ateratzera etorri da.'});
  pool.push([first,second])
 }
 const pick=site.clinic?site.seed:entrancePicks[site.seed][role];
 return pool[(pick+round)%pool.length]
}
const shared=new Map();
function isShared(e,role){
 if(!shared.has(role)){
  const areas=new Map();
  for(const key of Object.keys(sectors))for(const [s] of situations(key,role)){
   const line=s.sides[role].line;areas.set(line,(areas.get(line)||new Set()).add(key))
  }
  shared.set(role,areas)
 }
 return shared.get(role).get(e.sides[role].line).size>1
}
function one(area,role,seed,local=false,taken=new Set()){
 const pool=situations(area,role).filter(([e],i,all)=>all[i].length===1&&Array.isArray(e.sides[role].replies));
 const specific=pool.filter(([e])=>e.encounter&&!e.reminder);
 const list=local&&specific.length?specific:pool;
 // Never repeat a question within one route. Lines shared by several areas come
 // last, because a smaller area may later have nothing else to offer.
 const fresh=e=>!taken.has(e.sides[role].line);
 for(const options of [list,pool])for(const allowed of [e=>fresh(e)&&!isShared(e,role),fresh]){
  const usable=options.filter(([e])=>allowed(e));
  if(usable.length)return usable[seed%usable.length][0]
 }
 return list[seed%list.length][0]
}
function areaSet(site,style,role,round){
 if(!style){
  const first=site.clinic?'auzoa':'ospitalea';
  if(role===22)return [first,site.clinic?'odola':site.seed?'arreta':'bihotza',site.clinic?'familia':'kontsultak'];
  const pair=linked(site,role,round);
  return [first,goal(pair[1]).key,sectors[rooms[taskFor(role,site.clinic,site.seed+round).room][0]].key]
 }
 return site.clinic?(style===1?['auzoa','gizartea','lorategia']:themes[site.seed]):hospital[site.seed][style-1]
}
// The conversation at each step of a route. Earlier and fixed ones are taken
// first, so the free choices can avoid them.
function conversation(site,role,round,n,taken=lines(site,role,round,n)){
 const phase=Math.floor(n/3),part=n%3,style=order(site)[phase],seed=site.seed+round;
 const area=areaSet(site,style,role,round)[part],communityDay=site.clinic&&style===1;
 if(role===22?part<2:!style&&part===2)return null;
 if(!style&&role!==22)return linked(site,role,round)[part];
 if(communityDay&&part===0)return firstRoom(role);
 if(site.code==='oz5'&&area==='haurrak'&&role===0&&round%2===0)
  return exchange('kids',2,0,'Anek eta Leirek toki lasaiago bat behar dute hitz egiteko.','Kaixo, Ane.|Itxarongelan jende asko dago.|Hemen hitz egingo dugu?','Hobeto barruan, mesedez.','Korridoreko argia apurtuta dago.','Zatoz bihar txartelaren bila.','Eskatu leku lasaiago bat.','Noski. Goazen kontsulta barrura.','itxarongela');
 return one(area,role,seed+part*2,communityDay&&role!==22&&(part===1||round===0),taken)
}
function lines(site,role,round,n){
 const taken=new Set();
 if(role!==22)for(const e of linked(site,role,round))taken.add(e.sides[role].line);
 for(let i=0;i<n;i++){
  const e=conversation(site,role,round,i,taken);
  if(e)taken.add(e.sides[role].line)
 }
 return taken
}
export const routeId=(site,role)=>site.code+'-'+role;
export const readRoute=(memory,site,role)=>memory.routes?.[routeId(site,role)]||{n:0,round:0,stars:[]};
// The nine tasks may be finished in any order: the daily shift picks them by
// date, the walk takes them one after another. Older saves only hold a count.
export const doneSteps=record=>record.done||Array.from({length:record.n},(_,i)=>i);
export const doneIn=(record,phase)=>doneSteps(record).filter(i=>Math.floor(i/3)===phase).length;
export function stepAt(site,role,round,index,n=index){
 const phase=Math.floor(index/3),part=index%3,style=order(site)[phase],seed=site.seed+round;
 const base={role,n,index,count:part,site,phase,part,round,chapter:chapterTitles(site)[phase],button:'Jarraitu'};
 const area=areaSet(site,style,role,round)[part];
 if(role===22&&part<2){
  const item=sectorTexts(area)[(part+seed+phase)%2];
  return {...base,kind:'sign',item,zone:item.zone,where:item.room,label:item.type+' berrikusi',action:'Irakurri'}
 }
 if(role!==22&&!style&&part===2){
  const task=taskFor(role,site.clinic,seed);
  return {...base,kind:'practice',task,where:rooms[task.room][1],zone:sectors[rooms[task.room][0]],label:task.title,action:'Landu'}
 }
 const e=conversation(site,role,round,index);
 const who=e.sides[role].to,name=cast[who][0],where=rooms[e.room][1];
 return {...base,kind:role===22?'consult':'talk',e,who,name,where,zone:goal(e),label:name+' · '+where,action:'Hitz egin'}
}
export function courseStep(memory,site,role){
 const record=readRoute(memory,site,role),{n,round}=record,done=doneSteps(record);
 if(record.break||n===9){
  const last=done.at(-1)??0,phase=Math.floor(last/3);
  return {role,n,index:last,site,phase,round,part:3,count:3,chapter:chapterTitles(site)[phase],kind:'end',label:n===9?'Ibilbidea osatuta!':'Fasea osatuta!',button:'Amaitu'}
 }
 let index=0;while(done.includes(index))index++;
 return stepAt(site,role,round,index,n)
}
export function complete(memory,site,role,round,index){
 const record=(memory.routes??={})[routeId(site,role)]??={n:0,round:0,stars:[]};
 const done=doneSteps(record);
 if(record.round!==round||done.includes(index)||index<0||index>8)return null;
 record.done=[...done,index];record.n=record.done.length;
 return record
}
export function earn(memory,step){
 const {site,role,n,round,index}=step,record=readRoute(memory,site,role);
 if(step.kind==='end'||record.n!==n||record.break)return false;
 const saved=complete(memory,site,role,round,index);
 if(!saved)return false;
 saved.break=doneIn(saved,Math.floor(index/3))===3;
 return true
}
export function advance(memory,site,role){
 const record=readRoute(memory,site,role);
 if(record.n===9){record.n=0;record.done=[];record.round++;record.stars=[]}
 record.break=false
}
export function courseHeader({player,utilities,act,portrait},g){
 const step=Math.min(3,g.count+1);
 player.innerHTML='<div class="guideBadge">'+portrait(g.role)+'<span><strong>'+cast[g.role][0]+'</strong><small>'+cast[g.role][1]+'</small></span></div>'+
  act('wroute','<span>'+g.site.name+'</span><b>'+(g.phase+1)+'. fasea · '+step+'/3</b>','phaseBadge','style="'+colors(g.site)+'" aria-label="Ibilbidea · '+g.site.name+'"');
 utilities.innerHTML=menuButton(act)
}
export function courseMap({show,act,ico,memory},g,plan,zone){
 const record=readRoute(memory,g.site,g.role);
 const rows=chapterTitles(g.site).map((name,i)=>{
  const count=doneIn(record,i);
  return '<li class="'+(i===g.phase?'present':'')+'"><i>'+(count===3?ico('Check',18):i+1)+'</i><span>'+name+'</span><b>'+count+'/3</b></li>'
 }).join('');
 const places=floorMap({act,ico},{clinic:g.site.clinic,site:g.site,here:zone,target:g.zone});
 const words=record.stars.map(w=>'<details><summary>'+w+'</summary><p>'+dictionary[w].d+'</p></details>').join('');
 const trail=act('wtrail',ico('Footprints',18)+(memory.hideTrail?'Erakutsi puntu horiak':'Ezkutatu puntu horiak'),'pathToggle','aria-pressed="'+!memory.hideTrail+'"');
 show(g.site.name,'<div class="myPath" style="'+colors(g.site)+'"><ol>'+rows+'</ol>'+places+trail+
 '<p class="starList">'+ico('Star',17)+' Bildutako hitzak · '+record.stars.length+'</p><div class="routeWords">'+words+'</div><p class="note">Bilatu izar horiak eta hurbildu haietara hitzak biltzeko. Plano hau jokorako asmatu dugu.</p></div>'+act('close','Jarraitu','action wide'),'route')
}
export function victory({act,ico,panel,memory},g){
 const done=g.n===9,record=readRoute(memory,g.site,g.role);
 panel.innerHTML='<section class="guideCard phaseEnd" style="'+colors(g.site)+'"><i>'+emblem(g.site)+'</i><div class="guideCopy"><strong>'+g.label+'</strong><p>'+g.site.name+' · '+g.n+'/9 · '+record.stars.length+' hitz</p></div>'+act(done?'centres':'wphase',(done?'Beste zentro bat':'Hurrengo fasea')+ico('ChevronRight',18),'go guideAction')+(done?act('wphase','Berriro jokatu','retryCourse'):'')+'</section>'
}
