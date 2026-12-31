import {newCast,face,route,walk} from './map.mjs';
import {cast} from './actors.mjs';
import {rooms} from './visits.mjs';

export const onFloor=people=>people.filter(a=>!a.absent);
const staffAtDesk=(s,id)=>['desk','localDesk'].includes(s.room)&&id===4;
const spot=(a,[x,z],yaw=-.2)=>Object.assign(a,{x,z,yaw,absent:false,sitting:false,steps:[],arrive:null,walk:-1});
const guest=(s)=>['desk','localDesk'].includes(s.room)?s.people.find(p=>p!==4):s.people.includes(0)?0:s.people.includes(6)?6:s.people.includes(9)?9:s.people.includes(7)?7:s.people.includes(5)?(s.room==='workshop'?s.people.find(p=>p!==5):5):s.people[0];
export function destination(s,id,hand=1){
 const [x,z]=rooms[s.room][id===guest(s)?2:3];
 return [x*hand,z]
}
export function layout(s,old,previous,hand=1){
 const [zone,,visitor,worker,enter]=rooms[s.room],people=newCast();
 for(let id=people.length;id<cast.length;id++)people.push({id,x:0,z:0,walk:-1,steps:[],size:id===9?.741:1});
 people.forEach(a=>a.absent=true);
 const p=people[guest(s)],b=people[s.people.find(id=>id!==p.id)];
 const same=previous&&zone===rooms[previous.room][0];
 const patientInside=['ward','box','home','hospitalHome','door'].includes(s.room)&&[0,6,7].includes(p.id);
 const comesIn=patientInside?b:p;
 spot(p,patientInside?visitor:enter,2.88);spot(b,patientInside?enter:worker);
 if(same){
  for(const a of [p,b]){
   const origin=old[a.id];
   if(previous.people.includes(a.id)&&!staffAtDesk(previous,a.id)&&!staffAtDesk(s,a.id)){
     if(previous.room===s.room||a.id===comesIn.id)spot(a,[hand*origin.x,origin.z],hand*origin.yaw);
   }
  }
 }
 if(Math.hypot(p.x-b.x,p.z-b.z)<1.02)spot(comesIn,enter);
 face(p,b);face(b,p);
 if(staffAtDesk(s,4))b.yaw=-.28;
 // Keep the corridor in motion, but leave the consultation itself private.
 function person(id,pos,yaw=-.15,seat=false){
   if(!people[id].absent)return;
   spot(people[id],pos,yaw);people[id].sitting=seat
 }
 if(zone==='atarian'){
  if(s.along!==undefined)person(s.along,s.room==='transfer'?[.36,-1.94]:[-.22,-1.45],.55);
  return people
 }
 if(zone==='etxean'){
  if(s.along!==undefined)person(s.along,[5.97,.78],-.87);
  return people
 }
 if(zone==='zerbitzuak'){
  if(s.room==='linen')person(17,[-4.87,-1.54],.08);
  else person(16,[4.34,-1.45],-.2);
  return people
 }
 const foyer=['ospitalea','auzoa'].includes(zone);
 if(foyer){
   person(4,[-5.58,-2.62]);person(6,[-6.601,1.71],-.19,true);
   if(zone==='ospitalea')person(1,[5.12,-1.47],-.67);
   if(s.room!=='localForms')person(2,[3.042,-2.739],.38);
   if(s.room!=='lift'&&zone!=='auzoa')person(5,[-1.42,-2.559]);
 }else{
   person(6,[-8.336,2.063],-.12,true);
   if(zone==='odola'&&s.room==='queue'&&!s.people.includes(2))person(2,[4.44,-1.153],-.37);
   if(zone==='arreta'&&s.room==='rights')person(4,[-4.75,-1.354],-.672);
   if(zone==='haurrak'){
    if(s.room==='kids')person(2,[4.409,-1.323],-.513);
    else person(10,[-4.312,-1.633],-.8);
    if(s.family){
     const pos=s.room==='kids'?[-5.125,-2.523]:[3.372,-2.453];
     if(!s.people.includes(7))person(7,pos,.011);
     else if(!s.people.includes(9))person(9,pos,.181)
    }
   }
   if(zone==='hezurrak'){
    if(s.room==='trauma')person(14,[4.893,-1.136],.262);
    else person(11,[-4.42,-1.599],-.753)
   }
   if(zone==='bihotza'){
    if(s.room==='heart')person(2,[4.405,-1.245],.252);
    else person(12,[-4.421,-1.558],-.646)
   }
   if(zone==='kirurgia'&&s.room==='recovery')person(13,[-4.623,-1.551],-.372);
   if(zone==='kontsultak'||zone==='familia'){
    if(s.room==='nurse'||s.room==='localNurse')person(1,[-4.524,-1.515],-.761);
    else person(2,[4.44,-1.131],.492);
   }
   if(zone==='larrialdiak'&&s.room!=='box')person(1,[4.98,-1.52],.22);
   if(zone==='solairua'&&s.room!=='workshop')person(5,[-4.221,-1.609],-.623);
 }
 const wander=(id,vertices,delay)=>{
   if(!people[id].absent)return;
   const a=people[id],back=Math.random()<.5;
   if(back)vertices.reverse();
   spot(a,vertices[0],back?-1.35:1.55);
   Object.assign(a,{tour:vertices,stop:0,rest:delay,drift:true,speed:1.05+Math.random()*.38})
 };
 if(!s.privacy&&zone!=='kirurgia')wander(7,foyer?[[-4.77,3.98],[-1.31,3.872],[5.16,4.059],[6.79,1.284]]:[[-7.495,4.07],[1.84,4.014],[6.389,3.992]],.84);
 else if(s.privacy)person(7,zone==='solairua'?[6.492,2.213]:[6.538,2.236]);
 wander(3,foyer?[[-4.43,.321],[-1.524,.417],[2.554,.772],[5.453,.69]]:[[-6.224,2.657],[-1.483,2.657],[6.582,2.657]],1.37);
 if(people[7].absent&&people[3].absent)person(7,[-5.635,3.99]);
 if(foyer&&hand<0)for(const a of onFloor(people)){
  a.x=-a.x;a.yaw=-a.yaw;
  if(a.tour)a.tour=a.tour.map(([x,z])=>[-x,z])
 }
 return people
}
export function activity(actors,dt,paused){
 if(paused)return;
 for(const a of actors){
   if(!a.drift||a.steps.length)continue;
   a.rest-=dt;if(a.rest>0)continue;
   if(a.stop===a.tour.length-1){a.tour.reverse();a.stop=0}
   const goal=a.tour[++a.stop];
   if(actors.some(b=>!b.absent&&!b.drift&&!b.sitting&&Math.hypot(goal[0]-b.x,goal[1]-b.z)<1.17)){
     a.rest=1;continue
   }
   const p=route(a,goal,onFloor(actors));
   walk(a,p,()=>{a.rest=1.5+Math.random()*4.1;a.yaw=-.32});
 }
}
export function meet(s,actors,done,hand=1){
 const pair=s.people.map(i=>actors[i]);
 let left=pair.length;
 const arrive=()=>{
  if(--left)return;
  face(pair[0],pair[1]);face(pair[1],pair[0]);
  const right=pair[0].x<pair[1].x?1:-1;
  if(['desk','localDesk'].includes(s.room)){actors[4].yaw=.08*hand;actors[guest(s)].yaw=-1.82*hand}
  else {pair[0].yaw=-Math.PI/8+right*.93;pair[1].yaw=-Math.PI/8-right*.93}
  done()
 };
 for(const a of pair){
  const pos=destination(s,a.id,hand);
  if(Math.hypot(a.x-pos[0],a.z-pos[1])<.09){arrive();continue}
  const path=route(a,pos,onFloor(actors));
  if(!path.length){spot(a,pos);arrive()}else walk(a,path,arrive)
 }
}
