import {localNames,teamIndex} from './actors.mjs';
import {campuses} from './zentroak.mjs';
import {localLead} from './taldeak.mjs?v=17.1';

// Izenen iturri bakarra taldeak.mjs da. Taula hau hortik irakurtzen da beti.
export const roleIds=[22,0,1,2,3,4,5];
export const leadName=(site,role)=>role===22?'Eneko':localLead(site.index,role);
export const table=()=>campuses.map(site=>({site,names:Object.fromEntries(roleIds.map(r=>[r,leadName(site,r)]))}));

// Elkarrizketak jatorrizko izenekin idatzita daude. Testu bakoitza behin bakarrik
// egokitzen da: «Oihanek» (Oihane + k) berriro irakurriz gero, Oihan haurraren izena
// zela uste izango genuke. Horregatik gogoratzen da idatzitakoa.
export function localizer(extra=s=>s){
 const texts=new WeakMap(),labels=new WeakMap();
 function word(store,owner,key,value){
  const kept=store.get(owner)||{};
  if(kept[key]?.text===value&&kept[key].team===teamIndex)return value;
  const next=extra(localNames(value));
  store.set(owner,{...kept,[key]:{text:next,team:teamIndex}});
  return next
 }
 return function adapt(node){
  if(node.nodeType===3){
   const next=word(texts,node,'data',node.data);
   if(next!==node.data)node.data=next
  }else if(node.nodeType===1&&node.tagName!=='svg'&&!node.hasAttribute('data-fixed-team')){
   for(const key of ['aria-label','title']){
    const s=node.getAttribute(key);if(!s)continue;
    const next=word(labels,node,key,s);
    if(next!==s)node.setAttribute(key,next)
   }
   for(const child of node.childNodes)adapt(child)
  }
 }
}
