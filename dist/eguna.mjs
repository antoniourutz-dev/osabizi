import {exchange,rooms,catalogue,makeVisit} from './visits.mjs';
import {sectors} from './wings.mjs';
import {situations} from './rounds.mjs';
import {centre,compatible} from './centres.mjs';
import {dictionary} from './words.mjs';
import {extraWords} from './txanda.mjs';
import {campuses} from './zentroak.mjs';
import {scenes,asEntry} from './laburra.mjs';
import {routeId,readRoute,doneSteps,stepAt,complete,advance} from './bidea.mjs';

// Gaurko txanda. Zentroa × rola: hiru zeregin egunean, eta nahi adina ordu extra.
// Modulu honek ez du pantailarik ukitzen: hautaketa, hutsak, bolada eta egunkaria.
export const levels=[
 ['A2','Bi aukera eta hitz lagungarria'],
 ['B1','Hiru aukera, hitz lagungarririk gabe'],
 ['B2','Aukerarik gabe: esaldia zuk osatu']
];
const w=s=>s.split(',');
// Indarguneak. Eguneko zereginek hitz hauek lehenesten dituzte.
const strongWords={
 0:[['Nola nagoen azaldu',w('min,min egin,eskumutur,belaun,orkatila,puztu,urduri,beldur,lasai,zorabio,eroriko,ibili,bihotz,atseden,alergia')],
  ['Hitzorduak eta orriak',w('hitzordu,hitzordu-orri,hitzordua aldatu,txanda,ordu,ordutegi,txosten,analisi-emaitza,itxarongela,kontsultategi,harrera,probaren prestaketa')],
  ['Galdetu eta baimena eman',w('galdetu,ulertu,azaldu,errepikatu,baimen,baimena eman,hizkuntza-lehentasuna,laguntzaile,datuen babes,lagun')]],
 1:[['Azalpen argiak',w('ulertu,azaldu,txosten,txosten mediko,alta-txosten,analisi-emaitza,probaren prestaketa,hitzordu')],
  ['Entzun eta baimena eskatu',w('baimen,arretaz entzun,entzumen,galdetu,konfidentzialtasun,beldur,hizkuntza-lehentasuna,eskumutur')],
  ['Taldea eta probak',w('talde sanitario,arreta koordinatua,kardiologo,kardiologia,erradiografia,elektrokardiograma,aldagela,txertaketa-egutegi,baraurik,alergia')]],
 2:[['Sintomak',w('min,min egin,ziztada,urduri,beldur,alergia,neurtu,triaje,elektrokardiograma,galdetu,sukar')],
  ['Zainketak',w('manta,burko,izara,xaboi,lagundu,baimen,baimena eman,odol-ateratze,odol-lagina,txertaketa,txerto,txertaketa-egutegi,etxeko zainketak,esnatu,itxaron')],
  ['Entzun eta txanda eman',w('arretaz entzun,entzumen,errepikatu,txanda-aldaketa,azaldu,ulertu,hizkuntza-lehentasuna,abisatu,talde sanitario,laguntzaile')]],
 3:[['Lekualdaketak',w('gurpil-aulki,ohatila,lekualdatze,eraman,ekarri,makulu,ibili,anbulantzia')],
  ['Pazienteari laguntzea',w('lagundu,atseden hartu,laguntzaile,aulki,manta,izara,burko,eskuoihal')],
  ['Lekuak eta zerbitzuak',w('triaje,igogailu,ate,laborategi,pediatria,botika,bideratu,zeladore,janari-orga,errehabilitazio')]],
 4:[['Hitzorduak eta txandak',w('hitzordu,hitzordua aldatu,hitzordu-orri,ordutegi,egutegi,txanda,baieztatu,txertaketa,itxarongela')],
  ['Agiriak eta datuak',w('datuen babes,agiri,izen-abizen,ziurtagiri,inprimaki,datu pertsonal,iradokizun,erreklamazio,kexa,hizkuntza-lehentasuna')],
  ['Harrera eta bideratzea',w('bideratu,langile,eserleku,laguntzaile,bisitari,abisatu,pediatria,galdetu')]],
 5:[['Lekuak eta instalazioak',w('ate,igogailu,iturri,entxufe,bonbilla,txirrin,aldagela,komun irisgarri,aulki,xaboi,mantentze-lanetako ofizial')],
  ['Egiaztatzea',w('egiaztatu,arduradun,aldatu,ekarri')],
  ['Abisuak eta txandak',w('jakinarazi,abisatu,txanda')]]
};
const byStyle={kartela:0,txostena:2,mezua:2};
const styleNames=['Kartelak','Ahozko zalantzak','Txostenak eta mezuak'];
const all={...dictionary,...extraWords};

export function hash(s){
 let h=2166136261;
 for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}
 return h>>>0
}
export function random(seed){
 let a=hash(String(seed));
 return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
}
export function mix(list,rnd){
 const a=[...list];
 for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}

export function strengthOf(role,e){
 if(!e)return -1;
 if(role===22)return byStyle[e.style]??1;
 return strongWords[role].findIndex(([,words])=>words.includes(e.word))
}
const strengthCache=new Map();
export function strengths(role){
 if(strengthCache.has(role))return strengthCache.get(role);
 const list=role!==22?strongWords[role].map(([name,words])=>({name,words:words.filter(k=>all[k])})):
  styleNames.map((name,i)=>({name,words:[...new Set(Object.keys(sectors).flatMap(k=>situations(k,22)).flat().filter(e=>strengthOf(22,e)===i).map(e=>e.word))]}));
 strengthCache.set(role,list);return list
}

// Zentro bakoitzeko gelak. Santiagon ez dago larrialdietako eszenarik, eta
// pediatria-talderik gabeko zentroetan ez da haurren gelarik erabiltzen.
export function areasOf(site){
 const clinic=['auzoa','odola','familia','ama','ahoa','gizartea','lorategia'];
 if(site.clinic)return centre(site.key).paediatrics?['haurrak',...clinic]:clinic;
 return Object.keys(sectors).filter(k=>!clinic.includes(k)&&k!=='haurrak'&&!(site.code==='sa'&&['larrialdiak','atarian'].includes(k)))
}
const lineOf=(e,role)=>e.sides[role].line;
const idOf=(e,role)=>hash(rooms[e.room][0]+'|'+lineOf(e,role)).toString(36);
// Bisitetako elkarrizketa bakoitzak bere testuingurua darama (`reminder`).
const visitTalk=new Map();
function visitEntries(site){
 const c=centre(site.key);
 if(visitTalk.has(c.key))return visitTalk.get(c.key);
 const list=[];
 for(const v of catalogue)if(compatible(v,c)||!site.clinic&&site.code==='tx'&&v.kinds[0]==='out'){
  const home=compatible(v,c)?c:centre('out');
  for(const e of makeVisit(v.id,home,v.start[0],random(v.id)).story){
   const {paper,document,fork,lift,travel,along,ticket,...talk}=e;
   const goal=talk.sides[talk.people[0]].goal;
   list.push({...talk,reminder:talk.reminder||goal})
  }
 }
 visitTalk.set(c.key,list);return list
}
const banks=new Map();
export function bank(site,role){
 const id=routeId(site,role);
 if(banks.has(id))return banks.get(id);
 const map=new Map(),areas=areasOf(site);
 const add=(key,e)=>{if(!map.has(key))map.set(key,{key,e,zone:rooms[e.room][0],word:e.word,strength:strengthOf(role,e),line:lineOf(e,role)})};
 if(role===2&&!site.clinic)for(const x of scenes)if(areas.includes(rooms[x.room][0]))add('l:'+x.id,asEntry(x));
 // Libreko egoerak, kasuen bi zatiak eta bisitetako elkarrizketak. Galdetzea ere
 // zeregina da: orduan, jokalariak esaldia osatzen du.
 const usable=e=>e&&e.people.includes(role)&&areas.includes(rooms[e.room][0])&&all[e.word];
 for(const area of areas)for(const script of situations(area,role))for(const e of script)if(usable(e))add('s:'+idOf(e,role),e);
 for(const e of visitEntries(site))if(usable(e))add('s:'+idOf(e,role),e);
 banks.set(id,map);return map
}
export const keyOf=(site,role,e)=>{const k=e.short?.scene?'l:'+e.short.scene.id:'s:'+idOf(e,role);return bank(site,role).has(k)?k:''};
// Txandan pertsonaia bera zara: bisitaren erdia gutxienez zurea izan behar da.
const visitLists=new Map();
export function visitsFor(site,role){
 const id=site.key+role;
 if(!visitLists.has(id))visitLists.set(id,catalogue.filter(v=>v.start.includes(role)&&compatible(v,centre(site.key))&&[0,.3,.6,.99].every(n=>{
  const {story}=makeVisit(v.id,centre(site.key),role,()=>n);return story.filter(e=>e.sides[role]).length*2>=story.length
 })));
 return visitLists.get(id)
}

// Egoera: gailu honetan bakarrik.
export const gaps=[1,3,7,16];
const day0=20000;
export function readState(saved,legacy){
 const s=saved&&typeof saved==='object'?saved:{};
 const lv=v=>[0,1,2].includes(v)?v:null;
 const combos={};
 for(const [id,c] of Object.entries(s.combos&&typeof s.combos==='object'?s.combos:{})){
  if(!/^(tx|sa|oz\d+)-(22|[0-5])$/.test(id)||!c||typeof c!=='object')continue;
  const miss={};
  for(const [k,m] of Object.entries(c.miss||{}))if(all[k]&&Number.isFinite(m?.due))miss[k]={due:m.due,box:Math.min(gaps.length-1,Math.max(0,m.box|0)),n:Math.max(1,m.n|0),from:Array.isArray(m.from)?m.from.slice(-8):[]};
  const plan=p=>p&&Number.isFinite(p.day)&&Array.isArray(p.tasks)&&p.tasks.length===3&&p.tasks.every(t=>typeof t?.k==='string')?p:null;
  combos[id]={level:lv(c.level),miss,recent:Array.isArray(c.recent)?c.recent.slice(-60):[],visits:Array.isArray(c.visits)?c.visits:[],plan:plan(c.plan),extra:plan(c.extra),used:Number.isFinite(c.used?.day)&&Array.isArray(c.used.keys)?c.used:null}
 }
 const phrases=[...new Set([].concat(s.phrases||[],legacy?.phrases||[]))].filter(id=>scenes.some(x=>x.id===id));
 return {combos,phrases,level:lv(s.level)??lv(legacy?.level),last:combos[s.last]?s.last:null,
  days:[...new Set((Array.isArray(s.days)?s.days:[]).filter(d=>Number.isInteger(d)&&d>day0))].sort((a,b)=>a-b).slice(-800),
  log:(Array.isArray(s.log)?s.log:[]).filter(r=>r&&typeof r.id==='string'&&Array.isArray(r.words)).slice(-150)}
}
export function combo(state,site,role){
 return state.combos[routeId(site,role)]??={level:null,miss:{},recent:[],visits:[],plan:null,extra:null,used:null}
}
export const levelOf=(state,site,role)=>combo(state,site,role).level??state.level??0;
export function setLevel(state,site,role,n){combo(state,site,role).level=n;state.level=n}
export const dayNumber=date=>Math.floor(Date.parse(date)/86400000);
export const dateOf=day=>new Date(day*86400000).toISOString().slice(0,10);
export function streak(state,today){
 const set=new Set(state.days);let d=set.has(today)?today:today-1,n=0;
 while(set.has(d)){n++;d--}
 return n
}

// Zeregin baten edukia, gordetako gakotik abiatuta.
function drill(site,role,word){
 const who=role===22?21:22;
 const others=mix(strengths(role).flatMap(s=>s.words).filter(k=>k!==word&&all[k]),random('d'+word+role)).filter((k,i,a)=>a.indexOf(k)===i).slice(0,2);
 return exchange(site.clinic?'localPassage':'passage',who,role,'Gogoratu hitza.','Hitz bat ez zait gogoratzen.|«'+all[word].d+'»|Zein da?',word,others[0],others[1],'Irakurri berriro definizioa.','Hori da! Eskerrik asko.',word)
}
export function open(site,role,memory,task){
 const [type,id]=[task.k[0],task.k.slice(2)],strong=e=>strengthOf(role,e);
 const follow=(task.f||[]).map(k=>bank(site,role).get(k)?.e).filter(Boolean);
 if(type==='r'){
  const [round,index]=id.split('.').map(Number),step=stepAt(site,role,round,index);
  if(step.e)return {type:'talk',step,entries:[step.e,...follow],who:step.who,place:step.where,strength:strong(step.e)};
  return {type:step.kind,step,entries:follow,place:step.where,title:step.label,strength:role===22?0:-1}
 }
 if(type==='v'){
  const v=catalogue.find(v=>v.id===id);
  return v&&{type:'visit',visit:id,entries:[],title:v.name,place:v.description,strength:-1}
 }
 const e=type==='d'?all[id]&&drill(site,role,id):bank(site,role).get(task.k)?.e;
 return e&&{type:'talk',entries:[e,...follow],who:e.sides[role].to,place:rooms[e.room][1],strength:strong(e)}
}
const count=s=>s.split(/\s+/).length;
// Irakurtzeko astia: ikasle batek minutuko 80-110 hitz inguru irakurtzen ditu.
function seconds(e,role,level,first){
 const {line,replies,answer}=e.sides[role],options=Array.isArray(replies)?replies.slice(0,level===2?1:level+2):[replies];
 return (count(line)+count(options.join(' '))+count(answer||''))/[1.35,1.6,1.8][level]+7+(first||level===2?13:0)
}
export function estimate(site,role,memory,task,level){
 const o=open(site,role,memory,task);if(!o)return 0;
 if(o.type==='visit')return 150;
 return (o.type==='practice'?70:o.type==='sign'?55:0)+o.entries.reduce((n,e,i)=>n+seconds(e,role,level,!i&&o.type==='talk'),0)
}

// Zentroek edukia partekatzen dute. Egunero, rol bakoitzeko egoera bat zentro bakar
// bati dagokio, eguneko indargunetik hasita. Horrela, bi zentrok ez dute inoiz
// txanda bera.
const dayFocus=(day,extra,role)=>(day+extra+role)%3;
export function ownScene(site,role,day,extra=0){
 const focus=dayFocus(day,extra,role),peers=campuses.filter(s=>s.clinic===site.clinic);
 const lines=new Map();
 for(const s of peers)for(const b of bank(s,role).values())if(!lines.has(b.line))lines.set(b.line,b.strength);
 const order=mix([...lines.keys()].sort(),random([day,extra,role,site.clinic].join('/'))).map((l,i)=>[lines.get(l)===focus?0:1,i,l]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(r=>r[2]);
 const taken=new Set();let own;
 for(const s of peers){
  const here=[...bank(s,role).values()],line=order.find(l=>!taken.has(l)&&here.some(b=>b.line===l));
  taken.add(line);if(s.code===site.code)own=here.find(b=>b.line===line)
 }
 if(own)taken.delete(own.line);
 return {own,others:taken}
}
function plan(state,memory,site,role,day,extra){
 const c=combo(state,site,role),id=routeId(site,role),rnd=random([day,id,extra].join('/'));
 const all=bank(site,role),record=readRoute(memory,site,role),done=doneSteps(record);
 const keysOf=p=>p?p.tasks.flatMap(t=>[t.k,...(t.f||[])]):[];
 // Bezperakoak ez dira errepikatzen, egin gabe geratu baziren ere.
 const before=extra?[...keysOf(c.plan),...c.recent]:[...keysOf(c.plan),...keysOf(c.extra),...c.recent];
 let foreign=new Set();
 // Zenbat eta berriagoa, orduan eta gutxiago itzultzen da.
 const latest=new Set(extra?[...keysOf(c.plan),...(c.used?.day===day?c.used.keys:[])]:[...keysOf(c.plan),...keysOf(c.extra)]);
 const age=k=>{if(latest.has(k))return 16;const i=c.recent.lastIndexOf(k),back=c.recent.length-i;return i<0?0:back<=24?8+(24-back)/4:5-back/20};
 const avoid={has:k=>age(k)>=8},used=new Set(),words=new Set(),tasks=[];
 const focus=dayFocus(day,extra,role);
 const lines=new Set(),put=(t,word,line)=>{tasks.push(t);used.add(t.k);if(word)words.add(word);if(line)lines.add(line)};
 const ranked=(filter=()=>true)=>{
  const list=mix([...all.values()].filter(b=>!used.has(b.key)&&!lines.has(b.line)&&filter(b)),rnd);
  const rank=b=>age(b.key)+(words.has(b.word)?3:waiting.has(b.word)?-2:0)+(b.strength===focus?0:b.strength>=0?1:2);
  return list.map((b,i)=>[rank(b),i,b]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(r=>r[2])
 };
 const waiting=new Set(Object.entries(c.miss).filter(([,m])=>m.due<=day).map(([k])=>k));
 // Huts egindako hitzak beste egoera batean itzultzen dira.
 // Hitz bera, gehienez behin egunean.
 const today=c.used?.day===day?c.used.keys:[];
 const recycle=max=>{
  const due=Object.entries(c.miss).filter(([k,m])=>(extra||m.due<=day)&&!words.has(k)&&!today.includes('w:'+k)).sort((a,b)=>Number(b[1].due===day&&!b[1].box)-Number(a[1].due===day&&!a[1].box)||a[1].due-b[1].due||b[1].n-a[1].n);
  for(const [word,m] of due.slice(0,max)){
   const other=ranked(b=>b.word===word&&!m.from.includes(b.key))[0];
   const again=other&&!avoid.has(other.key);
   put({k:again?other.key:'d:'+word,again:word},word,again?other.line:'')
  }
 };
 const route=max=>{
  let open=[...Array(9).keys()].filter(i=>!done.includes(i)).map(i=>'r:'+record.round+'.'+i).filter(k=>!used.has(k));
  const fresh=open.filter(k=>!before.includes(k));if(!extra||fresh.length)open=fresh;else open=[];
  const from=open.length?(hash(id)+day*3+extra)%open.length:0;
  if(max>0)for(const k of [...open.slice(from),...open.slice(0,from)]){
   const s=stepAt(site,role,record.round,+k.split('.')[1]),line=s.e&&lineOf(s.e,role);
   if(line&&(lines.has(line)||foreign.has(line)))continue;
   put({k},s.e?.word,line);if(!--max)break
  }
 };
 if(extra){
  route(3);
  if(tasks.length<3){
   const list=visitsFor(site,role),next=mix(list.filter(v=>!c.visits.includes(v.id)&&!latest.has('v:'+v.id)),rnd)[0];
   if(next)put({k:'v:'+next.id})
  }
  if(tasks.length<3)recycle(3-tasks.length)
 }else{
  recycle(Math.min(2,waiting.size));
  // Zentro honetako egoera bat, eguneko indargunekoa, eta ibilbideko bi zeregin.
  const {own,others}=ownScene(site,role,day);
  foreign=others;
  if(own&&!avoid.has(own.key)&&!words.has(own.word))put({k:own.key},own.word,own.line);
  route(Math.min(2,3-tasks.length))
 }
 while(tasks.length<3){const b=ranked(b=>!foreign.has(b.line))[0]||ranked()[0];put({k:b.key},b.word,b.line)}
 // Errepasoa ez da inoiz lehena: beste zeregin bat gehiago dirudi.
 if(tasks[0].again)tasks.push(tasks.shift());
 // Osatu elkarrizketak gela berean, hiru eta bost minutu artean geratzeko.
 const level=levelOf(state,site,role),time=()=>tasks.reduce((n,t)=>n+estimate(site,role,memory,t,level),0);
 if(!tasks.some(t=>t.k[0]==='v'))for(let i=0;i<6&&time()<195;i++){
  const t=tasks.filter(t=>(t.f?.length||0)<2).sort((a,b)=>(a.f?.length||0)-(b.f?.length||0)||estimate(site,role,memory,a,level)-estimate(site,role,memory,b,level))[0];
  if(!t)break;
  const o=open(site,role,memory,t),place=o.entries.length?rooms[o.entries[0].room][0]:o.step.zone.key;
  const b=ranked(b=>b.zone===place&&!avoid.has(b.key)&&b.word!==o.entries[0]?.word&&b.line!==(o.entries[0]&&lineOf(o.entries[0],role)))[0]||ranked()[0];
  (t.f??=[]).push(b.key);used.add(b.key);words.add(b.word);lines.add(b.line)
 }
 return {day,x:extra,focus,tasks}
}
const valid=(p,site,role,memory)=>p.tasks.every(t=>{try{return !!open(site,role,memory,t)}catch{return false}});
export function todayPlan(state,memory,site,role,day){
 const c=combo(state,site,role);
 if(c.plan?.day!==day||!valid(c.plan,site,role,memory)){
  // Bederatziak eginda, hurrengo egunean beste itzuli bat hasten da, egoera berriekin.
  if(readRoute(memory,site,role).n===9)advance(memory,site,role);
  c.plan=plan(state,memory,site,role,day,0);c.extra=null}
 return c.plan
}
export function extraPlan(state,memory,site,role,day){
 const c=combo(state,site,role);
 if(c.extra?.day===day&&!isDone(c.extra)&&valid(c.extra,site,role,memory))return c.extra;
 return c.extra=plan(state,memory,site,role,day,(c.extra?.day===day?c.extra.x:0)+1)
}
export const isDone=p=>p.tasks.every(t=>t.done);
export function currentPlan(state,memory,site,role,day){
 const p=todayPlan(state,memory,site,role,day),x=combo(state,site,role).extra;
 return isDone(p)&&x?.day===day&&!isDone(x)&&x.tasks.some(t=>t.done)?x:p
}

// Emaitzak. `missed`: hitza → egoeraren gakoa.
export function addMiss(state,site,role,day,word,key=''){
 if(!all[word])return;
 const m=combo(state,site,role).miss[word]??={due:0,box:0,n:0,from:[]};
 m.box=0;m.due=day+1;m.n++;if(key&&!m.from.includes(key))m.from.push(key)
}
export function finishTask(state,memory,site,role,p,task,{missed=[],words=[],secs=0,titles=''}={}){
 const c=combo(state,site,role);
 if(task.done)return false;
 task.done=1;
 for(const [word,key] of missed)addMiss(state,site,role,p.day,word,key);
 const m=task.again&&c.miss[task.again];
 // Egun berean huts egindakoa edo garaia baino lehen landutakoa ez da aurreratzen.
 if(m&&m.due<=p.day){
  if(m.box+1>=gaps.length)delete c.miss[task.again];
  else{m.box++;m.due=p.day+gaps[m.box]}
 }
 if(c.used?.day!==p.day)c.used={day:p.day,keys:[]};
 c.used.keys.push(task.k,...(task.f||[]),...(task.again?['w:'+task.again]:[]));
 c.recent=[...c.recent,task.k,...(task.f||[])].slice(-60);
 if(task.k[0]==='v'){
  const id=task.k.slice(2);
  // Guztiak eginda daudenean, zerrenda berriro hasten da.
  c.visits=[...c.visits.filter(k=>k!==id),id];
  if(c.visits.length>=visitsFor(site,role).length)c.visits=[id]
 }
 if(task.k[0]==='r'){const [round,i]=task.k.slice(2).split('.').map(Number);complete(memory,site,role,round,i)}
 const id=[routeId(site,role),p.day,p.x].join('/');
 let row=state.log.find(r=>r.id===id);
 if(!row){row={id,day:p.day,code:site.code,role,x:p.x,n:0,words:[],miss:[],secs:0,titles:[]};state.log.push(row);state.log=state.log.slice(-150)}
 row.n++;row.secs+=Math.round(secs);if(titles)row.titles.push(titles);
 row.words=[...new Set([...row.words,...words])];row.miss=[...new Set([...row.miss,...missed.map(([k])=>k)])];
 state.last=routeId(site,role);
 if(isDone(p)&&!p.x&&!state.days.includes(p.day))state.days=[...state.days,p.day].sort((a,b)=>a-b);
 return true
}
export const rowOf=(state,site,role,p)=>state.log.find(r=>r.id===[routeId(site,role),p.day,p.x].join('/'));

// Laguntzak: maila bakoitzak, eta ordu extrak, benetan aldatzen dituzte.
export const aids=(level,extra)=>({options:level===0&&!extra?2:3,build:level===2,word:level===0&&!extra,explain:extra&&level?2:1,decoys:level+Number(!!extra)});
const tidy=s=>s.replace(/[.,;:]+$/,'');
const bare=s=>s.replace(/[.,;:]+(?=\s|$)/g,'');
export function chunks(sentence){
 const list=sentence.split(/\s+/).filter(Boolean),n=Math.min(6,list.length);
 if(list.length<3)return null;
 const out=[];let at=0;
 for(let i=0;i<n;i++){const k=Math.ceil((list.length-at)/(n-i));out.push(tidy(list.slice(at,at+k).join(' ')));at+=k}
 return out
}
export function decoys(right,wrong,n){
 const own=new Set(bare(right).toLowerCase().split(/\s+/));
 const score=s=>Math.max(...[...own].map(o=>{let k=0;while(k<s.length&&o[k]===s[k])k++;return k<o.length||k<s.length?k/Math.max(o.length,s.length):0}));
 return [...new Set(wrong.flatMap(s=>bare(s).split(/\s+/)))].filter(s=>s.length>2&&!own.has(s.toLowerCase()))
  .map(s=>[score(s.toLowerCase()),s]).sort((a,b)=>b[0]-a[0]).slice(0,n).map(r=>r[1])
}
// Solasaldiaren txanda bat. Lehen urratsa erantzutea da; bigarrena, esandakoa osatzea.
export function turnFor(e,role,a,rnd=Math.random,recall=true){
 const side=e.sides[role],list=Array.isArray(side.replies),x=e.short?.scene;
 const right=list?side.replies[0]:side.replies.split('|').join(' '),wrong=list?side.replies.slice(1):[];
 const own=x&&a.build?x.zati:!list?side.replies.split('|').map(tidy):chunks(right);
 const build=!list||a.build&&!!own;
 let options=[0,1,2];
 if(a.options===2){
  // Bi aukerarekin, luzera antzekoena duena gelditzen da: luzerak ez du erantzuna salatu behar.
  const [near]=x?[1]:[1,2].sort((i,j)=>Math.abs(side.replies[i]?.length-right.length)-Math.abs(side.replies[j]?.length-right.length));
  options=[0,near]
 }
 const extra=x&&a.build?x.amu:list?decoys(right,wrong,a.decoys):[];
 return {e,role,list,right,answers:list?side.replies:null,beat:build?'build':'pick',options:list?mix(options,rnd):[],tried:[],misses:0,last:null,note:'',
  own,parts:own?mix([...own,...(build&&!list?[]:extra)].map((text,i)=>({i,text})),rnd):[],placed:[],recall:!build&&recall&&!!own}
}
export function check(turn){
 const said=turn.placed.map(i=>turn.parts.find(p=>p.i===i).text),want=turn.own;
 if(said.join(' ')===want.join(' '))return 'ok';
 return [...said].sort().join('|')===[...want].sort().join('|')?'order':'wrong'
}
