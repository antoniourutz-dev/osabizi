import {strict as assert} from 'node:assert';
import {stroll} from '../dist/stroll.mjs';
import {Stage,project} from '../dist/stage.mjs';
import {icon} from '../dist/icons.mjs';
import {jobsList} from '../dist/routine.mjs';
import {walkable} from '../dist/map.mjs';
import {campuses} from '../dist/zentroak.mjs';
import {readRoute,courseStep,advance,earn} from '../dist/bidea.mjs';
import {dictionary} from '../dist/words.mjs';
let seed=634;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const noop=()=>'';
function el(){return {classList:{add(){},remove(){}},style:{},firstElementChild:{style:{}},lastChild:{style:{}},
 querySelector:()=>({}),getBoundingClientRect:()=>({top:585,bottom:63}),contains:()=>false,replaceChildren(){},insertAdjacentHTML(){}}}
global.document={getElementById:el};
function trial(role,site,memory){
 const clinic=site.clinic;
 let time=0,talk=null,html='',hero,roster;
 const sheet={open:false,dataset:{},close(){this.open=false}},panel=el(),utilities=el(),player=el(),pins=el(),seen=new Set();
 const walk=stroll({
  memory,site,sheet,panel,held:new Set(),ico:icon,save:noop,portrait:noop,utility:noop,player,utilities,pins,square:noop,changed:noop,learn:w=>seen.add(w),seen,
  act:(cmd,body,cls,attrs)=>'<button data-cmd="'+cmd+'" class="'+cls+'" '+(attrs||'')+'>'+body+'</button>',
  reduced:()=>!!(role%2),ambulance:{naturalWidth:80,decode:async()=>{}},notify:msg=>assert(msg.startsWith('★'),msg),
  show:(h,body,kind)=>{html=body;sheet.open=true;sheet.dataset.view=kind},
  stage:{w:390,h:844,scale:45,cx:0,cy:0,point:Stage.prototype.point,floor:Stage.prototype.floor,camera:noop,setRoom:async()=>{},render:(crowd,id)=>{
   roster=crowd;hero=crowd.find(p=>p.id===id);assert(hero&&walkable(hero.x,hero.z),[site.code,role,walk.floor,hero?.x,hero?.z])
  }},
  talk:(e,all,n)=>{talk=e;assert.equal(n,role);walk.guideHeader();assert(Array.isArray(e.sides[role].replies));
   const a=all[role],b=all[e.sides[role].to];assert(Math.hypot(a.x-b.x,a.z-b.z)<3.9,[role,clinic,e.room,a.x,a.z,b.x,b.z])}
 },role,clinic?'auzoan':'behea');
 const tick=async(n=1)=>{for(let i=0;i<n;i++){walk.draw(.06,time+=.06);await Promise.resolve()}};
 const wait=async(test,key,n=1000)=>{for(let i=0;i<n&&!test();i++)await tick();assert(test(),[key,role,clinic,walk.floor,hero?.x,hero?.z,panel.innerHTML.slice(-310),walk.current?.q])};
 walk.start();
 return {walk,tick,sheet,panel,get hero(){return hero},get crowd(){return roster},utilities,player,wait,cmd:walk.command,get html(){return html},get dialog(){return talk},resume(){talk=null;walk.resume(true)}}
}

let runs=0,steps=0,links=0;
const patterns=new Set();
for(const site of campuses)for(const role of jobsList){
 const m={},codes=[];
 for(let i=0;i<18;i++){
  const g=courseStep(m,site,role);
  assert(g.zone&&g.label&&g.action);
  assert.equal(g.round,Math.floor(i/9));
  assert.equal(g.phase,Math.floor(i%9/3));
  assert.equal(g.part,i%3);
  assert(earn(m,g)&&!earn(m,g));
  if(i<9)codes.push(g.e?.q||g.item?.key||g.task?.title);
  if(i%3===2){assert.equal(courseStep(m,site,role).kind,'end');advance(m,site,role)}
 }
 patterns.add(codes.join(','));
 if(!process.env.ALL_COURSES&&site.clinic&&!['oz10','oz11','oz14','oz13'].includes(site.code))continue;
 const memory={};
 const a=trial(role,site,memory);
 await a.tick(3);
 const at=[a.hero.x,a.hero.z];
 await a.tick(63);
 assert.deepEqual(at,[a.hero.x,a.hero.z]);
 assert(!a.dialog&&!a.sheet.open);
 a.cmd('wroute');assert(a.html.includes('Hemen zaude'));a.cmd('wtrail');assert(memory.hideTrail&&!a.sheet.open);
 a.cmd('wroute');a.cmd('wtrail');assert(!memory.hideTrail&&!a.sheet.open);
 for(let i=0;i<9;i++){
  const g=a.walk.guided;
  assert.equal(g.n,i);
  for(let tries=0;tries<6;tries++){
   let c=a.walk.objective;
   const dest=c.target.pos;
   const id=[site.code,role,i,g.label,a.walk.floor,dest];
   assert(walkable(...dest),id);
   if(role===22&&i===0&&site.code==='oz10'){
    const koldo=a.crowd.find(p=>p.id===6);
    assert(Math.hypot(koldo.x-dest[0],koldo.z-dest[1])>1.3);
    assert(!c.near,'Walk to the first sign')
   }
   if(!c.near){
    a.cmd('wtarget');assert(!a.dialog&&!a.sheet.open);
    const pt=a.hero;
    const [u,v]=project(dest[0],0,dest[1]);
    a.walk.click(195+45*u,422+45*v);
    await a.wait(()=>c.near&&!pt.steps.length,id,900);
   }
   assert(!a.dialog&&!a.sheet.open);
   a.cmd('wtarget');
   if(!c.target.passage)break;
   links++;
   await a.tick(2);await a.wait(()=>a.walk.ready,'Floor');
   await a.tick(44)
  }
  assert.equal(a.walk.floor,g.zone.id);
  if(g.kind==='sign'){
   const item=g.item;
   const pick=str=>{
    const m=Array.from(a.html.matchAll(/wproof:(\d)"[^>]*><b>.<\/b><span>([^<]*)<\/span>/g),v=>v[2]);
    assert(m.includes(str));a.cmd('wproof',String(m.indexOf(str)))
   };
   pick(item.printed===item.answer?'Dagoen bezala utzi':item.answer);

   pick(item.reasons[0]);assert(a.html.includes('wgcontinue'));a.cmd('wgcontinue')
  }else if(g.kind==='practice'){
   assert(a.sheet.open);
   for(const {item,choices} of g.task.questions){
    a.cmd('wanswer',String(choices.indexOf(item)));
    a.cmd('wnext')
   }
  }else{
   assert.equal(g.e,a.dialog);
   const next=a.walk.credit();assert.equal(next.n,i+1);assert.equal(a.walk.credit().n,next.n);
   a.resume()
  }
  steps++;
  assert.equal(readRoute(memory,site,role).n,i+1);
  assert(readRoute(memory,site,role).stars.every(k=>dictionary[k]));
  if(i%3===2){
   assert.equal(a.walk.guided.kind,'end');
   assert(a.panel.innerHTML.includes('wphase'));a.cmd('wphase')
  }
 }
 assert.equal(a.walk.guided.round,1);
 a.cmd('wprofile',role===0?'22':'0');assert.notEqual(a.walk.job,role);assert.equal(a.walk.guided.n,0);
 a.cmd('wgfree');assert(!a.walk.guided);a.walk.end();runs++
}
assert.equal(patterns.size,campuses.length*jobsList.length);
console.log({centres:campuses.length,patterns:patterns.size,runs,steps,links})
