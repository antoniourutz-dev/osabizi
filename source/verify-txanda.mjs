import {strict as assert} from 'node:assert';
import {stroll} from '../dist/stroll.mjs';
import {sectors,sectorAt} from '../dist/wings.mjs';
import {rooms} from '../dist/visits.mjs';
import {dictionary} from '../dist/words.mjs';
import {dateKey,shift,todaysSigns,taskFor,extraWords,films} from '../dist/txanda.mjs';
import {beds,bedsideCase} from '../dist/oheak.mjs';
import {icon} from '../dist/icons.mjs';
import {bedPose} from '../dist/voxels.mjs';
import {walkable} from '../dist/map.mjs';
import {existsSync} from 'node:fs';

let seed=991;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
assert.equal(dateKey(new Date('2026-12-30T23:01Z')),'2026-12-31');
assert.equal(dateKey(new Date('2026-07-12T22:01Z')),'2026-07-13');
const memory={audited:{xx:1}},date='2026-03-29';
shift(memory,2,false,date).record.talks++;
assert.equal(shift(memory,1,false,date).count,0);
assert.equal(shift(memory,2,true,date).count,0);
assert.equal(shift(memory,2,false,date).count,1);
assert.equal(shift(memory,2,false,'2026-03-30').count,0);
assert(memory.audited.xx);
for(const [_,key] of films)assert(existsSync('dist/art/'+key+'.webp'));
const terms=new Set();
for(let role=0;role<6;role++)for(const clinic of [false,true])for(let day=20000;day<20060;day++){
 const t=taskFor(role,clinic,day);
 assert.equal(t.questions.length,3);
 assert(new Set(t.questions.map(v=>v.item[0])).size===3);
 assert.deepEqual(t,taskFor(role,clinic,day));
 for(const {item,choices} of t.questions){
  terms.add(item[0]);assert(dictionary[item[0]]||extraWords[item[0]]);
  assert.equal(choices.length,3);assert.equal(new Set(choices.map(v=>v[0])).size,3);
  assert(choices.includes(item));
  if(t.film)assert(item[1]>=0&&item[1]<=100&&item[2]>=0&&item[2]<=100)
 }
}
for(const [w,word] of Object.entries(extraWords))assert(terms.has(w)&&!dictionary[w]&&word.d&&word.sample,w);
const noop=()=>'';
function el(){return {classList:{add(){},remove(){}},style:{},firstElementChild:{style:{}},lastChild:{style:{}},
 querySelector:()=>({}),getBoundingClientRect:()=>({top:585,bottom:63}),contains:()=>false,replaceChildren(){},insertAdjacentHTML(){}}}
global.document={getElementById:el};
async function trial(role,clinic,extra={},memory={}){
 let time=0,hero,html,title;
 const panel=el(),utilities=el(),seen=new Set(),sheet={open:false,dataset:{},close(){this.open=false}};
 const t=stroll({
  memory,sheet,panel,held:new Set(),ico:icon,save:noop,portrait:noop,utility:noop,player:el(),utilities,pins:el(),square:noop,changed:noop,learn:w=>seen.add(w),seen,
  act:(cmd,body,cls,attrs)=>'<button data-cmd="'+cmd+'" class="'+cls+'" '+(attrs||'')+'>'+body+'</button>',
  reduced:()=>false,ambulance:{naturalWidth:80,decode:async()=>{}},notify:msg=>assert.fail(msg),
  show:(h,body,kind)=>{title=h;html=body;sheet.open=true;sheet.dataset.view=kind},
  stage:{w:390,h:844,scale:45,point:()=>[150,130],camera:noop,setRoom:async()=>{},render:(crowd,id)=>{
   hero=crowd.find(p=>p.id===id);assert(hero&&walkable(hero.x,hero.z))
  }},talk:noop,...extra
 },role,clinic?'auzoan':'behea');
 const tick=async(n=1)=>{for(let i=0;i<n;i++){t.draw(.06,time+=.06);await Promise.resolve()}};
 const wait=async(test,key,n=800)=>{for(let i=0;i<n&&!test();i++)await tick();assert(test(),key+' '+[role,t.floor,hero?.x,hero?.z,t.current?.q,title])};
 t.start();await tick(4);
 return {t,memory,cmd:t.command,get html(){return html},get title(){return title},get hero(){return hero},panel,utilities,seen,sheet,tick,wait}
}
let labs=0,careCount=0;
for(const clinic of [false,true])for(let role=0;role<6;role++){
 const a=await trial(role,clinic);
 const state=shift(a.memory,role,clinic),{number}=state;
 a.cmd('wday');assert(a.html.includes('wpractice'));a.cmd('wpractice');
 await a.wait(()=>a.sheet.open,'Walk to practice');
 for(let i=0;i<2;i++){
  const t=taskFor(role,clinic,number,i);
  assert.equal(a.title,t.title);
  assert.equal(a.t.floor,sectors[rooms[t.room][0]].id);
  assert.equal(a.hero.floor,a.t.floor);assert.equal(sectorAt(a.t.floor,a.hero.x).key,rooms[t.room][0]);
  for(const [j,{item,choices}] of t.questions.entries()){
   assert(a.html.includes((j+1)+' / 3'));
   const right=choices.indexOf(item);
   a.cmd('wanswer',String((right+1)%3));
   assert(a.html.includes('Saiatu berriro.'));
   a.cmd('wanswer',String(right));
   assert(a.seen.has(item[0])&&a.html.includes('wnext'));
   a.cmd('wnext')
  }
  assert(a.html.includes('wmore')&&a.html.includes('0 / 3'));
  assert.equal(shift(a.memory,role,clinic).count,1);
  labs++;
  if(!i){a.cmd('wmore');await a.wait(()=>a.sheet.open,'Play again')}
 }
 a.cmd('wday');assert(a.html.includes('1 / 3'));a.t.end()
}
for(const b of beds){
 const frame=bedPose(b.index,false,false);
 assert(frame.right-frame.left>130&&frame.bottom-frame.top>180);
 for(let role=1;role<=3;role++){
  const a=await trial(role,false);
  assert(a.panel.innerHTML.includes('wcare'));a.cmd('wcare');
  assert(a.html.includes('wbed:'+b.room));a.cmd('wbed',b.room);
  await a.wait(()=>a.panel.innerHTML.includes('wrespond:'),b.room+' bedside');
  assert.equal(a.t.floor,b.area.id);
  const position=[a.hero.x,a.hero.z];
  assert(Math.hypot(a.hero.x-b.x,a.hero.z-b.z)<2.4);
  const state=shift(a.memory,role,false),c=bedsideCase(b,role,state.number);
  for(const line of c.lines){
   assert(a.panel.innerHTML.includes(line.text));
   const right=line.choices.indexOf(line.response);assert(right>=0);
   a.cmd('wrespond',String((right+1)%3));assert(a.panel.innerHTML.includes(line.hint));
   await a.tick(50);assert.deepEqual([a.hero.x,a.hero.z],position);
   a.cmd('wrespond',String(right))
  }
  assert(a.seen.has(c.word)&&a.panel.innerHTML.includes(c.end));
  assert.deepEqual(state.record.beds,[b.room]);
  if(c.word==='manta')assert.equal(state.day.covered,true);
  assert(a.utilities.innerHTML.includes('Egunkaria · 1'));
  a.cmd('wbedend');a.cmd('wlog');assert(a.html.includes(c.lines[1].response));assert(a.html.includes('1 elkarrizketa'));
  a.sheet.close();a.cmd('wday');assert(a.html.includes('1 / 3'));
  a.cmd('wbed',b.room);
  await a.wait(()=>a.panel.innerHTML.includes('wrespond:'),'Repeat');
  for(const l of c.lines)a.cmd('wrespond',String(l.choices.indexOf(l.response)));
  assert.equal(shift(a.memory,role,false).count,1);
  assert(a.utilities.innerHTML.includes('Egunkaria · 1'));
  a.t.end();careCount++
 }
}
for(const role of [1,2,3]){
 const a=await trial(role,false,{startBed:true});
 await a.wait(()=>a.panel.innerHTML.includes('wrespond:'),'Direct bedside');
 a.cmd('wbedend');assert(!shift(a.memory,role,false).count);a.t.end()
}
for(const clinic of [false,true]){
 const a=await trial(22,clinic);
 await a.tick(250);assert(!a.t.current);
 for(const t of todaysSigns(shift(a.memory,22,clinic),clinic)){
  a.cmd('wday');assert(a.html.includes('wdraft:'+t.key));
  a.cmd('wdraft',t.key);await a.wait(()=>a.t.reviewing,'Agenda sign');
  const pick=str=>{
   const m=Array.from(a.html.matchAll(/wproof:(\d)"[^>]*><b>.<\/b><span>([^<]*)<\/span>/g),v=>v[2]);
   assert(m.includes(str));a.cmd('wproof',String(m.indexOf(str)))
  };
  pick(t.printed===t.answer?'Dagoen bezala utzi':t.answer);pick(t.reasons[0]);
  await a.tick(200);assert(!a.t.current);a.sheet.close()
 }
 await a.wait(()=>a.t.waiting,'Only spontaneous consultation');
 assert(a.memory.shift.enekoCalled);
 a.cmd('wlater');await a.tick(1500);assert(!a.t.current);
 a.cmd('wprofile','2');await a.tick(10);a.cmd('wprofile','22');await a.tick(200);assert(!a.t.current);
 a.t.end();
 const next=await trial(22,clinic,{},structuredClone(a.memory));
 await next.tick(500);assert(!next.t.current);
 next.cmd('wask');await next.wait(()=>next.t.waiting,'Requested call');
 next.cmd('wmeet');next.t.resume(true);
 assert.equal(shift(next.memory,22,clinic).count,3);next.t.end()
}
console.log({labs,terms:terms.size,added:Object.keys(extraWords).length,careCount});
console.log('Verified daily reset, both buildings, all tasks, real bedside walks, saved progress, one opt-in retry and at most one spontaneous call for Eneko.');
