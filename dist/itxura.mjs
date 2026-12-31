import {plans} from './wings.mjs';
import {symbols} from './zentroak.mjs';

// Draw a building kit once per campus in the same orthographic projection as
// the baked architecture. Only the visible strips are composited each frame.
const angle=-Math.PI/8,tilt=31.5*Math.PI/180;
const ca=Math.cos(angle),sa=Math.sin(angle),sp=Math.sin(tilt),cp=Math.cos(tilt);
const unit=68;
let cached;
function sheet(w,h){
 const canvas=document.createElement('canvas');
 canvas.width=w*unit;canvas.height=h*unit;
 const ctx=canvas.getContext('2d');
 ctx.translate(canvas.width/2,canvas.height/2);ctx.scale(unit,unit);
 return ctx
}
function kit(site){
 const {ink,accent,motif,seed}=site;
 const icon=new Path2D(symbols[motif]);
 const image=sheet(21,8),c=image,glass='#ade2ec',light='#fff9e9';
 const plane=(ctx,x,y,z,vertical,draw)=>{
  ctx.save();
  ctx.transform(ca,sa*sp,vertical?0:-sa,vertical?cp:ca*sp,ca*x-sa*z,(sa*x+ca*z)*sp-y*cp);
  draw(ctx);ctx.restore()
 };
 function rect(x,y,w,h,t,r=.026){
  c.fillStyle=t;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
 }
 function sign(ctx,x,y,r,t){
  ctx.save();ctx.translate(x-r/2,y-r/2);ctx.scale(r/24,r/24);ctx.fillStyle=t;ctx.fill(icon,'evenodd');ctx.restore()
 }
 // Front, return and sunlit top of a voxel.
 function box(x,y,z,w,h,d,t){
  plane(c,x,y,z,true,()=>{
   rect(-w/2,-h,w,h,t);
   const shading=c.createLinearGradient(0,-h,0,0);
   shading.addColorStop(0,'#ffffff25');shading.addColorStop(.9,'#2852651f');shading.addColorStop(1,'#0e33403d');
   rect(-w/2,-h,w,h,shading)
  });
  plane(c,x,y+h,z,false,()=>{rect(-w/2,-d,w,d,t);rect(-w/2,-d,w,d,'#fffada56')});
  c.save();
  c.transform(-sa,ca*sp,0,cp,ca*(x-w/2)-sa*z,(sa*(x-w/2)+ca*z)*sp-y*cp);
  rect(-d,-h,d,h,t);rect(-d,-h,d,h,'#05273b45');c.restore()
 }
 // Relative to the front of the parapet. The left bay remains open for
 // reception's existing three-dimensional medical cross.
 box(0,-.17,.03,20.25,.25,.58,ink);
 box(0,.06,.02,20.31,.082,.6,accent);
 const plant=motif==='leaf'||motif==='bloom',classic=motif==='arch'||motif==='sun';
 for(const side of [-1,1]){
  const count=side===1?6:3;
  const start=side===1?4.7:7.58;
  if(plant){
   box(side*(start+.425*(count-1)),.1,-.06,count*.856,.32,.52,seed%2?'#a46741':'#d19762');
   for(let j=0;j<count;j++){
    const x=side*(start+.85*j),h=.44+((seed+2*j)%5)*.117;
    box(x,.38,-.16,.19,h,.14,'#75462e');
    box(x,.4,-.08,.83,h,.53,(j+seed)%2?'#248265':'#3e9959');
    box(x,.61,.09,.62,h*.81,.38,j%2?'#7dbb47':'#66ba76');
    if(motif==='bloom'||j%3===seed%3)box(x+.13,h+.35,.17,.245,.22,.17,accent)
   }
  }else if(classic){
   for(let j=0;j<count;j++){
    const x=side*(start+.872*j),height=.71+(seed%3)*.125;
    box(x,.13,-.04,.881,height,.46,ink);
    plane(c,x,.153,-.016,true,()=>{
     rect(-.291,-height+.05,.582,height-.035,light,.27);
     rect(-.219,-height+.12,.438,height,glass,.22);
     rect(-.017,-height+.122,.034,height,light);
     rect(-.244,-.34,.49,.038,light);
     rect(-.44,-.095,.88,.12,accent)
    });
    box(x,height+.13,.066,.89,.115,.68,accent);
    if(motif==='sun')box(x,height+.22,-.05,.661,.135,.52,ink)
   }
  }else{
   const width=count*.85;
   const centre=side*(start+.425*(count-1));
   for(let j=0;j<count;j++){
    const x=side*(start+.85*j),height=motif==='wave'?.67+.29*Math.sin(j+seed):.89;
    box(x,.1,-.18,.85,height,.19,glass);
    plane(c,x,.1,-.17,true,()=>{
     rect(-.421,-height,.078,height,light);
     c.beginPath();c.moveTo(-.26,-.04);c.lineTo(.22,-height+.02);c.lineTo(.38,-height+.02);c.lineTo(-.11,-.04);c.fillStyle='#ffffff75';c.fill()
    });
    if(motif==='wave')box(x,height+.1,.036,.86,.149,.64,accent)
   }
   if(motif==='cross'){
    box(centre,.92,.19,width+.22,.212,.99,ink);box(centre,1.116,.19,width+.23,.07,.99,accent);
    box(centre,.13,.08,.105,.87,.27,light)
   }
  }
 }
 box(0,.08,-.05,7.36,1.21,.46,ink);
 plane(c,0,.08,-.026,true,()=>{
  rect(-3.64,-1.19,7.28,1.165,ink,.1);
  rect(-3.56,-1.13,1.064,1.02,accent,.19);
  sign(c,-3.03,-.623,.723,ink);
  c.save();c.scale(1/100,1/100);c.fillStyle='white';c.font='900 72px Nunito, sans-serif';c.textBaseline='middle';c.textAlign='center';
  c.fillText(site.name,54,-58,554);c.restore();
  rect(-2.16,-.145,5.51,.037,accent)
 });
 const mat=sheet(21,6);
 plane(mat,0,0,0,false,(f)=>{
  f.fillStyle=ink;f.fillRect(-10.18,-.099,20.36,.205);
  f.fillStyle=accent;f.fillRect(-10.18,.076,20.36,.102);
  for(const x of [-5,5]){
   f.fillStyle=light;f.beginPath();f.arc(x,0,.46,0,2*Math.PI);f.fill();
   sign(f,x,0,.65,ink)
  }
  f.fillStyle=ink;f.beginPath();f.roundRect(-1.59,-.76,3.18,1.52,.23);f.fill();
  f.strokeStyle=accent;f.lineWidth=.066;f.beginPath();f.roundRect(-1.46,-.63,2.92,1.26,.14);f.stroke();
  sign(f,0,0,.99,light);
  for(const d of [-1,1])for(let i=0;i<3;i++){
   f.fillStyle=i===1?light:accent;
   f.fillRect(d*(.82+i*.19)-.05,-.27,.1,.54)
  }
 });
 return {site,roof:c.canvas,mat:mat.canvas}
}
export function decorate(stage){
 const {room,site,c,scale:s,w,h}=stage;
 if(!site||room==='atarian')return;
 const lobby=room==='auzoa'||room==='ospitalea';
 const row=lobby?[{x:0}]:plans[room]?.row;
 if(!row)return;
 if(cached?.site!==site)cached=kit(site);
 for(const sector of row){
  const [x,y]=stage.point(sector.x,3.66,-4.59);
  if(!(stage.assembled&&(lobby||['auzoa','ospitalea'].includes(sector.key)))&&x+10.5*s>=0&&x-10.5*s<w&&y+4*s>0&&y-4*s<h)c.drawImage(cached.roof,x-10.5*s,y-4*s,s*21,s*8);
  if(!lobby){
   const [u,v]=stage.point(sector.x,0,4.633);
   if(u+10.5*s>=0&&u-10.5*s<w&&v+3*s>0&&v-3*s<h)c.drawImage(cached.mat,u-10.5*s,v-3*s,s*21,s*6)
  }
 }
 if(site.clinic&&room.startsWith('auzo')&&!lobby)for(const e of plans[room].edges)if(e.key.startsWith('auzo'))entrance(stage,e);
}

// Short bridges join the wings across the courtyard. Keep the entire
// walkable surface clear and mount the wayfinding outside the corridor.
function entrance(stage,edge){
 const {c,site,scale:s}=stage;
 const [x,y]=stage.point(edge.pos[0],0,6.18);
 if(x< -4*s||x>stage.w+4*s||y>stage.h+s||y< -3*s)return;
 const left=edge.key==='auzob',side=left?-1:1;
 const front=stage.assembled||stage.room==='auzoan';
 const width=left?2.36:3.26;
 const signX=side*(width*.5+1.24);
 function tile(a,b,w,h,color,r=.03){
  c.fillStyle=color;c.beginPath();c.roundRect(a,b,w,h,r);c.fill()
 }
 c.save();c.translate(x,y);c.scale(s,s);
 c.save();c.transform(ca,sa*sp,-sa,ca*sp,0,0);
 if(front){
  tile(-width/2,-.44,width,3.8,'#18475e');
  tile(-width/2+.065,-.46,width-.13,3.74,'#fdf2d2');
  for(let i=0;i<8;i++)tile(-width/2+.07,-.35+.44*i,width-.14,.031,'#d9cdb5',0);
  for(const k of [-1,1]){
   const u=k*width*.5;
   tile(u-.075,-.12,.15,3.43,site.ink);
   tile(u-.061,-.12,.122,3.3,site.accent)
  }
 }
 for(const i of [0,1]){
  const z=.17+i*.35;
  c.strokeStyle=site.ink;c.lineJoin='round';c.lineWidth=.11;c.beginPath();
  c.moveTo(-.45,z);c.lineTo(0,z+.19);c.lineTo(.45,z);c.stroke()
 }
 c.restore();
 const dx=ca*signX-sa*.48,dy=(sa*signX+ca*.48)*sp;
 c.save();c.transform(ca,sa*sp,0,cp,dx,dy);
 tile(-.083,-1.23,.166,1.36,'#18475e');tile(-.062,-1.23,.05,1.29,'#668b99');
 tile(-1.228,-1.58,2.45,.89,'#164050',.105);
 tile(-1.2,-1.65,2.45,.86,'#fffada',.105);
 tile(-1.126,-1.58,2.304,.72,site.ink,.075);
 c.scale(.01,.01);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='900 43px Nunito, sans-serif';
 c.fillText(edge.label,1,-120,213);
 c.restore();c.restore()
}
