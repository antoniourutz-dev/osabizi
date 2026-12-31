import {strict as assert} from 'node:assert';
import {existsSync,readFileSync} from 'node:fs';
import {scenes,asEntry} from '../dist/laburra.mjs';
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
const pool=x=>[...x.zati,...x.amu];
for(const x of scenes){
 assert(dictionary[x.word],x.id+' '+x.word);assert(rooms[x.room]);
 const lines=[x.good,x.hizk[0],x.tratu[0]];
 assert.equal(new Set(lines).size,3);
 if(lines.slice(1).every(l=>l.length<x.good.length))longest++;
 for(const kind of [x.hizk,x.tratu])assert(kind.length===4&&kind.every(Boolean),x.id);
 assert(x.es&&x.goodEs&&x.reply&&x.phrase.length===2);
 const said=x.zati.join(' ');
 assert(x.good.replace(/[.,]/g,'').includes(said.replace(/[.,]/g,'')),x.id+' / '+said);
 assert.equal(x.amu.length,2);assert.equal(new Set(pool(x)).size,x.zati.length+2,x.id);
 assert(pool(x).length<=7);
}
assert(longest<=scenes.length/3,'The longest answer must not give the solution away: '+longest);

// Every scene is reachable with both speakers, from every previous scene.
let walks=0;
const entries=scenes.map(asEntry);
for(const e of entries)for(const before of [null,...entries]){
 setMap(rooms[e.room][0],1);
 const old=before?layout(before,[],null,1):[],people=layout(e,old,before,1);
 let done=false;meet(e,people,()=>done=true,1);
 for(let i=0;i<900&&!done;i++)for(const id of e.people){move(people[id],.016,4.2);assert(walkable(people[id].x,people[id].z),e.room)}
 assert(done,e.short.scene.id+' never meets');walks++
}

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
