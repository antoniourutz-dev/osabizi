import {series,chapters} from './hariak.mjs';
import {adventures,buildScene} from './abenturak.mjs';
import {exchange,localRooms} from './visits.mjs';
import {endings} from './ibilbideak.mjs';
import {centre} from './centres.mjs';

export const followDelay=2,finalDelay=3;
const bit=n=>n===0||n===1;
const day=n=>Number.isSafeInteger(n)&&n>=0&&n<1000000;
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const key=(site,g)=>site.key+'/'+g.id;
export const book=Object.fromEntries(adventures.map(x=>[x.id,x]));
export const findSeries=id=>series.find(g=>g.id===id||g.ids.includes(id));
const validLeg=l=>record(l)&&day(l.born)&&bit(l.path)&&bit(l.variant);
const finished=l=>validLeg(l)&&day(l.done)&&l.done>=l.born+followDelay&&bit(l.choice);
const codeOf=(g,a)=>2*a.legs[g.ids[0]].choice+a.legs[g.ids[1]].choice;

// v18k ez zuen jatorrizko amaieraren eguna edo zentroa gordetzen. Jokalariak
// hautatutako bidea soilik berreskuratzen dugu, eta epea egun horretan hasten da.
export function readSerial(raw,old){
 if(record(raw)&&raw.version===1&&record(raw.arcs)&&record(raw.legacy))return raw;
 return {version:1,arcs:{},legacy:Object.fromEntries(adventures.map(a=>[a.id,endings(old,a.id)]))}
}
export function arc(state,site,g){
 const k=key(site,g),s=state.arcs[k];
 if(!record(s)||!record(s.legs)||!record(s.resume)||!record(s.history)||!Number.isSafeInteger(s.round)||s.round<1)
  return state.arcs[k]={round:1,legs:{},resume:{},history:{}};
 return s
}
const entry=(state,site,g)=>state.arcs[key(site,g)]?arc(state,site,g):{round:1,legs:{},resume:{},history:{}};
export function status(state,site,id,today){
 const g=findSeries(id);
 if(!g)return {phase:'missing'};
 const a=entry(state,site,g),final=g.id===id,l=a.legs[id];
 if(final&&!g.ids.every(k=>finished(a.legs[k])))return {phase:'locked'};
 if(!final&&!validLeg(l))return {phase:'start'};
 const due=final?Math.max(...g.ids.map(k=>a.legs[k].done))+finalDelay:l.born+followDelay;
 const done=final?a.closed:l.done;
 if(final?day(done)&&done>=due:finished(l))return {phase:'done',due,done};
 return {phase:today<due?'wait':a.resume[id]?'resume':'ready',due}
}
export function arrivals(state,site,today){
 const all=series.flatMap(g=>[...g.ids,g.id]).map(id=>({id,...status(state,site,id,today)}));
 const ready=all.filter(x=>['ready','resume'].includes(x.phase)).sort((a,b)=>a.due-b.due);
 const pending=all.filter(x=>x.phase==='wait').sort((a,b)=>a.due-b.due);
 return {site,ready,pending}
}
export function schedule(state,site,id,path,variant,today,legacy=false){
 const g=findSeries(id);
 if(!g||id===g.id||!bit(path)||!day(today)||!bit(variant))return false;
 const a=arc(state,site,g);
 if(validLeg(a.legs[id]))return false; // Jatorrizko abentura berriz jokatzeak ez du hitzordua atzeratzen.
 if(legacy&&(!(state.legacy[id]&(1<<path))||a.round!==1))return false;
 a.legs[id]={path,variant,born:today,legacy};
 state.last=site.key;
 return true
}
export function newRound(state,site,id,today){
 const g=series.find(s=>s.id===id);
 if(!g||status(state,site,id,today).phase!=='done')return false;
 const prev=arc(state,site,g);
 state.arcs[key(site,g)]={round:prev.round+1,history:prev.history,legs:{},resume:{}};
 return true
}
export function episode(state,site,id,today){
 const g=findSeries(id),s=status(state,site,id,today);
 if(!g||!['ready','resume'].includes(s.phase))return null;
 const a=arc(state,site,g),final=g.id===id,script=final?g:chapters[id],c=centre(site.key);
 const scene=row=>{const e=buildScene(row,exchange);if(c.kind==='ap')e.room=localRooms[e.room]||e.room;return e};
 const story=[];
 let outcome='',branch=null;
 if(final){
  const [x,y]=g.ids.map(k=>a.legs[k].choice),z=g.finals[2*x+y];
  story.push(scene(g.first[x]),scene(g.second[y]),scene(z.scene));outcome=z.outcome
 }else{
  story.push(scene(script.before[a.legs[id].path]),scene(script.step));
  story[1].fork=[script.fork,script.options.map(b=>[b.label,b.label,[{...scene(b.scene),outcome:b.outcome}]])]
 }
 const m=a.resume[id];
 const ok=record(m)&&Number.isInteger(m.at)&&m.at>=0&&m.at<3&&Array.isArray(m.roles)&&m.roles.length===m.at&&
   (final||m.at<2?m.branch===null:bit(m.branch))&&Number.isSafeInteger(m.changes)&&m.changes>=0;
 const appended=ok&&!final&&m.at===2?story[1].fork[1][m.branch][2]:[];
 const all=story.concat(appended);
 const restored=ok&&all[m.at].people.includes(m.role)&&m.roles.every((r,i)=>all[i].people.includes(r));
 const log=[],decisions=[],start=story[0].people[1];
 if(restored){
  if(appended.length){branch=m.branch;story.push(...appended);decisions.push(story[1].fork[1][branch][0])}
  m.roles.forEach((player,i)=>log.push({entry:story[i],player,docs:[],choice:story[i].fork?decisions[0]:undefined}))
 }
 const role=restored?m.role:start;
 const v={id,centre:c,name:script.name,adventure:true,serial:true,final,round:a.round,outcome,branch,story,pages:3,
  refs:new Set(),guide:new Set(),start,first:start,prefer:role,log,decisions,changes:restored?m.changes:0};
 return {v,at:log.length,role}
}
export function saveEpisode(state,v,at,role){
 const g=findSeries(v.id),a=arc(state,v.centre,g);
 if(a.round!==v.round||day(a.closed)||finished(a.legs[v.id])||!v.story[at]?.people.includes(role))return;
 a.resume[v.id]={at,role,changes:v.changes,branch:v.final||at<2?null:v.branch,roles:v.log.slice(0,at).map(l=>l.player)};
 state.last=v.centre.key
}
export function finishEpisode(state,v,today){
 const g=findSeries(v.id);
 if(!g||v.log.length!==3||!day(today)||!['ready','resume'].includes(status(state,v.centre,v.id,today).phase))return false;
 const a=arc(state,v.centre,g);
 if(a.round!==v.round)return false;
 if(v.final){
  const code=codeOf(g,a);
  a.closed=today;a.history[code]={day:today,paths:g.ids.map(id=>a.legs[id].path)}
 }else{
  if(!bit(v.branch))return false;
  Object.assign(a.legs[v.id],{choice:v.branch,done:today})
 }
 delete a.resume[v.id];return true
}
