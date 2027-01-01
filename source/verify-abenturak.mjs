import {strict as assert} from 'node:assert';
import {campuses} from '../dist/zentroak.mjs';
import {centre,compatible} from '../dist/centres.mjs';
import {rooms,shortEncounters,makeVisit} from '../dist/visits.mjs';
import {adventures,moments} from '../dist/abenturak.mjs';
import {mark,bookmark,endings,totalEndings,fromBookmark,collect,shelfHtml,endingHtml} from '../dist/ibilbideak.mjs';
import {bank,open,aids,turnFor,check,areasOf,todayPlan,readState,finishTask,addMiss} from '../dist/eguna.mjs';
import {dictionary} from '../dist/words.mjs';
import {cast,setTeam,localNames} from '../dist/actors.mjs';
import {glyphs} from '../dist/icons.mjs';
import {startHtml} from '../dist/hasiera.mjs';
const kit={act:(id,label)=>'<button data-cmd="'+id+'">'+label+'</button>',ico:k=>{assert(glyphs[k],k);return ''}};
const copy=x=>JSON.parse(JSON.stringify(x));
let paths=0,restores=0,tested=0;
assert.equal(adventures.length,8);assert.equal(campuses.length,17);
const memory={};
function validate(e,s){
 assert(areasOf(s).includes(rooms[e.room][0]));
 assert(dictionary[e.word],e.word);
 for(const role of e.people){
  const side=e.sides[role];
  assert(cast[role]&&cast[side.to]);assert.notEqual(role,side.to);
  for(const str of [e.reminder,e.q,e.a,side.hint,side.answer,...[side.replies].flat()]){
   assert(str&&str.trim()===str&&!/undefined|null|\s\s|\s[.,?!]/.test(str),str);
   assert.equal(str,localNames(str),'Unexpected character substitution: '+str)
  }
  const t=turnFor(e,role,aids(0,false),()=>0.5);
  if(side.compose){
   assert.equal(t.own.join(' '),e.q);assert(t.own.length>=3&&t.own.length<=5);
   t.placed=t.own.map((_,i)=>i);assert.equal(check(t),'ok')
  }else{
   assert.equal(t.beat,'pick');assert.equal(new Set(side.replies).size,3);
   assert.equal(side.replies[0],e.a)
  }
 }
 tested++
}
assert(!startHtml(kit,{state:readState(),day:21000}).includes('undefined'));
for(const s of campuses){
 setTeam(s.index);const c=centre(s.key);
 const html=shelfHtml(kit,campuses,s,memory);
 assert.equal((html.match(/data-cmd="case:/g)||[]).length,8);
 assert.equal((html.match(/<option /g)||[]).length,17);
 assert(!html.includes('undefined'));
 for(const e of shortEncounters(s.clinic)){
  validate(e,s);
  for(const r of e.people)if([0,1,2,3,4,5,22].includes(r)){
   assert([...bank(s,r).values()].some(b=>b.e.q===e.q&&b.e.a===e.a),[s.code,r,e.q])
  }
 }
 for(const spec of adventures){
  assert(compatible(spec,c));assert.notDeepEqual(spec.make(false),spec.make(true));
  for(const initial of spec.start)for(const variant of [0,1])for(const branch of [0,1]){
   const v=makeVisit(spec.id,c,initial,()=>.5,variant);paths++;
   assert.equal(v.story.length,2);assert.equal(v.pages,5);
   assert.equal(v.story[1].fork[1].length,2);
   assert.notEqual(...v.story[1].fork[1].map(r=>r[2].at(-1).outcome));
   for(let i=0;i<v.pages;i++){
    const e=v.story[i],r=i?e.people[(i+branch)%2]:initial;
    assert(e.people.includes(r));validate(e,s);
    bookmark(memory,v,i,r);
    const fresh=fromBookmark(copy(memory),spec,c,initial);
    restores++;assert.equal(fresh.at,i);assert.equal(fresh.v.variant,variant);
    assert.equal(fresh.role,r);
    assert.deepEqual(fresh.v.story[i],e);
    assert.deepEqual(fresh.v.log.map(x=>[x.player,x.docs,x.choice]),v.log.map(x=>[x.player,x.docs,x.choice]));
    assert.equal(mark(memory,campuses[(s.index+1)%17],spec.id),null);
    const entry={entry:e,player:r,docs:[]};v.log.push(entry);
    if(e.fork){
     const [label,choice,steps]=e.fork[1][branch];
     v.branch=branch;v.decisions.push(label);v.story.push(...steps);entry.choice=choice
    }
    if(i===3){
     assert.equal(e.paper.length,1);
     const t=e.paper[0];assert(t.title&&t.hint&&t.body);assert.equal(new Set(t.answers).size,3);
     entry.docs.push(t.answers[0])
    }
   }
   assert.equal(v.log.length,5);assert(v.story.at(-1).outcome);
   assert(collect(memory,v));assert(endings(memory,v.id)&(1<<branch));
   assert(endingHtml(kit,v,memory).includes(v.story.at(-1).outcome));
   assert.equal(mark(memory,s,v.id),null);assert.equal(fromBookmark(memory,spec,c,initial).v.variant,1-variant)
  }
 }
}
assert.equal(totalEndings(memory),16);
assert.equal(paths,1088);assert.equal(restores,5440);
const first=campuses[0],role=5,day=21269;
const state=readState(),walk={},p=todayPlan(state,walk,first,role,day);
p.tasks[0]={k:'d:aulki',again:'aulki'};
p.tasks.forEach(t=>finishTask(state,walk,first,role,p,t));
addMiss(state,first,role,day,'aulki','d:aulki');
const again=todayPlan(state,walk,first,role,day+1).tasks.find(t=>t.again==='aulki');
assert(again&&again.k!=='d:aulki');
const reverse=open(first,role,walk,{k:'e:aulki'}).entries[0];
assert.equal(reverse.sides[role].replies[0],dictionary.aulki.d);
assert.equal(turnFor(reverse,role,aids(0,true)).beat,'pick');
const bad={[first.key+'/zorroak']:{role:999,roles:[4,0],at:2,variant:1,branch:0,start:4,changes:0}};
assert.equal(fromBookmark(bad,adventures[0],centre(first.key),4).at,0);
console.log({adventures:adventures.length,endings:totalEndings(memory),centres:campuses.length,paths,restores,tested,short: moments.length});
