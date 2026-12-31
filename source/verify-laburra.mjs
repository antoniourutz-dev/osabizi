import {strict as assert} from 'node:assert';
import {existsSync,readFileSync} from 'node:fs';
import {NURSE,scenes,pickShift,grade,readShift,asEntry,dueScenes,optionsFor,pool,partial,gaps,shiftPanel,chooserHtml,endHtml,phrasesHtml} from '../dist/laburra.mjs';
import {dictionary} from '../dist/words.mjs';
import {samples,hideWord} from '../dist/examples.mjs';
import {rooms} from '../dist/visits.mjs';
import {campuses} from '../dist/zentroak.mjs';
import {courseStep,routeId} from '../dist/bidea.mjs';
import {walkable,setMap,route,move} from '../dist/map.mjs';
import {layout,onFloor,meet} from '../dist/life.mjs';
import {collections} from '../dist/areas.mjs';

// Content
assert.equal(scenes.length,12);
let longest=0;
for(const x of scenes){
 assert(dictionary[x.word],x.id+' '+x.word);assert(rooms[x.room]);
 const lines=[x.good,x.hizk[0],x.tratu[0]];
 assert.equal(new Set(lines).size,3);
 if(lines.slice(1).every(l=>l.length<x.good.length))longest++;
 for(const kind of [x.hizk,x.tratu])assert(kind.length===4&&kind.every(Boolean),x.id);
 assert(x.es&&x.goodEs&&x.reply&&x.phrase.length===2);
 const said=x.zati.join(' ');
 assert(x.good.replace(/[.,]/g,'').includes(said.replace(/[.,]/g,'')),x.id+' / '+said);
 assert(said===x.good||partial[x.id]||said.replace(/[.,]/g,'')===x.good.replace(/[.,]/g,''),x.id+' needs its own translation');
 assert.equal(x.amu.length,2);assert.equal(new Set(pool(x)).size,x.zati.length+2,x.id);
 assert(pool(x).length<=7);
}
assert(longest<=scenes.length/3,'The longest answer must not give the solution away: '+longest);

// Every scene is reachable with both speakers, from every previous scene.
let walks=0;
const entries=scenes.flatMap(x=>[asEntry(x,1),asEntry(x,1,true)]);
for(const e of entries)for(const before of [null,...entries]){
 setMap(rooms[e.room][0],1);
 const old=before?layout(before,[],null,1):[],people=layout(e,old,before,1);
 let done=false;meet(e,people,()=>done=true,1);
 for(let i=0;i<900&&!done;i++)for(const id of e.people){move(people[id],.016,4.2);assert(walkable(people[id].x,people[id].z),e.room)}
 assert(done,e.short.scene.id+' never meets');walks++
}

// Memory
const m=readShift(null);m.level=1;
let day=20000;
assert.equal(pickShift(m,day).length,3);
const first=pickShift(m,day);
grade(m,first[0].id,false,day);grade(m,first[1].id,true,day);grade(m,first[2].id,true,day);
assert.deepEqual(dueScenes(m,day+1).map(x=>x.id).sort(),[first[0].id]);
assert(pickShift(m,day+1).includes(first[0]));
assert(!pickShift(m,day).some(x=>first.includes(x)),'New scenes come before early repeats');
grade(m,first[0].id,true,day+1);assert.equal(m.items[first[0].id].due,day+1+gaps[1]);
const due=m.items[first[0].id].due;grade(m,first[0].id,true,day+1);
assert.equal(m.items[first[0].id].due,due,'Early repeats never postpone a review');
for(let i=0;i<60;i++)for(const x of pickShift(m,day+i))grade(m,x.id,i%4!==0,day+i);
assert.equal(Object.keys(m.items).length,12);
assert.deepEqual(readShift(JSON.parse(JSON.stringify(m))),m);
for(const bad of [undefined,3,'x',{items:{nope:{due:1}},phrases:'a',level:9},{items:{mina:{due:'z'}}}])assert.equal(Object.keys(readShift(bad).items).length,0);

// Rendering at every level
const kit={act:(c,b,k='',a='')=>'<button data-cmd="'+c+'" class="'+k+'" '+a+'>'+b+'</button>',ico:()=>'',portrait:()=>'',name:()=>'x'};
for(const x of scenes)for(const level of [0,1,2])for(const last of level===2?[null,'zati']:level?[null,'hizk','tratu']:[null,'hizk']){
 const e=asEntry(x,level);e.short.last=last;e.short.misses=last?2:0;
 const order=level===2?pool(x).map((_,i)=>i):optionsFor(level);
 const html=shiftPanel(kit,e,{order,selection:[],tried:[],es:true});
 assert(!/undefined|null|NaN/.test(html),x.id);
 assert.equal((html.match(/data-cmd="(say|push):/g)||[]).length,level===2?x.zati.length+2:level+2)
}
for(const h of [chooserHtml(kit,m,day,'0/9'),endHtml(kit,m,first.map(x=>({x,clean:true}))),phrasesHtml(kit,m)])assert(!/undefined|NaN/.test(h));

// Fixed defects stay fixed
let clues=0;
for(const [w,s] of Object.entries(samples)){
 const h=hideWord(s,w).toLocaleLowerCase('eu');
 assert(!(' '+h).includes(' '+w.toLocaleLowerCase('eu')),w+' / '+h);assert(h.includes('_____'),w+' / '+s);clues++
}
assert(!collections.linen[1].includes('odol-analisi'));
let repeats=0,routes=0;
for(const s of campuses)for(const role of [0,1,2,3,4,5,22])for(let round=0;round<4;round++){
 const asked=new Set();routes++;
 for(let n=0;n<9;n++){
  const {e}=courseStep({routes:{[routeId(s,role)]:{n,round,stars:[]}}},s,role);
  if(!e)continue;
  const q=e.sides[role].line;if(asked.has(q))repeats++;asked.add(q)
 }
}
const page=readFileSync('dist/index.html','utf8');
const manifest=JSON.parse(readFileSync('dist/manifest.webmanifest','utf8'));
for(const i of manifest.icons)assert(existsSync('dist/'+i.src));
assert(page.includes('manifest.webmanifest')&&page.includes('laburra.mjs?v=')&&existsSync('dist/art/partekatu.jpg'));
console.log({scenes:scenes.length,longest,walks,clues,routes,repeats});
assert.equal(repeats,0);
