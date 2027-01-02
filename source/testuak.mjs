import {pathToFileURL} from 'node:url';
// Collects every Basque text of the game for language review.
// node source/testuak.mjs out.json   (needs the `typescript` package to read interface strings)
import {writeFileSync,readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {execSync} from 'node:child_process';
import {cast} from '../dist/actors.mjs';
import {dictionary} from '../dist/words.mjs';
import {samples} from '../dist/examples.mjs';
import {itzulpenak} from '../dist/itzulpenak.mjs';
import {extraWords,trays,films,taskFor} from '../dist/txanda.mjs';
import {verbs,topics as extraTopics} from '../dist/aberastu.mjs';
import {scenes} from '../dist/laburra.mjs';
import {notices} from '../dist/errotuluak.mjs';
import {sectors,plans} from '../dist/wings.mjs';
import {situations} from '../dist/rounds.mjs';
import {catalogue,makeVisit,rooms,shortEncounters} from '../dist/visits.mjs';
import {centres,compatible,rules} from '../dist/centres.mjs';
import {campuses} from '../dist/zentroak.mjs';
import {stepAt,chapterTitles} from '../dist/bidea.mjs';
import {routes} from '../dist/stories.mjs';
import {beds,bedsideCase} from '../dist/oheak.mjs';
import {errands} from '../dist/routine.mjs';
import {guidance} from '../dist/aholkularitza.mjs';
import {themes,jobNames} from '../dist/hasiera.mjs';
import {strengths} from '../dist/eguna.mjs';
import {series,chapters} from '../dist/hariak.mjs';
import {buildScene} from '../dist/abenturak.mjs';
import {exchange} from '../dist/visits.mjs';
import {glyphs} from '../dist/icons.mjs';

const seen=new Set(),known=new Set(),name=i=>typeof i==='number'?cast[i][0]:{paper:'Orria',wheel:'Gurpil-aulkia',lift:'Igogailua'}[i]||String(i);
const learn=s=>{for(const p of String(s).split('|'))known.add(p.trim());known.add(String(s).split('|').join(' '))};
const jobs=[22,0,1,2,3,4,5],out={};
const items=Object.fromEntries;
// One exchange: who asks whom, the right answer, the two wrong ones, the clue and the closing line.
function talk(e){
 const [a,b]=e.people,A=e.sides[a],B=e.sides[b],key=e.q+'|'+e.a;
 if(seen.has(key))return null;seen.add(key);
 const wrong=Array.isArray(B.replies)?B.replies.slice(1):[];
 const lines=[['q',e.q],['a',e.a],...wrong.map(x=>['x',x])];
 if(B.answer&&B.answer!==e.a)lines.push(['r',B.answer]);
 const auto=/^Hasi honela/;
 if(B.hint)lines.push(['h',B.hint]);
 for(const g of new Set([A.goal,B.goal,e.reminder]))if(g&&!lines.some(l=>l[1]===g)&&!auto.test(g))lines.push(['g',g]);
 lines.forEach(l=>learn(l[1]));
 return {who:name(a)+' → '+name(b),word:e.word,lines}
}
const byRoom=new Map();
const put=(e,room=e.room)=>{const t=talk(e);if(!t)return;const [zone,label]=rooms[room],k=(sectors[zone]?.label||zone)+' · '+label;(byRoom.get(k)||byRoom.set(k,[]).get(k)).push(t)};
for(const z of Object.keys(sectors))for(const r of jobs)for(const s of situations(z,r))s.forEach(e=>put(e));
for(const s of campuses)for(const r of jobs)for(let round=0;round<6;round++)for(let i=0;i<9;i++){const e=stepAt(s,r,round,i).e;if(e)put(e)}
for(const e of shortEncounters(false))put(e);
out.dialogues=[...byRoom].map(([room,list])=>({room,list}));

// Visits have several endings: draw them many times to see every branch.
out.visits=[];
for(const v of catalogue){
 const list=[],extra=new Set(v.adventure?[v.focus]:[]);
 // Forms are taken from one centre of each kind: the rest only change addresses.
 const typical=['ap','tx','sa','out'].map(k=>centres.find(c=>c.kind===k&&compatible(v,c)));
 for(const c of centres)if(compatible(v,c))for(const start of v.start)for(let n=0;n<14;n++){
  let k=n;const rnd=()=>{k=(k*7919+104729)%1000003;return k/1000003};
  const walk=story=>{for(const e of story){
   const t=talk(e);if(t)list.push(t);
   if(e.outcome)extra.add('Amaiera · '+e.outcome);
   if(typical.includes(c)&&e.document)extra.add('Agiria · '+e.document);
   if(typical.includes(c))for(const p of e.paper||[]){extra.add(p.title);if(v.adventure||v.hospital)extra.add(p.body);p.answers.forEach((x,i)=>extra.add((i?'✗ ':'✓ ')+x));if(p.hint)extra.add('Pista · '+p.hint);if(p.text)extra.add(p.text)}
   if(e.fork){extra.add(e.fork[0]);for(const [l,r,more] of e.fork[1]){extra.add('Aukera · '+l);if(r)extra.add('Erregistroa · '+r);walk(more||[])}}
  }};
  walk(makeVisit(v.id,c,start,rnd,v.adventure?n%2:undefined).story)
 }
 [...extra].forEach(x=>learn(x.replace(/^(✓|✗|Pista ·|Aukera ·|Agiria ·|Erregistroa ·) /,'')));learn(v.name);learn(v.description);
 out.visits.push({name:v.name,description:v.description,list,extra:[...extra]})
}
for(const c of [...Object.values(chapters),...series]){
 const rows=c.options?[...c.before,c.step,...c.options.map(b=>b.scene)]:[...c.first,...c.second,...c.finals.map(b=>b.scene)];
 const extra=c.options?[c.fork,...c.options.flatMap(b=>[b.label,b.outcome])]:c.finals.map(z=>z.outcome);
 const list=rows.map(row=>talk(buildScene(row,exchange))).filter(Boolean);
 extra.forEach(learn);learn(c.name);
 out.visits.push({name:c.name,description:c.options?'Jarraipena':'Bi istorioen amaiera',list,extra})
}
out.stories=routes.flatMap((r,i)=>r.map(s=>({name:name(i)+' · '+s.name,list:s.story.map(x=>{const right=Array.isArray(x.replies)?x.replies[0]:x.replies.split('|').join(' ');
 const lines=[['q',x.line],['a',right],...(Array.isArray(x.replies)?x.replies.slice(1).map(y=>['x',y]):[]),['r',x.answer],['h',x.hint],['g',x.goal]].filter(l=>l[1]);lines.forEach(l=>learn(l[1]));learn(s.name);return {who:name(x.to)+' → '+name(i),word:x.word,lines}})})));
out.words=Object.entries({...dictionary,...extraWords}).sort(([a],[b])=>a.localeCompare(b,'eu')).map(([w,x])=>{const row=[w,x.d,x.sample||samples[w]||'',itzulpenak[w]||''];row.forEach(learn);return row});
out.verbs=Object.entries(verbs).map(([word,v])=>({who:word,lines:[['q',v.line],['a',v.answer],...v.foils.map(x=>['x',x]),['h',v.hint],['h',v.why]]}));
out.verbs.forEach(t=>t.lines.forEach(row=>learn(row[1])));
Object.keys(extraTopics).forEach(learn);
out.scenes=scenes.map(x=>{const lines=[['q',x.line],['a',x.good],['x',x.hizk[0]],['c',x.hizk[1]],['h',x.hizk[2]],['x',x.tratu[0]],['c',x.tratu[1]],['h',x.tratu[2]],['r',x.reply],['g',x.goal]].filter(l=>l[1]);lines.forEach(l=>learn(l[1]));return {who:x.who.map(name).join(' / ')+' → '+name(2),word:x.word,lines,es:[x.es,x.goodEs]}});
out.signs=Object.values(notices).map(n=>{[n.printed,n.answer,...n.options,...n.reasons,n.prompt].filter(Boolean).forEach(learn);return {prompt:n.prompt,type:n.type,room:n.room,printed:n.printed,answer:n.answer,wrong:n.options.filter(o=>o!==n.answer&&o!==n.printed),reasons:n.reasons}});
const practice=new Map();
for(const r of jobs.slice(1))for(const c of [false,true])for(let n=0;n<16;n++){const t=taskFor(r,c,n);for(const {item} of t.questions){const g=practice.get(t.title)||practice.set(t.title,new Map()).get(t.title);
 g.set(item[0]+item[1],t.film?[t.film[0],item[0]]:item.filter(x=>typeof x==='string'&&(/ |\./.test(x)||x===item[0])))}learn(t.title)}
out.practice=[...practice].map(([title,m])=>({title,rows:[...m.values()].map(r=>{r.forEach(learn);return r})}));
out.beds=[1,2,3].flatMap(r=>beds.map(b=>{const c=bedsideCase(b,r,0);const lines=c.lines.flatMap(l=>[['q',l.text],['a',l.response],...l.choices.filter(x=>x!==l.response).map(x=>['x',x]),['h',l.hint]]).concat([['r',c.end]]);lines.forEach(l=>learn(l[1]));learn(c.title);return {who:b.name+' → '+name(r),title:c.title+' · '+b.place,word:c.word,lines}}));
out.chats=Object.values(errands).flat().map(([a,b,,q,r])=>{learn(q);learn(r);return [name(a)+' → '+name(b),q,r]});
out.info=guidance.map(g=>{g.slice(0,3).forEach(learn);return g.slice(0,3)});
out.rules=Object.values(rules);out.rules.forEach(learn);
out.themes=jobs.map(r=>{learn(themes[r][4]);learn(jobNames[r]);return [jobNames[r],themes[r][4],strengths(r).map(s=>{learn(s.name);return s.name}).join(' · ')]});
out.places=[...new Set([...Object.keys(extraTopics),...Object.values(sectors).flatMap(s=>[s.label,s.a,s.b]),...Object.values(rooms).map(r=>r[1]),...Object.values(plans).map(p=>p.name),...cast.map(c=>c[1]),...campuses.flatMap(s=>[s.title,...chapterTitles(s)])])].filter(Boolean);out.places.forEach(learn);

// Allow the audit to inspect generated dialogue without the optional TypeScript toolchain.
export {out as corpus};
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
// Interface: every string literal with visible words, cleaned of markup.
const ts=createRequire(execSync('npm root -g').toString().trim()+'/x.js')('typescript');
const css=new Set('soft wide action go opt chip word round utility marker portal help menu full tried done'.split(' '));
out.ui=[];
for(const [file,label] of [['hasiera','Pantallas nuevas: inicio, centros, personajes, cierre y diario'],['ebaluazioa','Puntuación y ordenación'],['ibilbideak','Aventuras y desenlaces'],['segidak','Historias conectadas'],['ospitalean','Situaciones hospitalarias'],['game','Menú, ayuda, visitas, diccionario y repaso'],['stroll','Paseo libre'],['norabidea','Indicaciones del camino'],['bidea','Itinerario'],['planoa','Plano'],['praktika','Ejercicios de vocabulario'],['berrikusi','Cuaderno de Eneko'],['oheak','Llamadas de cama'],['esaldiak','Tipos de consulta de Eneko'],['wings','Plantas y puertas'],['aholkularitza','Aprender euskera']]){
 const src=ts.createSourceFile(file,readFileSync(new URL('../dist/'+file+'.mjs',import.meta.url),'utf8'),ts.ScriptTarget.Latest,true),found=new Set();
 const visit=n=>{
  // The old agenda menu is never shown: the shift lives on the character card.
  if(ts.isImportDeclaration(n)||ts.isFunctionDeclaration(n)&&['shiftMenu','lessonBar','fail'].includes(n.name?.text))return;
  if((ts.isStringLiteral(n)||ts.isNoSubstitutionTemplateLiteral(n))&&!(ts.isPropertyAssignment(n.parent)&&n.parent.name===n)){
   const s=n.text,bits=[...s.matchAll(/(?:aria-label|title|placeholder|alt)="([^"]{3,})/g)].map(m=>m[1]);
   bits.push(...s.replace(/<[^>]*(>|$)/g,'\n').replace(/^[^<>\n]*">?/,m=>/[="]/.test(m)?'\n':m).replace(/^[^<\n]*>/,'\n').split('\n'));
   for(let b of bits){
    b=b.replace(/\s+/g,' ').replace(/^(?:[\s·:,–]|-(?!\p{L}))+|[\s·:–-]+$/gu,'').trim();
    if(b.length<3||known.has(b)||glyphs[b]||/^[(.\/]|^m\d|mismatch|^(Escape|Enter|Arrow\w+)$|FPS|EZ ERABILI|^Hospital$|^episode |^player-id|^action |^marker |^utility |^noticeBtn|^planStop|^dot /.test(b)||/[{}=#_\\$|]|^\W+$|\.(mjs|webp|svg|css|png)|https?:|^[a-z]+:|^M[\d.]|px|rgba|var\(|^[\d.\s-]+$/.test(b))continue;
    const words=b.split(' ');
    if(!/^[A-ZÁÉÍÓÚÑ«¡¿+−]/.test(b)&&(words.length<2||words.every(w=>css.has(w)||/^[a-z]+[A-Z]|-/.test(w))))continue;
    if(/^[A-Z][A-Za-z0-9]*$/.test(b)&&(/[A-Z].*[A-Z]|\d/.test(b.slice(1))))continue;
    found.add(b)
   }
  }
  ts.forEachChild(n,visit)
 };
 visit(src);if(found.size)out.ui.push({label,file,rows:[...found]});found.forEach(learn)
}
writeFileSync(process.argv[2],JSON.stringify(out,null,1));
const n=l=>l.reduce((a,x)=>a+x.list.length,0);
console.log({words:out.words.length,scenes:out.scenes.length,dialogues:n(out.dialogues),visits:n(out.visits),visitTexts:out.visits.reduce((a,v)=>a+v.extra.length,0),stories:n(out.stories),signs:out.signs.length,practice:out.practice.map(p=>p.rows.length),beds:out.beds.length,ui:out.ui.map(u=>u.file+' '+u.rows.length),places:out.places.length});
}
