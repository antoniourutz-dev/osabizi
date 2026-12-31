import {plans,sectors,sectorAt,relocated} from './wings.mjs';
import {rooms} from './visits.mjs';
import {cast} from './actors.mjs';
import {walkable,route,walk,face,easeWalk,move,canReach} from './map.mjs';
import {onFloor} from './life.mjs';
const {hypot,abs,min}=Math;
export const jobsList=[22,0,1,2,3,4,5];
// A post and, for mobile staff, a sequence of service or waiting points.
// They return to the same post when a request has been handled.
const posts={
 behea:[
 [8,-15.45,-1.34],[18,-25.1,-.9],[4,-5.58,-2.62],[6,-4.31,2.78],
 [5,3.54,-1.96,[4.17,2.15],[1.41,-2.15]],[1,4.81,-1.22],
 [2,16.98,-.99,[20.77,3.54],[24.16,-.81]],[15,23.71,-.72],
 // Ane collects her papers at the far end of the desk, clear of the speaker.
 [0,-3.43,.73,[-2.89,-.18],[-3.63,2.51]],[3,7.28,4.99,[16.12,2.37],[20.41,4.91],[7.28,4.99],[.61,-1.44]],
 [7,-14.44,4.56,[-16.41,1.74],[-24.44,2.35]],[22,.62,2.74,[-6.59,4.61],[-16.48,2.88],[-23.61,-1.47],[-6.59,4.61]]],
 lehena:[
 [11,-27.14,-1.23],[14,-18.54,-1.12],[1,-.67,-1.16],[2,7.92,-1.46,[6.48,2.26],[-1.78,1.94]],
 [12,18.98,-.89],[21,28.76,-1.23],[4,-10.73,1.32], [6,-22.09,4.72,[-27.97,2.46],[-18.41,2.47]],
 [7,10.48,5.08,[18.77,2.31],[8.46,2.52]],[3,-5.64,4.37,[-10.19,-1.62],[-19.37,2.36]],[0,26.83,2.71]],
 bigarrena:[
 [17,-27.35,-1.46],[16,-18.27,-1.41,[-19.49,2.47],[-12.24,4.61]],
 [5,-.88,-1.22],[20,6.16,-1.62,[5.83,2.74],[-1.37,2.48]],
 [13,19.81,-1.35],[2,26.83,-1.33,[27.45,3.04],[20.26,2.09]],[0,6.95,4.76],
 [3,-13.21,4.59,[-19.07,2.31],[-10.28,2.43],[7.83,2.47]],[21,10.99,5.04],[1,4.39,3.28]],
 hirugarrena:[
 [23,-27.43,-1.35],[24,-18.38,-1.16],[25,-.61,-1.31],[26,7.7,-.93],[22,19.3,-1.35],[27,28.65,-1.32],
 [3,-5.61,4.76,[-18.14,2.3],[-10.26,1.27]],[0,-25.87,2.71], [6,-2.83,2.68],
 [2,14.57,4.71,[18.67,2.41],[28.13,2.48]],[1,25.44,4.52],[7,10.58,4.86]],
 auzoan:[
 [10,-34.38,-1.12],[9,-35.62,-.54],[7,-33.95,.45],[21,-25.61,-1.42],[4,-15.78,-2.62],
 [6,-14.49,2.82],[18,-5.22,-.71],[2,15.46,-1.24,[6.73,-.84],[6.71,2.41]],
 [1,26.67,-1.32],[19,35.65,-1.12],[0,5.72,.05,[6.65,2.27],[14.07,2.56]],
 [22,-9.58,2.74,[-14.04,4.86],[-25.93,2.36],[-14.04,4.86]],
 [3,2.77,5.11,[6.38,1.93],[14.56,4.69],[-6.23,2.76]],[5,-6.66,-1.96]],
 auzoc:[
 [18,-13.57,-1.47],[4,-5.27,-1.89],[6,-14.45,3.54,[-15.17,.23],[-7.88,3.64]],
 [7,-5.99,2.77],[22,-9.41,3.35],[29,6.27,-1.15],[2,14.61,-1.53],
 [0,6.24,2.55,[14.52,3.28],[15.27,-.63]],[3,12.76,3.99,[5.44,4.51],[9.43,2.53]],[5,18.05,4.88]],
 auzob:[
 [19,-14.08,-1.21],[21,-5.32,-1.27],[28,6.6,-1.46],[29,14.92,-1.28],
 [7,-6.84,2.49],[0,-14.56,2.73],[2,-3.47,4.61,[-5.38,2.48],[6.72,2.35]],
 [3,9.42,4.7,[5.04,2.51],[14.81,2.68]], [6,14.35,2.63]],
 atarian:[[15,-.25,.8],[6,2.05,-.42],[2,5.88,-1.68],[3,6.03,2.39]]
};
// Short errands between real posts. Each route ends back at the worker's
// original post. A line is spoken only if the other person is still there.
export const errands={
 behea:[
  [6,4,[-5.08,-.24],'Hemen da harrera?','Bai, zertan lagundu?'],
  [18,8,[-16.58,-.12],'Hona hemen inprimakiak.','Eskerrik asko, Lur!'],
  [15,2,[15.51,-.14],'Ohatila prest dago.','Ongi, eskerrik asko.']],
 lehena:[
  [14,11,[-28.46,-.24],'Irudiak prest daude.','Orain ikusiko ditut.'],
  [21,12,[20.27,-.08],'Iritsi da hurrengo pazientea.','Bai, deituko diot.']],
 bigarrena:[
  [5,20,[5.99,.39],'Atea ondo ixten da orain?','Bai, konponduta dago.'],
  [21,13,[18.39,-.42],'Bilerara zatoz?','Bai, berehala.']],
 hirugarrena:[
  [24,23,[-28.51,-.21],'Ekarri ditut etiketak.','Utzi hemen, mesedez.'],
  [26,25,[-1.85,-.13],'Gela libre dago?','Bai, sar zaitez.'],
  [1,27,[27.22,-.29],'Hemen da ikastaroa?','Bai, ongi etorri!']],
 auzoan:[
  [6,4,[-15.28,-.24],'Egun on, hitzordua dut.','Egun on! Esan, mesedez.'],
  [21,10,[-33.96,-2.62],'Familia iritsi da.','Orain aterako naiz.'],
  [19,1,[25.51,-.09],'Elkarrekin ikusiko dugu?','Bai, goazen.']],
 auzoc:[
  [4,18,[-13.55,.33],'Familia iritsi da.','Eskerrik asko, Maialen.'],
  [2,29,[5.39,.31],'Loreontziak prest daude.','Goazen lorategira!']],
 auzob:[
  [28,29,[13.45,-.04],'Tailerra hastera doa.','Banoa!'],
  [21,19,[-15.29,-.16],'Gela prest dago.','Milesker, Nora!']]
};
export const stop=a=>{a.steps=[];a.arrive=null;a.walk=-1};
export function place(a,x,z){
 stop(a);Object.assign(a,{x,z,sitting:false,absent:false,yaw:-.29,opacity:1,leaving:false,task:false,returning:false})
}
const vacant=(all,a,[x,z],gap=1.03)=>walkable(x,z)&&onFloor(all).every(p=>p===a||hypot(p.x-x,p.z-z)>gap);
export function freePosition(all,a,[x,z]){
 for(const [u,v] of [[0,0],[1.22,0],[-1.22,0],[0,1.16],[0,-1.16],[.99,1.04],[-.99,1.04],[1.91,.54],[-1.91,.54],[0,2.22]]){
  if(vacant(all,a,[x+u,z+v]))return [x+u,z+v]
 }
 return [x,z]
}
export const deskPosition=(all,player,zone)=>freePosition(all,player,[zone.x-5.18*zone.hand,-.182]);
export function populate(floor,role,start){
 const all=cast.map((_,id)=>({id,x:0,z:0,walk:-1,absent:true,steps:[],size:id===9?.741:1,floor}));
 place(all[role],...start);all[role].home=start;
 for(const [id,X,Z,...route] of posts[floor]){
  const [x,z]=relocated(floor,[X,Z]),stops=route.map(p=>relocated(floor,p));
  const a=all[id];a.home=[x,z];a.calls=stops;a.index=0;a.delay=id===22?24:1.5+Math.random()*7;
  const errand=errands[floor]?.find(row=>row[0]===id);
  if(errand){
   a.errand=errand;a.calls=[relocated(floor,errand[2])];a.delay=5+Math.random()*9
  }
  if(role===id)continue;
  place(a,...freePosition(all,a,[x,z]));
 }
 return all
}
function doorPosition(a,near){
 const p=plans[a.floor];
 const choices=p.edges.filter(e=>e.key!=='atarian'||[0,1,2,3,6,7,15].includes(a.id));
 const door=choices.sort((a,b)=>abs(a.pos[0]-near[0])-abs(b.pos[0]-near[0]))[0];
 return door.pos
}
function entrance(all,a,near){
 const [x,z]=doorPosition(a,near);
 const t=freePosition(all,a,[x,z]);
 place(a,...t);a.origin=t;a.opacity=0;
 a.yaw=z<0?-.2:Math.PI;
}
// Outside contacts enter through an actual doorway and leave through it.
// A visible character is never placed directly at the conversation point.
export function takeControl(all,n,former){
 const a=all[n];
 if(a.absent)entrance(all,a,[former.x,former.z]);
 stop(a);a.leaving=a.returning=a.task=false;
 a.home??=a.origin||[a.x,a.z];
 return a
}
const atZone=e=>sectors[rooms[e.room][0]];
export const inHall=e=>['kitchen','linen','workshop','surgery','lab'].includes(e.room)&&e.people.some(n=>[0,6,7,9].includes(n));
export function targetPoint(e){
 const s=atZone(e);
 if(inHall(e))return [s.x+s.hand*(s.left===e.room?-4.76:4.76),2.88];
 if(s.key==='atarian')return e.room==='transfer'?[4.52,-1.18]:[.07,.08];
 if(s.key==='ospitalea'||s.key==='auzoa'){
  const pos={desk:[-4.34,-.16],localDesk:[-4.34,-.16],passage:[.6,.38],localPassage:[.44,.65],localWait:[-4.31,2.78],wait:[-4.31,2.78],lift:[1.23,-1.88],chair:[4.23,1.94],localForms:[4.81,-.42]};
  const [x,z]=pos[e.room]||[3.4,.53];return [s.x+x*s.hand,z]
 }
 const [x,z]=rooms[e.room][3];return [s.x+x*s.hand,z]
}
export function stationPerson(all,id,e,me){
 const a=all[id],[x,z]=targetPoint(e),s=atZone(e);
 const desk=id===4&&['desk','localDesk'].includes(e.room);
 const dest=desk?[s.x-5.58*s.hand,-2.62]:e.room==='bay'&&id===6?[2.05,-.42]:e.room==='bay'&&id===15?[-.25,.8]:[x,z];
 if(a.absent)entrance(all,a,dest);
 stop(a);a.leaving=a.returning=false;a.task=true;a.hurry=0;
 const target=freePosition(all,a,dest);
 const gap=hypot(a.x-target[0],a.z-target[1]);
 if(gap<.46){face(a,me);return a}
 const direct=route(a,target,onFloor(all));
 if(!direct.length)throw Error('Missing service route '+[id,e.room,a.x,a.z,target]);
 walk(a,direct,()=>face(a,me));
 return a
}
export function release(all,a){
 if(!a||a.absent)return;
 stop(a);a.task=false;a.returning=true;a.leaving=false;
 if(!a.calls&&!a.origin)a.origin=doorPosition(a,[a.x,a.z]);
 const dest=a.origin||a.home;
 const finish=()=>{a.returning=false;a.yaw=-.29;a.delay=6+Math.random()*6;if(a.origin)a.leaving=true};
 if(!dest||hypot(a.x-dest[0],a.z-dest[1])<.38){finish();return}
 const pts=route(a,freePosition(all,a,dest),onFloor(all));
 if(pts.length)walk(a,pts,finish);else finish()
}
export function activity(all,dt,player,escort,quiet,onChat){
 for(const a of all){
  if(a.absent)continue;
  if(a.leaving){
   a.opacity=Math.max(0,a.opacity-dt*3);
   if(a.opacity===0){a.absent=true;a.origin=null;a.leaving=false}
   continue
  }
  a.opacity=min(1,(a.opacity??1)+dt*3);
  if(a===player)continue;
  if(a.steps.length){
   // Give way to the player. A walker continues if the player pauses there.
   const standing=hypot(a.x-player.x,a.z-player.z);
   if(!a.task&&a.id!==escort&&standing<1.32&&player.walk>=0)continue;
   // Reduced motion suppresses gestures, never the walk from the real post.
   if(a.id===escort)move(a,dt,5.08);
   else easeWalk(a,dt,a.task?a.hurry||1.88:a.returning?1.68:1.4);
   continue
  }
  if(a.task||a.id===escort||!a.calls?.length||quiet)continue;
  if((a.delay-=dt)>0)continue;
  const dest=a.index===a.calls.length?a.home:a.calls[a.index];
  a.index=(a.index+1)%(a.calls.length+1);a.delay=5+Math.random()*7;
  if(!vacant(all,a,dest))continue;
  const pts=route(a,dest,onFloor(all));
  if(pts.length)walk(a,pts,()=>{
   a.yaw=dest[1]<1?-.3:Math.PI;a.delay=3.9+Math.random()*5;
   if(!a.errand)return;
   if(dest===a.home){a.delay=26+Math.random()*25;return}
   const [,id,,line,reply]=a.errand,b=all[id];
   if(b===player||b.absent||b.task||b.returning||b.steps.length||b.leaving||hypot(b.x-a.x,b.z-a.z)>2.65)return;
   if(b.id!==4&&!canReach(a,b))return;
   a.delay=6.9+Math.random()*2;face(a,b);
   if(onChat)onChat(a,b,line,reply)
  })
 }
}
export function partnerWeight(all,e,zone){
 const a=all[e.other],pt=targetPoint(e.item);
 if(a.absent||a.leaving)return 0;
 const d=hypot(a.x-pt[0],a.z-pt[1]);
 if(!jobsList.includes(a.id)&&![6,7,9,15,21].includes(a.id)&&sectorAt(a.floor,a.x)!==zone)return 0;
 return d<8?3:d<19?2:1
}
