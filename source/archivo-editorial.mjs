// node source/archivo-editorial.mjs > osabizi.json
// Solo material del juego. No se conecta a la base de datos ni lee partidas.
import {readFileSync} from 'node:fs';
import {adventures,moments} from '../dist/abenturak.mjs';
import {series,chapters} from '../dist/hariak.mjs';
import {cases} from '../dist/ospitalean.mjs';
import {corpus} from './testuak.mjs';
import {dictionary} from '../dist/words.mjs';
import {terms,topics,verbs} from '../dist/aberastu.mjs';
import {compareText,reorderText} from '../dist/ebaluazioa.mjs';
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const {version}=read('../package.json');
const rows=[];
const add=(seccion,codigo,contenido)=>rows.push({version,seccion,codigo,contenido});
for(const [section,list] of Object.entries(corpus)){
 for(const [i,row] of list.entries()){
  const id=String(i+1).padStart(3,'0');
  if(section==='words'){
   const [eu,definition,example,es]=row;
   add(section,eu,{eu,definition,example,es,source:dictionary[eu]?.key||'OsaBizi',extended:!!terms[eu]});
  }else if(section==='verbs')add(section,row.who,verbs[row.who]);
  else if(['dialogues','visits','stories'].includes(section)){
   const {list:turns,...meta}=row;
   add(section,id,meta);
   for(const [n,turn] of turns.entries())add(section,id+'.'+String(n+1).padStart(3,'0'),turn)
  }else add(section,id,row)
 }
}
for(const {make,...spec} of adventures){
 for(const variant of [0,1])add('abenturak',spec.id+'/'+variant,{...spec,...make(variant===1)})
}
for(const [id,item] of Object.entries(chapters))add('jarraipenak',id,item);
for(const row of cases)add('ospitalean',row.id,row);
for(const group of series)add('loturak',group.id,group);
for(const [i,row] of moments.entries())add('egunerokoak','M-'+String(i+1).padStart(3,'0'),row);
for(const [name,list] of Object.entries(topics))add('topics',name,list);
for(const entry of read('./revision-v17.json'))add('revision_v16',entry.código,entry);
add('feedback','compare',compareText);
add('feedback','broken',reorderText);
if(new Set(rows.map(r=>r.seccion+'/'+r.codigo)).size!==rows.length)throw Error('Código duplicado');
process.stdout.write(JSON.stringify(rows));
