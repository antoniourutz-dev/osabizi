import {shift,taskFor,todaysSigns} from './txanda.mjs';
import {situations} from './rounds.mjs';
import {sectorTexts} from './errotuluak.mjs';
import {cast} from './actors.mjs';
import {rooms} from './visits.mjs';

// Each introduction uses the same two linked encounters as the free walk.
// Choose the easiest pair on the first day, then rotate the available pairs.
const first=[
 ['Hitzordu-orria erakutsi','Txostenaz hitz egin','Koldo lasaitu','Koldori bidea erakutsi','Agiria identifikatu','Aulkia aztertu'],
 ['Hitzordua azaldu','Koldori lagundu','Itxarongela erakutsi','Familiari lagundu','Hitzordua aldatu','Pantaila aztertu']
];
const firstSpeaker=[[4,0,6,6,6,6],[4,6,6,18,0,4]];
const follow={
 heart:'Kardiologia',trauma:'Traumatologia',rights:'Pazientearen arreta',ward:'Ospitaleratzea',
 consult:'Kontsulta',bay:'Anbulantzia',ecg:'Kardiologia',xray:'Erradiologia',nurse:'Erizaintza',
 workshop:'Mantentzea',forms:'Hitzorduak',queue:'Itxarongela',family:'Familia-medikuntza',
 vaccine:'Txertaketa',blood:'Odol-ateratzeak',kids:'Pediatria',localForms:'Hitzorduak',
 localNurse:'Erizaintza',feeding:'Edoskitze-gela'
};
export function guideStep(memory,role,clinic,date){
 const {record,count,day,number}=shift(memory,role,clinic,date);
 const k=clinic?'auzoa':'ospitalea',slot=k+'-'+role;
 const day1=memory.guideStart?.[slot]??number;
 const isFirst=day1===number;
 const initial={slot,number,day:day.date,count,role};
 if(count===3)return {...initial,kind:'end',label:'Txanda osatuta!',button:'Amaitu'};
 if(role===22){
  if(record.signs.length<2){
   const signs=isFirst?sectorTexts(k):todaysSigns({number,record},clinic);
   const item=signs.find(t=>!record.signs.includes(t.key));
   return {...initial,kind:'sign',item,label:item.type+' berrikusi',where:item.room,button:item.type+' irakurri'}
  }
  return {...initial,kind:'consult',label:'Lankide bati lagundu',button:'Galdera entzun'}
 }
 if(record.talks<2){
  const pool=situations(k,role).filter(s=>s.length===2&&s.every(e=>Array.isArray(e.sides[role].replies)));
  const preferred=pool.findIndex(s=>s[0].people[0]===firstSpeaker[+clinic][role]);
  const script=pool[((Math.max(0,preferred)+number-day1)%pool.length+pool.length)%pool.length];
  const e=script[record.talks],name=cast[e.people[0]][0];
  const where=follow[e.room]||rooms[e.room][1];
  const label=record.talks?where:isFirst?first[+clinic][role]:name+' · '+where;
  return {...initial,kind:'talk',script,part:record.talks,label,where,name,button:record.talks?'Hurrengo lekura joan':'Hitz egin'}
 }
 const t=taskFor(role,clinic,number);
 return {...initial,kind:'practice',label:t.title,where:rooms[t.room][1],button:'Ariketa egin'}
}
export function beginGuide(memory,role,clinic,date){
 const step=guideStep(memory,role,clinic,date);
 (memory.guideStart??={})[step.slot]=step.number;
 return step
}
// Keep the selected character, their halo and the greeting above the campus
// tabs. The camera cannot scroll beyond the bottom of the rendered lobby.
export function lobbyFrame(w,h,rise,upper,lower,[x,y],role){
 const margin=.54,gap=11;
 const minScale=(h-lower+gap)/(rise/2-y-margin);
 const s=Math.max(minScale,h/21.2,Math.min((lower-upper)/10.38,w/9.45));
 const feet=Math.min(lower-gap-margin*s,(upper+lower)/2+s*1.1+17);
 const cx=role===0?x-w*.15/s:Math.max(-5.27,Math.min(5.27,x*.91));
 return [cx,y+(h/2-feet)/s,s]
}
const burger='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
export const menuButton=act=>act('options',burger+'Menua','utility calmMenu','aria-haspopup="dialog"');
export function guideHeader({act,portrait,player,utilities},g){
 const step=Math.min(3,g.count+1);
 player.innerHTML='<div class="guideBadge">'+portrait(g.role)+'<span><strong>'+cast[g.role][0]+'</strong><small>'+cast[g.role][1]+'</small></span></div>'+
  '<div class="guideSteps" aria-label="'+step+' / 3"><b>'+step+' / 3</b><div>'+[1,2,3].map(n=>'<i class="'+(n<=g.count?'past':n===step?'present':'')+'"></i>').join('')+'</div></div>';
 utilities.innerHTML=menuButton(act)
}
export function guideCard({act,ico,panel},g,travel,busy,waiting){
 const done=g.kind==='end';
 const headline=done?'Oso ondo, '+cast[g.role][0]+'!':g.label;
 const text=done?'Gaurko hiru zereginak osatu dituzu. Orain libre ibil zaitezke.':
  waiting?'Jarraitu utzitako lekutik.':travel||'Prest zaudenean, sakatu beheko botoia.';
 const go=done?act('wgfree','Libre ibili'+ico('Footprints',19),'go guideAction'):
  busy?'':act('wguide',waiting?'Jarraitu':g.button,'go guideAction');
 panel.innerHTML='<section class="guideCard'+(busy?' traveling':'')+'"><div class="guideStamp">'+ico(done?'CircleCheck':busy?'Footprints':'Play',24)+'</div><div class="guideCopy"><strong>'+headline+'</strong><p>'+text+'</p></div>'+go+'</section>'
}
export function guidedResult({act,ico},g,cmd){
 return '<div class="guideNext">'+(g.kind==='end'?'':'<span><small>Hurrengoa</small><strong>'+g.label+'</strong></span>')+
  act(cmd,g.button+ico('ChevronRight',18),'go guideAction')+'</div>'
}
