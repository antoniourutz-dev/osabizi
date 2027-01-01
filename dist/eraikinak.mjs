import {plans} from './wings.mjs';
import {project} from './voxels.mjs?v=17.1';

// A room travels as a matched colour and depth pass. Compose only the
// current floor. Walking still costs one viewport crop per frame.
let park;
function image(src){
 const im=new Image();im.src=src;return im.decode().then(()=>im)
}
async function decode(blob){
 if(typeof createImageBitmap==='function'){
  try{return await createImageBitmap(blob)}catch{}
 }
 const url=URL.createObjectURL(blob);
 try{return await image(url)}finally{URL.revokeObjectURL(url)}
}
async function tile(key){
 const res=await fetch('art/eraikinak/'+key+'.obz');
 if(!res.ok)throw Error('Missing room '+key);
 const buf=await res.arrayBuffer(),n=new DataView(buf).getUint32(0,true);
 return Promise.all([
  decode(new Blob([new Uint8Array(buf,4,n)],{type:'image/webp'})),
  decode(new Blob([new Uint8Array(buf,4+n)],{type:'image/png'}))
 ])
}
function surface(w,h,read=false){
 const el=document.createElement('canvas');el.width=w;el.height=h;
 return el.getContext('2d',{alpha:false,willReadFrequently:read})
}
export async function assemble(key,site){
 const plan=plans[key],span=plan?.width||40,rise=plan?.height||24;
 const pieces=(plan?.row||[{key,x:0}]).map(({key,x})=>({
  key:['ospitalea','auzoa'].includes(key)?site.code:key,x
 }));
 if(plan?.lift===-10.2)pieces.push({key:'igogailua',x:plan.lift});
 pieces.sort((a,b)=>b.x-a.x);
 const ppm=!plan?58:innerWidth<820?40:48,dp=29,dw=span*dp,dh=rise*dp;
 park??=image('art/eraikinak/parkea.webp').catch(e=>{park=null;throw e});
 const [outdoors,...rooms]=await Promise.all([park,...pieces.map(item=>tile(item.key))]);
 const c=surface(span*ppm,rise*ppm),mask=surface(28*dp,20*dp,true);
 c.drawImage(outdoors,(span-96)*ppm/2,(rise-40)*ppm/2,96*ppm,40*ppm);
 const depth=new Uint8Array(dw*dh);
 for(const [i,[base,layer]] of rooms.entries()){
  const [u,v]=project(pieces[i].x,0,0),x=span/2+u-14,y=rise/2+v-10;
  c.drawImage(base,x*ppm,y*ppm,28*ppm,20*ppm);
  const x0=Math.round(x*dp),y0=Math.round(y*dp),w=layer.width,h=layer.height;
  mask.drawImage(layer,0,0);
  const pixels=mask.getImageData(0,0,w,h).data;
  for(let row=Math.max(0,-y0);row<Math.min(h,dh-y0);row++){
   const off=(row+y0)*dw+x0;
   for(let j=Math.max(0,-x0),end=Math.min(w,dw-x0);j<end;j++){
    const value=pixels[(row*w+j)*4];
    if(value>depth[off+j])depth[off+j]=value
   }
  }
  base.close?.();layer.close?.()
 }
 mask.canvas.width=1;
 return {base:c.canvas,depth,dw,dh,span,rise,assembled:true}
}
