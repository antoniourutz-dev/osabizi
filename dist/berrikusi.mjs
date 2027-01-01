import {notices,sectorTexts} from './errotuluak.mjs';
import {plans} from './wings.mjs';
import {infoPage} from './aholkularitza.mjs';
const shuffled=list=>{
 const a=[...list];
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
};
export function editorial(api,changed,go){
 const {act,ico,show,save,sheet,memory}=api;
 const record=memory.audited??={};
 const done=t=>!!record[t.key];
 const total=Object.keys(notices).length,count=()=>Object.values(notices).filter(done).length;
 let item,phase,answers,miss,failed;
 const title=t=>t.type+' · '+t.room;
 function tile(t,publicCopy=false){
  const c=done(t);
  if(publicCopy&&!c)return '';
  return act((publicCopy?'wposted:':'wread:')+t.key,'<span class="pinTop">'+(c?ico('CircleCheck',14):t.index?ico('MessageCircle',13):'Aa')+' '+(c?'Berrikusita':t.type)+'</span><span class="pinCopy">'+(c?t.answer:t.printed)+'</span>','wallText '+(t.index?'poster ':'')+(c?'read':''),'aria-label="'+title(t)+(c?' · Berrikusita':' · Irakurri')+'"')
 }
 function strip(zone){
  const local=sectorTexts(zone.key);
  return '<div class="noticeRow">'+local.map(t=>act('wread:'+t.key,(done(t)?ico('Check',16):ico(t.index?'PanelTop':'TextCursorInput',16))+t.type,'noticeBtn'+(done(t)?' audited':''),'title="'+title(t)+'"')).join('')+act('wlist',ico('ClipboardCheck',16)+count()+' / '+total,'noticeBtn meter','aria-label="Berrikuspenak · '+count()+' / '+total+'"')+'</div>'
 }
 function list(){
  const where=['behea','atarian','lehena','bigarrena','hirugarrena','auzoan','auzob','auzoc'].map(key=>plans[key]).map(p=>'<section class="planLine"><div class="planHead"><b>'+p.num+'</b>'+p.name+'</div><div class="reviewList">'+p.row.flatMap(s=>sectorTexts(s.key)).map(t=>act('wread:'+t.key,ico(done(t)?'CircleCheck':'PanelTop',17)+t.room,'planStop'+(done(t)?' present':''),'aria-label="'+title(t)+'"')).join('')+'</div></section>').join('');
  show('Enekoren koadernoa','<div class="win">'+ico('ClipboardCheck',28)+'<div><h3>'+count()+' / '+total+' testu berrikusita</h3><span>'+Object.values(notices).filter(t=>done(t)&&t.printed!==t.answer).length+' zuzenduta</span></div></div><p class="routeNote">Joan nahi duzun kartelera edo posterrera. Begiratu ea testua zuzena den eta azaldu zergatia. Berrikuspenak gailu honetan gordeko dira. Gainerako pertsonaiek onartutako testuak irakurri ahal izango dituzte.</p>'+act('wphrases',ico('MessagesSquare',19)+'Lankideen galderak · '+(memory.phrases?.length||0),'soft wide')+act('wstudy',ico('GraduationCap')+'Euskara ikasteko aukerak','soft wide')+where,'atlas')
 }
 function board(t,ok,final=false){
  return '<div class="proofSheet '+(t.index?'broadsheet ':'')+(ok?'printed':'')+'"><div class="proofHead">'+ico(ok?'BadgeCheck':'TextCursorInput',22)+'<b>'+t.room+'</b><small>'+(ok?(phase===1&&!final?'Hautatua':'Onartuta'):'Zirriborroa')+'</small></div><p>'+(ok?t.answer:t.printed)+'</p></div>'
 }
 function begin(t,replay=false){
  item=t;phase=done(t)&&!replay?2:0;failed=false;ask()
 }
 function ask(){
  miss=new Set();answers=shuffled(phase===0?item.options:item.reasons);render()
 }
 function render(){
  const t=item;
  if(phase===2){
   const heading=t.printed===t.answer?'Ondo zegoen!':'Testua zuzenduta!';
   const before=t.printed!==t.answer?'<p class="beforeCopy">Lehen <s>'+t.printed+'</s></p>':'';
   const nextAction=api.guideNext?.();
   if(nextAction){
    show(heading,board(t,true)+before+'<p class="explain">'+ico('Lightbulb',20)+t.reasons[0]+'</p>'+nextAction,'proof');return
   }
   const next=sectorTexts(t.zone.key).find(n=>!done(n));
   show(heading,board(t,true)+before+'<p class="explain">'+ico('Lightbulb',20)+t.reasons[0]+'</p><p class="routeNote">'+count()+' / '+total+' berrikusita'+(count()===total?' · Ibilbide osoa eginda!':'')+'</p>'+
   act('wday',ico('ClipboardCheck',18)+'Gaurko txanda','action wide')+act('close','Ibiltzen jarraitu','repeatText')+
   (next?act('wread:'+next.key,next.type+' · '+next.room,'soft wide'):act('wlist','Enekoren koadernoa','soft wide'))+
   act('wretry',ico('RotateCcw',16)+'Berriro landu','repeatText'),'proof');
   return
  }
  const opts=answers.map((a,i)=>act('wproof:'+i,'<b>'+String.fromCharCode(65+i)+'</b><span>'+(phase===0&&a===t.printed?'Dagoen bezala utzi':a)+'</span>','proofOpt'+(miss.has(i)?' missed':''),miss.has(i)?'disabled':'')).join('');
  const why=phase?'Zein da arrazoia?':t.prompt||'Zein bertsio onartuko zenuke?';
  const part=api.isGuided?.()?(phase?'Arrazoia':'Testua'):(1+phase)+' / 2';
  show('Eneko · '+t.type,board(t,phase===1)+'<h3 class="proofQuestion"><span>'+part+'</span>'+why+'</h3>'+
   (miss.size?'<p role="status" class="feedbackText">Berrikusi aukera hori. '+(phase?'Azalpenak testuko erabilerarekin bat etorri behar du.':t.prompt?'Begiratu zer esan nahi duen esaldi bakoitzak.':'Irakurri berriro esaldia. Begiratu aditzari eta hitzen amaierei.')+'</p>':'')+
   '<div class="proofList">'+opts+'</div><p class="note">Ariketako zirriborroak dira. Akatsak nahita sartu ditugu.</p>','proof')
 }
 function answer(n){
  if(phase>1||miss.has(n)||!answers[n])return;
  if(answers[n]!==[item.answer,item.reasons[0]][phase]){miss.add(n);failed=true;render();return}
  if(++phase===2){
   record[item.key]=record[item.key]===2||!failed?2:1;
   save();changed(item);render()
  }else ask()
 }
 function command(op,key){
  if(op==='wposted'&&notices[key]&&done(notices[key])){
   const t=notices[key];
   show(title(t),board(t,true,true)+'<p class="explain">'+ico('Lightbulb',20)+t.reasons[0]+'</p><p class="note">Enekok jokoan berrikusitako testua</p>'+act('close',ico('Footprints',19)+'Ibiltzen jarraitu','action wide'),'proof');
   return true
  }
  if(op==='wstudy'){show('Euskara ikasteko aukerak',infoPage(act,ico),'study');return true}
  if((op==='wread'||op==='wdraft')&&notices[key]){
   if(sheet.open)sheet.close();
   go(notices[key],()=>begin(notices[key],op==='wdraft'));return true
  }
  if(op==='wlist'){list();return true}
  if(op==='wproof'){answer(+key);return true}
  if(op==='wretry'){begin(item,true);return true}
  return false
 }
 return {tile,strip,list,command,count,done,restore:render,get item(){return item}}
}
