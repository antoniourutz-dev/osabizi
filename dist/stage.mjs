import {plans} from './wings.mjs';
import {cast,model} from './actors.mjs';
const {cos,sin,PI,abs,max,min,round,floor,atan2,hypot}=Math;
export const clamp=(n,lo,hi)=>max(lo,min(hi,n));
const a=-PI/8,p=31.5*PI/180,ca=cos(a),sa=sin(a),cp=cos(p),sp=sin(p),cot=cp/sp;
const units=40, fieldHeight=24;
export function project(x,y,z){return [ca*x-sa*z,(sa*x+ca*z)*sp-y*cp,(sa*x+ca*z)*cp+y*sp]}
const loadImage=(src)=>new Promise((yes,no)=>{const im=new Image();im.onload=()=>yes(im);im.onerror=no;im.src=src});
function canvas(w,h,read=false){const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:read})}
const bodies=cast.map((_,i)=>model(i));
const density=102,rw=206,rh=328,originX=103,originY=266,cache=new Map();
// Each character has five independent joints. Project the three front-facing
// sides of each voxel into a local z buffer. Cache quantised walk poses.
function buildPose(id,yaw,phase,turn,sitting,blink,greeting){
 const key=[id,yaw,phase,turn,sitting,blink,greeting].join(':');
 if(cache.has(key)){const existing=cache.get(key);cache.delete(key);cache.set(key,existing);return existing}
 const zbuf=new Float32Array(rw*rh).fill(-10),pixels=new Uint8ClampedArray(rw*rh*4);
 const parts=bodies[id];
 const stride=phase<0?0:sin(phase*PI/5);
 const bounce=phase<0?0:abs(stride)*.042;
 const colorScale=id===2?1.09:1;
 for(let [x,y,z,w,h,d,hex,bevel,group] of parts){
  if(blink&&group==='head'&&hex==='2c1e2c')h=.027;
  if(blink&&group==='head'&&hex==='ffffff')continue;
  const arm=group.startsWith('arm'),leg=group.startsWith('leg');
  let swing=0,heel=leg?.56:1.027;
  if(arm||leg)swing=sitting?(leg?1.23:.44):(group.endsWith('R')?-1:1)*stride*(leg?.625:-.56);
  if(greeting&&group===(greeting>0?'armR':'armL'))swing=abs(greeting)*.212;
  let u=yaw*PI/20+(group==='head'?turn*.134:0);
  let sy=sin(u),cy=cos(u),ss=sin(swing),cs=cos(swing);
  let axes=[project(cy,0,-sy),project(-sy*ss,cs,-cy*ss),project(sy*cs,ss,cy*cs)];
  let X=x,Y=(y-heel)*cs+z*ss+heel+bounce,Z=-(y-heel)*ss+z*cs;
  if(sitting){Y-=.06;Z-=.08}
  let C=project(cy*X+sy*Z,Y,cy*Z-sy*X);
  const lens=[w/2,h/2,d/2];
  const val=parseInt(hex,16),r=val>>16,g=(val>>8)&255,b=val&255;
  for(let side=0;side<3;side++){
   const sign=Math.sign(axes[side][2]),normal=axes[side],j=(side+1)%3,k=(side+2)%3,A=axes[j],B=axes[k];
   const determinant=A[0]*B[1]-B[0]*A[1];
   if(abs(determinant)<.022)continue;
   const ex=lens[j],ey=lens[k],f=lens[side]*sign;
   const midX=originX+(C[0]+normal[0]*f)*density,midY=originY+(C[1]+normal[1]*f)*density,near=C[2]+normal[2]*f;
   const exx=density*(abs(A[0])*ex+abs(B[0])*ey),eyy=density*(abs(A[1])*ex+abs(B[1])*ey);
   const xl=max(0,floor(midX-exx)),xh=min(rw,Math.ceil(midX+exx)),yl=max(0,floor(midY-eyy)),yh=min(rh,Math.ceil(midY+eyy));
   const facing=(normal[2]*.4-normal[1]*.82-normal[0]*.45)*sign;
   const light=(.784+.307*max(0,facing)+.035*facing)*colorScale;
   const dx=B[1]/(determinant*density),dy=-B[0]/(determinant*density),fx=-A[1]/(determinant*density),fy=A[0]/(determinant*density);
   let bevelSize=min(bevel,.05,ex*.8,ey*.8);
   for(let iy=yl;iy<yh;iy++){
    let xx=(xl+.5-midX)*dx+(iy+.5-midY)*dy,yy=(xl+.5-midX)*fx+(iy+.5-midY)*fy;
    for(let ix=xl;ix<xh;ix++,xx+=dx,yy+=fx){
      const U=ex-abs(xx),V=ey-abs(yy);if(U<0||V<0)continue;
      let at=iy*rw+ix;
      const depth=near+xx*A[2]+yy*B[2];if(zbuf[at]>depth)continue;
      let edge=min(U,V);
      if(edge<bevelSize&&U+V<bevelSize*.46)continue;
      zbuf[at]=depth;
      const height=Y+(j===1?xx:k===1?yy:0);
      const ao=group==='head'&&hex===cast[id][2]?clamp(1.09-(height-1.42)*.44,.76,1):
        (arm||group==='body')?clamp(1.09-(height-.615)*.759,.665,1):1;
      const shine=edge<bevelSize?(1-edge/bevelSize)*(normal[1]*sign<.28?15:4):0;
      const lum=ao*light;at*=4;
      pixels[at]=r*lum+shine;pixels[at+1]=g*lum+shine;pixels[at+2]=b*(lum+.028)+shine+2;pixels[at+3]=255;
    }
   }
  }
 }
 if(cache.size>48)cache.delete(cache.keys().next().value);
 const result={pixels,zbuf};cache.set(key,result);return result
}
export class Stage{
 constructor(el){
  this.el=el;this.c=el.getContext('2d',{alpha:true});this.cx=0;this.cy=0;this.scale=60;
  this.views=cast.map(()=>({ctx:canvas(rw,rh),prev:null}));
  this.tmp=new ImageData(rw,rh);
 }
 async load(){
  this.rooms=new Map();
  await this.setRoom('ospitalea');this.resize()
 }
 async prepare(key){
  if(plans[key]?.row.length>1){
   for(const id of this.rooms.keys())if(id!==key&&id!==this.room&&id!=='ospitalea')this.rooms.delete(id)
  }
  if(this.rooms.has(key))return this.rooms.get(key);
  const work=Promise.all([loadImage('art/'+key+'.webp'),loadImage('art/'+(key==='ospitalea'?'':key+'-')+'z.png')]).then(([base,mask])=>{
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
   base.alt='';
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
 async setRoom(key){
  const revision=this.turn=(this.turn||0)+1;
  if(this.room===key)return;
  const scene=await this.prepare(key);
  if(this.turn!==revision)return;
  if(plans[this.room]?.row.length>1)this.rooms.delete(this.room);
  this.base?.remove();Object.assign(this,scene);
  this.room=key;this.base.id="scenery";this.el.before(this.base);
  this.lastTrans=null;this.views.forEach(v=>v.prev=null)
 }
 resize(){
  let w=innerWidth,h=innerHeight;const f=min(devicePixelRatio||1,2.25,2500/max(w,h));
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
  const c=this.c,s=this.scale;
  c.clearRect(0,0,this.w,this.h);
  const x=this.w/2-(this.cx+this.span/2)*s,y=this.h/2-(this.cy+this.rise/2)*s;
  const trans='translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0) scale('+(this.span*s/this.base.naturalWidth).toFixed(7)+')';
  if(this.lastTrans!==trans){this.base.style.transform=trans;this.lastTrans=trans}
 }
 shadow(actor,active,tick){
  if(actor.sitting||((this.room==="ospitalea"||this.room==="auzoa")&&actor.x< -3&&actor.z<-1.95&&actor.x> -8.7))return;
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
  const angle=round(yaw*20/PI);
  const yawStep=((angle%40)+40)%40, step=walk<0?-1:floor(walk*10)%10;
  // A brief, one-handed greeting from the actual shoulder joint.
  // Choose the arm nearest the camera and keep Eneko's notebook down.
  const beat=tick-actor.greetAt;
  const side=id===22||sin(-PI/8-yaw)<0?-1:1;
  const greeting=motion&&!sitting&&beat>=0&&beat<1.6?
    side*round(min(1,beat*2.9,(1.6-beat)*2.6)*(7+sin(beat*10))):0;
  const pose=buildPose(id,yawStep,step,motion?round(sin(time*1.35)):0,sitting,motion&&(time%5.1)<.116,greeting);
  const view=this.views[id];
  const delta=size/density,ratio=this.dw/this.span;
  if(view.prev!==pose||view.x!==x||view.z!==z||view.size!==size){
   const {pixels,zbuf}=pose,copy=this.tmp.data;
   copy.set(pixels);
   const x0=ratio*(this.span/2+u-originX*delta);
   for(let j=0;j<rh;j++){
     let vv=v+(j-originY)*delta,row=floor((this.rise/2+vv)*ratio)*this.dw;
     const flat=vv*cot-dd-.066;
     for(let i=0;i<rw;i++){
       let at=j*rw+i;if(zbuf[at]===-10)continue;
       let gap=this.depth[row+floor(x0+i*delta*ratio)];
       if(gap>0&&zbuf[at]*size<flat+gap/31)copy[at*4+3]=0
     }
   }
   view.ctx.putImageData(this.tmp,0,0);
   Object.assign(view,{prev:pose,x,z,size})
  }
  const bob=motion?1+.008*sin(time*3.1):1,rate=s/density;
  this.c.drawImage(view.ctx.canvas,sx-originX*rate,sy-originY*rate*bob,rw*rate,rh*rate*bob)
 }
 render(actors,active,time,quiet,overlay,behind=null){
   this.drawBase();
   const order=[...actors].sort((a,b)=>project(a.x,0,a.z)[2]-project(b.x,0,b.z)[2]);
   for(const a of order)if((a.opacity??1)>.55)this.shadow(a,a.id===active,time);
   const draw=a=>{this.c.globalAlpha=a.opacity??1;this.drawActor(a,time,quiet)};
   if(behind)for(const a of order)if(behind(a))draw(a);
   this.c.globalAlpha=1;
   if(overlay)overlay(this.c);
   for(const a of order)if(!behind||!behind(a))draw(a);
   this.c.globalAlpha=1
 }
}

