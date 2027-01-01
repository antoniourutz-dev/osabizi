import {series,chapters} from './hariak.mjs';
import {book,findSeries,arc,status,arrivals} from './jarraipena.mjs';
import {mark} from './ibilbideak.mjs';
import {original} from './actors.mjs';
import {roster} from './taldeak.mjs?v=19';

const months='urtarrilak otsailak martxoak apirilak maiatzak ekainak uztailak abuztuak irailak urriak azaroak abenduak'.split(' ');
export function when(d){
 const x=new Date(d*86400000);
 return x.getUTCFullYear()+' · '+months[x.getUTCMonth()]+' '+x.getUTCDate()
}
const wait=(due,day)=>(due-day===1?'Bihar':due-day===2?'Bi egun barru':due-day===3?'Hiru egun barru':(due-day)+' egun barru')+' · '+when(due);
const title=id=>chapters[id]?.name||findSeries(id).name;
const logos=['Eye','NotebookPen','Speech','DoorOpen'];
const lines=['Galdu dena aurkitzeko, kartela bera ere ikusi behar da.','Zer esan nahi dute bi orduren arteko marrak eta orri zuri batek?','Irratia begiekin ere entzun al daiteke?','Aulki bat, liburu bat eta une egokian egindako gonbita.'];
const link=(kit,body)=>kit.act('serial',kit.ico('BookMarked',21)+'<b>Istorio lotuak</b><span>'+body+kit.ico('ChevronRight',16)+'</span>','stAdventures stSerial');
export function storyLink(kit,reports,today){
 const ready=reports.reduce((n,r)=>n+r.ready.length,0);
 const due=Math.min(...reports.flatMap(r=>r.pending.map(x=>x.due)));
 return link(kit,ready?ready+' prest':Number.isFinite(due)?(due===today+1?'Bihar':(due-today)+' egun barru'):'4 istorio')
}
function savedChoice(id,leg){
 const x=book[id].make(!!leg.variant).routes[leg.path];
 return '<details class="srMemory"><summary>'+when(leg.born)+' · '+x.label+'</summary><p>'+x.outcome+'</p></details>'
}
export function seriesHtml(kit,sites,current,prefs,day,reports,guest=false){
 const {act,ico}=kit,state=prefs.serial,people=roster(current.index,original);
 const speaker=n=>people[n]?.name||original[n][0];
 const other=reports.filter(r=>r.site.key!==current.key&&(r.ready.length||r.pending.length));
 const opts=sites.map(s=>'<option value="'+s.key+'"'+(s.key===current.key?' selected':'')+'>'+s.name+'</option>').join('');
 const start=(id,g,a)=>{
  const o=book[id],m=mark(prefs.adventures,current,id),bits=state.legacy[id];
  const old=!m&&a.round===1&&bits?'<details class="srMemory"><summary>Aurreko bertsioko bidea ekarri</summary><p>Orduan ez zen zentrorik gorde. Aukeratu hemen berreskuratu nahi duzun bidea. Bi eguneko epea gaur hasiko da.</p>'+
    o.make(false).routes.map((r,i)=>bits&(1<<i)?act('recover:'+id+'-'+i,r.label,'soft wide'):'').join('')+'</details>':'';
  return act('case:'+id,ico(m?'Play':o.icon,18)+(m?'Jarraitu · '+(m.at+1)+' / 5':'Hasi abentura'),'soft srGo')+old
 };
 const next=(id,s,a)=>{
  if(s.phase==='wait')return '<p class="srTime">'+ico('NotebookPen',17)+wait(s.due,day)+'</p>';
  const again=s.phase==='resume',at=a.resume[id]?.at;
  return act('follow:'+id,ico('Play',17)+(again?'Jarraitu · '+([0,1,2].includes(at)?at+1:1)+' / 3':'Jokatu orain'),'action srGo')
 };
 const cards=series.map((g,i)=>{
  const a=arc(state,current,g),end=status(state,current,g.id,day);
  const score=g.ids.map(id=>status(state,current,id,day).phase);
  const priority=['ready','resume'].includes(end.phase)?0:score.some(x=>x==='resume'||x==='ready')?1:end.phase==='done'?4:score.every(x=>x==='start')?3:2;
  const legs=g.ids.map(id=>{
   const s=status(state,current,id,day),l=a.legs[id],chapter=chapters[id];
   const lead=s.phase==='start'?book[id].make(false).opening[0]:chapter.before[l.path];
   return '<section class="srLeg"><strong>'+book[id].name+'</strong><small>'+speaker(lead.asker)+' · '+speaker(lead.responder)+'</small>'+
   (s.phase==='start'?start(id,g,a):savedChoice(id,l)+'<b>'+chapter.name+'</b>'+
    (s.phase==='done'?'<p class="srDone">'+ico('CircleCheck',17)+chapter.options[l.choice].label+'</p>':next(id,s,a)))+'</section>'
  }).join('');
  const history=g.finals.map((z,j)=>a.history[j]?'<details class="srMemory"><summary>'+when(a.history[j].day)+' · '+g.ids.map((k,p)=>chapters[k].options[p?j%2:j>>1].label).join(' + ')+'</summary><p>'+z.outcome+'</p></details>':'').join('');
  return {priority,html:'<article class="srArc tone'+i+'"><div class="srHead"><span class="advSymbol">'+ico(logos[i],24)+'</span><div><h3>'+g.name+'</h3><span>Amaierak · '+Object.keys(a.history).length+' / 4</span></div></div><p>'+lines[i]+'</p>'+legs+
   '<section class="srFinal"><strong>'+ico('Flag',16)+'Bi bideak elkartzean</strong>'+
    (end.phase==='locked'?'<p>Osatu bi jarraipenak. Hiru egun geroago jakingo duzu zer gertatu den.</p>':
     end.phase==='done'?'<p>'+g.finals[a.legs[g.ids[0]].choice*2+a.legs[g.ids[1]].choice].outcome+'</p>'+
      act('round:'+g.id,ico('Repeat',16)+'Berriro hasi','soft srGo'):'<p>Bi erabakiak hartu dituzu.</p>'+next(g.id,end,a))+'</section>'+
    (history?'<details class="srHistory"><summary>Lortutako amaierak</summary>'+history+'</details>':'')+'</article>'}
 }).sort((a,b)=>a.priority-b.priority);
 return '<div class="advShelf" data-fixed-team><div class="advBanner">'+ico('BookMarked',31)+'<div><b>Lehengo lagunak, beste hitzordu bat</b>'+
  '<span>Abentura amaitu eta bi egunera itzuliko dira pertsonaiak. Istorio bakoitzeko bi jarraipenak osatu eta hiru egunera izango duzu amaiera. Atalak ez dira iraungitzen.</span></div></div>'+
  '<label class="chooseLabel" for="advSite">Non jokatuko duzu?</label><select id="advSite">'+opts+'</select>'+
  '<p class="hintrow">'+(guest?'Gonbidatua · Nabigatzaileko fitxa honetan bakarrik gordeko da aurrerapena.':'Zentro bakoitzeko erabakiak arakatzaile honetan gordeko dira.')+' Egun berria gauerdian hasten da, Madrilgo orduaren arabera.</p>'+
  (other.length?'<div class="advElse"><strong>Beste zentroetan</strong>'+other.map(r=>act('srSite:'+r.site.key,r.site.name+' · '+(r.ready.length?r.ready.length+' prest':when(r.pending[0].due)),'word')).join('')+'</div>':'')+
  '<div class="advGrid">'+cards.map(c=>c.html).join('')+'</div></div>'
}
export function afterStory(kit,state,v,day){
 const {ico,act}=kit,g=findSeries(v.id),a=arc(state,v.centre,g);
 const next=v.serial&&v.final?null:status(state,v.centre,v.serial?g.id:v.id,day);
 const other=g.ids.find(id=>id!==v.id);
 const msg=v.final?'Amaierak · '+Object.keys(a.history).length+' / 4':
  next.phase==='locked'?'Beste haria · '+book[other].name:
  next.phase==='done'?'Atal hau osatuta dago.':
  (v.serial?'Bi bideak elkartzean':title(v.id))+' · '+(next.phase==='wait'?when(next.due):'Prest');
 const outcome=v.serial?(v.final?v.outcome:v.story.at(-1).outcome):'';
 return '<div class="advOutcome"><strong>'+ico('BookMarked',18)+g.name+'</strong>'+(outcome?'<p>'+outcome+'</p>':'')+
  (!v.serial&&!v.recorded?'<p>Aurreko erabakia gorde da istorio honetarako.</p>':'')+
  '<small>'+msg+'</small></div>'+act('srSite:'+v.centre.key,ico('BookMarked',17)+'Istorio lotuak','soft wide')
}
