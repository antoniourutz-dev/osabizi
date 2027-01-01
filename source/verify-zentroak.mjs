import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {campuses,campusFor,outpatient,centreMenu} from '../dist/zentroak.mjs';
import {plans,arrangeBuildings,apFloor,landing,sectors,destinations} from '../dist/wings.mjs';
import {rebuildMaps,setMap,walkable} from '../dist/map.mjs';
import {populate} from '../dist/routine.mjs';
import {cast,model,localNames,patients} from '../dist/actors.mjs?v=17.1';
import {dress,buildPose,bedPose} from '../dist/voxels.mjs?v=17.1';
import {beds} from '../dist/oheak.mjs';
const names=cast.map(()=>new Set()),looks=cast.map(()=>new Set());
const foyer=new Set(),routes=new Set(),distinct=new Set(),primary=new Set();
let posts=0,doors=0;
function part(key){
 const bin=readFileSync(new URL('../dist/art/eraikinak/'+key+'.obz',import.meta.url));
 const n=bin.readUInt32LE(0);
 assert.equal(bin.toString('ascii',4,8),'RIFF',key);
 assert.equal(bin.toString('ascii',n+5,n+8),'PNG',key);
 assert.equal(bin.readUInt32BE(n+20),812,key);assert.equal(bin.readUInt32BE(n+24),580,key);
 return bin.toString('base64',16,150)
}
let compared=0;
for(const current of campuses){
 dress(current.index);
 for(const role of [0,1,2,3,4,5,22]){
  const choices=new Map();
  const html=centreMenu((cmd,body)=>{choices.set(cmd,body);return body},()=>'',current,role,{});
  assert(html.includes('class="centreMenu" data-fixed-team'));
  assert.equal(choices.size,17);
  for(const entry of campuses){
   dress(entry.index);
   assert(choices.get('campusPick:'+entry.code).includes(cast[role][0]+' · '+cast[role][1]));
   compared++
  }
  dress(current.index)
 }
}
dress(0);
const eneko=JSON.stringify(model(22)),pin=buildPose(22,-3,-1,0,false,false,0).pixels;
for(const s of campuses){
 const h=s.clinic?campusFor(false):s,c=s.clinic?s:campusFor(true);
 if(arrangeBuildings(h,c))rebuildMaps();
 dress(s.index);
 assert.equal(cast[22][0],'Eneko');
 assert.equal(JSON.stringify(model(22)),eneko);
 assert.deepEqual(buildPose(22,-3,-1,0,false,false,0).pixels,pin);
 assert.equal(new Set(cast.map(c=>c[0])).size,cast.length);
 for(let i=0;i<cast.length;i++){
  names[i].add(cast[i][0]);looks[i].add(JSON.stringify(model(i)));
  if(i<6)primary.add(cast[i][0])
 }
 assert.equal(localNames('Nora joan behar dut? Anestesia. Eneko.'),'Nora joan behar dut? Anestesia. Eneko.');
 if(s.code==='oz11')assert.equal(localNames('Aneri, Ikerrek, Unaik eta Maialenek.'),'Markeli, Olatzek, Libek eta Gaizkak.');
 if(s.code==='sa')assert.equal(localNames('Aneren laguna. Jonek.'),'Anderren laguna. Aroak.');
 if(!s.clinic){
  for(const bed of beds){
   assert.equal(bed.x,bed.area.x+6.958);
   const p=bedPose(bed.index,true,false);
   assert(p.bottom>p.top);assert.equal(patients[bed.index],localNames(['Joxe','Ainara','Rosa'][bed.index]))
  }
 }
 const thumbnail=readFileSync(new URL('../dist/art/eraikinak/'+s.code+'.webp',import.meta.url));
 assert.equal(thumbnail.toString('ascii',8,12),'WEBP');
 foyer.add(part(s.code));distinct.add(s.design);
 routes.add((s.clinic?plans.auzoan:plans.behea).row.map(r=>r.key).join());
 for(const p of Object.values(plans)){
  if(apFloor(p.id)!==s.clinic)continue;
  setMap(p.id);
  for(const zone of p.row){
   assert.equal(sectors[zone.key],zone);
   assert.equal(destinations[zone.left].x,zone.x-5*zone.hand);
   assert.equal(destinations[zone.right].x,zone.x+5*zone.hand)
  }
  for(const d of p.edges){
   assert(walkable(...landing(p.id,d))&&walkable(...d.pos),[s.code,p.id,d.key]);doors++
  }
  const people=populate(p.id,22,p.edges[0].pos);
  for(const a of people.filter(a=>!a.absent)){
   for(const pos of [[a.x,a.z],a.home,...(a.calls||[])]){
    if(!pos)continue;
    assert(walkable(...pos),[s.code,p.id,a.id,...pos]);posts++
   }
  }
 }
}
for(const k of Object.keys(sectors).filter(k=>!['atarian','auzoa','ospitalea'].includes(k)).concat('igogailua'))part(k);
for(let i=0;i<cast.length;i++){
 assert.equal(names[i].size,i===22?1:17,'Names '+i);
 assert.equal(looks[i].size,i===22?1:17,'Models '+i)
}
assert.equal(primary.size,102);assert.equal(foyer.size,17);assert.equal(routes.size,17);assert.equal(distinct.size,17);
assert(!foyer.has(part(outpatient.code)));dress(outpatient.index);
assert.equal(cast[22][0],'Eneko');assert.equal(JSON.stringify(model(22)),eneko);
for(let id=0;id<cast.length;id++)if(id!==22){
 assert(!names[id].has(cast[id][0]));assert(!looks[id].has(JSON.stringify(model(id))))
}
dress(2);const saved=JSON.stringify(model(2));dress(1);dress(2);
assert.equal(JSON.stringify(model(2)),saved);assert.equal(cast[2][0],'Haizea');
console.log({compared,designs:distinct.size,routes:routes.size,primary:primary.size,roles:cast.length,posts,doors});
