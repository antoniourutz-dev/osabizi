import {assemble} from './eraikinak.mjs';
import {decorate} from './itxura.mjs';
import {plans} from './wings.mjs';
import {cast} from './actors.mjs';
import {dress,setBadge,project,clamp,ca,sa,sp,cot,buildPose,bedPose,density,rw,rh,originX,originY} from './voxels.mjs?v=15';
export {project,clamp};
const {cos,sin,PI,abs,max,min,round,floor,atan2}=Math;
const tiled=new Set(['farmazia','errehab','hizkuntza','ama','ahoa','gizartea','lorategia']);
const units=40,fieldHeight=24;
const loadImage=(src)=>new Promise((yes,no)=>{const im=new Image();im.onload=()=>yes(im);im.onerror=no;im.src=src});
function canvas(w,h,read=false){const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:read})}
export class Stage{
 constructor(el){
  this.el=el;this.c=el.getContext('2d',{alpha:false});this.cx=0;this.cy=0;this.scale=60;
  this.views=cast.map(()=>({ctx:null,prev:null,latest:null}));
  this.tmp=new ImageData(rw,rh);
  this.cache=new Map();this.queue=new Map();
  // Keep the scene responsive even while a new voxel orientation is being built.
  // Never send positions or camera state to the worker. They always use this frame.
  if(typeof Worker!=='undefined'){
   try{
    const w=new Worker(new URL('./pose-worker.mjs?v=15',import.meta.url),{type:'module'});
    this.worker=w;
    w.onmessage=({data})=>{
     const {key,id,pose}=data;
     if(!key.startsWith((this.teamIndex??0)+':')){this.busy=null;this.pump();return}
     this.keepPose(key,pose);
     const view=this.views[id];
     if(view.needsPose)view.latest=pose;
     this.busy=null;this.pump()
    };
    w.onerror=()=>{w.terminate();this.worker=null;this.busy=null;this.queue.clear()}
   }catch{this.worker=null}
  }
 }
 team(index){
  if(this.teamIndex===index)return;
  this.teamIndex=index;
  dress(index);
  this.worker?.postMessage({team:index});
  this.cache?.clear();this.queue?.clear();this.patients?.clear();
  for(const view of this.views||[]){view.prev=view.latest=view.angle=null;view.needsPose=false}
 }
 keepPose(key,pose){
  if(this.cache.size>=52)this.cache.delete(this.cache.keys().next().value);
  this.cache.set(key,pose);
  return pose
 }
 pump(){
  if(!this.worker||this.busy||!this.queue.size)return;
  const [id,job]=this.queue.entries().next().value;
  this.queue.delete(id);this.busy=job.key;
  this.worker.postMessage(job)
 }
 pose(view,id,yaw,step,turn,sitting,blink,greeting){
  const key=[this.teamIndex??0,id,yaw,step,turn,+!!sitting,+!!blink,greeting].join(':');
  const hit=this.cache.get(key);
  if(hit){
   this.queue.delete(id);view.needsPose=false;view.latest=null;
   if(view.prev!==hit){this.cache.delete(key);this.cache.set(key,hit)}
   return hit
  }
  const args=[id,yaw,step,turn,sitting,blink,greeting];
  if(!this.worker||!view.prev){
   view.needsPose=false;view.latest=null;
   return this.keepPose(key,buildPose(...args))
  }
  // Coalesce stale requests while a character turns. Never wait for a pose
  // before moving the character, because this causes the whole room to hitch.
  view.needsPose=true;
  if(this.busy!==key)this.queue.set(id,{key,id,args});else this.queue.delete(id);
  this.pump();
  const result=view.latest||view.prev;view.latest=null;
  return result
 }
 async load(){
  this.rooms=new Map();
  const pin=loadImage('art/euskaraz.webp').then(im=>{
   const tex=canvas(64,64,true);
   tex.imageSmoothingQuality='high';
   tex.drawImage(im,10,5,285,279,0,0,64,64);
   const texture=tex.getImageData(0,0,64,64).data;
   setBadge(texture);this.worker?.postMessage({texture})
  });
  await Promise.all([this.setRoom(this.site?.clinic?'auzoa':'ospitalea'),pin]);this.resize()
 }
 async prepare(key){
  if(plans[key]?.row.length>1){
   for(const id of this.rooms.keys())if(id!==key&&id!==this.room&&id!=='ospitalea')this.rooms.delete(id)
  }
  if(this.rooms.has(key))return this.rooms.get(key);
  const work=Promise.all([loadImage('art/'+key+'.webp'),loadImage('art/'+(key==='ospitalea'?'':key+'-')+'z.png')]).then(async ([base,mask])=>{
   // Read depth in strips. A wide floor otherwise needs two additional
   // full-size RGBA surfaces during every lift or building transition.
   const rows=min(192,mask.height),w=mask.width;
   const b=canvas(w,rows,true),depth=new Uint8Array(w*mask.height);
   for(let y=0;y<mask.height;y+=rows){
    const height=min(rows,mask.height-y);
    b.drawImage(mask,0,y,w,height,0,0,w,height);
    const raw=b.getImageData(0,0,w,height).data;
    for(let j=0;j<w*height;j++)depth[y*w+j]=raw[4*j]
   }
   // Keep a decoded source for the scrolling crop on large floors.
   // The original image remains usable in browsers without ImageBitmap.
   if(plans[key]?.row.length>1&&typeof createImageBitmap==='function'){
    try{base=await createImageBitmap(base)}catch{}
   }
   b.canvas.width=1;b.canvas.height=1;
   return {base,depth,dw:mask.width,dh:mask.height,span:plans[key]?.width||units,rise:plans[key]?.height||fieldHeight}
  }).catch(err=>{this.rooms.delete(key);throw err});
  this.rooms.set(key,work);
  // Keep the lobby and at most three recent / prefetched views on mobile.
  if(this.rooms.size>4){
    const first=[...this.rooms.keys()].find(id=>id!==this.room&&id!=='ospitalea'&&id!==key);
    if(first)this.rooms.delete(first)
  }
  return work
 }
 // Hurrengo gela lasai kargatzen da, jokalaria hizketan ari den bitartean.
 warm(key){(tiled.has(key)?fetch('art/eraikinak/'+key+'.obz'):this.prepare(key)).catch(()=>{})}
 async setRoom(key){
  const revision=this.turn=(this.turn||0)+1;
  const custom=this.site&&(plans[key]?.row.length>1||this.showcase&&['ospitalea','auzoa'].includes(key)||tiled.has(key));
  // Hegal berrietako gelak zatika bidaltzen dira. Bakarrik ere erakuts daitezke.
  const id=custom?this.site.code+':'+key:key;
  if(this.room===key&&id===this.loadedId)return;
  const scene=await (custom?assemble(key,this.site):this.prepare(key));
  if(this.turn!==revision)return;
  if(plans[this.room]?.row.length>1)this.rooms.delete(this.room);
  if(this.assembled&&this.base!==scene.base)this.base.width=1;
  Object.assign(this,scene);this.room=key;this.loadedId=id;this.assembled=!!scene.assembled;
  this.queue.clear();
  for(const v of this.views){v.prev=v.latest=v.angle=null;v.needsPose=false}
 }
 resize(){
  let w=innerWidth,h=innerHeight;const f=min(devicePixelRatio||1,2,2400/max(w,h),Math.sqrt(2350000/(w*h)));
  this.w=w;this.h=h;this.el.width=round(w*f);this.el.height=round(h*f);this.c.setTransform(f,0,0,f,0,0);
  this.c.imageSmoothingQuality='low';
 }
 point(x,y,z){const [u,v]=project(x,y,z);return [(u-this.cx)*this.scale+this.w/2,(v-this.cy)*this.scale+this.h/2]}
 floor(x,y){
  let u=(x-this.w/2)/this.scale+this.cx,v=((y-this.h/2)/this.scale+this.cy)/sp;
  return [u*ca+v*sa,v*ca-u*sa]
 }
 camera(x,y,scale,blend=1){
  scale=max(this.w/this.span,this.h/this.rise,scale);
  this.scale+=(scale-this.scale)*blend;
  this.cx+=(x-this.cx)*blend;this.cy+=(y-this.cy)*blend;
  const limitX=max(0,this.span/2-this.w/(2*this.scale)),limitY=max(0,this.rise/2-this.h/(2*this.scale));
  this.cx=clamp(this.cx,-limitX,limitX);this.cy=clamp(this.cy,-limitY,limitY)
 }
 drawBase(){
  // Composite the visible crop and the characters into ONE buffer. A CSS
  // transform on a separate, very wide image can lag behind canvas updates.
  const bw=this.base.naturalWidth||this.base.width,bh=this.base.naturalHeight||this.base.height;
  const k=bw/this.span,sw=this.w*k/this.scale,sh=this.h*k/this.scale;
  const x=clamp((this.cx+this.span/2)*k-sw/2,0,max(0,bw-sw));
  const y=clamp((this.cy+this.rise/2)*k-sh/2,0,max(0,bh-sh));
  this.c.drawImage(this.base,x,y,sw,sh,0,0,this.w,this.h)
 }
 drawBed(bed,covered,tick,quiet){
  const [x,y]=this.point(bed.x,0,bed.z),s=this.scale;
  if(x < -s || x>this.w+s || y<0 || y>this.h+3*s)return;
  const blink=!quiet&&(tick+1.23*bed.index)%5.8<.19;
  this.patients??=new Map();
  const key=bed.index*4+Number(covered)*2+Number(blink);
  let frame=this.patients.get(key);
  if(!frame){
   const pose=bedPose(bed.index,covered,blink);
   const target=canvas(rw,rh);
   target.putImageData(new ImageData(pose.pixels,rw,rh),0,0);
   frame=target.canvas;this.patients.set(key,frame)
  }
  const rate=s/density;
  this.c.drawImage(frame,x-originX*rate,y-originY*rate,rw*rate,rh*rate)
 }
 shadow(actor,active,tick){
  if(actor.sitting||((this.room==="ospitalea"||this.room==="auzoa")&&actor.x*(this.site?.hand||1)< -3&&actor.z<-1.95&&actor.x*(this.site?.hand||1)> -8.7))return;
  const c=this.c,[x,y]=this.point(actor.x,0,actor.z),s=this.scale*actor.size;
  c.save();c.translate(x,y);c.scale(s,s*.53);
  if(active){
    c.fillStyle='#22eed346';c.strokeStyle='#ffffff';c.lineWidth=.11;c.beginPath();c.arc(0,0,.84+.028*sin(tick*4),0,2*PI);c.fill();c.stroke();
    c.strokeStyle='#0cbfa8';c.lineWidth=.073;c.stroke()
  }
  c.rotate(-.27);
  let g=c.createRadialGradient(.1,0,0,.1,0,.79);
  g.addColorStop(0,'rgba(24,43,72,.54)');g.addColorStop(.51,'rgba(20,59,80,.22)');g.addColorStop(1,'rgba(27,65,88,0)');
  c.scale(1.21,.86);c.fillStyle=g;c.fillRect(-1,-1,2,2);
  c.restore()
 }
 drawActor(actor,tick,quiet=false){
  const {id,x,z,yaw,walk,sitting,size}=actor;
  const [u,v,dd]=project(x,0,z),[sx,sy]=this.point(x,0,z),s=this.scale*size;
  if(sx< -s||sx>this.w+s||sy< -s||sy>this.h+s*3)return;
  const time=tick+id*1.371;
  const motion=walk<0&&!quiet;
  const view=this.views[id];
  const gap=tick-(view.tick||0),angleDelta=yaw-view.angle;
  const turn=atan2(sin(angleDelta),cos(angleDelta));
  if(view.angle==null||gap>.12||gap<0||quiet)view.angle=yaw;
  else view.angle+=clamp(turn,-gap*11,gap*11);
  view.tick=tick;
  if(this.hero===id&&walk<0){
   // Fitxako pertsonaia handia: zutik, hiru aldiz xeheago.
   const fine=3,blink=!quiet&&(time%5.1)<.116,key=[this.site?.code,id,round(view.angle*20/PI),blink].join();
   this.heroes??=new Map();
   let frame=this.heroes.get(key);
   if(!frame){
    const p=buildPose(id,round(view.angle*20/PI),-1,0,false,blink,0,null,fine),t=canvas(rw*fine,rh*fine);
    t.putImageData(new ImageData(p.pixels,rw*fine,rh*fine),0,0);frame=t.canvas;
    if(this.heroes.size>5)this.heroes.clear();
    this.heroes.set(key,frame)
   }
   const rate=s/density,bob=quiet?1:1+.008*sin(time*3.1);
   this.c.drawImage(frame,sx-originX*rate,sy-originY*rate*bob,rw*rate,rh*rate*bob);return
  }
  const angle=round(view.angle*20/PI);
  const yawStep=((angle%40)+40)%40, step=walk<0?-1:floor(walk*10)%10;
  // A brief, one-handed greeting from the actual shoulder joint.
  // Choose the arm nearest the camera and keep Eneko's notebook down.
  const beat=tick-actor.greetAt;
  const side=id===22||sin(-PI/8-yaw)<0?-1:1;
  const greeting=motion&&!sitting&&beat>=0&&beat<1.6?
    side*round(min(1,beat*2.9,(1.6-beat)*2.6)*(7+sin(beat*10))):0;
  const pose=this.pose(view,id,yawStep,step,motion?round(sin(time*1.35)):0,sitting,motion&&(time%5.1)<.116,greeting);
  const {left,right,top,bottom}=pose;
  const delta=size/density,ratio=this.dw/this.span;
  if(view.prev!==pose||view.x!==x||view.z!==z||view.size!==size){
   const {pixels,zbuf}=pose,copy=this.tmp.data;
   copy.set(pixels);
   const x0=ratio*(this.span/2+u-originX*delta);
   for(let j=top;j<bottom;j++){
     let vv=v+(j-originY)*delta,row=floor((this.rise/2+vv)*ratio)*this.dw;
     const flat=vv*cot-dd-.066;
     for(let i=left;i<right;i++){
       let at=j*rw+i;if(zbuf[at]===-10)continue;
       let gap=this.depth[row+floor(x0+i*delta*ratio)];
       if(gap>0&&zbuf[at]*size<flat+gap/31)copy[at*4+3]=0
     }
   }
   view.ctx??=canvas(rw,rh);
   view.ctx.putImageData(this.tmp,0,0,left,top,right-left,bottom-top);
   Object.assign(view,{prev:pose,x,z,size})
  }
  const bob=motion?1+.008*sin(time*3.1):1,rate=s/density;
  this.c.drawImage(view.ctx.canvas,left,top,right-left,bottom-top,
   sx+(left-originX)*rate,sy+(top-originY)*rate*bob,(right-left)*rate,(bottom-top)*rate*bob)
 }
 render(actors,active,time,quiet,overlay,behind=null){
   this.drawBase();
   if(this.site&&(this.assembled||plans[this.room]))decorate(this);
   const order=actors.filter(a=>{
    const sx=(ca*a.x-sa*a.z-this.cx)*this.scale+this.w/2;
    const sy=((sa*a.x+ca*a.z)*sp-this.cy)*this.scale+this.h/2;
    const s=a.size*this.scale;
    return sx>=-s&&sx<=this.w+s&&sy>=-s&&sy<=this.h+3*s
   }).sort((a,b)=>sa*(a.x-b.x)+ca*(a.z-b.z));
   for(const a of order)if((a.opacity??1)>.55)this.shadow(a,a.id===active,time);
   const draw=a=>{this.c.globalAlpha=a.opacity??1;this.drawActor(a,time,quiet)};
   if(behind)for(const a of order)if(behind(a))draw(a);
   this.c.globalAlpha=1;
   if(overlay)overlay(this.c);
   for(const a of order)if(!behind||!behind(a))draw(a);
   this.c.globalAlpha=1
 }
}

