import {strict as assert} from 'node:assert';
import {stroll} from '../dist/stroll.mjs';
import {sectors,arrivalPoint,sectorAt} from '../dist/wings.mjs';
import {notices} from '../dist/errotuluak.mjs';
import {situations} from '../dist/rounds.mjs';
import {styles} from '../dist/esaldiak.mjs';
import {canVisit,approachPlayer,closeBy,phraseKey} from '../dist/lankideak.mjs';
import {populate,activity,errands} from '../dist/routine.mjs';
import {setMap,walkable,canReach} from '../dist/map.mjs';
import {dictionary} from '../dist/words.mjs';
import {icon} from '../dist/icons.mjs';

let seed=17;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const samples=new Set(),people=new Set(),format={},all=new Set();
for(const zone of Object.values(sectors)){
 setMap(zone.id);
 const team=new Set();
 for(const [e] of situations(zone.key,22)){
  const key=phraseKey(e);assert(!all.has(key));all.add(key);
  const crowd=populate(zone.id,22,arrivalPoint(zone.key));
  const me=crowd[22],worker=crowd[e.people[0]];
  assert(canVisit(worker,zone),key);
  const loc=[worker.x,worker.z];
  assert(approachPlayer(worker,me,crowd),key);
  assert.deepEqual(loc,[worker.x,worker.z],'A visitor must start where they work');
  let last=worker;
  for(const [x,z] of worker.steps){assert(canReach(last,{x,z}),key);last={x,z}}
  assert(closeBy(last,me),key);
  if(!e.style)continue;
  assert(styles[e.style]&&dictionary[e.word]&&e.sides[22].hint);
  assert(new Set(e.sides[22].replies).size===3&&e.sides[22].replies[0]===e.a);
  assert(e.sides[e.people[0]].replies.split('|').length>=3);
  assert(!samples.has(e.q));samples.add(e.q);
  team.add(worker.id);people.add(worker.id);
  format[e.style]=(format[e.style]||0)+1
 }
 assert(team.size>=2,zone.key)
}
assert.equal(samples.size,50);assert.equal(people.size,25);assert.equal(all.size,113);

const noop=()=>'';
function el(){return {classList:{add(){},remove(){}},style:{},firstElementChild:{style:{}},lastChild:{style:{}},
 querySelector:()=>({}),getBoundingClientRect:()=>({top:665,bottom:63}),contains:()=>false,replaceChildren(){},insertAdjacentHTML(){}}}
global.document={getElementById:el};
function trial(floor,memory={},reduced=false){
 let clock=0,txt='',title='',talk=null,roster=[],hero=null,previous={};
 const inner={scrollTop:0},strip={};
 const sheet={open:false,dataset:{},close(){this.open=false},querySelector:q=>q==='.inside'?inner:strip,getBoundingClientRect:()=>({top:279,left:10})};
 const panel=el(),held=new Set();
 const walk=stroll({
  memory,sheet,panel,held,ico:icon,save:noop,portrait:noop,utility:noop,player:el(),utilities:el(),pins:el(),square:noop,changed:noop,learn:noop,seen:new Set(),
  act:(cmd,body,cls,attrs)=>'<button data-cmd="'+cmd+'" class="'+cls+'" '+(attrs||'')+'>'+body+'</button>',
  reduced:()=>reduced,ambulance:{naturalWidth:80,decode:async()=>{}},notify:msg=>assert.fail(msg),
  show:(h,html,kind)=>{title=h;txt=html;sheet.open=true;sheet.dataset.view=kind;strip.innerHTML=walk.visitorStrip();inner.scrollTop=0},
  stage:{w:390,h:844,scale:45,point:()=>[150,130],camera:noop,setRoom:async()=>{previous={}},render:(crowd,id)=>{
   roster=crowd;hero=crowd.find(p=>p.id===id);
   for(const a of crowd){
    assert(walkable(a.x,a.z),'Invalid point '+[a.id,a.x,a.z]);
    const old=previous[a.id];
    if(!reduced&&old&&id===22&&a.id!==22)assert(Math.hypot(old.x-a.x,old.z-a.z)<.36,'Discontinuous walk '+[a.id,a.x,a.z]);
    previous[a.id]={x:a.x,z:a.z}
   }
  }},
  talk:(e,all,id)=>{assert(!sheet.open);assert.equal(id,22);talk=e;assert(closeBy(all[e.people[0]],all[22]))}
 },22,floor);
 const step=async(n=1)=>{for(let i=0;i<n;i++){walk.draw(.08,clock+=.08);await Promise.resolve()}};
 const wait=async(test,key,n=600)=>{for(let i=0;i<n&&!test();i++)await step();assert(test(),key+' '+[walk.floor,hero?.x,hero?.z,walk.current?.q,title])};
 const cmd=(key,val)=>walk.command(key,val);
 const reply=desired=>{
  const choices=Array.from(txt.matchAll(/wproof:(\d)"[^>]*><b>.<\/b><span>([^<]*)<\/span>/g),m=>m[2]);
  const index=choices.indexOf(desired);assert(index>=0,desired+' '+choices);cmd('wproof',String(index))
 };
 const api={walk,step,wait,cmd,reply,held,inner,strip,sheet,panel,memory,
  get partner(){return roster.find(p=>p.id===walk.current?.people[0])},get speech(){return talk},
  get pos(){return [hero.x,hero.z]},get txt(){return txt},get title(){return title}};
 walk.start();return api
}
let proofWalks=0,walked=0;
for(const t of Object.values(notices)){
 const zone=t.zone;
 const a=trial(['auzoan','auzob','auzoc'].includes(zone.id)?'auzoan':'behea');
 await a.step(3);a.cmd('wread',t.key);
 await a.wait(()=>a.walk.reviewing,t.key);
 assert.equal(a.title,'Eneko · '+t.type);
 const pos=a.pos;assert.equal(sectorAt(a.walk.floor,pos[0]),zone);
 a.reply(t.printed===t.answer?'Dagoen bezala utzi':t.answer);
 a.reply(t.reasons[1]);
 assert(a.txt.includes('disabled'));
 const original=a.txt;a.inner.scrollTop=102;
 await a.step(80);assert(!a.walk.current);assert(a.walk.visitorStrip().includes('wask'));
 a.cmd('wask');
 await a.wait(()=>!!a.walk.current,t.key+' request',120);
 const worker=a.partner,origin=[worker.x,worker.z];
 await a.wait(()=>a.walk.waiting,t.key+' arrival',180);
 assert.deepEqual(a.pos,pos);assert.equal(a.txt,original);
 assert.equal(a.speech,null);assert(a.strip.innerHTML.includes('wlisten'));
 if(Math.hypot(worker.x-origin[0],worker.z-origin[1])>.1)walked++;
 const e=a.walk.current;
 assert.equal(e.people[0],worker.id);
 a.cmd('wlisten');assert.equal(a.speech,e);
 a.walk.resume(true);assert(a.walk.reviewing&&a.sheet.open);
 assert.equal(a.inner.scrollTop,102);
 assert.equal(a.txt,original);assert.equal(a.memory.phrases[0],phraseKey(e));
 a.reply(t.reasons[0]);assert.equal(a.memory.audited[t.key],1);
 await a.step(180);
 assert(!a.walk.current);assert(!worker.task);assert(!worker.absent);
 assert.deepEqual(a.pos,pos);a.sheet.close();
 a.cmd('wphrases');assert(a.txt.includes(e.a)&&a.txt.includes(e.sides[22].hint));
 a.walk.end();proofWalks++
}
assert(walked>=34);
for(const first of ['behea','auzoan']){
 const a=trial(first);
 await a.step(5);const origin=a.pos;
 await a.step(125);assert(!a.walk.current);
 a.cmd('wask');await a.wait(()=>a.walk.waiting,'initial approach');
 assert.deepEqual(a.pos,origin);
 const e=a.walk.current,p=a.partner;
 a.cmd('wlater');assert(!p.task&&!a.walk.current);
 await a.step(100);assert(!a.walk.current);
 await a.step(180);assert(!a.walk.current);a.cmd('wask');
 await a.wait(()=>a.walk.waiting,'later approach');
 assert.notEqual(a.walk.current,e);
 a.cmd('wmeet');assert(a.speech);a.walk.resume(true);
 const memory=JSON.parse(JSON.stringify(a.memory));a.walk.end();
 const next=trial(first,memory,true);await next.step(4);
 next.cmd('wphrases');assert(next.txt.includes(a.speech.a));next.sheet.close();
 await next.step(95);assert(!next.walk.current);next.cmd('wask');
 await next.wait(()=>next.walk.waiting,'reduced motion');
 next.cmd('wprofile','1');await next.step(25);
 assert.equal(next.walk.job,1);assert(!next.walk.reviewing);assert(!next.walk.visitorStrip().includes('wlisten'));
 next.walk.end()
}
// A staff member already en route should not cancel a manual walk or
// follow the player into a different department.
for(const [first,other] of [['behea','larrialdiak'],['auzoan','haurrak']]){
 const a=trial(first);
 await a.step(3);a.cmd('wask');await a.wait(()=>a.walk.current,'first visitor');
 const person=a.partner;
 assert(person.task);
 a.cmd('wmeet');a.held.add('ArrowRight');await a.step(9);a.held.clear();
 await a.step(2);const pause=a.pos;
 await a.wait(()=>a.walk.waiting,'new place');
 assert.deepEqual(a.pos,pause);
 assert(!a.speech);
 a.cmd('wgo',other);
 assert(!person.task);
 await a.wait(()=>Math.hypot(...a.pos.map((v,i)=>v-arrivalPoint(other)[i]))<.01,'arrived');
 assert(!a.walk.current);a.cmd('wask');
 await a.wait(()=>a.walk.waiting,'new area');
 assert.equal(a.walk.floor,sectors[other].id);assert.deepEqual(a.pos,arrivalPoint(other));
 const next=a.partner;
 assert.equal(sectorAt(first,next.x),sectors[other]);
 assert(!a.speech);a.cmd('wprofile','2');
 assert(!next.task);a.walk.end()
}
let chats=0;
for(const [floor,rows] of Object.entries(errands)){
 setMap(floor);
 for(const [a,b] of rows){
  for(const present of [true,false]){
   const actors=populate(floor,22,[0,3.8]),speaker=actors[a],partner=actors[b];
   for(const p of actors)p.delay=p===speaker?0:100;
   const start=[speaker.x,speaker.z];partner.absent=!present;
   let heard=0;
   for(let i=0;i<460;i++){
    activity(actors,.08,actors[22],null,false,(from,to,line,reply)=>{
     assert(from===speaker&&to===partner&&line&&reply);
     assert(Math.hypot(from.x-to.x,from.z-to.z)<=2.65);
     assert(!from.steps.length&&!to.steps.length);
     heard++;chats++
    });
    assert(walkable(speaker.x,speaker.z))
   }
   assert.equal(heard,present?1:0,[floor,a,b,'chat']);
   assert.deepEqual([speaker.x,speaker.z],start,[floor,a,b,'home'])
  }
 }
}
assert.equal(chats,17);
console.log({proofWalks,walked,forms:format,staff:people.size,total:all.size,chats});
console.log('Verified opt-in consultations, no teleports, visitor return, deferral, job changes, reduced motion and cross-session notebook.');
