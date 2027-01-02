import {strict as assert} from 'node:assert';
import {campuses} from '../dist/zentroak.mjs';
import {cast,localNames,setTeam} from '../dist/actors.mjs';
import {centres,centre,compatible,sources} from '../dist/centres.mjs';
import {hospitalTerms} from '../dist/ospitale-hitzak.mjs';
import {cases,units,hospitalHtml} from '../dist/ospitalean.mjs';
import {rooms,catalogue,makeVisit} from '../dist/visits.mjs';
import {aids,areasOf,bank,check,turnFor} from '../dist/eguna.mjs';
import {glyphs} from '../dist/icons.mjs';
import {dictionary} from '../dist/words.mjs';
import {matchesWord,rivals} from '../dist/ebaluazioa.mjs';
const kit={act:(c,b)=>'<button data-cmd="'+c+'">'+b+'</button>',ico:k=>{assert(glyphs[k],k);return ''}};
const words=Object.keys(hospitalTerms).sort();
assert.equal(campuses.length,17);
assert.equal(cases.length,12);
assert.equal(words.length,48);
assert.equal(new Set(Object.values(hospitalTerms).map(x=>x.key)).size,48);
assert.equal(new Set(catalogue.map(x=>x.id)).size,catalogue.length);
assert.equal(new Set(cases.flatMap(v=>v.steps.map(s=>s.q))).size,48);
assert.equal(units.length,6);
assert.deepEqual(units.flatMap(u=>u.words).sort(),words);
for(const {words,list} of units){
 assert.equal(words.length,8);assert.equal(list.length,2);
 assert.deepEqual(list.flatMap(v=>v.steps.map(s=>s.word)).sort(),[...words].sort())
}
assert(matchesWord('eskaner','TAC'));
assert(matchesWord('oxigeno-saturazio','spo2'));
for(const [term,other] of [['elektrokardiografo','elektrokardiograma'],['arnastu','inhalatu'],['ohe','ohe artikulatu'],['makulu','bastoi']]){
 assert(dictionary[term]&&dictionary[other],term+' / '+other);
 assert(!rivals(term,[other],dictionary,words).includes(other))
}
const menu=hospitalHtml(kit,'tx',{'v:ontzia':true});
assert(menu.includes('Osatuta · 1 / 12'));
for(const [i] of units.entries())assert(menu.includes('hospitalWords:'+i+'"'));
for(const v of cases){
 assert(menu.includes('case:'+v.id+'"'));
 assert.deepEqual(centres.filter(c=>compatible(v,c)).map(c=>c.key).sort(),['sa','tx']);
 assert(v.start.length&&v.steps.length===4)
}
function clean(s){
 assert(s&&s.trim()===s&&!/undefined|null|\s\s|\s[.,?!]|[<>|]/.test(s),s);
 assert.equal(localNames(s),s)
}
let paths=0,turns=0,daily=0;
for(const site of campuses){
 setTeam(site.index);
 const c=centre(site.key);
 if(!['tx','sa'].includes(site.key)){
  for(const v of cases)assert.throws(()=>makeVisit(v.id,c,0),/Zentroa/);
  continue
 }
 for(const spec of cases){
  const v=makeVisit(spec.id,c,spec.start[0]);
  assert([...v.refs].every(k=>sources[k]));
  assert.equal(v.story.filter(s=>s.paper).length,1);
  const {title,body,answers,hint}=v.story.at(-1).paper[0];
  assert.equal(new Set(answers).size,3);
  assert.equal(answers[0],spec.reading.answers[0]);
  [v.name,v.description,title,body,hint,...answers].forEach(clean);
  for(const [j,e] of v.story.entries()){
   assert(areasOf(site).includes(rooms[e.room][0]));
   assert.equal(e.reminder,spec.steps[j].context);
   assert.equal(e.a,spec.steps[j].ok);
   [e.q,e.a,e.reminder].forEach(clean);
   for(const role of e.people){
    const s=e.sides[role];assert(cast[role]&&cast[s.to]);
    [s.hint,s.line,s.answer].forEach(clean);
    if(!s.compose)s.replies.forEach(clean);
    if(role<=5||role===22){
     assert([...bank(site,role).values()].some(b=>b.e.q===e.q&&b.e.a===e.a&&b.e.reminder===e.reminder),v.id+'/'+role+'/'+j);
     daily++
    }
   }
  }
  // Lau elkarrizketetako bakoitzean bi roletako edozein aukeratuta.
  for(let mask=0;mask<16;mask++){
   paths++;
   for(const [j,e] of v.story.entries()){
    const role=e.people[(mask>>j)&1],side=e.sides[role];
    const t=turnFor(e,role,aids(0,false),()=>0.5);
    if(side.compose){
     assert.equal(t.own.length,3);assert.equal(t.own.join(' '),e.q);
     t.placed=[0,0,1];assert.equal(check(t),'wrong');
     t.placed=[0,1,2];assert.equal(check(t),'ok')
    }else{
     assert.equal(t.beat,'pick');assert.equal(new Set(side.replies).size,3);
     assert.equal(side.replies[0],e.a);assert.equal(t.right,e.a)
    }
    turns++
   }
  }
 }
}
assert.equal(paths,384);assert.equal(turns,1536);assert.equal(daily,148);
console.log({hospitals:2,visits:cases.length,words:words.length,paths,turns,daily});
