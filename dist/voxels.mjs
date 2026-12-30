import {cast,model} from './actors.mjs?v=9';
const {cos,sin,PI,abs,max,min,round,floor,atan2,hypot}=Math;
export const clamp=(n,lo,hi)=>max(lo,min(hi,n));
const a=-PI/8,p=31.5*PI/180,ca=cos(a),sa=sin(a),cp=cos(p),sp=sin(p),cot=cp/sp;
export {ca,sa,sp,cot};

export function project(x,y,z){return [ca*x-sa*z,(sa*x+ca*z)*sp-y*cp,(sa*x+ca*z)*cp+y*sp]}
const bodies=cast.map((_,i)=>model(i));
export const density=102,rw=206,rh=328,originX=103,originY=266;
// Each character has five independent joints. Project the three front-facing
// sides of each voxel into a local z buffer. Cache quantised walk poses.
export function buildPose(id,yaw,phase,turn,sitting,blink,greeting){
 let left=rw,right=0,top=rh,bottom=0;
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
   left=min(left,xl);right=max(right,xh);top=min(top,yl);bottom=max(bottom,yh);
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
 return {pixels,zbuf,left,right,top,bottom}
}
