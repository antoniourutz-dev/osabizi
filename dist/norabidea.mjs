import {project,clamp} from './stage.mjs';
import {route,canReach,approach,walkable} from './map.mjs';
import {plans,linkTo} from './wings.mjs';
import {targetPoint,freePosition} from './routine.mjs';
import {routeId,readRoute,victory} from './bidea.mjs';
import {colors,emblem} from './zentroak.mjs';
import {dictionary} from './words.mjs';

const {sin,cos,hypot,PI}=Math;
const terms={arreta:'hitzordu',ospitalea:'igogailu',larrialdiak:'zauri',hezurrak:'hezur',kontsultak:'erizain',bihotza:'bihotz',zerbitzuak:'garbiketa',solairua:'ohe',kirurgia:'ebakuntza',farmazia:'sendagai',errehab:'gurpil-aulki',hizkuntza:'hizkuntza-lehentasuna',atarian:'anbulantzia',haurrak:'txerto',auzoa:'harrera',odola:'odol-lagin',familia:'hitzordu-orri',ama:'laguntzaile',ahoa:'min',gizartea:'gizarte-langile',lorategia:'ibilaldi'};
const gap=(p,[x,z])=>hypot(p.x-x,p.z-z);
const point=([x,z])=>({x,z});
const direction=([x,z],p)=>{const [u,v]=project(x-p.x,0,z-p.z);return Math.atan2(v,u)};
const length=(path,me)=>{let l=0;for(const p of path){l+=gap(me,p);me=point(p)}return l};
function goalFor(g,floor,me,npc,crowd){
 if(g.zone.id!==floor){
  const passage=linkTo(floor,g.zone.id);
  const {door,next}=passage,lift=door.key==='lift';
  const label=lift?plans[next].name:door.label;
  return {pos:door.pos,passage,label,action:lift?'Igogailua':'Sartu'}
 }
 let pos,desk=false;
 if(npc){
  const [x,z]=npc.steps.at(-1)||[npc.x,npc.z];
  desk=npc.id===4&&['desk','localDesk'].includes(g.e.room);
  pos=desk?[g.zone.x-4.67*g.zone.hand,-.08]:approach(me,{x,z,id:npc.id},crowd);
  if(!desk&&(!walkable(...pos)||!canReach(point(pos),{x,z})))pos=[x,z]
 }else if(g.kind==='sign'){
  const z=g.zone;
  pos=z.key==='atarian'?(g.item.index?[3.28,-1.69]:[.38,1.88]):
   (!g.item.index&&['auzoa','ospitalea'].includes(z.key))?[z.x-2.78*z.hand,1.88]:
   [z.x+z.hand*(g.item.index?4.51:-4.46),2.64]
 }else pos=targetPoint({room:g.task.room,people:[g.role]});
 if(!walkable(...pos))pos=route(me,pos).at(-1)||pos;
 if(!npc)pos=freePosition(crowd,me,pos);
 return {pos,npc,desk,label:g.label,action:g.action}
}
function mark(c,x,y,r,word){
 c.save();c.translate(x,y);c.scale(r,r);
 c.beginPath();
 if(word){
  for(let i=0;i<10;i++){
   const k=i*PI/5,v=i%2?.54:1;
   c.lineTo(sin(k)*v,-cos(k)*v)
  }
  c.closePath()
 }else{
  c.moveTo(0,1.32);c.bezierCurveTo(-.21,.94,-.98,.37,-.98,-.25);c.arc(0,-.25,.98,PI,PI*2);c.bezierCurveTo(.98,.37,.21,.94,0,1.32);c.closePath()
 }
 c.lineJoin='round';c.lineWidth=.36;c.strokeStyle='#603b1b94';c.stroke();c.lineWidth=.23;c.strokeStyle='#fffef5';c.stroke();
 c.fillStyle=word?'#ffcd26':'#ffaf1a';c.fill();
 if(!word){
  c.lineWidth=.115;c.strokeStyle='#55371b';c.stroke();
  c.fillStyle='#55371b';c.beginPath();c.moveTo(-.32,.36);c.lineTo(-.32,-.8);c.lineTo(.65,-.48);c.lineTo(-.15,-.12);c.lineTo(-.15,.36);c.fill()
 }
 c.restore()
}
export function trailGuide(api,g,floor,me,npc,crowd=[]){
 const {panel,ico,act,stage,memory,notify,learn,save}=api;
 const record=(memory.routes??={})[routeId(g.site,g.role)]??=readRoute(memory,g.site,g.role);
 const items=plans[floor].row.map((z,i)=>{
  const side=(i+g.site.seed)%2?1:-1;
  const pos=z.key==='atarian'?[5.61,2.44]:[z.x+side*(4.1+(g.site.seed%4)*.63),4.47];
  return {word:terms[z.key],pos:walkable(...pos)?pos:[z.x,4.55]}
 }).filter(a=>!record.stars.includes(a.word));
 const finished=g.kind==='end';
 const target=finished?null:goalFor(g,floor,me,npc,crowd);
 let path=[],origin,angle=0,dist=0,near=false,key='',needle,edge=null,flag=null,board=null;
 function update(now,force=false){
  const at=items.findIndex(i=>gap(me,i.pos)<1.07);
  if(at!==-1){
   const {word}=items.splice(at,1)[0];
   record.stars.push(word);learn(word);save();
   const desc=dictionary[word]?.d;notify('★  '+word+(desc&&desc.length<68?' · '+desc:''));
   force=true
  }
  if(finished){if(force||!key){key='end';victory(api,g)}return}
  const {pos,desk,passage}=target;
  if(!origin||gap(me,origin)>.73||!path.length){
   origin=[me.x,me.z];path=route(me,pos);
   if(!path.length)path=[pos]
  }
  while(path.length>1&&gap(me,path[0])<.37)path.shift();
  angle=direction(path[0],me);dist=Math.max(1,Math.ceil(length(path,me)-.1));
  const pending=npc&&npc.steps.length>0;
  near=!pending&&(npc&&!desk?hypot(me.x-npc.x,me.z-npc.z)<2.13&&canReach(me,npc):
    gap(me,pos)<(passage?1.55:desk?1.18:1.55)&&canReach(me,point(pos)));
  const waiting=pending&&gap(me,pos)<1.55;
  edge=plans[floor].edges.find(d=>d!==passage?.door&&d.key!==(g.site.clinic?'behea':'auzoan')&&gap(me,d.pos)<1.32);
  const title=g.kind==='sign'?g.item.type+' · '+g.where:g.label;
  const hint=waiting?g.name+' bidean da…':passage?(passage.door.key==='lift'?'Igogailua → '+target.label:target.label):title;
  const text=near?target.action:waiting?'…':dist+' m';
  const place=g.where===g.zone.label?g.chapter:g.zone.label;
  const hint2=passage?title:near||g.n?(g.kind==='practice'?g.where:place):stage.w<590?(api.quest?'Eduki pantaila sakatuta ibiltzeko':'Ukitu lurra ibiltzeko'):'Ukitu lurra edo erabili geziak';
  const k=[hint,hint2,text,edge?.key].join('/');
  if(k!==key||force){
   const updateDistance=!force&&key&&key.split('/')[0]===hint&&!near&&!waiting&&!edge&&needle&&panel.querySelector('.direction b')&&key.split('/')[2].endsWith(' m')&&!key.split('/')[3];
   key=k;
   if(updateDistance)panel.querySelector('.direction b').textContent=text;
   else{
    panel.innerHTML='<section class="taskStrip" style="'+colors(g.site)+'"><i>'+emblem(g.site)+'</i><div><small>'+hint2+'</small><strong>'+hint+'</strong></div>'+
     (near?act('wtarget',text+ico('ChevronRight',18),'go doHere'):act('wroute','<i>'+ico('Navigation',23)+'</i><b>'+text+'</b>','direction','aria-label="Planoa · '+text+'"'))+
     (edge&&!near?act('wedge',ico(edge.key==='lift'?'PanelTop':'DoorOpen',17)+edge.label,'sideDoor'):'')+'</section>';
    needle=panel.querySelector('.direction i')
   }
  }
  if(needle?.style)needle.style.transform='rotate('+(angle+PI/4)+'rad)'
 }
 function paint(c,now){
  const s=stage.scale,hop=api.reduced()?0:sin(now*3)*.07*s;
  for(const a of items){
   const [x,y]=stage.point(a.pos[0],0,a.pos[1]);
   if(x< -25||x>stage.w+25)continue;
   c.fillStyle='#98611f66';c.beginPath();c.ellipse(x,y,.27*s,.11*s,0,0,2*PI);c.fill();
   mark(c,x,y-.56*s+hop,clamp(s*.31,11,18),true)
  }
  if(!target)return;
  const {pos}=target;
  const [u,v]=stage.point(pos[0],.024,pos[1]);
  c.save();
  if(!near&&!memory.hideTrail){
   c.beginPath();c.moveTo(...stage.point(me.x,.025,me.z));
   for(const [x,z] of path)c.lineTo(...stage.point(x,.025,z));
   c.lineCap='round';c.setLineDash([.1,s*.49]);c.lineDashOffset=api.reduced()?0:-now*.43*s;
   c.strokeStyle='#9f601fbe';c.lineWidth=clamp(s*.178,6,11);c.stroke();
   c.strokeStyle='#ffdc51';c.lineWidth=clamp(s*.115,4,8);c.stroke();c.setLineDash([])
  }
  c.beginPath();c.ellipse(u,v,s*.74,s*.37,-.1,0,PI*2);c.fillStyle='#fdc9474d';c.fill();c.strokeStyle='#fffce3';c.lineWidth=6;c.stroke();c.strokeStyle='#f6aa16';c.lineWidth=3.5;c.stroke();
  c.restore();
  board=g.kind==='sign'&&!target.passage?notice(stage,g,pos):null;
  const pin=board?[board[0],board[1]-1.12*s]:npc&&!npc.steps.length?stage.point(npc.x,2.88,npc.z):stage.point(pos[0],1.29,pos[1]);
  flag=[pin[0],pin[1]+hop];mark(c,...flag,clamp(s*.37,14,24),false)
 }
 // Tapping the flag is a local destination, never a request to change rooms or answer.
 function hit(x,y){
  if(!target)return false;
  if(board&&hypot(x-board[0],y-board[1])<stage.scale*.8)return true;
  if(flag&&hypot(x-flag[0],y-flag[1])<31)return true;
  if(npc&&!npc.steps.length){
   const [a,b]=stage.point(npc.x,1,npc.z);
   if(hypot(a-x,(b-y)*.57)<stage.scale*.58)return true
  }
  const [u,v]=stage.point(target.pos[0],.03,target.pos[1]);
  return hypot(u-x,(v-y)*1.5)<stage.scale*.97
 }
 function starAt(x,y){
  return items.find(({pos})=>{
   const [u,v]=stage.point(pos[0],.56,pos[1]);
   return hypot(x-u,y-v)<clamp(stage.scale*.4,17,28)
  })?.pos
 }
 return {target,update,paint,hit,starAt,get near(){return near},get edge(){return edge}}
}

// Eneko's reading position is next to a real notice board. Copy is only
// revealed in the activity sheet, so a draft cannot be mistaken for signage.
function notice(stage,g,[x,z]){
 const {c,scale:s}=stage;
 const lobby=['auzoa','ospitalea'].includes(g.zone.key);
 const offset=lobby&&!g.item.index?1.52:g.item.index?1.33:-1.05;
 const [u,v]=stage.point(x+offset,0,z-.81);
 if(u< -s||u>stage.w+s||v<0||v>stage.h+s*2)return null;
 c.save();c.translate(u,v);c.scale(s,s);
 c.fillStyle='#15364b33';c.beginPath();c.ellipse(0,0,.81,.19,-.17,0,Math.PI*2);c.fill();
 c.transform(.924,-.2,0,.853,0,0);
 const b=(x,y,w,h,t,r=.025)=>{c.fillStyle=t;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
 b(-.56,-.1,1.12,.15,'#2b4a60');b(-.079,-.84,.158,.77,'#567282');
 b(-.702,-1.92,1.379,1.406,'#234055',.08);b(-.648,-1.965,1.341,1.368,'#fffdf2',.08);
 b(-.592,-1.9,1.23,.39,g.site.ink);b(-.109,-2.085,.27,.25,g.site.accent);
 const start=g.item.index ? .087 : -.44;
 if(g.item.index){b(-.492,-1.38,.473,.571,'#b4e9e9');b(-.455,-1.341,.225,.21,'#f8a744');b(-.492,-1.033,.473,.225,'#1c9585')}
 for(let i=0;i<4;i++)b(start,-1.372+i*.151,(g.item.index ? .46 : .98)*(i===3 ? .62 : 1),.078,i===0?g.site.ink:'#86a4b1');
 c.scale(.01,.01);c.fillStyle='white';c.font='900 26px Nunito, sans-serif';c.textAlign='center';c.textBaseline='middle';
 c.fillText(g.item.type,2,-169,106);c.restore();
 return [u,v-1.11*s]
}
