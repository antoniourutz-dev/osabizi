import {exchange} from './visits.mjs';

// Erizainaren hamabi egoera, ospitaleko eguneko txandetan jokatzen direnak (eguna.mjs).
// Egoera bakoitzak bi akats mota bereizten ditu. `hizk`: hizkuntza-akatsa.
// `tratu`: euskara zuzena, baina pazienteari ez dio laguntzen.
// Pertsonaren erreakzioak akatsaren ondorioa erakusten du.
// `zati` eta `amu`: B2 mailan esaldia osatzeko zatiak eta sobera daudenak.
export const NURSE=2;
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

export function asEntry(x){
 const e=exchange(x.room,x.who[0],NURSE,x.goal,x.line,x.good,x.hizk[0],x.tratu[0],x.goal,x.reply,x.word);
 e.short={scene:x};
 return e
}
