// Coordinates are in the same metres as source/wings.py. Increasing x
// follows a continuous painted line, with no subscene switch inside a floor.
export const plans={
 behea:['Beheko solairua','0',84,36,0,[
  ['arreta',-20.4,'Arreta','Hitzorduak','PEAZ','forms','rights','HandHeart'],
  ['ospitalea',0,'Harrera','Harrera','Kontsulta','desk','passage','Hospital'],
  ['larrialdiak',20.4,'Larrialdiak','Triajea','Boxa','triage','box','Heart']]],
 lehena:['Lehen solairua','1',84,36,-10.2,[
  ['hezurrak',-23.4,'Trauma','Traumatologia','Erradiologia','trauma','xray','PersonStanding'],
  ['kontsultak',3,'Kontsultak','Medikuntza','Erizaintza','consult','nurse','Stethoscope'],
  ['bihotza',23.4,'Kardiologia','Kardiologia','Elektrokardiograma','heart','ecg','Heart']]],
 bigarrena:['Bigarren solairua','2',84,36,-10.2,[
  ['zerbitzuak',-23.4,'Zerbitzuak','Sukaldea','Arropa-gela','kitchen','linen','Boxes'],
  ['solairua',3,'Ospitaleratzea','Mantentzea','Ospitaleko gela','workshop','ward','Wrench'],
  ['kirurgia',23.4,'Kirurgia','Kirurgia','Susperraldia','surgery','recovery','Stethoscope']]],
 auzoan:['Osasun-zentroa · A hegala','A',96,40,null,[
  ['haurrak',-30.6,'Pediatria','Pediatria','Txertaketa','kids','vaccine','Heart'],
  ['auzoa',-10.2,'Harrera','Harrera','Hitzorduak','localDesk','localForms','House'],
  ['odola',10.2,'Odola','Itxarongela','Odol-ateratzeak','queue','blood','HandHeart'],
  ['familia',30.6,'Kontsultak','Familia-medikuntza','Erizaintza','family','localNurse','Stethoscope']]],
 hirugarrena:['Hirugarren solairua','3',84,36,-10.2,[
  ['farmazia',-23.4,'Farmazia','Farmazia','Laborategia','pharmacy','lab','Hospital'],
  ['errehab',3,'Errehabilitazioa','Fisioterapia','Terapia okupazionala','physio','therapy','PersonStanding'],
  ['hizkuntza',23.4,'Euskara','Euskara Zerbitzua','Prestakuntza','language','classroom','GraduationCap']]],
 auzob:['Osasun-zentroa · B hegala','B',64,32,null,[
  ['ama',-10.2,'Emagina','Emagina','Edoskitze-gela','midwifeRoom','feeding','Heart'],
  ['ahoa',10.2,'Aho-osasuna','Aho-osasuna','Osasun-gela','dentalRoom','schoolRoom','Users']]],
 auzoc:['Osasun-zentroa · C hegala','C',64,32,null,[
  ['gizartea',-10.2,'Gizarte-lana','Gizarte-lana','Familien gela','social','families','HandHeart'],
  ['lorategia',10.2,'Lorategia','Tailerra','Lorategia','community','garden','Users']]],
 atarian:['Anbulantzien sarrera','L',40,24,null,[
  ['atarian',0,'Anbulantziak','Anbulantziak','Larrialdietako sarrera','bay','transfer','Hospital']]]
};
export const sectors={},destinations={};
for(const [id,[name,num,width,height,lift,sections]] of Object.entries(plans)){
 const row=sections.map(([key,x,label,a,b,left,right,symbol])=>{
  const zone={key,x,originalX:x,hand:1,label,a,b,left,right,symbol,id};
  sectors[key]=zone;destinations[left]={zone,label:a,x:x-5};destinations[right]={zone,label:b,x:x+5};
  return zone
 });
 const edges=[];
 if(lift!==null)edges.push({key:'lift',label:'Igogailua',pos:[lift,-2.16],icon:'PanelTop'});
 if(id==='behea')edges.push({key:'auzoan',label:'Osasun-zentroa',pos:[-2.31,5.51],icon:'House'},{key:'atarian',label:'Anbulantziak',pos:[20.4,5.51],icon:'DoorOpen'});
 if(id==='auzoan')edges.push({key:'behea',label:'Ospitalea',pos:[-12.51,5.51],icon:'Hospital'});
 if(id==='auzoan')edges.push({key:'auzob',label:'B hegala',pos:[38.81,5.27],icon:'DoorOpen'});
 if(id==='auzoan')edges.push({key:'auzoc',label:'C hegala',pos:[-4.21,5.27],icon:'DoorOpen'});
 if(id==='auzoc')edges.push({key:'auzoan',label:'A hegala',pos:[-12.51,5.48],icon:'DoorOpen'});
 if(id==='auzob')edges.push({key:'auzoan',label:'A hegala',pos:[-12.51,5.48],icon:'DoorOpen'});
 if(id==='atarian')edges.push({key:'behea',label:'Larrialdiak',pos:[3.71,-2.58],icon:'DoorOpen'});
 plans[id]={id,name,num,width,height,lift,row,edges,radius:row.length>1?row.at(-1).x+9.49:9.49}
}
export const sectorAt=(floor,x)=>plans[floor].row.reduce((a,s)=>Math.abs(s.x-x)<Math.abs(a.x-x)?s:a);
export function linkTo(from,to){
 const inside=p=>plans[p].lift!==null;
 const next=(from==='auzob'||from==='auzoc')?'auzoan':
  from==='auzoan'?(to==='auzob'||to==='auzoc'?to:'behea'):
  from==='atarian'?'behea':inside(to)?to:
  from==='behea'?(to==='auzob'||to==='auzoc'?'auzoan':to):'behea';
 const viaLift=inside(from)&&inside(next);
 const door=plans[from].edges.find(d=>d.key===(viaLift?'lift':next));
 const back=plans[next].edges.find(d=>d.key===(viaLift?'lift':from));
 return {next,door,back}
}
export const landing=(key,door=null)=>{
 if(!door){
  const s=apFloor(key)?sectors.auzoa:sectors.ospitalea;
  return apFloor(key)?[s.x-1.6*s.hand,3.54]:[s.x-1.71*s.hand,3.33]
 }
 if(door.key==='lift')return [plans[key].lift,-1.62];
 return key==='atarian'?[3.74,-1.32]:[door.pos[0],4.32]
};
export const arrivalPoint=key=>key==='atarian'?[2.72,2.47]:[sectors[key].x+.02,4.7];


export const apFloor=id=>id==='auzoan'||id==='auzob'||id==='auzoc';
export const extensionRooms={};
for(const id of ['hirugarrena','auzob','auzoc']){
 for(const s of plans[id].row){
  extensionRooms[s.left]=[s.key,s.a,[-5.06,-.57],[-3.29,-.93],[-4.8,3.32]];
  extensionRooms[s.right]=[s.key,s.b,[3.32,-.57],[5.17,-.93],[4.32,3.32]];
 }
}

// Preserve sector object identities: routes, ward beds, maps and encounters
// refer to the same rooms even when their position in the building changes.
const slots=Object.fromEntries(Object.values(plans).map(p=>[p.id,p.row.slice()]));
let pair='';
export function arrangeBuildings(hospital,clinic){
 const key=hospital.code+'-'+clinic.code;
 if(key===pair)return false;
 pair=key;
 for(const p of Object.values(plans)){
  const src=slots[p.id],site=apFloor(p.id)?clinic:hospital;
  const order=p.id==='auzoan'?[...clinic.order].map(Number):
   p.id==='auzob'?(clinic.flipB?[1,0]:[0,1]):
   p.id==='auzoc'?(clinic.flipC?[1,0]:[0,1]):
   hospital.code==='sa'&&p.row.length===3?(p.id==='lehena'?[2,0,1]:[2,1,0]):src.map((_,i)=>i);
  order.forEach((v,i)=>{
   const s=p.row[i]=src[v];
   s.x=src[i].originalX;
   s.hand=['auzoa','ospitalea'].includes(s.key)?site.hand:1;
   destinations[s.left].x=s.x-5*s.hand;
   destinations[s.right].x=s.x+5*s.hand
  })
 }
 function gate(floor,to,x){plans[floor].edges.find(d=>d.key===to).pos[0]=x}
 const {auzoa,ospitalea,larrialdiak,gizartea,ama}=sectors;
 gate('behea','auzoan',ospitalea.x-2.31*ospitalea.hand);
 gate('behea','atarian',larrialdiak.x);
 gate('auzoan','behea',auzoa.x-2.31*auzoa.hand);
 gate('auzoan','auzob',auzoa.x<0?38.81:-38.81);
 gate('auzoan','auzoc',auzoa.x+5.99*auzoa.hand);
 gate('auzob','auzoan',ama.x-2.31);
 gate('auzoc','auzoan',gizartea.x-2.31);
 return true
}
export function relocated(id,[x,z]){
 if(plans[id].lift===-10.2&&Math.abs(x+10.2)<3.1)return [x,z];
 const s=slots[id].reduce((a,b)=>Math.abs(a.originalX-x)<Math.abs(b.originalX-x)?a:b);
 return [s.x+(x-s.originalX)*s.hand,z]
}
