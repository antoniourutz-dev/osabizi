import {buildPose} from './voxels.mjs?v=17.1';

// Pertsonaiaren aurkezpena. Eszenako gorputz bera da, baina agertoki baten gainean:
// korrika sartu, salto egin, agurtu eta zain geratzen da. Hatzarekin bira daiteke.
const {sin,cos,min,max,abs,floor,round,PI,random}=Math;
const density=102,wide=206,high=328,ox=103,oy=266;
const front=-3,side=d=>d>0?8:-13;
const ease=t=>1-(1-t)**3,clamp01=t=>max(0,min(1,t));
export function spotlight(canvas,{still=()=>false}={}){
 const c=canvas.getContext('2d'),poses=new Map(),dust=[];
 let id=-1,dir=1,start=0,leaving=null,live=true,trick=-9,nextTrick=0,spin=0,push=0,grab=null,last=0,w=0,h=0,colour='#ffd94a',landed=false;
 function pose(who,yaw,phase,blink,greet,look,fine){
  const key=[who,((yaw%40)+40)%40,phase,+blink,greet,look,fine].join();
  if(poses.has(key)){const p=poses.get(key);poses.delete(key);poses.set(key,p);return p}
  const p=buildPose(who,yaw,phase,look,false,blink,greet,null,fine),t=document.createElement('canvas');
  t.width=wide*fine;t.height=high*fine;t.getContext('2d').putImageData(new ImageData(p.pixels,t.width,t.height),0,0);
  if(poses.size>44)poses.delete(poses.keys().next().value);
  poses.set(key,t);return t
 }
 function figure(who,x,lift,{yaw=front,phase=-1,blink=false,greet=0,look=0,fine=3,squash=1}={}){
  const s=min(h/3.02,w/2.1),base=h*.895,k=s/density,sy=k*squash,sx=k*(2-squash);
  const shade=max(.25,1-lift*.55);
  c.fillStyle='rgba(8,20,38,'+(.34*shade).toFixed(2)+')';c.beginPath();c.ellipse(w/2+x*s,base+s*.03,s*.62*shade,s*.19*shade,0,0,2*PI);c.fill();
  c.drawImage(pose(who,yaw,phase,blink,greet,look,fine),w/2+x*s-ox*sx,base-lift*s-oy*sy,wide*sx,high*sy);
 }
 function burst(){
  if(still())return;
  for(let i=0;i<26;i++){const a=i/26*2*PI+random()*.2,v=1.1+random()*1.5;dust.push({x:cos(a)*.35,y:0,vx:cos(a)*v,vy:-abs(sin(a))*v*1.25-.5,t:0,life:.65+random()*.5,star:i%2})}
 }
 function star(x,y,r){c.beginPath();for(let i=0;i<10;i++){const q=i%2?.45*r:r,a=i*PI/5-PI/2;c.lineTo(x+cos(a)*q,y+sin(a)*q)}c.closePath();c.fill()}
 function frame(now){
  if(!live)return;
  requestAnimationFrame(frame);
  const box=canvas.getBoundingClientRect(),d=min(2,devicePixelRatio||1);
  if(!box.width||id<0||document.hidden)return;
  if(canvas.width!==round(box.width*d)||canvas.height!==round(box.height*d)){canvas.width=round(box.width*d);canvas.height=round(box.height*d)}
  w=canvas.width;h=canvas.height;now/=1000;
  const dt=min(.05,now-last);last=now;c.clearRect(0,0,w,h);
  if(!grab){spin+=push*dt;push*=.94**(dt*60);if(abs(push)<.4)spin+=(round(spin/40)*40-spin)*min(1,dt*3)}
  const t=now-start,far=w/2/min(h/3.02,w/2.1)+1;
  if(still()){figure(id,0,0,{yaw:front+round(spin)});return}
  if(leaving&&t<.42)figure(leaving.id,-dir*far*(t/.42)**1.6,0,{yaw:side(-dir),phase:floor(t*22)%10,fine:2});
  if(t<.5){figure(id,dir*far*(1-ease(t/.5)),0,{yaw:side(-dir),phase:floor(t*20)%10,fine:2});return}
  if(t<1.12){
   // Saltoa eta bira osoa.
   const k=(t-.5)/.62,from=side(-dir),to=front+(dir>0?40:-40);
   figure(id,0,sin(k*PI)*.62,{yaw:round(from+(to-from)*ease(k)),fine:2,squash:k<.12?.93:1.03});return
  }
  if(!landed){landed=true;burst();nextTrick=now+6}
  const settle=t-1.12,since=now-trick;
  let squash=settle<.26?1-.13*sin(settle/.26*PI):1+.011*sin(now*3),lift=0,yaw=front+round(spin),greet=0,fine=3;
  const wave=settle<1.9?settle-.2:since-.1;
  if(settle>2.2&&since>=0&&since<.62){lift=sin(since/.62*PI)*.5;yaw+=round(40*ease(since/.62));fine=2;if(since>.56)landed=landed&&'again'}
  if(landed==='again'&&since>=.62){landed=true;burst()}
  if(wave>0&&wave<1.6&&abs(((round(spin)%40)+40)%40-20)>10)greet=(id===22?-1:1)*round(min(1,wave*3,(1.6-wave)*3)*(7+sin(wave*13)));
  if(now>nextTrick&&settle>3){nextTrick=now+6+random()*4;trick=now-.62}
  figure(id,0,lift,{yaw,greet,squash,fine:greet?2:fine,blink:(now%4.3)<.13,look:settle>3&&!greet&&(now%9)>6.4?((now%18)>9?1:-1):0});
  const s=min(h/3.02,w/2.1);
  for(const p of dust){
   p.t+=dt;p.vy+=dt*3.6;p.x+=p.vx*dt;p.y+=p.vy*dt;
   const a=clamp01(1-p.t/p.life);c.globalAlpha=a;c.fillStyle=p.star?colour:'#fff';
   const X=w/2+p.x*s,Y=h*.88+p.y*s;if(p.star)star(X,Y,s*.075);else{c.beginPath();c.arc(X,Y,s*.032,0,2*PI);c.fill()}
  }
  c.globalAlpha=1;for(let i=dust.length-1;i>=0;i--)if(dust[i].t>dust[i].life)dust.splice(i,1)
 }
 canvas.addEventListener('pointerdown',e=>{grab={x:e.clientX,at:e.clientX,spin,moved:0,t:e.timeStamp};canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{
  if(!grab)return;
  grab.moved=max(grab.moved,abs(e.clientX-grab.x));push=(e.clientX-grab.at)*1.4;grab.at=e.clientX;spin=grab.spin+(e.clientX-grab.x)*.11
 });
 const drop=()=>{
  if(!grab)return;
  if(grab.moved<7){push=0;poke()}else push=max(-60,min(60,push*3));
  grab=null
 };
 canvas.addEventListener('pointerup',drop);canvas.addEventListener('pointercancel',drop);
 function poke(){if(landed===true&&last-trick>1.4){trick=last;nextTrick=last+8}}
 requestAnimationFrame(frame);
 return {
  show(who,from=1,tint=colour){
   const now=performance.now()/1000;
   leaving=id>=0&&id!==who?{id}:null;id=who;dir=from||1;start=now;trick=-9;spin=push=0;landed=false;colour=tint;dust.length=0;poses.clear()
  },
  poke,
  end(){live=false;poses.clear()}
 }
}
