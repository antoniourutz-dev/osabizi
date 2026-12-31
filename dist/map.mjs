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
 gizartea:common,lorategia:common,farmazia:common,errehab:common,hizkuntza:common,ama:common,ahoa:common,
 auzoa:foyer,familia:common,odola:common,etxean:common,zerbitzuak:common,
 atarian:[[-8.37,-1.38,-1.32,1.39],[-10,-5,10,-3.35],[-10,2.7,-7,4.7],[7,2.7,10,4.7]],
 haurrak:common,hezurrak:common,bihotza:common,kirurgia:common,ospitalea:foyer,zentroa:foyer,arreta:common.concat([[6.1,-.19,7.011,.38],[.74,-.05,2.03,.22]]),solairua:common,kontsultak:common,larrialdiak:common};
export function rebuildMaps(){
 maps.clear();activeFloor=null;
 for(const plan of Object.values(plans)){
 if(plan.row.length<2)continue;
 const full=[];
 for(const {x,key,hand} of plan.row){
  for(const [a,b,c,d] of floors[key]){
   if(key==='auzoa'&&a===1.997)continue;
   full.push(hand<0?[x-c,b,x-a,d]:[x+a,b,x+c,d])
  }
  for(const dx of [-10.2,10.2])full.push([x+dx-.25,-5,x+dx+.25,2.52]);
 }
 if(['lehena','bigarrena','hirugarrena'].includes(plan.id))full.push([-13.28,-4.8,-7.12,-3.47]);
 floors[plan.id]=full
 }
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
let valid,activeFloor,grid,cols,half,neighbors,penalty,prev,dist,seen;
const maps=new Map(),lattices=new Map();
for(const lobby of ['ospitalea','auzoa']){
 floors[lobby+'Right']=foyer.map(([x,z,r,b])=>[-r,z,-x,b])
}
// Compile rectangles directly into runs of blocked cells. Floors of the
// same width share their coordinates; no per-tile lists of neighbours.
export function setMap(id,hand=1){
 if(hand<0&&['ospitalea','auzoa'].includes(id))id+='Right';
 if(activeFloor===id)return;
 activeFloor=id;blocks=floors[id];
 radius=plans[id]?.radius||9.49;
 front=radius>10?5.78:4.7;
 half=Math.ceil(radius*5)+1;cols=2*half+1;
 const rows=Math.ceil(front*5)+24,n=rows*cols;
 if(!lattices.has(n))lattices.set(n,Array.from({length:n},(_,i)=>[(i%cols-half)*.2,(Math.floor(i/cols)-22)*.2]));
 grid=lattices.get(n);
 if(!penalty||penalty.length<n){
  penalty=new Uint8Array(n);prev=new Int32Array(n);dist=new Float64Array(n);seen=new Uint8Array(n)
 }
 neighbors=[1,-1,cols,-cols,cols+1,cols-1,1-cols,-1-cols];
 if(maps.has(id)){valid=maps.get(id);return}
 valid=new Uint8Array(n);
 const start=Math.ceil(half-radius*5),end=Math.floor(half+radius*5)+1;
 for(let j=2;j<=Math.floor(front*5)+22;j++)valid.fill(1,j*cols+start,j*cols+end);
 for(const [left,back,right,near] of blocks){
  const lo=max(0,Math.floor((left-.302)*5)+half+1),hi=min(cols,Math.ceil((right+.302)*5)+half);
  const a=max(0,Math.floor((back-.302)*5)+23),b=min(rows,Math.ceil((near+.302)*5)+22);
  for(let j=a;j<b;j++)valid.fill(0,j*cols+lo,j*cols+hi)
 }
 maps.set(id,valid)
}
rebuildMaps();setMap("ospitalea");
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
 prev.fill(-1);dist.fill(Infinity);seen.fill(0);penalty.fill(0);
 // A person's small clearance disc only touches a few cells. Mark these
 // once per route instead of checking everyone at every visited edge.
 for(const p of avoid){
  const cx=round(p.x*5)+half,cz=round(p.z*5)+22;
  for(let j=max(1,cz-4);j<=cz+4&&j*cols<grid.length;j++){
   for(let i=max(1,cx-4);i<=cx+4&&i<cols;i++){
    const k=j*cols+i;
    if((grid[k][0]-p.x)**2+(grid[k][1]-p.z)**2<.76**2)penalty[k]=1
   }
  }
 }
 // The walkable grid spans a whole floor. Keep the A* frontier in a
 // binary heap so a long crossing doesn't block the first animation frame.
 const open=[];
 const push=k=>{
  let i=open.length;
  const dx=abs(grid[k][0]-grid[to][0]),dz=abs(grid[k][1]-grid[to][1]);
  const entry=[k,dist[k]+max(dx,dz)+(Math.SQRT2-1)*min(dx,dz)];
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
  for(let j=0;j<8;j++){
    const v=u+neighbors[j];
    if(seen[v]||!valid[v])continue;
    if(j>=4&&(!valid[u+neighbors[j&1]]||!valid[u+neighbors[2+((j-4)>>1)]]))continue;
    const nd=dist[u]+(j<4?.2:.2*Math.SQRT2)+penalty[v];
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
export function walk(person,points,done=null){
 person.steps=points;person.arrive=done;person.walk=0;
 person.strideAge=0;person.remaining=0;
 let x=person.x,z=person.z;
 for(const [u,v] of points){person.remaining+=hypot(u-x,v-z);x=u;z=v}
}
export function easeWalk(person,dt,speed){
 // Distance-based braking also works on bent paths and short approaches.
 const age=person.strideAge=(person.strideAge||0)+dt;
 const t=min(1,age/.34);
 const takeoff=.18+.82*t*t*(3-2*t);
 const brake=min(1,Math.sqrt(max(.036,person.remaining??1)/.82));
 move(person,dt,speed*min(takeoff,brake))
}
export function face(a,b){if(hypot(a.x-b.x,a.z-b.z)>.1)a.yaw=Math.atan2(b.x-a.x,b.z-a.z)}
export function move(person,dt,speed){
 if(!person.steps.length)return;
 let left=speed*dt;
 while(person.steps.length){
   const [x,z]=person.steps[0],dx=x-person.x,dz=z-person.z,d=hypot(dx,dz);
   if(d>.001)person.yaw=Math.atan2(dx,dz);
   person.walk=(person.walk+min(left,d)*.61)%1;
   if(person.remaining!=null)person.remaining=max(0,person.remaining-min(left,d));
   if(d>left){person.x+=dx*left/d;person.z+=dz*left/d;break}
   person.x=x;person.z=z;person.steps.shift();left-=d;
   if(!person.steps.length){
     person.walk=-1;const next=person.arrive;person.arrive=null;next?.();break
   }
 }
}

