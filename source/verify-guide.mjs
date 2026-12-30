import {strict as assert} from 'node:assert';
import {stroll} from '../dist/stroll.mjs';
import {guideStep,lobbyFrame} from '../dist/gidatu.mjs';
import {shift,dateKey,taskFor} from '../dist/txanda.mjs';
import {icon} from '../dist/icons.mjs';
import {jobsList} from '../dist/routine.mjs';
import {walkable,newCast} from '../dist/map.mjs';
import {Stage,project} from '../dist/stage.mjs';

// Include the actual camera's crop limits and the space taken up by the controls.
let framing=0;
const actors=newCast();actors[22]={x:.68,z:3.35};
for(const [w,h,top,bottom] of [[320,568,57,239],[360,640,57,309],[390,844,57,436],[430,932,59,513],[768,1024,74,819]]){
 for(const role of jobsList){
  const stage=Object.assign(Object.create(Stage.prototype),{w,h,cx:0,cy:0,scale:60,span:40,rise:24});
  const {x,z}=actors[role];
  stage.camera(...lobbyFrame(w,h,stage.rise,top,bottom,project(x,0,z),role));
  const [footX,footY]=stage.point(x,0,z);
  assert(footY+stage.scale*.54<=bottom-9,[w,h,role,'tab overlap',footY]);
  assert(stage.point(x,role===2?2.78:2.56,z)[1]-42>=top,[w,h,role,'header overlap']);
  assert(footX>69&&footX<w-69);
  framing++
 }
}
const date=dateKey();
const today=Date.parse(date)/86400000;
let seed=634;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const noop=()=>'';
function el(){return {classList:{add(){},remove(){}},style:{},firstElementChild:{style:{}},lastChild:{style:{}},
 querySelector:()=>({}),getBoundingClientRect:()=>({top:585,bottom:63}),contains:()=>false,replaceChildren(){},insertAdjacentHTML(){}}}
global.document={getElementById:el};
function trial(role,clinic,memory){
 let time=0,talk=null,html='',hero,roster;
 const sheet={open:false,dataset:{},close(){this.open=false}},panel=el(),utilities=el(),player=el(),pins=el(),seen=new Set();
 const walk=stroll({
  memory,startGuided:true,sheet,panel,held:new Set(),ico:icon,save:noop,portrait:noop,utility:noop,player,utilities,pins,square:noop,changed:noop,learn:w=>seen.add(w),seen,
  act:(cmd,body,cls,attrs)=>'<button data-cmd="'+cmd+'" class="'+cls+'" '+(attrs||'')+'>'+body+'</button>',
  reduced:()=>!!(role%2),ambulance:{naturalWidth:80,decode:async()=>{}},notify:msg=>assert.fail([role,clinic,msg]),
  show:(h,body,kind)=>{html=body;sheet.open=true;sheet.dataset.view=kind},
  stage:{w:390,h:844,scale:45,point:()=>[150,130],camera:noop,setRoom:async()=>{},render:(crowd,id)=>{
   roster=crowd;hero=crowd.find(p=>p.id===id);assert(hero&&walkable(hero.x,hero.z))
  }},
  talk:(e,all,n)=>{talk=e;assert.equal(n,role);walk.guideHeader();assert(Array.isArray(e.sides[role].replies));
   const a=all[role],b=all[e.sides[role].to];assert(Math.hypot(a.x-b.x,a.z-b.z)<3.9,[role,clinic,e.room,a.x,a.z,b.x,b.z])}
 },role,clinic?'auzoan':'behea');
 const tick=async(n=1)=>{for(let i=0;i<n;i++){walk.draw(.06,time+=.06);await Promise.resolve()}};
 const wait=async(test,key,n=1000)=>{for(let i=0;i<n&&!test();i++)await tick();assert(test(),[key,role,clinic,walk.floor,hero?.x,hero?.z,panel.innerHTML.slice(-310),walk.current?.q])};
 walk.start();
 return {walk,tick,sheet,panel,utilities,player,wait,cmd:walk.command,get html(){return html},get dialog(){return talk},resume(){talk=null;walk.resume(true)}}
}
let rounds=0,steps=0,reloads=0;
for(const clinic of [false,true])for(const role of jobsList)for(let variant=0;variant<3;variant++){
 const slot=(clinic?'auzoa':'ospitalea')+'-'+role;
 const memory=variant?{guideStart:{[slot]:today-variant}}:{};
 let a=trial(role,clinic,memory);
 for(let i=0;i<3;i++){
  await a.wait(()=>a.dialog||a.sheet.open,'step '+i);
  const g=a.walk.guided;
  assert.equal(g.count,i);
  assert(!a.panel.innerHTML.includes('wday'));assert(!a.panel.innerHTML.includes('wmap'));
  assert(a.utilities.innerHTML.includes('Menua')&&!a.utilities.innerHTML.includes('Hiztegia'));
  if(g.kind==='sign'){
   assert(!a.html.includes('wask'));
   assert(a.html.includes('Testua</span>'));
   const item=g.item;
   const pick=str=>{
    const m=Array.from(a.html.matchAll(/wproof:(\d)"[^>]*><b>.<\/b><span>([^<]*)<\/span>/g),v=>v[2]);
    assert(m.includes(str));a.cmd('wproof',String(m.indexOf(str)))
   };
   pick(item.printed===item.answer?'Dagoen bezala utzi':item.answer);
   const html=a.html;a.sheet.close();a.cmd('wguide');assert.equal(a.html,html);assert(a.sheet.open);
   pick(item.reasons[0]);assert(a.html.includes('wgcontinue')&&!a.html.includes('wretry'));
   if(!variant)a.cmd('wgcontinue')
  }else if(g.kind==='talk'||g.kind==='consult'){
   if(g.kind==='talk')assert.equal(g.script[g.part].q,a.dialog.q);
   const n=a.walk.credit();assert.equal(n.count,i+1);assert.equal(a.walk.credit().count,i+1);
   if(!variant||i===2)a.resume()
  }else{
   assert.equal(g.kind,'practice');
   const t=taskFor(role,clinic,today);
   assert(a.html.includes('1. galdera'));
   const saved=a.html;a.sheet.close();a.cmd('wguide');assert.equal(saved,a.html);assert(a.sheet.open);
   for(const {item,choices} of t.questions){
    a.cmd('wanswer',String(choices.indexOf(item)));
    a.cmd('wnext')
   }
  }
  assert.equal(shift(memory,role,clinic).count,i+1);steps++;
  if(variant&&i<2){
   const next=guideStep(memory,role,clinic);a.walk.end();
   a=trial(role,clinic,memory);reloads++;assert.equal(a.walk.guided.label,next.label)
  }
 }
 assert.equal(a.walk.guided.kind,'end');assert(a.panel.innerHTML.includes('wgfree'));
 a.cmd('wgfree');assert(!a.walk.guided);assert(a.panel.innerHTML.includes('wmap'));a.walk.end();rounds++
}
console.log({guidedShifts:rounds,steps,reloads,framing});

