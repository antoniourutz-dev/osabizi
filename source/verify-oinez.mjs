// Every centre and role walks its daily shift: real floors, doors, lifts and
// people. Nobody jumps, every partner arrives, and the talk happens side by side.
import {strict as assert} from 'node:assert';
import {stroll} from '../dist/stroll.mjs';
import {Stage,project} from '../dist/stage.mjs';
import {icon} from '../dist/icons.mjs';
import {jobsList} from '../dist/routine.mjs';
import {walkable} from '../dist/map.mjs';
import {campuses} from '../dist/zentroak.mjs';
import * as E from '../dist/eguna.mjs';
let seed=77;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const noop=()=>'';
const el=()=>({classList:{add(){},remove(){}},style:{},firstElementChild:{style:{}},lastChild:{style:{}},querySelector:()=>({}),getBoundingClientRect:()=>({top:585,bottom:63}),contains:()=>false,replaceChildren(){},insertAdjacentHTML(){}});
global.document={getElementById:el};
const days=process.env.ALL_DAYS?8:2,stats={shifts:0,stops:0,links:0,waits:0,seconds:[]};
for(const site of campuses)for(const role of jobsList){
 const memory={},state=E.readState();
 for(let day=20820;day<20820+days;day++)for(const extra of [false,true]){
  const plan=extra?E.extraPlan(state,memory,site,role,day):E.todayPlan(state,memory,site,role,day);
  const run={at:0,stops:[],index:0};let ended=false,talk=null,time=0,hero,crowd,last=null;
  const load=()=>{run.index=plan.tasks.findIndex(t=>!t.done);run.at=0;run.stops=run.index<0?[]:E.stopsOf(site,role,E.open(site,role,memory,plan.tasks[run.index]),run.index)};
  load();
  const quest={step:()=>run.stops[run.at]?{...run.stops[run.at],n:run.index+run.at}:{role,site,n:9,index:0,kind:'end',label:'',button:''},
   advance(){if(++run.at>=run.stops.length){E.finishTask(state,memory,site,role,plan,plan.tasks[run.index],{});load()}},
   finish(){ended=true},header:noop,map:noop};
  const sheet={open:false,dataset:{},close(){this.open=false}},panel=el();
  const walk=stroll({memory,site,quest,sheet,panel,held:new Set(),ico:icon,save:noop,portrait:noop,utility:noop,player:el(),utilities:el(),pins:el(),square:noop,changed:noop,learn:noop,seen:new Set(),missed:noop,
   act:(cmd,body)=>'<button data-cmd="'+cmd+'">'+body+'</button>',reduced:()=>false,ambulance:{naturalWidth:80,decode:async()=>{}},notify:noop,
   show:(h,body,kind)=>{sheet.open=true;sheet.dataset.view=kind;sheet.html=body},
   stage:{w:390,h:844,scale:45,cx:0,cy:0,point:Stage.prototype.point,floor:Stage.prototype.floor,camera:noop,setRoom:async()=>{},render:(all,id)=>{
    crowd=all;hero=all.find(p=>p.id===id);assert(hero&&walkable(hero.x,hero.z),[site.code,role,walk.floor,hero?.x,hero?.z]);
    // The player never jumps within a floor.
    if(last&&last.floor===walk.floor)assert(Math.hypot(hero.x-last.x,hero.z-last.z)<.75,['Jump',site.code,role,day]);
    last={floor:walk.floor,x:hero.x,z:hero.z}}},
   talk:(e,all,n)=>{talk=e;const a=all[role],b=all[e.sides[role].to],[u]=project(a.x-b.x,0,a.z-b.z);
    assert(Math.hypot(a.x-b.x,a.z-b.z)<3.9,[site.code,role,e.room]);stats.apart=Math.min(stats.apart??9,Math.abs(u));if(Math.abs(u)<.7)stats.tight=(stats.tight||0)+1}
  },role,site.clinic?'auzoan':'behea');
  const tick=async(n=1)=>{for(let i=0;i<n;i++){walk.draw(.06,time+=.06);await Promise.resolve()}};
  const where=()=>[site.code,role,day,extra,walk.floor,hero?.x,hero?.z,walk.guided?.label,panel.innerHTML.slice(-200)].join(' ');
  walk.start();for(let i=0;i<200&&!walk.ready;i++)await tick();await tick(3);
  for(let guard=0;guard<400&&!ended;guard++){
   if(talk){assert.equal(talk,run.stops[run.at].e,where());stats.stops++;talk=null;walk.resume(true);await tick(2);continue}
   if(sheet.open){
    const g=run.stops[run.at],v=sheet.dataset.view;assert(['proof','lab'].includes(v),where()+v);
    if(sheet.html.includes('wgcontinue')){sheet.open=false;walk.command('wgcontinue')}
    else if(sheet.html.includes('"wnext"'))walk.command('wnext');
    else for(let i=0;i<4&&g===run.stops[run.at]&&!sheet.html.includes('"wnext"')&&!sheet.html.includes('wgcontinue');i++)walk.command(v==='lab'?'wanswer':'wproof',String(i));
    await tick();continue
   }
   const c=walk.objective,from=walk.floor;assert(c?.target,where());
   if(!c.near){
    const [u,v]=project(...[c.target.pos[0],0,c.target.pos[1]]);walk.click(195+45*u,422+45*v);
    let n=0;for(;n<900&&!c.near&&walk.objective===c;n++)await tick();
    assert(c.near,'Not reached: '+where());if(n>330)stats.waits++
   }
   walk.command('wtarget');
   if(c.target.passage){stats.links++;for(let i=0;i<200&&!(walk.ready&&walk.floor!==from);i++)await tick();last=null;await tick(45)}
   else for(let i=0;i<60&&!talk&&!sheet.open;i++)await tick();
   assert(c.target.passage||talk||sheet.open,'No talk: '+where())
  }
  assert(ended&&E.isDone(plan),where());stats.shifts++;stats.seconds.push(time);walk.end()
 }
}
stats.seconds.sort((a,b)=>a-b);const s=stats.seconds;stats.seconds=[s[0],s[s.length>>1],s[Math.floor(s.length*.95)],s.at(-1)].map(Math.round);
console.log('Walked shifts',stats);
