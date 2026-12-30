import {strict as assert} from 'node:assert';
import {cast,model} from '../dist/actors.mjs';
import {notices,sectorTexts} from '../dist/errotuluak.mjs';
import {editorial} from '../dist/berrikusi.mjs';
import {stroll} from '../dist/stroll.mjs';
import {jobsList,deskPosition,populate} from '../dist/routine.mjs';
import {sectors} from '../dist/wings.mjs';
import {sources} from '../dist/aholkularitza.mjs';
import {situations} from '../dist/rounds.mjs';
import {icon} from '../dist/icons.mjs';
import {jobs} from '../dist/stories.mjs';
import {dictionary} from '../dist/words.mjs';
import {walkable,setMap} from '../dist/map.mjs';
assert.deepEqual(cast[22].slice(0,2),['Eneko','Euskara-teknikaria']);
const enekoParts=model(22);
const faceParts=enekoParts.filter(p=>p[8]==='head'&&p[2]>.29);
assert(!faceParts.some(p=>p[1]<1.46&&p[6]===cast[22][3]),'Eneko bizarra kenduta');
assert(!faceParts.some(p=>p[1]>1.39&&p[1]<1.66&&p[2]>.4),'Eneko betaurrekorik gabe');
assert.equal(cast[22][4],'e21432');
for(const side of [-1,1]){
 const stripes=enekoParts.filter(p=>p[8]==='body'&&p[6]==='ffffff'&&p[4]>.55&&p[2]*side>0);
 assert(stripes.some(p=>p[0]<0)&&stripes.some(p=>p[0]>0),'Athleticen marra zuriak');
}
for(let id=22;id<cast.length;id++)assert(dictionary[jobs[id]],cast[id][0]);
for(const key of ['ospitalea','auzoa']){
 const zone=sectors[key];
 setMap(zone.id);
 const group=populate(zone.id,22,[zone.x-1.71,3.33]);
 const [x,z]=deskPosition(group,group[22],zone);
 const ane=group[0];
 for(const [u,v] of [ane.home,...ane.calls])assert(Math.hypot(u-x,v-z)>1.25);
 assert(walkable(x,z));
 ane.x=x;ane.z=z;
 const [altX,altZ]=deskPosition(group,group[22],zone);
 assert(walkable(altX,altZ)&&Math.hypot(altX-x,altZ-z)>1);
}
const entries=Object.values(notices);
assert.equal(entries.length,38);
assert.equal(entries.filter(t=>t.answer!==t.printed).length,18);
const advice=new Set(),usage=new Set();
for(const s of Object.values(sectors)){
 const forms=sectorTexts(s.key);assert.deepEqual(forms.map(t=>t.room),[s.a,s.b]);
 for(const [e] of situations(s.key,22)){
  assert.equal(e.people[1],22);assert(e.sides[22].hint);
  if(e.advice>=0)advice.add(e.advice);else usage.add(e.q);
 }
}
assert.equal(advice.size,6);assert.equal(usage.size,65);
let content='',title='',saves=0;
const noop=()=>'',sheet={open:false,close(){this.open=false}};
const memory={};
const api={
 memory,sheet,ico:icon,save:()=>saves++,
 act:(cmd,body,cls,attrs)=>'<button data-cmd="'+cmd+'" class="'+cls+'" '+(attrs||'')+'>'+body+'</button>',
 show:(a,b)=>{title=a;content=b;sheet.open=true}
};
const els=()=>({classList:{add(){},remove(){}},style:{},firstElementChild:{style:{}},lastChild:{style:{}},
 querySelector:()=>({}),getBoundingClientRect:()=>({top:670,bottom:63}),contains:()=>false,replaceChildren(){},insertAdjacentHTML(){}});
global.document={getElementById:els};
let hero=null,contact,conversation;
const panel=els();
const walk=stroll({...api,
 stage:{w:1240,h:815,scale:45,point:()=>[500,300],camera:noop,setRoom:async()=>{},
 render:(crowd,id)=>{hero=crowd.find(p=>p.id===id);assert(hero);for(const a of crowd)assert(walkable(a.x,a.z),'Invalid '+a.id+' '+[a.x,a.z])}},
 portrait:noop,square:noop,utility:noop,player:els(),panel,utilities:els(),pins:els(),notify:msg=>assert.fail(msg),held:new Set(),reduced:()=>false,ambulance:{naturalWidth:80,decode:async()=>{}},
 learn:noop,changed:noop,seen:new Set(),talk:(e,all)=>{conversation=e;contact=all[e.sides[22].to]}
},22,'behea');
let frame=0;
const tick=async(n=1)=>{for(let i=0;i<n;i++){walk.draw(.083,.083*frame++);await Promise.resolve()}};
const waitFor=async(condition,key)=>{for(let i=0;i<620&&!condition();i++)await tick();assert(condition(),key+' '+walk.floor+' '+panel.innerHTML.slice(0,310))};
walk.start();await tick(150);assert(!walk.current);walk.command('wask');
assert(walk.current);walk.command('wmeet');await waitFor(()=>!!conversation,'consult');
assert(conversation.people.includes(22));
assert(Math.hypot(contact.x-hero.x,contact.z-hero.z)<3.05);
walk.resume(true);
const choices=()=>Array.from(content.matchAll(/wproof:(\d)"[^>]*><b>.<\/b><span>([^<]*)<\/span>/g),m=>m[2]);
const pick=answer=>{const i=choices().indexOf(answer);assert(i>=0,answer);walk.command('wproof',String(i))};
const ref=editorial(api,noop,(t,go)=>go());
let index=0;
for(const t of entries){
 assert.equal(new Set(t.options).size,3);
 assert(t.options.every(Boolean)&&t.reasons.every(Boolean));
 assert.equal(new Set(t.reasons).size,2);
 assert(ref.tile(t).includes(t.printed));assert.equal(ref.tile(t,true),'');
 walk.command('wread',t.key);
 await waitFor(()=>sheet.open,t.key);
 assert.equal(walk.floor,t.zone.id);
 assert.equal(title,'Eneko · '+t.type);
 assert(content.includes(t.printed));
 assert.equal(choices().length,3);
 assert(choices().includes('Dagoen bezala utzi'));
 const right=t.answer===t.printed?'Dagoen bezala utzi':t.answer;
 if(index===0){
   pick(choices().find(o=>o!==right));
   assert(content.includes('disabled'));
   assert(!ref.done(t))
 }
 pick(right);
 assert.equal(choices().length,2);
 assert(content.includes(t.answer));
 assert(!ref.done(t));pick(t.reasons[0]);
 assert(ref.done(t));assert.equal(ref.count(),++index);assert(ref.tile(t).includes(t.answer));
 assert.equal(memory.audited[t.key],index===1?1:2);
 assert(ref.tile(t,true).includes('wposted:'));
 assert(ref.tile(t,true).includes(t.answer));
 if(index===1){
  walk.command('wretry');pick(right);pick(t.reasons[0]);
  assert.equal(ref.count(),1);assert.equal(memory.audited[t.key],2)
 }
 sheet.close();
}
walk.command('wlist');
assert.equal(title,'Enekoren koadernoa');assert(content.includes('18 zuzenduta'));
assert.equal(content.match(/wread:/g).length,38);
walk.command('wstudy');for(const [,url] of sources)assert(content.includes(url));
assert(content.includes('amaitu dira'));
sheet.close();walk.command('wprofile','1');await tick(23);assert.equal(walk.job,1);
walk.command('wlog');assert(content.includes('Enekok berrikusita'));
walk.command('wposted',entries[0].key);
assert(content.includes(entries[0].answer));assert(!content.includes(entries[0].printed));
assert(!content.includes('wproof:'));sheet.close();
walk.command('wprofile','22');await tick(23);assert.equal(walk.job,22);assert(panel.innerHTML.includes('38 / 38'));
walk.end();
assert.equal(jobsList[0],22);
for(const first of ['behea','auzoan']){
 const game=stroll({...api,
  stage:{w:844,h:390,scale:28,point:()=>[350,190],camera:noop,setRoom:async()=>{},
   render:(crowd,id)=>{hero=crowd.find(p=>p.id===id);contact=crowd.find(p=>p.id===22)}},
  portrait:noop,square:noop,utility:noop,player:els(),panel,utilities:els(),pins:els(),notify:msg=>assert.fail(msg),held:new Set(),reduced:()=>false,ambulance:{naturalWidth:80,decode:async()=>{}},
  learn:noop,changed:noop,seen:new Set(),talk:noop
 },0,first);
 sheet.close();game.start();
 for(let i=0;i<28;i++){game.draw(.083,.083*i);await Promise.resolve()}
 assert(hero.id===0&&contact.id===22);
 assert(Math.hypot(contact.x-hero.x,contact.z-hero.z)<4);
 game.command('wroles');assert(content.indexOf('wprofile:22')<content.indexOf('wprofile:0'));
 game.command('wmap');assert(content.includes('weneko'));
 game.command('weneko');assert(title.includes('Eneko'));assert(content.includes('Eneko izan'));
 const pos=[contact.x,contact.z];
 game.command('wprofile','22');game.draw(.1,2.4);
 assert.equal(hero.id,22);assert.deepEqual([hero.x,hero.z],pos);assert(panel.innerHTML.includes('Kartela'));
 game.end()
}
const reloaded=editorial({...api,memory:JSON.parse(JSON.stringify(memory))},noop,(t,done)=>done());
assert.equal(reloaded.count(),38);assert(saves>=38);
reloaded.command('wread',entries[0].key);
assert(content.includes('Berriro landu'));
console.log('Eneko: all 38 sign walks and two-stage checks, 18 corrections, retry, diary, 65 local consultations, 6 training topics, staff switch and saved progress verified.');
