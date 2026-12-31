import {campuses,colors,emblem} from './zentroak.mjs';
import {centre} from './centres.mjs';
import {cast} from './actors.mjs';
import {leadName,roleIds} from './izenak.mjs';
import {readRoute} from './bidea.mjs';
import {levels,strengths,strengthOf,levelOf,todayPlan,isDone,open,estimate,streak,dateOf,rowOf,combo} from './eguna.mjs';

// Pantaila nagusiak: hasiera, zentroa, rola, fitxa eta itxiera.
// Izen guztiak taldeak.mjs taulatik datoz (izenak.mjs bidez).
export const jobNames={22:'Euskara-teknikaria',0:'Pazientea',1:'Medikua',2:'Erizaina',3:'Zeladorea',4:'Harrera',5:'Mantentzea'};
const jobIcons={22:'GraduationCap',0:'HandHeart',1:'Stethoscope',2:'Heart',3:'PersonStanding',4:'Users',5:'Wrench'};
const minutes=s=>Math.max(1,Math.round(s/60));
export const clockText=s=>s<60?Math.round(s)+' s':Math.floor(s/60)+' min'+(Math.round(s%60)?' '+Math.round(s%60)+' s':'');
const days=n=>n+' egun jarraian';
const flame='<svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 1c1 5 6 7 6 13a7 7 0 0 1-14 0c0-3 1.6-5 3-6 0 2 1 3 2 3 1-3 0-6 3-10Z"/></svg>';
const head=(title,sub,back)=>'<header class="scHead"><button class="round" data-cmd="'+back+'" aria-label="Atzera"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg></button><div><h2 tabindex="-1">'+title+'</h2>'+(sub?'<p>'+sub+'</p>':'')+'</div></header>';
const nine=n=>'<span class="nine" role="img" aria-label="'+n+' / 9 zeregin">'+Array.from({length:9},(_,i)=>'<i'+(i<n?' class="on"':'')+'></i>').join('')+'</span>';

const laps=n=>n?'<span class="laps" title="Osatutako itzuliak: '+n+'">★ '+n+'</span>':'';
export function startHtml({act,ico},{last,state,memory,day}){
 const n=streak(state,day);
 let main;
 if(last){
  const {site,role}=last,p=combo(state,site,role).plan,today=p?.day===day?p.tasks.filter(t=>t.done).length:0;
  main=act('jarraitu','<b>'+ico('Play',26)+'Jarraitu</b><small>'+leadName(site,role)+' · '+jobNames[role]+' · '+site.name+'</small>','go stMain')+
   '<p class="stToday">'+(today===3?ico('CircleCheck',17)+'Gaurko txanda osatuta':'Gaurko txanda · '+today+' / 3')+'</p>'+
   act('zentroak',ico('Repeat',18)+'Aldatu zentroa edo rola','soft')
 }else main=act('zentroak','<b>'+ico('Play',26)+'Hasi</b>','go stMain');
 return '<div class="stLogo"><img src="art/mark.svg" alt=""><h1>Osa<span>Bizi</span></h1><p>Osasuna euskaraz</p></div>'+
  '<div class="stCard"><p class="stLine">'+(last&&n?'<span class="streak">'+flame+days(n)+'</span>':'Osasun-arloko euskara, jolasean. Egunean hiru zeregin, bost minutu baino gutxiago.')+'</p>'+main+'</div>'
}
export function centresHtml({act,ico},{memory,current}){
 const card=s=>{
  const played=roleIds.map(r=>[r,readRoute(memory,s,r)]).filter(([,x])=>x.n||x.round);
  return act('zentroa:'+s.code,'<img src="art/eraikinak/'+s.code+'.webp" width="100" height="70" alt="" decoding="async"><span><strong>'+s.name+'</strong>'+
   (played.length?'<small class="played">'+played.map(([r,x])=>'<em>'+leadName(s,r)+' '+x.n+'/9'+(x.round?' ★':'')+'</em>').join('')+'</small>':'<small>'+centre(s.key).address+'</small>')+'</span>'+(s===current?ico('Check',19):''),'ctCard','style="'+colors(s)+'"'+(s===current?' aria-current="true"':''))
 };
 const group=(name,ap)=>'<section><h3>'+name+' <small>'+campuses.filter(s=>s.clinic===ap).length+'</small></h3><div class="ctGrid">'+campuses.filter(s=>s.clinic===ap).map(card).join('')+'</div></section>';
 return head('Aukeratu zentroa','Zentro bakoitzak bere jendea eta bere zereginak ditu.','hasiera')+'<div class="scBody">'+group('Osasun-zentroak',true)+group('Ospitaleak',false)+
  '<p class="note">Jokorako asmatutako espazioak eta egoerak dira. Ez erabili benetako zentroetan orientatzeko.</p></div>'
}
export function rolesHtml({act,ico,picture},{site,memory,state,day}){
 const card=r=>{
  const {n,round}=readRoute(memory,site,r),p=combo(state,site,r).plan,done=p?.day===day&&isDone(p);
  return act('rola:'+r,'<span class="rlPhoto" style="--tone:#'+cast[r][6]+'"><img alt="" src="'+picture(r)+'"></span><span class="rlName"><strong>'+leadName(site,r)+'</strong><small>'+jobNames[r]+laps(round)+'</small></span>'+nine(n)+(done?'<span class="rlDone" title="Gaurko txanda osatuta">'+ico('Check',16)+'</span>':''),'rlCard','aria-label="'+leadName(site,r)+' · '+jobNames[r]+' · '+n+' / 9'+(done?' · Gaurko txanda osatuta':'')+'"')
 };
 return head(site.name,'Nor izan nahi duzu gaur?','zentroak')+'<div class="scBody"><div class="rlGrid">'+roleIds.map(card).join('')+'</div></div>'
}
function taskRows({ico},site,role,memory,state,plan){
 const level=levelOf(state,site,role),list=strengths(role);
 return plan.tasks.map((t,i)=>{
  const o=open(site,role,memory,t),secs=estimate(site,role,memory,t,level);
  const title=o.title||(o.who===undefined?'':cast[o.who][0])+' · '+o.place;
  const small=o.type==='visit'?o.place:o.type==='practice'?o.place:list[o.strength]?.name||o.place;
  return '<li class="'+(t.done?'done':'')+'"><i>'+(t.done?ico('Check',16):i+1)+'</i><span><strong>'+title+'</strong><small>'+small+'</small></span><b>'+minutes(secs)+' min</b></li>'
 }).join('')
}
export const planTime=(site,role,memory,state,plan)=>plan.tasks.reduce((n,t)=>n+estimate(site,role,memory,t,levelOf(state,site,role)),0);
export function cardHtml(kit,{site,role,memory,state,day,seen}){
 const {act,ico}=kit,plan=todayPlan(state,memory,site,role,day),level=levelOf(state,site,role),n=readRoute(memory,site,role).n;
 const left=plan.tasks.filter(t=>!t.done),done=!left.length;
 const inUse=new Set(plan.tasks.flatMap(t=>open(site,role,memory,t).entries.map(e=>strengthOf(role,e))));
 const strong=strengths(role).map((s,i)=>{
  const k=s.words.filter(w=>seen.has(w)).length;
  return '<li'+(inUse.has(i)?' class="focus"':'')+'><span><strong>'+s.name+(inUse.has(i)?'<em>gaur</em>':'')+'</strong><small>'+k+' / '+s.words.length+' hitz</small></span><u><i style="width:'+Math.round(100*k/s.words.length)+'%"></i></u></li>'
 }).join('');
 return head('','','rolak')+'<div class="fxStage" aria-hidden="true"></div>'+
 '<div class="fxPanel" style="'+colors(site)+'"><div class="fxScroll"><div class="fxName"><div><h2 tabindex="-1">'+leadName(site,role)+'</h2><p>'+ico(jobIcons[role],18)+jobNames[role]+'</p></div>'+
  '<span class="fxSite">'+emblem(site)+site.name+'</span></div>'+
  '<section class="fxLv"><h3>Euskara maila</h3><div class="fxLevels" role="group" aria-label="Euskara maila">'+levels.map(([a],i)=>act('maila:'+i,a,'','aria-pressed="'+(i===level)+'"')).join('')+'</div><p class="fxHint">'+levels[level][1]+'.</p></section>'+
  '<section><h3>Indarguneak</h3><ul class="fxStrong">'+strong+'</ul></section>'+
  '<section><h3>Zentro honetako aurrerapena'+laps(readRoute(memory,site,role).round)+' <b>'+n+' / 9</b></h3>'+nine(n)+'</section>'+
  '<section class="fxDay"><h3>Gaurko txanda <b>'+(done?'osatuta':minutes(planTime(site,role,memory,state,{tasks:left}))+' min inguru')+'</b></h3><ol class="fxTasks">'+taskRows(kit,site,role,memory,state,plan)+'</ol></section></div>'+
  '<div class="fxGo">'+(done?act('extra',ico('Play',24)+'Beste txanda bat','go'):act('txanda',ico('Play',24)+(left.length<3?'Jarraitu txanda':'Hasi txanda'),'go'))+'</div></div>'
}
export function endHtml(kit,{site,role,memory,state,day,plan}){
 const {act,ico}=kit,row=rowOf(state,site,role,plan)||{words:[],miss:[],secs:0},n=readRoute(memory,site,role).n,s=streak(state,day);
 // Huts egindako hitza ez da oraindik ikasia: zerrenda batean bakarrik.
 const learned=row.words.filter(w=>!row.miss.includes(w));
 const chips=(list,cls)=>'<div class="collection">'+list.map(w=>act('hitza:'+w,w,'word '+cls)).join('')+'</div>';
 return '<div class="enTop" style="'+colors(site)+'"><img alt="" src="'+kit.picture(role)+'"><div><h2 tabindex="-1">'+(plan.x?'Ordu extra osatuta!':'Gaurko txanda osatuta!')+'</h2><p>'+leadName(site,role)+' · '+jobNames[role]+' · '+site.name+'</p></div></div>'+
 '<div class="scBody enBody"><ul class="enStats"><li><b>'+flame+s+'</b><small>egun jarraian</small></li><li><b>'+n+' / 9</b><small>zentro honetan</small></li><li><b>'+clockText(row.secs)+'</b><small>jokatuta</small></li></ul>'+
 '<section><h3>'+(plan.x?'Landutako hitzak':'Gaur ikasitako hitzak')+' · '+learned.length+'</h3>'+chips(learned,'')+'</section>'+
 (row.miss.length?'<section><h3>Errepasatzeko · '+row.miss.length+'</h3>'+chips(row.miss,'again')+'<p class="fxHint">Beste egoera batean agertuko zaizkizu berriro.</p></section>':'')+
 '<div class="enNext">'+act('extra',ico('Play',22)+'Beste txanda bat','go')+
  '<div class="enMore">'+act('libre',ico('Footprints',19)+'Libre ibili','soft')+act('zentroak',ico('Repeat',19)+'Aldatu zentroa / rola','soft')+act('landu',ico('BookOpen',19)+'Hitzak landu','soft')+act('hasiera',ico('House',19)+(plan.x?'Hasierara':'Gaurkoz nahikoa'),'soft')+'</div>'+
  (plan.x?'':'<p class="fxHint">Gaurko eguna osorik zenbatu da. Jarraitu nahi baduzu, ez dago mugarik.</p>')+'</div></div>'
}
export function diaryHtml({act,ico},{state,day}){
 const rows=[...state.log].sort((a,b)=>b.day-a.day||b.x-a.x);
 const label=d=>d===day?'Gaur':d===day-1?'Atzo':dateOf(d);
 const groups=new Map();for(const r of rows)groups.set(r.day,[...(groups.get(r.day)||[]),r]);
 const line=r=>{
  const site=campuses.find(s=>s.code===r.code);if(!site)return '';
  return '<details class="trace"><summary><i class="dyMark'+(r.x?' extra':'')+'">'+ico(r.x?'Repeat':r.n===3?'CircleCheck':'ClipboardCheck',17)+'</i><span>'+(r.x?'Ordu extra':'Gaurko txanda')+(r.n<3?' · '+r.n+' / 3':'')+'<small>'+leadName(site,r.role)+' · '+jobNames[r.role]+' · '+site.name+'</small></span><b>'+clockText(r.secs)+'</b></summary>'+
   (r.titles.length?'<p>'+r.titles.join('<br>')+'</p>':'')+(r.words.length?'<div class="collection">'+r.words.map(w=>act('hitza:'+w,w,'word'+(r.miss.includes(w)?' again':''))).join('')+'</div>':'')+'</details>'
 };
 return '<div data-fixed-team><div class="win">'+flame+'<div><h3>'+days(streak(state,day))+'</h3><span>'+state.days.length+' egun osatuta guztira</span></div></div>'+
 ([...groups].map(([d,list])=>'<h3 class="refHead">'+label(d)+'</h3>'+list.map(line).join('')).join('')||'<p class="hintrow">Hemen agertuko dira zure txandak, egunez egun.</p>')+
 '<p class="note">Egunkaria gailu honetan bakarrik gordetzen da.</p></div>'+act('close','Itxi','action wide')
}

// Solasaldiko panela: erantzun, eta gero esandakoa osatu.
export function turnHtml({act,ico,portrait,name},turn,a,{who,role,me}){
 const side=turn.e.sides[role],x=turn.e.short?.scene,react=x&&turn.last&&turn.last!=='build'?x[turn.last][1]:'';
 const reminder=turn.e.reminder&&turn.e.reminder!==side.line&&!turn.recalling?'<div class="caseReminder">'+turn.e.reminder+'</div>':'';
 const speech=turn.list?'<div class="speech">'+portrait(who)+'<div><strong>'+name(who)+'</strong><p>'+(react||side.line)+'</p></div></div>':
  '<div class="speech intent">'+portrait(role)+'<div><strong>'+me+' · Zure asmoa</strong><p>'+side.line+'</p></div></div>';
 let hint='';
 if(turn.last&&(turn.misses>=a.explain||turn.recalling))hint=turn.last==='build'?(turn.recalling?'':x?x.hizk[2]:side.hint):x?x[turn.last][2]:side.hint;
 const model=turn.last==='build'&&(turn.recalling||turn.misses>1)?'<br><b>Eredua</b> · '+turn.right:'';
 const why=turn.last?'<div class="explain" role="status">'+ico('Lightbulb',19)+'<div><strong>Saiatu berriro. </strong>'+hint+model+'</div></div>':'';
 let ask,body;
 if(turn.beat==='pick'){
  ask=turn.last?'Nola zuzenduko duzu?':'Zer esango duzu?';
  body='<div class="answers">'+turn.options.map((n,j)=>act('say:'+n,'<span>'+(j+1)+'</span>'+turn.answers[n],'opt'+(turn.tried.includes(n)?' tried':''),turn.tried.includes(n)?'disabled':'')).join('')+'</div>'
 }else{
  const text=i=>turn.parts.find(p=>p.i===i).text,extra=turn.parts.length-turn.own.length;
  ask=turn.recalling?'Orain, osatu esandakoa':'Osatu esaldia'+(extra?' · '+(extra===1?'zati bat':extra+' zati')+' sobera':'');
  body=(turn.list&&!turn.recalling?'<p class="lbIntent"><b>Zeregina</b> <span>'+side.goal+'</span></p>':'')+
   '<div class="build">'+turn.placed.map((i,j)=>act('pop:'+j,text(i),'chip')).join('')+turn.own.slice(turn.placed.length).map(()=>'<i></i>').join('')+(turn.placed.length?act('undo',ico('Undo2',22),'undo','aria-label="Azken zatia kendu"'):'')+'</div>'+
   '<div class="chunks">'+turn.parts.filter(p=>!turn.placed.includes(p.i)).map(p=>act('push:'+p.i,p.text,'chip')).join('')+'</div>'
 }
 const help=a.word&&turn.beat==='pick'?act('lagungarri:'+turn.e.word,ico('BookOpen',16)+turn.e.word,'help-btn','aria-label="Hitz lagungarria · '+turn.e.word+'"'):'';
 return reminder+(turn.recalling?'<div class="correct">'+ico('CircleCheck',20)+'<span>Oso ondo!</span></div>':speech)+why+'<div class="question"><span>'+ask+'</span>'+help+'</div>'+body
}
