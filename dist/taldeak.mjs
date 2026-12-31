// Fictional rosters. Columns are patient, doctor, nurse, porter,
// reception, facilities. The same index is used by the 17 site designs.
const teams=[
 'Ane +Iker Leire +Jon Maialen +Unai',
 '+Ander June +Gorka Aroa +Josu Edurne',
 'Uxue +Andoni Haizea +Ibai Naroa +Ekaitz',
 '+Markel Olatz +Danel Saioa +Gaizka Libe',
 'Naiara Itsaso +Adur +Hodei Alazne +Aimar',
 '+Peio +Kepa Nagore Karmele +Iñigo +Iñaki',
 'Maddi Eli +Oier +Haritz +Eneitz Zuriñe',
 '+Xabier +Eñaut Malen Jone Enara +Bittor',
 'Maitane +Arkaitz +Izan Vanesa +Joseba Esti',
 '+Ibon Idoia Maite +Gari Amagoia +Martxel',
 'Arantza Izaskun +Urtzi +Zigor Lorea Esther',
 '+Kerman +Iñaut Maddalen Marina +Lander +Hegoi',
 'Alaitz Idurre +Xuban Sara +Oinatz +Julio',
 '+Xanti +Fermin Irune +Izei Estela Alizia',
 'Marta Kristina +Óscar Jaione Arantxa +Dani',
 '+Eder +Urko Oihane +Jokin +Gontzal Itxaso',
 'Elena Bakarne +Egoitz Irantzu +Gonzalo +Gotzon',
 '+Rubén Mirari +Iulen Zuri +Haitz Maren'
].map(s=>s.split(' '));
const women='Aintzane Susana Usoa Aiora Leixuri Itziar Laura Teresa Zaloa Laida Goiuri Cristina Arrate Aitziber Aizpea Eunate Estibaliz Garbiñe Uxía Irantxe Uxuri Gurutze Violeta Aitana Belén Ekiñe Haizpea Alexia Naia Larraitz Ainize Iria Ihintza'.split(' ');
const men='Joxepe Pello Andrés Joanes Miguel Patxi Imanol Rafael Periko Ramón Fernando Carlos Pablo Txema Javi Abel Víctor Ager Bingen Telmo Eusebio Emilio Juan Guillermo Ekain Elur Ugaitz Pedro Jorge Darío Javier Luis Manu'.split(' ');
const skins='fac299 e99d70 c97c56 945436 e9a679 f4b685 b8724b 8b503b f4c59f d9996c 75412f'.split(' ');
const dyes='68382b 2f2233 aa5026 281d21 4c3239 78432b 352238 995132 433449 d3984a 6b5655 522924 282938'.split(' ');
const clothes=[
 'ffba34 d8645e 1b9f94 8b64c3 ed7547 389ec3 d8588c 7da948',
 'f7ffff f1faff fdf9ee fcfaff e8f8ff f9fff1 f3f6ff fffbfa',
 '13aa9e 118ec7 278870 8a63bb 1da9c0 3c7db1 4172bc 1a9d8b',
 '2786d3 23799a 5579be 168f97 226ec2 5575ac 1b9eae 285ca8',
 '9265c1 206a92 c75074 405aa5 128884 8657a5 b87546 47589d',
 'fa8c22 d89724 2979ac f9b522 1a898a dd6330 2b749d e39022'
].map(s=>s.split(' '));
const trim='1b7f80 463a74 254471 943945 186695 285863 6a4069 2c5161 9c5224'.split(' ');
const tones='ffe1af d3e7ff c8ece0 fdd9da d0eff9 ebdafd f8edaf'.split(' ');
const hats='ffc046 f17429 ffdd62 fff5db f6832a'.split(' ');
function pick(list,v){return list[v%list.length]}
export const localLead=(index,id)=>teams[index][id]?.replace('+','')||'Eneko';
function identity(site,id){
 if(id<6){
  const token=teams[site][id];
  return {name:localLead(site,id),woman:!token.startsWith('+')}
 }
 // Father, daughter and child remain consistent with the family dialogues.
 const woman=id===7||id===19||(![6,9].includes(id)&&(site+id*3)%7<4);
 const name=pick(woman?women:men,id+site*7);
 return {name,woman}
}
export function roster(site,original){
 return original.map((row,id)=>{
  if(id===22||!site)return null;
  const {name,woman}=identity(site,id),v=site*5+id*3;
  const style=id===6?(site%2?'grey':'side'):
   pick(woman?['bob','bun','waves','braids','pony','crop','curls']:['wave','crop','curls','side','quiff','fade','part'],site+id*2);
  const shirt=pick(clothes[id]||[row[4],row[4],...clothes[[10,11,12,23,24].includes(id)?1:2]],v);
  const hair=id===6?pick(['d8d6cf','bdb4af','eeeeec','8b868a'],site):pick(dyes,site*3+id*7);
  return {name,woman,style,shirt,hair,skin:pick(skins,v+id),trouser:pick(trim,site*2+id),tone:pick(tones,v),
   edge:pick(trim,v+4),hat:pick(hats,site),glasses:v%4===0||id===6,beard:!woman&&id!==9?(site+id)%4:0,
   clip:pick(['ffd454','fdf7ef','fe8798','53e0ca'],v),detail:(site+id)%3}
 })
}
export const wardNames=[['Joxe','Ainara','Rosa'],['Gregorio','Itzi','Amalia']];

// Substitute full words only. Keep the case of personal names in scripted
// sentences, including the double r in Ikerrek / Ikerri.
function forms(n){
 const vowel=/[aeiouáéíóú]$/i.test(n),stem=n+(/r$/i.test(n)?'r':'');
 return [n,...(vowel?['k','ri','ren','rekin','rena','rentzat']:['ek','i','en','ekin','ena','entzat']).map(s=>stem+s)]
}
export function nameMap(original,cast,site){
 const table=new Map();
 function add(from,to){
  if(from===to)return;
  const words=forms(to);
  forms(from).forEach((word,i)=>table.set(word,words[i]))
 }
 original.forEach(([n],i)=>add(n,cast[i][0]));
 if(site===1)wardNames[0].forEach((n,i)=>add(n,wardNames[1][i]));
 return text=>!table.size?text:text.replace(/\p{L}+/gu,(word,at,s)=>{
  if(word==='Nora'&&!/^\s*[,!]/.test(s.slice(at+4)))return word;
  return table.get(word)||word
 })
}
