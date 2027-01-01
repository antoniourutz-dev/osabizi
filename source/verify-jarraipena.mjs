import {strict as assert} from 'node:assert';
import {campuses} from '../dist/zentroak.mjs';
import {chapters,series} from '../dist/hariak.mjs';
import {schedule,status,arc,episode,newRound,saveEpisode,finishEpisode,readSerial,arrivals} from '../dist/jarraipena.mjs';
import {seriesHtml,afterStory,storyLink,when} from '../dist/segidak.mjs';
import {dictionary} from '../dist/words.mjs';
import {dateKey} from '../dist/txanda.mjs';
import {dayNumber,areasOf,aids,turnFor,check} from '../dist/eguna.mjs';
import {readProgress} from '../dist/aurrerapena.mjs';
import {setTeam,cast,localNames} from '../dist/actors.mjs';
import {glyphs} from '../dist/icons.mjs';
import {rooms,makeVisit} from '../dist/visits.mjs';
import {centre} from '../dist/centres.mjs';
import {setMap,walkable,move} from '../dist/map.mjs';
import {layout,meet,destination} from '../dist/life.mjs';
import {collect,fromBookmark} from '../dist/ibilbideak.mjs';
import {adventures} from '../dist/abenturak.mjs';
const kit={act:(c,b)=>'<button data-cmd="'+c+'">'+b+'</button>',ico:k=>{assert(glyphs[k],k);return ''}};
const copy=s=>readProgress(JSON.stringify(s));
const day=s=>dayNumber(dateKey(new Date(s)));
const start=day('2027-01-01T10:00:00Z');
assert.equal(day('2027-03-29T00:01:00+02:00')-day('2027-03-27T23:59:00+01:00'),2);
assert.equal(day('2027-10-25T00:01:00+01:00')-day('2027-10-23T23:59:00+02:00'),2);
assert.equal(day('2027-01-01T23:00:00Z'),start+1);
assert.equal(when(start+2),'2027 · urtarrilak 3');
assert.equal(new Set(series.flatMap(g=>g.ids)).size,8);
assert.equal(series.length,4);assert.equal(campuses.length,17);
const texts=new Set(),walked=new Set(),names=new Set();
let stories=0,episodes=0,restores=0;
function validate(site,e){
 const key=site.code+'/'+e.q+'/'+e.a;
 if(texts.has(key))return;
 texts.add(key);
 assert(areasOf(site).includes(rooms[e.room][0]));
 assert(dictionary[e.word],e.word);
 for(const p of e.people){
  const side=e.sides[p];assert(cast[p]&&cast[side.to]);assert.notEqual(p,side.to);
  for(const text of [e.reminder,e.q,e.a,side.hint,side.answer,...[side.replies].flat()]){
   assert(text&&text.trim()===text&&!/undefined|null|\s\s|\s[.,?!]|[<>]/.test(text),text);
   assert.equal(text,localNames(text))
  }
  const t=turnFor(e,p,aids(0,false),()=>0.5);
  if(side.compose){
   assert.equal(t.own.join(' '),e.q);assert(t.own.length>=3&&t.own.length<=5);
   t.placed=t.own.map((_,i)=>i);assert.equal(check(t),'ok')
  }else{
   assert.equal(new Set(side.replies).size,3);
   assert.equal(side.replies[0],e.a)
  }
 }
}
function travel(s,e,prior,actors){
 const zone=rooms[e.room][0],hand=['auzoa','ospitalea'].includes(zone)?s.hand:1;
 const k=[s.code,prior?.room,prior?.people,e.room,e.people].join('/');
 setMap(zone,hand);
 actors=layout(e,actors,prior,hand);
 if(walked.has(k)){
  for(const id of e.people){const [x,z]=destination(e,id,hand);Object.assign(actors[id],{x,z})}
  return actors
 }
 walked.add(k);
 let done=false;
 meet(e,actors,()=>{done=true},hand);
 for(let i=0;i<320&&!done;i++)for(const id of e.people){
  const a=actors[id];move(a,.016,4.2);assert(walkable(a.x,a.z),k)
 }
 assert(done,k);
 for(const id of e.people){
  const a=actors[id],[x,z]=destination(e,id,hand);assert(Math.hypot(a.x-x,a.z-z)<.1,k)
 }
 return actors
}
function run(state,s,id,d,choice,alt,walk){
 const r=episode(state,s,id,d);assert(r,id);
 const {v}=r;episodes++;
 assert.equal(r.at,0);assert.equal(v.first,v.story[0].people[1]);
 let actors=[];
 for(let i=0;i<3;i++){
  const e=v.story[i],p=e.people[(alt+i)%2];validate(s,e);
  if(walk)actors=travel(s,e,v.story[i-1],actors);
  v.changes=i+1;saveEpisode(state,v,i,p);
  const resumed=episode(copy(state),s,id,d+12);
  assert.equal(resumed.role,p);assert.equal(resumed.at,i);assert.equal(resumed.v.changes,i+1);
  assert.deepEqual(resumed.v.story[i],e);assert.deepEqual(resumed.v.log,v.log);restores++;
  assert.equal(finishEpisode(state,v,d),false);
  const item={entry:e,player:p,docs:[],choice:undefined};
  if(e.fork){
   assert.equal(i,1);assert(!v.final);
   const [label,,path]=e.fork[1][choice];v.story.push(...path);
   item.choice=label;v.decisions.push(label);v.branch=choice
  }
  v.log.push(item)
 }
 const html=()=>afterStory(kit,state,v,d);
 assert(finishEpisode(state,v,d));assert.equal(status(state,s,id,d).phase,'done');
 assert(!finishEpisode(state,v,d));assert.equal(episode(state,s,id,d),null);
 assert(!/undefined|null/.test(html()),html());
 return v
}
const html=(state,s,d)=>seriesHtml(kit,campuses,s,{serial:state,adventures:{}},d,campuses.map(x=>arrivals(state,x,d)));
for(const s of campuses){
 setTeam(s.index);names.add(cast[0][0]);
 const old={'done/zorroak':2},legacy=readSerial(null,old);
 assert(html(legacy,s,start).includes('recover:zorroak-1'));
 assert(!schedule(legacy,s,'zorroak',0,0,start,true));
 assert(schedule(legacy,s,'zorroak',1,0,start,true));
 assert.equal(status(legacy,campuses[(s.index+1)%17],'zorroak',start).phase,'start');
 assert(!episode(legacy,s,'zorroak',start+1));
 assert.equal(arrivals(legacy,s,start+2).ready.length,1);
 assert(storyLink(kit,[arrivals(legacy,s,start+2)],start+2).includes('1 prest'));
 assert(html(legacy,s,start+2).includes('follow:zorroak'));
 assert(!/undefined|Invalid Date|null/.test(html(legacy,s,start+2)));
 assert.equal(status(legacy,s,'unknown',start).phase,'missing');
 assert.equal(episode(legacy,s,'unknown',start),null);
 for(const g of series){
  assert.equal(g.finals.length,4);assert.equal(new Set(g.finals.map(x=>x.outcome)).size,4);
  for(const inReverse of [0,1]){
   const state=readSerial(null,{}),aIds=inReverse?[...g.ids].reverse():g.ids;
   for(let mask=0;mask<16;mask++){
    const orig=[mask>>3,mask>>2&1],choices=[mask>>1&1,mask&1],d=start+mask*70;
    const a=arc(state,s,g);assert.equal(a.round,mask+1);
    assert(!newRound(state,s,g.id,d));
    assert(!episode(state,s,g.id,d));
    for(const [j,id] of aIds.entries()){
     const i=g.ids.indexOf(id),born=d+j;
     const spec=adventures.find(x=>x.id===id);
     const memory={};
     const base=makeVisit(id,centre(s.key),spec.start[inReverse],()=>.2,inReverse);
     base.branch=orig[i];base.story.push(...base.story[1].fork[1][orig[i]][2]);base.log=base.story.map(entry=>({entry}));
     assert(collect(memory,base));
     assert(schedule(state,s,base.id,base.branch,base.variant,born));
     assert.equal(fromBookmark(memory,spec,centre(s.key),base.start).v.variant,1-inReverse);
     assert(!schedule(state,s,id,1-orig[i],1-inReverse,born+1));
     assert(!episode(state,s,id,born+1));assert.equal(status(state,s,id,born).due,born+2);
     const t=born+2+(inReverse?31:0),v=run(state,s,id,t,choices[i],inReverse,!inReverse);
     assert.equal(v.story[0].q,chapters[id].before[orig[i]].chunks.split('|').join(' '));
     assert.equal(v.story[2].outcome,chapters[id].options[choices[i]].outcome);
     if(!j)assert.equal(status(state,s,g.id,t+90).phase,'locked')
    }
    const due=d+6+(inReverse?31:0);
    assert.equal(status(state,s,g.id,due-1).due,due);
    assert(!episode(state,s,g.id,due-1));
    const finale=run(state,s,g.id,due,null,inReverse,!inReverse);
    assert.equal(finale.outcome,g.finals[mask%4].outcome);
    assert.equal(finale.story[0].a,g.first[choices[0]].good);
    assert.equal(finale.story[1].a,g.second[choices[1]].good);
    assert(arc(state,s,g).history[mask%4]);stories++;
    if(mask===15){
     const result=html(state,s,due);
     assert(result.includes('Amaierak · 4 / 4'));
     g.finals.forEach(x=>assert(result.includes(x.outcome)))
    }
    assert(newRound(state,s,g.id,due+1));assert(!finishEpisode(state,finale,due+1));
    saveEpisode(state,finale,0,finale.first);assert(!arc(state,s,g).resume[g.id])
   }
  }
 }
}
assert.equal(texts.size,72*17);assert.equal(stories,2176);assert.equal(restores,19584);
console.log({centres:campuses.length,stories,episodes,restores,lines:texts.size/17,walks:walked.size});
