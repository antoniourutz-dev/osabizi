import {strict as assert} from 'node:assert';
import {campuses} from '../dist/zentroak.mjs';
import {cast,original,setTeam,localNames} from '../dist/actors.mjs';
import {dictionary} from '../dist/words.mjs';
import {extraWords} from '../dist/txanda.mjs';
import {itzulpenak} from '../dist/itzulpenak.mjs';
import {readRoute,routeId,stepAt} from '../dist/bidea.mjs';
import {rooms} from '../dist/visits.mjs';
import {localizer,table as nameTable,leadName} from '../dist/izenak.mjs';
import * as E from '../dist/eguna.mjs';

const roles=[22,0,1,2,3,4,5],words={...dictionary,...extraWords};
const site=code=>campuses.find(s=>s.code===code);
const keys=p=>p.tasks.map(t=>t.k),every=p=>p.tasks.flatMap(t=>[t.k,...(t.f||[])]);
for(const k of Object.keys(words))assert(itzulpenak[k],'Itzulpena falta da: '+k);

// 1. One table of names, the same in every session.
const table=()=>campuses.map(s=>{setTeam(s.index);return [s.name,...cast.map(c=>c[0])].join()}).join('\n');
const names=table();setTeam(0);campuses.slice().reverse().forEach(s=>setTeam(s.index));assert.equal(table(),names);
const who=(code,role)=>{setTeam(site(code).index);return cast[role][0]};
const code=name=>campuses.find(s=>s.name===name).code;
for(const [n,r,expected] of [['Habana-Kuba',1,'Iñaut'],['Olarizu',1,'Andoni'],['Santiago',1,'June'],['Habana-Kuba',2,'Maddalen'],['Txagorritxu',2,'Leire'],['Santiago',2,'Gorka']])assert.equal(who(code(n),r),expected);
for(const s of campuses)assert.equal(who(s.code,22),'Eneko');
assert.deepEqual(roles.map(r=>who(code('Aranbizkarra-2'),r)),['Eneko','Ibon','Idoia','Maite','Gari','Amagoia','Martxel']);

for(const {site:s,names} of nameTable()){setTeam(s.index);for(const [r,n] of Object.entries(names))assert.equal(cast[r][0],n)}

// 2. Every task names only people of its own centre, and naming twice changes nothing.
const outsiders=new Set(original.map(c=>c[0])),twice=new Set(),adapt=localizer();let texts=0;
for(const s of campuses){
 setTeam(s.index);
 const here=new Set(cast.map(c=>c[0]));
 for(const role of roles)for(const b of E.bank(s,role).values()){
  const side=b.e.sides[role];
  for(const raw of [side.line,side.answer,side.hint,b.e.reminder,...[].concat(side.replies)].filter(Boolean)){
   const text=localNames(raw);texts++;
   if(localNames(text)!==text)twice.add(s.name+' · '+text);
   // The page may look at a text again, as when it reports its own change.
   const node={nodeType:3,data:raw};adapt(node);adapt(node);adapt(node);assert.equal(node.data,text);
   if(s.index)for(const w of text.match(/\p{L}+/gu)||[])if(outsiders.has(w)&&!here.has(w)&&w!=='Nora')assert.fail(s.name+' · '+w+' · '+text)
  }
  assert(cast[side.to]);assert(rooms[b.e.room]);assert(words[b.word],b.word)
 }
}

// 3. A shift for each of the 119 combinations.
const today=E.dayNumber('2027-01-04');
let shortest=Infinity,longest=0,sum=0,shifts=0;
const daily=new Map();
for(const s of campuses)for(const role of roles){
 const state=E.readState(),memory={},p=E.todayPlan(state,memory,s,role,today);
 assert.equal(p.tasks.length,3);assert.equal(new Set(every(p)).size,every(p).length);
 // Leaving and returning gives the same shift, also after a reload.
 const saved=JSON.parse(JSON.stringify(state)),again=E.todayPlan(E.readState(saved),memory,s,role,today);
 assert.deepEqual(again,p);
 assert.deepEqual(E.todayPlan(E.readState(),{},s,role,today),p,'Same seed, same shift');
 daily.set(routeId(s,role),keys(p).join()+'@'+s.code);
 for(const level of [0,1,2]){
  const fresh=E.readState();E.setLevel(fresh,s,role,level);
  const q=E.todayPlan(fresh,{},s,role,today),secs=q.tasks.reduce((n,t)=>n+E.estimate(s,role,{},t,level),0);
  shortest=Math.min(shortest,secs);longest=Math.max(longest,secs);sum+=secs;shifts++;
  assert(secs>=170&&secs<=305,[s.code,role,level,Math.round(secs)].join())
 }
}
// Different centre or role, different tasks. Compare what is asked, not the key.
const lines=(s,role,p)=>p.tasks.map(t=>{const o=E.open(s,role,{},t);return o.type==='talk'?o.entries[0].sides[role].line:o.title+o.place}).sort().join('|');
let clashes=0;
for(let day=today;day<today+30;day++){
 const sets=new Map();
 for(const s of campuses)for(const role of roles){
  const k=role+'/'+lines(s,role,E.todayPlan(E.readState(),{},s,role,day));
  if(sets.has(k)){clashes++;console.log('same',day-today,sets.get(k),s.code,role)}sets.set(k,s.code)
 }
}
assert.equal(clashes,0);

// 4. Forty days: progress, failed words, streak, extra shifts.
let extras=0,recycled=0,visits=0;
for(const [c,role] of [['oz6',1],['tx',2],['sa',2],['oz4',4],['oz13',0],['tx',5],['oz10',22],['oz1',3]]){
 const s=site(c);let state=E.readState(),memory={},yesterday=[],failed=null;
 for(let day=today;day<today+40;day++){
  const p=E.todayPlan(state,memory,s,role,day),due=Object.keys(E.combo(state,s,role).miss).filter(k=>E.combo(state,s,role).miss[k].due<=day);
  assert(!keys(p).some(k=>yesterday.includes(k)),c+role+' repeats yesterday');
  if(failed)assert(p.tasks.some(t=>t.again===failed)||due.length>3,'A word failed yesterday returns today: '+failed);
  if(due.length)assert(p.tasks.some(t=>t.again));
  for(const t of p.tasks.filter(t=>t.again)){recycled++;const o=E.open(s,role,memory,t);assert.equal(o.entries[0].word,t.again)}
  failed=null;yesterday=keys(p);
  for(const [i,t] of p.tasks.entries()){
   const o=E.open(s,role,memory,t),e=o.entries[0];
   const missed=day%3===0&&i===0&&e?[[e.word,E.keyOf(s,role,e)]]:[];if(missed.length)failed=e.word;
   assert.equal(E.finishTask(state,memory,s,role,p,t,{missed,words:e?[e.word]:[],secs:61.4,title:'x'}),true);
   assert.equal(E.finishTask(state,memory,s,role,p,t,{}),false,'A task never counts twice');
  }
  assert(E.isDone(p));assert.equal(E.streak(state,day),day-today+1);
  assert.equal(readRoute(memory,s,role).n<=9,true);
  const before=new Set(every(p));
  for(let x=1;x<=(day%4?0:3);x++){
   const q=E.extraPlan(state,memory,s,role,day);assert.equal(q.x,x);
   assert(!every(q).some(k=>before.has(k)&&k[0]!=='d'),c+role+' extra repeats today '+every(q).filter(k=>before.has(k)));
   every(q).forEach(k=>before.add(k));
   const undone=9-readRoute(memory,s,role).n;
   if(undone>=3)assert(keys(q).every(k=>k[0]==='r'),'The nine tasks come first');
   else if(E.visitsFor(s,role).length>4)assert(keys(q).some(k=>k[0]==='v'),c+role+' '+keys(q));
   q.tasks.forEach(t=>{if(t.k[0]==='v')visits++;E.finishTask(state,memory,s,role,q,t,{secs:50})});extras++
  }
  state=E.readState(JSON.parse(JSON.stringify(state)));memory=JSON.parse(JSON.stringify(memory))
 }
 assert(readRoute(memory,s,role).round>=3,'A new lap opens the day after the nine tasks');
 assert.equal(new Set(state.log.map(r=>r.id)).size,state.log.length);
 assert.equal(E.streak(state,today+40),40);assert.equal(E.streak(state,today+41),0);
}
// Progress never crosses between centres or roles, and old saves keep theirs.
{
 const state=E.readState(),memory={routes:{'oz6-1':{n:4,round:0,stars:['min'],break:false}}},a=site('oz6'),b=site('oz10');
 const p=E.todayPlan(state,memory,a,1,today);assert(p.tasks.every(t=>+t.k.split('.')[1]>3||t.k[0]!=='r'));
 p.tasks.forEach(t=>E.finishTask(state,memory,a,1,p,t));
 assert.equal(readRoute(memory,a,1).n,4+keys(p).filter(k=>k[0]==="r").length);assert(keys(p).filter(k=>k[0]==="r").length>=2);assert.equal(readRoute(memory,b,1).n,0);assert.equal(readRoute(memory,a,2).n,0);
 assert.deepEqual(readRoute(memory,a,1).stars,['min'])
}
for(const bad of [null,3,'x',{combos:{'tx-9':{},'tx-2':{plan:{day:1,tasks:[]},miss:{zz:{due:1},min:{due:'a'}}}},days:['a',-1],log:[1]}]){const s=E.readState(bad);E.todayPlan(s,{},site('tx'),2,today)}

// 5. Levels change what the player has to do.
let built=0;
for(const s of [site('tx'),site('oz6')])for(const role of roles)for(const b of E.bank(s,role).values()){
 const t=level=>E.turnFor(b.e,role,E.aids(level,0),Math.random);
 const pick=Array.isArray(b.e.sides[role].replies);
 assert.equal(t(0).options.length,pick?2:0);assert.equal(t(1).options.length,pick?3:0);
 if(!pick)assert.equal(t(0).beat,'build');
 const last=t(2);if(last.beat==='build'){
  built++;assert(last.parts.length>=last.own.length);
  last.placed=last.own.map((_,i)=>i);assert.equal(E.check(last),'ok');
  last.placed.reverse();assert(['order','ok'].includes(E.check(last)));
  if(last.parts.length>last.own.length){last.placed=[...last.own.keys()].slice(1).concat(last.own.length);assert.equal(E.check(last),'wrong')}
 }
}
assert.equal(E.aids(0,1).options,3);assert.equal(E.aids(0,1).word,false);assert(E.aids(1,1).explain>E.aids(1,0).explain);
for(const role of roles){const s=E.strengths(role);assert.equal(s.length,3);assert(s.every(x=>x.words.length>=3),role+' '+s.map(x=>x.words.length))}
console.log({combinations:daily.size,texts,seconds:[Math.round(shortest),Math.round(sum/shifts),Math.round(longest)],extras,recycled,visits,built,ambiguous:twice.size});assert(twice.size>0,'The ambiguous names that need the localizer are gone')
