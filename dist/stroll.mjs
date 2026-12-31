import {courseStep,earn,advance,courseHeader,courseMap} from './bidea.mjs';
import {trailGuide} from './norabidea.mjs';
import {beds,canCare,bedIcon,bedsideCase,callList,bedsidePanel} from './oheak.mjs';
import {guideStep,beginGuide,guideHeader,guideCard,guidedResult} from './gidatu.mjs';
import {dateKey,shift,taskFor,todaysSigns} from './txanda.mjs';
import {practiceSession} from './praktika.mjs';
import {floorMap} from './planoa.mjs';
import {editorial} from './berrikusi.mjs';
import {sectorTexts} from './errotuluak.mjs';
import {campusFor} from './zentroak.mjs';
import {arrangeBuildings,plans,sectorAt,sectors,linkTo,arrivalPoint,landing,apFloor} from './wings.mjs';
import {project,clamp} from './stage.mjs';
import {rooms} from './visits.mjs';
import {cast,localNames} from './actors.mjs';
import {jobs} from './stories.mjs';
import {objects} from './areas.mjs';
import {rebuildMaps,setMap,walkable,face,approach,route,walk,easeWalk,canReach} from './map.mjs';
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
 const siteFor=ap=>api.look?.(ap)||(api.site?.clinic===ap?api.site:campusFor(ap));
 if(arrangeBuildings(siteFor(false),siteFor(true)))rebuildMaps();
 const {stage,act,ico,portrait,square,utility,player,panel,utilities,pins,sheet,show,notify,held,reduced,ambulance}=api;
 const $=s=>document.getElementById(s);
 let floor,plan,zone,me,people=[],offer=null,carry=null,trip=null,reading=false,loading=false;
 let running=true,zoom=1,now=0,due=1.25,jump=true,arm=0,stopped=0,refreshAt=0,drift=[0,0],journey=0;
 let ahead=null,drive=[0,0],lockUntil=0,shuttle=0,afterArrival=null,autoTalk=false,escort=null,pinList=[],cardKey='';
 const told=new Set(),log=[],unique=new Set(),visited=new Set(),memory=api.memory,initials=new Set();
 const meAt=pt=>hypot(me.x-pt[0],me.z-pt[1]);
 const active=()=>offer||carry;
 const floors=new Map();
 let ambient=null,nextChat=0,sceneTime=0;
 let today=dateKey(),checkDayAt=0;
 const clinic=()=>apFloor(floor||initial);
 const daily=()=>shift(memory,role,clinic(),today);
 const task=(round=0)=>taskFor(role,clinic(),daily().number,round);
 let site=api.site||null,trailView=null;
 // Gaurko txanda (`quest`) ibilbidearen bide bera da: gezia, bandera, izarrak eta ateak.
 const quest=site&&api.quest,course=()=>quest?quest.step():courseStep(memory,site,role);
 let lesson=site?course():api.startGuided?beginGuide(memory,role,clinic(),today):null;
 let resumeSheet=null,credited=false;
 function award(){if(quest&&site)quest.advance(lesson);else if(site&&earn(memory,lesson))api.save()}
 const nextLesson=()=>site?course():guideStep(memory,role,clinic(),today);
 const teaching={...api,isGuided:()=>!!lesson,advanceGuide:()=>{resumeSheet=null;runLesson()},guideNext:()=>lesson?guidedResult(api,nextLesson(),'wgcontinue'):''};
 function credit(){
  if(!credited&&offer&&reading){
   award();
   const {record}=daily();
   if(role===22){record.helped=true;savePhrase(offer[0],memory)}
   else record.talks=min(2,record.talks+1);
   credited=true;api.save()
  }
  return lesson?nextLesson():null
 }
 function runLesson(){
  if(!lesson||loading||reading||!running)return;
  if(sheet.open)sheet.close();
  if(resumeSheet){resumeSheet();return}
  lesson=nextLesson();
  if(quest&&site&&lesson.kind==='end'){halt();quest.finish();return}
  if(site){halt();header();assignRoute();return}
  header();bar(true);
  if(lesson.kind==='end')return;
  if(lesson.kind==='sign'){editor.command('wdraft',lesson.item.key);return}
  if(lesson.kind==='practice'){practice();return}
  if(lesson.kind==='consult'){
   if(!visitor)invite();
   if(!visitor){
    const script=situations(zone.key,22).find(([e])=>!people[e.people[0]].absent);
    if(script)activate(script)
   }
  }else if(!offer&&!carry){
   const {script,part}=lesson;
   if(part){
    carry=script.slice(1);carry.continuation=true
   }else{
    // At reception the patient goes to the counter. Staff see the caller
    // approach from the actual waiting area.
    if(role!==0)invite(true,true,'',script);
    if(!visitor)activate(script)
   }
  }
  if(active())meetNow();
  bar(true)
 }
 function assignRoute(){
  pins.replaceChildren();pinList=[];
  const onSite=lesson.e&&lesson.zone.id===floor;
  if(offer&&(!onSite||lesson.e!==offer[0]))leaveContact();
  if(onSite&&!offer){
   offer=[lesson.e];credited=false;
   if(escort===lesson.who){escort=null;trail=[]}
   const p=stationPerson(people,lesson.who,lesson.e,me);
   // Solaskidea ez da atzean geratu behar: jokalariaren aldi berean iristen da.
   const long=(a,to)=>{let n=0,[x,z]=[a.x,a.z];for(const [u,v] of to){n+=hypot(u-x,v-z);[x,z]=[u,v]}return n};
   if(p.steps.length)p.hurry=clamp(5*long(p,p.steps)/max(3.5,long(me,route(me,p.steps.at(-1)))-1.6),1.88,5.2)
  }
  trailView=trailGuide(api,lesson,floor,me,onSite?people[lesson.who]:null,onFloor(people));
  trailView.update(now,true)
 }
 function interact(){
  if(!site||!trailView?.near||me.steps.length&&me.arrive===engage||loading||reading||sheet.open||shuttle)return;
  halt();
  const link=trailView.target.passage;
  if(link){enter(link.next,link.back);return}
  if(resumeSheet){resumeSheet();return}
  if(lesson.kind==='sign'){editor.command('wdraft',lesson.item.key);return}
  if(lesson.kind==='practice'){
   resumeSheet=()=>lab.resume();lab.start(lesson.task);return
  }
  // Azken pausoa: solaskidearen ondoan jarri, aurrez aurre, inor estali gabe.
  const {pos,npc,desk}=trailView.target,close=route(me,pos);
  if(quest&&npc&&!desk&&meAt(pos)>.32&&close.length&&close.length<6){walk(me,close,engage);return}
  engage()
 }
 function free(){
  if(!lesson)return;
  if(site){if(!reading)leaveContact();leaveEscort();site=null;trailView=null;$('game').classList.remove('expedition')}
  lesson=null;resumeSheet=null;
  $('game').classList.remove('guided');
  // While a floor is loading, enter() draws the header and markers once it is ready.
  if(!reading&&!loading&&floor){
   halt();due=now+3;header();markers();bar(true)
  }
 }
 function lessonBar(){
  const moving=!!trip||!!visitor;
  const destination=lesson.part===1?lesson.name:trip?.label;
  const text=visitor?cast[visitor.p.id][0]+' zuregana dator…':trip?'Bidean · '+destination:'';
  guideCard(api,lesson,text,moving,!!resumeSheet)
 }
 const lab=practiceSession(teaching,w=>{unique.add(w);api.learn(w)},()=>{
  award();const {record}=daily();record.practice=true;record.round=(record.round||0)+1;
  api.save();bar(true)
 });
 const refreshDay=()=>{
  const date=dateKey();
  if(date===today)return;
  today=date;pending.clear();daily();header();bar(true)
 };
 function recordSign(t){
  award();
  const {record}=daily();
  if(record.signs.length<2&&!record.signs.includes(t.key)){
   record.signs.push(t.key);api.save()
  }
  due=now+4;
  markers();bar(true)
 }
 function askWorker(){
  if(role!==22)return;
  if(!reviewing()){
   if(sheet.open)sheet.close();
   if(visitor){meetNow();return}
   halt()
  }
  if(!visitor)invite();
  if(!visitor)notify('Orain ez dago lankiderik libre. Saiatu beste gune batean.');
  bar(true)
 }
 let care=null;
 const wardState=()=>shift(memory,role,false,today);
 function finishCare(){
  if(!care)return;
  care=null;held.clear();resetStick();
  $('game').classList.remove('bedside');pins.hidden=false;
  due=now+28;markers();bar(true)
 }
 function respond(n){
  const line=care?.lines[care.index];
  if(!line||!line.choices[n]||care.miss.has(n))return;
  if(line.choices[n]!==line.response)care.miss.add(n);
  else{
   care.miss.clear();
   care.index++;
   if(care.index===2){
    const {day,record}=wardState();
    record.beds??=[];
    if(!record.beds.includes(care.bed.room)){
     record.beds.push(care.bed.room);record.talks=min(2,record.talks+1)
    }
    if(care.word==='manta')day.covered=true;
    (day.notes??={})[role+'-'+care.bed.room]=true;
    unique.add(care.word);api.learn(care.word);api.save();header()
   }
  }
  bedsidePanel(api,care)
 }
 function visitBed(room){
  const bed=beds.find(b=>b.room===room);
  if(!bed||!canCare(role))return;
  if(sheet.open)sheet.close();
  finishCare();halt();leaveContact();leaveEscort();carry=null;farewell=null;markers();
  const beside=()=>{
   updateRoom();focus();held.clear();resetStick();halt();
   me.yaw=Math.atan2(bed.x-me.x,bed.z-.72-me.z);
   care=bedsideCase(bed,role,wardState().number);
   pins.hidden=true;$('game').classList.add('bedside');
   $('overheard').hidden=true;ambient=null;bedsidePanel(api,care)
  };
  const walkToBed=()=>{
   const options=[-1.47,-1.89,-2.32,-.98,-.66].map(z=>[bed.x-1.79,z]);
   const open=options.find(([x,z])=>walkable(x,z)&&onFloor(people).every(p=>p===me||hypot(x-p.x,z-p.z)>1.02))||options[0];
   if(meAt(open)<.29)beside();
   else navigate(floor,open,bed.name+' · '+bed.place,beside)
  };
  if(floor===bed.area.id)walkToBed();
  else navigate(bed.area.id,[bed.x-2.31,2.52],bed.name+' · '+bed.place,walkToBed,true)
 }
 function bedsideView(dt,tick,quiet){
  const bed=care.bed;
  const [u,v]=project((me.x+bed.x)/2,1.18,(me.z+bed.z)/2);
  const w=stage.w,h=stage.h,top=$('header').getBoundingClientRect().bottom+7;
  const bottom=panel.getBoundingClientRect().top-9;
  const s=min(w/5.5,max(100,bottom-top)/3.8,147);
  stage.camera(u,v+(h-bottom-top)/2/s,s,quiet?1:1-Math.exp(-dt*9));
  activity(people,dt,me,null,quiet);
  stage.render(onFloor(people),role,tick,quiet,paint)
 }
 function shiftMenu(){
  // Eguneko txanda bakarra dago: fitxakoa.
  if(api.agenda){if(sheet.open)sheet.close();api.agenda(role,floor);return}
  refreshDay();
  const data=daily(),{record,count}=data,tech=role===22;
  const rows=[];
  const phase=(complete,title,detail,cmd)=>{
   const num=rows.length+1,done=complete?ico('Check',18):num;
   const next=!complete&&rows.every(r=>r.complete);
   const html='<b>'+done+'</b><span><strong>'+title+'</strong><small>'+detail+'</small></span>'+(cmd?ico('ChevronRight',18):'');
   const cls='shiftTask'+(complete?' complete':next?' next':'');
   rows.push({complete,body:cmd?act(cmd,html,cls):'<div class="'+cls+'">'+html+'</div>'})
  };
  if(tech){
   for(const t of todaysSigns(data,clinic())){
    const done=record.signs.includes(t.key);
    phase(done,t.type+' · '+t.room,plans[t.zone.id].name+' · '+t.zone.label,(done?'wread:':'wdraft:')+t.key)
   }
   phase(record.helped,'Lankide bati lagundu',visitor?'Lankidea zain duzu':record.helped?'Beste kontsulta bat eskatu':'Kontsulta bat eskatu','wask')
  }else{
   const hint=active()?roomTitle(active()[0]):zone.label+' · '+plans[floor].name;
   phase(record.talks>=1,'Lehen elkarrizketa',record.talks?'Eginda':hint,record.talks?'':'wstep');
   phase(record.talks>=2,carry?'Kasuarekin jarraitu':'Bigarren elkarrizketa',record.talks>=2?'Eginda':record.talks?hint:'Lehenengoaren ondoren',record.talks===1?'wstep':'');
   const t=task(),where=atZone(t);
   phase(record.practice,t.title,rooms[t.room][1]+' · '+plans[where.id].name+(record.practice?' · Berriz jokatu':''),'wpractice')
  }
  const note=tech?'Aukeratu bi testu desberdin. Berrikusi bitartean ez zaizu inor etorriko. Ondoren, gehienez lankide bat etorriko zaizu egunean. Nahi duzunean eska dezakezu beste kontsulta bat.':
  'Hitz egin bi aldiz eta egin ariketa. Nahi baduzu, hasi ariketatik. Bidea erakutsiko dizugu.';
  show(count===3?'Txanda osatuta!':'Gaurko txanda',
   '<div class="shiftHeading">'+portrait(role)+'<span><strong>'+cast[role][0]+' · '+(clinic()?'Osasun-zentroa':'Ospitalea')+'</strong><small>'+today+'</small></span><b>'+count+' / 3</b></div>'+
   '<p class="routeNote">'+(count===3?'Oso ondo! Jarraitu libre edo probatu beste pertsonaia bat. Bihar beste txanda bat izango duzu.':note)+'</p>'+
   '<div class="shiftList">'+rows.map(r=>r.body).join('')+'</div>'+
   (canCare(role)&&!clinic()?act('wcare',bedIcon+'Pazienteak artatu · '+(record.beds?.length||0)+' / 3','action wide'):'')+
   act('close',ico('Footprints',18)+'Ibiltzen jarraitu','soft wide')+
   '<p class="note">Eguneko aurrerapena gailu honetan gordetzen da, pertsonaiaren eta eraikinaren arabera.</p>','agenda')
 }
 function practice(){
  if(role===22)return;
  const t=task(daily().record.round||0),s=atZone(t);
  const goal=targetPoint({room:t.room,people:[role]});
  if(sheet.open)sheet.close();
  halt();leaveContact();leaveEscort();carry=null;farewell=null;
  markers();
  const arrive=()=>{
   updateRoom();due=now+30;
   if(lesson)resumeSheet=()=>lab.resume();
   bar(true);lab.start(t)
  };
  if(s.id===floor&&meAt(goal)<1.36)arrive();
  else navigate(s.id,goal,rooms[t.room][1],arrive,true)
 }
 const editor=editorial(teaching,recordSign,(t,done)=>{
  halt();
  if(site){resumeSheet=()=>editor.restore();done();return}
  const z=t.zone;
  if(visitor)leaveContact()
  due=now+.65;
  const goal=z.key==='atarian'?(t.index?[3.28,-1.69]:[.38,1.88]):
   (!t.index&&['auzoa','ospitalea'].includes(z.key))?[z.x-2.95*z.hand,3.24]:
   [z.x+z.hand*(t.index?4.51:-4.46),2.64];
  const read=()=>{
   updateRoom();me.yaw=t.index?1.26:-1.71;due=now+.65;lockUntil=now+1;
   if(visitor&&visitor.ready){
    if(closeBy(visitor.p,me))facePair(me,visitor.p);
    else visitor.ready=false
   }
   if(lesson)resumeSheet=()=>editor.restore();
   markers();bar(true);done()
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
  if(!visitor)return '<div class="restCount">'+ico('ClipboardCheck',19)+'<span>'+(farewell?.text||'Koadernoa · '+editor.count()+' / 42')+'</span></div>'+act('wask','Kontsulta eskatu','putOff');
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
 function invite(first=false,opening=false,nearRoom='',selected=null){
  const key=contactKey(),tech=role===22;
  if(now>(pending.get(key)?.when??Infinity)+18)pending.delete(key);
  const later=pending.get(key);
  const retry=later&&now>=later.when&&(tech?canVisit(people[later.script[0].people[0]],zone):localCaller(later.script[0],people,me,zone));
  const board=reviewing()?editor.item:null;
  const script=selected||(retry?later.script:tech?chooseVisitor(zone,people,me,memory,board,previous):
   chooseEncounter(zone,people,me,memory,lastCaller.get(role)??-1,{first,opening,nearRoom,defer:later?.script}));
  if(!script||(!retry&&later&&later.script===script)){
   if(tech||later){due=now+2.6;return true}
   return false
  }
  const p=people[script[0].people[0]];
  if(!approachPlayer(p,me,people)){due=now+2;return tech}
  if(retry)pending.delete(key);
  offer=script;farewell=null;lastRequest=now;
  if(tech){daily().day.enekoCalled=true;api.save()}
  visitor={p,ready:false,since:now,settled:now+.46,accepted:false,aim:[me.x,me.z],updated:now,retry:!!retry};
  markers();syncStrip();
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
   if(lesson||board||now<due)return;
   if(role===22){
    const {day,record}=daily();
    if(day.enekoCalled||record.helped||record.signs.length<2)return
   }
   invite();
   return
  }
  const {p}=visitor;
  // Replan after the player stops. Never trail them to a different service.
  if(p.absent||p.leaving||now-visitor.since>42&&!board){postpone(false);return}
  if(!p.steps.length&&closeBy(p,me)){
   if(now<visitor.settled)return;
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
   if(id!==escort&&id!==ahead)release(people,people[id]);
   offer=null;visitor=null
  }
 }
 function leaveAhead(){
  if(ahead!==null)release(people,people[ahead]);
  ahead=null
 }
 function leaveEscort(){
  leaveAhead();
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
 // Freeze both speakers at the time of the encounter. Crossing from
 // hospital to clinic must not change who said what in the diary.
 function rememberTalk(e){
  // Elkarrizketa bera berriz eginda ere, behin bakarrik agertzen da egunkarian.
  if(told.has(e.q))return;told.add(e.q);
  const [a,b]=e.people.map(id=>cast[id][0]);
  log.push('<details class="trace" data-fixed-team><summary>'+portrait(role)+'<span>'+roomTitle(e)+'<small>'+a+' · '+b+'</small></span>'+ico('CircleCheck',19)+'</summary><p><b>'+a+'</b> · '+localNames(e.q)+'</p><p><b>'+b+'</b> · '+localNames(e.a)+'</p></details>')
 }
 const journalCount=()=>log.length+Object.keys(memory.shift?.notes||{}).length;
 function header(){
  $('game').classList[role===22?'add':'remove']('languageRole');
  if(quest&&site){quest.header();return}
  if(site){courseHeader(api,lesson);return}
  if(lesson){guideHeader(api,lesson);return}
  player.innerHTML=square('whome','House','Ibilaldia amaitu')+act('wroles',portrait(role)+'<span><strong>'+cast[role][0]+'</strong><small>'+cast[role][1]+'</small></span>'+ico('Repeat',17),'player-id profile','aria-label="Aldatu pertsonaia · '+cast[role][0]+' · '+cast[role][1]+'"');
  utilities.innerHTML=utility('wmap','Map','Planoa')+(role>0?utility('wstudy','GraduationCap','Euskara ikasi'):'')+act('wlog',ico('NotebookPen',20)+'<b>'+journalCount()+'</b>','utility stamp','aria-label="Egunkaria · '+journalCount()+'"')+utility('book','BookOpen','Hiztegia')+square('whelp','CircleHelp','Nola jokatu');
 }
 function bar(force=false){
  if(!plan||reading||loading||care)return;
  if(site){trailView?.update(now,force);return}
  if(lesson){lessonBar();return}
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
   const {record,count}=daily();
   const ready=!api.count&&role!==22&&record.talks>=2&&!record.practice;
   who=ico(ready?'BookOpen':'Compass',24);
   caption=api.count&&role!==22?'Ukitu lurra ibiltzeko edo aukeratu gune bat.':count===3&&!api.count?'Txanda osatuta! Jarraitu libre.':role===22?
    (record.signs.length<2?'Aukeratu kartela edo posterra eta berrikusi testua.':'Lankide bati lagundu nahi? Ireki txanda.'):
    ready?task().title:'Ukitu lurra ibiltzeko edo aukeratu gune bat.';
   control=ready?act('wpractice',ico('Footprints',18)+'Joan','action speak'):act('wmap',ico('Map',18)+'Planoa','roamStop');
  }
  const count=api.count?api.count(role,clinic()):daily().count;
  const chip=act('wday',ico(count===3?'CircleCheck':'ClipboardCheck',17)+'<span>Gaurko txanda</span><b>'+count+' / 3</b>'+ico('ChevronRight',16),'shiftButton','aria-label="Gaurko txanda · '+count+' / 3"');
  const calls=canCare(role)&&!clinic()&&!trip?act('wcare',bedIcon+'<span>Deiak</span><b>'+(3-(daily().record.beds?.length||0))+'</b>','bedButton','aria-label="Oheko deiak · Pazienteak artatu"'):'';
  panel.innerHTML='<section class="ramble"><div class="shiftBar">'+chip+calls+(role===22&&!trip?editor.strip(zone):'')+'</div><div class="cue"><div class="cueFace">'+who+'</div><div class="snippet"><small>'+label+'</small><p>'+caption+'</p></div>'+control+'</div><div class="wingbar">'+act('wmap','<b>'+plan.num+'</b>','floorTag','aria-label="Planoa · '+plan.name+'"')+row+entrance+'</div></section>';
 }
 function markers(){
  pins.replaceChildren();pinList=[];
  if(lesson){bar();return}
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
  if(canCare(role))for(const b of beds){
   if(b.area.id!==floor)continue;
   const done=daily().record.beds?.includes(b.room);
   add(act('wbed:'+b.room,(done?ico('CircleCheck',17):bedIcon)+b.name,'portal bedPin'+(done?' helped':''),'aria-label="'+b.name+' · '+b.place+' · Artatu"'),()=>[b.x,3.19,b.z-.78],'patient')
  }
  for(const t of sectorTexts(z.key)){
   if(role===22||editor.done(t)){
    const pos=z.key==='atarian'?(t.index?[5.97,2.52,-2.05]:[-4.71,2.78,-1.85]):
     [z.x+z.hand*(t.index?7.46:-7.38),2.23,-1.88];
    add(editor.tile(t,role!==22),()=>pos,'notice')
   }
  }
  for(const code of (role===22?[]:[z.left,z.right])){
   for(const [x,y,t,word] of objects[code]||[]){
    add(act('collect:'+word,ico('BookOpen',15),'spotWord','aria-label="Hiztegia · '+word+'" data-seen="'+api.seen.has(word)+'"'),()=>[z.x+x*z.hand,y,t],'term')
   }
  }
  bar()
 }
 function greetAtWork(a,b,line,reply){
  if(lesson||ambient||now<nextChat||visitor||trip||sectorAt(floor,a.x)!==zone||a.id===escort||b.id===escort)return;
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
  const speaker=elapsed<3.1?a:b,text=localNames(elapsed<3.1?line:reply);
  const [x,y]=stage.point(speaker.x,2.52,speaker.z);
  const half=Math.min(110,Math.max(58,text.length*4.6+13));
  if(x<half||x>w-half||y<top+62||y>h||blocked.some(([l,t,r,d])=>x+half>l&&x-half<r&&y>t&&y-61<d)){
   bubble.hidden=true;return
  }
  bubble.hidden=false;
  if(bubble.textContent!==text)bubble.textContent=text;
  bubble.style.translate=x.toFixed(2)+'px '+y.toFixed(2)+'px'
 }
 function positionPins(){
  if(lesson)return;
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
   if(key==='patient'&&(trip||x<18||x>w-18))hide=true;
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
   el.style.translate=x.toFixed(2)+'px '+(y+(person&&!reduced()?sin(now*2.7)*2:0)).toFixed(2)+'px';
   blocked.push([x-wide,a,x+wide,b])
  }
  showChat(blocked,w,top,h)
 }
 function updateRoom(force=false){
  const next=sectorAt(floor,me.x);
  if(!force&&next===zone)return;
  if(site){
   zone=next;visited.add(next.key);
   if(force)assignRoute();return
  }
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
  if(ahead===id)ahead=null;
  stationPerson(people,id,e,me);
  arm=now+.78;refreshAt=now+35+Math.random()*10;autoTalk=false;markers()
 }
 function spawn(){
  if(offer||carry||trip||loading||reading)return;
  if(role===22){shiftMenu();return}
  const start=zone.key==='auzoa'||zone.key==='ospitalea';
  let nearRoom='';
  if(me.z<1.6&&abs(me.x-zone.x)>1.5)nearRoom=(me.x-zone.x)*zone.hand<0?zone.left:zone.right;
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
  if(!offer||reading||loading||care)return;
  const e=offer[0],other=people[e.sides[role].to];
  halt();stop(other);facePair(me,other);
  credited=false;reading=true;pinList=[];pins.replaceChildren();drift=[0,0];drive=[0,0];api.talk(e,people,role)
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
  if(site){
   if(ok){
    credit();unique.add(e.word);rememberTalk(e);
    if(!quest&&e.travel==='together'&&lesson.count===0)escort=e.sides[role].to;
    else leaveEscort()
   }
   leaveContact();carry=null;reading=false;runLesson();return
  }
  if(visitor){
   farewell={p:visitor.p,text:ok?'Eskerrik asko!':'Gero arte!',until:now+2.55}
  }
  if(ok){
   credit();
   rememberTalk(e);
   if(continuation.length){
    carry=continuation;carry.continuation=true;
    const id=e.sides[role].to,dest=atZone(carry[0]);
    if(e.travel==='together'||role===3&&[0,6].includes(id)){
     escort=id;
     if(farewell)farewell.text='Goazen!'
    }else if(e.travel==='ahead'&&dest.id===floor){
     const p=people[id],x=dest.x+dest.hand*(carry[0].room===dest.left?-4.21:4.21);
     const way=route(p,freePosition(people,p,[x,2.52]),onFloor(people));
     if(way.length){
      ahead=id;walk(p,way,()=>{p.yaw=-.29});
      if(farewell)farewell.text='Han itxarongo dut!'
     }
    }

   }
   unique.add(e.word)
  }
  leaveContact();if(!carry)leaveEscort();
  reading=false;
  if(lesson){runLesson();return}
  due=now+(role===22?11+Math.random()*7:ok?(daily().record.talks>=2?45:5.4+Math.random()*3):6.5);lockUntil=now+1;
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


 async function enter(id,door=null,complete=null,startAt=null){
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
   stage.site=siteFor(apFloor(id));
   await stage.setRoom(id)
  }catch{
   if(!running||epoch!==journey)return;
   if(floor)stage.site=siteFor(apFloor(floor));
   loading=false;$('loading').hidden=true;
   if(!floor){api.exit(role,initial);notify('Ezin izan da planoa kargatu. Saiatu berriro.');return}
   halt();markers();bar(true);
   notify('Ezin izan da solairua kargatu. Saiatu berriro.');return
  }
  if(!running||epoch!==journey)return;
  if(offer?.continuation)carry=offer;
  leaveContact();autoTalk=false;zone=null;farewell=null;
  if(floor){
   leaveAhead();
   if(escort!==null)release(people,people[escort]);
   floors.set(floor,people)
  }
  floor=id;plan=plans[floor];stage.team?.(stage.site.index);setMap(floor);focus();jump=true;
  trail=[];
  const point=startAt||landing(floor,door);
  people=floors.get(floor)||populate(floor,role,point);
  me=people[role];
  place(me,...freePosition(people,me,point));
  if(escort!==null){
   const pos=[[me.x+.98,me.z+.42],[me.x-.98,me.z+.42],[me.x,me.z+1.11]].find(v=>walkable(...v))||[me.x,me.z];
   const friend=people[escort];place(friend,...freePosition(people,friend,pos));friend.task=true;friend.home??=[friend.x,friend.z]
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
  }else if(complete){
   if(startAt||api.startAgenda){
    camera();stage.render(onFloor(people),role,sceneTime,reduced(),paint)
   }
   complete()
  }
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
  const names=['hirugarrena','bigarrena','lehena','behea'];
  if(liftOnly){show('Igogailua','<p class="routeNote">Aukeratu solairua.</p>'+names.map(id=>draw(plans[id])).join(''),'liftChoice');return}
  const target=active()?atZone(active()[0]):null,own=clinic();
  const map=ap=>'<h3 class="refHead">'+siteFor(ap).name+'</h3>'+floorMap({act,ico},{clinic:ap,site:siteFor(ap),here:zone,target:target&&apFloor(target.id)===ap?target:null,visited,go:'wgo:'});
  show('Planoa','<p class="routeNote">Ukitu gune bat hara joateko.</p>'+map(own)+
   (role!==22?act('weneko',portrait(22)+'<span><strong>Eneko · Euskara-teknikaria</strong><small>Pertsonaia aldatu edo euskara-ikastaroak kontsultatu</small></span>'+ico('ChevronRight',18),'episode techEntry'):'')+
   '<details class="plOther"><summary>'+(own?'Ospitalea':'Osasun-zentroa')+' ere bai</summary>'+map(!own)+'</details><p class="note">Jokorako asmatutako planoa. Ez da benetako eraikinen gida.</p>','atlas')
 }
 function diary(end=false){
  const readyTexts=sectorTexts(zone.key).filter(editor.done);
  const approved=readyTexts.length?'<div class="overline">'+ico('BadgeCheck',16)+'Enekok berrikusita · '+zone.label+'</div><div class="reviewList">'+readyTexts.map(t=>act('wposted:'+t.key,ico('PanelTop',17)+t.room,'planStop present')).join('')+'</div>':'';
  const handled=Object.keys(memory.shift?.notes||{}).map(k=>{
   const [n,room]=k.split('-'),b=beds.find(b=>b.room===room);
   if(!b||!canCare(+n))return '';
   const c=bedsideCase(b,+n,daily().number);
   return '<details class="trace"><summary>'+portrait(n)+'<span>'+b.name+' · '+b.place+'<small>'+cast[n][0]+' · '+c.title+'</small></span>'+ico('CircleCheck',19)+'</summary>'+c.lines.map(l=>'<p><b>'+b.name+'</b> · '+l.text+'</p><p><b>'+cast[n][0]+'</b> · '+l.response+'</p>').join('')+'</details>'
  }).join('');
  const rows=log.slice().reverse().join('');
  show(end?'Ibilaldia amaitu?':'Ibilaldiko egunkaria','<div class="win">'+ico('Footprints',29)+'<div><h3>'+journalCount()+' elkarrizketa · '+unique.size+' hitz</h3><span>'+visited.size+' gune bisitatu dituzu</span></div></div>'+
   act('close',ico('Footprints',18)+'Ibiltzen jarraitu','action wide')+
   (role===22?act('wlist',ico('ClipboardCheck',18)+'Enekoren koadernoa · '+editor.count()+' / 42','soft wide')+act('wphrases',ico('MessagesSquare',18)+'Lankideen galderak · '+(memory.phrases?.length||0),'soft wide'):approved)+
   (end?act('wend',ico('House',19)+'Hasierara itzuli','soft wide'):'')+
   (unique.size?'<div class="collection roadWords">'+[...unique].map(w=>act('wterm:'+w,w,'word')).join('')+'</div>':'')+
   (handled?'<div class="overline">'+bedIcon+'Gaur artatutako pazienteak</div>'+handled:'')+
   (rows||(!handled?'<p class="hintrow">Hitz egin pertsonaiekin. Hemen azalduko dira elkarrizketak.</p>':''))+
   '<p class="note">Ikasitako hitzak gailu honetako hiztegian gordetzen dira. Ibilaldiko solasaldiak amaieran ezabatzen dira. Gaur artatutako pazienteen zerrenda bihar ezabatuko da. Egoerak fikziozkoak dira.</p>','journal')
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
  show('Nola ibili?',item('ClipboardCheck','Gaurko txanda','Sakatu Gaurko txanda hiru zereginak ikusteko. Nahi duzunean ibil zaitezke libre.')+(canCare(role)?item('HandHeart','Oheko deiak','Ospitalean, sakatu Deiak. Joan ohe ondora eta erantzun pazienteari. Bi erantzunek elkarrizketa bat osatzen dute.'):'')+(role===22?item('ClipboardCheck','Euskara-teknikaria','Ukitu kartela edo posterra. Hautatu argitaratzeko testua eta azaldu zergatia. Zenbakiak sakatuta, Enekoren koadernoa irekiko duzu. Beste pertsonaiek ere irakur ditzakete onartutako testuak. Bi testu berrikusi ondoren, gehienez kontsulta bat jasoko duzu egunean. Zeuk ere eska dezakezu kontsulta bat. Sakatu Hitz egin edo Geroago. Elkarrizketaren ondoren, kartelera itzuliko zara, utzitako urratsera. Kontsultatu erantzunak koadernoko Lankideen galderak atalean.'):'')+item('Footprints','Oinez','Ukitu lurra edo erabili geziak eta W, A, S, D teklak. Arrastatu mapa ingurua ikusteko. Mugikorrean, erabili beheko agintea ere.')+
   item('Map','Aurkitu bidea','Beheko botoiek solairu bereko guneetara eramango zaituzte. Planoan beste solairu edo eraikin bat ere hauta dezakezu.')+
   item('MessageCircle','Solasean',role===22?'Zure lankideek esaldiak, errotuluak, txostenak eta mezuak euskaraz prestatzeko laguntza eskatuko dizute. Hautatu eredua eta irakurri azalpena.':'Gelditzean, pazienteak eta lankideak hurbilduko zaizkizu. Hitz egin edo aukeratu Geroago. Beste gela batean jarraitu behar baduzu, sakatu Joan.')+
   item('Repeat','Zure pertsonaia','Ukitu goiko erretratua beste lanbide bat probatzeko. Elkarrizketan, Aldatu rola botoiak beste aldea lantzeko aukera ematen dizu.')+
   (role===22?'':item('ClipboardCheck','Enekok berrikusita','Enekok onartutako testuak geletan eta egunkarian irakur ditzakezu. Ukitu kartel bat Enekoren azalpena ikusteko.'))+
   item('Keyboard','Lasterbideak','M · planoa. R · pertsonaia. E edo Sartu · hitz egin edo ate batetik pasatu. Esc · geratu edo irten.')+
   act('wmotion',ico('Eye',18)+(reduced()?'Mugimendu gutxi':'Mugimendua murriztu'),'soft wide')+
   '<p class="note">Euskara praktikatzeko simulazioa. Eszenak, eraikinak eta pertsonaiak asmatuak dira.</p>','walkGuide')
 }
 function setJob(n){
  sheet.close();if(n===role)return;
  halt();leaveContact();leaveEscort();carry=null;
  const prev=me;farewell=null;
  me=takeControl(people,n,prev);role=n;
  release(people,prev);api.changed(role);
  if(site){resumeSheet=null;lesson=nextLesson()}
  focus();header();updateRoom(true);bar(true);due=now+1.12;lockUntil=now+1.24
 }
 function command(op,key){
  if(loading||!running)return;
  if(care&&!['wrespond','wterm','wbedend','wlog'].includes(op))finishCare();
  if((role===22||op==='wstudy'||op==='wposted')&&editor.command(op,key))return;
  const close=()=>{if(sheet.open)sheet.close()};
  switch(op){
   case 'wtarget':interact();break;
   case 'wedge':if(site&&trailView?.edge&&!reading&&!sheet.open)doorAction(trailView.edge);break;
   case 'wtrail':if(site){memory.hideTrail=!memory.hideTrail;api.save();close();bar(true)}break;
   case 'wroute':if(quest&&site)quest.map(lesson,zone);else if(site)courseMap(api,lesson,plan,zone);break;
   case 'wphase':if(site&&lesson.kind==='end'){advance(memory,site,role);api.save();runLesson()}break;
   case 'wgcontinue':resumeSheet=null;runLesson();break;
   case 'wguide':runLesson();break;
   case 'wgfree':close();free();break;
   case 'wcare':if(canCare(role))callList(api,wardState(),role,clinic());break;
   case 'wbed':visitBed(key);break;
   case 'wrespond':respond(+key);break;
   case 'wbedend':finishCare();break;
   case 'wday':shiftMenu();break;
   case 'wstep':close();meetNow();break;
   case 'wask':askWorker();break;
   case 'wmore':case 'wpractice':practice();break;
   case 'wanswer':lab.answer(+key);break;
   case 'wnext':lab.next();break;
   case 'wroles':profiles();break;
   case 'wphrases':phrases(key||'all');break;
   case 'weneko':technician();break;
   case 'wprofile':if(!quest||!site)setJob(+key);break;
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
  if(lesson){if(visitor)visitors();return}
  if(role===22||visitor){visitors();return}
  if(farewell&&now>=farewell.until){farewell=null;markers()}
  // Walking through a different consulting-room door can supersede an
  // unattended call from the other side of the hallway.
  if(!trip&&!autoTalk&&me.z<.86&&abs(me.x-zone.x)>1.82&&
    !['ospitalea','auzoa','atarian'].includes(zone.key)){
   const here=(me.x-zone.x)*zone.hand<0?zone.left:zone.right;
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
  const speed=(quest?5:4.05)*min(1,d);
  const nx=me.x+dx*dt*speed,nz=me.z+dz*dt*speed;
  if(walkable(nx,me.z))me.x=nx;
  if(walkable(me.x,nz))me.z=nz;
  me.yaw=Math.atan2(dx,dz);me.walk=(max(0,me.walk)+dt*speed*.61)%1;stopped=now;
  if(!site&&now>lockUntil){
   const door=plan.edges.find(d=>meAt(d.pos)<.76);
   if(door)doorAction(door)
  }
 }
 function keyboard(e){
  if(loading||reading||sheet.open)return;
  const k=e.key.length===1?e.key.toLowerCase():e.key;
  if(site){
   if(Object.hasOwn(keys,k)){e.preventDefault();held.add(k);return}
   if(e.repeat)return;
   if(k==='Escape'){if(me.steps.length)halt();else api.options?.()}
   if(k==='r'&&!quest)profiles();
   if(k==='m'){if(quest)quest.map(lesson,zone);else courseMap(api,lesson,plan,zone)}
   if(k==='e'||(k==='Enter'||k===' ')&&document.activeElement?.tagName!=='BUTTON'){
    e.preventDefault();if(!trailView?.near&&trailView?.edge)doorAction(trailView.edge);else interact()
   }
   return
  }
  if(lesson){
   if(e.repeat)return;
   if(k==='Escape')api.options?.();
   if(k==='Enter'&&document.activeElement?.tagName!=='BUTTON'&&!trip&&!visitor){
    e.preventDefault();if(lesson.kind==='end')free();else runLesson()
   }
   return
  }
  if(care){
   if(e.repeat)return;
   if(k==='Escape'||(k==='Enter'&&care.index===2)){e.preventDefault();finishCare()}
   else if(/^[123]$/.test(k))respond(+k-1);
   return
  }
  if(Object.hasOwn(keys,k)){e.preventDefault();held.add(k);return}
  if(e.repeat)return;
  if(k==='Escape'){if(trip||autoTalk||me.steps.length){halt();bar()}else diary(true)}
  if(k==='m')atlas();
  if(k==='r')profiles();
  if(k==='e'||(k==='Enter'||k===' ')&&document.activeElement?.tagName!=='BUTTON'){
   e.preventDefault();
   const door=plan.edges.find(d=>meAt(d.pos)<1.34);
   if(door)doorAction(door);else meetNow()
  }
 }
 function click(x,y){
  if(loading||reading||sheet.open||lesson&&!site)return;
  if(care)return;
  if(shuttle){shuttle=now||.001;return}
  if(site){
   const star=trailView.starAt(x,y);
   let pos=star||stage.floor(x,y);
   if(!star&&trailView.hit(x,y)){
    if(trailView.near){interact();return}
    pos=trailView.target.pos
   }else if(!star&&trailView.edge&&hypot(pos[0]-trailView.edge.pos[0],pos[1]-trailView.edge.pos[1])<1.38){
    doorAction(trailView.edge);return
   }
   if(abs(pos[0])>plan.radius+1.06||pos[1]<-5.31||pos[1]>6.36){notify('Ukitu barruko lurra ibiltzeko.');return}
   halt();const points=route(me,pos,onFloor(people));
   if(points.length)walk(me,points,()=>{stopped=now});
   return
  }
  if(canCare(role))for(const b of beds){
   if(floor!==b.area.id)continue;
   const [u,v]=stage.point(b.x,1.36,b.z-.48);
   if(hypot((u-x)/stage.scale,(v-y)/stage.scale)<.86){visitBed(b.room);return}
  }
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


 // One framing for the whole walk. The unfollowed part of the old camera
 // target changed with yaw, the selected room, other actors and the height
 // of their message. Even stationary players would see the room drift.
 function camera(){
  const w=stage.w,h=stage.h,short=h<530&&w>h,tall=w<650&&h>w;
  const [u,v]=project(me.x,.98,me.z);
  const xWide=tall?10.3:short?24:Math.min(26.5,20.5+Math.max(0,w-1000)/230);
  const top=short?46:68;
  const base=h-(short?109:tall?176:158)-(role===22?(short?18:48):0);
  let scale=min(w/xWide,(base-top)/10.5,90);
  if(tall)scale=max(scale,min(w/8.85,(base-top)/9));
  scale=max(w/plan.width,h/plan.height,scale*zoom);
  // Screen-space offset is independent of motion, turn, prompts and NPCs.
  const centerY=(base+top)/2+min(.92*scale,h*.072);
  stage.camera(u+drift[0],v+(h/2-centerY)/scale+drift[1],scale,1);
  jump=false
 }
 function paint(c){
  const s=stage.scale;
  if(floor==='behea'||floor==='bigarrena'){
   for(const bed of beds)if(floor===bed.area.id)stage.drawBed?.(bed,bed.index===0&&!!memory.shift?.covered,sceneTime,reduced())
  }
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
  if(site&&!reading&&!sheet.open&&!shuttle)trailView?.paint(c,now);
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
   el.style.translate=clamp(x,60,w-60).toFixed(2)+'px '+max(46,y).toFixed(2)+'px'
  }
 }
 function draw(dt,tick){
  if(loading||reading||!plan||(sheet.open&&!reviewing()))return;
  now+=dt;sceneTime=tick;
  if(now>checkDayAt){checkDayAt=now+12;refreshDay()}
  const quiet=reduced();
  if(care){bedsideView(dt,tick,quiet);return}
  if(reviewing()){if(!site)reviewScene(dt,tick,quiet);return}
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
  easeWalk(me,dt,quest?5.1:trip?4.7:4.15);
  if(loading||reading||sheet.open)return;
  if(care){bedsideView(dt,tick,quiet);return}
  if(traveling)stopped=now;
  updateRoom();
  follow();
  activity(people,dt,me,escort,quiet,greetAtWork);
  updateTimer();
  if(reading)return;
  if(site)trailView?.update(now);
  camera();stage.render(onFloor(people),role,tick,quiet,paint);positionPins()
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
   const pace=clamp((distance/amount-.14)/.86,0,1);
   drive=pace?[x/distance*pace,y/distance*pace]:[0,0];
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
  pins.hidden=false;$('game').classList.remove('outdoors','inChat','languageRole','bedside','guided','expedition');
  $('loading').hidden=true
 };
 return {
  start(){
   $('game').classList.add('outdoors');
   if(site){
    $('game').classList.add('guided','expedition');enter(initial)
   }else if(lesson){
    $('game').classList.add('guided');api.save();
    const lobby=sectors[clinic()?'auzoa':'ospitalea'];
    const desk=role===4&&lesson.part===0?[lobby.x-5.58*lobby.hand,-2.62]:null;
    enter(initial,null,runLesson,desk)
   }else if(api.startBed&&canCare(role)){
    const b=beds[0];
    enter(b.area.id,null,()=>visitBed(b.room),[b.x-2.33,.46])
   }else if(api.startPractice&&role!==22){
    const t=task(daily().record.round||0);
    enter(atZone(t).id,null,()=>{due=now+30;lab.start(t)},targetPoint({room:t.room,people:[role]}))
   }else enter(initial,null,api.startAgenda?shiftMenu:null)
  },
  draw,paint,command,keyboard,click,resume,end,visitorStrip,credit,free,
  get guided(){return lesson},
  get objective(){return trailView},
  guideHeader(){if(quest&&site)quest.header();else if(site)courseHeader(api,lesson);else if(lesson)guideHeader(api,lesson)},
  get reviewing(){return reviewing()},
  get waiting(){return !!visitor?.ready},
  get drift(){return drift},
  get job(){return role},
  get floor(){return floor},
  get zone(){return zone},
  get current(){return offer?.[0]},
  get location(){return offer?roomTitle(offer[0]):''},
  get ready(){return !loading&&!!plan},
  release(){held.clear();resetStick()},
  // Hatza sakatuta: harantz ibili. Hutsik deituta, gelditu.
  lead(x,y){
   if(x===undefined||loading||reading||sheet.open||shuttle){drive=[0,0];return}
   const [u,v]=stage.point(me.x,0,me.z),dx=(x-u)/stage.scale,dy=(y-v)/stage.scale/.53,d=hypot(dx,dy);
   drive=d<.45?[0,0]:[dx/d*min(1,d),dy/d*min(1,d)]
  },
  pan(x,y){if(!loading&&!care&&!lesson){drift=[clamp(x,-12,12),clamp(y,-3.93,3.93)]}},
  manualMode(){return !loading&&!reading&&(held.size||drive[0]||drive[1]||me?.steps.length||visitor?.p.steps.length||shuttle>now)}
 }
}
