import {strict as assert} from 'node:assert';
import {stroll} from '../dist/stroll.mjs';
import {Stage,project} from '../dist/stage.mjs';
import {plans,sectors} from '../dist/wings.mjs';
import {cast} from '../dist/actors.mjs';
import {setMap,walkable} from '../dist/map.mjs';
import {rw,rh,buildPose} from '../dist/voxels.mjs';

let seed=41;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const noop=()=>'';
const el=()=>({classList:{add(){},remove(){}},style:{},firstElementChild:{style:{}},lastChild:{style:{}},
 querySelector:()=>({}),getBoundingClientRect:()=>({top:670,bottom:63}),contains:()=>false,replaceChildren(){},insertAdjacentHTML(){}});
global.document={getElementById:el};
const almost=(a,b,msg)=>assert(Math.abs(a-b)<.00001,[a,b,msg]);
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
let tracked=0,stops=0,approaches=0,autowalks=0;

for(const [w,h,hz] of [[390,844,60],[960,480,90],[1600,740,120],[1280,720,30]]){
 for(const [floor,key] of [['behea','ospitalea'],['auzoan','auzoa']]){
  for(const quiet of [false,true]){
   const held=new Set(),panel=el(),dt=1/hz;
   let t=0,origin,prev,roster,hero,stationary=null,moveCount=0,crop;
   const plan=plans[floor],stage=Object.create(Stage.prototype);
   Object.assign(stage,{w,h,cx:0,cy:0,scale:60,span:plan.width,rise:plan.height,
    base:{naturalWidth:plan.width*60,naturalHeight:plan.height*60},
    c:{drawImage:(...args)=>{crop=args}},setRoom:async()=>{},
    render:(people,job)=>{
     roster=people;hero=people.find(a=>a.id===job);
     const [u,v]=stage.point(hero.x,.98,hero.z);
     // Avatar anchor must stay fixed even as a turn, a label, or a button changes.
     origin??=[u,v];
     almost(origin[0],u,'horizontal tracking');almost(origin[1],v,'vertical tracking');
     const landmark=stage.point(sectors[key].x,0,1.8);
     const [lu,lv]=project(sectors[key].x,0,1.8);
     stage.drawBase();
     const [,x,y,sw,sh]=crop;
     almost(landmark[0],((lu+stage.span/2)*60-x)*w/sw,'background and actor X');
     almost(landmark[1],((lv+stage.rise/2)*60-y)*h/sh,'background and actor Y');
     const pos=project(hero.x,0,hero.z);
     if(prev){
      const meters=dist(prev.pos,pos),pixels=dist(prev.landmark,landmark);
      almost(meters*stage.scale,pixels,'Camera must advance on the same frame as the player');
      if(meters>1e-5){tracked++;moveCount++}
      else{stops++;almost(pixels,0,'No end drift')}
     }
     if(stationary)almost(dist(stationary,landmark),0,'NPC or delayed camera moved the scene');
     prev={landmark,pos}
    }
   });
   const tour=stroll({stage,held,panel,sheet:{close:noop},player:el(),pins:el(),utilities:el(),ico:noop,utility:noop,portrait:noop,act:(c,s)=>c+s,
     square:noop,memory:{},changed:noop,save:noop,seen:new Set(),learn:noop,notify:e=>assert.fail(e),reduced:()=>quiet,ambulance:{},talk:()=>assert.fail('Unrequested conversation')},2,floor);
   tour.start();await Promise.resolve();await Promise.resolve();
   const step=()=>tour.draw(dt,t+=dt);
   step();
   for(const direction of ['ArrowRight','ArrowDown','ArrowUp','ArrowLeft']){
    held.add(direction);for(let n=0;n<Math.ceil(.29*hz);n++)step();
    held.clear();stationary=prev.landmark;
    for(let n=0;n<Math.ceil(.12*hz);n++)step();
    stationary=null
   }
   assert(moveCount>hz*.63);
   stationary=prev.landmark;
   for(let i=0;i<2*hz&&!tour.current;i++)step();
   assert(tour.current);
   const p=roster.find(a=>a.id===tour.current.people[0]);
   assert(p?.task&&!tour.waiting);
   let moving=0,firstSpeed,lastSpeed,peak=0;
   for(let i=0;i<16*hz&&!tour.waiting;i++){
    const [x,z]=[p.x,p.z];step();
    const speed=Math.hypot(p.x-x,p.z-z)*hz;
    assert(speed<1.881,'No jump on approach');
    if(speed>.00001){firstSpeed??=speed;lastSpeed=speed;peak=Math.max(peak,speed);moving++}
   }
   assert(tour.waiting&&moving>hz*.27,'Walk in across multiple frames');
   assert(firstSpeed<peak&&lastSpeed<peak,'Ease in and brake');approaches++;
   tour.command('wlater');stationary=null;
   const [x,y]=stage.point(hero.x+.85,0,hero.z+.45);
   tour.click(x,y);
   const initial=moveCount;
   for(let n=0;n<hz*2;n++)step();
   assert(moveCount-initial>hz*.15,'Tap to walk');autowalks++;
   tour.end()
  }
 }
}
// The compact walkable masks retain the geometry of each floor.
let tested=0;
for(const s of Object.values(plans)){
 setMap(s.id);
 for(const d of s.edges){assert(walkable(...d.pos));tested++}
}
for(const id of cast.keys()){
 const {pixels,zbuf,left,top,right,bottom}=buildPose(id,0,4,0,false,false,0);
 assert(pixels.length===rw*rh*4&&zbuf.length===rw*rh);
 assert(left>=0&&top>=0&&right<=rw&&bottom<=rh&&right>left&&bottom>top);
}
console.log({trackedFrames:tracked,stationaryFrames:stops,approaches,autowalks,doors:tested});
console.log('Verified synchronous camera and crop, no drift after stopping, arrival speed and acceleration at 30, 60, 90 and 120 Hz, with and without reduced motion.');
