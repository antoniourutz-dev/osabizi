import {strict as assert} from 'node:assert';
import {existsSync} from 'node:fs';
import {plans,sectors,sectorAt,linkTo,arrivalPoint,landing} from '../dist/wings.mjs';
import {stroll,populate,targetPoint,stationPerson} from '../dist/stroll.mjs';
import {setMap,route,approach,walkable,canReach,move} from '../dist/map.mjs';
import {jobsList,deskPosition} from '../dist/routine.mjs';
import {onFloor} from '../dist/life.mjs';
import {rooms} from '../dist/visits.mjs';
import {dictionary} from '../dist/words.mjs';
import {deal,situations} from '../dist/rounds.mjs';

let roles=0,assignments=0,connections=0,paths=0;
const unique=new Set(),words=new Set(),visits=new Set(),links=new Set();
function checkPath(a,t,all,key){
 assert(walkable(a.x,a.z)&&walkable(...t),key+' invalid position '+[a.x,a.z,t]);
 const pts=route(a,t,all);
 assert(pts.length,key+' unreachable '+[a.x,a.z,t]);
 let prev=a;
 for(const [x,z] of pts){
   assert(canReach(prev,{x,z}),key+' blocked leg '+[prev.x,prev.z,x,z]);prev={x,z}
 }
 assert.deepEqual(pts.at(-1),t);
 paths++
}
for(const p of Object.values(plans)){
 for(const suffix of ['.webp','-z.png'])assert(existsSync('dist/art/'+p.id+suffix));
 setMap(p.id);
 const starts=[landing(p.id),...p.edges.map(d=>landing(p.id,d))];
 for(const start of starts){
  const crowd=populate(p.id,0,start);
  for(const a of onFloor(crowd))assert(a.sitting||walkable(a.x,a.z),p.id+' '+a.id);
  for(const pt of [...p.edges.map(e=>e.pos),...p.row.map(s=>arrivalPoint(s.key))])checkPath(crowd[0],pt,onFloor(crowd),p.id)
 }
 for(const floor of Object.keys(plans)){
  let pos=p.id,n=0;
  while(pos!==floor){
   const {next,door,back}=linkTo(pos,floor);
   assert(door&&back&&next&&++n<4);pos=next
  }
  connections++
 }
 for(const zone of p.row){
  assert.equal(sectorAt(p.id,arrivalPoint(zone.key)[0]),zone);
  for(const role of jobsList){
   roles++;const memory={},list=situations(zone.key,role);
   assert(list.length>=3,zone.key+' '+role);
   for(let cycle=0;cycle<2;cycle++){
    const played=new Set();
    for(let i=0;i<list.length;i++){
     const last=memory.last,episode=deal(zone.key,role,memory,()=>.46,i===0);
     assert(!played.has(episode));assert.notEqual(episode[0].q,last);
     played.add(episode)
    }
   }
   for(const scene of list){
    assignments++;
    assert.equal(rooms[scene[0].room][0],zone.key);
    if(scene.length>1)links.add(scene[0].q);
    for(const e of scene){
     unique.add(e.q);words.add(e.word);
     const s=sectors[rooms[e.room][0]];
     assert(s&&dictionary[e.word]&&e.people.includes(role)&&!e.paper&&!e.fork,e.q);
     for(const id of e.people){
      const part=e.sides[id];
      assert(part.to!==id&&e.people.includes(part.to)&&part.line&&part.goal&&part.answer&&part.hint,e.q);
      if(part.compose)assert(part.replies.split('|').length>=3,e.q);
      else assert.equal(new Set(part.replies).size,3);
     }
     if(s!==zone)continue;
     const key=[role,e.room,e.sides[role].to].join('/');
     if(visits.has(key))continue;
     visits.add(key);
     const people=populate(p.id,role,arrivalPoint(s.key)),me=people[role];
     assert(walkable(...targetPoint(e)),key);
     const contact=people[e.sides[role].to];
     const prev=contact.absent?null:[contact.x,contact.z];
     const other=stationPerson(people,e.sides[role].to,e,me);
     if(prev)assert.deepEqual([contact.x,contact.z],prev);
     else assert.equal(contact.opacity,0);
     move(other,1,100);
     const desk=other.id===4&&other.z<-1.8&&['ospitalea','auzoa'].includes(s.key);
     const goal=desk?deskPosition(people,me,s):approach(me,other,onFloor(people));
     checkPath(me,goal,onFloor(people),key)
    }
   }
  }
 }
}
assert.equal(roles,147);
console.log({roles,assignments,connections,paths,uniquePrompts:unique.size,words:words.size,links:links.size});

// Exercise the actual clock, routing, handover and change of player.
const el=()=>({classList:{add(){},remove(){}},style:{},firstElementChild:{style:{}},lastChild:{style:{}},
 querySelector:()=>({}),getBoundingClientRect:()=>({top:670,bottom:63}),contains:()=>false,replaceChildren(){},insertAdjacentHTML(){}});
global.document={getElementById:el};
const tick=async(t,n=1)=>{for(let i=0;i<n;i++){t.draw(.1,.1*i);await Promise.resolve()}};
const no=()=>'',atlas=Object.keys(sectors);
let journeys=0;
for(const first of ['behea','auzoan']){
 for(let job=0;job<6;job++){
  let dialog=null,hero=null,other=null,scene=[];
  const panel=el(),held=new Set(),t=stroll({
   stage:{w:1240,h:815,scale:45,point:()=>[500,300],camera:no,setRoom:async()=>{},render:(crowd,id)=>{scene=crowd;hero=crowd.find(p=>p.id===id)}},
   act:(code,content)=>code+' '+content,ico:no,portrait:no,square:no,utility:no,player:el(),panel,utilities:el(),pins:el(),
   sheet:{close:no},show:no,notify:msg=>assert.fail(msg),held,reduced:()=>false,ambulance:{naturalWidth:80,decode:async()=>{}},
   memory:{},save:no,learn:no,changed:no,seen:new Set(),talk:(e,all)=>{dialog=e;other=all[e.sides[job].to]}
  },job,first);
  t.start();await tick(t,21);
  const approachTalk=async()=>{
   t.command('wmeet');
   for(let i=0;i<380&&!dialog;i++)await tick(t);
   assert(dialog&&dialog.people.includes(job),[first,job,t.floor,panel.innerHTML]);
   const z=sectors[rooms[dialog.room][0]];
   assert.equal(sectorAt(t.floor,other.x).key,z.key);
   if(dialog.room==='vaccine')assert(other.x>z.x+1&&other.z<1,'Meet Oihan inside the vaccination room');
   assert(Math.hypot(hero.x-other.x,hero.z-other.z)<3.05,'Participants must be close enough to talk');
   dialog=null;t.resume(true)
  };
  assert(t.current);await approachTalk();
  assert(panel.innerHTML.includes('wmeet'));
  await approachTalk();journeys++;await tick(t,50);
  const next=(job+1)%6,actor=scene.find(a=>a.id===next);
  const pos=actor?[actor.x,actor.z]:null;
  t.command('wprofile',String(next));await tick(t,21);
  assert.equal(t.job,next);if(pos)assert.deepEqual([hero.x,hero.z],pos);assert(t.current?.people.includes(next));
  t.command('wlater');
  if(job===0){
   for(const where of atlas){
    t.command('wgo',where);
    // Wait for this destination instead of assuming constant-speed travel.
    // The longest trip crosses two buildings and the ambulance sequence.
    for(let i=0;i<350;i++){
     await tick(t);
     if(t.floor===sectors[where].id&&t.current&&!panel.innerHTML.includes('wstop')&&Math.hypot(hero.x-arrivalPoint(where)[0],hero.z-arrivalPoint(where)[1])<.001)break
    }
    assert.equal(t.floor,sectors[where].id);
    assert(Math.hypot(hero.x-arrivalPoint(where)[0],hero.z-arrivalPoint(where)[1])<.001,where);
    assert(t.current&&t.current.people.includes(next),where+' encounter');
    t.command('wlater')
   }
  }
  if(job===0){
   const oldX=hero.x,oldZ=hero.z;
   t.command('wgo','kirurgia');
   await tick(t,3);held.add('ArrowLeft');await tick(t,4);held.clear();
   assert(Math.hypot(hero.x-oldX,hero.z-oldZ)>.01);
   const stopped=[hero.x,hero.z];await tick(t,5);
   assert.deepEqual([hero.x,hero.z],stopped);
   assert(!panel.innerHTML.includes('wstop'))
  }
  t.end()
 }
}
console.log('Verified both steps of '+journeys+' starting journeys, all character changes and every map stop.');
