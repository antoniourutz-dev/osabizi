import {situations} from './rounds.mjs';
import {project} from './stage.mjs';
import {walkable,canReach,route,face,walk} from './map.mjs';
import {onFloor} from './life.mjs';
import {sectorAt} from './wings.mjs';
import {stop,inHall} from './routine.mjs';

const {abs,hypot,sin,cos,PI}=Math;
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const screenGap=(a,b)=>abs(project(a.x-b.x,0,a.z-b.z)[0]);
const caller=e=>e.people[0];
export const publicVoice=id=>[0,6,7,9].includes(id);
export const canVisit=(a,zone)=>a&&!a.absent&&!a.task&&!a.returning&&!a.leaving&&!a.sitting&&
 (a.opacity??1)>.9&&a.floor===zone.id&&sectorAt(zone.id,a.x)===zone;

// A request only comes from a person already present in the service.
// Keep children with their accompanying adult and patients in public areas.
export function localCaller(e,actors,me,zone){
 const id=caller(e);
 if(e.people[1]!==me.id||id===9||!canVisit(actors[id],zone))return false;
 if(publicVoice(id)){
  if(me.z<1.46&&['zerbitzuak','kirurgia','solairua','farmazia'].includes(zone.key)&&
   (inHall(e)||['kitchen','linen','surgery','workshop','lab'].includes((me.x-zone.x)*zone.hand<0?zone.left:zone.right)))return false;
 }
 return true
}
export function chooseEncounter(zone,actors,me,memory,previous,{opening=false,first=false,nearRoom='',defer=null,random=Math.random}={}){
 const key=zone.key+'-'+me.id,list=situations(zone.key,me.id);
 const seen=memory[key]||[];
 let pool=list.filter(s=>s!==defer&&localCaller(s[0],actors,me,zone));
 if(!pool.length)return null;
 const keep=filter=>{const a=pool.filter(filter);if(a.length)pool=a};
 // Start with a two-stop duty at either entrance. Visits to a specific room
 // respect the room first, including on a second stop on the same floor.
 if(opening)keep(s=>s.length>1);
 if(nearRoom)keep(([e])=>e.room===nearRoom);
 const unseen=pool.filter(s=>!seen.includes(list.indexOf(s)));
 if(unseen.length)pool=unseen;
 else if(!first&&seen.length<list.length)return null;
 keep(([e])=>e.q!==memory.last);
 if(previous>=0){
  keep(([e])=>publicVoice(caller(e))!==publicVoice(previous));
  keep(([e])=>caller(e)!==previous)
 }
 if(first||random()<.7)keep(([e])=>e.encounter||e.local||opening);
 keep(([e])=>distance(actors[caller(e)],me)<12);
 keep(([e])=>distance(actors[caller(e)],me)>2.52);
 return pool[Math.floor(random()*pool.length)]
}

// Use only a colleague who is actually on duty nearby. A question enters
// the rotation when the colleague arrives, never when walking past a zone.
export function chooseVisitor(zone,actors,me,memory,board,previous,random=Math.random){
 const list=situations(zone.key,22),key=zone.key+'-22';
 const seen=memory[key]||[];
 const atWork=list.filter(([e])=>canVisit(actors[caller(e)],zone));
 if(!atWork.length)return null;
 let pool=atWork.filter(s=>!seen.includes(list.indexOf(s)));
 if(!pool.length)pool=atWork;
 const prefer=fn=>{const keep=pool.filter(([e])=>fn(e));if(keep.length)pool=keep};
 prefer(e=>e.q!==memory.last);
 // Rotate disciplines without asking someone on the other side of a wall
 // to leave a ward for a distant corridor.
 if(board)prefer(e=>e.room===(board.index?zone.right:zone.left)&&e.style);
 if(!seen.length||board||random()<.82)prefer(e=>e.advice<0);
 prefer(e=>caller(e)!==previous);
 if(!seen.length||board||random()<.74)prefer(e=>e.style);
 prefer(e=>distance(actors[caller(e)],me)<11);
 return pool[Math.floor(random()*pool.length)]
}
export function rememberArrival(zone,script,memory,role=22){
 const list=situations(zone.key,role),key=zone.key+'-'+role,index=list.indexOf(script);
 if(index<0)return;
 const seen=memory[key]||[];
 memory[key]=[...(seen.length>=list.length?[]:seen.filter(i=>i!==index)),index];
 memory.last=script[0].q
}

// At reception the desk is the point of contact. The patient waits
// on the public side rather than walking into the staff area.
function behindDesk(me){
 if(me.id!==4||me.z> -2.22)return false;
 const s=sectorAt(me.floor,me.x);
 return ['ospitalea','auzoa'].includes(s.key)&&(me.x-s.x)*s.hand< -3&&(me.x-s.x)*s.hand> -8.3
}
function deskSpot(me,others){
 for(const dx of [0,.92,-.92,1.3,-1.3]){
  const x=me.x+dx,z=-.17;
  if(walkable(x,z)&&!others.some(a=>distance(a,{x,z})<1.04))return [x,z]
 }
}

// Use an unoccupied place alongside the player. Both people must be visible to
// each other without a wall, counter, or cupboard separating them.
export function beside(worker,me,people){
 const others=onFloor(people).filter(a=>a!==worker&&a!==me);
 if(behindDesk(me)&&publicVoice(worker.id))return deskSpot(me,others);
 let best=Infinity,point;
 for(const r of [1.76,2.1,1.48])for(let i=0;i<24;i++){
  const t=PI/8+i*PI/12,dx=r*cos(t),dz=r*sin(t);
  const x=me.x+dx,z=me.z+dz,p={x,z};
  if(!walkable(x,z)||!canReach(me,p)||screenGap(p,me)<=1.03||
     sectorAt(me.floor,x)!==sectorAt(me.floor,me.x)||others.some(a=>distance(a,p)<1.07))continue;
  const [u,v]=project(dx,0,dz);
  // Acknowledge the depth of the 3D view, not just ground clearance.
  const hidden=others.some(a=>screenGap(a,p)<1.02&&abs(project(a.x-x,0,a.z-z)[1])<1.38);
  const cost=distance(worker,p)*.33+abs(v)*1.8-abs(u)*.27+(hidden?4:0)+abs(r-1.76)*1.55+
   (abs(u)<1.25?2:0)+(canReach(worker,p)?0:1.1);
  if(cost<best){point=[x,z];best=cost}
 }
 return point
}
export function closeBy(worker,me){
 const d=distance(worker,me);
 if(behindDesk(me)&&publicVoice(worker.id)){
  return worker.z>=-.46&&worker.z<.26&&abs(worker.x-me.x)<1.45&&d<3.7
 }
 return d>=1.13&&d<=2.38&&screenGap(worker,me)>1.03&&canReach(worker,me)
}
export function approachPlayer(worker,me,people){
 if(worker.absent||worker.leaving)return false;
 if(closeBy(worker,me)){
  stop(worker);worker.task=true;face(worker,me);return true
 }
 const spot=beside(worker,me,people);
 if(!spot)return false;
 const points=route(worker,spot,onFloor(people));
 if(!points.length)return false;
 stop(worker);worker.task=true;walk(worker,points,()=>face(worker,me));
 return true
}

// Store only stable exercise identifiers. No free text or personal details.
export const phraseKey=e=>[e.room,caller(e),e.style||e.advice,e.word].join('/');
export function savePhrase(e,memory){
 const key=phraseKey(e);
 memory.phrases=[key,...(memory.phrases||[]).filter(k=>k!==key)]
}
