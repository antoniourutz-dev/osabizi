import {exchange,rooms} from './visits.mjs';

// Txanda laburra. Bost minutuko txanda bat Leirerekin, Txagorritxuko taldean.
// Egoera bakoitzak bi akats mota bereizten ditu. `hizk`: hizkuntza-akatsa.
// `tratu`: euskara zuzena, baina pazienteari ez dio laguntzen.
// Pertsonaren erreakzioak akatsaren ondorioa erakusten du.
// `zati` eta `amu`: hirugarren mailan esaldia osatzeko zatiak eta sobera daudenak.
export const NURSE=2;
export const levels=[
 ['Hasten naiz','Me lanzo · dos opciones y ayuda en castellano'],
 ['Moldatzen naiz','Me defiendo · tres opciones, también de trato'],
 ['Euskaraz lan egiten dut','Trabajo en euskera · construyes tú la frase']
];
const s=(id,room,who,word,goal,line,es,good,goodEs,hizk,tratu,reply,phrase,zati,amu)=>({id,room,who,word,goal,line,es,good,goodEs,hizk,tratu,reply,phrase,zati:zati.split('|'),amu});
// hizk / tratu: [esaldia, erreakzioa, azalpena, explicación]
export const scenes=[
 s('ziztada','nurse',[0,6],'ziztada','Lasaitu pazientea ziztadaren aurretik',
  'Urduri nago. Min emango dit?','Tengo nervios. ¿Me va a doler?',
  'Ziztada txiki bat nabarituko duzu. Hasi baino lehen esango dizut.','Notarás un pinchacito. Te avisaré antes de empezar.',
  ['Ziztada txiki bat nabarituko duzu. Hasi baino lehen esango didazu.','Nik esan behar dizut? Noiz, baina?','«Esango dizut»: nik zuri. «Esango didazu»: zuk niri.','«Dizut» es de mí a ti. «Didazu», de ti a mí.'],
  ['Hori ez da ezer. Denei egiten diegu berdin, eta inor ez da kexatzen.','Ba, ni beldur naiz.','Beldurra gutxietsi duzu. Esan zer nabarituko duen eta noiz.','Le has quitado importancia a su miedo. Dile qué va a notar y cuándo.'],
  'Eskerrik asko. Horrela lasaiago nago.',['Hasi baino lehen esango dizut.','Te avisaré antes de empezar.'],
  'Ziztada txiki bat|nabarituko duzu.|Hasi baino lehen|esango|dizut.',['didazu.','nabarituko dut.']),
 s('tentsioa','nurse',[6,0],'baimen','Azaldu zer egingo duzun eta eskatu baimena',
  'Zer egingo didazu orain?','¿Qué me vas a hacer ahora?',
  'Tentsioa hartuko dizut. Ondo iruditzen zaizu?','Te voy a tomar la tensión. ¿Te parece bien?',
  ['Tentsioa hartuko dizut. Ondo iruditzen zait?','Zuri? Uste nuen niri galdetzen zenidala.','«Zaizu»: zuri. «Zait»: niri.','«Zaizu» es a ti. «Zait», a mí.'],
  ['Eman besoa eta ez mugitu, presaka gabiltza.','Bai, baina… zer egingo didazu?','Esan zer egingo duzun eta eskatu baimena, presaka egon arren.','Aunque haya prisa, di qué vas a hacer y pide permiso.'],
  'Bai, noski. Hemen duzu besoa.',['Ondo iruditzen zaizu?','¿Te parece bien?'],
  'Tentsioa|hartuko dizut.|Ondo iruditzen|zaizu?',['zait?','hartuko didazu.']),
 s('mina','triage',[6,0],'min','Galdetu non duen mina',
  'Min handia daukat.','Tengo mucho dolor.',
  'Non duzu min? Erakutsiko didazu, mesedez?','¿Dónde te duele? ¿Me lo enseñas, por favor?',
  ['Non duzu min? Erakutsiko dizut, mesedez?','Zuk niri? Baina mina nik daukat.','Pazienteak zuri erakutsiko dizu: «erakutsiko didazu?».','El paciente te lo enseña a ti: «erakutsiko didazu?».'],
  ['Denek esaten dute hori. Itxaron zure txanda, mesedez.','Benetan ari naiz. Min handia dut.','Lehenik, entzun. Gero, galdetu non duen mina.','Primero escucha. Después pregunta dónde le duele.'],
  'Hementxe, sabelaren eskuinaldean.',['Non duzu min? Erakutsiko didazu?','¿Dónde te duele? ¿Me lo enseñas?'],
  'Non|duzu min?|Erakutsiko|didazu, mesedez?',['dizut, mesedez?','Noiz']),
 s('noiztik','triage',[0,6],'galdetu','Galdetu noiz hasi den',
  'Botaka nabil eta ez naiz ondo sentitzen.','Estoy vomitando y no me encuentro bien.',
  'Noiztik zaude horrela? Zerbait hartu duzu?','¿Desde cuándo estás así? ¿Has tomado algo?',
  ['Noiz arte zaude horrela? Zerbait hartu duzu?','Noiz arte? Hori zuk esan beharko didazu!','«Noiztik»: hasiera. «Noiz arte»: amaiera.','«Noiztik» es desde cuándo. «Noiz arte», hasta cuándo.'],
  ['Auskalo zer jan duzun! Gehiago zaindu behar duzu.','Ez dut ezer berezirik jan…','Ez epaitu. Galdetu noiz hasi den eta zer hartu duen.','No juzgues. Pregunta cuándo empezó y qué ha tomado.'],
  'Atzo gauetik. Ez dut ezer hartu.',['Noiztik zaude horrela?','¿Desde cuándo estás así?'],
  'Noiztik|zaude horrela?|Zerbait|hartu duzu?',['Noiz arte','hartu dut?']),
 s('ulertu','ward',[0,6],'azaldu','Argitu pazienteak ulertu ez duena',
  'Barkatu, ez dut ondo ulertu medikuak esan didana.','Perdona, no he entendido bien lo que me ha dicho el médico.',
  'Lasai. Zer ez duzu ulertu? Elkarrekin ikusiko dugu.','No te preocupes. ¿Qué no has entendido? Lo veremos entre los dos.',
  ['Lasai. Zer ez duzu ulertu? Elkarrekin ikusi dugu.','Dagoeneko? Nik ez dut ezer ikusi.','«Ikusiko dugu»: orain edo gero. «Ikusi dugu»: dagoeneko eginda.','«Ikusiko dugu» es futuro. «Ikusi dugu», algo ya hecho.'],
  ['Medikuak ondo azaldu dizu. Arreta gehiago jarri behar duzu.','Saiatu naiz, baina azkar hitz egin du.','Ez bota errua pazienteari. Galdetu zer argitu behar den.','No culpes al paciente. Pregunta qué hay que aclarar.'],
  'Eskerrik asko. Pilula noiz hartu behar dudan ez dut ulertu.',['Elkarrekin ikusiko dugu.','Lo veremos entre los dos.'],
  'Zer|ez duzu ulertu?|Elkarrekin|ikusiko dugu.',['ikusi dugu.','ez dut ulertu?']),
 s('ikasten','nurse',[0,6],'hizkuntza-lehentasuna','Eutsi euskarari, ikasten ari bazara ere',
  'Egun on. Euskaraz egin dezakegu?','Buenos días. ¿Podemos hablar en euskera?',
  'Bai, noski. Ikasten ari naiz. Poliki hitz egingo duzu?','Sí, claro. Estoy aprendiendo. ¿Hablarás despacio?',
  ['Bai, noski. Ikasten ari zara. Poliki hitz egingo duzu?','Ni? Ez, nik txikitatik dakit euskaraz.','«Ari naiz»: ni. «Ari zara»: zu.','«Ari naiz» es yo. «Ari zara», tú.'],
  ['Nire euskara kaskarra da. Hobe dugu gaztelaniaz egitea.','Ados… Nahiago nuen euskaraz.','Erabili dakizuna eta esan ikasten ari zarela. Horrek ere balio du.','Usa lo que sabes y di que estás aprendiendo. Eso también vale.'],
  'Bai, lasai. Poliki hitz egingo dut.',['Ikasten ari naiz. Poliki hitz egingo duzu?','Estoy aprendiendo. ¿Hablarás despacio?'],
  'Ikasten|ari naiz.|Poliki|hitz egingo duzu?',['ari zara.','hitz egingo dut?']),
 s('zain','wait',[6,0],'itxaron','Erantzun zain dagoenari',
  'Ordubete daramat zain. Ahaztu egin zarete nitaz?','Llevo una hora esperando. ¿Os habéis olvidado de mí?',
  'Barkatu itxaronaldia. Oraintxe galdetuko dut eta itzuliko naiz.','Perdona la espera. Ahora mismo pregunto y vuelvo.',
  ['Barkatu itxaronaldia. Oraintxe galdetuko dut eta itzuliko zara.','Nora itzuliko naiz? Hemen nago!','Zu itzuliko zara berarengana: «itzuliko naiz».','Quien vuelve eres tú: «itzuliko naiz».'],
  ['Denak daude zain. Lan asko daukagu eta bi esku besterik ez.','Badakit, baina inork ez dit ezer esan.','Pazienteak erantzun bat behar du. Barkamena eskatu eta esan zer egingo duzun.','Necesita una respuesta. Discúlpate y di qué vas a hacer.'],
  'Eskerrik asko. Hori jakitea nahikoa dut.',['Oraintxe galdetuko dut eta itzuliko naiz.','Ahora mismo pregunto y vuelvo.'],
  'Barkatu itxaronaldia.|Oraintxe|galdetuko dut|eta itzuliko|naiz.',['zara.','galdetu dut']),
 s('alergia','ward',[6,0],'alergia','Galdetu alergiei buruz',
  'Botika hau hartu behar dut?','¿Tengo que tomar este medicamento?',
  'Lehenik, galdera bat. Baduzu alergiarik?','Primero, una pregunta. ¿Tienes alergias?',
  ['Lehenik, galdera bat. Badut alergiarik?','Zuk? Hori nik ez dakit.','«Baduzu»: zuk. «Badut»: nik.','«Baduzu» es tú. «Badut», yo.'],
  ['Hartu lasai, denei ematen diegu eta.','Baina nik penizilinari alergia diot.','Horrelakoetan, galdetu alergiei buruz botika eman aurretik.','En un caso así, pregunta por las alergias antes de dar el medicamento.'],
  'Bai, penizilinari alergia diot.',['Baduzu alergiarik?','¿Tienes alergias?'],
  'Lehenik,|galdera bat.|Baduzu|alergiarik?',['Badut','erantzun bat.']),
 s('jaiki','ward',[0,6],'lagundu','Lagundu jaikitzen',
  'Komunera joan nahi dut, baina zorabiatuta nago.','Quiero ir al baño, pero tengo mareos.',
  'Ez jaiki bakarrik, mesedez. Nik lagunduko dizut.','No te levantes sin ayuda, por favor. Yo te ayudaré.',
  ['Ez jaiki bakarrik, mesedez. Nik lagunduko didazu.','Nork nori lagunduko dio?','«Nik» eta «dizut» batera doaz: nik zuri.','«Nik» va con «dizut»: yo a ti.'],
  ['Zoaz lasai, hementxe duzu komuna, eskuinean.','Ez dakit zutik egon naitekeen.','Zorabiatuta dagoela esan dizu. Eskaini laguntza.','Te ha dicho que tiene mareos. Ofrécele ayuda.'],
  'Eskerrik asko. Zure besoari helduko diot.',['Ez jaiki bakarrik. Nik lagunduko dizut.','No te levantes sin ayuda. Yo te ayudaré.'],
  'Ez jaiki|bakarrik, mesedez.|Nik|lagunduko dizut.',['Zuk','lagunduko didazu.']),
 s('senidea','passage',[7,6],'abisatu','Erantzun senideari',
  'Nire senidea barruan dago. Esango didazu nola dagoen?','Mi familiar está dentro. ¿Me dices cómo está?',
  'Ulertzen dut zure kezka. Medikuari abisatuko diot.','Entiendo tu preocupación. Avisaré al médico.',
  ['Ulertzen dut zure kezka. Medikuari abisatuko dizut.','Niri? Ni ez naiz medikua.','«Diot»: hari. «Dizut»: zuri.','«Diot» es a él o a ella. «Dizut», a ti.'],
  ['Ezin dizut ezer esan. Itxaron hor, mesedez.','Ados, baina norekin hitz egin dezaket?','Mugak azal daitezke, baina esan zer egingo duzun edo nori galdetu.','Puedes poner un límite, pero di qué harás o a quién preguntar.'],
  'Eskerrik asko. Hemen egongo naiz.',['Medikuari abisatuko diot.','Avisaré al médico.'],
  'Ulertzen dut|zure kezka.|Medikuari|abisatuko|diot.',['dizut.','Medikuak']),
 s('erreleboa','passage',[1,1],'txanda-aldaketa','Eman gaueko berri medikuari',
  'Leire, zer moduz pasatu du gaua 204ko pazienteak?','Leire, ¿qué tal ha pasado la noche el paciente de la 204?',
  'Ondo lo egin du, baina goizean sukarra izan du.','Ha dormido bien, pero por la mañana ha tenido fiebre.',
  ['Ondo lo egin du, baina goizean sukarra izan da.','Barkatu, sukarra nork izan du?','Pazienteak zerbait izan du: «sukarra izan du».','El paciente ha tenido algo: «sukarra izan du».'],
  ['Ondo, uste dut. Begiratu ordenagailuan, hor dago dena.','Eta zuk zer ikusi duzu?','Erreleboan, esan garrantzitsuena labur eta argi.','En el relevo, di lo importante de forma breve y clara.'],
  'Eskerrik asko. Oraintxe joango naiz ikustera.',['Goizean sukarra izan du.','Por la mañana ha tenido fiebre.'],
  'Ondo lo egin du,|baina goizean|sukarra|izan du.',['izan da.','izan dut.']),
 s('etxera','ward',[6,0],'ulertu','Egiaztatu argibideak ulertu dituela',
  'Orduan, etxera noa. Hori da dena?','Entonces, me voy a casa. ¿Eso es todo?',
  'Ia-ia. Zure hitzekin esango didazu zer egin behar duzun?','Casi. ¿Me dices con tus palabras qué tienes que hacer?',
  ['Ia-ia. Zure hitzekin esango didazu zer egin behar duzu?','Barkatu, galdera bat da ala bi dira?','Zehar-galderan «-n» behar da: «zer egin behar duzun».','En la pregunta indirecta hace falta «-n»: «behar duzun».'],
  ['Bai, dena paperean dago. Lasai irakurri etxean, astia duzunean.','Paper hau ez dut oso ondo ulertzen.','Egiaztatu ulertu duela joan aurretik.','Comprueba que lo ha entendido antes de que se vaya.'],
  'Bai. Pilula afaldu ondoren hartuko dut, eta astelehenean itzuliko naiz.',['Zure hitzekin esango didazu?','¿Me lo dices con tus palabras?'],
  'Zure hitzekin|esango didazu|zer egin|behar duzun?',['behar duzu?','esango dizut'])
];
export const sceneById=Object.fromEntries(scenes.map(x=>[x.id,x]));

// Aurrerapena: egoera bakoitzak bere kutxa eta hurrengo eguna ditu.
export const gaps=[1,3,7,16,35];
export const dayNumber=date=>Math.floor(Date.parse(date)/86400000);
export function readShift(saved){
 const m=saved&&typeof saved==='object'?saved:{};
 const items={};
 for(const [id,r] of Object.entries(m.items||{}))if(sceneById[id]&&Number.isFinite(r?.due))items[id]={box:Math.min(gaps.length-1,Math.max(0,r.box|0)),due:r.due,miss:Math.max(0,r.miss|0)};
 return {level:[0,1,2].includes(m.level)?m.level:null,es:typeof m.es==='boolean'?m.es:null,items,phrases:(Array.isArray(m.phrases)?m.phrases:[]).filter((id,i,a)=>sceneById[id]&&a.indexOf(id)===i),shifts:Math.max(0,m.shifts|0)}
}
export const dueScenes=(memory,today)=>scenes.filter(x=>memory.items[x.id]?.due<=today);
const zone=x=>rooms[x.room][0];
// Lehenik errepasoak, gero berriak, azkenik hurrengoak. Gela bereko egoerak elkarren ondoan.
export function pickShift(memory,today,size=3){
 const due=dueScenes(memory,today).sort((a,b)=>memory.items[a.id].box-memory.items[b.id].box||memory.items[a.id].due-memory.items[b.id].due);
 const fresh=scenes.filter(x=>!memory.items[x.id]);
 const later=scenes.filter(x=>memory.items[x.id]?.due>today).sort((a,b)=>memory.items[a.id].due-memory.items[b.id].due);
 const chosen=[...due,...fresh,...later].slice(0,size),zones=[...new Set(chosen.map(zone))];
 return chosen.sort((a,b)=>zones.indexOf(zone(a))-zones.indexOf(zone(b)))
}
export function grade(memory,id,clean,today){
 const old=memory.items[id];
 // Garaia baino lehen berriz jokatzeak ez du tartea luzatzen.
 const early=old&&old.due>today;
 const box=clean?(old?Math.min(gaps.length-1,old.box+(early?0:1)):1):0;
 memory.items[id]={box,due:clean&&early?old.due:today+gaps[box],miss:(old?.miss||0)+Number(!clean)};
 memory.phrases=[id,...memory.phrases.filter(k=>k!==id)]
}
export function asEntry(x,level,again=false){
 const who=again?x.who[1]:x.who[0];
 const e=exchange(x.room,who,NURSE,x.goal,x.line,x.good,x.hizk[0],x.tratu[0],x.goal,x.reply,x.word);
 e.short={scene:x,level,again,misses:0,last:null};
 return e
}
export const pool=x=>[...x.zati,...x.amu];
export const optionsFor=level=>level===0?[0,1]:[0,1,2];

export function shiftPanel({act,ico,portrait,name},e,{order,selection,tried,es}){
 const {scene:x,level,again,last,misses}=e.short,who=e.people[0];
 const sub=text=>es?'<small class="lbEs" lang="es">'+text+'</small>':'';
 const speech='<div class="speech">'+portrait(who)+'<div><strong>'+name(who)+'</strong>'+
  (last!==null?'<p>'+(last==='zati'?'Barkatu, ez dizut ondo ulertu.':x[last][1])+'</p>':'<p>'+x.line+'</p>'+sub(x.es))+'</div></div>';
 const why=last===null?'':'<div class="explain" role="status">'+ico('Lightbulb',19)+'<div>'+(last==='zati'?x.hizk[2]:x[last][2])+sub(last==='zati'?x.hizk[3]:x[last][3])+(last==='zati'&&misses>1?'<br><b>Eredua</b> · '+x.zati.join(' '):'')+'</div></div>';
 const intent=level===1?'':'<p class="lbIntent"><b>Esan nahi duzu</b> <span lang="es">'+spokenEs(x,level)+'</span></p>';
 let body;
 if(level===2){
  const parts=pool(x);
  body='<div class="build">'+selection.map((n,j)=>act('pop:'+j,parts[n],'chip')).join('')+x.zati.slice(selection.length).map(()=>'<i></i>').join('')+(selection.length?act('undo',ico('Undo2',22),'undo','aria-label="Azken zatia kendu"'):'')+'</div>'+
   '<div class="chunks">'+order.filter(i=>!selection.includes(i)).map(i=>act('push:'+i,parts[i],'chip',selection.length>=x.zati.length?'disabled':'')).join('')+'</div>'+
   (selection.length===x.zati.length?'<div class="foot">'+act('clear',ico('RotateCcw',17)+'Berriro','soft')+act('check',ico('Check',18)+'Egiaztatu')+'</div>':'')
 }else{
  const lines=[x.good,x.hizk[0],x.tratu[0]];
  body='<div class="answers">'+order.map((n,j)=>act('say:'+n,'<span>'+(j+1)+'</span>'+lines[n],'opt'+(tried.includes(n)?' tried':''),tried.includes(n)?'disabled':'')).join('')+'</div>'
 }
 const ask=last!==null?'Nola zuzenduko duzu?':level===2?'Osatu esaldia. Bi zati sobera daude.':'Zer esango duzu?';
 return speech+why+intent+'<div class="question"><span>'+ask+'</span>'+act('lbes','Gaztelaniaz','help-btn','aria-pressed="'+es+'"')+'</div>'+body+
  (again?'<p class="lbAgain">'+ico('Repeat',15)+'Lehen huts egindakoa, berriro.</p>':'')
}
// Hirugarren mailan zatiek osatzen duten esaldia bakarrik itzultzen da.
const spokenEs=(x,level)=>level===2?(partial[x.id]||x.goodEs):x.goodEs;
export const partial={
 ulertu:'¿Qué no has entendido? Lo veremos entre los dos.',
 ikasten:'Estoy aprendiendo. ¿Hablarás despacio?',
 etxera:'¿Me dices con tus palabras qué tienes que hacer?'
};
export const spoken=e=>e.short.level===2?e.short.scene.zati.join(' '):e.short.scene.good;

const phraseCard=(x,extra='')=>'<li><strong>'+x.phrase[0]+'</strong><span lang="es">'+x.phrase[1]+'</span>'+extra+'</li>';
export function chooserHtml({act,ico,portrait},memory,today,route){
 const level=memory.level??0,due=dueScenes(memory,today).length;
 return '<div class="lbHero">'+portrait(NURSE)+'<p>Leire zara, Txagorritxuko erizaina. Hiru egoera, bost minutu inguru.<small lang="es">Eres Leire, enfermera. Tres situaciones, unos cinco minutos.</small></p></div>'+
  '<div class="lbLevels" role="group" aria-label="Maila">'+levels.map(([a,b],i)=>act('lblevel:'+i,'<b>'+(i+1)+'</b><span><strong>'+a+'</strong><small lang="es">'+b+'</small></span>','lbLevel','aria-pressed="'+(i===level)+'"')).join('')+'</div>'+
  (due?'<p class="lbDue">'+ico('Repeat',17)+(due===1?'Egoera bat duzu':due+' egoera dituzu')+' gaur errepasatzeko.</p>':'')+
  act('lbstart',ico('Play',20)+'Hasi txanda','action wide')+
  (memory.phrases.length?act('lbphrases',ico('MessageCircle',18)+'Nire esaldiak · '+memory.phrases.length,'soft wide'):'')+
  act('lbroute',ico('Footprints',18)+'Ibilbide osoa · '+route,'soft wide')+
  '<p class="note">Euskara eta tratua lantzeko fikziozko egoerak dira. Ez dira protokolo klinikoak. Aurrerapena gailu honetan bakarrik gordetzen da.</p>'
}
export function endHtml({act,ico},memory,results){
 const clean=results.filter(r=>r.clean).length,level=memory.level??0;
 const cards=results.map(({x,clean})=>phraseCard(x,clean?'':'<em>'+ico('Repeat',14)+'Bihar berriro</em>')).join('');
 return '<div class="win">'+ico('Trophy',34)+'<div><h3>'+clean+' / '+results.length+' lehen saiakeran</h3><span>'+(clean===results.length?'Primeran! Egun batzuk barru itzuliko dira.':'Huts egindakoak bihar itzuliko dira.')+'</span></div></div>'+
  '<h3 class="refHead">Gaur eramateko esaldiak</h3><ul class="lbPhrases">'+cards+'</ul>'+
  (clean===results.length&&level<2?act('lbup',ico('Star',18)+'Probatu hurrengo maila','action wide')+act('lbstart',ico('Play',18)+'Beste txanda bat','soft wide'):act('lbstart',ico('Play',18)+'Beste txanda bat','action wide'))+
  act('lbphrases',ico('MessageCircle',18)+'Nire esaldiak · '+memory.phrases.length,'soft wide')+act('roles',ico('House',18)+'Hasierara','soft wide')
}
export const phrasesHtml=({act},memory)=>'<ul class="lbPhrases">'+memory.phrases.map(id=>phraseCard(sceneById[id])).join('')+'</ul>'+act('lbback','Itzuli','action wide');
