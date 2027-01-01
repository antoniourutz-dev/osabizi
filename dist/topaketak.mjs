// The first voice belongs to someone already working or waiting in the
// area. A second voice, when present, belongs at the destination.
export function addEncounters(line,register){
 function ask(room,who,player,word,goal,question,answer,b,c,reply,hint){
  const scene=line(room,who,player,word,goal,question,answer,b,c,reply,hint);
  scene.sides[who].hint='Hasi honela: «'+question.split('|')[0]+'…».';
  scene.local=true;
  scene.encounter=true;
  return scene
 }
 function call(...args){
  const item=ask(...args);
  register(item.people[1],item)
 }
 function shift(reminder,start,end,travel=''){
  const player=start.people[1];
  // The destination can also be encountered on its own. Supply the short
  // handover so that an earlier conversation is never required to answer.
  end.reminder=reminder;
  if(travel)start.travel=travel;
  register(player,start,end);
  register(player,end)
 }

 // Osasun-zentroko C hegala. Bisitak, laguntza eta auzoko tailerrak.
 call('social',18,0,'gizarte-langile','Argitu zer laguntza nahi duzun.','Kaixo, Ane.|Zer argitu nahi zenuke|gaurko hitzorduan?',
  'Etxean laguntza eskatzeko norekin hitz egin behar dudan jakin nahi nuke.','Atzo ekarri nuen giltza.','Lorategia beste aldean dago.','Ikus dezagun elkarrekin zer aukera dauden.','Azaldu zertarako behar duzun laguntza.');
 call('families',7,1,'baimen','Egiaztatu Koldoren nahia.','Medikua zara, ezta?|Aitaren txostena irakurriko didazu|berak entzun gabe?',
  'Lehenik, zure aitari galdetuko diot zer konta diezazukedan.','Bai, ozen irakurriko dut korridorean.','Utzi txostena hemen, aulkian.','Ados, galdetuko diogu elkarrekin.','Entzun lehenik pazienteak zer nahi duen.');
 call('families',6,2,'laguntzaile','Adostu nork lagunduko dion.','Hemen al dago nire alaba?|Harekin hitz egin nahi nuke|etxera joan aurretik.',
  'Nahi baduzu, elkarrekin bilatuko dugu.','Ez dakit zer egun den.','Bihar etorriko naiz.','Bai, eskerrik asko. Eider du izena.','Eskaini laguntza senidea aurkitzeko.');
 call('social',18,3,'gurpil-aulki','Bilatu bide erabilgarria.','Jon,|gurpil-aulkiarekin goaz.|Non dago arrapala?',
  'Sarrera nagusiaren ondoan. Bertaraino lagunduko dizuet.','Eraman eskaileretatik gora.','Gaur ez dago hitzordurik.','Bikain, goazen elkarrekin.','Aukeratu eskailerarik gabeko bidea.');
 call('social',6,4,'hitzordu','Bereizi bi hitzorduak.','Bi hitzordu ditut.|Zein da|gizarte-langilearena?',
  'Ikus ditzagun bi orriak elkarrekin.','Bota bi orriak.','Erizaina bihar etorriko da.','Hemen dituzu. Hauxe da gaurkoa.','Egiaztatu orrietako informazioa.');
 call('families',7,5,'ate','Zehaztu matxura.','Familiaren bat barruan dagoenean|atea berez irekitzen da.|Begiratuko diozu?',
  'Bai. Hutsik dagoenean begiratuko diot.','Sartuko naiz oraintxe, atea jo gabe.','Margotu berri dugu atea.','Orain libre dago. Eskerrik asko.','Zaindu barruan daudenen intimitatea.');
 call('garden',2,0,'ibilaldi','Adierazi zure erritmoa.','Ane,|nola egin nahi duzu|lorategiko ibilaldia?',
  'Poliki, eta tarteka atseden hartuta.','Bulegoan utzi dut papera.','Atea gorria da.','Ados. Zure erritmoan joango gara.','Azaldu nola ibili nahi duzun.');
 call('community',29,1,'ulertu','Azaldu hitzak denen eskura.','Iker, tailerrean|hitz zail bat atera da.|Nola argituko dugu?',
  'Jar dezagun eguneroko adibide bat.','Errepikatu hitza ozenago, besterik gabe.','Itxi dezagun atea giltzaz.','Bai, adibide bati esker hobeto ulertuko dugu.','Bilatu azalpen ulergarria.');
 call('community',0,2,'galdetu','Eman parte hartzeko aukera.','Leire,|galdera bat egin nahi dut.|Orain egin dezaket?',
  'Bai, noski. Zer jakin nahi duzu?','Zuk ez duzu inoiz galdetzen.','Hau ez da nire aulkia.','Ibilaldia non hasiko den jakin nahi nuke.','Eman hitza Aneri.');
 call('garden',2,3,'atseden hartu','Aurkitu atsedenerako toki bat.','Jon,|atseden hartu nahi dugu.|Badago itzalean esertzerik?',
  'Bai, zuhaitzen ondora joango gara.','Gaur eguzkia atera da.','Bihar zatozte, mesedez.','Primeran. Goazen poliki.','Bilatu itzalpeko leku bat.');
 call('community',29,4,'izen-abizen','Egiaztatu izena diskrezioz.','Maialen,|norbaitek ez du bere izena aurkitu.|Begiratuko dugu zerrenda?',
  'Bai. Berarekin egiaztatuko dut, banaka.','Irakurri izen guztiak ozen.','Erakutsi denen datuak.','Eskerrik asko. Hemen dago zain.','Babestu taldeko besteen datuak.');
 call('garden',2,5,'jakinarazi','Jaso ureztatzeko abisua.','Unai,|ura pilatu da bidean.|Nori esango diot?',
  'Niri. Zein zatitan gertatu da?','Beti da horrela.','Bihar ez dut hitzordurik.','Loreontzien ondoan. Erakutsiko dizut.','Argitu non dagoen arazoa.');

 // Ospitalea. Harreran hasitako elkarrizketak dagokien zerbitzuan jarraitzen du.
 shift('Ane makuluekin iritsi da Traumatologiara.',
  ask('passage',3,0,'makulu','Jonek Ane ikusi du makuluekin. Anek ez daki Traumatologiara nola iritsi.','Kaixo, Ane.|Makuluak daramatzazu.|Nora zoaz?',
   'Traumatologiara. Erakutsiko didazu bidea?','Hona hemen nire makuluak.','Oinez etorri naiz, eskerrik asko.','Bai, erakutsiko dizut nondik joan.','Zehaztu helmuga eta eskatu laguntza.'),
  ask('trauma',11,0,'belaun','Jakin nahi duzu zein belaunek egiten dion min.','Egun on, Ane.|Zein belaunetan|duzu mina?',
   'Ezkerrekoan, batez ere ibiltzean.','Atzo hasi nintzen makuluekin.','Bai, hemen daukat hitzordu-orria.','Ados, ezkerrekoa aztertuko dugu.','Esan zein aldetan duzun mina.'));
 shift('Anek «berrikuspena» hitza ikusi du txostenean eta zer esan nahi duen jakin nahi du.',
  ask('passage',0,1,'konfidentzialtasun','Txostenaz bakarka hitz egin nahi duzu.','Iker,|txostenaz hitz egin nahi nuke.|Hemen jende asko dago…',
   'Goazen kontsultara, han lasai hitz egingo dugu.','Irakurri ozen zalantza sortu dizun zatia.','Erakutsi orria ilaran dagoenari.','Eskertuko nizuke. Berehala joango naiz.','Bilatu toki lasai eta pribatua.'),
  ask('consult',0,1,'txosten','Argitu «berrikuspena» hitzaren esanahia.','Hemen «berrikuspena» dio.|Berriro etorri behar dudala|esan nahi du?',
   'Berriro aztertzea esan nahi du. Begira dezagun ea txostenean beste hitzordurik ageri den.','Kontsultaren ordutegia da.','Kontsultaren izena da.','Ados. Hitzordurik badago, erakutsiko didazu non ageri den data?','Argitu hitzaren esanahia eta eskaini laguntza.'),
  'together');
 shift('Koldo urduri dago. Lehen aldia du Kardiologian.',
  ask('wait',6,2,'urduri','Koldo urduri dago, lehen aldia baitu Kardiologian.','Leire,|urduri nago.|Lehen aldia dut Kardiologian.',
   'Nahi baduzu, Norari esango diot zurekin hitz egiteko.','Ez galdetu ezer proba amaitu arte.','Gaur etxean gelditu naiz.','Bai, mesedez. Goazen elkarrekin.','Eskaini hango erizainarekin hitz egiteko aukera.'),
  ask('ecg',21,2,'arretaz entzun','Galdetu Leireri nola lagundu Koldori.','Leire,|Koldo etorri da.|Zertan lagun diezaioket?',
   'Kezkatuta dago. Azalduko diozu nola egingo duzun proba?','Badaki dena, ez du ezer galdetu.','Nire hitzordua aldatu nahi dut.','Bai, berarekin hitz egingo dut orain.','Helarazi pazientearen kezka lankideari.'),
  'together');
 shift('Ikerrek gurpil-aulki bat eskatu dio Joni, Leireri emateko.',
  ask('passage',1,3,'gurpil-aulki','Gurpil-aulki bat behar duzu kontsultan.','Jon,|kontsultara gurpil-aulki bat|eramango duzu, mesedez?',
   'Bai, nori emango diot?','Bai, kontsultako atea itxita dago.','Oinez etorri naiz gaur.','Leireri, mesedez. Erizaintzako gelan dago.','Argitu nork jasoko duen aulkia.'),
  ask('nurse',2,3,'eraman','Galdetu Joni ea aulki egokia ekarri duen.','Jon,|Ikerrek eskatu duen aulkia|al da hori?',
   'Bai, oraintxe ekarri dizut. Non utziko dut?','Ikerrekin telefonoz hitz egingo dut bihar.','Ez dakit zer eskatu duen.','Hemen, hormaren ondoan. Utzi pasabidea libre, mesedez.','Baieztatu eskaera eta galdetu non utzi.'));
 shift('Koldok gaurko bisita egiaztatu behar du lanean.',
  ask('desk',6,4,'ziurtagiri','Lanean erakusteko ziurtagiria behar duzu.','Barkatu,|lanerako agiri bat behar dut.|Nola egiaztatu dezaket gaur hemen egon naizela?',
   'Bertaratze-ziurtagiria behar duzu. Nereari galdetuko diot.','Hona hemen beste paziente baten orria.','Nahikoa izango da biharko ordutegia.','Eskerrik asko. Zure zain geldituko naiz.','Identifikatu zer agiri behar duen.'),
  ask('forms',8,4,'agiri','Argitu zein agiri eskatu duen pazienteak.','Maialen,|zer agiri eskatu dizu|harreran dagoen pazienteak?',
   'Gaurko etorrera-ziurtagiria, lanean aurkezteko.','Hurrengo bisitaren hitzordu-orria.','Alta-txostenaren kopia.','Ados, ikus dezagun nola lagundu.','Bereizi etorrera egiaztatzea eta hitzordua eskatzea.'));
 shift('Beheko itxarongelako aulki bat koloka dabil.',
  ask('wait',6,5,'aulki','Eman aulkiaren egoeraren berri.','Barkatu,|aulki hau koloka dabil.|Nori esan behar diot?',
   'Niri. Beste batean eseri, mesedez. Hau kenduko dut.','Hemen utziko dut, dagoen bezala.','Ez dakit zer ordutan hasten den kontsulta.','Ados. Eskerrik asko abisua jasotzeagatik.','Eskaini beste eserleku bat eta kendu hondatutakoa.'),
  ask('workshop',20,5,'mantentze-lanetako ofizial','Konpondu beharreko aulkia nongoa den jakin nahi duzu.','Unai,|nongoa da|konpontzera ekarri duzun aulkia?',
   'Beheko itxarongelakoa. Hanka bat askatuta dauka.','Goiko bulegoko ordularia da.','Ez, ez da gurpil-aulkia.','Ondo, gelaren izena idatziko dut etiketan.','Eman jatorriaren eta matxuraren berri.'));

 // Osasun-zentroa. Zeregin desberdinak, pertsona berberekin ere.
 shift('Anerekin hitz egin du Lurrek. Familia-medikuarengana dator.',
  ask('localPassage',18,0,'gizarte-langile','Aurkeztu zeure burua eta galdetu Aneri norekin duen hitzordua.','Kaixo, Ane.|Lur naiz, gizarte-langilea.|Norekin duzu gaur hitzordua?',
   'Familia-medikuarekin. Kontsulta aurkitu nahian nabil.','Bai, orain dela bi aste.','Gaurko hitzordua dut.','Pasabidearen bukaeran duzu familia-medikuntzako kontsulta.','Adierazi norekin elkartu nahi duzun.'),
  ask('family',1,0,'analisi-emaitza','Galdetu Aneri zertara etorri den.','Kaixo, Ane.|Zeri buruzko zalantza|argitu nahi zenuke gaur?',
   'Azken analisien emaitzak ulertu nahi nituzke.','Zurekin daukat ordua.','Zuzenean etorri naiz harreratik.','Ederki, begiratuko ditugu elkarrekin.','Azaldu kontsultaren arrazoia.'));
 shift('Koldori kosta egiten zaio deiak entzutea.',
  ask('localWait',6,1,'entzumen','Zaila egiten zaizu deiak entzutea. Eskatu laguntza.','Iker,|ez dut ondo entzuten.|Nola jakingo dut noiz sartu?',
   'Zure txanda denean, zure bila aterako naiz.','Adi egon bozgorailuari.','Harreran entzuten da zarata gehien.','Eskerrik asko, kontsultaren ondoan eseriko naiz.','Proposatu ahozko deiaren ordezko aukera bat.'),
  ask('family',6,1,'ulertu','Eskatu medikuari zuri begira hitz egiteko.','Elkarri begira|hitz egin dezakegu?|Horrela hobeto ulertzen dut|esaten didazuna.',
   'Bai, noski. Aurrez aurre jarriko naiz.','Pantailari begira jarraituko dut.','Kanpotik deituko dizut.','Horrela askoz hobeto.','Egokitu elkarrizketa Koldoren beharretara.'),
  'ahead');
 shift('Koldo odola ateratzera etorri da.',
  ask('localWait',6,2,'odol-ateratze','Galdetu non itxaron odola atera aurretik.','Leire,|odola ateratzera nator.|Non itxarongo dut?',
   'Odol-ateratzeen gelaren ondoan. Han elkartuko gara.','Familia-medikuari deitu nion atzo.','Hau ez da nire lehen bisita.','Ondo, gelaren ondoan eseriko naiz.','Zehaztu itxaroteko lekua.'),
  ask('blood',6,2,'beldur','Azaldu orratzek beldurra ematen dizutela.','Sartu naiteke?|Egia esan,|orratzek beldurra ematen didate.',
   'Bai, sartu lasai. Hasi aurretik hitz egingo dugu.','Ez da ezer, ahaztu hori.','Bihar beste hitzordu bat dut.','Eskerrik asko entzuteagatik.','Aitortu kezka eta eskaini hitz egiteko tartea.'),
  'ahead');
 shift('Eiderrek laguntza behar du haurraren orgatxoarekin.',
  ask('localPassage',18,3,'lagundu','Eskatu Joni orgatxoarekin datorren familiari laguntzeko.','Jon,|Eider haurraren orgatxoarekin dator.|Lagunduko diozu Pediatrian?',
   'Bai, sarreran egingo diot harrera.','Ez, ez dut haurraren izena apuntatu.','Nik ez dut gaur hitzordurik.','Eskerrik asko. Pediatriako sarreran elkartuko zarete.','Adostu non elkartuko zareten.'),
  ask('kids',7,3,'ate','Ateari eusteko eskatu nahi diozu Joni.','Barkatu,|orgatxoarekin ezin naiz ondo sartu.|Eutsiko diozu ateari?',
   'Bai, pasa lasai. Nik eutsiko diot.','Orgatxoa berria da, ezta?','Bihar berriro deituko dizut.','Mila esker, orain bai!','Lagundu atea zabalik edukitzen.'));
 shift('Koldok astelehen goizean etorri nahi du.',
  ask('localDesk',6,4,'hitzordua aldatu','Eskatu hitzordua goizera aldatzeko.','Arratsaldez lan egiten dut.|Erizainarekin dudan hitzordua|goizera alda dezaket?',
   'Begiratuko dugu. Zein egun datorkizu ondo?','Arratsalde berean utziko dugu.','Ezabatu egingo dut, besterik gabe.','Astelehena. Goizeko edozein ordutan etor naiteke.','Galdetu noiz etor daitekeen ezer aldatu aurretik.'),
  ask('localNurse',2,4,'egutegi','Argitu noizko behar duten hitzordua.','Maialen,|Koldok hitzordua aldatu nahi du.|Zer tarte begiratuko dugu|agendan?',
   'Astelehen goizekoa, hitzordu bat aldatzeko.','Astelehen arratsaldekoa, hitzordu berri baterako.','Ostiral goizekoa, hitzordua ezeztatzeko.','Begira dezagun elkarrekin.','Gogoratu pazienteak eskatu duen eguna eta ordua.'));
 shift('Pediatriako komun irisgarriko atea gogor dago.',
  ask('localWait',6,5,'komun irisgarri','Jakinarazi komuneko atearekin arazoa duzula.','Barkatu,|Pediatriako komun irisgarriko atea|gogor dago.',
   'Begiratzera joango naiz. Beste komun bat erakutsiko dizut.','Gaur ez dut giltza aldatu.','Itxarongelako leihoa irekita dago.','Eskerrik asko. Pediatriako langileek ere badakite.','Aipatu arazoa aztertuko duzula eta eman beste aukera bat.'),
  ask('kids',10,5,'ate','Galdetu zein ate ikuskatu behar duen Unaik.','Unai,|zein ate aztertu behar duzu|oraingoan?',
   'Komun irisgarrikoa. Zaila omen da irekitzea.','Txertaketa-gelakoa. Argia ez da pizten.','Sarrera nagusikoa. Zarata egiten du.','Bai, niri ere kosta zait irekitzea.','Zehaztu zein den Koldok aipatutako atea.'));


 // Beste abiapuntu batzuk. Pazienteak zein lankideak etortzen dira.
 shift('Iratik Ikerrekin hitz egin nahi du lehen kontsultaren aurretik.',
  ask('passage',4,1,'kardiologo','Eman Ikerri kardiologoaren mezua.','Iker,|Iratik zurekin hitz egin nahi du|kontsultak hasi aurretik.',
   'Banator. Kardiologian dago oraindik?','Hitzordua atzo aldatu nuen.','Ez dakit zer ordu den.','Bai, han duzu zain.','Baieztatu non dagoen lankidea.'),
  ask('heart',12,1,'txosten mediko','Proposatu txostena elkarrekin irakurtzea.','Egun on, Iker.|Txostena elkarrekin berrikusiko dugu|pazientea iritsi aurretik?',
   'Bai. Zein atal argitu nahi duzu?','Itxarongelan utziko dut kopia.','Pazienteak ez du oraindik deitu.','Azken paragrafoa, mesedez.','Adostu txostenaren zer zati berrikusi.'));
 shift('Harreran iradokizunak egiteko orriak falta dira.',
  ask('passage',3,4,'inprimaki','Eskatu Maialeni inprimaki gehiago ekartzeko.','Maialen,|harreran inprimakiak bukatu dira.|Nereari eskatuko dizkiozu gehiago?',
   'Bai, zein inprimaki falta dira?','Gaur ez dut ezer bete.','Ez dut inprimagailua piztu.','Iradokizunak egitekoak. Eskerrik asko.','Argitu zer inprimaki eskatu behar diren.'),
  ask('forms',8,4,'iradokizun','Galdetu zer inprimaki behar dituzten harreran.','Maialen,|zer inprimaki eraman behar dituzu|harrerara?',
   'Iradokizunak aurkezteko inprimakiak, mesedez.','Baimen informatuaren orriak.','Analisiak eskatzeko orriak.','Hartu sorta hau, bada.','Gogoratu Jonek egindako eskaera.'));
 shift('Norak laguntza eskatu dio Leireri txertaketa-gelan.',
  ask('localPassage',4,2,'txertaketa','Esan Leireri Norak laguntza behar duela.','Leire,|Norak txertaketa-gelan behar zaitu.|Joan zaitezke?',
   'Bai, oraintxe joango naiz.','Hemen daukat nire txartela.','Atzo ez nuen txandarik.','Ondo, joango zarela esango diot.','Erantzun gelara joaterik baduzun.'),
  ask('vaccine',21,2,'txertaketa-egutegi','Galdetu non dauden familientzako egutegiak.','Leire,|non utzi dituzu|familientzako txertaketa-egutegiak?',
   'Mahai gainean, karpeta urdinean.','Atzo hitz egin nuen gurasoekin.','Goizero irekitzen dut gela.','Hementxe daude, mila esker!','Adierazi non dauden orriak.'));
 shift('Familia batek hurrengo edoskitze-tailerraren ordutegia jakin nahi du.',
  ask('localPassage',18,4,'ordutegi','Tailerraren ordutegia galdetu nahi duzu.','Maialen,|familia batek edoskitzeari buruzko tailerraz galdetu dit.|Badakizu noiz den?',
   'Izarori galdetuko diot eta esango dizut.','Bai, harrera irekita dago.','Familiak atzo etorri ziren.','Eskerrik asko. Hemen egongo naiz.','Eskaini ordutegia egiaztatzea.'),
  ask('feeding',19,4,'baieztatu','Zehaztu familiak zer jakin nahi duen.','Maialen,|tailerraren eguna ala ordua|jakin nahi dute?',
   'Biak, mesedez. Noiz izango da hurrengo saioa?','Ez, ez dute izena eman.','Gelaren zenbakia bakarrik.','Ostegunean, goizeko hamarretan, gela honetan.','Zehaztu zer informazio falta den.'));

 // Pazienteek ere elkarri laguntzen diote.
 shift('Koldok hitzordu-orri bat aurkitu du beheko itxarongelan, aulki baten gainean.',
  ask('wait',6,0,'hitzordu-orri','Koldok hitzordu-orri bat aurkitu du eta Anerena ote den jakin nahi du.','Barkatu,|aulki honetan hitzordu-orri bat zegoen.|Zurea al da?',
   'Ez, nirea hemen daukat. Nereari emango diot, Pazientearen Arretan.','Ez, irakurri izena denon aurrean.','Bai, bihar etorriko naiz.','Hobe horrela. Eskerrik asko.','Babestu galdutako orriko datuak.'),
  ask('rights',8,0,'datuen babes','Koldok aurkitutako orria ekarri du Anek. Nereak jakin nahi du non zegoen.','Eskerrik asko|orria ekartzeagatik.|Non aurkitu du Koldok?',
   'Beheko itxarongelan, aulki baten gainean.','Ez dakit zer ordu den.','Nire hitzordua bihar da.','Jaso dut. Gu arduratuko gara.','Esan non zegoen orria, izenik aipatu gabe.'));
 shift('Koldo eta Ane odola ateratzera etorri dira.',
  ask('localWait',6,0,'itxarongela','Koldo eta Ane odola ateratzera doaz. Koldok ez daki gela non dagoen.','Barkatu,|zu ere odola ateratzeko|gelara zoaz?',
   'Bai, goazen elkarrekin. Erizainari galdetuko diogu non itxaron.','Bihar beste hitzordu bat dut.','Ez dakit zenbat balio duen.','Eskerrik asko! Ez dut gela hori ezagutzen.','Eskaini bidea elkarrekin egitea.'),
  ask('queue',2,0,'lagun','Galdetu biak odola ateratzera datozen.','Egun on.|Biak zatozte odola ateratzera|ala laguna ekarri duzu?',
   'Biok dugu hitzordua. Non itxarongo dugu?','Biok gara auzo honetakoak.','Ez naiz lehenago etorri.','Hemen bertan. Banan-banan deituko dizuet.','Argitu biok duzuela hitzordua.'),
  'together');

 // Zerbitzuan bertan sortzen diren topaketak.
 call('triage',15,2,'anbulantzia','Anbulantzian ahaztutako betaurrekoen berri eman.','Leire,|anbulantzian etorri den pazienteak|betaurrekoak utzi ditu barruan.',
  'Jasoko ditut. Egiazta dezagun norenak diren.','Utzi itxarongelako aulki batean.','Ez dut anbulantzia ikusi.','Ados, ekarriko ditut.','Ziurtatu nori itzuli behar zaizkion.');
 call('triage',2,4,'datu pertsonal','Galdetu non zuzendu helbide okerra.','Maialen,|helbidea oker ageri da fitxan.|Non argitu dezakegu hori?',
  'Goazen harrerara. Pazientearekin egiaztatuko dugu.','Esan ozen helbide osoa hemen.','Atzo goiz iritsi zen.','Ados, berarekin etorriko naiz.','Bilatu datuak zuhurtziaz egiaztatzeko tokia.');
 call('heart',12,4,'hitzordu-orri','Eskatu laguntza hitzorduaren data argitzeko.','Maialen,|hitzordu-orrian bi data ageri dira.|Begiratuko dugu zein den berriena?',
  'Bai, agendarekin alderatuko ditugu.','Aukera dezala bat pazienteak.','Ez du ordurik behar.','Ondo, argitu diezaiogun zalantza.','Alderatu datak agendarekin.');
 call('ecg',0,4,'ziurtagiri','Galdetu non eskatu ziurtagiria.','Barkatu,|proba amaitu dut.|Non eska dezaket lanerako ziurtagiria?',
  'Erakutsiko dizut non dagoen harrera.','Hemen duzu biharko proben zerrenda.','Nire lana amaitu dut.','Eskerrik asko, ez nekien nora jo.','Erakutsi nora jo laguntza eskatzeko.');
 call('linen',16,4,'agiri','Jakin nahi duzu nori eman aurkitutako agiria.','Maialen,|korridorean agiri bat aurkitu dut.|Zeini emango diot?',
  'Eman niri, mesedez. Harrerara eramango dut.','Jarri iragarki-taulan.','Irakurri izena ozen, korridorean.','Tori, gutun-azal batean sartu dut.','Babestu aurkitutako agiriaren edukia.');
 call('ward',20,4,'bisitari','Eskatu Maialeni bisitari bat gidatzeko.','Maialen,|bisitari batek sarrera nagusia bilatzen du.|Bidea azalduko diozu?',
  'Bai, erakutsiko diot nondik joan.','Bisita amaitu zait.','Bai, atzo etorri zen.','Eskerrik asko. Igogailuaren ondoan dago.','Eskaini bisitariari laguntzea.');
 call('ward',0,4,'izen-abizen','Esan akats bat dagoela zure abizenean.','Barkatu,|nire bigarren abizena gaizki idatzita dago.|Begiratuko dugu?',
  'Bai, jakina. Goazen datuak lasai egiaztatzera.','Ez du axola noren izena den.','Beste gelakoari galdetuko diogu.','Eskerrik asko. Agiria ekarri dut.','Eskaini akatsa elkarrekin argitzea.');
 call('recovery',2,4,'laguntzaile','Laguntzailea galduta dabil. Eskatu laguntza.','Maialen,|laguntzaileak ez du itxarongela aurkitu.|Lagunduko diozu?',
  'Bai. Non dago orain?','Bai, ebakuntza atzo izan zen.','Ez dut haren abizena idatzi.','Igogailutik atera berri da.','Galdetu nora joan haren bila.');
 call('queue',0,4,'txanda','Zure txanda galdu duzu. Galdetu zer egin.','Zenbakia hartu dut,|baina nire txanda pasatu da.|Zer egin dezaket?',
  'Erakutsiko didazu zenbakia? Galdetuko diot erizainari.','Joan zuzenean beste pertsona baten aurretik.','Nik ere zenbaki bera dut.','Bai, hemen daukat.','Egiaztatu zenbakia eta eskaini laguntza.');
 call('queue',2,4,'itxarongela','Eskatu Maialeni gela aldatu dela jakinarazteko.','Maialen,|gaur beste gela batean aterako dugu odola.|Abisatuko diezu zain daudenei?',
  'Bai. Zein gelatara joan behar dute?','Bai, bihar amaituko dugu.','Eseri hemen, oraintxe hasiko gara.','Ondoko gelara, ate urdina duenera.','Zehaztu gelaren kokapena abisua eman aurretik.');
 call('family',19,1,'arreta koordinatua','Adostu hirurak elkartzeko une bat.','Iker,|emakume batek zurekin eta nirekin|hitz egin nahi du.|Noiz elkartuko gara hirurok?',
  'Kontsulta hau amaitzean tarte bat daukat.','Bion artean hitz egingo dugu, bera gabe.','Gaur goiz etorri naiz.','Ederki, galdetuko diot ondo datorkion.','Proposatu hirurak elkartzeko une bat.');
 call('localNurse',1,2,'etxeko zainketak','Etxeko bisita lankidearekin komentatu nahi duzu.','Leire,|etxera egindako bisitaz hitz egin behar dugu.|Baduzu tarterik?',
  'Bai, goazen gelara. Han lasai hitz egingo dugu.','Korridorean azaldu xehetasun guztiak.','Ez dakit nongoa den etxe hori.','Ongi, kontsultan elkartuko gara.','Aukeratu toki egokia informazioa partekatzeko.');
 call('localNurse',19,3,'gurpil-aulki','Eskatu laguntza gurpil-aulkiarekin igarotzeko.','Jon,|gurpil-aulkiarekin igarotzeko|tokia egingo didazu?',
  'Bai, korridoreko aulkiak baztertuko ditut.','Ezkerreko gela hutsik dago.','Hemen itxarongo dut eserita.','Orain erraz pasa naiteke. Eskerrik asko.','Esan nola utziko duzun pasabidea libre.');
 call('family',1,4,'hitzordu','Eskatu Maialeni atzerapenaren berri emateko.','Maialen,|gaurko azken bi kontsultak atzeratu egin dira.|Abisua emango duzu?',
  'Bai. Zenbat denborako atzerapena dugu?','Bi hitzorduak bertan behera utziko ditut.','Gaur ez da inor etorri.','Hogei minutu inguru. Eskerrik asko.','Galdetu zenbat itxaron beharko duten.');
 call('localNurse',19,5,'txirrin','Esan Unairi txirrinak ez duela jotzen.','Unai,|txirrina sakatu dut,|baina ez da entzuten.',
  'Begiratuko dut. Noiztik gertatzen da hori?','Ez da telefonoaren zenbakia.','Atea zabalik utzi dut.','Gaur goizetik. Atzo ondo zebilen.','Argitu arazoa noiz hasi den.');
 call('pharmacy',23,4,'ordutegi','Galdetu non erakutsi ordutegia.','Maialen,|pazienteek ordutegiaz galdetzen dute.|Non jarriko dugu oharra?',
  'Sarreran eta harreran, ondo ikusteko moduan.','Tiradera barruan gordeko dugu.','Atzo amaitu zen bilera.','Ederki, bi kopia prestatuko ditut.','Proposatu oharra irakurtzeko leku egokia.');
 call('classroom',27,5,'jakinarazi','Azaldu zer gertatzen zaion proiektoreari.','Unai,|proiektorea pizten da,|baina horman ez da irudirik ageri.',
  'Begiratuko dut. Noiz hasten da saioa?','Argiak piztuta daude korridorean.','Irakaslea gelan dago.','Ordu laurden barru.','Galdetu zenbat denbora dagoen konpontzeko.');


 // Biltegitik pazientearengana, eta pazientearengandik taldera.
 call('box',15,1,'talde sanitario','Bilatu anbulantziako taldearen mezua emateko leku bat.','Iker,|anbulantziako taldearen mezua dakart.|Non hitz egingo dugu?',
  'Etorri nirekin, hemen lasaiago egongo gara.','Itxarongelan kontatu denen aurrean.','Bihar ez nago txandan.','Ados, erizaina ere gurekin etorriko da.','Bilatu taldea elkartzeko toki egokia.');
 call('xray',6,5,'aldagela','Esan aldagelako atea ez dela ixten.','Aldagelako atea|ezin dut barrutik itxi.|Begiratuko diozu?',
  'Bai. Beste aldagela bat bilatuko dugu bitartean.','Atea zabalik utz dezakezu.','Zure erradiografia prest dago.','Eskerrik asko, kanpoan itxarongo dut.','Babestu Koldoren intimitatea matxura konpondu bitartean.');
 call('xray',14,3,'lekualdatze','Eskatu Joni pazientearen bila itzultzeko.','Jon,|proba amaitu da.|Itzuliko zara Koldoren bila?',
  'Bai. Zein gelatara lagunduko diot?','Ez dut probaren emaitza irakurri.','Bai, atean idatzita dauka ordutegia.','Traumatologiara lagundu behar diozu.','Baieztatu itzulerako helmuga.');
 call('nurse',7,2,'zaintzaile nagusia','Aitarekin kontsultara sartu nahi duzu, berak hala nahi badu.','Aitaren zaintzailea naiz.|Berak nahi badu,|berarekin sar naiteke?',
  'Galdetuko diogu elkarrekin. Itxaron une bat, mesedez.','Erabakita dago, ez diogu galdetuko.','Nik ez dut ordutegia aldatu.','Oso ondo. Hemen geratuko naiz.','Kontuan hartu pazientearen nahia.');
 call('ecg',0,1,'elektrokardiograma','Bi proba dituzu eta izenak nahastu dituzu.','Barkatu,|bi proba ditut gaur.|Irakurriko dugu elkarrekin zer jartzen duen orrian?',
  'Bai. Hemen «elektrokardiograma» dio. Ikus dezagun bestea ere.','Ez, bihar begiratuko dugu.','Badakit zure bigarren abizena.','Eskerrik asko. Nahastu egin ditut bi izenak.','Irakurri probaren izena eta argitu zalantza.');
 call('recovery',13,2,'laguntzaile','Anek senide bat ikusi nahi du, eta Beñatek Leireri galdetu dio non dagoen.','Leire,|Anek senide bat ikusi nahi du.|Badakizu non dagoen?',
  'Itxarongelan zegoen. Begiratzera joango naiz.','Ez, nik ere badut senide bat.','Ane atzo etorri zen.','Ederki, gero esango didazu.','Bereizi non zegoen eta non dagoen orain.');
 call('linen',16,3,'izara','Eskatu laguntza orga eramateko.','Jon,|izara-orga eramateko|laguntza behar dut.',
  'Lagunduko dizut. Nora eraman behar dugu?','Izara hauek zuriak dira.','Ez dakit ohea nork egin duen.','Solairuko biltegira, mesedez.','Galdetu orgaren helmuga.');
 call('pharmacy',0,5,'txanda','Eman pantailaren eta soinuaren arteko aldearen berri.','Barkatu,|pantailan nire zenbakia ageri da,|baina ez da deia entzun.',
  'Soinua egiaztatuko dut. Abisatuko diot farmazialariari ere.','Ozenago esan zure izena.','Hau ez da nire txanda.','Eskerrik asko. Beste batek ere hori esan du.','Bereizi pantailako irudia eta deiaren soinua.');
 call('physio',25,0,'ibilaldi','Aritzek jakin nahi du nola joan zaion Aneri aste honetako ibilaldia.','Ane,|nola joan zaizu|aste honetako ibilaldia?',
  'Lasai ibili naiz. Bi aldiz gelditu naiz atseden hartzeko.','Hurrengo astean hasiko da ikastaroa.','Bai, igogailua ezkerrean dago.','Eskerrik asko. Kontatuko didazu pixka bat gehiago?','Azaldu nola joan den ibilaldia.');
 call('therapy',7,3,'gurpil-aulki','Irteeraraino joateko laguntza eskatu nahi duzu.','Badator gure ibilgailua.|Lagunduko diguzu irteeraraino|gurpil-aulkiarekin?',
  'Bai, goazen elkarrekin. Zein irteeratan dago?','Ibilgailu urdin bat ikusi nuen atzo.','Bihar eramango dut aulkia.','Sarrera nagusiaren ondoan.','Adostu irteera egokia.');
 call('vaccine',7,1,'txertaketa-egutegi','Galdetu nork argituko dizkizuen egutegiari buruzko zalantzak.','Etxean ahaztu dugu txertaketa-egutegia.|Nori galdetuko diogu|zalantzak argitzeko?',
  'Norarekin hitz egingo dugu. Hemen dago, txertaketa-gelan.','Hau da gaurko bazkarien zerrenda.','Galdu egin da itxarongelako giltza.','Mila esker laguntzeagatik.','Bideratu galdera hango erizainarengana.');
 call('kids',7,5,'jakinarazi','Eman leihoko matxuraren berri.','Unai,|leihoko heldulekua askatu da.|Ikusiko duzu?',
  'Bai, zein leihotan gertatu da?','Ez, gaur ez da euririk ari.','Argia piztu dut korridorean.','Liburuen ondokoan, eskerrik asko.','Argitu konpondu beharreko leihoa zein den.');
 call('midwifeRoom',0,2,'laguntzaile','Eskatu erizainari zure bikotekideari deitzeko.','Nire bikotekidea kanpoan dago.|Deituko diozu,|mesedez?',
  'Bai, noski. Nola du izena?','Ez, beste norbaiti deituko diot.','Ez dut nire txanda aldatu.','Eider du izena. Ate ondoan dago.','Galdetu noren bila joan behar duzun.');
 call('dentalRoom',28,0,'azterketa','Azterketa hasi aurretik, Julenek galderak egiteko aukera eman dio Aneri.','Egun on, Ane.|Azterketa hasi aurretik|ezer galdetu nahi didazu?',
  'Bai. Azalduko didazu lehenengo zer egingo duzun?','Bai, eskailerak igo ditut.','Hemen eseri nintzen atzo.','Bai, noski. Pausoz pauso azalduko dizut.','Eskatu azalpena hasi baino lehen.');
 call('schoolRoom',29,4,'izen-abizen','Izen bereko bi pertsona bereizi nahi dituzu.','Maialen,|tailerreko zerrendan bi lagunek izen bera dute.|Nola bereiziko ditugu?',
  'Abizenak banan-banan egiaztatuko ditugu.','Zerrenda osoa atean zintzilikatuko dugu.','Bigarren izena ezabatuko dut.','Ados, banaka hartuko ditugu.','Bereizi izena eta abizena.');
 call('bay',15,3,'ohatila','Baieztatu ohatilarekin igarotzerik badagoen.','Jon,|ohatila ekartzeko|pasabidea libre dago?',
  'Bai, libre dago. Atean itxarongo dizut.','Gaur ez dut giltzarik ekarri.','Bihar etorriko da anbulantzia.','Ondo, oraintxe goaz.','Baieztatu pasabidearen egoera.');
 call('transfer',15,4,'laguntzaile','Argitu non hartuko duten laguntzailea.','Maialen,|pazientearen laguntzailea bere kabuz dator.|Non egingo diozue harrera?',
  'Larrialdietako sarreran. Han elkartuko gara.','Lagunak atzo deitu zuen.','Iritsi da anbulantzia.','Ados, hara joateko esango diot.','Adierazi elkartzeko leku zehatza.');
}

