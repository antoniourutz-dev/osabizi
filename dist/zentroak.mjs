import {localLead} from './taldeak.mjs?v=17.1';
import {units,hospitals} from './centres.mjs';

// The architecture, palette and challenges are fictional. Geographic names
// identify the site, not a claim about a real building's floor plan.
const places=[
 ['Olarizu',9,'146b55','ffb747','leaf','Lorategiko ibilaldia'],
 ['Salburua',10,'086b91','58ded1','wave','Goizeko hitzorduak'],
 ['Zabalgana',13,'9e4b38','ffc25a','sun','Familien eguna'],
 ['Alde Zaharra',1,'854054','f1b881','arch','Auzoko topagunea'],
 ['Olagibel',8,'225b95','fc8468','cross','Kontsultaz kontsulta'],
 ['Abetxuko',0,'366943','d3dc67','leaf','Tailerra prestatzen'],
 ['Aranbizkarra-1',2,'614693','edadcc','bloom','Elkarri entzuten'],
 ['Aranbizkarra-2',3,'096577','9adadd','wave','Gelan elkarrekin'],
 ['Gazalbide-Txagorritxu',4,'9d4c13','ffdd80','sun','Taldean lanean'],
 ['Habana-Kuba',5,'18704f','f59da2','bloom','Familiei laguntzen'],
 ['Lakua-Arriaga',6,'4e549e','7cd5d9','cross','Hitzorduaren bila'],
 ['Lakuabizkarra',7,'6b5532','f6b363','arch','Harrera beroa'],
 ['San Martin',11,'346882','e7ce70','arch','Hitz egiteko tartea'],
 ['Sansomendi',12,'256843','94e4ba','leaf','Urratsez urrats'],
 ['Zaramaga',14,'873d63','f9a966','sun','Auzoko elkargunea']
];
const list=[
 ['Txagorritxu',-1,'116786','61dbca','cross','Lehen txanda'],
 ['Santiago',-2,'8b4534','ffbc5d','arch','Hiriguneko txanda'],...places];
// The first four digits place care, reception, sampling and family medicine
// from west to east. The last two select the direction of wings B and C.
// Negative hand places reception on the right, with readable lettering.
const designs=[
 ['tx','Argi-ataria', 1,'0123',0,0,'glass'],
 ['sa','Harrizko arkupeduna',-1,'2103',1,1,'arcade'],
 ['oz10','Negutegia',1,'0123',0,0,'greenhouse'],
 ['oz11','Hezeguneko begiratokia',-1,'3210',1,0,'wetland'],
 ['oz14','Eguzkiaren plaza',1,'1302',0,1,'sundial'],
 ['oz2','Adreiluzko patioa',-1,'2013',1,1,'brick'],
 ['oz9','Art déco ataria',1,'3120',1,0,'deco'],
 ['oz1','Zurezko aterpea',-1,'1032',0,1,'timber'],
 ['oz3','Irakurketa-txokoa',-1,'2103',0,0,'library'],
 ['oz4','Itsas leihoak',1,'0312',1,1,'portholes'],
 ['oz5','Erlauntza',1,'1203',1,0,'honeycomb'],
 ['oz6','Lorategi tropikala',-1,'0231',0,1,'palm'],
 ['oz7','Kristalezko galeria',-1,'3012',1,0,'gallery'],
 ['oz8','Mendiko aterpea',1,'2130',0,1,'mountain'],
 ['oz12','Geltokiko erlojua',-1,'1320',0,0,'clock'],
 ['oz13','Baso barrua',1,'3201',1,1,'forest'],
 ['oz15','Lantegi zaharra',1,'1023',1,1,'factory']
];
export const campuses=list.map(([name,i,ink,accent,motif,title],index)=>{
 const c=i<0?hospitals[-1-i]:units[i];
 const [code,feature,hand,order,flipB,flipC,design]=designs[index];
 if(code!==(i<0?c.key:'oz'+(i+1)))throw Error('Centre layout mismatch');
 return {feature,hand,order,flipB,flipC,design,index,name,key:c.key,clinic:i>=0,code:i<0?c.key:'oz'+(i+1),ink:'#'+ink,accent:'#'+accent,motif,title,seed:i<0?index:index-2}
});
export function campusFor(ap,code){
 return campuses.find(s=>s.clinic===ap&&(s.code===code||s.key===code))||campuses[ap?2:0]
}
// AUO outpatient visits are selected in the guided visit catalogue only.
export const outpatient={...campuses[0],name:hospitals[2].short,key:'out',code:'out',index:17,seed:17,hand:1,ink:'#38547f',accent:'#ffa257',motif:'wave',feature:'Argizuloak',design:'atrium'};
export const visitSite=key=>key==='out'?outpatient:campuses.find(c=>c.key===key)||campuses[0];
export const buildingName=site=>site.clinic?'Osasun-zentroa':'Ospitalea';
export const colors=site=>'--site:'+site.ink+';--trim:'+site.accent;
export const symbols={
 cross:'M9 2h6v7h7v6h-7v7H9v-7H2V9h7Z',
 wave:'M1 7q5-6 11-2t11-1v5q-5 5-11 1T1 12Zm0 10q5-6 11-2t11-1v5q-5 5-11 1T1 22Z',
 leaf:'M22 2C8 2 0 7 4 17L1 21l2 2 4-4C18 23 22 13 22 2M6 17 17 7 9 18Z',
 arch:'M2 22V12a10 10 0 1 1 20 0v10h-6V12a4 4 0 1 0-8 0v10Z',
 sun:'M12 0l3 5 6-2-2 6 5 3-5 3 2 6-6-2-3 5-3-5-6 2 2-6-5-3 5-3-2-6 6 2Z',
 bloom:'M12 8C7-4 0 4 6 9c-10-1-6 11 2 6-7 9 6 12 5 3 7 9 13-1 5-5 11-4 1-13-3-5C17-1 8-2 12 8'
};
export const emblem=site=>'<svg width="23" height="23" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="'+symbols[site.motif]+'"/></svg>';
export function centreMenu(act,ico,site,role,memory){
 const group=ap=>'<h3>'+ (ap?'Osasun-zentroak':'Ospitaleak')+'</h3><div class="centreGrid">'+campuses.filter(s=>s.clinic===ap).map(s=>{
  const n=memory?.routes?.[s.code+'-'+role]?.n||0;
  const who=role<=5?localLead(s.index,role)+' · '+['Pazientea','Medikua','Erizaina','Zeladorea','Harrerako langilea','Mantentze-lanetako langilea'][role]:'Eneko · Euskara-teknikaria';
  const picture='<img src="art/eraikinak/'+s.code+'.webp" width="100" height="70" alt="" decoding="async">';
  return act('campusPick:'+s.code,picture+'<span>'+s.name+'<small>'+s.feature+'</small><small class="teamHint">'+who+(n?' · '+n+'/9':'')+'</small></span>'+(s===site?ico('Check',18):''),'campusCard','style="'+colors(s)+'" aria-pressed="'+(s===site)+'"')
 }).join('')+'</div>';
 return '<div class="centreMenu" data-fixed-team>'+group(site.clinic)+group(!site.clinic)+'</div><p class="note">Jokorako asmatutako espazioak eta egoerak dira. Ez erabili benetako zentroetan orientatzeko.</p>'
}
