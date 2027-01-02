import {readProgress} from './aurrerapena.mjs';
import {aliases,matchesWord,rivals,assessOrder,compareText} from './ebaluazioa.mjs';
import {campuses,campusFor,colors,visitSite} from './zentroak.mjs';
import {courseStep} from './bidea.mjs';
import {menuButton,guidedResult,lobbyFrame} from './gidatu.mjs';
import {jobsList} from './routine.mjs';
import {styles} from './esaldiak.mjs';
import {apFloor} from './wings.mjs';
import {stroll} from './stroll.mjs';
import {areas,collections as baseCollections,practice,firstActor,objects} from './areas.mjs';
import {cast,original,teamIndex,localNames} from './actors.mjs';
import {buildPose,rw,rh,dress} from './voxels.mjs?v=20';
import {Stage,project,clamp} from './stage.mjs';
import {rooms,draw,catalogue} from './visits.mjs';
import {hospitalHtml,units as hospitalUnits} from './ospitalean.mjs';
import {adventures} from './abenturak.mjs';
import {arrivals,readSerial,episode as linkedEpisode,schedule,newRound,saveEpisode,finishEpisode,findSeries} from './jarraipena.mjs';
import {seriesHtml,afterStory,storyLink} from './segidak.mjs';
import {shelfHtml,endingHtml,fromBookmark,bookmark,collect,endings,totalEndings} from './ibilbideak.mjs';
import {units,hospitals,centre,sources,rules,compatible} from './centres.mjs';
import {onFloor,layout,activity,meet} from './life.mjs';
import {setMap,newCast,walkable,approach,route,walk,move,easeWalk,face} from './map.mjs';
import {routes,places,jobs,errands} from './stories.mjs';
import {dictionary} from './words.mjs';
import {extraWords,trays,films,dateKey} from './txanda.mjs';
import {sceneById} from './laburra.mjs';
import {readState,combo,dayNumber,todayPlan,extraPlan,currentPlan,isDone,finishTask,open as openTask,addMiss,keyOf,aids,turnFor,check,stopsOf} from './eguna.mjs';
import {startHtml,centresHtml,cardHtml,themes,endHtml,diaryHtml,turnHtml} from './hasiera.mjs';
import {localizer} from './izenak.mjs';
import {itzulpenak} from './itzulpenak.mjs';
import {floorMap} from './planoa.mjs';
import {spotlight} from './agertokia.mjs';
import {sectors} from './wings.mjs';
import {topics as newTopics,verbRound,answerVerb,advanceVerb,verbHtml} from './aberastu.mjs';
const collections={...baseCollections};
for(const [n,[title,list]] of Object.entries(Object.entries(newTopics)))collections['unit'+n]=[title,list];
for(const [id,extra] of Object.entries({
 xray:films.flatMap(f=>f[3].map(row=>row[0])),
 surgery:trays.surgery.map(row=>row[0]),
 blood:trays.blood.map(row=>row[0])
})){
 const [name,old]=baseCollections[id];
 collections[id]=[name,[...new Set([...old,...extra])]]
}
collections.bedside=['Oheko deiak',['manta','burko','ohe','txirrin','baimen','alergia','ohatila','gurpil-aulki','lekualdatze','erradiografia','ebakuntza']];
collections.maintenance=['Mantentzea',['ate','entxufe','iturri','bonbilla','txirrin','igogailu']];
const words={...dictionary,...extraWords};
import {icon as ico} from './icons.mjs';
const $=sel=>document.getElementById(sel);
const world=$('world'),stage=new Stage(world),pins=$('pins'),panel=$('panel'),dock=$('dock'),screen=$('screen'),sheet=$('sheet'),player=$('player'),utilities=$('utilities');
const {min,max,abs,cos,sin,hypot,PI}=Math;
const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
const reduced=()=>quiet||still;
let still=false,ready=false,actors=newCast(),role=0,mode='menu',episode=0,index=0,walking=false,cameraJump=true,time=0,following=null,payload='',liftState='',held=new Set(),attempts=0,assists=0,usedHelp=false,score=0;
let prefs={done:{},seen:[],last:2,episodes:{}},pinInfo=[],selection=[],answerOrder=[],tried=[],showTip=false,invalid=false,lookup='',zFactor=1,pan={x:0,y:0};
const guest=new URLSearchParams(location.search).get('gonbidatua')==='1';
const KEY=guest?'osabizi.guest.1':'osabizi.1';
const storage=()=>guest?sessionStorage:localStorage;
try{const read=readProgress(storage().getItem(KEY));if(read?.done&&Array.isArray(read.seen))prefs={...prefs,...read}}catch{}
for(const k of ['walkBag','bag','episodes','done','adventures'])if(!prefs[k]||typeof prefs[k]!=='object'||Array.isArray(prefs[k]))prefs[k]={};
prefs.serial=readSerial(prefs.serial,prefs.adventures);
prefs.egun=readState(prefs.egun,prefs.short);
const seen=new Set(prefs.seen.filter(w=>Object.hasOwn(words,w)));
const visit=()=>live||routes[role][episode],story=()=>visit().story,step=()=>live?node().sides[role]:story()[index],me=()=>actors[role],currentTarget=()=>target(step().to);
const target=k=>typeof k==='number'?actors[k]:places[k];
// A portrait is taken from the very same voxel body as the walking actor.
// Keep Eneko's original studio portrait in every centre.
const faces=new Map();
function portraitUrl(id,card=false){
 if(!teamIndex||id===22)return 'art/p'+id+'.webp'+(id===22?'?v=20':'');
 const key=teamIndex+':'+id+':'+Number(card);
 if(faces.has(key))return faces.get(key);
 const pose=buildPose(id,-4,-1,0,false,false,0);
 const frame=document.createElement('canvas'),size=card?185:154;
 frame.width=frame.height=size;
 frame.getContext('2d').putImageData(new ImageData(pose.pixels,rw,rh),-Math.round((rw-size)/2),8-pose.top);
 const url=frame.toDataURL('image/webp',.94);
 if(faces.size>=48)faces.delete(faces.keys().next().value);
 faces.set(key,url);return url
}

// Dialogue text is shared by the walking, bedside, quiz and visit modes.
// Process new text nodes only. Never change command identifiers, URLs,
// answer indices, saved progress or the word being used as a dictionary key.
const adapt=localizer(s=>{
 if(!stage.site?.clinic||!s.includes('Pasabidearen bukaeran duzu familia-medikuntzako kontsulta.'))return s;
 const order=stage.site.order;
 return s.replace('Pasabidearen bukaeran duzu familia-medikuntzako kontsulta.',
  'Harreratik '+(order.indexOf('3')<order.indexOf('1')?'ezkerrera':'eskuinera')+' jo. Bilatu «Familia-medikuntza» kartela.')
});
new MutationObserver(changes=>{
 if(!teamIndex)return;
 for(const change of changes){
  const target=change.target.nodeType===3?change.target.parentElement:change.target;
  if(target?.closest('[data-fixed-team]'))continue;
  if(change.type==='childList'){
   for(const node of change.addedNodes)adapt(node)
  }else adapt(change.target)
 }
}).observe($('game'),{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['aria-label','title']});
const portrait=(id,cl='avatar')=>'<img class="'+cl+'" alt="" src="'+portraitUrl(id)+'" style="--tone:#'+cast[id][6]+'">';
const act=(cmd,body,cl='action',att='')=>'<button class="'+cl+'" data-cmd="'+cmd+'" '+att+'>'+body+'</button>';
const square=(cmd,icon,name,extr='')=>act(cmd,ico(icon,24),'round '+extr,'aria-label="'+name+'" title="'+name+'"');
const utility=(cmd,icon,name)=>act(cmd,ico(icon)+'<span>'+name+'</span>','utility','aria-label="'+name+'" title="'+name+'"');
const topic=()=>role+':'+episode;
const total=()=>Object.keys(words).length;
let saveAlert=false;
const save=()=>{try{storage().setItem(KEY,JSON.stringify({...prefs,seen:[...seen]}));saveAlert=false}catch{
 if(!saveAlert){saveAlert=true;notify('Ezin izan da aurrerapena gorde. Ez itxi fitxa.')}
}};
const learn=w=>{if(Object.hasOwn(words,w)){seen.add(w);save()}};
const shuffle=a=>{let b=a.slice();for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
const playing=()=>mode==='map'||mode==='free';
const menu=()=>mode==='menu';
const talk=()=>mode==='talk'||mode==='success'||mode==='paper';
const photo=(i)=>'<div class="info-line">'+portrait(i)+'<div><h3>'+cast[i][0]+'</h3><p>'+cast[i][1]+'</p></div></div>';
const games=routes.flat(1).length;
const allWords=Object.keys(words).sort((a,b)=>a.localeCompare(b,'eu'));
import {samples as baseSamples,hideWord} from './examples.mjs';
const samples={...baseSamples,...Object.fromEntries(Object.entries(extraWords).map(([key,v])=>[key,v.sample]))};
let timer;
function notify(s){clearTimeout(timer);$('tip').textContent=s;$('tip').hidden=false;timer=setTimeout(()=>$('tip').hidden=true,2400)}
let tour=null,live=null,sideCache={},paper=null,renderEpoch=0,baseRole=0,chosenSite='tx',pausedWorld=false,selectedKind='all';
let local=false,arrivalAt=0;
const activeSite=(ap=local)=>campusFor(ap,prefs[ap?'campusAP':'campusH']);
const ambulance=new Image();
function arrival(){
 return arrivalAt&&!reduced()?clamp((performance.now()-arrivalAt)/2420,0,1):1
}
const node=()=>live?.story[index];
const roomInfo=()=>rooms[node().room];
function occupation(id){
 if(live&&id===7&&['arrival','relay','follow','support','visit','care','return','call'].includes(live.id))return 'Alaba';
 if(live&&id===7&&(node().family||live.id==='izena'))return 'Ama';
 if(live&&id===4){
  if(['forms','localForms'].includes(node().room))return 'Hitzorduak'
 }
 return cast[id][1]
}
function link(label,url){return '<a class="source" target="_blank" rel="noopener noreferrer" href="'+url+'">'+label+ico('BookOpen',16)+'</a>'}
const green=(icon,txt)=>'<div class="overline">'+ico(icon,16)+txt+'</div>';
function infoBox(c){
 return '<div class="venue">'+green('MapPin',c.name)+'<span>'+c.address+' · Vitoria-Gasteiz</span>'+(c.peaz?'<span>PEAZ · '+c.peaz+'</span>':'')+'</div>'
}
function journal(ending=false){
 const v=live,c=v.centre;
 const played=v.log.map(({entry:e,player,docs,choice},j)=>'<details class="trace"><summary>'+portrait(player)+'<span>'+rooms[e.room][1]+'<small>'+cast[e.people[0]][0]+' · '+cast[e.people[1]][0]+'</small></span>'+ico('CircleCheck',20)+'</summary><p><b>'+cast[e.people[0]][0]+'</b> · '+e.q+'</p><p><b>'+cast[e.people[1]][0]+'</b> · '+e.a+'</p>'+(choice?'<p>'+choice+'</p>':'')+(docs.length?'<ol>'+docs.map(d=>'<li>'+d+'</li>').join('')+'</ol>':'')+'</details>').join('');
 const links=new Map([[c.url,c.name],...[...v.refs].map(k=>sources[k]).map(([a,b])=>[b,a])]);
 const intro=ending?'<div class="win">'+ico('Trophy',34)+'<div><h3>'+v.name+'</h3><span>'+v.log.length+' elkarrizketa · '+new Set(v.log.map(r=>r.entry.room)).size+' gune · '+v.changes+' rol-aldaketa</span></div></div>'+
  (v.hospital?act('hospital:'+c.key,ico('Hospital',19)+'Ospitaleko egoerak','action wide')+act('case:'+v.id,ico('Repeat',19)+'Berriro jokatu','soft wide'):v.adventure?afterStory(kit,prefs.serial,v,today())+(v.serial?'':endingHtml(kit,v,prefs.adventures)):act('fresh',ico('Shuffle',20)+'Beste bisita bat','action wide')+act('areas',ico('Stethoscope',19)+'Espezialitateak','soft wide')+act('catalog',ico('MapPin',19)+'Zentroa eta bisita aukeratu','soft wide')):'';
 const details=green('ListChecks','Bisitaren egunkaria · '+v.log.length+' / '+(v.pages||v.story.length))+played+
 (!ending?'<p class="now">'+ico('MapPin',16)+' Orain · '+roomInfo()[1]+'</p>':'');
 const how=[...v.guide].map(k=>'<p class="guideText">'+rules[k]+'</p>').join('');
 const learned=[...new Set(v.log.map(r=>r.entry.word))];
 const recap=learned.length?'<h3 class="refHead">Bisitan landutako hitzak</h3><div class="collection">'+learned.map(w=>act('fromLog:'+w,w,'word')).join('')+'</div>':'';
 const sourceNote='2026ko abenduaren 30ean kontsultatuta. Hizkuntza lantzeko simulazioa. Eszenak, pertsonaiak, planoak eta elkarrizketak asmatuak dira. Ez da osasun-aholkularitza. Ez da daturik edo eskaerarik bidaltzen. Egiaztatu uneko argibideak zure zentroan.';
 const html=intro+infoBox(c)+details+recap+(how?'<h3 class="refHead">Izapideak eta zerbitzuak</h3>'+how:'')+
 '<h3 class="refHead">Iturri ofizialak</h3>'+[...links].map(([url,name])=>link(name,url)).join('')+
 '<p class="note">'+(v.hospital?sourceNote.replace('2026ko abenduaren 30ean','2027ko urtarrilaren 2an'):sourceNote)+'</p>'+
 (ending?act('roles',ico('House',18)+'Hasierara','soft wide'):act('close',ico('Play',17)+'Jokatzen jarraitu','action wide'));
 show(ending?(v.adventure?'Abentura osatuta!':'Bisita osatuta!'):v.name,html,ending?'completed':'journal')
}
function openAreas(ap=local){
 const filter=(choice,label)=>act('areas:'+(choice?'ap':'h'),label,'tab','aria-pressed="'+(choice===ap)+'"');
 const tabs='<div class="tabs districts">'+filter(false,'Ospitalea')+filter(true,'Osasun-zentroa')+'</div>';
 const cards=Object.entries(areas).filter(([id])=>practice.some(v=>v.area===id&&v.kinds.includes('ap')===ap)).sort(([a],[b])=>Number(!['blood','bay','family'].includes(a))-Number(!['blood','bay','family'].includes(b))).map(([id,[,name]])=>{
  const list=practice.filter(v=>v.area===id),done=list.filter(v=>prefs.done['v:'+v.id]).length;
  return act('area:'+id,'<img alt="" src="art/mini-'+id+'.webp"><strong>'+name+'</strong><span>'+ico(done===list.length?'CircleCheck':'MessagesSquare',15)+list.length+' bisita · '+collections[id][1].length+' hitz</span>','areaCard')
 }).join('');
 show('Espezialitateak',tabs+'<div class="areaGrid">'+cards+'</div>'+act(ap?'catalog:ap':'catalog:h',ico('MapPin',18)+'Zentroa eta bisita aukeratu','soft wide'),'areas')
}
// Build cards for the selected visit without changing the open game's team.
function visitCards(site,draw){
 const previous=teamIndex;
 try{
  dress(visitSite(site).index);
  return '<div class="visitCards" data-fixed-team>'+draw()+'</div>'
 }finally{dress(previous)}
}
function areaVisits(id){
 const list=practice.filter(v=>v.area===id);
 const kind=list[0].kinds[0];
 chosenSite=kind==='ap'?(centre(chosenSite).kind==='ap'?chosenSite:centre(prefs.lastAP).key):kind;
 if(!compatible(list[0],centre(chosenSite)))chosenSite=units[8].key;
 const persona=v=>firstActor(v,v.start.includes(baseRole)?baseRole:v.start[0]);
 const entries=visitCards(chosenSite,()=>list.map(v=>{
  const p=persona(v);
  return act('case:'+v.id,portrait(p)+'<span><strong>'+localNames(v.name)+'</strong><small>'+cast[p][0]+' · '+localNames(v.description)+'</small></span>'+ico(prefs.done['v:'+v.id]?'CircleCheck':'Play',18),'episode clinical')
 }).join(''));
 show(areas[id][1],act('areas:'+(kind==='ap'?'ap':'h'),ico('ChevronLeft',18)+'Espezialitateak','backAreas')+'<div class="areaHero"><img alt="" src="art/mini-'+id+'.webp"><div>'+green('MapPin',centre(chosenSite).name)+'<p class="hintrow">Aukeratu bisita. Jolasten ari zarela, rola alda dezakezu.</p></div></div>'+entries+
 act('areaBook:'+id,ico('BookOpen',21)+'Arloko hiztegia · '+collections[id][1].length+' hitz','action wide')+
 (kind==='ap'?act('changeUnit:'+id,ico('MapPin',17)+'Osasun-zentroa aldatu','soft wide'):'')+
 '<p class="note">Euskara lantzeko simulazioa. Gelak eta ibilbideak asmatuak dira.</p>','specialty')
}
function changeUnit(id){
 show('Osasun-zentroa',(['kids','vaccine'].includes(id)?'<p class="hintrow">Haurren bisitetarako, fitxan pediatriako taldea duten zentroak ageri dira.</p>':'')+units.filter(c=>compatible(practice.find(v=>v.area===id),c)).map(c=>act('unit:'+c.key,ico(c.key===chosenSite?'CircleCheck':'MapPin',19)+c.name,'episode clinical')).join('')+act('area:'+id,'Itzuli','soft wide'),'change');
 sheet.querySelectorAll('[data-cmd^="unit:"]').forEach(el=>el.dataset.area=id)
}
function fastForward(){
 if(!live||mode!=='map'||!walking)return;
 for(const id of node().people)move(actors[id],1,100)
}
function speedButton(){
 const b=panel.querySelector('[data-cmd=go]');b.dataset.cmd='skip';b.innerHTML=ico('Footprints',19)+'Bizkortu';
}


function hospitalMenu(key=chosenSite){
 chosenSite=['sa','tx'].includes(key)?key:activeSite(false).key;
 show('Ospitaleko egoerak',hospitalHtml(kit,chosenSite,prefs.done),'ospitalekoak')
}
const unitKey=word=>Object.keys(collections).find(k=>k.startsWith('unit')&&collections[k][1].includes(word))||'';
function browse(site=chosenSite,kind=selectedKind){
 chosenSite=site;selectedKind=kind;
 const c=centre(site);
 const rows=catalogue.filter(v=>compatible(v,c));

 const admin=new Set(['eus','helbidea','telefonoz','zita','berri','galdu','lapur','orria','peaz','kanpo','dei']);
 const sorted=rows.sort((a,b)=>Number(b.start.includes(baseRole))-Number(a.start.includes(baseRole)));
 const tab=(v,title)=>act('filter:'+v,title,'tab','aria-pressed="'+(v===kind)+'"');
 const filtered=sorted.filter(v=>kind==='all'||(kind==='admin'?admin.has(v.id):!admin.has(v.id)));
 const items=visitCards(site,()=>filtered.map(v=>{
   const player=firstActor(v,v.start.includes(baseRole)?baseRole:v.start[0]);
   return act('case:'+v.id,portrait(player)+'<span><strong>'+localNames(v.name)+'</strong><small>'+cast[player][0]+' · '+localNames(v.description)+'</small></span>'+ico(prefs.done['v:'+v.id]?'CircleCheck':'Play',18),'episode clinical')
 }).join(''));
 const list=(items,label)=>'<optgroup label="'+label+'">'+items.map(a=>'<option value="'+a.key+'" '+(a.key===site?'selected':'')+'>'+a.name+'</option>').join('')+'</optgroup>';
 show('Zentroa eta bisita','<label class="chooseLabel" for="site">Jokalekua · Vitoria-Gasteiz</label><select id="site">'+list(hospitals,'Arabako Unibertsitate Ospitalea')+list(units,'Lehen mailako arreta')+'</select>'+
 '<p class="address">'+ico('MapPin',16)+c.address+'</p>'+
 '<div class="tabs">'+tab('all','Denak')+tab('admin','Pazientearen arreta')+tab('people','Egunerokoa')+'</div>'+
 (['tx','sa'].includes(site)?act('hospital:'+site,ico('Hospital',21)+'Ospitaleko egoerak','soft srLink'):'')+
 act('eneko:'+(c.kind==='ap'?'ap':'h'),portrait(22)+'<span><strong>Eneko · Euskara-teknikaria</strong><small>Libre ibili eta kartelak berrikusi</small></span>'+ico('Play',19),'episode techEntry')+
 '<p class="hintrow">Hasierako pertsonaia ageri da. Bisitan zehar alda dezakezu.</p>'+items+
 '<p class="note">Simulazioa · Ez da izapiderik egiten. '+(c.kind==='ap'?'Arabako ESIko osasun-zentroetarako urrats orokorrak.':'Jokorako asmatu ditugu guneak.')+'</p>'+
 act('fresh',ico('Shuffle',18)+'Ausazko bisita','action wide')+act('practice',ico('Gamepad2',19)+'Beste ariketak','soft wide'),'catalogue');
 $('site').onchange=e=>browse(e.target.value,selectedKind)
}
function adventureShelf(key=chosenSite){
 const current=campuses.find(s=>s.key===key||s.code===key)||activeSite();
 chosenSite=current.key;
 show('Abenturak',shelfHtml(kit,campuses,current,prefs.adventures),'abenturak');
 $('advSite').onchange=e=>adventureShelf(e.target.value)
}
function serialReports(day){
 return campuses.map(s=>arrivals(prefs.serial,s,day))
}
function serialShelf(key){
 const day=today(),reports=serialReports(day);
 const selected=key||reports.find(r=>r.site.key===prefs.serial.last&&r.ready.length)?.site.key||
   reports.find(r=>r.ready.length)?.site.key||prefs.serial.last||chosenSite;
 const current=campuses.find(s=>s.key===selected)||activeSite();
 chosenSite=current.key;
 show('Istorio lotuak',seriesHtml(kit,campuses,current,prefs,day,reports,guest),'serial');
 $('advSite').onchange=e=>serialShelf(e.target.value)
}
function checkpoint(){
 if(live?.serial){saveEpisode(prefs.serial,live,index,role);save();return}
 if(live?.adventure){bookmark(prefs.adventures,live,index,role);save()}
}
function startLive(id,follow=false){
 const followUp=follow?linkedEpisode(prefs.serial,centre(chosenSite),id,today()):null;
 if(follow&&!followUp){serialShelf(chosenSite);return}
 sheet.close();
 const spec=adventures.find(a=>a.id===id);
 let v=follow||spec?null:draw(baseRole===22?0:baseRole,prefs.bag||{},id,id?chosenSite:null,local?'ap':'hospital');
 const mission=spec||adventures.find(a=>a.id===v?.id);
 const restored=followUp||(mission?fromBookmark(prefs.adventures,mission,v?.centre||centre(chosenSite),baseRole):null);
 if(restored)v=restored.v;
 showView('');pins.hidden=false;pinInfo=[];pins.replaceChildren();panel.innerHTML='';
 local=v.centre.kind==='ap';
 resetBoard();stage.site=visitSite(v.centre.key);stage.showcase=true;stage.team(stage.site.index);
 if(stage.site.code!=='out')selectSite(stage.site);
 live=v;role=baseRole=jobsList.includes(v.start)?v.start:0;index=restored?.at??0;dock.hidden=true;chosenSite=v.centre.key;
 if(!v.serial){prefs.bag??={};prefs.bag[role]=[...(prefs.bag[role]||[]).filter(k=>k!==v.id),v.id]}
 prefs.last=role;
 prefs.lastAP=v.centre.kind==='ap'?v.centre.key:prefs.lastAP;save();role=restored?.role??v.first;
 goRoom(true)
}
const visitHand=()=>stage.showcase&&['ospitalea','auzoa'].includes(stage.room)?stage.site.hand:1;
async function goRoom(first=false){
 const token=++renderEpoch;
 held.clear();walking=false;arrivalAt=0;pan.x=pan.y=0;sideCache={};paper=null;zFactor=1;payload='';
 const e=node(),[zone,label]=roomInfo(),prior=first?null:live.story[index-1],prevRole=role;

 if(!e.people.includes(role)){
  role=e.room==='rights'&&prevRole===4?8:e.people.includes(live.prefer)?live.prefer:e.people.includes(live.start)?live.start:e.people.includes(0)?0:e.people[1]
 }
 checkpoint();
 const together=prior&&prior.room===e.room&&prior.people.every(p=>e.people.includes(p))&&!e.privacy;
 const freshMap=stage.room!==zone||stage.assembled&&stage.loadedId!==stage.site.code+':'+zone;
 pausedWorld=true;
 if(freshMap){
  $('loading').querySelector('strong').textContent=label+'…';
  $('loading').hidden=false;
 }
 try{
  if(zone==='atarian'){
   if(!ambulance.naturalWidth)ambulance.src='art/autoa.webp';
   await Promise.all([stage.setRoom(zone),ambulance.decode()])
  }else await stage.setRoom(zone)
 }catch{
  if(token!==renderEpoch)return;
  pausedWorld=false;$('loading').hidden=true;
  show('Ezin izan da gunea kargatu',act('loadagain','Saiatu berriro','action wide')+act('roles','Hasierara','soft wide'),'retryload');return
 }
 if(token!==renderEpoch)return;
 pausedWorld=false;$('loading').hidden=true;setMap(zone,visitHand());
 if(first&&zone==='atarian'&&live.id!=='ride'&&!reduced())arrivalAt=performance.now();
 if(!together)actors=layout(e,actors,prior,visitHand());
 liftState=e.lift||(e.room==='lift'?liftState:'');
 mode='map';cameraJump=!!freshMap;quest();
 if(!first&&prevRole!==role)notify('Orain '+cast[role][0]+' zara · '+occupation(role));
 if(together)beginTalk();
 const next=live.story[index+1];if(next&&!['ospitalea','auzoa'].includes(rooms[next.room][0]))stage.prepare(rooms[next.room][0]).catch(()=>{});
}
function pairBar(){
 const partner=step().to;
 return '<div class="pairbar"><div class="turn">'+portrait(role)+'<span>'+cast[role][0]+' <small>· '+occupation(role)+'</small></span></div>'+
 act('flip',ico('Repeat',19)+'Aldatu rola'+portrait(partner)+'<b>'+cast[partner][0]+'</b>','swapRole','aria-label="Aldatu rola · '+cast[partner][0]+' · '+occupation(partner)+'" aria-keyshortcuts="r"')+'</div>'
}
function contextBar(){
 if(tour){
  const style=styles[node().style];
  return '<div class="locationRow">'+ico('MapPin',16)+'<span>'+tour.location+'</span>'+(style?'<strong class="formTag">'+ico(style[1],15)+style[0]+'</strong>':'')+'</div>'
 }
 return act('log',ico('MapPin',15)+'<span>'+live.centre.name+'<i> · </i><b>'+roomInfo()[1]+'</b></span><strong>'+(index+1)+'/'+(live.pages||story().length)+'</strong>','locationRow','title="Bisitaren egunkaria"')
}
function introBar(){return tour?.guided||live?.egun?'':live?contextBar()+pairBar():''}
function flip(){
 if(tour?.guided||live?.egun)return;
 if(!live||pausedWorld||mode==='end')return;
 if(mode==='talk')sideCache[role]={selection,answerOrder,tried,attempts,showTip,invalid,comparison,usedHelp};
 const partner=step().to;
 clearTimeout(timer);$('tip').hidden=true;role=partner;live.changes++;live.prefer=partner;checkpoint();held.clear();pan.x=pan.y=0;header();
 if(mode==='map'){
   const underway=walking;if(!underway)for(const id of node().people)Object.assign(actors[id],{steps:[],arrive:null,walk:-1});
   quest();if(underway){walking=true;speedButton()}
 }else if(mode==='talk'){
   const state=sideCache[role];
   if(state){
     ({selection,answerOrder,tried,attempts,showTip,invalid,comparison,usedHelp}=state);renderTalk()
   }else{selection=[];tried=[];attempts=0;showTip=invalid=false;beginTalk()}
 }else if(mode==='paper')paperView();
 else if(mode==='success')receipt()
}
function answerLine(i,text){return '<div class="speech">'+portrait(i)+'<div><strong>'+cast[i][0]+' · '+occupation(i)+'</strong><p>'+text+'</p></div></div>'}
// Gaurko txanda. eguna.mjs aukeratzen du zer jokatu; hemen eszenan jokatzen da.
// Bisiten motorrak pertsonak kokatzen ditu, inor urrun ibilarazi gabe.
const today=()=>dayNumber(dateKey());
const walkMemory=()=>prefs.walkBag??={};
const picture=id=>portraitUrl(id,true);
const kit={act,ico,portrait,picture,name:id=>cast[id][0]+' · '+occupation(id)};
let view='',run=null,turn=null,hero=null;
const clock={ms:0,at:0,
 // Jokatutako denbora erreala: beste leiho batean edo geldirik egondakoa ez da zenbatzen.
 tick(){const now=performance.now();if(this.at)this.ms+=Math.min(now-this.at,45000);this.at=document.hidden?0:now},
 take(){this.tick();const s=this.ms/1000;this.ms=0;return s},
 start(){this.ms=0;this.at=performance.now()},stop(){this.at=0}
};
for(const type of ['pointerdown','keydown'])window.addEventListener(type,()=>{if(run)clock.tick()},{passive:true,capture:true});
document.addEventListener('visibilitychange',()=>{if(!run)return;if(document.hidden){clock.tick();clock.at=0}else clock.at=performance.now()});
function remember(site,n){
 combo(prefs.egun,site,n);prefs.egun.last=site.code+'-'+n;prefs.last=n;save()
}
function lastPlayed(){
 const id=prefs.egun.last;
 if(id){const [code,n]=id.split('-');return {site:campuses.find(s=>s.code===code),role:+n}}
 // Aurreko bertsioko partidak: benetan jokatu bada bakarrik.
 const played=Object.keys(prefs.walkBag?.routes||{}).length||Object.keys(prefs.done).length||prefs.short;
 return played&&jobsList.includes(prefs.last)?{site:campusFor(!!prefs.lastClinic,prefs[prefs.lastClinic?'campusAP':'campusH']),role:prefs.last}:null
}
// Zentro batean, azkena jokatutako pertsonaia; bestela, oraingo rola.
const lastRole=s=>{const l=prefs.egun.log.filter(r=>r.code===s.code).at(-1);return l?l.role:role};
const context=()=>({site:activeSite(),role,memory:walkMemory(),state:prefs.egun,day:today(),seen});
function showView(v,plan){
 if(v!=='fitxa'){hero?.end();hero=null}
 view=v;screen.hidden=!v;screen.dataset.view=v;$('game').dataset.view=v;
 if(!v){screen.innerHTML='';return}
 const c=context();
 screen.innerHTML=v==='hasiera'?startHtml(kit,{...c,last:lastPlayed(),endings:totalEndings(prefs.adventures),links:storyLink(kit,serialReports(c.day),c.day),guest}):v==='zentroak'?centresHtml(kit,{...c,current:lastPlayed()?c.site:null}):
  v==='fitxa'?cardHtml(kit,c):endHtml(kit,{...c,plan});
 if(v==='fitxa'){save();present(1)}
 screen.scrollTop=0;header();buildPins();cameraJump=true;
 (screen.querySelector('.stMain')||screen.querySelector('h2'))?.focus({preventScroll:true,focusVisible:false})
}
// Pertsonaia berria aurkeztu. Agertokiko mihisea bera da beti: bata joan, bestea etorri.
function present(from){
 const next=screen.querySelector('.hsHero');
 if(hero){next.replaceWith(hero.canvas);hero.canvas.setAttribute('aria-label',next.getAttribute('aria-label'))}
 else{hero=spotlight(next,{still:reduced});hero.canvas=next}
 hero.show(role,from,themes[role][2]);
 const pick=screen.querySelector('.hsPick[aria-pressed=true]'),row=pick.parentNode;
 row.scrollLeft=pick.offsetLeft-(row.clientWidth-pick.offsetWidth)/2
}
function switchRole(n,from,focus=''){
 if(!jobsList.includes(n)||n===role)return;
 role=baseRole=n;showCard(from);if(focus)screen.querySelector(focus)?.focus({preventScroll:true})
}
function showCard(from){
 screen.innerHTML=cardHtml(kit,context());save();present(from)
}
function lobby(n,v='hasiera'){choose(n,undefined,v)}
function startShift(extra=false){
 if(sheet.open)sheet.close();
 const site=activeSite(),state=prefs.egun,memory=walkMemory(),day=today();
 const plan=extra?extraPlan(state,memory,site,role,day):currentPlan(state,memory,site,role,day);
 remember(site,role);
 if(isDone(plan)){run={site,role,plan};endShift();return}
 run={site,role,plan,missed:new Map(),words:new Set(),stops:[],at:0,turns:0};
 baseRole=role;held.clear();clock.start();loadTask();openWalk('txanda')
}
function leaveRun(){if(run)role=baseRole=run.role;run=null}
function endShift(){
 const plan=run.plan;
 if(tour){tour.end();tour=null}
 renderEpoch++;leaveRun();turn=null;live=null;clock.stop();pausedWorld=true;$('loading').hidden=true;$('game').classList.remove('inChat');
 mode='menu';panel.innerHTML='';pins.replaceChildren();pinInfo=[];resetBoard();stage.showcase=true;stage.site=activeSite();stage.team(stage.site.index);
 showView('amaiera',plan)
}
// Zeregin bakoitza geldialdi bat edo gehiago dira. Jokalaria bertara doa oinez,
// eta stroll.mjs fitxategiko ibilbideak erakusten dio bidea.
function loadTask(){
 const {plan,site}=run,i=plan.tasks.findIndex(t=>!t.done);
 run.index=i;run.at=0;run.stops=[];run.missed.clear();run.words.clear();
 if(i<0){run.task=null;return}
 const task=run.task=openTask(site,run.role,walkMemory(),plan.tasks[i]);
 run.stops=stopsOf(site,run.role,task,i)
}
const shiftWalk={
 step(){
  const s=run?.stops[run.at];
  // Lehen geldialdian bakarrik azaltzen da nola ibili.
  return s?{...s,n:run.index+run.at+run.plan.x}:{role,site:activeSite(),n:9,index:0,kind:'end',label:'Txanda osatuta!',button:'Amaitu txanda'}
 },
 advance(){
  if(!run?.stops[run.at])return;
  if(++run.at>=run.stops.length)taskDone()
 },
 finish(){endShift()},
 header:()=>runHeader(),
 map:()=>openPlan()
};
const note=(word,key='')=>{if(run&&word&&!run.missed.has(word))run.missed.set(word,key)};
function startTurn(){
 run.aids=aids(run.plan.x,run.turns++%2===1);
 turn=turnFor(node(),role,run.aids);renderTurn()
}
function renderTurn(){
 const place=panel.firstChild?.scrollTop||0;
 panel.innerHTML='<section class="board talk live lbTalk">'+turnHtml(kit,turn,run.aids,{who:step().to,role,me:cast[role][0]})+'</section>';
 panel.firstChild.scrollTop=turn.placed.length?place:0
}
function failTurn(kind){
 turn.misses++;turn.last=kind;
 note(node().word,keyOf(run.site,run.role,node()));
 turn.placed=[];renderTurn()
}
function sayTurn(n){
 if(mode!=='talk'||turn.beat!=='pick'||!turn.options.includes(n)||turn.tried.includes(n))return;
 if(n){turn.tried.push(n);failTurn(n===1?'hizk':'tratu');return}
 acceptTurn()
}
function placeTurn(){
 if(mode!=='talk'||turn.beat!=='build')return;
 if(turn.placed.length<turn.own.length){renderTurn();return}
 const result=check(turn);
 if(result==='wrong'){failTurn('build');return}
 if(result==='broken'){failTurn('broken');return}
 if(result==='compare'){
  turn.last='compare';turn.comparison=turn.placed.map(i=>turn.parts.find(p=>p.i===i).text).join(' ');
  turn.placed=[];renderTurn();return
 }
 turn.note=result==='variant'?'Aukeratutako hurrenkera ere zuzena da. Beste eredu bat · ':'';acceptTurn()
}
function acceptTurn(){
 const e=node(),w=e.word;mode='success';learn(w);run.words.add(w);
 const x=e.short?.scene;if(x&&!prefs.egun.phrases.includes(x.id)){prefs.egun.phrases.push(x.id)}
 live.log.push({entry:e,player:role,docs:[]});save();receipt()
}
function turnReceipt(){
 const e=node(),w=e.word,last=run.at===run.stops.length-1,i=run.plan.tasks.filter(t=>!t.done).length;
 const answer=e.people[0]===role?e.a:e.sides[role].answer;
 const label=!last?'Jarraitu':i>1?'Hurrengo zeregina':'Amaitu txanda';
 panel.innerHTML='<section class="board talk live lbTalk"><div class="correct">'+ico('CircleCheck',22)+'<span>'+(turn.note?'<small>'+turn.note+'</small>':'')+turn.right+'</span></div>'+answerLine(step().to,answer)+
  (e.advice!==undefined?'<p class="languageNote">'+ico('Lightbulb',18)+e.sides[22].hint+'</p>':'')+
  '<div class="foot">'+act('hitza:'+w,ico('BookOpen',18)+w,'word')+act('next',label+ico('ChevronRight',18))+'</div></section>'
}
function taskDone(){
 const {plan,site,task}=run,entry=plan.tasks[run.index];
 const place=task.title||cast[task.who][0]+' · '+task.place;
 finishTask(prefs.egun,walkMemory(),site,run.role,plan,entry,{missed:[...run.missed],words:[...run.words],secs:clock.take(),titles:place});
 save();loadTask();
 if(run.task)notify('✓  '+(run.plan.x?'Txanda gehigarria':'Gaurko txanda')+' · '+plan.tasks.filter(t=>t.done).length+' / 3')
}
function openPlan(){
 const site=activeSite(),target=run?.stops[run.at]?.zone,lobbyKey=site.clinic?'auzoa':'ospitalea';
 show('Planoa',floorMap(kit,{clinic:site.clinic,site,here:tour?.zone||sectors[lobbyKey],target})+'<p class="note">Jokorako asmatutako planoa. Ez da benetako eraikinaren gida.</p>'+act('close','Itxi','action wide'),'plan')
}
const phrases=()=>show('Nire esaldiak','<ul class="lbPhrases">'+prefs.egun.phrases.slice().reverse().map(id=>'<li><strong>'+sceneById[id].phrase[0]+'</strong><button data-cmd="itzuli" class="help-btn">Gaztelaniaz</button><span lang="es" hidden>'+sceneById[id].phrase[1]+'</span></li>').join('')+'</ul>'+act('close','Itxi','action wide'),'phrases');
function receipt(){
 if(live.egun)return turnReceipt();
 const e=node(),w=e.word,last=index===live.story.length-1,more=e.fork;
 const other=e.people[0]===role?e.a:e.sides[role].answer;
 const mine=e.people[0]===role?e.q:e.a;
 if(tour?.guided){
  const next=tour.credit();
  const response=role===22?'<div class="explain">'+ico('Lightbulb',18)+e.sides[role].hint+'</div>':answerLine(step().to,other);
  panel.innerHTML='<section class="board talk live guideTalk"><div class="correct">'+ico('CircleCheck',22)+'<span>'+mine+'</span></div>'+response+guidedResult({act,ico},next,'next')+'</section>';
  return
 }
 const unlocked=live.adventure&&!live.serial?endings(prefs.adventures,live.id):0;
 const action=more?'<div class="fork"><h3>'+more[0]+'</h3>'+more[1].map(([label],i)=>act('decide:'+i,((unlocked&(1<<i))?ico('CircleCheck',17):'')+label,'opt')).join('')+
  (live.adventure?'<small>Bi aukerak dira zilegi. Zuk erabaki.</small>':'')+'</div>':
 '<div class="foot">'+act('word:'+w,ico('BookOpen',18)+w+'<span class="tick">'+ico('Check',14)+'</span>','word')+act('next',tour?ico('Footprints',18)+'Jarraitu':e.paper?'Ariketa egin':last?'Amaitu':live.story[index+1].room!==e.room?ico('Footprints',18)+'Jarraitu':'Jarraitu')+'</div>';
 if(tour&&role===22&&e.advice!==undefined){
  panel.innerHTML='<section class="board talk live phraseResult">'+introBar()+
   '<div class="correct">'+ico('CircleCheck',22)+'<span>'+mine+'</span></div>'+
   '<div class="enekoReply">'+portrait(22)+'<div><strong>Eneko · Azalpena</strong><p>'+e.sides[22].hint+'</p></div></div>'+
   answerLine(step().to,other)+action+'</section>';
  return
 }
 panel.innerHTML='<section class="board talk live">'+introBar()+'<div class="correct">'+ico('CircleCheck',22)+mine+'</div>'+answerLine(step().to,other)+
 (e.advice!==undefined?'<p class="languageNote">'+ico('Lightbulb',18)+e.sides[22].hint+'</p>':'')+
 (e.paper?'<p class="paperMeta">'+ico('ClipboardCheck',16)+e.document+' · '+e.paper.length+' urrats</p>':'')+action+'</section>'
}
function paperView(){
 const task=node().paper[paper.i],done=paper.ok;
 const opts=paper.order.map((n,j)=>act('form:'+n,'<span>'+(j+1)+'</span>'+task.answers[n],'opt'+(paper.tried.includes(n)?' tried':''))).join('');
 const body=done?'<div class="correct">'+ico('CircleCheck',21)+task.answers[0]+'</div>'+(live.adventure||live.hospital?'<p class="languageNote">'+task.hint+'</p>':'')+act('paperNext',paper.i+1===node().paper.length?'Ariketa amaitu':'Hurrengoa','action wide'):
 '<div class="answers">'+opts+'</div>'+(paper.tried.length?'<div class="explain">'+ico('Lightbulb',18)+task.hint+'</div>':'');
 panel.innerHTML='<section class="board talk live">'+introBar()+'<div class="paperTitle">'+ico('ClipboardCheck',23)+'<div><strong>'+node().document+'</strong><small>Simulazioa · '+(paper.i+1)+' / '+node().paper.length+'</small></div></div>'+(live.adventure||live.hospital?'':'<h3>'+task.title+'</h3>')+'<p class="formText">'+task.body+'</p>'+body+'</section>'
}
function paperStep(n=0){
 if(n===node().paper.length){return proceedLive()}
 mode='paper';paper={i:n,order:shuffle([0,1,2]),tried:[],ok:false};paperView()
}
function paperAnswer(n){
 if(mode!=='paper'||paper.ok||paper.tried.includes(n)||!paper.order.includes(n))return;
 if(n===0){
   paper.ok=true;live.log.at(-1).docs.push(node().paper[paper.i].answers[0])
 }else if(!paper.tried.includes(n))paper.tried.push(n);
 paperView()
}
function proceedLive(){
 if(index===live.story.length-1){
   mode='end';panel.innerHTML='';pins.replaceChildren();pinInfo=[];
   if(live.serial){
    if(!finishEpisode(prefs.serial,live,today())){serialShelf(chosenSite);return}
   }else{
    if(live.adventure&&collect(prefs.adventures,live))
     live.recorded=schedule(prefs.serial,live.centre,live.id,live.branch,live.variant,today());
    prefs.done['v:'+live.id]=true
   }
   save();journal(true);return
 }
 index++;goRoom()
}
function decide(n){
 if(mode!=='success'||!node()?.fork?.[1]?.[n])return;
 if(live.adventure)live.branch=n;
 const [label,record,extra]=node().fork[1][n];live.log.at(-1).choice=record;live.decisions.push(label);
 story().splice(index+1,0,...extra);mode='transition';proceedLive()
}
function liveMeet(){
 if(walking||mode!=='map')return;
 arrivalAt=0;
 held.clear();walking=true;zFactor=1;pan.x=pan.y=0;header();
 speedButton();
 meet(node(),actors,()=>{walking=false;beginTalk()},visitHand())
}
function runHeader(){
 const n=run.index+1;
 player.innerHTML='<div class="player-id">'+portrait(role)+'<div><strong>'+cast[role][0]+'</strong><small>'+cast[role][1]+'</small></div></div><span class="runSteps" role="img" aria-label="'+(run.plan.x?'Txanda gehigarria':'Gaurko txanda')+' · '+n+' / 3">'+run.plan.tasks.map((t,i)=>'<i class="'+(t.done?'past':i===run.index?'now':'')+'"></i>').join('')+'</span>';
 utilities.innerHTML=menuButton(act)
}
function liveHeader(){
 if(tour?.guided){tour.guideHeader();return}
 if(tour){
  player.innerHTML=act('walkaway',ico('Footprints',20)+'Ibiltzen jarraitu','utility goBack');
  utilities.innerHTML=(tour.job===22?utility('wstudy','GraduationCap','Euskara ikasi'):'')+utility('book','BookOpen','Hiztegia')+square('help','CircleHelp','Nola jokatu');
  return
 }
 player.innerHTML=square('home','House','Hasierara')+act('log',ico('NotebookPen',20)+'<span>Bisita</span>','utility log','aria-label="Bisitaren egunkaria"');
 utilities.innerHTML=(playing()?square('zoom',zFactor===1?'Plus':'Minus',zFactor===1?'Hurbildu':'Urrundu'):'')+utility('book','BookOpen','Hiztegia')+square('help','CircleHelp','Nola jokatu')
}
function liveQuest(){
 panel.innerHTML='<section class="board live">'+introBar()+'<div class="quest"><div>'+green('Flag',live.name)+'<h2>'+step().goal+'</h2></div>'+act('go',ico('Footprints',20)+'Joan')+'</div></section>';
 buildPins()
}

function resetBoard(){
 stage.showcase=false;stage.site=null;
 held.clear();arrivalAt=0;actors=newCast();payload='';liftState='';following=null;score=0;assists=0;
 walking=false;pan.x=pan.y=0;zFactor=1;panel.innerHTML='';$('tip').hidden=true;
}
function header(){
 $('brand').hidden=true;
 if(live)return liveHeader();
 if(menu()){
  player.innerHTML='';utilities.innerHTML=view==='hasiera'?menuButton(act):'';return
 }
 player.innerHTML=square('home','House','Pertsonaiak')+'<div class="player-id">'+portrait(role)+'<div><strong>'+cast[role][0]+'</strong><small>'+cast[role][1]+'</small></div></div>';
 utilities.innerHTML=(playing()?square('zoom',zFactor===1?'Plus':'Minus',zFactor===1?'Hurbildu':'Urrundu'):'')+utility('book','BookOpen','Hiztegia')+square('help','CircleHelp','Nola jokatu');
}
function choose(n,ep,v='hasiera'){
 if(tour){tour.end();tour=null}
 leaveRun();turn=null;clock.stop();
 $('loading').hidden=true;
 renderEpoch++;baseRole=n;live=null;selectedKind='all';pausedWorld=false;
 const lobby=local?'auzoa':'ospitalea';
 chosenSite=activeSite().key;
 const epoch=renderEpoch;
 resetBoard();stage.showcase=true;stage.site=activeSite();stage.team(stage.site.index);
 const changing=stage.loadedId!==stage.site.code+':'+lobby;
 if(changing){
  $('loading').querySelector('strong').textContent=stage.site.name+'…';
  // Zentroak eta rolak aukeratzean, eszena atzean kargatzen da.
  $('loading').hidden=['zentroak','fitxa'].includes(v);pausedWorld=true
 }
 stage.setRoom(lobby).then(()=>{
  if(epoch!==renderEpoch)return;
  pausedWorld=false;$('loading').hidden=true;cameraJump=true
 }).catch(()=>{
  if(epoch!==renderEpoch)return;
  $('loading').hidden=true;pausedWorld=false;
  show('Ezin izan da zentroa kargatu',act('roles',ico('RotateCcw',17)+'Saiatu berriro','action wide')+act('centres',ico('MapPin',17)+'Aldatu zentroa','soft wide'),'retryload')
 });
 setMap(lobby);cameraJump=true;
 $('brand').querySelector('p').textContent=local?'Osasuna euskaraz':'Ospitalean euskaraz';
 mode='menu';role=n;episode=ep??prefs.episodes[n]??0;index=0;
 dock.hidden=true;
 while(actors.length<22)actors.push({id:actors.length,absent:true,steps:[],walk:-1});
 actors[22]={...actors[0],id:22,x:.68,z:3.35,yaw:-.31};
 if(stage.site.hand<0){
  for(const a of actors)if(!a.absent){a.x=-a.x;a.yaw=-.4-a.yaw}
  actors[7].x=1.48;actors[7].z=.02
 }
 showView(v)
}
function startWalk(start=live?baseRole:role,task=''){
 leaveRun();turn=null;clock.stop();role=start;openWalk(task)
}
function openWalk(task){
 const start=role;
 if(sheet.open)sheet.close();
 if(tour){tour.end();tour=null}
 ++renderEpoch;resetBoard();live=null;role=baseRole=start;mode='roam';pausedWorld=false;
 prefs.walkBag??={};prefs.last=start;prefs.lastClinic=local;save();index=0;
 dock.hidden=true;showView('');$('brand').hidden=true;pins.hidden=false;remember(activeSite(),start);pinInfo=[];pins.replaceChildren();
 stage.site=activeSite();stage.team(stage.site.index);
 const shift=task==='txanda'&&run;
 tour=stroll({look:activeSite,site:shift||task==='bidea'?activeSite():null,quest:shift?shiftWalk:null,missed:w=>note(w),stage,act,ico,portrait,square,utility,player,panel,utilities,pins,sheet,show,notify,held,reduced,ambulance,
   memory:prefs.walkBag,learn:w=>{learn(w);run?.words.add(w)},save,seen,options,word:wordView,startGuided:task==='gidatua',startPractice:task==='praktika',startBed:task==='ohea',
   changed(n){role=baseRole=n;remember(activeSite(),n)},
   exit(n,floor){local=apFloor(floor);choose(n)},
   agenda(n,floor){local=apFloor(floor);lobby(n,'fitxa')},
   count(n,clinic){const c=combo(prefs.egun,activeSite(clinic),n);return c.plan?.day===today()?c.plan.tasks.filter(t=>t.done).length:0},
   motion(){still=!still},
   talk(e,people,n){
    tour.release();role=baseRole=n;actors=people;index=0;sideCache={};
    // Solaskideen ondoan daudenak alde batera: solasaldia ondo ikusi behar da. Gero, poliki itzultzen dira.
    const pair=e.people.map(id=>people[id]);
    const spots=pair.map(a=>project(a.x,0,a.z));
    if(run)for(const p of people)if(!p.absent&&!pair.includes(p)){
     const [u,v]=project(p.x,0,p.z);
     if(spots.some(([a,b])=>abs(u-a)<2.1&&v-b>-1.1&&v-b<3))p.opacity=0
    }
    walking=false;tried=[];selection=[];showTip=invalid=usedHelp=false;attempts=0;
    live={story:[e],log:[],changes:0,prefer:n,first:n,start:n,egun:!!run};
    $('game').classList.add('inChat');beginTalk()
   }},start,local?'auzoan':'behea');
 tour.start()
}
function selectSite(s){
 local=s.clinic;
 prefs[local?'campusAP':'campusH']=s.code;
 prefs.lastClinic=local;chosenSite=s.key;
 if(local)prefs.lastAP=s.key;
 save()
}
function options(){
 const tile=(cmd,icon,text)=>act(cmd,ico(icon,21)+'<span>'+text+'</span>'+ico('ChevronRight',17),'menuItem');
 const guided=!!tour?.guided;
 if(!menu()&&!guided&&!run)return;
 const walk=guided&&tour.guided.site;
 const items=run?tile('plano','Map','Planoa')+tile('zentroak','MapPin','Aldatu zentroa')+tile('rolak','Users','Aldatu pertsonaia')+tile('libre','Footprints','Libre ibili'):
  guided?tile('centres','MapPin','Aldatu zentroa')+tile('toFree','Footprints','Libre ibili')+(!live&&walk?tile('wroles','Users','Aldatu pertsonaia'):tile('rolak','Users','Aldatu pertsonaia')):
  tile('hospital','Hospital','Ospitaleko egoerak')+tile('adventures','Compass','Abenturak')+tile('serial','BookMarked','Istorio lotuak')+(lastPlayed()?tile('libre','Footprints','Libre ibili'):'')+tile('catalog','MessagesSquare','Bisita aukeratu')+tile('areas','Stethoscope','Espezialitateak')+tile('admin','HandHeart','Pazientearen arreta');
 show('Menua',(run||guided&&tour.guided.kind!=='end'?act('close',ico('Play',19)+'Jarraitu','action wide'):'')+
  '<div class="optionList">'+items+tile('egunkaria','NotebookPen','Egunkaria')+tile('book','BookOpen','Hiztegia')+(prefs.egun.phrases.length?tile('esaldiak','MessageCircle','Nire esaldiak'):'')+tile('help','CircleHelp','Nola jokatu?')+(menu()?'':tile('hasiera','House','Hasierara'))+'</div>','options')
}
function resumeWalk(ok){
 if(!tour)return;
 $('game').classList.remove('inChat');
 role=baseRole=tour.job;live=null;sideCache={};index=0;mode='roam';held.clear();tour.resume(ok)
}
function begin(free=false){
 if(live)choose(baseRole);
 stage.showcase=false;stage.setRoom('ospitalea');setMap('ospitalea');cameraJump=true;
 resetBoard();mode=free?'free':'map';index=0;dock.hidden=true;
 prefs.last=role;prefs.episodes[role]=episode;save();
 if(!free&&role===5&&!episode)liftState='broken';
 if(role===4&&episode===1){actors[7].x=-4.95;actors[7].z=.26}
 header();quest()
}
function track(){
 return '<span class="track">'+story().map((_,i)=>'<span class="'+(i<index?'past':i===index?'now':'')+'"></span>').join('')+'</span>'
}
function quest(){
 walking=false;tried=[];selection=[];showTip=false;invalid=false;attempts=0;usedHelp=false;
 pan.x=pan.y=0;header();
 if(live)return liveQuest();
 const free=mode==='free',title=free?'Ukitu pertsonak eta objektuak':step().goal;
 panel.innerHTML='<section class="board quest"><div><div class="overline">'+(free?ico('Compass',17)+' Ospitalea arakatu':track()+visit().name+' · '+(index+1)+'/'+story().length)+'</div><h2>'+title+'</h2></div>'+ (free?act('find',ico('MapPin',19)+'Non dago?'):act('go',ico('Footprints',21)+'Joan'))+'</section>';
 buildPins()
}
let missions=[],at=0,markers=[],miss=false,solved=0,feedback='';
function beginFind(){
 if(live)choose(baseRole);
 stage.showcase=false;stage.setRoom('ospitalea');setMap('ospitalea');cameraJump=true;
 sheet.close();resetBoard();mode='find';index=0;at=0;solved=0;
 missions=shuffle(errands.filter(r=>r[0]!==role)).filter(([id],i,list)=>list.findIndex(r=>r[0]===id)===i).slice(0,3);
 dock.hidden=true;header();findTask()
}
function findTask(){
 const [who,what,options,request]=missions[at];
 markers=shuffle([what,...options]);walking=miss=false;feedback='';
 panel.innerHTML='<section class="board find"><div class="speech">'+portrait(who)+'<div><strong>'+cast[who][0]+' · Non dago? · '+(at+1)+' / 3</strong><p>'+request+'</p></div></div><div class="findfoot"><span>Ukitu leku egokia mapan.</span>'+act('clue',ico('Lightbulb',18)+'Pista','help-btn')+'</div><div id="findTip" role="status"></div></section>';
 buildPins();
}
function findView(w,h){
 const pts=markers.map(k=>{const t=places[k];return project(t.x,t.y,t.z)});
 let xs=pts.map(t=>t[0]),ys=pts.map(t=>t[1]),left=min(...xs),right=max(...xs),top=min(...ys),bottom=max(...ys);
 const base=panel.getBoundingClientRect().top-8,start=h<525?74:125;
 const scale=min(w/(right-left+2.55),max(100,base-start)/(bottom-top+2.63),120);
 return [(left+right)/2,(top+bottom)/2+(h-base-start)/2/scale,scale]
}
function clue(k=null){
 if(mode!=='find'||walking)return;
 miss=true;
 let what=k?places[k].name+' · ':'';
 $('findTip').innerHTML='<div class="explain">'+ico('Lightbulb',18)+'<span>'+what+missions[at][4]+'</span></div>';
}
function findSpot(k){
 if(walking||!markers.includes(k))return;
 const [who,what,opts,req,hint,answer]=missions[at];
 if(k!==what){clue(k);return}
 walking=true;const w=places[k].word;
 if(!miss)solved++;
 learn(w);const spot=approach(me(),k,actors);
 for(let {el,k:id} of pinInfo){el.disabled=true;el.classList.toggle('found',k===id);if(id===k)el.innerHTML=ico('Check',20)}
 $('findTip').innerHTML='<div class="correct">'+ico('CircleCheck',20)+'Hori da! '+places[k].name+'</div>';
 walk(me(),route(me(),spot,actors),()=>{
  face(me(),places[k]);
  feedback=photo(who)+'<p>«'+answer+'»</p><p class="use"><strong>'+w+'</strong> · '+words[w].d+'</p>';
  const last=at===missions.length-1;
  if(last)feedback+='<div class="overline">'+ico('Medal',19)+' 3 / 3 · '+solved+' lehen saiakeran</div>';
  show(last?'Hiru pertsonari lagundu diezu!':'Eskerrik asko!',feedback+(last?act('find',ico('Repeat',19)+'Beste hiru egoera','action wide')+act('roles',ico('Users',19)+'Pertsonaia aldatu','soft wide'):act('findnext','Jarraitu','action wide')),'findResult')
 })
}
function findNext(){
 sheet.close();
 if(at===missions.length-1){choose(role);return}
 at++;findTask()
}


function buildPins(){
 pinInfo=[];pins.replaceChildren();
 function add(html,k,h){
   pins.insertAdjacentHTML('beforeend',html);
   pinInfo.push({el:pins.lastChild,k,h})
 }
 if(menu())return;
 if(mode==='find'){
   markers.forEach((k,i)=>add(act('findspot:'+k,'?','dot destination','aria-label="'+places[k].name+'" aria-keyshortcuts="'+(i+1)+'"'),k,places[k].y));
 }else if(mode==='free'){
   for(let [k,obj] of Object.entries(places)){
    add(act('object:'+k,'','dot','data-seen="'+seen.has(obj.word)+'" aria-label="'+obj.name+'" title="'+obj.name+'"'),k,obj.y+.14)
   }
 }else if(mode==='map'){
   const k=step().to,isPerson=typeof k==='number',name=isPerson?cast[k][0]:places[k].name;
   add(act('go',ico(isPerson?'MessageCircle':k==='lift'?'Wrench':'MapPin',20)+name,'marker','aria-label="'+name+' · Joan"'),k,isPerson?(k===2?2.87:k===9?1.98:2.62):places[k].y+.42);
   if(live)for(const [x,y,z,word] of objects[node().room]||[]){
     if(word==='anbulantzia'&&live.id==='ride')continue;
     pins.insertAdjacentHTML('beforeend',act('collect:'+word,ico('BookOpen',16),'spotWord','aria-label="Hiztegia · '+word+'" title="'+word+'" data-seen="'+seen.has(word)+'"'));
     pinInfo.push({el:pins.lastChild,spot:[x*visitHand(),y,z],word})
   }
 }
}
function refreshPins(){
 pins.hidden=arrival()<1;
 const w=stage.w,h=stage.h;
 let blocked=[],top,lower;
 for(const {el,k,h:y,spot,word} of pinInfo){
   if(spot){
     const [x,y0]=stage.point(...spot);
     if(!blocked.length){
       const marker=pinInfo[0].el.getBoundingClientRect();
       top=$('header').getBoundingClientRect().bottom+24;
       lower=panel.getBoundingClientRect().top-24;
       blocked.push([marker.left-24,marker.top-22,marker.right+24,marker.bottom+27]);
       for(const a of onFloor(actors)){
         const [u,v]=stage.point(a.x,0,a.z),sz=stage.scale*a.size;
         blocked.push([u-sz*.63-11,v-sz*2.35-9,u+sz*.63+11,v+6])
       }
     }
     el.hidden=walking||x<22||x>w-22||y0<top||y0>lower||blocked.some(([l,t,r,b])=>x>l&&x<r&&y0>t&&y0<b);
     if(!el.hidden){el.style.left=x+'px';el.style.top=y0+'px';blocked.push([x-40,y0-40,x+40,y0+40])}
     continue
   }
   const obj=target(k),[x,yy]=stage.point(obj.x,y,obj.z);
   if(mode==='free'||mode==='find'){
    el.style.left=x+'px';el.style.top=yy+'px';el.hidden=mode==='free'&&(yy<66||yy>panel.getBoundingClientRect().top-10);continue
   }
   const edge=el.offsetWidth/2+12;
   const xx=clamp(x,edge,w-edge);
   const upper=(x<w*.26||x>w*.74)?($('header').getBoundingClientRect().bottom+el.offsetHeight+6):el.offsetHeight+16;
   let bottom=(menu()?dock:panel).getBoundingClientRect().top-11;
   const y2=clamp(yy,upper,bottom);
   el.style.left=xx+'px';el.style.top=(y2+(reduced()?0:sin(time*2.7)*3))+'px';
   el.classList.toggle('off',abs(x-xx)>17||abs(yy-y2)>22)
 }
}
let guidedCamera=null;
function camera(dt){
 const w=stage.w,h=stage.h,tiny=w<710&&h>w,land=h<530;
 let scale,u,v;
 const playerPos=project(me().x,1.08,me().z);
 if(!playing()||cameraJump||guidedCamera?.id!==role||guidedCamera?.room!==stage.room)guidedCamera=null;
 if(playing()&&!cameraJump&&(held.size||me().steps.length||me().walk>=0||guidedCamera)){
  // Do not change framing when the walking flag clears at the destination.
  if(!guidedCamera)guidedCamera={id:role,room:stage.room,s:stage.scale/zFactor,
   dx:clamp(stage.cx-playerPos[0],-w/stage.scale*.23,w/stage.scale*.23),
   dy:clamp(stage.cy-playerPos[1],-h/stage.scale*.1,h/stage.scale*.2)};
  stage.camera(playerPos[0]+guidedCamera.dx+pan.x,playerPos[1]+guidedCamera.dy+pan.y,guidedCamera.s*zFactor,1);
  return
 }
 if(menu()){
   const spot=screen.querySelector('.stCard')?.getBoundingClientRect();
   if(h>w*1.04||(w<=760&&h>=w)||(w<=630&&h>=531)){
    const lower=spot?.top||h*.6,upper=screen.querySelector('.stLogo')?.getBoundingClientRect().bottom||h*.16;
    [u,v,scale]=lobbyFrame(w,h,stage.rise,upper,lower,project(me().x,0,me().z),role)
   }else{
    // Eszena logoaren eta txartelaren artean.
    const top=(spot?.top||h)-23,head=view==='hasiera'?(screen.querySelector('.stLogo')?.getBoundingClientRect().bottom||0)*.62:0;
    scale=max(w/34,min(w/23.35,(top-8-head)/9.4));
    u=-.13;v=-1.52+(h/2-(top+9+head)/2)/scale;
   }
 }else if(mode==='find'){
   [u,v,scale]=findView(w,h);
 }else{
   const avail=panel.getBoundingClientRect().top,ht=land?34:69;
   const free=mode==='free';
   let other=free?null:currentTarget();
   const b=other?project(other.x,other.y||1.06,other.z):playerPos;
   if(talk()){
     const height=max(65,avail-ht-6);
     scale=min(w/(tiny?4.7:5.73),height/(3.05+abs(playerPos[1]-b[1])*.63),151);
     scale=max(scale,min(w/11,58));
     u=(playerPos[0]+b[0])/2;v=(playerPos[1]+b[1])/2+(h/2-(avail+ht)/2)/scale
   }else{
     let dx=abs(b[0]-playerPos[0]),dy=abs(b[1]-playerPos[1]);
     const limits=free?[23.65,11.93]:[max(dx+4.49,min(14.2,w/72)),max(dy+5.25,8.0)];
     scale=min(w/limits[0],(avail-ht)/limits[1],116);
     if(tiny){
       // Leave space for the signs and the path through the next doorway.
       const frameWidth=max(8.82,dx+2.53);
       scale=free?max(scale,min(w/9.3,(avail-ht)/8.07)):min(w/frameWidth,(avail-ht)/max(8.3,dy+5.25));
     }
     scale*=zFactor;
     const center=free?[0,-1.47]:[(playerPos[0]+b[0])/2,(playerPos[1]+b[1])/2-.35];
     const t=free?0:zFactor===1?.5:.23;
     u=(free&&zFactor===1&&!tiny)?center[0]:playerPos[0]+clamp((b[0]-playerPos[0])*t,-w/scale*.29,w/scale*.29);
     if(live&&tiny&&zFactor===1){
       u=(playerPos[0]+b[0])/2;
       // The ticket display is mounted on the back of the waiting room.
       if(node().room==='queue'&&dx<5.2)u-=1.12;
     }
     const vertical=(free&&zFactor===1&&!tiny)?center[1]:playerPos[1]+(b[1]-playerPos[1])*t-.49;
     v=vertical+(h/2-(avail+ht)/2)/scale;
     if(free&&tiny&&zFactor===1){u=clamp(playerPos[0],-6.1,6.1);v=-1.28+(h/2-(avail+ht)/2)/scale}
     if(live&&stage.room==='atarian'&&zFactor===1&&index===0&&!held.size&&!me().steps.length&&abs(me().x)<2.1&&me().z>-.5){
       scale=min(w/(tiny?11.2:16.5),(avail-ht)/(tiny?8:9.55),112);
       const center=project(tiny?-1.94:-1.1,tiny?-1.0:1.55,-.49);
       u=center[0];v=center[1]+(h/2-(avail+ht)/2)/scale;
     }
     u+=pan.x;v+=pan.y;
   }
 }
 stage.camera(u,v,scale,cameraJump||reduced()?1:1-Math.exp(-dt*7.33));cameraJump=false;
}
function travel(){
 if(live)return liveMeet();
 if(mode!=='map'||walking)return;
 walking=true;pan.x=pan.y=0;zFactor=1;header();
 const k=step().to,obj=currentTarget();
 const spot=approach(me(),typeof k==='number'?obj:k,actors);
 let line=route(me(),spot,actors);
 if(hypot(obj.x-me().x,obj.z-me().z)<2.06&&typeof k==='number'&&!obj.sitting)line=[[me().x,me().z]];
 const btn=panel.querySelector('[data-cmd=go]');btn.innerHTML=ico('Footprints',21)+'Bidean…';btn.disabled=true;
 if(following!==null){
   const companion=actors[following],near=[spot[0]-.991,spot[1]+.867];
   walk(companion,route(companion,near,actors),()=>face(companion,me()));following=null
 }
 walk(me(),line,()=>{
  walking=false;face(me(),obj);
  if(typeof k==='number'){
   if(!obj.sitting)face(obj,me());
   const [u]=project(obj.x-me().x,0,obj.z-me().z);
   if(abs(u)>1.05){
     me().yaw=-PI/8+Math.sign(u)*.99;
     obj.yaw=-PI/8-Math.sign(u)*.91
   }else if(obj.sitting)obj.yaw=-.08
  }
  beginTalk()
 })
}
let comparison='';
function beginTalk(){
 comparison='';
 mode='talk';held.clear();pins.replaceChildren();pinInfo=[];header();
 if(live?.egun){startTurn();return}
 const prompt=step().replies;
 const ids=(Array.isArray(prompt)?prompt:prompt.split('|')).map((_,i)=>i);
 answerOrder=shuffle(tour?.guided&&tour.guided.count===0&&Array.isArray(prompt)?[0,1]:ids);
 if(!Array.isArray(prompt)&&answerOrder.every((v,k)=>v===k))answerOrder.reverse();
 renderTalk()
}
function speech(text){
 if(live)return step().compose?'<div class="speech intent">'+portrait(role)+'<div><strong>'+cast[role][0]+' · Zure asmoa</strong><p>'+text+'</p></div></div>':answerLine(step().to,text);
 const k=step().to;return '<div class="speech">'+(typeof k==='number'?portrait(k):'<span class="word">'+ico(k==='paper'?'ClipboardCheck':k==='wheel'?'PersonStanding':k==='lift'?'Wrench':'Boxes',31)+'</span>')+'<div><strong>'+(typeof k==='number'?cast[k][0]+' · '+cast[k][1]:places[k].name)+'</strong><p>'+text+'</p></div></div>'
}
function renderTalk(){
 if(live?.egun)return renderTurn();
 const {line,replies,hint}=step(),multi=Array.isArray(replies);
 const prompt=live&&role===22&&styles[node().style]?.[2];
 if(tour?.guided&&multi){
  const choices=answerOrder.map((idx,j)=>act('say:'+idx,'<span>'+(j+1)+'</span>'+replies[idx],'opt'+(tried.includes(idx)?' tried':''),tried.includes(idx)?'disabled':'')).join('');
  const feedback=invalid?'<div class="explain" role="status">'+ico('Lightbulb',19)+'<div><strong>Saiatu berriro. </strong>'+hint+'</div></div>':'';
  const notice=node().reminder?'<div class="caseReminder">'+node().reminder+'</div>':'';
  panel.innerHTML='<section class="board talk live guideTalk">'+notice+speech(line)+'<div class="question">'+(prompt||'Aukeratu erantzuna')+'</div>'+feedback+'<div class="answers">'+choices+'</div></section>';
  return
 }
 const ask='<div class="question"><span>'+(multi?(prompt||'Zer esango duzu?'):'Ordenatu hitzak')+'</span>'+act('hint',ico('Lightbulb',18)+'Pista','help-btn','aria-expanded="'+showTip+'"')+'</div>';
 const modelHint=attempts>=2&&!multi?'<br><b>Eredua</b> · '+replies.split('|').join(' '):'';
 const explain=comparison?'<div class="explain" role="status"><div>'+compareText+'<br>«'+comparison+'»<br><b>Eredua</b> · '+replies.split('|').join(' ')+'</div></div>':showTip?'<div class="explain">'+ico('Lightbulb',19)+'<div>'+(invalid?'<strong>Saiatu berriro. </strong>':'')+hint+modelHint+'</div></div>':'';
 let inside='';
 if(multi){
    inside='<div class="answers">'+answerOrder.map((idx,j)=>act('say:'+idx,'<span>'+(j+1)+'</span>'+replies[idx],'opt'+(tried.includes(idx)?' tried':''))).join('')+'</div>'
 }else{
    const chunks=replies.split('|');
    const chosen=selection.map((n,j)=>act('pop:'+j,chunks[n],'chip')).join('');
    inside='<div class="build">'+chosen+chunks.slice(selection.length).map(()=>'<i></i>').join('')+(selection.length?act('undo',ico('Undo2',22),'undo','aria-label="Azken hitza kendu"'):'')+'</div>';
    inside+='<div class="chunks">'+answerOrder.filter(i=>!selection.includes(i)).map(idx=>act('push:'+idx,chunks[idx],'chip')).join('')+'</div>';
    if(selection.length===chunks.length)inside+='<div class="foot">'+act('clear',ico('RotateCcw',17)+'Berriro','soft')+act('check',ico('Check',18)+'Egiaztatu')+'</div>'
 }
 panel.innerHTML='<section class="board talk'+(live?' live':'')+'">'+introBar()+(live&&node().reminder&&!step().compose?'<div class="caseReminder">'+node().reminder+'</div>':'')+speech(line)+ask+inside+explain+'</section>';
 const scroll=panel.firstChild;if(invalid||showTip)scroll.scrollTop=scroll.scrollHeight
}
function wrong(){
 attempts++;invalid=true;showTip=true;usedHelp=true;renderTalk()
}
function accept(){
 if(mode!=='talk')return;
 mode='success';
 if(!usedHelp)score++;else assists++;
 const s=step(),w=s.word,said=Array.isArray(s.replies)?s.replies[0]:s.replies.split('|').join(' ');
 learn(w);const last=index===story().length-1;
 if(live){
   live.log.push({entry:node(),player:role,docs:[]});return receipt()
 }
 if(s.move==='sign')liftState='sign';
 if(s.move==='notice')liftState='broken';
 if(s.move==='pillow')payload='burko';
 if(s.move==='chair')payload='gurpil-aulki';
 if(s.move==='give')payload='';
 panel.innerHTML='<section class="board talk"><div class="correct">'+ico('CircleCheck',24)+said+'</div>'+speech(s.answer)+'<div class="foot">'+act('word:'+w,ico('BookOpen',18)+w+'<span class="tick">'+ico('Check',14)+'</span>','word')+act('next',last?'Amaitu':'Jarraitu')+'</div></section>';
}
function next(){
 if(mode!=='success'||pausedWorld)return;
 if(tour){resumeWalk(true);return}
 if(live){
   if(node().fork)return;
   if(node().paper)return paperStep();
   return proceedLive()
 }
 const s=step();
 const send=(i,to,look)=>{let a=actors[i];walk(a,route(a,to,actors),()=>{if(look)face(a,look)})};
 switch(s.move){
  case 'nurse':following=2;break;
  case 'patient':send(0,[3.16,.19],actors[1]);break;
  case 'notice':if(role===3)send(7,[1.68,-2.36],actors[3]);break;
  case 'repair':send(5,[.41,-2.77],places.lift);break;
  case 'family':send(7,[-4.82,2.95],actors[6]);send(3,[-3.31,2.48],actors[7]);break;
  case 'wait':send(0,[-4.52,2.411],actors[6]);break;
  case 'meet':send(2,[-3.215,2.585],actors[0]);break;
  case 'fixed':liftState='fixed';send(7,[-5.58,-.168],actors[4]);break
 }
 if(index===story().length-1){finish();return}
 index++;mode='map';quest()
}
function finish(){
 const key=topic();prefs.done[key]=max(prefs.done[key]||0,1+score);prefs.episodes[role]=1-episode;save();
 mode='end';panel.innerHTML='';pinInfo=[];pins.replaceChildren();zFactor=1;
 const buttons=story().map(s=>act('recap:'+s.word,ico('Check',16)+s.word,'word')).join('');
 show('Primeran, '+cast[role][0]+'!','<div class="result"><div class="podium">'+portrait(role)+ico('Trophy',60)+'</div><h3>'+visit().name+'</h3><p>Osatutako egoerak · '+story().length+'. '+(assists?'Horietatik '+score+' laguntzarik gabe.':'Denak laguntzarik gabe!')+'</p></div><div class="collection">'+buttons+'</div><div class="overline">'+Object.keys(prefs.done).filter(k=>!k.startsWith('v:')).length+' / '+games+' istorio osatuta</div>'+act('another',ico('Play',19)+routes[role][1-episode].name,'action wide')+act('roles',ico('Users',19)+'Pertsonaia aldatu','soft wide')+act('retry',ico('RotateCcw',17)+'Berriro jokatu','soft wide'),'end')
}

// Gauerdia pasatzean, ez eten martxan dagoen elkarrizketa.
let displayedDay=today();
function refreshCalendar(){
 if(!ready||document.hidden||displayedDay===today())return;
 displayedDay=today();
 if(menu()&&view==='hasiera')showView('hasiera');
 if(sheet.open&&modalKind==='serial')serialShelf(chosenSite)
}
window.addEventListener('focus',refreshCalendar);
document.addEventListener('visibilitychange',refreshCalendar);
setInterval(refreshCalendar,30000);
let modalKind='';
function show(title,html,kind='info'){
 if(tour)tour.release();held.clear();modalKind=kind;sheet.dataset.view=kind;
 sheet.innerHTML='<div class="modalHead"><h2 id="modalHeading">'+title+'</h2>'+square('close','X','Itxi','small')+'</div><div class="inside">'+html+'</div>';
 if(kind==='proof'&&tour?.job===22&&!tour.guided)sheet.insertAdjacentHTML('beforeend','<div class="visitorBar" aria-live="polite">'+tour.visitorStrip()+'</div>');
 if(!sheet.open)sheet.showModal();else sheet.querySelector('button').focus({preventScroll:true})
}
function dismiss(){
 if(modalKind==='retryload'){sheet.close();choose(baseRole);return}
 if(modalKind==='findResult')return findNext();
 sheet.close();if(mode==='end')choose(live?baseRole:role);else if(menu())screen.querySelector('.stMain,h2')?.focus({preventScroll:true})
}
function home(){
 if(live?.adventure&&mode!=='end'){
  show('Abenturatik irten?','<p>Abentura zentro honetan gordeko da. Itzultzean, uneko elkarrizketaren hasieratik jarraituko duzu.</p>'+act('close',ico('Play',17)+'Jokatzen jarraitu','action wide')+act('roles',ico('House',18)+'Hasierara','soft wide'));return
 }
 if(live){
  show('Bisitatik irten?','<p>Bisita hau amaitu gabe geratuko da. Ikasitako hitzak gordeta geratuko dira.</p>'+act('close',ico('Play',17)+'Jokatzen jarraitu','action wide')+act('roles',ico('House',18)+'Hasierara','soft wide'));return
 }
 if(mode==='free'||mode==='find'){choose(role);return}
 show('Istoriotik irten?','<p>Hiztegian bildutako hitzak gordeta geratuko dira. Istorio hau hasieratik hasi beharko duzu berriro.</p>'+act('close',ico('Play',17)+'Jokatzen jarraitu','action wide')+act('roles',ico('House',18)+'Pertsonaietara itzuli','soft wide'))
}
function available(){
 if(role===22){sheet.close();startWalk();return}
 show('Esaldiak eta hiztegia',photo(role)+'<p class="note">Gune bakarreko ariketa laburrak. Ibilbideak eta rol-aldaketak egiteko, aukeratu bisita bat.</p>'+routes[role].map((r,i)=>act('ep:'+i,ico(prefs.done[role+':'+i]?'CircleCheck':'MessagesSquare',23)+'<span><strong>'+r.name+'</strong><small>'+r.story.length+' egoera · '+(prefs.done[role+':'+i]?'Osatuta':'Jokatu gabe')+'</small></span>'+ico('Play',17),'episode')).join('')+act('wander',ico('Compass',20)+'Libre ibili','soft wide')+act('find',ico('MapPin',20)+'Non dago?','action wide'))
}
function help(){
 if(tour?.guided||menu()||run){
  show('Nola jokatu?', '<div class="onboardHelp">'+
   '<p><b>1</b><span>Aukeratu zentroa eta pertsonaia, eta sakatu <strong>Hasi txanda</strong>.</span></p>'+
   '<p><b>2</b><span>Ukitu lurra edo erabili geziak ibiltzeko. Jarraitu puntu horiei banderaraino, eta han hitz egin. Bidean, bildu izarrak: hitz bana dute.</span></p>'+
   '<p><b>3</b><span>Gaur asmatu ez dituzun hitzak beste egun batean landuko dituzu berriro. Amaitutakoan, beste txanda bat egin, libre ibili edo hitzak landu ditzakezu.</span></p></div>'+
   act('close','Ulertu dut','action wide'),'introHelp');return
 }
 const tip=(icon,title,body)=>'<div class="guide">'+ico(icon)+'<div><h3>'+title+'</h3><p>'+body+'</p></div></div>';
 show('Nola jokatu?',tip('Users','Aukeratu nor izan','Aukeratu zentroa eta hasierako rola. «Libre ibili» aukeratuz gero, bidean aurkituko dituzu zereginak. Ukitu lurra ibiltzeko. Norbait hurbiltzen zaizunean, aukeratu «Hitz egin» edo «Geroago». «Espezialitateak» atalean aurkituko dituzu gela bakoitzeko bisitak eta hitzak. Sakatu «Bisita aukeratu» zentroa eta gaia hautatzeko.')+tip('ClipboardCheck','Eneko · Euskara-teknikaria','Aukeratu Eneko eta sakatu Libre ibili. Aztertu gune bakoitzeko kartela eta posterra. Hautatu testu zuzena eta arrazoitu erabakia. Sakatu kontagailua Enekoren koadernoa irekitzeko.')+tip('Repeat','Aldatu rola','Bisitan, ukitu beste pertsonaiaren argazkia edo sakatu R. Esaldia, aurrerapena eta erabakiak gordeko dira. Solaskideak aldatzean, une horretako pertsonaietako baten rola hartuko duzu.')+tip('NotebookPen','Bisitaren egunkaria','Ukitu Bisita botoia elkarrizketak, izapideak eta iturri ofizialak ikusteko. Ospitalearen planoa asmatua da. Sarrerako eskuaren ikurrak pazientearen arretara eramango zaitu.')+
 tip('Footprints','Mugitu mapan','Ukitu lurra ibiltzeko, edo erabili teklatuko geziak. Arrastatu mapa ingurua ikusteko. Sakatu «Joan» edo seinale horia hurrengo solaskidearengana joateko.')+
 tip('MessageCircle','Hitz egin euskaraz','Aukeratu egoerari ondoen dagokion erantzuna edo ordenatu hitzak. Ukitu hitz bat kentzeko. Zalantzarik baduzu, eskatu pista.')+
 tip('BookOpen','Landu hitzak','Ukitu objektuak eta pertsonak. Gela berezietan, ukitu liburuaren ikurra bertako hitzak biltzeko. Hiztegian, Osahitzeko eta OsaBiziko hitzak eta adibideak aurkituko dituzu.')+
 '<p class="note">OsaBizi · Euskara lantzeko fikziozko egoerak dira. Ez da osasun-aholkularitza. Aurrerapena arakatzaile honetan gordetzen da. Ez sartu benetako datu pertsonalik edo osasun-daturik.</p>'+
 (menu()?act('catalog',ico('MapPin',19)+'Bisita aukeratu','action wide')+act('wander',ico('Compass',20)+'Libre ibili','soft wide'):'')+act('motion',ico(still||quiet?'Play':'Eye',18)+(still||quiet?'Mugimendu murriztua':'Mugimendua murriztu'),'soft wide',quiet?'disabled':''),'help')
}
let verbSession;
function showVerbs(){
 show('Osatu esaldia',verbHtml(verbSession,act),'verbs');
 const target=sheet.querySelector('[data-cmd="verbNext"],[data-cmd="verbs"],.opt:not(:disabled)');
 target?.focus({preventScroll:true})
}
let bookTopic='',bookArea='';
const vocabulary=()=>collections[bookTopic]?.[1]||allWords;
const spanish=w=>(aliases[w]&&!['odol-lagin','nortasuna egiaztatu'].includes(w)?'<p class="use">Beste forma bat · '+aliases[w].join(', ')+'</p>':'')+(itzulpenak[w]?'<p class="esLine" lang="es">'+itzulpenak[w]+'</p>':'');
function glossary(){
 const count=seen.size;
 const options=Object.entries(collections).map(([k,[name,items]])=>'<option value="'+k+'" '+(bookTopic===k?'selected':'')+'>'+name+' · '+items.length+'</option>').join('');
 const topics='<select id="topicSelect" aria-label="Hiztegiko gaia"><option value="">Hitz guztiak · '+total()+'</option>'+options+'</select>';
 show('Hiztegia','<div class="lex"><div class="overline">'+ico('BookOpen',18)+' Hiztegia · '+count+' / '+total()+' hitz bilduta</div><div class="progress"><span style="width:'+100*count/total()+'%"></span></div>'+
 topics+'<div class="studyActions">'+act('review',ico('GraduationCap',20)+'Hitzak landu','action')+act('verbs',ico('BookOpen',18)+'Aditzak landu','soft')+'</div>'+
 ((menu()||mode==='end')&&hospitalUnits.some(g=>g.words===collections[bookTopic]?.[1])?act('hospital:'+chosenSite,ico('Hospital',18)+'Ospitaleko egoerak','soft wide'):'')+
 (bookArea?act('area:'+bookArea,ico('ChevronLeft',18)+areas[bookArea][1],'soft wide'):'')+
 '<label class="study">'+ico('Search',19)+'<input type="search" id="searchBox" aria-label="Bilatu hitza" placeholder="Bilatu euskaraz edo gaztelaniaz…" autocomplete="off"></label><ul id="wordList"></ul></div>','book');
 $('topicSelect').onchange=e=>{bookTopic=e.target.value;lookup='';$('searchBox').value='';showList()};
 const input=$('searchBox');input.value=lookup;input.oninput=()=>{lookup=input.value;showList()};showList()
}
function showList(){
 const matches=[...vocabulary()].sort((a,b)=>a.localeCompare(b,'eu')).filter(w=>matchesWord(w,lookup,itzulpenak[w]));
 $('wordList').innerHTML=matches.map(w=>'<li class="'+(seen.has(w)?'seen':'')+'"><details><summary>'+ico(seen.has(w)?'CircleCheck':'BookOpen',20)+w+'</summary><p>'+words[w].d+'</p>'+spanish(w)+(samples[w]?'<p class="use">«'+samples[w]+'»</p>':'')+'</details></li>').join('')||'<p>Ez da hitzik aurkitu.</p>';
 $('wordList').querySelectorAll('details').forEach(el=>el.ontoggle=()=>{
   if(el.open&&el.isConnected&&modalKind==='book'){const key=el.querySelector('summary').textContent.trim();learn(key);el.parentNode.classList.add('seen');el.querySelector('summary').innerHTML=ico('CircleCheck',20)+key;
    sheet.querySelector('.progress>span').style.width=100*seen.size/total()+'%';
    sheet.querySelector('.lex .overline').innerHTML=ico('BookOpen',18)+' Hiztegia · '+seen.size+' / '+total()+' hitz bilduta'}
 })
}
function wordView(w,back='',who=null){
 learn(w);
 show(w,(who!==null?photo(who):'')+'<div class="overline">'+ico('Check',18)+' '+(words[w].source||'Osahitz')+' · Hiztegian gordeta</div><p>'+words[w].d+'</p>'+spanish(w)+(samples[w]?'<p class="use">«'+samples[w]+'»</p>':'')+act(back||'close',ico('Check',19)+ (back?'Itzuli':'Ulertu dut'),'action wide'),'word')
}
function discover(k){
 const obj=places[k];if(!obj||!playing())return;
 wordView(obj.word);
 if(mode==='free')buildPins()
}
let quiz=[],qIdx=0,qOk=0,qOpts=[],qMiss=false,qAnswered=false;
function review(){
 const pool=vocabulary();
 const primary=bookTopic?[...new Set(pool)]:[...seen];
 quiz=shuffle(primary).slice(0,5);
 if(!bookTopic&&quiz.length<5)quiz.push(...shuffle(pool.filter(w=>!seen.has(w))).slice(0,5-quiz.length));
 qIdx=qOk=0;quizCard()
}
function quizCard(){
 if(qIdx>=quiz.length){
  show('Errepasoa osatuta','<div class="result"><div class="podium">'+ico('Medal',56)+'</div><h3>'+qOk+' / '+quiz.length+' lehen saiakeran</h3></div><div class="collection">'+quiz.map(w=>act('quizword:'+w,w,'word')).join('')+'</div>'+act('review',ico('Repeat',19)+'Beste bost hitz','action wide')+act('returnBook',ico('BookOpen',18)+'Hiztegira itzuli','soft wide'));return
 }
 const w=quiz[qIdx];qMiss=qAnswered=false;
 qOpts=shuffle([w,...rivals(w,shuffle([...vocabulary()]),words,allWords)]);
 show('Zein hitz da?','<div class="overline">Errepasoa · '+(qIdx+1)+' / '+quiz.length+'</div><p>'+words[w].d+'</p><div class="answers" style="margin-top:16px">'+qOpts.map((v,i)=>act('quiz:'+i,v,'opt')).join('')+'</div><div id="quizFeed" role="status"></div>','quiz')
}
function answerQuiz(n,el){
 if(qAnswered||!qOpts[n]||el.disabled||!el.isConnected)return;
 const w=quiz[qIdx];
 if(qOpts[n]===w){
   qAnswered=true;learn(w);if(!qMiss)qOk++;
   for(let b of sheet.querySelectorAll('.opt'))b.disabled=true;
   el.style.background='#94f3d9';el.style.opacity=1;
   $('quizFeed').innerHTML='<p class="use">Oso ondo! '+(samples[w]?'«'+samples[w]+'»':'')+'</p>'+act('qnext','Jarraitu','action wide')
 }else{if(!qMiss&&lastPlayed()){const p=lastPlayed();addMiss(prefs.egun,p.site,p.role,today(),w);save()}qMiss=true;el.disabled=true;el.classList.add('tried');$('quizFeed').innerHTML='<div class="explain">Saiatu berriro. '+(samples[w]?'«'+hideWord(samples[w],w)+'»':'')+'</div>'}
 const feedback=$('quizFeed');
 feedback.scrollIntoView({block:'nearest'});
 feedback.querySelector('button')?.focus({preventScroll:true})
}
function doCmd(cmd,el){
 const [op,key]=cmd.split(':'),n=Number(key);
 if(tour&&op==='walkaway'){resumeWalk(mode==='success');return}
 if(tour&&/^w/.test(op)&&op!=='word'){tour.command(op,key);return}

 switch(op){
 case 'centres':case 'zentroak':sheet.close();lobby(live?baseRole:role,'zentroak');break;
 case 'zentroa':{const s=campuses.find(x=>x.code===key);if(s){selectSite(s);lobby(lastRole(s),'fitxa')}break}
 case 'rolak':
 case 'rola':switchRole(n,jobsList.indexOf(n)>jobsList.indexOf(role)?1:-1,'.hsPick[aria-pressed=true]');break;
 case 'aldatu':{const d=key==='next'?1:-1;switchRole(jobsList[(jobsList.indexOf(role)+d+jobsList.length)%jobsList.length],d,'.hsArrow.'+key);break}
 case 'fitxa':sheet.close();lobby(live?baseRole:role,'fitxa');break;
 case 'hasiera':sheet.close();lobby(live?baseRole:role);break;
 case 'jarraitu':{const last=lastPlayed();if(last){selectSite(last.site);role=baseRole=last.role;startShift()}break}
 case 'txanda':startShift();break;
 case 'extra':startShift(true);break;
 case 'libre':sheet.close();startWalk(run?run.role:live?baseRole:role);break;
 case 'landu':bookArea=bookTopic='';review();break;
 case 'plano':openPlan();break;
 case 'egunkaria':show('Egunkaria',diaryHtml(kit,context()),'diary');break;
 case 'esaldiak':phrases();break;
 case 'itzuli':el.nextElementSibling.hidden=false;el.remove();break;
 case 'hitza':case 'lagungarri':wordView(key,sheet.open&&modalKind==='diary'?'egunkaria':'');break;
 case 'featured':areaVisits(local?'blood':'bay');break;
 case 'options':options();break;
 case 'toFree':
  sheet.close();
  if(tour?.guided){tour.free();if(live)resumeWalk(mode==='success')}
  break;
 case 'eneko':local=key==='ap';if(chosenSite!=='out')selectSite(visitSite(chosenSite));startWalk(22);break;
 case 'fresh':if(sheet.open&&modalKind==='catalogue'){
   const allowed=catalogue.filter(v=>compatible(v,centre(chosenSite))&&v.id!==live?.id);
   const list=allowed.filter(v=>v.start.includes(baseRole));
   startLive(shuffle(list.length?list:allowed)[0].id);
 }else startLive();break;
 case 'admin':case 'catalog':{
   const ap=key?key==='ap':local;
   const site=ap===(centre(chosenSite).kind==='ap')?chosenSite:ap?centre(prefs.lastAP).key:'tx';
   browse(site,op==='admin'?'admin':'all');break
 }

 case 'adventures':adventureShelf();break;
 case 'advSite':adventureShelf(key);break;
 case 'serial':serialShelf();break;
 case 'srSite':serialShelf(key);break;
 case 'follow':startLive(key,true);break;
 case 'recover':{
   const [id,path]=key.split('-');
   if(schedule(prefs.serial,centre(chosenSite),id,Number(path),prefs.adventures['last/'+id]===1?1:0,today(),true))save();
   serialShelf(chosenSite);break
 }
 case 'round':{
   const g=findSeries(key);if(!g)break;
   show(g.name,'<p>Bi abenturak hasieratik jokatu ahal izango dituzu. Lortutako amaierak gordeko dira.</p>'+
    act('confirmRound:'+key,ico('Repeat',19)+'Ibilbide berria hasi','action wide')+
    act('srSite:'+chosenSite,'Atzera','soft wide'));break
 }
 case 'confirmRound':if(newRound(prefs.serial,centre(chosenSite),key,today()))save();serialShelf(chosenSite);break;
 case 'filter':browse(chosenSite,key);break;
 case 'hospital':hospitalMenu(key);break;
 case 'hospitalWords':{
  const group=hospitalUnits[n];if(!group)break;
  bookArea='';bookTopic=unitKey(group.words[0]);lookup='';glossary();break
 }
 case 'case':startLive(key);break;
 case 'flip':flip();break;
 case 'log':journal();break;
 case 'form':paperAnswer(n);break;
 case 'paperNext':if(mode==='paper'&&paper.ok){mode='transition';paperStep(paper.i+1)}break;
 case 'decide':decide(n);break;
 case 'practice':if(live){sheet.close();choose(baseRole)}available();break;
 case 'loadagain':sheet.close();goRoom(index===0);break;
 case 'roles':sheet.close();choose(live?baseRole:role);break;
 case 'home':home();break;
 case 'close':dismiss();break;
 case 'stories':available();break;
 case 'help':help();break;
 case 'motion':still=!still;help();break;
 case 'areas':openAreas(key?key==='ap':local);break;
 case 'area':areaVisits(key);break;
 case 'changeUnit':changeUnit(key);break;
 case 'unit':chosenSite=key;areaVisits(el.dataset.area);break;
 case 'skip':fastForward();break;
 case 'fromLog':wordView(key,'resumeLog');break;
 case 'resumeLog':journal(mode==='end');break;
 case 'book':bookArea='';bookTopic=live?.hospital?unitKey(node().word):live?(areas[node().room]?node().room:live.area||(['rights','desk','forms','localForms','localDesk'].includes(node().room)?'admin':'')):'';lookup='';glossary();break;
 case 'areaBook':bookArea=bookTopic=key;lookup='';glossary();break;
 case 'returnBook':glossary();break;
 case 'verbs':verbSession=verbRound(shuffle);showVerbs();break;
 case 'verb':if(modalKind==='verbs'&&el.isConnected&&answerVerb(verbSession,n))showVerbs();break;
 case 'verbNext':if(modalKind==='verbs'&&el.isConnected&&advanceVerb(verbSession))showVerbs();break;
 case 'review':review();break;
 case 'quiz':answerQuiz(n,el);break;
 case 'qnext':if(qAnswered){qAnswered=false;qIdx++;quizCard()}break;
 case 'quizword':wordView(key,'quizend');break;
 case 'quizend':quizCard();break;
 case 'ep':sheet.close();episode=n;begin();break;
 case 'wander':sheet.close();startWalk();break;
 case 'find':beginFind();break;
 case 'findspot':findSpot(key);break;
 case 'clue':clue();break;
 case 'findnext':findNext();break;
 case 'word':wordView(key);break;
 case 'collect':el.dataset.seen='true';wordView(key);break;
 case 'recap':wordView(key,'finished');break;
 case 'finished':finish();break;
 case 'another':sheet.close();episode=1-episode;begin();break;
 case 'retry':sheet.close();begin();break;
 case 'zoom':zFactor=zFactor===1?1.57:1;pan.x=pan.y=0;header();break;
 case 'go':travel();break;
 case 'object':discover(key);break;
 case 'say':if(live?.egun){sayTurn(n);break}
   if(mode!=='talk'||!Array.isArray(step().replies)||tried.includes(n)||!answerOrder.includes(n))break;
   if(!n)accept();else{tried.push(n);wrong()}break;
 case 'hint':showTip=!showTip;usedHelp=true;renderTalk();break;
 case 'push':if(mode!=='talk')break;if(live?.egun){if(!turn.placed.includes(n)&&turn.placed.length<turn.own.length){turn.placed.push(n);placeTurn()}break}
   if(!selection.includes(n))selection.push(n);invalid=false;renderTalk();break;
 case 'pop':if(live?.egun){turn.placed.splice(n,1);renderTurn();break}
   selection.splice(n,1);invalid=false;renderTalk();break;
 case 'clear':selection=[];invalid=false;renderTalk();break;
 case 'undo':if(live?.egun){turn.placed.pop();renderTurn();break}
   selection.pop();invalid=false;renderTalk();break;
 case 'check':{
   if(mode!=='talk'||live?.egun||Array.isArray(step().replies))break;
   const a=step().replies.split('|');
   if(selection.length!==a.length)break;
   const built=selection.map(i=>a[i]),result=assessOrder(a,built);
   if(result==='ok'||result==='variant')accept();
   else if(result==='compare'){comparison=built.join(' ');selection=[];renderTalk()}
   else{comparison='';wrong()}
   break
 }
 case 'next':if(!pausedWorld)next();break;
 }
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button[data-cmd]');if(!el||el.disabled||!el.isConnected||(sheet.open&&!sheet.contains(el)))return;
 doCmd(el.dataset.cmd,el)
});
sheet.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
sheet.addEventListener('click',e=>{if(e.target===sheet){const r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()}});
function stopAuto(){
 const a=me();a.steps=[];a.arrive=null;a.walk=-1;
 if(walking){walking=false;const b=panel.querySelector('[data-cmd=go]');if(b){b.innerHTML=ico('Footprints',21)+'Joan';b.disabled=false}}
}
// Short corridor conversations can be opened without abandoning the active visit.
const smallTalk={
 6:[['Egun on!','Egun on! Aulki hau libre dago?','Bai, noski. Nahi baduzu, eser zaitez.','aulki'],['Barkatu…','Zertan lagun diezazuket?','Ez dut entzun noren txanda den.','txanda']],
 7:[['Kaixo!','Norbaiten zain zaude?','Bai, lagun baten zain nago.','itxaron'],['Barkatu…','Bai, esan.','Eskerrik asko. Irteeraren bila nabil.','korridore']],
 3:[['Ondo izan!','Mila esker!','Ez horregatik.','lagundu'],['Egun on!','Nor zara?','Jon naiz, zeladorea.','zeladore']]
};
function encounter(id){
 const a=actors[id],e=smallTalk[id][a.greeting||0];
 show(cast[id][0]+' · '+occupation(id),'<div class="speech">'+portrait(id)+'<p>«'+e[0]+'»</p></div><p class="use">'+cast[role][0]+' · '+e[1]+'</p><p>'+cast[id][0]+' · '+e[2]+'</p>'+act('word:'+e[3],ico('BookOpen',18)+e[3],'soft wide')+act('close',ico('Play',17)+'Bisitan jarraitu','action wide'));
}
let currentGreeting=null;
function greet(){
 currentGreeting=null;
 if(!live||mode!=='map'||walking||reduced()||['atarian','etxean','zerbitzuak'].includes(stage.room))return;
 const moment=time%8;
 if(moment<1.6||moment>5.8)return;
 const turn=Math.floor(time/8);
 const opts=[6,7,3].filter(id=>!(node().family&&id===7)&&!actors[id].absent&&!node().people.includes(id));
 if(!opts.length)return;
 const c=stage.c,limit=panel.getBoundingClientRect().top;
 const avoid=node().people.map(id=>stage.point(actors[id].x,1.77,actors[id].z));
 for(let k=0;k<opts.length;k++){
  const id=opts[(turn+k)%opts.length],a=actors[id];
  const [x,y]=stage.point(a.x,2.25,a.z);
  if(x<77||y<118||x>stage.w-77||y>limit-8||avoid.some(([u,v])=>Math.abs(u-x)<stage.scale*.7+82&&Math.abs(v-y)<stage.scale*1.6+36))continue;
  a.greeting=Math.floor(turn/2)%2;
  const line=smallTalk[id][a.greeting][0];
  c.save();c.globalAlpha=Math.min(1,(moment-1.6)*3,(5.8-moment)*3);
  c.font='700 14px Nunito';const wid=c.measureText(line).width+24;currentGreeting={x,y,wid,id};
  c.fillStyle='#15394b55';c.beginPath();c.roundRect(x-wid/2,y-26,wid,30,12);c.fill();
  c.fillStyle='#fffef9';c.beginPath();c.roundRect(x-wid/2,y-29,wid,30,12);c.fill();
  c.beginPath();c.moveTo(x-6,y);c.lineTo(x,y+7);c.lineTo(x+6,y);c.fill();
  c.fillStyle='#185269';c.textAlign='center';c.fillText(line,x,y-9);c.restore();
  break
 }
}

function clickMap(x,y){
 if(mode==='roam'){tour.click(x,y);return}
 if(pausedWorld||(live&&walking))return;
 if(arrival()<1){arrivalAt=0;return}
 if(live&&mode==='map'&&currentGreeting&&Math.abs(currentGreeting.x-x)<currentGreeting.wid/2+6&&Math.abs(currentGreeting.y-14-y)<22)return encounter(currentGreeting.id);
 if(mode==='find'){
   const closest=markers.map(k=>{const t=places[k];const [u,v]=stage.point(t.x,t.y,t.z);return [k,hypot(u-x,v-y)]}).sort((a,b)=>a[1]-b[1])[0];
   if(closest[1]<max(32,stage.scale*.89))findSpot(closest[0]);return
 }
 if(!menu()&&!playing())return;
 const dist=(t,h)=>{const [cx,cy]=stage.point(t.x,h,t.z);return hypot(x-cx,y-cy)/stage.scale};
 const hits=onFloor(actors).filter(a=>{let [cx,cy]=stage.point(a.x,1.04,a.z);return abs(x-cx)<stage.scale*.61&&abs(y-cy)<stage.scale*1.03}).sort((a,b)=>dist(a,1.17)-dist(b,1.17));
 const closest=hits[0];
 if(menu())return;
 if(mode==='map'){
   const k=step().to,t=currentTarget();
   if(closest===t||(typeof k==='string'&&dist(t,t.y)<.96)){travel();return}
 }
 if(closest){
   const id=closest.id;

   if(live&&!['atarian','etxean','zerbitzuak'].includes(stage.room)&&smallTalk[id]&&!(node().family&&id===7)&&!node().people.includes(id))return encounter(id);
   wordView(jobs[id],'',id);return
 }
 const p=Object.entries(places).map(([k,t])=>[k,dist({...t,x:t.x*visitHand()},t.y)]).sort((a,b)=>a[1]-b[1])[0];
 if((!live||stage.room==='ospitalea'||(stage.room==='auzoa'&&!['lift','bed','cart','consult'].includes(p[0])))&&p[1]<.69&&p[0]!=='hallway'&&p[0]!=='rug'){discover(p[0]);return}
 let goal=stage.floor(x,y);
 if(goal[0]<-10.4||goal[0]>10.4||goal[1]<-4.9||goal[1]>5.2){notify('Ukitu lurra');return}
 if(mode==='map'&&hypot(currentTarget().x-goal[0],currentTarget().z-goal[1])<1.17){travel();return}
 stopAuto();pan.x=pan.y=0;
 walk(me(),route(me(),goal,onFloor(actors)),()=>{
  if(mode==='map'&&hypot(me().x-currentTarget().x,me().z-currentTarget().z)<1.9)travel()
 })
}
let down=null;
world.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||sheet.open)return;
 down={id:e.pointerId,x:e.clientX,y:e.clientY,u:tour?tour.drift[0]:pan.x,v:tour?tour.drift[1]:pan.y,drag:false};world.setPointerCapture(e.pointerId);
 // Txandan, hatza sakatuta edukiz gero, pertsonaia hatzaren atzetik doa.
 if(mode==='roam'&&run){const d=down;d.hold=setTimeout(()=>{if(down===d&&mode==='roam'){d.drag=true;tour.lead(d.at?.[0]??d.x,d.at?.[1]??d.y)}},190)}
});
world.addEventListener('pointermove',e=>{
 if(!down||e.pointerId!==down.id||(!playing()&&mode!=='roam'))return;
 const dx=e.clientX-down.x,dy=e.clientY-down.y;down.at=[e.clientX,e.clientY];
 if(hypot(dx,dy)>8)down.drag=true;
 if(down.drag){
   if(mode==='roam'&&run){tour.lead(e.clientX,e.clientY);return}
   if(mode==='roam'){tour.pan(down.u-dx/stage.scale,down.v-dy/stage.scale);return}
   const p=project(me().x,1.08,me().z);
   pan.x=clamp(down.u-dx/stage.scale,-10-p[0],10-p[0]);pan.y=clamp(down.v-dy/stage.scale,-5,4.35)
 }
});
world.addEventListener('pointerup',e=>{if(down&&down.id===e.pointerId){clearTimeout(down.hold);if(!down.drag)clickMap(e.clientX,e.clientY);else if(run)tour?.lead();down=null}});
world.addEventListener('pointercancel',()=>{clearTimeout(down?.hold);if(run)tour?.lead();down=null});
const keys={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};
window.addEventListener('keydown',e=>{
 // Pantailetan, atzera egiteko ez da eszena kargatu arte itxaron behar.
 if(e.key==='Escape'&&!sheet.open&&ready&&!screen.hidden){
  if(view==='hasiera')options();else (screen.querySelector('.scHead .round')||screen.querySelector('[data-cmd=hasiera]'))?.click();return
 }
 if(view==='fitxa'&&!sheet.open&&!e.repeat&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();doCmd('aldatu:'+(e.key==='ArrowRight'?'next':'prev'));return}
 if(pausedWorld||sheet.open||!ready||e.altKey||e.ctrlKey||e.metaKey)return;
 const key=e.key;
 if(mode==='roam'){tour.keyboard(e);return}
 if(tour&&key==='Escape'){
  if(tour.guided)options();else resumeWalk(mode==='success');
  return
 }
 if(live&&key.toLowerCase()==='r'&&!e.repeat){flip();return}
 if(mode==='paper'&&!e.repeat&&/^[123]$/.test(key)){paperAnswer(paper.order[+key-1]);return}
 if(live&&walking)return;
 if(key==='Escape'){if(run||menu())options();else home();return}
 if(playing()&&Object.hasOwn(keys,key)){arrivalAt=0;e.preventDefault();held.add(key);return}
 if(e.repeat)return;
 if(mode==='find'&&/^[123]$/.test(key)){findSpot(markers[+key-1]);return}
 if(mode==='talk'&&/^[1-9]$/.test(key)){
  const el=panel.querySelectorAll('.opt,.chunks .chip')[+key-1];el?.click();return
 }
 if(key==='Enter'&&document.activeElement?.tagName!=='BUTTON'){
   // The same key press must not also activate the button a dialog focuses.
   e.preventDefault();
   if(menu())screen.querySelector('.stMain,.fxGo .go,.enNext .go')?.click();else if(mode==='map')travel();else if(mode==='success')next();else if(mode==='talk')panel.querySelector('[data-cmd=check]')?.click()
 }
});
window.addEventListener('keyup',e=>held.delete(e.key.length===1?e.key.toLowerCase():e.key));
window.addEventListener('blur',()=>{held.clear();tour?.release()});
function manual(dt){
 const a=me();if(!playing()||!held.size)return;
 let xx=0,yy=0;for(let key of held){xx+=keys[key][0];yy+=keys[key][1]}
 const d=hypot(xx,yy);if(!d)return;
 if(a.steps.length)stopAuto();
 pan.x=pan.y=0;
 const r=-PI/8,dx=(xx*cos(r)+yy*sin(r))/d,dz=(yy*cos(r)-xx*sin(r))/d;
 const tx=a.x+dt*dx*3.94,tz=a.z+dt*dz*3.94;
 if(walkable(tx,a.z))a.x=tx;if(walkable(a.x,tz))a.z=tz;
 a.walk=(max(0,a.walk)+dt*2.35)%1;a.yaw=Math.atan2(dx,dz);
 if(mode==='map'&&hypot(a.x-currentTarget().x,a.z-currentTarget().z)<1.44){held.clear();travel()}
}
function effects(c){
 if(tour){tour.paint(c);return}
 const s=stage.scale;
 if(live&&stage.room==='odola'&&(node().ticket||live.ticket)){
   const [x,y]=stage.point(-4.966,1.756,-3.976);
   c.save();c.transform(.92388*s,-.19993*s,0,.85264*s,x,y);
   c.fillStyle='#113544';c.beginPath();c.roundRect(-1.27,-.488,2.54,.976,.06);c.fill();
   c.fillStyle='#9fffe3';c.scale(.01,.01);c.font='bold 81px Nunito';c.textAlign='center';c.textBaseline='middle';
   c.fillText((node().ticket||live.ticket).split('').join(' '),0,3);c.restore();
 }
 if(live&&stage.room==='atarian'&&ambulance.naturalWidth&&(live.id!=='ride'||index>0)){
   const t=arrival(),vx=-4.95+14.4*(1-t)**2.1,[x,y]=stage.point(vx,0,0);
   c.save();c.translate(x,y);c.rotate(-.212);
   const sh=c.createRadialGradient(0,0,0,0,0,1);
   sh.addColorStop(0,'#0c294d9c');sh.addColorStop(.71,'#16334e78');sh.addColorStop(1,'#21304000');
   c.scale(3.84*s,.937*s);c.fillStyle=sh;c.fillRect(-1,-1,2,2);c.restore();
   c.save();c.imageSmoothingQuality='high';
   c.drawImage(ambulance,x-340*s/75,y-320*s/75,680*s/75,500*s/75);c.restore();
   if(t<1){
    const [u,v]=stage.point(vx-2.18,2.95,.49),r=s*(.64+.16*sin(10*t));
    const glow=c.createRadialGradient(u,v,0,u,v,r);
    glow.addColorStop(0,'#f2ffffe3');glow.addColorStop(.32,'#24b1ff77');glow.addColorStop(1,'#0084ff00');
    c.save();c.fillStyle=glow;c.fillRect(u-r,v-r,2*r,2*r);c.restore()
   }
 }
 if(liftState){
  const [x,y]=stage.point(.11,1.46,-3.84);
  c.save();c.translate(x,y);c.rotate(-.207);
  c.fillStyle=liftState==='fixed'?'#009e7f':'#e96a24';
  const text=liftState==='fixed'?'MARTXAN':liftState==='sign'?'EZ ERABILI':'!';
  const width=liftState==='broken'?.46:1.55;
  c.lineWidth=.042*s;c.strokeStyle='#fff';c.lineJoin='round';c.beginPath();
  c.roundRect(-s*width/2,-.223*s,s*width,.446*s,.065*s);c.fill();c.stroke();
  c.fillStyle='#fff';c.font='bold '+max(9,s*(liftState==='broken'?.335:.203))+'px Nunito';c.textAlign='center';c.textBaseline='middle';c.fillText(text,0,0);c.restore()
 }
 if(playing()&&me().steps.length){
   const [x,z]=me().steps.at(-1),[u,v]=stage.point(x,.025,z);
   c.beginPath();c.ellipse(u,v,s*.38,s*.18,0,0,2*PI);c.strokeStyle='#008f82';c.lineWidth=3;c.stroke()
 }
}
let last=0;
const meter=new URLSearchParams(location.search).get('fps')==='1'?document.createElement('output'):null;
let statistics=[],sampleAt=0;
if(meter){meter.className='frameMeter';meter.setAttribute('aria-hidden','true');document.body.append(meter)}
function sample(stamp,gap){
 if(!gap||!stage.room)return;
 statistics.push(gap);
 if(stamp-sampleAt<1500)return;
 const elapsed=statistics.reduce((a,b)=>a+b,0),fps=1000*statistics.length/elapsed;
 const p95=statistics.sort((a,b)=>a-b)[Math.floor(statistics.length*.95)];
 meter.textContent=Math.round(fps)+' FPS · p95 '+p95.toFixed(1)+' ms · '+(stage.worker?'paraleloan':'zuzenean');
 statistics=[];sampleAt=stamp
}
// On some mobile WebViews display callbacks stall for a second even
// in a visible tab. Only support active walks during such a stall. Keep
// the optional FPS display tied to the actual display callbacks.
let displayAt=0,backupTimer;
function visibleWalk(){
 return !document.hidden&&!pausedWorld&&mode==='roam'&&tour?.manualMode()&&(!sheet.open||tour.reviewing)
}
function supportWalk(){
 if(document.hidden)return;
 const t=performance.now(),stalled=t-displayAt>=96;
 if(stalled&&visibleWalk()&&t-last>=24)frame(t);
 backupTimer=setTimeout(supportWalk,stalled&&visibleWalk()?33:96)
}
document.addEventListener('visibilitychange',()=>{
 last=displayAt=0;statistics=[];clearTimeout(backupTimer);
 if(!document.hidden&&ready)backupTimer=setTimeout(supportWalk,96)
});
function animate(){
 requestAnimationFrame(animate);
 const stamp=performance.now();
 if(meter&&last&&displayAt&&!document.hidden)sample(stamp,stamp-displayAt);
 displayAt=stamp;
 if(!last||stamp-last>3)frame(stamp)
}
function frame(stamp){
 if(document.hidden||pausedWorld||menu()&&view&&view!=='hasiera'||sheet.open&&!(mode==='roam'&&tour?.reviewing)&&!(mode==='end'&&actors.some(a=>a.steps.length))){last=0;return}
 // Advance on every display refresh. Avoid counting time in another tab,
 // a loading scene or a long browser stall as one enormous stride.
 const gap=last?stamp-last:0;
 last=stamp;
 const dt=gap>0?min(.042,gap/1000):1/60;
 time+=dt;
 if(mode==='roam'){tour.draw(dt,time);return}
 if(!held.size&&!me().steps.length)me().walk=-1;
 manual(min(.058,dt));
 if(live&&!tour)activity(actors,dt,reduced());
 if(!tour)for(const a of actors)easeWalk(a,dt,a.drift?(reduced()?0:a.speed):a.id===role?4.15:2.08);
 camera(dt);stage.render(arrival()<1?[]:onFloor(actors),role,time,reduced(),effects);if(!tour){greet();refreshPins()}
 if(payload&&playing()){
   const [x,y]=stage.point(me().x,1.66,me().z);
   const c=stage.c;c.save();c.translate(x+stage.scale*.48,y);c.font='bold 14px Nunito';
   const label=payload==='burko'?'Burkoa':'Gurpil-aulkia',width=c.measureText(label).width+20;
   c.fillStyle='#164956';c.beginPath();c.roundRect(0,-17,width,31,11);c.fill();c.fillStyle='#fff';c.fillText(label,10,3);c.restore()
 }
}
window.addEventListener('resize',()=>{stage.resize();cameraJump=true});
try{
 const params=new URLSearchParams(location.search);
 const name=params.get('jokatu')?.toLowerCase();
 const launch=campuses.find(s=>s.code===params.get('zentroa'));
 if(launch)selectSite(launch);
 else local=params.has('lekua')?params.get('lekua')==='auzoa':!!prefs.lastClinic;
 stage.site=activeSite();stage.showcase=true;stage.team(stage.site.index);
 await Promise.all([stage.load(),document.fonts.ready]);
 const direct=jobsList.find(id=>[cast[id][0],original[id][0]].some(n=>n.toLowerCase()===name));
 const lana=params.get('lana')||'';
 if(direct!==undefined&&lana&&!['laburra','txanda'].includes(lana)){
  startWalk(direct,lana)
 }else{
  const last=lastPlayed();
  if(direct===undefined&&last&&!launch&&!params.has('lekua'))selectSite(last.site);
  if(lana==='laburra')selectSite(campuses.find(s=>s.code==='tx'));
  choose(direct??(launch?2:last?.role??2),undefined,direct!==undefined?'fitxa':launch?'fitxa':'hasiera');
  camera(1);if(!pausedWorld)stage.render(onFloor(actors),role,0,true,effects);$('loading').hidden=true
 }
 ready=true;requestAnimationFrame(animate);
 if(menu()&&view==='hasiera'&&params.get('atal')==='ospitalea')hospitalMenu();
 if(!document.hidden)backupTimer=setTimeout(supportWalk,96)
}catch(e){
 $('loading').innerHTML='<strong>Ezin izan da ospitalea ireki.</strong><button class="action" id="reload">Saiatu berriro</button>';
 $('reload').onclick=()=>location.reload();console.error(e)
}

