import {strict as assert} from 'node:assert';
import {stroll} from '../dist/stroll.mjs';
import {model} from '../dist/actors.mjs';
import {rooms} from '../dist/visits.mjs';
import {sectors,arrivalPoint,sectorAt,landing} from '../dist/wings.mjs';
import {situations} from '../dist/rounds.mjs';
import {populate,release,activity} from '../dist/routine.mjs';
import {setMap,walkable,canReach} from '../dist/map.mjs';
import {approachPlayer,closeBy,chooseEncounter,rememberArrival,publicVoice,localCaller} from '../dist/lankideak.mjs';

let seed=601;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const mark=model(22).filter(part=>part[6]==='192d89');
assert(mark.length>=13);
assert(mark.every(([x,y,z,w,h,d,,,joint])=>x-w/2>=-.188&&x+w/2<=-.062&&z-d/2>.224&&joint==='body'));
assert.equal(Math.round(mark.reduce((n,p)=>n+p[1],0)/mark.length*10),9);

const fresh=new Set(),zones=new Set(),voices={},openings=new Set();
let pairs=0,paths=0;
for(const z of Object.values(sectors)){
 setMap(z.id);
 for(let role=0;role<6;role++){
  const label=z.key+'-'+role;
  const people=populate(z.id,role,arrivalPoint(z.key)),me=people[role];
  const options=situations(z.key,role);
  for(const [e] of options){
   if(e.encounter){fresh.add(e.q);zones.add(z.key)}
   if(!localCaller(e,people,me,z))continue;
   (voices[role]??=new Set()).add(publicVoice(e.people[0])?'patient':'staff')
  }
  const memory={};
  const scene=chooseEncounter(z,people,me,memory,-1,{first:true});
  assert(scene,label+' needs a local visitor');
  const [e]=scene,who=people[e.people[0]],pos=[me.x,me.z],origin=[who.x,who.z];
  assert.equal(e.people[1],role);
  assert.equal(sectorAt(z.id,who.x),z);
  assert(approachPlayer(who,me,people),label);
  assert.deepEqual([who.x,who.z],origin);
  assert.deepEqual(memory,{});
  let old=who;
  for(const [x,z] of who.steps){assert(canReach(old,{x,z}),label);old={x,z};paths++}
  for(let n=0;n<160&&who.steps.length;n++)activity(people,.08,me,null,false);
  assert(closeBy(who,me),label);
  assert.deepEqual([me.x,me.z],pos);
  rememberArrival(z,scene,memory,role);
  assert.deepEqual(memory[label],[options.indexOf(scene)]);
  assert(!memory.phrases&&!(z.key+'-22' in memory));
  release(people,who);
  for(let n=0;n<240&&who.returning;n++)activity(people,.08,me,null,false);
  assert(!who.returning&&!who.task&&!who.absent,label+' should resume work');
  pairs++
 }
}
assert.equal(pairs,114);
assert.equal(zones.size,19);
assert.equal(fresh.size,70);
for(let id=0;id<=5;id++)assert.equal(voices[id].size,2);

// A visitor stays on the public side when Maialen is actually behind the desk.
for(const key of ['ospitalea','auzoa']){
 const s=sectors[key];
 setMap(s.id);
 const all=populate(s.id,4,[s.x-5.58,-2.62]),me=all[4],p=all[6];
 assert(approachPlayer(p,me,all));
 for(let n=0;n<180&&p.steps.length;n++){
  activity(all,.08,me,null,false);
  assert(p.z>-.5&&walkable(p.x,p.z))
 }
 assert(closeBy(p,me))
}

const noop=()=>'';
const el=()=>({classList:{add(){},remove(){}},style:{},firstElementChild:{style:{}},lastChild:{style:{}},
 querySelector:()=>({}),getBoundingClientRect:()=>({top:670,bottom:63}),contains:()=>false,replaceChildren(){},insertAdjacentHTML(){}});
global.document={getElementById:el};
function trial(floor,job,memory={},reduced=false){
 let clock=0,cast=[],hero,talk,positions={},companion=null;
 const panel=el(),held=new Set();
 const walk=stroll({
  memory,panel,held,ico:noop,portrait:noop,save:noop,utility:noop,player:el(),utilities:el(),pins:el(),square:noop,changed:noop,learn:noop,seen:new Set(),
  act:(cmd,body)=>cmd+' '+body,sheet:{close:noop},show:noop,reduced:()=>reduced,ambulance:{naturalWidth:80,decode:async()=>{}},notify:msg=>assert.fail(msg),
  stage:{w:390,h:844,scale:45,point:()=>[150,130],camera:noop,setRoom:async()=>{positions={}},render:(crowd,id)=>{
   cast=crowd;hero=crowd.find(p=>p.id===id);
   for(const a of crowd){
    assert(walkable(a.x,a.z),'Invalid point '+[floor,job,a.id,a.x,a.z]);
    const old=positions[a.id];
    const speed=a.id===companion?5.08:1.88; // An accompanying patient keeps up with the player.
    if(old&&id!==a.id&&a.task)assert(Math.hypot(old.x-a.x,old.z-a.z)<=speed*.08+.001,'Jump '+[floor,job,a.id,old.x,old.z,a.x,a.z,walk.current?.q]);
    positions[a.id]={x:a.x,z:a.z}
   }
  }},
  talk:(e,all,id)=>{talk=e;assert.equal(id,walk.job);assert(e.sides[id])}
 },job,floor);
 const step=async(n=1)=>{for(let i=0;i<n;i++){walk.draw(.08,clock+=.08);await Promise.resolve()}};
 const wait=async(test,key,n=500)=>{for(let i=0;i<n&&!test();i++)await step();assert(test(),key+' '+[job,walk.floor,hero?.x,hero?.z,walk.current?.q])};
 const cmd=(key,val)=>walk.command(key,val);
 walk.start();
 return {walk,step,wait,cmd,panel,held,memory,reply(){
   const partner=talk.sides[walk.job].to;
   companion=talk.travel==='together'||walk.job===3&&[0,6].includes(partner)?partner:null;
   talk=null;walk.resume(true)
  },
  get other(){return cast.find(p=>p.id===walk.current?.people[0])},get speech(){return talk},get pos(){return [hero.x,hero.z]}}
}
for(const [floor,key,next] of [['behea','ospitalea','larrialdiak'],['auzoan','auzoa','haurrak']]){
 for(let role=0;role<6;role++){
  const memory={};
  const firstVoices=[];
  for(const quiet of (role===0?[false,true,false]:[false,true])){
   const t=trial(floor,role,memory,quiet);
   await t.wait(()=>t.walk.current,'Start');
   const e=t.walk.current,p=t.other;
   assert.equal(e.people[1],role);assert(p.task);
   firstVoices.push(publicVoice(p.id));
   assert(!openings.has(e.q),e.q);openings.add(e.q);
   if(!t.walk.waiting)assert(!memory[key+'-'+role]?.includes(situations(key,role).findIndex(s=>s[0]===e)));
   if(!quiet)t.cmd('wmeet');
   else{
    await t.wait(()=>t.walk.waiting,'Invitation');
    assert(!t.speech);
    assert(t.panel.innerHTML.includes('wlater')&&t.panel.innerHTML.includes('wmeet'));
    t.cmd('wmeet')
   }
   await t.wait(()=>t.speech,'Initial dialogue');
   assert.deepEqual(t.pos,landing(floor));assert.equal(t.speech,e);
   assert(memory[key+'-'+role]?.length);
   t.reply();
   assert(!memory.phrases);
   if(e.travel==='ahead'){
    assert(p.task&&p.steps.length);
    await t.wait(()=>!p.steps.length,'The patient goes ahead to wait by the room');
    assert.equal(sectorAt(t.walk.floor,p.x).key,role===2?'odola':'familia');
    assert.deepEqual(t.pos,landing(floor));assert(!p.returning)
   }
   if(e.travel==='together')assert(p.task&&!p.returning);
   assert(t.panel.innerHTML.includes('wmeet')&&t.panel.innerHTML.includes('Joan'));
   t.cmd('wmeet');await t.wait(()=>t.speech,'Handover');
   assert.equal(sectorAt(t.walk.floor,t.pos[0]).key,rooms[t.speech.room][0]);
   t.reply();t.walk.end()
  }
  if(role)assert.notEqual(firstVoices[0],firstVoices[1],[floor,role,'alternate staff and patient']);
  const t=trial(floor,role);
  await t.wait(()=>t.walk.current,'Early contact');
  const person=t.other;
  t.cmd('wmeet');t.held.add('ArrowRight');await t.step(6);t.held.clear();await t.step(2);
  const pause=t.pos;await t.wait(()=>t.walk.waiting,'Replanned route');
  assert.deepEqual(t.pos,pause);
  assert(!t.speech);
  t.cmd('wlater');assert(!person.task);assert(!t.walk.current);
  await t.step(46);assert(!t.walk.current);
  t.cmd('wgo',next);
  await t.wait(()=>t.walk.current&&t.walk.current.people.includes(role),'Other service');
  assert.equal(t.walk.floor,sectors[next].id);
  assert.deepEqual(t.pos,arrivalPoint(next));
  const other=t.other;
  t.cmd('wprofile',String((role+1)%6));
  if(other)assert(!other.task);
  await t.wait(()=>t.walk.current,'Job change');
  assert(t.walk.current.people.includes((role+1)%6));
  assert.equal(t.walk.visitorStrip(),'');
  assert(!t.speech);
  t.walk.end()
 }
}
console.log({jobsAndAreas:pairs,newPrompts:fresh.size,areas:zones.size,entranceDuties:openings.size,pathSegments:paths});
console.log('Verified both voices, desk boundaries, deferral, role changes, arrival, return, handovers, reduced motion and the blue e.');
