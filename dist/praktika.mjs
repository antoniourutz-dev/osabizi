import {trays,extraWords} from './txanda.mjs';
import {illustration} from './tresnak.mjs';
import {dictionary} from './words.mjs';
import {rooms} from './visits.mjs';

const anatomy='https://www.euskadi.eus/contenidos/informacion/6503/eu_2415/adjuntos/Hiztegiak/Traumatologia%20Hiztegia.pdf';
const surgery='https://ocw.ehu.eus/pluginfile.php/43359/mod_resource/content/1/2.GAIAsept.pdf';
const link=(url,copy)=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+copy+'</a>';
function sources({film,kind}){
 const credits=film?link('https://commons.wikimedia.org/wiki/File:'+film[2],'Mikael Häggström · Wikimedia Commons · CC0')+'<br>'+link(anatomy,'Traumatologia Hiztegia · Eusko Jaurlaritza'):
 kind==='surgery'?link(surgery,'Kirurgiako tresnak · EHU'):'';
 return '<p class="note">Hiztegia lantzeko ariketa da.'+(credits?'<br>'+credits:'')+'</p>'
}
export function practiceSession(api,add,completed){
 const {show,act,ico}=api;
 let task=null,index,miss,right,clean;
 function start(t){task=t;index=clean=0;ask()}
 function ask(){right=false;miss=new Set();render()}
 function render(){
  const {questions,film,room,title,kind}=task;
  const {item,choices}=questions[index],word=item[0],tool=!!trays[kind];
  const def=(extraWords[word]||dictionary[word]).d;
  const example=extraWords[word]?.sample||(tool?'Hemen duzu xiringa.':item[3]);
  const progress=api.isGuided?.()?(index===2?'Azken galdera':(index+1)+'. galdera'):(index+1)+' / 3';
  const head='<div class="labHead"><span>'+rooms[room][1]+'</span><b>'+progress+'</b></div>';
  const context=film?
   '<figure class="xray"><div class="film"><img src="art/'+film[1]+'.webp" alt="'+film[0]+'"><i aria-hidden="true" style="left:'+item[1]+'%;top:'+item[2]+'%"></i></div><figcaption>'+film[0]+'</figcaption></figure>':
   '<blockquote class="askLine">«'+item[1]+'»</blockquote>';
  const prompt=film?'Zer dago zirkuluaren barruan?':tool?'Ukitu eskatu dizuten tresna edo materiala.':item[2];
  const options=choices.map((choice,i)=>{
   const label=String.fromCharCode(65+i),wrong=miss.has(i),ok=right&&item===choice;
   const body='<b>'+label+'</b>'+(tool?illustration(choice[2],i):'<span>'+choice[0]+'</span>')+(ok?ico('Check',18):'');
   return act('wanswer:'+i,body,'labOpt'+(ok?' right':wrong?' wrong':''),(right||wrong?'disabled ':'')+(tool?'aria-label="'+label+' · '+(right?choice[0]:(extraWords[choice[0]]||dictionary[choice[0]]).d)+'"':''))
  }).join('');
  const feedback=right?
   '<div class="labGood" role="status"><strong>'+ico('CircleCheck',18)+word+'</strong><p>'+def+'</p><p>«'+example+'»</p></div>'+
   act('wnext',(index<2?'Hurrengoa':api.isGuided?.()?'Amaitu':'Emaitza ikusi')+ico('ChevronRight',18),'action wide'):
   (miss.size?'<p role="status" class="labHint"><b>Saiatu berriro.</b> '+def+'</p>':'');
  show(title,head+context+'<h3 class="labPrompt">'+prompt+'</h3><div class="labOptions'+(tool?' tray':'')+'">'+options+'</div>'+feedback+sources(task),'lab')
 }
 function answer(i){
  if(!task||right||miss.has(i))return;
  const {item,choices}=task.questions[index];
  if(!choices[i])return;
  if(item===choices[i]){
   right=true;if(!miss.size)clean++;
   add(item[0]);
   if(index===2)completed()
  }else{miss.add(i);api.missed?.(item[0])}
  render()
 }
 function next(){
  if(!task||!right)return;
  if(index<2){index++;ask();return}
  if(api.isGuided?.()){api.sheet.close();api.advanceGuide();return}
  const {title,questions,film}=task;
  const list=questions.map(({item:[key]})=>act('wterm:'+key,key,'word')).join('');
  show('Ariketa osatuta!', '<div class="win">'+ico('CircleCheck',29)+'<div><h3>'+title+'</h3><span>'+clean+' / 3 lehen saiakeran</span></div></div>'+
   '<div class="collection roadWords">'+list+'</div>'+act('wday',ico('ClipboardCheck',19)+'Gaurko txanda','action wide')+
   act('wmore',ico('Repeat',19)+(film?'Beste erradiografia bat':'Beste hiru galdera'),'soft wide')+
   act('close','Ibiltzen jarraitu','repeatText')+sources(task),'labEnd');
  task=null
 }
 return {start,answer,next,resume:render}
}
