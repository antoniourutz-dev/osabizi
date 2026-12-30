import {plans} from './wings.mjs';
import {project,clamp} from './stage.mjs';
import {places} from './stories.mjs';
const {round,abs,hypot,sin,cos,min,max}=Math;
export const spawn=[
 [-2.30,3.66,-.16,1.022],[5.01,-1.12,-.67,1.05],[1.84,-.96,-.11,1],[4.66,2.37,-.91,1.028],
 [-5.59,-2.63,-.04,1.025],[-1.28,-2.35,.04,.99],[-6.60,1.71,-.19,.973],[-3.457,.84,.15,.951]
];
export function newCast(){
 return spawn.map(([x,z,yaw,size],id)=>({x,z,id,yaw,size,walk:-1,sitting:id===6,steps:[],arrive:null}))
}
const foyer=[
 [-9.9,-4.47,-8.4,-1.77],[-7.76,-4.65,-3.76,-3.57],[-8.75,-1.97,-2.69,-.81],
 [-9.78,-.31,-8.76,.49],[-9.133,1.24,-5.073,2.23],[-7.971,3.02,-6.11,4.0],
 [-9.86,3.3,-8.89,4.39],[-2.881,-4.406,-1.98,-3.16],[-1.86,-4.86,2.044,-3.742],
 [2.4,-4.61,4,-3.406],[5.87,-3.918,8.604,-.068],[8.95,-4.22,9.86,.28],[8.598,.42,9.5,1.11],
 [7.31,2.607,8.816,3.584],[1.997,2.005,3.182,3.38]
];
let blocks=foyer;
const common=[
 [-.2,-4.7,.2,1.14],[-.4,1.416,.41,2.24],[-10,.87,-7.16,1.17],[-2.85,.87,2.85,1.17],[7.16,.87,10,1.17],
 [-9.7,1.56,-7.81,2.46],[7.81,1.56,9.7,2.46],[-9.5,3.2,-8.675,4.039],[7.17,2.58,9.56,3.96],
 [-9.58,-4.7,-.58,-3.22],[-9.57,-3.13,-6.005,-.708],[-9.54,-.74,-8.616,.562],[-6.47,-.758,-5.535,.34],
 [-2.856,-3.234,-.529,-.684],[.62,-4.71,9.75,-3.211],[.642,-3.26,2.38,.22],[5.87,-3.25,9.71,-.07],[8.65,-.08,9.57,1.21]
];
const floors={
 farmazia:common,errehab:common,hizkuntza:common,ama:common,ahoa:common,
 auzoa:foyer,familia:common,odola:common,etxean:common,zerbitzuak:common,
 atarian:[[-8.37,-1.38,-1.32,1.39],[-10,-5,10,-3.35],[-10,2.7,-7,4.7],[7,2.7,10,4.7]],
 haurrak:common,hezurrak:common,bihotza:common,kirurgia:common,ospitalea:foyer,zentroa:foyer,arreta:common.concat([[6.1,-.19,7.011,.38],[.74,-.05,2.03,.22]]),solairua:common,kontsultak:common,larrialdiak:common};
for(const plan of Object.values(plans)){
 if(plan.row.length<2)continue;
 const full=[];
 for(const {x,key} of plan.row){
  for(const [a,b,c,d] of floors[key]){
   if(key==='auzoa'&&a===1.997)continue;
   full.push([x+a,b,x+c,d])
  }
  for(const dx of [-10.2,10.2])full.push([x+dx-.25,-5,x+dx+.25,2.52]);
 }
 if(['lehena','bigarrena','hirugarrena'].includes(plan.id))full.push([-13.28,-4.8,-7.12,-3.47]);
 floors[plan.id]=full
}
let radius=9.49,front=4.7;
export function walkable(x,z){
 const r=.302;
 if(x< -radius||x>radius||z< -4.145||z>front)return false;
 return !blocks.some(b=>x>b[0]-r&&x<b[2]+r&&z>b[1]-r&&z<b[3]+r)
}
function sight(x,z,x1,z1){
 if(!walkable(x,z)||!walkable(x1,z1))return false;
 const r=.302,dx=x1-x,dz=z1-z;
 for(const [left,back,right,front] of blocks){
    let lo=0,hi=1;
    if(abs(dx)<1e-8){if(x<=left-r||x>=right+r)continue}
    else{
      const a=(left-r-x)/dx,b=(right+r-x)/dx;
      lo=max(lo,min(a,b));hi=min(hi,max(a,b))
    }
    if(abs(dz)<1e-8){if(z<=back-r||z>=front+r)continue}
    else{
      const a=(back-r-z)/dz,b=(front+r-z)/dz;
      lo=max(lo,min(a,b));hi=min(hi,max(a,b))
    }
    if(lo<hi)return false
 }
 return true
}
let valid,edges,activeFloor,grid,cols,half;
export function setMap(id){
 if(activeFloor===id)return;
 activeFloor=id;blocks=floors[id];
 radius=plans[id]?.radius||9.49;
 front=radius>10?5.78:4.7;
 half=Math.ceil(radius*5)+1;cols=2*half+1;const rows=Math.ceil(front*5)+24;
 grid=Array.from({length:cols*rows},(_,i)=>[(i%cols-half)*.2,(Math.floor(i/cols)-22)*.2]);
 valid=grid.map(([x,z])=>walkable(x,z));
 edges=grid.map((_,i)=>{
   if(!valid[i])return [];
   const e=[];
   for(const d of [1,-1,cols,-cols])if(valid[i+d])e.push(i+d);
   for(const dx of [-1,1])for(const dz of [cols,-cols]){
    if(valid[i+dx]&&valid[i+dz]&&valid[i+dx+dz])e.push(i+dx+dz)
   }
   return e
 })
}
setMap("ospitalea");
function closest([x,z]){
 let best=1e5,ret=0,inside=walkable(x,z);
 const nearest=(round(z*5)+22)*cols+half+round(x*5);
 if(inside&&valid[nearest]&&sight(x,z,...grid[nearest]))return nearest;
 grid.forEach(([a,b],k)=>{if(!valid[k])return;let d=(x-a)**2+(z-b)**2;if(inside&&d>1.2)return;if(d<best&&(!inside||sight(x,z,a,b))){best=d;ret=k}});
 return ret
}
export const canReach=(a,b)=>sight(a.x,a.z,b.x,b.z);
export function approach(actor,destination,people=[]){
 if(typeof destination==='string'){
   let spot=places[destination].spot;
   if(destination==='paper'&&actor.id===4&&actor.z<-1.8)return [-4.26,-2.47];
   return spot
 }
 if(Array.isArray(destination))return destination;
 const {x,z,id}=destination;
 if(blocks===foyer&&id===4&&z< -2.02&&x<-3)return [-5.55,-.181];
 if(id===6&&destination.sitting)return [-5.188,2.871];
 let best=Infinity,point;
 for(let k=0;k<16;k++){
   let az=Math.PI*k/8,dx=sin(az)*1.68,dz=cos(az)*1.68;
   const a=x+dx,b=z+dz;
   if(!walkable(a,b))continue;
   const [u,v]=project(dx,0,dz);
   const other=people.some(p=>p.id!==actor.id&&p.id!==id&&hypot(p.x-a,p.z-b)<1.07);
   const cost=hypot(a-actor.x,b-actor.z)*.37+abs(v)*1.31+(other?6:0)+(sight(a,b,x,z)?0:4)-abs(u)*.56;
   if(cost<best){point=[a,b];best=cost}
 }
 return point||[x+1.482,z]
}
export function route(actor,goal,people=[]){
 const start=[actor.x,actor.z],from=closest(start),to=closest(goal);
 const end=walkable(...goal)?goal:grid[to];
 const avoid=people.filter(p=>p.id!==actor.id&&hypot(p.x-end[0],p.z-end[1])>.81&&hypot(p.x-start[0],p.z-start[1])>.81);
 const clear=(a,b,c,d)=>{
   if(!sight(a,b,c,d))return false;
   for(let p of avoid){
    let u=clamp(((p.x-a)*(c-a)+(p.z-b)*(d-b))/((c-a)**2+(d-b)**2||1),0,1);
    if(hypot(p.x-a-u*(c-a),p.z-b-u*(d-b))<.754)return false
   }
   return true
 };
 if(clear(...start,...end))return [end];
 let prev=new Int32Array(grid.length).fill(-1),dist=new Float32Array(grid.length).fill(Infinity);
 // The walkable grid spans a whole floor. Keep the A* frontier in a
 // binary heap so a long crossing doesn't block the first animation frame.
 const seen=new Uint8Array(grid.length),open=[];
 const push=k=>{
  let i=open.length;
  const entry=[k,dist[k]+hypot(grid[k][0]-end[0],grid[k][1]-end[1])];
  while(i>0){
   const parent=(i-1)>>1;
   if(open[parent][1]<=entry[1])break;
   open[i]=open[parent];i=parent
  }
  open[i]=entry
 };
 const pop=()=>{
  const k=open[0][0],last=open.pop();
  if(!open.length)return k;
  let i=0;
  while(2*i+1<open.length){
   let j=2*i+1;
   if(j+1<open.length&&open[j+1][1]<open[j][1])j++;
   if(open[j][1]>=last[1])break;
   open[i]=open[j];i=j
  }
  open[i]=last;
  return k
 };
 dist[from]=0;push(from);
 while(open.length){
  const u=pop();if(seen[u])continue;seen[u]=1;
  if(u===to)break;
  for(let v of edges[u]){
    if(seen[v])continue;
    const [x,z]=grid[v];
    const nd=dist[u]+hypot(grid[u][0]-x,grid[u][1]-z)+(avoid.some(o=>hypot(o.x-x,o.z-z)<.76)?1:0);
    if(nd<dist[v]){dist[v]=nd;prev[v]=u;push(v)}
  }
 }
 if(!seen[to])return [];
 let path=[end],cur=to;
 while(cur!==from&&cur>=0){path.unshift(grid[cur]);cur=prev[cur]}
 path.unshift(start);
 const result=[];
 for(let i=0;i<path.length-1;){
   let j=path.length-1;while(j>i+1&&!clear(...path[i],...path[j]))j--;
   result.push(path[j]);i=j;
 }
 return result
}
export function walk(person,points,done=null){person.steps=points;person.arrive=done;person.walk=0}
export function face(a,b){if(hypot(a.x-b.x,a.z-b.z)>.1)a.yaw=Math.atan2(b.x-a.x,b.z-a.z)}
export function move(person,dt,speed){
 if(!person.steps.length)return;
 let left=speed*dt;
 while(person.steps.length){
   const [x,z]=person.steps[0],dx=x-person.x,dz=z-person.z,d=hypot(dx,dz);
   if(d>.001)person.yaw=Math.atan2(dx,dz);
   person.walk=(person.walk+min(left,d)*.78)%1;
   if(d>left){person.x+=dx*left/d;person.z+=dz*left/d;break}
   person.x=x;person.z=z;person.steps.shift();left-=d;
   if(!person.steps.length){
     person.walk=-1;const next=person.arrive;person.arrive=null;next?.();break
   }
 }
}

