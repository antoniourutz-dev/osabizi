import {cast,model} from '../dist/actors.mjs';
import {newCast,walkable,approach,route,move,walk} from '../dist/map.mjs';
import {routes,places,jobs,errands} from '../dist/stories.mjs';
import {dictionary} from '../dist/words.mjs';
import {readFileSync,existsSync} from 'node:fs';
import {strict as assert} from 'node:assert';
const stats={roles:0,stories:0,exchanges:0,choices:0,phrases:0,words:Object.keys(dictionary).length,routes:0};
for(let w of [...jobs,...Object.values(places).map(o=>o.word)])assert.ok(dictionary[w],w);
for(let [n,e] of Object.entries(dictionary))assert.ok(e.d&&e.key.startsWith('OS-'),n);
assert.equal(cast.length,30);
cast.forEach((v,i)=>{assert(model(i).length>20);assert(existsSync('dist/art/p'+i+'.webp'))});
function testWalk(actor,pt,ppl){
 let r=route(actor,pt,ppl);
 assert(r.length,'No walk to '+pt);
 let test={...actor},done=false;walk(test,r,()=>done=true);
 for(let i=0;i<2000&&!done;i++){
  move(test,.016,4.2);
  assert(walkable(test.x,test.z),'Blocked at '+JSON.stringify([actor.id,actor.x,actor.z,pt,test.x,test.z]))
 }
 assert(done,'Never arrived');assert(Math.hypot(test.x-pt[0],test.z-pt[1])<.22);stats.routes++;
 return test
}
routes.forEach((eps,i)=>{
 stats.roles++;
 const p=newCast();
 assert(walkable(p[i].x,p[i].z));
 for(const k of Object.keys(places))testWalk(p[i],approach(p[i],k,p),p);
 for(let a of p)if(a.id!==i)testWalk(p[i],approach(p[i],a,p),p);
 for(const ep of eps){
  stats.stories++;const ppl=newCast();let actor=ppl[i];
  for(let s of ep.story){
    const tag=i+' > '+ep.name+' > '+s.goal;
    assert(s.to!==i&&s.line&&s.goal&&s.hint&&s.answer,tag);
    assert(dictionary[s.word],tag+': '+s.word);
    let obj=typeof s.to==='number'?ppl[s.to]:s.to;
    assert(obj!=null&&(! (typeof obj==='string')||places[obj]),tag);
    const pt=approach(actor,obj,ppl);
    actor=testWalk(actor,pt,ppl);ppl[i]=actor;
    switch(s.move){
     case 'patient':Object.assign(ppl[0],testWalk(ppl[0],[3.16,.19],ppl));break;
     case 'notice':if(i===3)Object.assign(ppl[7],testWalk(ppl[7],[1.68,-2.36],ppl));break;
     case 'repair':Object.assign(ppl[5],testWalk(ppl[5],[.41,-2.77],ppl));break;
     case 'family':testWalk(ppl[7],[-4.82,2.95],ppl);testWalk(ppl[3],[-3.31,2.48],ppl);break;
     case 'wait':Object.assign(ppl[0],testWalk(ppl[0],[-4.52,2.411],ppl));break;
     case 'meet':testWalk(ppl[2],[-3.215,2.585],ppl);break;
     case 'fixed':Object.assign(ppl[7],testWalk(ppl[7],[-5.58,-.168],ppl));break;
    }
    if(typeof s.replies==='string'){
       stats.phrases++;let tokens=s.replies.split('|');assert(tokens.length>=3&&tokens.every(x=>x.length>0),tag)
    }else{
       stats.choices++;assert(s.replies.length===3&&new Set(s.replies).size===3,tag)
    }
    stats.exchanges++
  }
 }
});
const assets=['ospitalea.webp','z.png','mark.svg'];for(let name of assets)assert(existsSync('dist/art/'+name));
const code=readFileSync('dist/game.mjs','utf8');
assert(!code.includes('fetch('));assert(!code.includes('supabase.co'));
assert.equal(stats.exchanges,42);assert.equal(stats.words,326);
console.log(stats)
for(const [id,k,others,question,clue,answer] of errands){
 assert(cast[id]&&question&&answer&&clue);
 const marks=[k,...others];
 assert.equal(new Set(marks).size,3);
 marks.forEach(key=>assert(places[key],key))
}
console.log('Verified',errands.length,'location prompts');
