import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {dictionary} from '../dist/words.mjs';
import {extraWords} from '../dist/txanda.mjs';
import {turnHtml} from '../dist/hasiera.mjs';
import {notices} from '../dist/errotuluak.mjs';
import {asEntry,scenes,NURSE} from '../dist/laburra.mjs';
import {campuses} from '../dist/zentroak.mjs';
import {aids,bank,check,open,turnFor} from '../dist/eguna.mjs';
import {rivals,matchesWord,compareText} from '../dist/ebaluazioa.mjs';
import {readProgress} from '../dist/aurrerapena.mjs';

const words={...dictionary,...extraWords},pool=Object.keys(words);
const pairs=[['mediku','sendagile'],['azal','larruazal'],['gihar','muskulu'],['botika','sendagai'],['lagun','laguntzaile']];
for(const [a,b] of pairs)for(const [target,other] of [[a,b],[b,a]]){
 assert(words[target]&&words[other]);
 const choices=rivals(target,[other,target],words,pool);
 assert.equal(choices.length,2);
 assert(!choices.includes(other)&&!choices.includes(target))
}
for(const target of pool){
 const result=[target,...rivals(target,pool,words)];
 assert.equal(new Set(result).size,3);
 assert.equal(new Set(result.map(w=>words[w].d)).size,3)
}
assert(matchesWord('hatz lodi','Erpuru'));
assert(matchesWord('odol-lagin','odol-lagina'));
assert.equal(Object.values(notices).filter(n=>n.prompt).length,5);
const old={seen:['identifikazioa egiaztatu','odol-lagina'],miss:{'odol-lagina':{due:3}},plan:[{k:'s:108rhmx',done:true,f:['s:10cs8pk']},{k:'d:odol-lagina'}]};
const migrated=readProgress(JSON.stringify(old));
assert.deepEqual(migrated,{seen:['nortasuna egiaztatu','odol-lagin'],miss:{'odol-lagin':{due:3}},plan:[{k:'s:i1ljzl',done:true,f:['s:xitza6']},{k:'d:odol-lagin'}]});
assert.deepEqual(migrated,readProgress(JSON.stringify(migrated)));
const roles=[22,0,1,2,3,4,5];
let drills=0,entries=0;
assert.equal(campuses.length,17);
for(const site of campuses)for(const role of roles){
 for(const target of pairs.flat()){
  const options=open(site,role,{}, {k:'d:'+target}).entries[0].sides[role].replies;
  assert.equal(options[0],target);assert.equal(new Set(options).size,3);
  assert(options.every(w=>words[w]));
  for(const [a,b] of pairs)assert(!(options.includes(a)&&options.includes(b)));
  drills++
 }
 for(const {e} of bank(site,role).values()){
  const t=turnFor(e,role,aids(0,true));entries++;
  if(t.beat!=='build')continue;
  t.placed=t.own.map((_,i)=>i);
  assert.equal(check(t),'ok');
  if(t.placed.length>1){t.placed[0]=1;assert.equal(check(t),'wrong')}
 }
}
const kit={act:(k,s)=>s,ico:()=>'',portrait:()=>'',name:()=>''};
const counts={ok:0,wrong:0,broken:0,variant:0,compare:0};
for(const x of scenes){
 const a=aids(0,true),t=turnFor(asEntry(x),NURSE,a,()=>0.5);
 assert.equal(t.right,t.own.join(' '));
 const test=()=>{
  if(t.placed.length<t.own.length){
   for(const {i} of t.parts)if(!t.placed.includes(i)){t.placed.push(i);test();t.placed.pop()}
   return
  }
  const r=check(t);assert(Object.hasOwn(counts,r));counts[r]++;
  if(t.placed.some(i=>i>=t.own.length))assert.equal(r,'wrong');
  else if(t.placed.every((v,i)=>v===i))assert.equal(r,'ok');
  else assert(['compare','broken','variant'].includes(r));
 };
 test();
 t.placed=[...t.own.keys()].reverse();
 if(x.id==='erreleboa')assert.equal(check(t),'broken');
 if(x.id==='etxera'){t.placed=[0,2,1,3];assert.equal(check(t),'variant')}
 t.placed=[];
 for(const last of ['compare','broken','build']){
  const html=turnHtml(kit,{...t,misses:2,last,comparison:'test'},a,{role:NURSE,who:0,me:'Leire'});
  assert(!html.includes('undefined'));assert(html.includes('Eredua'));
  if(last==='compare')assert(html.includes(compareText))
 }
}
assert.equal(counts.ok,12);assert.equal(counts.variant,9);assert.equal(counts.wrong,10224);
assert.equal(Object.values(counts).reduce((a,b)=>a+b),10800);
const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
const {imports}=JSON.parse(html.split('<script type="importmap">')[1].split('</script>')[0]);
for(const mod of ['aurrerapena','ebaluazioa','eguna','hasiera'])assert.equal(imports['./'+mod+'.mjs'],'./'+mod+'.mjs?v=17.1');
console.log({centres:campuses.length,profiles:campuses.length*roles.length,entries,drills,definitions:pool.length,counts});

// These are the stable IDs in the V16 review, before the V17 export is sorted.
// Sample both generated scenarios and static UI fragments. Mechanics are tested above.
const {corpus}=await import('./testuak.mjs');
const review=JSON.parse(readFileSync(new URL('./revision-v17.json',import.meta.url),'utf8'));
const source=['./game.mjs',...Object.keys(imports)].filter(path=>path.endsWith('.mjs')).map(path=>readFileSync(new URL('../dist/'+path,import.meta.url),'utf8')).join('\n');
const material=(JSON.stringify(corpus)+'\n'+source).replaceAll('|',' ');
const totals={Corregir:0,Mejorar:0,Validar:0};
assert.equal(new Set(review.map(r=>r.código)).size,366);
let fields=0;
for(const r of review){
 totals[r.decisión]++;
 if(r.decisión==='Validar')assert(r.criterio||r.referencia);
 for(const [field,value] of Object.entries(r.campos)){
  fields++;
  if(field==='Mecánica'&&r.código.startsWith('H'))assert(pairs.flat().includes(value));
  else for(const fragment of value.replaceAll('|',' ').split(' — '))assert(fragment.length&&material.includes(fragment),r.código+' / '+field+' / '+fragment)
 }
}
assert.deepEqual(totals,{Corregir:78,Mejorar:259,Validar:29});
assert.equal(fields,454);
console.log({review:totals,fields});
