import {strict as assert} from 'node:assert';
import {terms,topics,verbs,verbRound,answerVerb,advanceVerb,verbHtml} from '../dist/aberastu.mjs';
import {dictionary} from '../dist/words.mjs';
import {extraWords} from '../dist/txanda.mjs';
import {samples,hideWord} from '../dist/examples.mjs';
import {itzulpenak} from '../dist/itzulpenak.mjs';
import {matchesWord,rivals} from '../dist/ebaluazioa.mjs';
import {open} from '../dist/eguna.mjs';
import {campuses} from '../dist/zentroak.mjs';
const all={...dictionary,...extraWords};
assert.equal(Object.keys(all).length,395);
assert.equal(Object.keys(topics).length,14);
assert.deepEqual(Object.values(topics).flat().sort(),Object.keys(terms).sort());
assert.equal(new Set(Object.values(terms).map(v=>v.key)).size,112);
for(const list of Object.values(topics)){
 assert.equal(list.length,8);
 for(const k of list){
  assert.equal(terms[k].key,dictionary[k].key);assert.equal(terms[k].es,itzulpenak[k]);
  assert.equal(terms[k].sample,samples[k]);
  assert(hideWord(samples[k],k).includes('_____'),k);
  assert(matchesWord(k,terms[k].es,itzulpenak[k]));
  assert.equal(rivals(k,list,all).length,2)
 }
}
assert(matchesWord('termometro','TERMOMETRO','termómetro'));
assert(matchesWord('osasun-etxe','osasun etxe'));
assert(matchesWord('giltzurrun','riñon',itzulpenak.giltzurrun));
let attempts=0;
for(const s of campuses)for(const r of [22,0,1,2,3,4,5])for(const w of Object.keys(terms)){
 const v=open(s,r,{}, {k:'d:'+w}).entries[0].sides[r].replies;
 assert.equal(v[0],w);assert.equal(new Set(v).size,3);
 assert(v.every(k=>all[k]));attempts++
}
const blocks=Object.keys(verbs),act=(k,label)=>'<button>'+label+'</button>';
assert.equal(blocks.length,30);
for(let start=0;start<blocks.length;start+=5){
 for(const misses of [0,1,2]){
  const round=verbRound(keys=>[...keys].reverse(),blocks.slice(start,start+5));
  for(const t of round.turns){
   assert.equal(new Set(t.options).size,3);
   assert.equal(t.line.split('___').length,2);
   assert(!advanceVerb(round));assert(!answerVerb(round,-1));
   for(const foil of t.foils.slice(0,misses)){
    assert(answerVerb(round,t.options.indexOf(foil)));
    assert(verbHtml(round,act).includes(t.hint));
    assert(!answerVerb(round,t.options.indexOf(foil)))
   }
   assert(answerVerb(round,t.options.indexOf(t.answer)));
   assert(!answerVerb(round,t.options.indexOf(t.answer)));
   assert(verbHtml(round,act).includes(t.why));
   assert(advanceVerb(round))
  }
  assert(!advanceVerb(round));assert(!answerVerb(round,0));
  assert(verbHtml(round,act).includes((misses?0:5)+' / 5 lehen saiakeran'))
 }
}
console.log({terms:Object.keys(terms).length,topics:Object.keys(topics).length,verbs:blocks.length,attempts});
