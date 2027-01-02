import {visitSite} from '../dist/zentroak.mjs';
import {extensionRooms,plans,sectors} from '../dist/wings.mjs';
import {collections,practice,areas,objects} from '../dist/areas.mjs';
import {cast} from '../dist/actors.mjs';
import {catalogue,rooms,makeVisit,draw} from '../dist/visits.mjs';
import {units,hospitals,centres,sources,rules,compatible} from '../dist/centres.mjs';
import {walkable,setMap,route,move} from '../dist/map.mjs';
import {layout,onFloor,meet,activity,destination} from '../dist/life.mjs';
import {samples} from '../dist/examples.mjs';
import {dictionary} from '../dist/words.mjs';
import {existsSync} from 'node:fs';
import {strict as assert} from 'node:assert';
const pairs=new Set(),places=new Set(),traversals=new Set(),variants=new Set(),papers=new Set(),combos=new Set();
let count=0,x=0;
assert.deepEqual(Object.keys(dictionary).sort(),Object.keys(samples).sort());
for(const [k,s] of Object.entries(samples))assert(s.length>4&&s.toLocaleLowerCase('eu').includes(k.slice(0,4)),k+' / '+s);
for(const [k,[name,list]] of Object.entries(collections)){assert(list.length>5);list.forEach(w=>assert(dictionary[w],k+' / '+w))}
for(const id of Object.keys(areas)){
 assert(existsSync('dist/art/mini-'+id+'.webp'));
 assert(objects[id].length>0);
 for(const [x,y,z,w] of objects[id])assert([x,y,z].every(Number.isFinite)&&dictionary[w]);
 const list=practice.filter(v=>v.area===id);
 assert(list.length>0&&list.every(v=>v.kinds[0]===list[0].kinds[0]));
}
for(let id=0;id<cast.length;id++)assert(existsSync('dist/art/p'+id+'.webp'));
assert.equal(units.length,15);assert.equal(hospitals.length,3);
for(const [id,[zone]] of Object.entries(rooms)){
 if(extensionRooms[id]){assert(plans[sectors[zone].id]);continue}
 assert(existsSync('dist/art/'+zone+'.webp')&&existsSync('dist/art/'+(zone==='ospitalea'?'':zone+'-')+'z.png'));
}
assert.equal(units.filter(u=>u.paediatrics).length,14);
for(const v of practice.filter(v=>['kids','vaccine'].includes(v.area)))assert(!compatible(v,units.find(u=>u.name.startsWith('Sansomendi'))));
for(const c of centres){
 assert(c.name&&c.address&&c.url.startsWith('https://www.osakidetza.euskadi.eus/'));
 for(const spec of catalogue.filter(sp=>compatible(sp,c))){
  combos.add(c.key+':'+spec.id);
  for(const initial of spec.start)for(let k=0;k<8;k++){
   let n=k+1;
   const rand=()=>((n=n*16807%2147483647)/2147483647);
   const v=makeVisit(spec.id,c,initial,k<4?()=>k*.285:rand);
   assert(v.story[0].people.includes(v.first),spec.id+' '+initial);
   assert(v.story.length>=2);
   assert([...v.refs].every(r=>!!sources[r])&&[...v.guide].every(g=>!!rules[g]));
   for(let j=0;j<v.story.length;j++)if(v.story[j].fork)v.story.splice(j+1,0,...v.story[j].fork[1][k%2][2]);
   variants.add(v.story.map(s=>s.q).join('/'));count++;
   let old=[],prior;
   for(const e of v.story){
    x++;pairs.add(e.q);places.add(e.room);
    assert(e.people.length===2&&new Set(e.people).size===2);
    assert(dictionary[e.word],e.word);
    for(const id of e.people){
     assert(cast[id]);const s=e.sides[id];assert(s.to!==id&&e.people.includes(s.to));
     assert(s.line&&s.answer&&s.hint&&s.goal);
     if(s.compose)assert(s.replies.split('|').length>=3,s.replies);
     else assert.equal(new Set(s.replies).size,3);
    }
    for(const q of e.paper||[]){assert.equal(new Set(q.answers).size,3);assert(q.hint);papers.add(q.title)}
    const hand=['auzoa','ospitalea'].includes(rooms[e.room][0])?visitSite(c.key).hand:1;
    const key=[hand,prior?.room,prior?.people,e.room,e.people].join('/');
    if(!traversals.has(key)){
     traversals.add(key);setMap(rooms[e.room][0],hand);
     let actors=layout(e,old,prior,hand);
     for(const id of e.people){
      const a=actors[id],p=destination(e,id,hand);
      assert(walkable(a.x,a.z),'spawn '+key+' '+[a.x,a.z]);
      assert(walkable(...p),'destination '+key+' '+p);
      assert(route(a,p,onFloor(actors)).length,key+' unreachable');
     }
     let finished=false;meet(e,actors,()=>{finished=true},hand);
     for(let i=0;i<320&&!finished;i++){
      for(const id of e.people){
       let a=actors[id];move(a,.016,4.2);assert(walkable(a.x,a.z),'walk '+key+' '+[a.x,a.z])
      }
     }
     assert(finished,key);
     for(const id of e.people){
      const a=actors[id],[x,z]=destination(e,id,hand);assert(Math.hypot(a.x-x,a.z-z)<.1,key);
     }
     for(let i=0;i<200;i++){
      activity(actors,.09,false);
      for(const a of actors.filter(p=>p.drift)){move(a,.09,1.3);assert(walkable(a.x,a.z),'wander '+key+' '+[a.x,a.z])}
     }
     old=actors
    }else{
     old=layout(e,old,prior,hand);for(const id of e.people){let [x,z]=destination(e,id,hand);Object.assign(old[id],{x,z})}
    }
    prior=e
   }
  }
 }
}
for(let role=0;role<6;role++){
 const history={};let n=catalogue.filter(v=>v.start.includes(role)).length;
 for(let j=0;j<n;j++){let v=draw(role,history);(history[role]??=[]).push(v.id)}
 assert.equal(new Set(history[role]).size,n);
 assert.notEqual(draw(role,history).id,history[role].at(-1))
}
console.log({catalogue:catalogue.length,centres:centres.length,matches:combos.size,simulations:count,exchanges:x,uniqueLines:pairs.size,uniqueScenes:variants.size,places:places.size,paths:traversals.size,taskTypes:papers.size});

assert.equal(catalogue.length,new Set(catalogue.map(v=>v.id)).size);
assert(existsSync('dist/art/autoa.webp'));
assert.equal(places.size,40);
assert(places.has('pharmacy')&&places.has('physio'));
for(const campus of ['ap','hospital'])for(let role=0;role<6;role++){
 const history={[role]:[]},matches=k=>(campus==='ap')===(k==='ap');
 const expected=catalogue.filter(v=>v.start.includes(role)&&v.kinds.some(matches)&&
  (role<3||v.actors?.[role]===undefined||v.actors[role]===role));
 assert(expected.length>1, campus+' · '+role);
 for(let i=0;i<expected.length;i++){
  const v=draw(role,history,null,null,campus);
  assert(matches(v.centre.kind));
  assert(v.start===role&&!history[role].includes(v.id),campus+' '+role+' '+v.id);
  if(role>=3)assert.equal(v.first,role);
  history[role].push(v.id);
  for(const entry of v.story){
   const zone=rooms[entry.room][0];
   if(zone!=='etxean')assert.equal(['auzoa','familia','haurrak','odola'].includes(zone),campus==='ap',v.id+' '+zone);
   assert(!(entry.paper&&entry.fork));
  }
 }
 assert.notEqual(draw(role,history,null,null,campus).id,history[role].at(-1))
}
console.log('Verified both environments and all six starting roles.');
