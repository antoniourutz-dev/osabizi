import {editorial} from './berrikusi.mjs';
import {sectorTexts} from './errotuluak.mjs';
import {plans,sectorAt,sectors,linkTo,arrivalPoint,landing,apFloor} from './wings.mjs';
import {project,clamp} from './stage.mjs';
import {rooms} from './visits.mjs';
import {cast} from './actors.mjs';
import {jobs} from './stories.mjs';
import {objects} from './areas.mjs';
import {setMap,walkable,face,approach,route,walk,move,canReach} from './map.mjs';
import {onFloor} from './life.mjs';
import {deal,availableIn,situations} from './rounds.mjs';
import {styles} from './esaldiak.mjs';
import {chooseVisitor,rememberArrival,canVisit,chooseEncounter,localCaller,approachPlayer,closeBy,phraseKey,savePhrase} from './lankideak.mjs';

const {hypot,abs,min,max,cos,sin,PI}=Math;
const keys={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};
import {populate,targetPoint,stationPerson,jobsList,stop,place,freePosition,deskPosition,inHall,takeControl,release,activity,partnerWeight} from './routine.mjs';
export {populate,stationPerson,targetPoint};
const atZone=e=>sectors[rooms[e.room][0]];
const roomTitle=entry=>rooms[entry.room][1]+(inHall(entry)?' · Korridorea':'');
const facePair=(a,b)=>{
 const dx=a.x<b.x?1:-1;a.yaw=-PI/8+dx*.92;b.yaw=-PI/8-dx*.92
};
export function stroll(api,role,initial){
 const {stage,act,ico,portrait,square,utility,player,panel,utilities,pins,sheet,show,notify,held,reduced,ambulance}=api;
 const $=s=>document.getElementById(s);
 let floor,plan,zone,me,people=[],offer=null,carry=null,trip=null,reading=false,loading=false;
 let running=true,zoom=1,now=0,due=1.25,jump=true,arm=0,stopped=0,refreshAt=0,drift=[0,0],journey=0;
 let drive=[0,0],lockUntil=0,shuttle=0,afterArrival=null,autoTalk=false,escort=null,pinList=[],cardKey='';
 const log=[],unique=new Set(),visited=new Set(),memory=api.memory,initials=new Set();
 const meAt=pt=>hypot(me.x-pt[0],me.z-pt[1]);
 const active=()=>offer||carry;
 const floors=new Map();
 let ambient=null,nextChat=0,sceneTime=0;
 const editor=editorial(api,()=>{markers();bar(true)},(t,done)=>{
  halt();
  const z=t.zone;
  if(visitor){
   visitor.accepted=false;
   if(z!==zone)leaveContact()
  }
  due=now+.65;
  const goal=z.key==='atarian'?(t.index?[3.28,-1.69]:[.38,1.88]):
   (!t.index&&['auzoa','ospitalea'].includes(z.key))?[z.x-2.95,3.24]:
   [z.x+(t.index?4.51:-4.46),2.64];
  const read=()=>{
   updateRoom();me.yaw=t.index?1.26:-1.71;due=now+.65;lockUntil=now+1;
   if(visitor&&visitor.ready){
    if(closeBy(visitor.p,me))facePair(me,visitor.p);
    else visitor.ready=false
   }
   markers();done()
  };
  if(floor===z.id&&meAt(goal)<.55){read();return}
  markers();
  navigate(z.id,goal,t.type+' · '+t.room,read,true)
 });

 // Only the visitor moves. A postponed request belongs to one job and one service.
 const pending=new Map(),lastCaller=new Map();
 const contactKey=()=>zone.key+'-'+role;
 let visitor=null,backToProof=null,previous=-1,lastRequest=-Infinity,previousBoard='',answeredBoard='',farewell=null;
 const reviewing=()=>role===22&&sheet.open&&sheet.dataset?.view==='proof'&&!!editor.item;
 function visitorStrip(){
  if(role!==22)return '';
  if(!visitor)return '<div class="restCount">'+ico('ClipboardCheck',19)+'<span>'+(farewell?.text||'Enekoren koadernoa · '+editor.count()+' / 38')+'</span></div>';
  const {p,ready}=visitor,[name,job]=cast[p.id];
  const subject=styles[offer[0].style]?.[0]||(offer[0].advice<0?'Euskara':'Ikastaroak');
  return portrait(p.id)+'<div class="visitText"><b>'+name+' · '+subject+'</b><small>'+(ready?'Eneko, baduzu tarterik?':'Zuregana dator…')+'</small></div>'+
   (ready?act('wlisten',ico('MessageCircle',17)+'Hitz egin','action listen','aria-label="Hitz egin · '+name+', '+job+'"'):'')+
   act('wlater','Geroago','putOff')
 }
 function syncStrip(){
  const strip=reviewing()&&sheet.querySelector?.('.visitorBar');
  if(strip)strip.innerHTML=visitorStrip()
 }
 function welcome(){
  if(!visitor||visitor.ready)return;
  const {p}=visitor;
  visitor.ready=true;visitor.since=now;
  facePair(me,p);
  if(!visitor.noted){
   p.greetAt=sceneTime;
   rememberArrival(zone,offer,memory,role);api.save();lastCaller.set(role,p.id);
   if(role===22)previous=p.id;
   visitor.noted=true
  }
  markers();syncStrip()
 }
 function invite(first=false,opening=false,nearRoom=''){
  const key=contactKey(),tech=role===22;
  if(now>(pending.get(key)?.when??Infinity)+18)pending.delete(key);
  const later=pending.get(key);
  const retry=later&&now>=later.when&&(tech?canVisit(people[later.script[0].people[0]],zone):localCaller(later.script[0],people,me,zone));
  const board=reviewing()?editor.item:null;
  const script=retry?later.script:tech?chooseVisitor(zone,people,me,memory,board,previous):
   chooseEncounter(zone,people,me,memory,lastCaller.get(role)??-1,{first,opening,nearRoom,defer:later?.script});
  if(!script||(!retry&&later&&later.script===script)){
   if(tech||later){due=now+2.6;return true}
   return false
  }
  const p=people[script[0].people[0]];
  if(!approachPlayer(p,me,people)){due=now+2;return tech}
  if(retry)pending.delete(key);
  offer=script;farewell=null;lastRequest=now;
  visitor={p,ready:false,since:now,accepted:false,aim:[me.x,me.z],updated:now,retry:!!retry};
  markers();syncStrip();
  if(!p.steps.length)welcome();
  return true
 }
 function postpone(asked=true){
  if(!visitor)return;
  if(asked&&!visitor.retry)pending.set(contactKey(),{script:offer,when:now+(role===22?28:20)});
  farewell={p:visitor.p,text:asked?'Gero arte!':'',until:now+2.3};
  leaveContact();due=now+(role===22?(asked?15:10):asked?8:6)+Math.random()*4;lastRequest=now;
  if(reviewing())answeredBoard=editor.item.key;
  markers();syncStrip()
 }
 function listen(){
  if(!visitor||!visitor.ready||!closeBy(visitor.p,me))return;
  if(reviewing()){
   const inner=sheet.querySelector?.('.inside');
   backToProof={item:editor.item,scroll:inner?.scrollTop||0};
   sheet.close()
  }
  engage()
 }
 function visitors(){
  if(reading||loading||now<shuttle)return;
  if(farewell&&now>=farewell.until){farewell=null;markers();syncStrip()}
  const board=reviewing()?editor.item:null;
  if(board&&previousBoard!==board.key){
   previousBoard=board.key;answeredBoard='';
   if(!visitor)due=Math.max(now+.55,lastRequest+4.5)
  }else if(!board){previousBoard='';answeredBoard=''}
  if(visitor?.ready&&!closeBy(visitor.p,me)){
   visitor.ready=false;
   visitor.since=now;
   markers();syncStrip()
  }
  if(trip||me.steps.length||me.walk>=0||(!board&&now-stopped<.35))return;
  if(!visitor){
   if(board&&answeredBoard===board.key)return;
   if(now>=due)invite();
   return
  }
  const {p}=visitor;
  // Replan after the player stops. Never trail them to a different service.
  if(p.absent||p.leaving||now-visitor.since>42&&!board){postpone(false);return}
  if(!p.steps.length&&closeBy(p,me)){
   if(!visitor.ready)welcome();
   if(visitor.accepted&&!board){listen();return}
   if(!board&&now-visitor.since>(role===22?24:33)&&!panel.contains(document.activeElement)&&!pins.contains(document.activeElement))postpone(false);
   return
  }
  if(now-visitor.updated<.56)return;
  if(p.steps.length&&meAt(visitor.aim)<.72)return;
  visitor.updated=now;visitor.aim=[me.x,me.z];
  if(!approachPlayer(p,me,people)){postpone(false);return}
  if(!p.steps.length)welcome()
 }
 function leaveContact(){
  if(offer){
   const id=offer[0].sides[role].to;
   if(id!==escort)release(people,people[id]);
   offer=null;visitor=null
  }
 }
 function leaveEscort(){
  if(escort!==null)release(people,people[escort]);
  escort=null;trail=[]
 }
 const areaLabel=()=>apFloor(floor)?plan.name:floor==='atarian'?'Larrialdiak':'Ospitalea · '+plan.num;
 const focus=()=>{drift=[0,0];zoom=1};
 function halt(){
  if(me)stop(me);
  if(visitor)visitor.accepted=false;
  trip=null;afterArrival=null;shuttle=0;held.clear();drive=[0,0];autoTalk=false
 }
 function header(){
  $('game').classList[role===22?'add':'remove']('languageRole');
  player.innerHTML=square('whome','House','Ibilaldia amaitu')+act('wroles',portrait(role)+'<span><strong>'+cast[role][0]+'</strong><small>'+cast[role][1]+'</small></span>'+ico('Repeat',17),'player-id profile','aria-label="Aldatu pertsonaia · '+cast[role][0]+' · '+cast[role][1]+'"');
  utilities.innerHTML=utility('wmap','Map','Planoa')+(role>0?utility('wstudy','GraduationCap','Euskara ikasi'):'')+act('wlog',ico('NotebookPen',20)+'<b>'+log.length+'</b>','utility stamp','aria-label="Egunkaria · '+log.length+'"')+utility('book','BookOpen','Hiztegia')+square('whelp','CircleHelp','Nola jokatu');
 }
 function bar(force=false){
  if(!plan||reading||loading)return;
  const entry=active()?.[0],s=entry&&atZone(entry);
  const key=[floor,zone.key,role,entry?.q,trip?.label,!!carry,log.length,visitor?.ready,visitor?.accepted].join();
  if(!force&&key===cardKey)return;
  cardKey=key;
  const row=plan.row.map(r=>act('wgo:'+r.key,ico(r.symbol,17)+'<span>'+r.label+'</span>','sectionTag'+(r===zone?' here':'')+(r===s?' ping':''),'aria-label="'+r.label+'" aria-pressed="'+(r===zone)+'"')).join('');
  const entrance=floor==='atarian'?act('wdoor:behea',ico('DoorOpen',17)+'<span>Ospitalera sartu</span>','sectionTag'):'';
  let label=areaLabel(),caption='',who='',control='';
  if(trip){
   caption=trip.label;label='Bidean';who=ico('Footprints',24);
   control=act('wstop',ico('X',17)+'Gelditu','roamStop');
  }else if(visitor){
   const {p,ready,accepted}=visitor;
   const [name,job]=cast[p.id],style=styles[entry.style];
   label=name+' · '+job+(role===22?' · '+(style?.[0]||(entry.advice<0?'Euskara':'Ikastaroak')):'');
   caption=ready?'«'+entry.q+'»':accepted?'Hemen itxarongo diozu.':'Zuregana dator…';
   who=portrait(p.id);
   control=(accepted?'':act('wmeet',ico('MessageCircle',18)+'Hitz egin','action speak'))+
    act('wlater','Geroago','putOff');
  }else if(entry){
   const id=entry.sides[role].to;
   label=cast[id][0]+' · '+roomTitle(entry);
   caption=entry.people[0]===role?entry.sides[role].goal:'«'+entry.q+'»';
   if(carry)caption=roomTitle(entry)+' · '+plans[s.id].name;
   who=portrait(id);
   control=act('wmeet',ico(carry?'Footprints':'MessageCircle',18)+(carry?'Joan':'Hitz egin'),'action speak')+square('wlater','X','Geroago','later');
  }else{
   who=ico('Compass',24);caption=role===22?'Eneko, aukeratu kartela edo posterra eta berrikusi testua.':'Ukitu lurra ibiltzeko edo aukeratu gune bat.';
   control=act('wmap',ico('Map',18)+'Planoa','roamStop');
  }
  panel.innerHTML='<section class="ramble">'+(role===22&&!trip?editor.strip(zone):'')+'<div class="cue"><div class="cueFace">'+who+'</div><div class="snippet"><small>'+label+'</small><p>'+caption+'</p></div>'+control+'</div><div class="wingbar">'+act('wmap','<b>'+plan.num+'</b>','floorTag','aria-label="Planoa · '+plan.name+'"')+row+entrance+'</div></section>';
 }
 function markers(){
  pins.replaceChildren();pinList=[];
  const add=(btn,pos,key)=>{pins.insertAdjacentHTML('beforeend',btn);pinList.push({el:pins.lastChild,pos,key})};
  if(offer){
   const i=offer[0].sides[role].to;
   if(visitor){
    const text=visitor.ready?cast[role][0]+'!':cast[i][0];
    add(act('wmeet',ico(visitor.ready?'MessageCircle':'Footprints',17)+text,'marker callout asking'+(visitor.ready?' waiting':''),'aria-label="'+cast[i][0]+' · Hitz egin"'),()=>[people[i].x,2.52,people[i].z],'person')
   }else add(act('wmeet',ico('MessageCircle',19)+cast[i][0],'marker callout','aria-label="'+cast[i][0]+' · Hitz egin"'),()=>[people[i].x,i===9?2.12:2.73,people[i].z],'person')
  }
  if(farewell&&farewell.text&&farewell.p.floor===floor&&!visitor){
   const p=farewell.p;
   add('<span class="thanks">'+farewell.text+'</span>',()=>[p.x,2.55,p.z],'goodbye')
  }
  if(role!==22&&!people[22].absent&&offer?.[0].sides[role].to!==22){
   const eneko=people[22];
   add(act('weneko',ico('GraduationCap',17)+'Eneko','marker techPin','aria-label="Eneko · Euskara-teknikaria"'),()=>[eneko.x,2.48,eneko.z],'eneko')
  }
  for(const d of plan.edges){
   add(act('wdoor:'+d.key,ico(d.icon,16)+d.label,'portal'),()=>[d.pos[0],d.key==='lift'?1.06:floor==='atarian'?1.9:.08,d.pos[1]],d.key)
  }
  const z=zone;
  for(const t of sectorTexts(z.key)){
   if(role===22||editor.done(t)){
    const pos=z.key==='atarian'?(t.index?[5.97,2.52,-2.05]:[-4.71,2.78,-1.85]):
     [z.x+(t.index?7.46:-7.38),2.23,-1.88];
    add(editor.tile(t,role!==22),()=>pos,'notice')
   }
  }
  for(const code of (role===22?[]:[z.left,z.right])){
   for(const [x,y,t,word] of objects[code]||[]){
    add(act('collect:'+word,ico('BookOpen',15),'spotWord','aria-label="Hiztegia · '+word+'" data-seen="'+api.seen.has(word)+'"'),()=>[z.x+x,y,t],'term')
   }
  }
  if(offer&&atZone(offer[0]).key===zone.key&&!api.seen.has(jobs[role]))api.learn(jobs[role]);
  bar()
 }
 function greetAtWork(a,b,line,reply){
  if(ambient||now<nextChat||visitor||trip||sectorAt(floor,a.x)!==zone||a.id===escort||b.id===escort)return;
  a.greetAt=sceneTime;
  ambient={a,b,line,reply,start:now,zone};
  nextChat=now+14
 }
 function showChat(blocked,w,top,h){
  const bubble=$('overheard');
  if(!ambient){if(!bubble.hidden)bubble.hidden=true;return}
  const {a,b,line,reply,start,zone:origin}=ambient,elapsed=now-start;
  if(origin!==zone||visitor||trip||reduced()||elapsed>6.2||[a,b].some(p=>p===me||p.task||p.absent||p.steps.length||p.leaving)){
   bubble.hidden=true;ambient=null;return
  }
  const speaker=elapsed<3.1?a:b,text=elapsed<3.1?line:reply;
  const [x,y]=stage.point(speaker.x,2.52,speaker.z);
  const half=Math.min(110,Math.max(58,text.length*4.6+13));
  if(x<half||x>w-half||y<top+62||y>h||blocked.some(([l,t,r,d])=>x+half>l&&x-half<r&&y>t&&y-61<d)){
   bubble.hidden=true;return
  }
  bubble.hidden=false;
  if(bubble.textContent!==text)bubble.textContent=text;
  bubble.style.left=x+'px';bubble.style.top=y+'px'
 }
 function positionPins(){
  const w=stage.w,h=panel.getBoundingClientRect().top-10,top=$('header').getBoundingClientRect().bottom+9;
  const blocked=[];
  if(stage.h<530||stage.w<950){
   const pad=$('pad').getBoundingClientRect();
   if(pad.width)blocked.push([pad.left,pad.top,pad.right,pad.bottom])
  }
  for(const p of onFloor(people)){
   const [x,y]=stage.point(p.x,0,p.z),s=stage.scale*p.size;
   blocked.push([x-.45*s,y-1.98*s,x+.45*s,y+.08*s])
  }
  for(const {el,pos,key} of pinList){
   let [x,y]=stage.point(...pos());
   const tech=key==='eneko',parting=key==='goodbye',person=key==='person'||tech||parting,term=key==='term',poster=key==='notice',wide=tech?(w<460?32:43):person?49:term?18:poster?(w<690?54:71):key==='lift'?58:71;
   const tall=tech?37:person?46:term?20:poster?39:22;
   let hide=term&&!!trip||x< -wide||x>w+wide||y<top-60||y>h+68;
   if(tech){
    const a=people[22];
    if(a.absent||a.leaving||a.opacity<.85||trip||x<15||x>w-15||y<top+32||y>h-9)hide=true;
    if(!hide){
     // Move the label slightly on small screens but keep the tip over Eneko.
     const placeAt=v=>[0,12,-12,24,-24].map(offset=>clamp(x+offset,wide+6,w-wide-6))
      .find(u=>!blocked.some(([l,t,r,d])=>u+wide+3>l&&u-wide-3<r&&v>t&&v-tall<d));
     let anchor=placeAt(y);
     const below=anchor===undefined;
     if(below){
      y=stage.point(a.x,0,a.z)[1]+tall+11;
      if(y<=h-4)anchor=placeAt(y)
     }
     if(anchor===undefined)hide=true;
     else{
      el.classList?.toggle('below',below);
      el.style.setProperty?.('--point',clamp(x-anchor,-24,24)+'px');x=anchor
     }
    }
   }else if(person&&(autoTalk||trip||(parting?(!farewell||farewell.p.absent):!offer||people[offer[0].sides[role].to].opacity<.85)))hide=true;
   if(poster&&(trip||x< -6||x>w+6))hide=true;
   if(term&&(x<wide||x>w-wide||y<top+tall||y>h-tall))hide=true;
   x=clamp(x,wide+6,w-wide-6);
   y=clamp(y,top+tall,person?h-4:h-tall);
   let a=y-tall,b=person?y+6:y+tall;
   if(!person&&!hide){
    const fits=(u,v)=>!blocked.some(([l,t,r,d])=>u+wide>l&&u-wide<r&&v+tall>t&&v-tall<d);
    if(!fits(x,y)){
     if(term){hide=true}
     else{
      // Keep doors and lift controls clear of the player on small screens.
      const opts=[[0,47],[0,-47],[0,85],[0,-85],[wide+37,0],[-wide-37,0],[wide+42,48],[-wide-42,48],[wide+42,-50],[-wide-42,-50],[2*wide+8,0],[-2*wide-8,0]];
      const slot=opts.map(([u,v])=>[clamp(x+u,wide+6,w-wide-6),clamp(y+v,top+tall,h-tall)]).find(([u,v])=>fits(u,v));
      let anchor=slot;
      if(!anchor){
       // When a crowd fills the doorway, anchor the exit just above
       // the door or alongside the walkway instead of dropping the link.
       const rim=[top+tall+3,h-tall-4];
       const positions=[];
       for(const y2 of rim)for(const d of [0,-1,1,-2,2,-3,3]){
        const x2=clamp(x+d*(wide+10),wide+6,w-wide-6);
        if(fits(x2,y2))positions.push([x2,y2])
       }
       anchor=positions.sort(([l,t],[r,b])=>hypot(l-x,t-y)-hypot(r-x,b-y))[0]
      }
      if(anchor){[x,y]=anchor;a=y-tall;b=y+tall}else hide=true
     }
    }
   }
   if(shuttle>now)hide=true;
   if(el.hidden!==hide)el.hidden=hide;if(hide)continue;
   el.style.left=x+'px';el.style.top=(y+(person&&!reduced()?sin(now*2.7)*2:0))+'px';blocked.push([x-wide,a,x+wide,b])
  }
  showChat(blocked,w,top,h)
 }
 function updateRoom(force=false){
  const next=sectorAt(floor,me.x);
  if(!force&&next===zone)return;
  if(offer&&!autoTalk&&next!==zone){
   if(offer.continuation)carry=offer;
   leaveContact();
  }
  zone=next;enteredRoom='';visited.add(next.key);due=now+.58;
  if(carry&&atZone(carry[0])===zone&&!trip)activate(carry);
  else markers();
 }
 function activate(script){
  carry=null;offer=script;
  const e=offer[0],id=e.sides[role].to;
  if(escort===id)escort=null;
  stationPerson(people,id,e,me);
  arm=now+.78;refreshAt=now+35+Math.random()*10;autoTalk=false;markers()
 }
 function spawn(){
  if(offer||carry||trip||loading||reading)return;
  if(role===22){invite();return}
  const start=zone.key==='auzoa'||zone.key==='ospitalea';
  let nearRoom='';
  if(me.z<1.6&&abs(me.x-zone.x)>1.5)nearRoom=me.x<zone.x?zone.left:zone.right;
  const first=!initials.has(contactKey());
  const opening=first&&(start||zone.key==='atarian');
  initials.add(contactKey());
  if(invite(first,opening,nearRoom))return;
  const script=deal(zone.key,role,memory,Math.random,opening,nearRoom,e=>partnerWeight(people,{item:e,other:e.sides[role].to},zone));
  api.save();activate(script)
 }
 function skip(){
  if(visitor){postpone();return}
  halt();leaveContact();leaveEscort();carry=null;due=now+4;markers()
 }
 function path(goal,label,done){
  const pts=route(me,goal,onFloor(people));
  if(!pts.length){halt();notify('Ez dago biderik. Aukeratu beste leku bat.');bar(true);return}
  trip={label,goal};held.clear();drive=[0,0];focus();bar(true);
  walk(me,pts,()=>{trip=null;lockUntil=now+1.12;done();bar(true)})
 }
 function navigate(id,goal,label,done,findSpace=false){
  if(floor===id){path(findSpace?freePosition(people,me,goal):goal,label,done);return}
  const {door,back,next}=linkTo(floor,id);
  path(door.pos,label,()=>enter(next,back,()=>navigate(id,goal,label,done,findSpace)))
 }
 function visitZone(key){
  const s=sectors[key];halt();
  if(visitor){visitor.accepted=false;if(s!==zone)leaveContact()}
  navigate(s.id,arrivalPoint(key),s.label,()=>{updateRoom();due=floor==='atarian'?max(due,now+.2):now+.2;if(carry&&atZone(carry[0])===zone)activate(carry)})
 }
 function engage(){
  if(!offer||reading||loading)return;
  const e=offer[0],other=people[e.sides[role].to];
  halt();stop(other);facePair(me,other);
  reading=true;pinList=[];pins.replaceChildren();drift=[0,0];drive=[0,0];api.talk(e,people,role)
 }
 function approachPerson(){
  if(!offer)return;
  const e=offer[0],p=people[e.sides[role].to];
  // Aim for the final room even if our partner is still on the way.
  const [x,z]=p.steps.at(-1)||[p.x,p.z],dest={id:p.id,x,z};
  const desk=p.id===4&&z< -1.8&&['desk','localDesk'].includes(e.room);
  const target=desk?deskPosition(people,me,zone):approach(me,dest,onFloor(people));
  if(!p.steps.length&&hypot(me.x-p.x,me.z-p.z)<2.06&&canReach(me,p)){engage();return}
  autoTalk=true;
  path(target,cast[p.id][0]+' · '+roomTitle(e),()=>{
   if(!p.steps.length){engage();return}
   trip={label:cast[p.id][0]+' bidean da…'};bar(true);
   p.arrive=()=>{
    if(autoTalk&&offer?.[0]===e)engage();
    else face(p,me)
   }
  })
 }
 function meetNow(){
  if(loading||reading)return;
  if(visitor){
   halt();
   if(visitor.ready&&closeBy(visitor.p,me))listen();
   else{visitor.accepted=true;bar(true)}
   return
  }
  halt();
  if(offer){approachPerson();return}
  if(!carry){spawn();return}
  const dest=atZone(carry[0]);
  navigate(dest.id,arrivalPoint(dest.key),roomTitle(carry[0]),()=>{
   updateRoom();
   if(carry)activate(carry);
   approachPerson()
  })
 }
 function resume(ok){
  if(!reading||!offer)return;
  const [e,...continuation]=offer;
  if(visitor){
   if(ok&&role===22){savePhrase(e,memory);api.save()}
   farewell={p:visitor.p,text:ok?'Eskerrik asko!':'Gero arte!',until:now+2.55}
  }
  if(ok){
   log.push({e,role});
   if(continuation.length){
    carry=continuation;carry.continuation=true;
    if(role===3&&[0,6].includes(e.sides[role].to))escort=e.sides[role].to;

   }
   unique.add(e.word)
  }
  leaveContact();if(!carry)leaveEscort();
  reading=false;
  due=now+(role===22?11+Math.random()*7:ok?5.4+Math.random()*3:6.5);lockUntil=now+1;
  header();markers();bar(true);
  if(carry&&atZone(carry[0])===zone)activate(carry);
  if(backToProof){
   const {item,scroll}=backToProof;backToProof=null;
   previousBoard=answeredBoard=item.key;
   editor.restore();
   const inner=sheet.querySelector?.('.inside');
   if(inner)inner.scrollTop=scroll
  }
 }


 async function enter(id,door=null,complete=null){
  if(loading||!running)return;
  loading=true;
  const epoch=++journey;
  held.clear();drive=[0,0];pinList=[];pins.replaceChildren();
  $('loading').querySelector('strong').textContent=plans[id].name+'…';
  $('loading').hidden=false;
  try{
   if(id==='atarian'){
    if(!ambulance.naturalWidth)ambulance.src='art/autoa.webp';
    await ambulance.decode();
    if(!running||epoch!==journey)return
   }
   await stage.setRoom(id)
  }catch{
   if(!running||epoch!==journey)return;
   loading=false;$('loading').hidden=true;
   if(!floor){api.exit(role,initial);notify('Ezin izan da planoa kargatu. Saiatu berriro.');return}
   halt();markers();bar(true);
   notify('Ezin izan da solairua kargatu. Saiatu berriro.');return
  }
  if(!running||epoch!==journey)return;
  if(offer?.continuation)carry=offer;
  leaveContact();autoTalk=false;zone=null;farewell=null;
  if(floor)floors.set(floor,people);
  floor=id;plan=plans[floor];setMap(floor);focus();jump=true;
  trail=[];
  const point=landing(floor,door);
  people=floors.get(floor)||populate(floor,role,point);
  me=people[role];
  place(me,...freePosition(people,me,point));
  if(escort!==null){
   const pos=[[me.x+.98,me.z+.42],[me.x-.98,me.z+.42],[me.x,me.z+1.11]].find(v=>walkable(...v))||[me.x,me.z];
   const friend=people[escort];place(friend,...freePosition(people,friend,pos));friend.home??=[friend.x,friend.z]
  }
  loading=false;shuttle=0;
  if(floor==='atarian'&&!floors.has(floor)&&!reduced()){
   shuttle=now+2.35;
   // The crew and patient leave the rear doors after the vehicle stops.
   // People already waiting by the hospital entrance stay in view.
   for(const [id,x,z] of [[15,-.62,.73],[6,-.87,-.47]]){
    if(id===role||id===escort)continue;
    const person=people[id],destination=[person.x,person.z];
    place(person,x,z);person.opacity=0;
    walk(person,route(person,destination),()=>face(person,me))
   }
  }
  $('loading').hidden=true;lockUntil=now+1.6;
  header();updateRoom(true);due=now+(door?1.12:1.55);
  if(shuttle)due=shuttle+1.9;
  if(shuttle){
   trip={label:'Anbulantzia iristen ari da…'};afterArrival=complete
  }else if(complete)complete();
  bar(true)
 }
 function doorAction(d){
  halt();lockUntil=now+2;
  if(d.key==='lift')atlas(true);
  else enter(d.key,plans[d.key].edges.find(k=>k.key===floor))
 }
 function openDoor(key){
  const door=plan.edges.find(d=>d.key===key);if(!door)return;
  halt();
  if(meAt(door.pos)<1.02)doorAction(door);
  else path(door.pos,door.label,()=>doorAction(door))
 }
 function atlas(liftOnly=false){
  const keyOfTarget=active()?atZone(active()[0]).key:'';
  const draw=p=>{
   const here=p===plan;
   const rooms=p.row.map(s=>{
     const title=s.a===s.b?s.a:s.a+' · '+s.b;
     const mark=s===zone?ico('MapPin',17):keyOfTarget===s.key?ico('MessageCircle',17):visited.has(s.key)?ico('Check',15):'';
     return act('wgo:'+s.key,'<span>'+mark+title+'</span>','planStop'+(s===zone?' present':keyOfTarget===s.key?' request':''),'aria-label="'+title+'"')
   }).join('');
   if(liftOnly)return act('wlift:'+p.id,'<b>'+p.num+'</b><span><strong>'+p.name+'</strong><small>'+p.row.map(s=>s.label).join(' · ')+'</small></span>','liftStop'+(here?' present':''),'aria-pressed="'+here+'"');
   return '<div class="planLine"><div class="planHead"><b>'+p.num+'</b>'+p.name+(here?'<em>Hemen zaude</em>':'')+'</div><div class="planStops">'+rooms+'</div></div>'
  };
  const hospital=['behea','atarian','lehena','bigarrena','hirugarrena'],clinic=['auzoan','auzob'];
  const names=liftOnly?['hirugarrena','bigarrena','lehena','behea']:apFloor(floor)?[...clinic,...hospital]:[...hospital,...clinic];
  show(liftOnly?'Igogailua':'Planoa','<p class="routeNote">'+(liftOnly?'Aukeratu solairua.':'Ukitu gune bat. Pertsonaia oinez joango da eta, behar izanez gero, igogailua hartuko du.')+'</p>'+
   (!liftOnly&&role!==22?act('weneko',portrait(22)+'<span><strong>Eneko · Euskara-teknikaria</strong><small>Pertsonaia aldatu edo euskara-ikastaroak kontsultatu</small></span>'+ico('ChevronRight',18),'episode techEntry'):'')+
   names.map(id=>draw(plans[id])).join('')+'<p class="note">Jokorako asmatutako planoa. Ez da benetako eraikinen gida.</p>',liftOnly?'liftChoice':'atlas')
 }
 function diary(end=false){
  const readyTexts=sectorTexts(zone.key).filter(editor.done);
  const approved=readyTexts.length?'<div class="overline">'+ico('BadgeCheck',16)+'Enekok berrikusita · '+zone.label+'</div><div class="reviewList">'+readyTexts.map(t=>act('wposted:'+t.key,ico('PanelTop',17)+t.room,'planStop present')).join('')+'</div>':'';
  const rows=log.slice().reverse().map(({e,role:i})=>'<details class="trace"><summary>'+portrait(i)+'<span>'+roomTitle(e)+'<small>'+cast[e.people[0]][0]+' · '+cast[e.people[1]][0]+'</small></span>'+ico('CircleCheck',19)+'</summary><p><b>'+cast[e.people[0]][0]+'</b> · '+e.q+'</p><p><b>'+cast[e.people[1]][0]+'</b> · '+e.a+'</p></details>').join('');
  show(end?'Ibilaldia amaitu?':'Ibilaldiko egunkaria','<div class="win">'+ico('Footprints',29)+'<div><h3>'+log.length+' elkarrizketa · '+unique.size+' hitz</h3><span>'+visited.size+' gune bisitatu dituzu</span></div></div>'+
   act('close',ico('Footprints',18)+'Ibiltzen jarraitu','action wide')+
   (role===22?act('wlist',ico('ClipboardCheck',18)+'Enekoren koadernoa · '+editor.count()+' / 38','soft wide')+act('wphrases',ico('MessagesSquare',18)+'Lankideen galderak · '+(memory.phrases?.length||0),'soft wide'):approved)+
   (end?act('wend',ico('House',19)+'Hasierara itzuli','soft wide'):'')+
   (unique.size?'<div class="collection roadWords">'+[...unique].map(w=>act('wterm:'+w,w,'word')).join('')+'</div>':'')+
   (rows||'<p class="hintrow">Hitz egin pertsonaiekin. Hemen azalduko dira elkarrizketak.</p>')+
   '<p class="note">Ikasitako hitzak gailu honetako hiztegian gordetzen dira. Ibilaldia amaitzean egunkaria hustuko da. Egoerak fikziozkoak dira.</p>','journal')
 }
 function phrases(filter='all'){
  const catalog=new Map();
  for(const s of Object.values(sectors))for(const [e] of situations(s.key,22))catalog.set(phraseKey(e),e);
  const items=(memory.phrases||[]).map(k=>catalog.get(k)).filter(Boolean);
  const type=e=>e.style||(e.advice<0?'hizkuntza':'ikastaroak');
  const sections={all:'Denak',ahoz:'Ahoz',kartela:'Errotuluak',txostena:'Txostenak',mezua:'Mezuak',hizkuntza:'Hizkuntza',ikastaroak:'Ikastaroak'};
  const tabs=Object.entries(sections).filter(([k])=>k==='all'||items.some(e=>type(e)===k));
  const links=tabs.length>2?'<div class="phraseTabs">'+tabs.map(([k,t])=>act('wphrases:'+k,t,'soft','aria-pressed="'+(k===filter)+'"')).join('')+'</div>':'';
  const lines=items.filter(e=>filter==='all'||type(e)===filter).map((e,i)=>{
   const id=e.people[0],style=styles[e.style];
   return '<details class="trace phraseTrace" '+(!i?'open':'')+'><summary>'+portrait(id)+'<span>'+e.a+'<small>'+cast[id][0]+' · '+roomTitle(e)+' · '+(style?.[0]||sections[type(e)])+'</small></span>'+ico(style?.[1]||'BookOpen',21)+'</summary>'+
    '<p><b>'+cast[id][0]+'</b> · '+e.q+'</p><p><b>Eneko</b> · '+e.sides[22].hint+'</p></details>'
  }).join('');
  show('Lankideen galderak','<p class="routeNote">'+(items.length?'Enekorekin landutako esaldiak eta azalpenak. Gailu honetan gordetzen dira.':'Lankide bat hurbiltzen zaizunean, sakatu Hitz egin. Hemen gordeko dira esaldiak eta azalpenak.')+'</p>'+
   links+lines+act('wlist',ico('NotebookPen',18)+'Enekoren koadernoa','soft wide')+act('close','Ibiltzen jarraitu','action wide'),'journal')
 }
 function technician(){
  show('Eneko · Euskara-teknikaria','<div class="speech">'+portrait(22)+'<p>Kaixo, Eneko naiz! Kartelak berrikusten ditut eta lankideen euskarari buruzko zalantzak argitzen ditut.</p></div>'+
   act('wprofile:22',ico('Repeat',19)+'Eneko izan','action wide')+
   act('wstudy',ico('GraduationCap',19)+'Euskara ikasi','soft wide')+
   act('close','Ibiltzen jarraitu','repeatText'),'technician')
 }
 function profiles(){
  const cards=jobsList.map(i=>{
   const [name,label]=cast[i];
   return act('wprofile:'+i,portrait(i)+'<span>'+name+'<small>'+label+'</small></span>'+(i===role?ico('Check',17):''),'crewMember'+(i===22?' technician':'')+(i===role?' present':''),'aria-pressed="'+(i===role)+'"')
  }).join('');
  show('Aldatu pertsonaia','<div class="crew">'+cards+'</div><p class="note">Kamerak aukeratutako pertsonaiari jarraituko dio. Gainerakoek beren bidea egingo dute.</p>','crew')
 }
 function guide(){
  const item=(icon,t,copy)=>'<div class="guide">'+ico(icon)+'<div><h3>'+t+'</h3><p>'+copy+'</p></div></div>';
  show('Nola ibili?',(role===22?item('ClipboardCheck','Euskara-teknikaria','Ukitu kartela edo posterra. Hautatu argitaratzeko testua eta azaldu zergatia. Zenbakiak sakatuta, Enekoren koadernoa irekiko duzu. Beste pertsonaiek ere irakur ditzakete onartutako testuak. Lankideak zuregana etorriko dira. Sakatu Hitz egin edo Geroago. Elkarrizketaren ondoren, kartelera itzuliko zara, utzitako urratsera. Kontsultatu erantzunak koadernoko Lankideen galderak atalean.'):'')+item('Footprints','Oinez','Ukitu lurra edo erabili geziak eta W, A, S, D teklak. Arrastatu mapa ingurua ikusteko. Mugikorrean, erabili beheko agintea ere.')+
   item('Map','Aurkitu bidea','Beheko botoiek solairu bereko guneetara eramango zaituzte. Planoan beste solairu edo eraikin bat ere hauta dezakezu.')+
   item('MessageCircle','Solasean',role===22?'Zure lankideek esaldiak, errotuluak, txostenak eta mezuak euskaraz prestatzeko laguntza eskatuko dizute. Hautatu eredua eta irakurri azalpena.':'Gelditzean, pazienteak eta lankideak hurbilduko zaizkizu. Hitz egin edo aukeratu Geroago. Beste gela batean jarraitu behar baduzu, sakatu Joan.')+
   item('Repeat','Zure pertsonaia','Ukitu goiko erretratua beste lanbide bat probatzeko. Elkarrizketan, Aldatu rola botoiak beste aldea lantzeko aukera ematen dizu.')+
   (role===22?'':item('ClipboardCheck','Enekok berrikusita','Enekok onartutako testuak geletan eta egunkarian irakur ditzakezu. Ukitu kartel bat Enekoren azalpena ikusteko.'))+
   item('Keyboard','Lasterbideak','M · planoa. R · pertsonaia. Sartu · hitz egin. Esc · geratu edo irten.')+
   act('wmotion',ico('Eye',18)+(reduced()?'Mugimendu gutxi':'Mugimendua murriztu'),'soft wide')+
   '<p class="note">Euskara praktikatzeko simulazioa. Eszenak, eraikinak eta pertsonaiak asmatuak dira.</p>','walkGuide')
 }
 function setJob(n){
  sheet.close();if(n===role)return;
  halt();leaveContact();leaveEscort();carry=null;
  const prev=me;farewell=null;
  me=takeControl(people,n,prev);role=n;
  release(people,prev);api.changed(role);
  focus();header();updateRoom(true);bar(true);due=now+1.12;lockUntil=now+1.24
 }
 function command(op,key){
  if(loading||!running)return;
  if((role===22||op==='wstudy'||op==='wposted')&&editor.command(op,key))return;
  const close=()=>{if(sheet.open)sheet.close()};
  switch(op){
   case 'wroles':profiles();break;
   case 'wphrases':phrases(key||'all');break;
   case 'weneko':technician();break;
   case 'wprofile':setJob(+key);break;
   case 'wmap':atlas();break;
   case 'whelp':guide();break;
   case 'wmotion':api.motion();guide();break;
   case 'wlog':diary();break;
   case 'whome':diary(true);break;
   case 'wend':close();api.exit(role,floor);break;
   case 'wdoor':openDoor(key);break;
   case 'wgo':close();visitZone(key);break;
   case 'wlift':close();if(key!==floor)enter(key,plans[key].edges.find(d=>d.key==='lift'));break;
   case 'wterm':api.word(key,'wlog');break;
   case 'wmeet':meetNow();break;
   case 'wlisten':listen();break;
   case 'wlater':skip();break;
   case 'wstop':halt();bar(true);break;
   case 'wzoom':zoom=zoom===1?1.42:1;drift=[0,0];break
  }
 }
 function updateTimer(){
  if(role===22||visitor){visitors();return}
  if(farewell&&now>=farewell.until){farewell=null;markers()}
  // Walking through a different consulting-room door can supersede an
  // unattended call from the other side of the hallway.
  if(!trip&&!autoTalk&&me.z<.86&&abs(me.x-zone.x)>1.82&&
    !['ospitalea','auzoa','atarian'].includes(zone.key)){
   const here=me.x<zone.x?zone.left:zone.right;
   if(here!==enteredRoom&&offer&&!offer.continuation&&here!==offer[0].room&&availableIn(zone.key,role,here,memory)){
    leaveContact();due=now-.1
   }
   enteredRoom=here
  }
  if(offer&&!offer.continuation&&!trip&&!autoTalk&&now>refreshAt&&!panel.contains(document.activeElement)&&!pins.contains(document.activeElement)){
   const p=people[offer[0].sides[role].to];
   if(hypot(p.x-me.x,p.z-me.z)>2.4){leaveContact();due=now-.1}
  }
  if(!offer&&!carry&&!trip&&now>due&&now>shuttle&&me.walk<0&&!me.steps.length&&now-stopped>.35)spawn();
  if(visitor)return;
  if(!offer||trip||now<arm||!autoTalk&&now<lockUntil)return;
  const p=people[offer[0].sides[role].to];
  const counter=p.id===4&&['desk','localDesk'].includes(offer[0].room)&&p.z< -1.8&&me.z>-.7&&me.z<.39&&abs(p.x-me.x)<1.45;
  if(!p.steps.length&&p.opacity>.85&&now-stopped<.55&&(counter||hypot(p.x-me.x,p.z-me.z)<1.98&&canReach(me,p)))engage()
 }
 function manual(dt){
  let [x,y]=drive;
  for(const key of held)if(keys[key]){x+=keys[key][0];y+=keys[key][1]}
  const d=hypot(x,y);if(!d)return;
  if(visitor?.accepted){visitor.accepted=false;bar(true)}
  if(trip||autoTalk||me.steps.length){trip=null;autoTalk=false;stop(me);bar()}
  drift=[0,0];
  const r=-PI/8,dx=(x*cos(r)+y*sin(r))/d,dz=(y*cos(r)-x*sin(r))/d;
  const nx=me.x+dx*dt*4.86,nz=me.z+dz*dt*4.86;
  if(walkable(nx,me.z))me.x=nx;
  if(walkable(me.x,nz))me.z=nz;
  me.yaw=Math.atan2(dx,dz);me.walk=(max(0,me.walk)+dt*3.48)%1;stopped=now;
  if(now>lockUntil){
   const door=plan.edges.find(d=>meAt(d.pos)<.76);
   if(door)doorAction(door)
  }
 }
 function keyboard(e){
  if(loading||reading||sheet.open)return;
  const k=e.key.length===1?e.key.toLowerCase():e.key;
  if(Object.hasOwn(keys,k)){e.preventDefault();held.add(k);return}
  if(e.repeat)return;
  if(k==='Escape'){if(trip||autoTalk||me.steps.length){halt();bar()}else diary(true)}
  if(k==='m')atlas();
  if(k==='r')profiles();
  if((k==='Enter'||k===' ')&&document.activeElement?.tagName!=='BUTTON'){
   e.preventDefault();
   const door=plan.edges.find(d=>meAt(d.pos)<1.34);
   if(door)doorAction(door);else meetNow()
  }
 }
 function click(x,y){
  if(loading||reading||sheet.open)return;
  if(shuttle){shuttle=now||.001;return}
  const [a,b]=stage.floor(x,y);
  const target=onFloor(people).filter(p=>p.id!==role).map(p=>{
   const [u,v]=stage.point(p.x,p.size,p.z);
   return [p,hypot(x-u,(y-v)*.57)/stage.scale]
  }).sort((a,b)=>a[1]-b[1])[0];
  if(target&&target[1]<.59){
   const p=target[0];
   if(offer&&offer[0].sides[role].to===p.id){meetNow();return}
   if(p.id===22){technician();return}
   api.word(jobs[p.id],'',p.id);return
  }
  if(plan.lift!==null&&abs(a-plan.lift)<1.95&&b<-2.33){openDoor('lift');return}
  const door=plan.edges.find(d=>hypot(a-d.pos[0],b-d.pos[1])<1.14);
  if(door){openDoor(door.key);return}
  if(abs(a)>plan.radius+1.06||b< -5.31||b>6.36){notify('Ukitu barruko lurra ibiltzeko.');return}
  halt();drift=[0,0];bar(true);
  const points=route(me,[a,b],onFloor(people));if(!points.length){notify('Aukeratu beste leku bat.');return}
  walk(me,points,()=>{stopped=now})
 }


 function camera(dt){
  const w=stage.w,h=stage.h,short=h<530&&w>h,tall=w<650&&h>w;
  const bottom=panel.getBoundingClientRect().top-9,top=short?46:68;
  const [u,v]=project(me.x,.94,me.z);
  const xWide=tall?10.3:short?24:Math.min(26.5,20.5+Math.max(0,w-1000)/230);
  let scale=min(w/xWide,(bottom-top)/10.5,90);
  if(tall)scale=max(scale,min(w/8.85,(bottom-top)/9));
  if(tall&&offer&&!trip){
   const b=people[offer[0].sides[role].to],gap=abs(u-project(b.x,1,b.z)[0]);
   scale=min(scale,w/clamp(gap+2.6,8.85,13.3))
  }
  // At reception, leave room for the technician as well as the first speaker.
  let receptionCenter;
  if(tall&&role!==22&&!trip&&me.walk<0&&['ospitalea','auzoa'].includes(zone.key)){
   const eneko=people[22],other=offer&&people[offer[0].sides[role].to];
   if(!eneko.absent&&meAt([eneko.x,eneko.z])<3.3){
    const points=[u,project(eneko.x,1,eneko.z)[0]];
    if(other&&abs(other.x-zone.x)<7)points.push(project(other.x,1,other.z)[0]);
    const lo=min(...points),hi=max(...points);
    if(hi-lo>6.1){
     receptionCenter=(lo+hi)/2;
     scale=min(scale,w/(hi-lo+2.9))
    }
   }
  }
  scale=max(w/plan.width,h/plan.height,scale*zoom);
  const center=project(zone.x,1.34,.32);
  let cx=u+clamp((center[0]-u)*.67,-w/scale*.23,w/scale*.23);
  let cy=v+clamp((center[1]-v)*.9,-2.61,1.48);
  if(tall&&offer&&!trip){
   const other=people[offer[0].sides[role].to],b=project(other.x,1,other.z);
   cx=u+clamp((b[0]-u)*.5,-w/scale*.29,w/scale*.29)
  }
  if(receptionCenter!==undefined)cx=receptionCenter;
  if(trip||me.walk>=0)cx=u+sin(me.yaw)*1.7;
  if(floor==='atarian'&&!trip)cx=clamp(u-1.6,-2.3,1.55);
  cy+=(h/2-(bottom+top)/2)/scale;
  stage.camera(cx+drift[0],cy+drift[1],scale,jump||reduced()?1:1-Math.exp(-dt*7.7));jump=false
 }
 function paint(c){
  const s=stage.scale;
  if(floor==='atarian'&&ambulance.naturalWidth){
    const shift=reduced()?0:max(0,(shuttle-now)/2.35);
    const vx=-4.95+shift*shift*14.5,[x,y]=stage.point(vx,0,0);
    c.save();c.fillStyle='#15364b5c';c.beginPath();c.ellipse(x,y,3.38*s,s*.685,-.213,0,2*PI);c.fill();
    c.imageSmoothingQuality='high';c.drawImage(ambulance,x-340*s/75,y-320*s/75,680*s/75,500*s/75);
    if(shift>0){
     const [u,v]=stage.point(vx-2.18,2.95,.49),r=s*(.64+.16*sin(now*5));
     const glow=c.createRadialGradient(u,v,0,u,v,r);
     glow.addColorStop(0,'#efffffda');glow.addColorStop(.4,'#1da9ff80');glow.addColorStop(1,'#0c8fff00');
     c.fillStyle=glow;c.fillRect(u-r,v-r,2*r,2*r)
    }
    c.restore();
  }
  if(reading||!me.steps.length)return;
  c.save();
  c.lineWidth=clamp(s*.068,3,7);c.lineCap='round';c.lineJoin='round';
  c.setLineDash([.1,s*.31]);c.lineDashOffset=reduced()?0:-now*.45*s;
  c.strokeStyle='#008377';c.beginPath();
  const [u,v]=stage.point(me.x,.026,me.z);c.moveTo(u,v);
  let x,y;
  for(const [a,b] of me.steps){[x,y]=stage.point(a,.025,b);c.lineTo(x,y)}
  c.stroke();c.setLineDash([]);c.lineWidth=2.5;
  c.beginPath();c.ellipse(x,y,.41*s,.215*s,0,0,2*PI);c.fillStyle='#35ecd760';c.fill();c.stroke();c.restore()
 }
 let trail=[],enteredRoom='';
 function follow(){
  if(escort===null){trail=[];return}
  if(!trail.length||meAt(trail.at(-1))>.22)trail.push([me.x,me.z]);
  const a=people[escort];if(a.steps.length)return;
  if(trail.length<5)return;
  const behind=trail[trail.length-5];trail=trail.slice(-4);
  if(hypot(a.x-behind[0],a.z-behind[1])<.22)return;
  const straight=canReach(a,{x:behind[0],z:behind[1]});
  walk(a,straight?[behind]:route(a,behind),()=>face(a,me))
 }
 // Keep the colleague's walk in view alongside the proofreading sheet.
 function reviewScene(dt,tick,quiet){
  activity(people,dt,me,escort,quiet);
  visitors();
  const box=sheet.getBoundingClientRect?.()||{top:stage.h*.37,left:0};
  const side=box.left>stage.w*.27;
  const w=side?box.left:stage.w,h=side?stage.h:box.top;
  const a=project(me.x,.95,me.z);
  const p=visitor?.p||farewell?.p;
  const b=p?project(p.x,1,p.z):a;
  const dx=clamp(b[0]-a[0],-7,7),dy=clamp(b[1]-a[1],-3.1,3.1);
  const scale=min(128,w/max(5.5,abs(dx)+3.3),max(80,h-43)/max(3.5,abs(dy)+2.95));
  const cx=a[0]+dx*.5+(stage.w-w)*.5/scale,cy=a[1]+dy*.5+((stage.h-h)*.5-18)/scale;
  stage.camera(cx,cy,scale,jump||quiet?1:1-Math.exp(-dt*8));jump=false;
  stage.render(onFloor(people),role,tick,quiet,paint,floor==='atarian'?a=>a.z<-.8:null);
  for(const {el,key} of pinList){
   if(key!=='person'&&key!=='goodbye')continue;
   if(!p){el.hidden=true;continue}
   const [x,y]=stage.point(p.x,2.38,p.z);
   el.hidden=x<12||x>w-10||y>h-15||y<21||p.absent;
   el.style.left=clamp(x,60,w-60)+'px';el.style.top=max(46,y)+'px'
  }
 }
 function draw(dt,tick){
  if(loading||reading||!plan||(sheet.open&&!reviewing()))return;
  now+=dt;sceneTime=tick;
  const quiet=reduced();
  if(reviewing()){reviewScene(dt,tick,quiet);return}
  if(shuttle){
   if(shuttle>now&&!quiet&&!held.size&&!drive[0]&&!drive[1]){
    stage.camera(0,-1.35,Math.min(stage.w/18,stage.h/12.75),1);
    stage.render(onFloor(people),role,tick,quiet,paint,a=>a.z<-.8);positionPins();return
   }
   const resumeTrip=afterArrival;
   afterArrival=null;shuttle=0;trip=null;
   if(resumeTrip)resumeTrip();bar(true);
  }
  if(!held.size&&!drive[0]&&!drive[1]&&!me.steps.length)me.walk=-1;
  manual(min(dt,.083));
  if(loading||sheet.open)return;
  const traveling=!!me.steps.length;
  move(me,dt,quiet?38:trip?6.26:5.25);
  if(loading||reading||sheet.open)return;
  if(traveling)stopped=now;
  updateRoom();
  follow();
  activity(people,dt,me,escort,quiet,greetAtWork);
  updateTimer();
  if(reading)return;
  camera(dt);stage.render(onFloor(people),role,tick,quiet,paint);positionPins()
 }
 function stick(){
  const ring=$('pad'),thumb=ring.firstElementChild;
  const clear=()=>{drive=[0,0];thumb.style.transform='';ring.classList.remove('using')};
  let pointer=-1;
  const update=e=>{
   if(pointer!==e.pointerId)return;
   const box=ring.getBoundingClientRect();
   const x=e.clientX-box.x-box.width/2,y=e.clientY-box.y-box.height/2;
   const distance=hypot(x,y),amount=min(box.width*.265,distance);
   if(distance<6){clear();return}
   drive=[x/distance,y/distance];
   thumb.style.transform='translate('+drive[0]*amount+'px,'+drive[1]*amount+'px)';
   ring.classList.add('using')
  };
  ring.onpointerdown=e=>{if(loading||reading)return;pointer=e.pointerId;ring.setPointerCapture(pointer);update(e)};
  ring.onpointermove=update;
  ring.onlostpointercapture=ring.onpointercancel=ring.onpointerup=e=>{if(e.pointerId===pointer){pointer=-1;clear()}};
  return clear
 }
 const resetStick=stick();
 const end=()=>{
  running=false;journey++;resetStick();halt();$('overheard').hidden=true;
  $('game').classList.remove('outdoors','inChat','languageRole');
  $('loading').hidden=true
 };
 return {
  start(){ $('game').classList.add('outdoors');enter(initial) },
  draw,paint,command,keyboard,click,resume,end,visitorStrip,
  get reviewing(){return reviewing()},
  get waiting(){return !!visitor?.ready},
  get drift(){return drift},
  get job(){return role},
  get floor(){return floor},
  get current(){return offer?.[0]},
  get location(){return offer?roomTitle(offer[0]):''},
  get ready(){return !loading&&!!plan},
  release(){held.clear();resetStick()},
  pan(x,y){if(!loading){drift=[clamp(x,-12,12),clamp(y,-3.93,3.93)]}},
  manualMode(){return held.size||drive[0]||drive[1]||me?.steps.length||visitor?.p.steps.length}
 }
}
