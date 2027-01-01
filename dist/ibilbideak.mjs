import {adventures} from './abenturak.mjs';
import {makeVisit} from './visits.mjs';

// Ez gorde pantailako testurik. Zentroa, bertsioa, erabakia eta jokatutako rolak
// nahikoa dira dagokion gidoia eta egunkaria berreraikitzeko.
const valid=n=>n===0||n===1;
const key=(site,id)=>site.key+'/'+id;
const saved=(memory,site,id)=>memory[key(site,id)];
export function mark(memory,site,id){
 const record=saved(memory,site,id);
 if(!record||!valid(record.variant)||!Number.isInteger(record.at)||record.at<0||record.at>=5||
    (record.at>=2?!valid(record.branch):record.branch!==null)||!Array.isArray(record.roles)||
    record.roles.length!==record.at||!Number.isInteger(record.role)||!Number.isSafeInteger(record.changes)||record.changes<0)return null;
 return record
}
export function endings(memory,id){
 const bits=memory['done/'+id];
 return Number.isInteger(bits)?bits&3:0
}
export const totalEndings=memory=>adventures.reduce((n,a)=>{
 const bits=endings(memory,a.id);return n+(bits&1)+(bits>>1)
},0);
export function bookmark(memory,v,at,role){
 const id=key(v.centre,v.id);
 memory[id]={at,role,variant:v.variant,start:v.start,changes:v.changes,
  branch:at<2?null:v.branch,roles:v.log.slice(0,at).map(l=>l.player)}
}
export function collect(memory,v){
 if(!valid(v.branch)||v.log.length!==v.pages)return false;
 memory['done/'+v.id]=endings(memory,v.id)|(1<<v.branch);
 memory['last/'+v.id]=v.variant;
 delete memory[key(v.centre,v.id)];
 return true
}
export function fromBookmark(memory,spec,c,initial,rnd=Math.random){
 const m=mark(memory,c,spec.id);
 if(m&&spec.start.includes(m.start)){
  const v=makeVisit(spec.id,c,m.start,rnd,m.variant);
  if(m.at>=2){
   const [label,,path]=v.story[1].fork[1][m.branch];
   v.decisions.push(label);v.branch=m.branch;v.story.push(...path)
  }
  if(v.story[m.at].people.includes(m.role)&&m.roles.every((r,i)=>v.story[i].people.includes(r))){
   v.log=m.roles.map((player,i)=>{
    const entry=v.story[i],choice=entry.fork?.[1][m.branch][1];
    return {entry,player,docs:(entry.paper||[]).map(t=>t.answers[0]),choice}
   });
   v.prefer=m.role;v.changes=m.changes;
   return {v,at:m.at,role:m.role}
  }
 }
 const last=memory['last/'+spec.id],variant=valid(last)?1-last:Number(rnd()<.5);
 const first=spec.start.includes(initial)?initial:spec.start[0];
 return {v:makeVisit(spec.id,c,first,rnd,variant),at:0,role:first}
}
export function shelfHtml({act,ico},sites,current,memory){
 const count=totalEndings(memory),options=sites.map(s=>'<option value="'+s.key+'"'+(s.key===current.key?' selected':'')+'>'+s.name+'</option>').join('');
 const cards=adventures.map((a,i)=>{
  const m=mark(memory,current,a.id),n=endings(memory,a.id);
  const state=m?'Jarraitu · '+(m.at+1)+' / 5':n===3?'Bi amaierak lortuta':n?'Beste bidea probatu':'Hasi';
  return act('case:'+a.id,
   '<span class="advSymbol">'+ico(a.icon,23)+'</span><span class="advText"><strong>'+a.name+'</strong><span>'+a.description+'</span>'+
   '<small>'+a.focus+'</small><b>'+state+ico('ChevronRight',16)+'</b></span>'+
   '<span class="advStars" aria-label="'+((n&1)+(n>>1))+' / 2">'+[1,2].map(bit=>ico(n&bit?'CircleCheck':'Circle',16)).join('')+'</span>',
   'advCard tone'+i%4)
 }).join('');
 const other=sites.filter(s=>s.key!==current.key&&adventures.some(a=>mark(memory,s,a.id)));
 const resume=other.length?'<div class="advElse"><strong>Beste zentro batzuetan hasita</strong>'+other.map(s=>act('advSite:'+s.code,s.name,'word')).join('')+'</div>':'';
 return '<div class="advShelf"><div class="advBanner">'+ico('Compass',32)+'<div><b>Amaierak · '+count+' / '+(adventures.length*2)+'</b>'+
 '<span>Bi bide istorio bakoitzean. Aukeratu bat eta ikusi zer gertatzen den.</span></div></div>'+
 '<label class="chooseLabel" for="advSite">Non jokatuko duzu?</label><select id="advSite">'+options+'</select>'+
 '<p class="hintrow">Aurrerapena zentro bakoitzean gordeko da, arakatzaile honetan.</p>'+act('srSite:'+current.key,ico('BookMarked',17)+'Istorio lotuak · Jarraipenak','soft srLink')+resume+'<div class="advGrid">'+cards+'</div></div>'
}
export function endingHtml({act,ico},v,memory){
 const bits=endings(memory,v.id);
 return '<div class="advOutcome"><strong>'+ico('Flag',19)+v.decisions[0]+'</strong><p>'+v.story.at(-1).outcome+'</p>'+
 '<small>'+(bits===3?'Bi amaierak lortu dituzu!':'Bigarren amaiera falta zaizu.')+'</small></div>'+
 act('case:'+v.id,ico('Repeat',19)+(bits===3?'Berriro jokatu':'Beste bidea probatu'),'action wide')+
 act('adventures',ico('Compass',19)+'Abentura guztiak','soft wide')
}
