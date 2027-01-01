// Abentura bakoitzak hasierako bi urrats, erabaki libre bat eta hiru urratseko bi bide ditu.
// R = gela, hiztuna, solaskidea, lema, egoera, zatiak, erantzuna, bi aukera oker,
// pista eta azken erreplika. B = aukera, amaiera, irakurketa, hiru solasaldi.
const R=(room,asker,responder,word,context,chunks,good,other,wrong,hint,reply)=>
 ({room,asker,responder,word,context,chunks,good,other,wrong,hint,reply});
const B=(label,outcome,reading,...steps)=>({label,outcome,reading,steps});
const Q=(title,body,ok,a,b,hint)=>({title,body,answers:[ok,a,b],hint});
const A=(id,name,description,start,icon,focus,make)=>({id,name,description,start,icon,focus,make,adventure:true,kinds:['ap','tx','sa']});
export const adventures=[
 A('zorroak','Bi zorro urdin','Betaurrekoak galdu dira. Bi zorro daude, eta bakarra da zurea.',[4,0],'Search','Objektuak deskribatzea',alt=>{
  const [mark,other]=alt?['izar','ilargi']:['ilargi','izar'];
  return {
   opening:[
    R('desk',0,4,'harrera','Betaurrekoak zorro urdin batean zeuden.','Betaurrekoak galdu ditut.|Inork ekarri al ditu|harrerara?',
     'Bi zorro urdin dauzkagu. Nolakoa da zurea?','Hona biak. Eraman nahi duzuna.','Ez dugu zorro urdinik jaso.',
     'Bi zorroen artean bereizten lagunduko dizun xehetasun bat eskatu.','Barruan zapi bat daukat, marrazki batekin.'),
    R('desk',4,0,'egiaztatu','Zapiaren ertzean '+mark+' txiki bat dago.','Gogoratzen al duzu|zer marrazki duen|zapiak?',
     'Bai, '+mark+' txiki bat dauka ertzean.','Bai, '+other+' bat dauka erdian.','Ez dauka marrazkirik, zapi zuria da.',
     'Erreparatu zapiaren ertzeko irudiari.','Ondo. Zorroetako bat hemen utzi dute, eta bestea itxarongelan aurkitu dugu.')
   ],fork:'Zein arrastori jarraituko diozu?',
   routes:[
    B('Harrerako oharra irakurri','Zorroa eta zapi marraztua berriz elkartu dira. Oharrak argitu du non zegoen bakoitza.',
     Q('Galdutako gauzak','Zorro handian '+other+' bat ageri da zapian. Txikian, berriz, '+mark+' bat. Zein eskatu duzu?','Zorro txikia.','Zorro handia.','Biak.','Bilatu '+mark+' txikia duen zapia.'),
     R('forms',4,3,'agiri','Oharrean, bi zorroen tamaina eta zapien marrazkiak jaso dituzu.','Bi zorroak aurkitu zenituenean,|zer idatzi zenuen|bakoitzari buruz?',
      'Handia eta txikia bereizteko, barruko zapiak deskribatu nituen.','Ez nuen ezer idatzi.','Bietan zapi bera zegoela idatzi nuen.',
      'Oharrak bi zapi desberdin aipatzen ditu.','Primeran. Erakutsiko didazu oharra?'),
     R('desk',4,0,'lagundu','Harrerako langileak oharra irakurri nahi dizu.','Zorroei buruzko oharra|hemen daukat.|Irakurriko dizut?',
      'Bai, mesedez. Betaurrekorik gabe ez ditut letra txikiak ikusten.','Bai, nik irakurriko dizut zuri.','Utzi hor, ez dut ezer jakin nahi.',
      'Eskertu eskaintza eta onartu laguntza.','Hona hemen bi zorroen deskribapena.'),
     R('desk',0,4,'eskertu','Zorro txikia zurea dela egiaztatu duzue.','Hauxe da nirea!|Eskerrik asko|oharra irakurtzeagatik.',
      'Ez horregatik. Ikusten al duzu orain letra txikia?','Orduan, handia emango dizut.','Zeuk irakurri didazu niri, ordea.',
      'Betaurrekoak berreskuratu ditu. Galdetu ea orain ondo ikusten duen.','Bai, baita lerro artean idatzitakoa ere!')),
    B('Itxarongelan galdetu','Bi jabeak elkartu dira. Zorroak berdinak ziren, baina zapiek salatu dute zein zen norena.',
     Q('Zein da norena?','Zure zapian '+mark+' bat dago. Beste pazientearen zapian, '+other+' bat. Nola esango diozu zein den berea?',
      'Zure zapian '+other+' bat dago.','Zure zapian '+mark+' bat dago.','Biak dira nireak.','Erreparatu «zure» hitzari. Beste pazienteari ari zatzaizkio.'),
     R('wait',0,6,'galdetu','Alboko pazienteak ere zorro urdin bat utzi du hemen.','Zuk ere|zorro urdin bat|galdu al duzu?',
      'Bai. Nireak lokarri gorria dauka.','Ez, beti etxean uzten dut.','Urdina ez, berdea da nirea.',
      'Zorro urdina da. Eman beste ezaugarri bat.','Nireak ez dauka lokarririk.'),
     R('wait',6,0,'erantzun','Beste pazientearen zapian '+other+' bat dago. Zurean, '+mark+' bat.','Zapiak ere|berdinak direla|uste duzu?',
      'Ez, marrazki bana dute, eta desberdinak dira.','Bai, biek dute marrazki bera.','Biek dute lokarri gorria.',
      'Zapi bakoitzak bere marrazkia du.','Orduan, badakigu nola bereizi.'),
     R('desk',6,4,'eman','Jabe bakoitzak bere zorroa identifikatu du.','Lokarri gorria duena|nirea da.|Bestea, berriz, berea.',
      'Hona hemen bi zorroak. Hartu bakoitzak zeuena.','Biak emango dizkizut zuri.','Oraindik ez dakigu zein den norena.',
      'Bakoitzari bere zorroa eman.','Hau lasaitua! Gaur biok irakurri ahal izango dugu egunkaria.'))
   ]
  }
 }),
 A('mezuerdia','Mezu erdia','Bi hitzordu dituzu. Ahots-mezua eten egin da ordua esatean.',[0,4],'MessageCircle','Orduak eta denbora-tarteak',alt=>{
  const [from,to,start,end]=alt?['arratsaldeko ordu bietatik','lauretara','14:00','16:00']:['hamarretatik','hamabietara','10:00','12:00'];
  const window=from+' '+to,range=start+' – '+end;
  return {opening:[
   R('desk',4,0,'hitzordu','Erizainaren mezua eten da. Medikuarekin ere hitzordua duzu.','Zein hitzorduri buruzkoa|zen erdizka entzun duzun|mezua?',
    'Erizainaren deiari buruzkoa.','Medikuaren kontsultari buruzkoa.','Bi hitzorduak bertan behera uztekoa.',
    'Bi hitzordu daude, baina erizainak bakarrik utzi du mezua.','Begiratuko dugu zer dioen agendan.'),
   R('forms',0,4,'ordutegi','Agendan hau ageri da. Erizaina · telefonoz · '+range+'.','Ordu jakin batean|deituko dit|erizainak?',
    'Ez, '+window+' bitartean deituko dizu.','Bai, tarte horren hasieran, puntu-puntuan.','Ez, aurrez aurreko kontsulta izango da.',
    'Bi orduek tarte baten hasiera eta amaiera adierazten dituzte.','Ulertu dut. Eta beste hitzordua?')
  ],fork:'Zer argituko duzu lehenik?',
  routes:[
   B('Papereko zita egiaztatu','Bi hitzorduak gorde dituzu. Bata zentroan da eta bestea telefonoz.',
    Q('Agendako bi lerroak','Medikua · 09:30 · kontsultan. Erizaina · '+range+' · telefonoz. Zer egingo duzu lehenik?',
     'Medikuarengana joan.','Erizainaren deiari erantzun.','Erizainaren kontsultara joan.','Bederatzi eta erdiak deiaren tartea baino lehen dira.'),
    R('forms',4,0,'hitzordu-orri','Orriak «09:30 · Medikua» dio.','Zer ordutan duzu|medikuarekin hitzordua,|orriaren arabera?',
     'Goizeko bederatzi eta erdietan.','Goizeko zortzi eta erdietan.','Goizeko bederatziak eta laurdenetan.',
     'Bederatziak jo eta hogeita hamar minutura da.','Ordu hori bere horretan utzi dugu.'),
    R('wait',0,2,'kontsulta','Medikuarekin zentroan elkartuko zara. Erizainak telefonoz deituko dizu.','Bi hitzorduetarako|etorri behar dut|zentro honetara?',
     'Medikuaren kontsultara bakarrik. Bestea telefonoz izango da.','Bai, biak dira aurrez aurrekoak.','Ez, biak dira telefonoz.',
     'Bereizi bi hitzorduen modalitateak.','Bi lerrotan idatziko ditut, bada.'),
    R('consult',1,0,'deitu','Medikuaren kontsulta amaitu da. Erizainaren deia falta da.','Bukatu dugu.|Orain noren deiaren|zain geratuko zara?',
     'Erizainaren deiaren zain.','Zure deiaren zain.','Harrerako langilearen deiaren zain.',
     'Mezua utzi duen pertsonak deituko dizu.','Ados. Orain argi daukazu.')),
   B('Mezua osatu','Deiaren tartea osorik jaso duzu. Badakizu noiz egon telefonoaren zain.',
    Q('Mugikorreko oharra','Erizainaren deia · '+range+'. Zein ohar dator bat agendarekin?',
     'Bi orduko tartea dut deia jasotzeko.','Bi ordu iraungo du elkarrizketak.','Bi aldiz deituko didate.','Tarteak deiaren unea mugatzen du. Ez du deiaren iraupena adierazten.'),
    R('desk',0,4,'errepikatu','Azken hitzak galdu dira grabazioan. Agendan tarte hau ageri da: '+range+'.','Esango didazu berriro|noiz arte egon behar dudan|deiaren zain?',
     alt?'Bai, arratsaldeko laurak arte.':'Bai, eguerdiko hamabiak arte.',alt?'Bai, arratsaldeko ordu biak arte.':'Bai, goizeko hamarrak arte.','Ez da amaiera-ordurik ageri.',
     'Begiratu bigarren orduari. Tartea '+range+' da.','Orain bai, bi orduak jaso ditut.'),
    R('passage',0,7,'azaldu','Laguntzaileak bi orduko elkarrizketa izango dela uste du.','Deia jasotzeko bi ordu ditut.|Ez dugu bi orduz|hitz egingo.',
     'A, orain ulertu dut. Tarte horretan deituko dizute.','Beraz, bi orduz hitz egingo duzue.','Orduan, bi dei izango dituzu.',
     'Bereizi itxaroteko tartea eta hitz egiteko denbora.','Horixe da. Oharra laburtuko dut.'),
    R('desk',4,0,'baieztatu','Medikuarekin zenuen zitari eutsi nahi diozu.','Eta medikuarekin zenuen zita?|Aldatu nahi duzu|hitzordu hori?',
     'Ez, eskerrik asko. Bere horretan utzi nahi dut.','Bai, beste egun batera pasatu nahi dut.','Bai, telefonoz egin nahi dut.',
     'Argitu ez duzula zita aldatu nahi.','Ados. Agendan zegoen bezala geratuko da.'))
  ]}
 }),
 A('keinua','Keinu bat nahikoa da','Jende artean ez da deia entzuten. Asmatu elkarri abisatzeko modu bat.',[2,0],'Eye','Lehentasunak adostea',alt=>{
  const [num,other]=alt?['27','72']:['36','63'];
  return {opening:[
   R('wait',0,2,'entzumen','Itxarongelako zaratak elkarrizketa oztopatzen du.','Zarata honekin|nekez entzuten dizut.|Hurbilduko zara?',
    'Bai, noski. Hemen, aurrez aurre, hobeto?','Hemendik urrunago jarriko naiz, bada.','Bizkorrago hitz egingo dizut.',
    'Hurbiltzeko eskatu dizu, hobeto entzuteko.','Horrela bai. Aurpegia ikusteak ere laguntzen dit.'),
   R('wait',2,0,'abisatu','Kezkatuta zaude, agian ez duzulako deia entzungo. Ikus dezakezun seinale bat nahi duzu.','Zure txanda iristean,|nola abisatzea|nahi duzu?',
    'Ikusteko moduko seinale bat egin diezadakezu?','Nahikoa da atetik ozenago deitzea.','Esan beste gelatik, ahapeka.',
    'Eskatu begiz antzemateko moduko abisua.','Bi aukera ditugu. Zein duzu nahiago?')
  ],fork:'Nola jakin nahi duzu zure txanda dela?',
  routes:[
   B('Zenbakia idatzita ikusi','Zenbakia ikusi orduko altxatu zara. Oraingoan ez duzu deia galdu.',
    Q('Bi txartel','Zure txartela · '+num+'. Atean «'+other+'» erakutsi dute. Zer esan nahi du horrek?',
     'Oraindik ez da nire txanda.','Nire txanda da.','Biok batera sartu behar dugu.','Begiratu zifren hurrenkerari.'),
    R('desk',4,0,'hitzordu-orri','Hitzordu-orriaren behealdean '+num+' zenbakia ageri da.','Zer zenbaki duzu|orriaren behealdean|idatzita?',
     num+' zenbakia dut.',other+' zenbakia dut.','Ez dut zenbakirik aurkitu.',
     'Irakurri bi zifrak ezkerretik eskuinera.','Zenbaki horixe erakutsiko dizugu atean.'),
    R('wait',2,0,'txanda','Zenbaki bera ikustean sartu behar duzu.','Nola jakingo duzu|sartzeko unea|iritsi dela?',
     'Atean nire zenbakia ikusiko dut.','Atean edozein zenbaki ikustea nahikoa da.','Atea irekitzea nahikoa da.',
     'Orrian eta atean zenbaki berbera agertu behar da.','Hori da. Eutsi txartelari.'),
    R('nurse',0,2,'erizain','Atean zure zenbakia erakutsi dute.','Oraintxe ikusi dut|nire zenbakia.|Sar naiteke?',
     'Bai, zure txanda da. Sartu lasai.','Ez, beste zenbaki bat erakutsi dut.','Itxaron zure zenbakia agertu arte.',
     'Bi zenbakiak bat datoz.','Eskerrik asko. Horrela askoz errazagoa izan da.')),
   B('Eskua altxatu','Adostutako keinuari esker, ateko joan-etorrien artean berehala ezagutu duzu zure deia.',
    Q('Adostutako seinalea','Atea ireki da, baina erizainak ez du eskua altxatu. Zer egingo duzu?',
     'Adostutako keinuari itxaron.','Berehala sartu.','Beste paziente bati sartzeko esan.','Atea irekitzea eta eskua altxatzea ez dira gauza bera.'),
    R('passage',2,0,'esku','Eskua altxatzea adostu duzue.','Zer keinu|egingo dizut|atetik?',
     'Eskua altxatuko duzu.','Buruarekin baietz egingo didazu.','Atea bi aldiz joko duzu.',
     'Pentsatu gorputzeko zein atal erabiliko duen.','Bai. Zuri begira egingo dut.'),
    R('wait',0,3,'eserleku','Lehen lerrotik atea ikusten da. Zutabearen atzetik, ez.','Atea ondo ikusteko,|non eseriko naiz|hobeto?',
     'Lehen lerroan. Handik ondo ikusiko duzu atea.','Zutabearen atzean, atea ezkutuan duzula.','Ateari bizkarra emanda.',
     'Bilatu erizainaren keinua ikusteko lekua.','Hemen geratuko naiz, bada.'),
    R('nurse',2,0,'abisatu','Erizainak eskua altxatu du. Orain barruan zaude.','Ondo ikusi duzu|egin dizudan|keinua?',
     'Bai, eskua altxatu duzunean sartu naiz.','Ez, megafoniatik entzun dut nire izena.','Bai, atea jo duzunean sartu naiz.',
     'Esan zein izan den sartzeko seinalea.','Primeran. Hurrengoan ere horrela egingo dugu.'))
  ]}
 }),
 A('tantak','Tantaz tanta','Korridorean putzu bat agertu da. Leihoa itxita dago eta kanpoan euria ari du.',[5,3],'Wrench','Behaketa eta ustea bereiztea',alt=>{
  const [spot,other]=alt?['ate ondoan','leiho azpian']:['leiho azpian','ate ondoan'];
  return {opening:[
   R('passage',3,5,'jakinarazi','Putzu bat dago '+spot+'. Inork ez daki oraindik nondik datorren ura.','Korridorean putzu bat dago.|Etor zaitezke|begiratzera?',
    'Banoa. Non dago zehazki putzua?','Badakit zer den. Leihoa zabalik utzi duzue.','Konponduta dagoela idatziko dut.',
    'Egiaztatu tokia, arrazoia ontzat eman aurretik.','Hementxe, '+spot+'. Beste aldetik bideratu dugu jendea.'),
   R('passage',5,3,'egiaztatu','Leihoa itxita dago. Euria ari du, baina ez duzu ura sartzen ikusi.','Zeuk ikusi al duzu|ura leihotik|sartzen?',
    'Ez. Lurra bustita ikusi dut, besterik ez.','Bai, leihoa zabalik zegoen.','Bai, neuk ikusi dut euria barrura sartzen.',
    'Kontatu ikusi duzuna. Utzi hipotesia gerorako.','Begiratu beharko dugu, beraz.')
  ],fork:'Zein arrasto aztertuko duzu?',
  routes:[
   B('Garbiketako orga aztertu','Ez zen euria. Ontziak arrasto txiki bat utzi du korridorean, tanta bakoitzeko puntu bat.',
    Q('Matxuraren oharra','Orga lehortu duzue. Geldirik dagoela, ontziaren azpian tantak agertu dira berriro. Zer jaso duzue oharrean?',
     'Ontziak ura galtzen du.','Leihoa irekita zegoen.','Orga mugitzean bakarrik erortzen dira tantak.','Orga geldirik zegoenean ere busti da lurra.'),
    R('passage',5,16,'garbiketa','Tanten arrastoa garbiketako orgaraino iristen da.','Nondik igaro zara|orgarekin|gaur goizean?',
     'Korridore honetatik. Begira, hona arte datoz tantak.','Gaur ez dut orga atera.','Ez naiz oraindik korridore honetan ibili.',
     'Jarraitu arrastoari atzera, orgaraino.','Begira diezaiogun uraren ontziari.'),
    R('passage',16,5,'garbiketa','Iturria itxita dago. Orgako ontziaren azpia bustita dago.','Iturritik ari da|ura tantaka,|ala ontzitik?',
     'Iturria lehor dago. Ikus dezagun ontzia.','Iturritik, zabalik utzi dugu eta.','Biak daude lehor.',
     'Begiratu zer dagoen bustita eta zer lehor.','Ontzia lehortu eta berriro begiratuko dugu.'),
    R('desk',5,4,'korridore','Ontzia ordezkatu eta zorua lehortu dute. Korridorea berriz zabaldu dute.','Bukatu dugu lana.|Abisatuko diezu|zain daudenei?',
     'Bai, berriz hemendik pasa daitezkeela esango diet.','Bai, korridoreak itxita jarraitzen duela esango diet.','Sarrera nagusia itxiko dudala esango diet.',
     'Orain korridorea zabalik dago.','Eskerrik asko. Beste ontzia tailerrera eramango dut.')),
   B('Aterkiak non dauden begiratu','Aterkiak lekuz aldatuta argitu da misterioa. Leihoak ez zuen errurik.',
    Q('Gertakarien hurrenkera','Aterkiak ontzi batean jarri dituzue. Lurra lehortu ondoren ez da tanta gehiago agertu. Zer gertatu da azkenean?',
     'Lurrak lehor jarraitu du.','Leihoa zabaldu duzue.','Berriz sortu da putzua.','Erreparatu «ondoren» hitzari.'),
    R('wait',3,6,'aulki','Aterki bana ekarri duzue zuk eta laguntzaileak. Biak bustita daude.','Aterki horiek|zureak al dira|biak?',
     'Bat nirea da. Bestea nirekin etorri denarena.','Bai, biak dira nireak.','Ez, ez bata ez bestea.',
     'Aterki bat pazientearena da eta bestea laguntzailearena.','Jarriko ditugu biak ontzi batean?'),
    R('passage',5,3,'garbiketa','Aterkietatik ura erortzen ikusi duzu. Leihoa lehor dago.','Nondik ikusi dituzu|tantak erortzen,|zehazki?',
     'Aterkien muturretatik, ez leihotik.','Leihotik bakarrik.','Ez dut tantarik erortzen ikusi.',
     'Bereizi bustita dagoena eta lehor dagoena.','Egiazta dezagun zer gertatzen den aterkiak kenduta.'),
    R('desk',3,4,'sarrera nagusi','Aterkientzako ontzia sarrera nagusian jarri dute.','Nora eramango ditut|oraindik bustita dauden|aterkiak?',
     'Sarrera nagusiko ontzira.','Jarri berriro aulkiaren kontra.','Utzi korridorearen erdian.',
     'Bilatu horretarako jarritako ontzia.','Hara eramango ditut, bada.'))
  ]}
 }),
 A('gauerdia','Gauerdiko marra','Gau berean bi egun ageri dira koadernoan. Oker al dago data?', [1,0],'NotebookPen','Hasiera eta iraupena',alt=>{
  const [eve,morn]=alt?['osteguna','ostirala']:['astelehena','asteartea'];
  const old=alt?'ostegunean':'astelehenean',now=alt?'ostiralean':'asteartean';
  return {opening:[
   R('consult',0,1,'eztul','Koadernoak bi data ditu. Pazienteak gau bakarra aipatu du.','Gau bakarrean|izan dut eztula.|Zergatik ageri dira bi data?',
    'Begira ditzagun orduak. Tartean gauerdia igaro al da?','Bi data badira, bi gau izan dira nahitaez.','Lehenengo data ezabatuko dugu, orduak begiratu gabe.',
    'Pentsatu zer gertatzen den datarekin gauerdian.','Egia da. Lehen oharra gaueko hamaiketan idatzi nuen.'),
   R('consult',1,0,'ordu','Lehen oharra · '+eve+' · 23:00. Bigarrena · '+morn+' · 01:00.','Zenbat denbora|igaro zen|bi oharren artean?',
    'Bi ordu.','Ordubete.','Hogeita bi ordu.',
    'Gauerdira arte ordubete igaro zen, eta gero beste horrenbeste.','Beraz, bi data eta gau bakarra. Orain argitu dezagun zer idatzi zenuen.')
  ],fork:'Zer kontatu nahi duzu lehenik?',
  routes:[
   B('Eztula noiz hasi zen','Marra batez bereizi dituzu gauerdia baino lehenagoko eta ondorengo oharrak. Bi datak ondo zeuden.',
    Q('Lehen oharra',eve[0].toUpperCase()+eve.slice(1)+' · 23:00 · «Eztulka hasi naiz». '+morn+' · 01:00 · «Esnatu egin naiz». Noiz hasi zen eztula?',
     'Eztula '+old+' hasi zen.','Eztula '+now+' hasi zen.','Ezin da jakin ezer idatzi ez delako.',
     'Bilatu «hasi» aditza eta begiratu gauerdiaren zein aldetan dagoen.'),
    R('consult',0,1,'galdetu','Pazienteak argitu nahi du hasierako uneaz ala iraupenaz ari zaren.','«Noiztik?» galdetzean,|zer jakin nahi duzu|zehazki?',
     'Eztulka noiz hasi zinen.','Gau hartan zenbat aldiz egin zenuen eztul.','Non egin zenuen lo.',
     '«Noiztik?» galderak hasierako unea bilatzen du.','Bada, oheratu aurretik hasi nintzen.'),
    R('nurse',2,0,'atseden','Oheratu aurretik hasi zinen eztulka. Oraindik irakurtzen ari zinen.','Lehen aldiz eztul egin zenuenean,|lotan zeunden|ala esna?',
     'Esna. Oraindik liburua eskuan nuen.','Lotan. Eztulak esnatu ninduen.','Goizean, esnatu eta berehala.',
     'Kokatu liburua eta eztula oheratu aurreko unean.','Idatz dezagun lehen oharra osorik.'),
    R('consult',1,0,'egutegi','Koadernoko bi datak zuzenak dira.','Aldatu behar al dugu|koadernoko|dataren bat?',
     'Ez, bien artean gauerdia igaro zen.','Bai, biei egun bera jarri behar diegu.','Bai, lehenengo oharra ezabatu behar dugu.',
     'Gau bakarra bi egunetan banatuta gera daiteke.','Horixe. Marra batez bereiziko ditugu egunak.')),
   B('Esnatu zaren unea','Koadernoan hitz bat gehitu duzu. «Berriro» hitzak bereizi ditu hasiera eta bigarren aldia.',
    Q('Bigarren oharra','«01:00 · Berriro hasi naiz eztulka». Zer adierazten du «berriro» hitzak?',
     'Lehenago ere egin dudala eztul.','Orduan egin dudala eztul lehen aldiz.','Bi orduz etengabe aritu naizela eztulka.',
     'Errepikapena adierazten du, ez iraupena.'),
    R('nurse',2,0,'esnatu','Bigarren oharrean «01:00 · Esnatu egin naiz» idatzi duzu.','Zer gertatu zaizu|goizaldeko|ordu batean?',
     'Esnatu egin naiz.','Orduan oheratu naiz lehen aldiz.','Arratsaldean lokartu naiz.',
     'Irakurri ordu baten ondoan dagoen aditza.','Eta eztula?'),
    R('nurse',0,2,'eztul','Lehen ere izan duzu eztula. Orain berriz hasi zara.','Nola idatz dezaket|ez dela izan|lehen aldia?',
     'Idatzi «Berriro hasi naiz eztulka».','Idatzi «Orduan hasi naiz lehen aldiz».','Idatzi «Ez dut eztulik egin».',
     'Adierazi ekintza errepikatu egin dela.','Hitz bakarra falta zitzaidan!'),
    R('consult',1,0,'azaldu','Bi ohar daude. Tarte horretan lo ere egin duzu.','Bi ordu horietan|etengabe aritu zara|eztulka?',
     'Ez. Tartean lo egin dut.','Bai, ez dut begirik bildu.','Bai, bi orduz etenik gabe.',
     'Bereizi oharren arteko tartea eta eztularen iraupena.','Ondo azaldu duzu. Koadernoan ere argi geratu da.'))
  ]}
 }),
 A('koma','Koma baten aldea','Ateko kartela erori da. Koma txiki batek aldatu du mezua.',[4,22],'TextCursorInput','Puntuazioa eta esanahia',alt=>{
  const room=alt?'harreran':'itxarongelan';
  return {opening:[
   R('desk',22,4,'adierazi','Oharrean «Ez, itxaron» zegoen. Kopian koma galdu da.','Zer dio orain|atean jarri dugun|kopiak?',
    '«Ez itxaron».','«Ez, itxaron».','«Itxaron, mesedez».',
    'Irakurri bi hitzak komarik gabe.','Hara! Koma desagertu da, eta esanahia ere aldatu egin da.'),
   R('passage',4,22,'ulertu','«Sar naiteke?» galderari «Ez, itxaron» erantzun diote.','Zer egin behar du|erantzun hori jaso duen|pertsonak?',
    'Kanpoan geratu eta itxaron.','Zuzenean sartu, itxaron gabe.','Bihar itzuli, gaur ez baitago inor.',
    '«Ez» galderaren erantzuna da. Ondoren dator zer egin behar duen.','Argiago idatziko dugu hurrengo kartela.')
  ],fork:'Zein aterako prestatuko duzu mezua?',
  routes:[
   B('Deiaren zain egoteko','Kartel berriak non eta noiz arte itxaron argitzen du. Ez dago komaren mende.',
    Q('Ateko kartela','Hemen deiaren zain egon behar da. Zein kartel jarriko zenuke?',
     'Itxaron hemen deitu arte.','Ez itxaron hemen.','Deitu aurretik sartu.',
     '«Deitu arte» esapideak itxaronaldia noiz amaitzen den adierazten du.'),
    R(alt?'desk':'wait',6,4,'itxaron','Pazienteak '+room+' itxaron behar du, deitu arte.','Barkatu,|non geratu behar dut|zain?',
     'Hemen, '+room+' bertan.','Sartu zuzenean, zain egon gabe.','Itxaron eraikinaren kanpoaldean.',
     'Esan non itxaron behar duen.','Eta nola jakingo dut noiz sartu?'),
    R('passage',4,22,'txanda','Deia entzun ondoren sartu behar da.','Zer jarriko dugu|jendeak jakin dezan|noiz sartu?',
     'Sartu deitzen dizutenean.','Sartu inork deitu baino lehen.','Ez sartu deitzen dizutenean.',
     'Lehenik, deia. Ondoren, sarrera.','Ados. Orain aukeratuko dugu ateko oharra.'),
    R('desk',22,4,'jakinarazi','Kartel berriak itxaroteko eskatzen du.','Zer ulertu du|kartela irakurri duen|lehen pazienteak?',
     'Deitu arte itxaron behar duela.','Berehala sartu behar duela.','Hitzordua aldatu behar duela.',
     'Kontatu zehar-estiloan zer ulertu duen.','Orain bai. Ez da inor zalantzan geratu.')),
   B('Zuzenean sartzeko','Orain kartelak argi dio zuzenean sar daitezkeela tailerrera.',
    Q('Arratsaldeko tailerra','Tailerra hastera doa eta atea zabalik dago. Nola gonbidatuko zenuke jendea barrura?',
     'Sartu zuzenean, mesedez.','Ez, itxaron.','Itxaron kanpoan deitu arte.',
     'Sartzeko gonbita baiezko aginteran eman.'),
    R('desk',0,4,'sarrera nagusi','Tailerreko parte-hartzaileak zuzenean sar daitezke.','Tailerrera nator.|Hemen itxaron|behar al dut?',
     'Ez, zuzenean sar zaitezke.','Bai, geratu hemen deitu arte.','Bai, saioa bukatu arte.',
     'Erantzun galderari eta eman sartzeko baimena.','Eskerrik asko. Zalantzan nengoen.'),
    R('passage',22,4,'adierazi','«Ez itxaron» esan ordez, baiezko agindua eman nahi duzue.','Esan al dezakegu|gauza bera|baiezkoan?',
     'Bai. «Sartu zuzenean».','Bai. «Ez geratu zain».','Bai. «Ez, itxaron».',
     'Aukeratu «ez» hitzik ez duen agindua.','Jar diezaiogun «mesedez» amaieran.'),
    R('passage',4,0,'erantzun','Atean «Sartu zuzenean, mesedez» irakurri duzu.','Zer egin duzu|kartel berria|irakurritakoan?',
     'Zain geratu gabe sartu naiz.','Kanpoan geratu naiz deitu arte.','Etxera joan naiz tailerra hasi aurretik.',
     'Kontatu nola bete duzun kartelak eskatutakoa.','Hori nahi genuen. Ongi etorri tailerrera!'))
  ]}
 }),
 A('ateaireki','Atea berriz irekitzean','Laguntzailea kanpoan geratu da. Nork erabakiko du noiz sartu?', [0,2],'HandHeart','Baimena eta zehar-galderak',alt=>{
  const [detail,other]=alt?['eguna','ordua']:['ordua','eguna'];
  return {opening:[
   R('nurse',2,0,'laguntzaile','Hasieran bakarka hitz egin nahi duzu. Amaieran, laguntzailea ondoan nahi duzu.','Nahi al duzu|laguntzailea gurekin egotea|hasieratik?',
    'Lehenengo, biok bakarrik egon gaitezke? Gero bai, deitu egingo diogu.','Bai, hasieratik amaierara egon dadila.','Ez, nahiago dut gaur kanpoan gera dadila.',
    'Bereizi hasierako nahia eta amaierakoa.','Bai, noski. Zuk erabakiko duzu noiz deitu.'),
   R('passage',7,2,'baimen','Pazienteak oraingoz erizainarekin bakarka egon nahi du.','Barkatu,|sar naiteke|orain?',
    'Itxaron pixka bat, mesedez. Sartzeko unea iristean, abisatuko dizugu.','Bai, sartu berehala. Ez dago galdetu beharrik.','Gaur ezingo zara inola ere sartu.',
    'Errespetatu oraingo nahia, geroko aukera itxi gabe.','Ados. Hementxe egongo naiz.')
  ],fork:'Pazienteak amaitu du bakarkako solasaldia. Nork egingo du gonbita?',
  routes:[
   B('Pazienteak berak','Atea ireki eta zeuk egin duzu gonbita. Laguntzaileak zure hitzak entzun ditu lehenik.',
    Q('Gonbita','Zuk zeuk esan nahi diozu laguntzaileari sartzeko. Zein esaldi zuzenduko diozu hari?',
     'Zatoz, orain zurekin egon nahi dut.','Esango diozu sartzeko?','Etorriko al da nirekin?',
     'Aurrean duzu solaskidea. «Zatoz» zuzenean hari esaten diozu.'),
    R('nurse',0,2,'eskatu','Pazienteak berak egin nahi du gonbita.','Neuk esango diot|orain sar daitekeela,|ados?',
     'Jakina, har ezazu behar duzun denbora.','Ez, neuk deituko diot oraintxe.','Orduan, ez diogu gaur deituko.',
     'Utzi pazienteari erabakitakoa egiten.','Eskerrik asko. Orain prest nago.'),
    R('passage',7,0,'hurbildu','Laguntzailea ondoan nahi duzu orain.','Hemen geratuko naiz|ala zurekin|sartuko naiz?',
     'Sartu nirekin, nahi baduzu.','Itxaron hemen, bakarrik jarraitu nahi dut.','Zoaz etxera, mesedez.',
     'Gonbidatu zurekin sartzera.','Bai, noski. Zure ondoan jarriko naiz.'),
    R('nurse',0,7,'lagundu','Hurrengo hitzorduaren '+detail+' idazteko eskatu dizu.','Idatziko didazu|hurrengo hitzorduaren|'+detail+'?',
     'Bai, '+detail+' idatziko dizut.','Bai, '+other+' bakarrik idatziko dizut.','Ez, ez dizut lagunduko.',
     'Erantzun baiezkoan eta errepikatu zein datu jaso behar duzun.','Eskerrik asko. Gainerakoa nik jasoko dut.')),
   B('Erizainak, baimenarekin','Laguntzailea azken zatian sartu da. Pazienteak aukeratu du zein gai partekatu.',
    Q('Zer kontatu?','Pazienteak hurrengo hitzorduaz bakarrik hitz egin nahi du hiruron artean. Zer esango dio erizainak laguntzaileari?',
     'Hurrengo hitzorduaz hitz egingo dugu.','Hasieratik kontatuko dizut dena.','Ez dugu hitzorduaz hitz egingo.',
     'Pazienteak zer partekatu nahi duen zehaztu du.'),
    R('nurse',2,0,'baimena eman','Prest zaude eta erizainak laguntzaileari deitzea nahi duzu.','Nahi baduzu,|nik deituko diot.|Ados zaude?',
     'Bai, deitu, mesedez. Orain sar daiteke.','Ez, oraingoz hemen bakarrik jarraitu nahi dut.','Ez, neuk deitu nahi diot.',
     'Eman baimena argi eta garbi.','Ados. Galdetuko dizut zertaz hitz egin nahi duzun hiruron artean.'),
    R('nurse',0,2,'hitzordu','Hurrengo hitzorduaz bakarrik hitz egin nahi duzu laguntzailearen aurrean.','Bera hemen dagoenean,|hitzorduaz bakarrik|hitz egingo dugu?',
     'Bai. Aurreko elkarrizketa gure artean geratuko da.','Ez, lehengo guztia errepikatuko diot.','Ez, lehen zatiaz bakarrik hitz egingo dugu.',
     'Errespetatu pazienteak jarritako muga.','Hori da nahi dudana. Orain bai, deitu lasai.'),
    R('passage',2,7,'abisatu','Pazienteak baimena eman du. Hitzorduari buruzko azken zatia falta da.','Orain sar zaitezke.|Hitzorduaz|hitz egingo dugu.',
     'Ados. Hitzorduaren datuak jasotzen lagunduko diot.','Ados. Lehen esandako guztia kontatuko didazu.','Orduan, etxera joango naiz berehala.',
     'Zehaztu zertan lagunduko diozun.','Eskerrik asko. Zain daukagu barruan.'))
  ]}
 }),
 A('irratsaioa','Minutu bat irratian','Zentroko irratsaioan tarte labur bat duzue. Zer esango diozue euskaraz hasi berri denari?', [22,4],'Speech','Hitzez hitz eta zehar-estiloan',alt=>{
  const [minutes,other]=alt?['hogeita hamar','hogei']:['hogei','hogeita hamar'];
  return {opening:[
   R('desk',4,22,'hizkuntza-lehentasuna','Irratsaiorako mezu labur bat behar da. Helburua euskaraz hastera animatzea da.','Zer esan diezaiokegu|euskaraz hitz egiteko|lotsa duenari?',
    'Hasi lasai. Zuk nahi duzun erritmoan egingo dugu.','Hasi aurretik, dena zuzen esan behar duzu.','Hobe duzu ezer ez esatea zalantza baduzu.',
    'Gonbidatu hitz egitera, akatsak egiteko beldurra areagotu gabe.','Hori bai, gustura entzungo nuke neuk ere!'),
   R('wait',22,0,'errepikatu','Pazienteak berriro esateko eskatu nahi du, modu atseginean.','Zer esango zenuke|azken esaldia|ulertu ez bazenu?',
    'Barkatu, errepikatuko didazu azken esaldia?','Bai, dena ulertu dut.','Nahi baduzu, neuk errepikatuko dizut.',
    'Zuk entzun nahi duzu esaldia berriro. Eskatu besteari esateko.','Esaldi hori erabiliko dugu irratsaioan.')
  ],fork:'Nola emango duzue adibidea irratian?',
  routes:[
   B('Bi ahotsetan antzeztu','Bi pertsonak antzeztu dute elkarrizketa. Entzuleek entzun dute nola eskatu beste erritmo bat.',
    Q('Entsegua','Lehen ahotsak «Esango didazu berriro?» galdetu du. Zein da bigarren ahotsaren erantzuna?',
     'Bai, berriro esango dizut.','Bai, berriro esango didazu.','Bai, berriro esango diot.',
     'Solaskideak niri eskatu dit. Nik zuzenean erantzutean, «dizut» erabiliko dut.'),
    R('forms',22,4,'ordutegi','Minutu bakarra duzue. Sarrerak '+minutes+' segundo iraungo du.','Zenbat segundo|utzi ditugu|sarrerarako?',
     minutes[0].toUpperCase()+minutes.slice(1)+' segundo.',other[0].toUpperCase()+other.slice(1)+' segundo.','Minutu osoa sarrerarako.',
     'Ez nahasi sarreraren iraupena eta saio osoarena.','Ondo, gainerako tartea elkarrizketarako izango da.'),
    R('desk',4,0,'eskatu','Elkarrizketa antzezten ari zarete. Motelago hitz egiteko eskatu behar duzu.','Hurrengo oharra|irakurriko dizut.|Prest zaude?',
     'Bai, baina polikiago irakurriko didazu, mesedez?','Bai, irakurri ahalik eta azkarren.','Ez, neuk irakurriko dizut zuri.',
     'Ez aldatu irakurlea. Eskatu erritmoa aldatzeko.','Bai, noski. Oharra berriro irakurriko dizut.'),
    R('desk',4,22,'eskertu','Bi lagunek antzeztu dute elkarrizketa. Bien lana eskertu nahi duzu.','Nola itxiko dugu|gaurko|irratsaioa?',
     'Eskerrik asko bioi gaurko elkarrizketagatik!','Eskerrik asko zuri bakarrik, besteak ez du hitz egin.','Hasi baino lehen, goazen lehen entsegura.',
     'Bi lagunek hartu dute parte. Eskertu bien lana.','Hori da! Eta orain, mikrofonoa itzali.')),
   B('Entzule baten mezua irakurri','Ahots bakarraz kontatu duzue elkarrizketa. Entzuleak bere mezua ezagutu du izenik entzun gabe.',
    Q('Irratiko laburpena','Entzuleak idatzi du «Ez dut azken zatia ulertu». Nola kontatuko du esatariak?',
     'Entzuleak esan du ez duela azken zatia ulertu.','Entzuleak esan du azken zatia ulertu duela.','Entzuleak galdetu du ea nik ulertu dudan.',
     'Eutsi ezezkoari eta aldatu lehen pertsonatik hirugarrenera.'),
    R('wait',0,22,'izen','Entzuleak mezua zabaltzea onartu du, izenik aipatu gabe.','Irakurriko duzue|nire mezua|izenik esan gabe?',
     'Bai, mezua bakarrik irakurriko dugu.','Bai, lehenik zure izen-abizenak esango ditugu.','Ez, izena besterik ez dugu irakurriko.',
     'Bereizi mezua eta egilearen izena.','Orduan, bai. Bidaliko dizuet.'),
    R('desk',22,4,'ulertu','Entzuleak ez du azken zatia ulertu. Lehenengoa, bai.','Zein zati|geratu zaio|argitu gabe?',
     'Azkena. Lehenengoa ulertu du.','Lehenengoa. Azkena ondo ulertu du.','Biak ulertu ditu.',
     '«Azken zatia» esan du entzuleak.','Ongi, konta dezagun gure hitzekin.'),
    R('desk',4,22,'adierazi','Amaieran entzuleei galdera bat egin nahi diezu.','Zer galdetuko diegu|irratiaren beste aldean|daudenei?',
     'Eta zuek, nola eskatzen duzue zerbait berriro azaltzeko?','Eta zuk, zer esan didazu niri?','Hauxe izan da gaurko saioa.',
     'Egin galdera entzule guztiei, pluralean.','Primeran. Hurrengo saioan irakurriko ditugu erantzunak.'))
  ]}
 })
];

// Solasaldi autonomoak. Aurreko elkarrizketaren beharrik ez dago.
export const moments=[
 R('desk',0,4,'ziurtagiri','Lanera eraman behar duzu agiria. Zeu etorri zara kontsultara.',
  'Gaur hemen egon naizela|egiaztatzeko agiri bat|behar dut.',
  'Zure izenean egingo dugu, beraz.','Zure laguntzailearen izenean egingo dugu.','Biharko hitzordua egiaztatuko dugu.',
  'Bereizi nor etorri den eta noiz.','Hori da, nire izenean.'),
 R('consult',1,0,'lepo','Burua ezkerrera biratzean nabaritzen duzu mina.',
  'Zer mugimendu egitean|egiten dizu min|lepoak?',
  'Burua ezkerrera biratzean.','Eskuinera begiratzean bakarrik.','Geldirik nagoenean bakarrik.',
  'Zehaztu mugimendua eta aldea.','Ongi, ezkerrera biratzean, beraz.'),
 R('nurse',0,2,'termometro','Neurketa egin duzu. Erizainak pantailako datua jakin nahi du.',
  'Gaur goizean|etxean neurtu dut|tenperatura.',
  'Zenbat markatu du termometroak?','Non erosi duzu termometroa?','Nork utzi dizu termometroa?',
  'Eskatu emaitza, ez tresnaren jatorria.','Une bat, mugikorrean idatzi dut eta.'),
 R('wait',3,6,'eserleku','Pazienteak esertzeko lekua eskatu du, baina bakarrik irits daiteke aulkiraino.',
  'Nahi al duzu|aulkiraino laguntzea|edo nahikoa duzu bidea erakustea?',
  'Nahikoa dut non dagoen esatea. Eskerrik asko.','Bai, ekarri aulkia honaino.','Eman besoa, ezin naiz bakarrik joan.',
  'Azaldu zer laguntza mota behar duzun.','Begira, aulki huts bat dago ate ondoan.'),
 R('passage',5,4,'ate','Ateak zarata egiten du ixtean bakarrik.',
  'Noiz egiten du zarata|ateak, irekitzean|ala ixtean?',
  'Ixtean bakarrik.','Irekitzean bakarrik.','Bietan, neurri berean.',
  'Zehaztu zein unetan entzuten den zarata.','Eskerrik asko. Badakit zer begiratu.'),
 R('forms',4,22,'inprimaki','«Inprimakia bete» zer den galdetu dizute. Erabili hitz arruntagoak.',
  'Nola esango dut|«inprimakia bete»|beste modu batean?',
  'Idatzi orrian eskatzen dizkizuten datuak.','Utzi orria zuri.','Itzuli idatzitakoa beste hizkuntza batera.',
  'Adierazi zer egin behar den hutsuneetan.','Ederki. Horixe esango diot.'),
 R('desk',2,4,'deitu','Erizaina lanpetuta dago orain. Deitzeko asmoa du, baina ez du ordurik zehaztu.',
  'Esango diozu|ahal dudanean|deituko diodala?',
  'Bai, ahal duzunean deituko diozula esango diot.','Bai, oraintxe deituko diozula ziurtatuko diot.','Bai, hark zuri deitu behar dizula esango diot.',
  'Kontuz nork nori deituko dion eta noiz.','Eskerrik asko, ez dakit zer ordutan bukatuko dudan.'),
 R('passage',22,5,'ekarri','Euskara-teknikaria ate ondoan dago eta tresna hara eramateko eskatuko dizu.',
  'Ekarriko didazu|tresna hori|honaino?',
  'Bai, oraintxe eramango dizut.','Bai, ekarri zuk niri.','Bai, hementxe utziko dut mugitu gabe.',
  'Tresna zuk daukazu. Solaskidearengana joan behar duzu.','Eskerrik asko. Hemen itxarongo dizut.')
];
export function buildScene(x,exchange){
 return exchange(x.room,x.asker,x.responder,x.context,x.chunks,x.good,x.other,x.wrong,x.hint,x.reply,x.word,{reminder:x.context})
}
export function buildAdventure(spec,visit,exchange,alt){
 const data=spec.make(alt),make=x=>buildScene(x,exchange);
 visit.variant=alt?1:0;visit.pages=5;
 visit.story.push(...data.opening.map(make));
 visit.story[1].fork=[data.fork,data.routes.map(r=>{
  const steps=r.steps.map(make);
  steps[1].paper=[r.reading];steps[1].document=r.reading.title;
  steps[2].outcome=r.outcome;
  return [r.label,r.label,steps]
 })]
}
