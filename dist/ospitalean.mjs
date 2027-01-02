// Ospitaleko egoera simulatuak. Jokalariak ez du tratamendurik erabakitzen.
// Elkarrizketa bakoitza bere kabuz ere uler daiteke eguneko txandan.
const S=(room,a,b,word,context,q,ok,x,y,hint,reply)=>({room,a,b,word,context,q,ok,x,y,hint,reply});
const Q=(title,body,ok,x,y,hint)=>({title,body,answers:[ok,x,y],hint});
const V=(id,name,description,steps,reading,actors={})=>({
 id,name,description,steps,reading,actors,kinds:['tx','sa'],hospital:true,
 start:[0,1,2,3,4,5].filter(n=>[steps[0].a,steps[0].b].includes(actors[n]??n))
});
export const cases=[
 V('oheondoa','Lehen aldiz jaikitzera','Ospitaleko gelan, laguntza eskatu eta nora joan adierazi.',[
  S('ward',2,0,'kamisoi','Pazienteak gaua ohean eman du. Kafea isuri zaio kamisoiaren gainera.',
   'Zer busti zaizu,|kamisoia|ala izara?',
   'Kamisoia bakarrik. Beste bat ekarriko didazu?','Izara bakarrik.','Kafea ez zait isuri.',
   'Esan zer jantzi aldatu behar duzun.','Bai, oraintxe ekarriko dizut bat.'),
  S('ward',0,2,'jaiki','Pazientea gaur oraindik ez da ohetik jaiki. Horretarako laguntza behar du.',
   'Gaur oraindik ez naiz jaiki.|Lagunduko didazu|ohetik altxatzen?',
   'Bai, hemen geratuko naiz zurekin.','Uste nuen dagoeneko paseoan ibili zinela.','Etzateko laguntza eskatu didazu, ezta?',
   'Pazienteak altxatzeko laguntza behar du. Erantzun eskaerari.','Eskerrik asko. Lasaiago nago zu hemen zaudela.'),
  S('ward',2,0,'ohe artikulatu','Ohe artikulatuaren agintea burkoaren azpian geratu da. Txirrina, berriz, eskuan du pazienteak.',
   'Non dago|ohe artikulatuaren|agintea?',
   'Burkoaren azpian. Eskuetan dudana txirrina da.','Agintea eskuan daukat, eta txirrina burkoaren azpian.','Biak mahai gainean daude.',
   'Ez nahasi ohea mugitzeko agintea eta deitzeko txirrina.','Hementxe dago, bai. Eskura utziko dizut.'),
  S('ward',2,0,'besaulki','Pazienteak leiho ondoko besaulkian eseri nahi du, erizainaren laguntzaz.',
   'Noraino nahi duzu|laguntzea|gaur goizean?',
   'Leiho ondoko besaulkiraino, mesedez.','Korridorearen amaieraraino.','Ateraino bakarrik.',
   'Noraino? Eserlekuaren izenari «-raino» erantsi.','Ados. Gero esango didazu zer moduz zauden.'),
 ],Q('Txanda-aldaketa','Goizeko oharra · «Lagunduta jaiki da. Besaulkian utzi dugu». Zer dakigu ziur?',
 'Altxatzeko laguntza izan duela.','Bakarrik ibili dela korridorean.','Goiz osoa ohean eman duela.','«Lagunduta» hitzak argitzen du nola jaiki den.')),
 V('lasaiago','Bakarka, mesedez','Entzuteko zailtasuna eta laguntza behar izatea, intimitatea zainduz.',[
  S('ward',2,0,'entzumen-galera','Pazienteak entzumen-galera du ezkerreko belarrian. Eskuinetik hobeto entzuten du.',
   'Non jarriko naiz|hobeto entzun|diezadazun?',
   'Nire eskuinean, mesedez. Ezkerrean entzumen-galera dut.','Ezkerrean, belarri horretatik entzuten baitut hobeto.','Bi aldeetatik berdin entzuten dut.',
   'Erantzun pazientearen ikuspegitik.','Horrela hobeto? Zuri begira hitz egingo dut.'),
  S('ward',0,2,'intimitate','Pazienteak gai pertsonal bat azaldu nahi dio erizainari, bisitaririk gabe.',
   'Axola al dizu|pixka batean|biok bakarrik geratzea?',
   'Ez horixe. Zure intimitatea zaintzeko, bisitariei irteteko eskatuko diet.','Bisitariekin batera hitz egin nahi duzu, beraz.','Nik irten behar dudala ulertu dizut.',
   '«Axola al dizu?» galderari ezezkoa emanda eskaera onar dezakezu.','Eskerrik asko. Kosta egiten zait honetaz hitz egitea.'),
  S('ward',2,0,'komun','Bakarka zaudete. Pazienteak komunera joateko laguntza behar du, baina ez daki nola eskatu.',
   'Esan lasai.|Zertan lagundu|diezazuket?',
   'Komunera lagunduko didazu, mesedez?','Komuna non dagoen badakit.','Ez dut ezer behar.',
   'Lekua aipatzeaz gain, eskatu norbait zurekin joateko.','Bai, noski. Zurekin joango naiz.'),
  S('ward',0,2,'laguntza-eskaera','Gelara itzulita, pazienteak hurrengoan nola deitu galdetu du. Gelan txirrina dute eskura.',
   'Eta gero|berriz behar bazaitut,|nola deituko dizut?',
   'Jo txirrina. Horrela jasoko dugu zure laguntza-eskaera.','Atearen koloreaz ari zara, ezta?','Zuk niri deitu beharrean, nik zuri deitzea nahi duzu.',
   'Azaldu zertarako den eskura duen txirrina.','Ikusten dut orain. Hemen daukat, eskuinean.'),
 ],Q('Zer eskatu du?','«Bisita bukatutakoan, zurekin bakarka hitz egin nahi nuke». Zer ari da eskatzen?',
 'Elkarrizketa pribatu bat.','Beste bisitari bat sartzea.','Senide guztiei deitzea.','«Bakarka» esatean, gainerakoak aurrean ez egotea eskatu du.')),
 V('bi-orri','Bi orri poltsa berean','Ospitaleko farmazian, bi zerrenda alderatu eta zalantzak argitu.',[
  S('pharmacy',23,0,'tratamendu-orri','Pazienteak bi tratamendu-orri ekarri ditu. Bata alta eman zioten egunekoa da eta bestea aurreko hilabetekoa.',
   'Bi orri ekarri dituzu.|Noiz eman zizuten|bakoitza?',
   'Bata alta eman zidatenean eta bestea aurreko hilabetean.','Biak gaur goizean eman dizkidate.','Ez dut tratamendu-orririk ekarri.',
   'Bereizi bi agiriak, datak aipatuz.','Biak ikusiko ditugu, zer aldatu den argitzeko.'),
  S('pharmacy',0,23,'printzipio aktibo','Bi kutxek izen komertzial desberdinak dituzte. Pazienteak osagaiaz galdetu du.',
   'Kutxako izena aldatu da.|Nola jakin dezaket|printzipio aktiboa zein den?',
   'Begira, hemen dago osagaiaren izena. Alderatu ditzagun bi kutxetako izenak.','Bi kutxen prezioa alderatu nahi duzu, orduan.','Kutxaren tamainaz ari zara, ezta?',
   'Erakutsi non irakurri osagaiaren izena.','A, azpiko letra txiki horietan!'),
  S('pharmacy',23,0,'konprimatu','Pazienteak konprimatuak ekarri ditu. Etxean geratu da xarabea.',
   'Zer ekarri duzu|gaur ospitalera,|xarabea ala konprimatuak?',
   'Konprimatuak. Xarabea etxean utzi dut.','Xarabea soilik.','Biak ekarri ditut.',
   'Edaten den prestakina etxean geratu da.','Ados. Idatzita utziko dut zer ekarri duzun.'),
  S('pharmacy',0,23,'mediku-errezeta','Tratamendu-orriaren eta mediku-errezetaren artean aldea dago. Farmazialariak medikuarekin argituko du.',
   'Orri batean ageri da,|baina mediku-errezetan ez.|Norekin argituko dugu?',
   'Medikuarekin egiaztatuko dut, eta gero azalduko dizut.','Argitu dugu dagoeneko.','Bi agirietan gauza bera ageri dela esan duzu.',
   'Esan norekin egiaztatuko duzun desadostasuna.','Eskerrik asko. Hemen itxarongo dut.'),
 ],Q('Zer dago argitzeke?','Farmazialariaren oharra · «Medikuaren erantzunaren zain». Zer gertatu da?',
 'Oraindik ez dute zalantza argitu.','Bi agiriak berdinak direla baieztatu dute.','Medikuak dagoeneko erantzun du.','Erantzunaren zain egoteak esan nahi du erantzuna falta dela.')),
 V('arnasa-lasai','Neuk erakutsiko dizut','Inhalagailuari buruz galdetu eta azalpena ulertu dela egiaztatu.',[
  S('nurse',2,0,'inhalagailu','Pazienteak etxean erabiltzen duen inhalagailua ekarri du, poltsa txiki batean.',
   'Ekarri al duzu|etxean erabiltzen duzun|inhalagailua?',
   'Bai, poltsa txiki honetan daukat.','Ez, etxean ahaztu dut.','Orain arte ez dut inhalagailurik erabili.',
   'Esan non daukazun gailua.','Primeran. Eredu horrekin zer zalantza duzun ikusiko dugu.'),
  S('nurse',0,2,'arnasbide','Erizainak arnasbideen irudi bat du. Pazienteak sendagaiak zer bide egiten duen jakin nahi du.',
   'Erakutsiko didazu|irudi horretan|non dauden arnasbideak?',
   'Bai. Ikusten duzu aireak biriketara iristeko egiten duen bidea?','Hona hemen hurrengo hitzorduaren data.','Gailuaren prezioa jakin nahi duzu, beraz.',
   'Erabili irudia pazienteari airearen ibilbidea erakusteko.','Bai, orain ulertzen dut zertaz ari zaren.'),
  S('nurse',2,0,'gomendio-orri','Gomendio-orriko azken irudia da pazienteak ulertu ez duen bakarra.',
   'Gomendio-orria irakurrita,|zer geratu zaizu|argitu gabe?',
   'Azken irudia. Aurrekoak ulertu ditut.','Lehenengoa bakarrik.','Ez dut irudi bat bera ere ulertu.',
   'Azaldu zein den zalantza bakarra.','Goazen, bada, azken irudia elkarrekin ikustera.'),
  S('nurse',0,2,'inhalatu','Erizainak teknika erakutsi du. Pazienteak entrenamendurako gailuarekin probatu nahi du.',
   'Erakusten badizut|nola inhalatzen dudan,|esango didazu ondo egiten dudan?',
   'Bai, noski. Egin proba entrenamendurako gailuarekin.','Ez duzu gaur probatu nahi, beraz.','Niri erakusteko eskatu didazu berriz, ezta?',
   'Oraingoan pazienteak egingo du erakustaldia.','Horrela errazago gogoratuko dut etxean.'),
 ],Q('Noren txanda da?','«Neuk erakutsiko dizut nola egiten dudan», esan dio pazienteak erizainari. Nork egingo du saioa?',
 'Pazienteak.','Erizainak bakarrik.','Laguntzaileak.','«Neuk» hiztunari dagokio. Pazientea ari da hizketan.')),
 V('gau-bat','Gaua non emango dut?','Kirurgia anbulatorioa, aurretiko balorazioa eta alta bereizi.',[
  S('surgery',0,13,'kirurgia anbulatorio','Zirujauak kirurgia anbulatorioa proposatu du. Pazienteak jakin nahi du gaua non ematea aurreikusi duten.',
   'Kirurgia anbulatorioa dela|esan didazu.|Hemen emango dut gaua?',
   'Dena ondo badoa eta alta ematen badizugu, egun berean joango zara etxera.','Ez dizut oraindik esan zer kirurgia mota den.','Ebakuntzaren ordua galdetu didazu, ezta?',
   'Bereizi aurreikuspena eta alta emateko erabakia.','Orduan, etxera noiz joan naitekeen esango didazue.'),
  S('surgery',13,0,'baimen-orri','Zirujauak prozedura azaldu du. Pazienteak beste aukerez galdetu nahi du baimen-orria sinatu aurretik.',
   'Baimen-orria irakurrita,|zer gehiago|jakin nahi zenuke?',
   'Ebakuntza egin ordez beste zerbait egin daitekeen jakin nahi nuke.','Ez dut beste galderarik.','Badakit dagoeneko zein diren beste aukera guztiak.',
   'Galdetu ea beste aukerarik dagoen.','Bai, hitz egin dezagun horretaz ere.'),
  S('surgery',0,13,'ebakuntza aurreko balorazio','Bi hitzordu daude. Lehenik balorazioa egingo diote, eta beste egun batean ebakuntza.',
   'Ebakuntza aurreko balorazioa|eta ebakuntza bera|egun berean izango dira?',
   'Ez. Lehenengo hitzorduan balorazioa egingo dizugu. Ebakuntza beste egun batean izango da.','Bai, biak hitzordu berean dituzu.','Lehenengo hitzordua ebakuntzaren ondorengo kontrola da.',
   'Bi egun desberdin ageri dira agendan.','Ondo da. Etxeko egutegian idatziko ditut biak.'),
  S('recovery',2,0,'suspertze-gela','Ebakuntzaren eguna iritsi da. Ebakuntza bukatuta, pazientea suspertze-gelan esnatu da.',
   'Esna zaude dagoeneko.|Ba al dakizu|non zauden?',
   'Suspertze-gelan, ezta? Oraindik ez didazue alta eman.','Etxean nago dagoeneko.','Ebakuntza egin aurreko kontsultan nago.',
   'Ebakuntza egin diote jada, baina ospitalean dago oraindik.','Hala da. Hemen egongo gara zurekin.'),
 ],Q('Senidearentzako mezua','«Ebakuntza bukatu da. Suspertze-gelan nago». Zer baieztatzen du mezuak?',
 'Pazientea ospitalean dagoela oraindik.','Alta eman diotela.','Ebakuntza atzeratu egin dela.','Ebakuntza amaitzea eta alta jasotzea une desberdinak dira.'),{1:13}),
 V('zauria','Atzo ez zegoen horrelakorik','Zaurian ikusitako aldaketa azaldu, diagnostikorik aurreratu gabe.',[
  S('ward',0,2,'ebakuntzako zauri','Pazienteak tirante sentitzen du larruazala ebakuntzako zauriaren inguruan, jarreraz aldatzean.',
   'Albo batera biratzen naizenean,|tiratu egiten dit|ebakuntzako zauriak.',
   'Biratzean bakarrik ala geldirik zaudenean ere bai?','Geldirik zaudenean bakarrik gertatzen zaizula esan didazu.','Beste belaunaz ari zara, ezta?',
   'Galdetu beste egoera batean ere gauza bera gertatzen zaion.','Biratzean bakarrik.'),
  S('ward',2,0,'gorritasun','Pazienteak gorritasuna ikusi du gaur goizean lehen aldiz.',
   'Noiz nabaritu duzu|gorritasun hori|lehenengo aldiz?',
   'Gaur goizean. Atzo ez nuen ikusi.','Atzo arratsaldean.','Duela astebete ikusi nuen lehen aldiz.',
   'Esan noiz ikusi duzun, noiz hasi den asmatu gabe.','Eskerrik asko. Begiratuko dizut, ados?'),
  S('ward',2,20,'sendaketa-orga','Erizainak materiala behar du. Laguntzaileak sendaketa-orga gelako ate ondoan utzi du.',
   'Esango didazu|non utzi duzun|sendaketa-orga?',
   'Gelako ate ondoan. Bertara hurbilduko dizut.','Arropa garbia armairuan dago.','Gaur ez dut orga ekarri.',
   'Zehaztu non dagoen materiala daraman orga.','Eskerrik asko. Pazienteari azalduko diot zer egingo dugun.'),
  S('ward',0,2,'eremu esteril','Pazienteak betaurrekoak non utzi galdetu du. Mahai osagarria libre dago eta material esterila beste gainazal batean dago.',
   'Non utziko ditut|betaurrekoak,|trabarik ez egiteko?',
   'Mahai osagarrian utziko dizkizut, eremu esteriletik kanpo.','Betaurrekoak etxean ahaztu dituzula uste nuen.','Ez duzu betaurrekorik ekarri, ezta?',
   'Adierazi zein mahai dagoen libre.','Eskerrik asko. Handik hartuko ditut gero.'),
 ],Q('Erizaintzako oharra','«Gaur goizean ikusi du gorritasuna lehen aldiz». Zein datu jaso da?',
 'Pazienteak aldaketa noiz ikusi duen.','Zerk eragin duen gorritasuna.','Gorritasuna zer ordutan hasi den zehazki.','Behaketa baten unea jaso da. Kausa ez da aipatu.')),
 V('irudi-proba','Txartela ekarri dut','Erradiologiako hitzorduan, proba egiaztatu eta gailu baten berri eman.',[
  S('xray',14,0,'erresonantzia magnetiko','Pazienteak gaurko hitzordu-orria dauka. Bertan «Erresonantzia magnetikoa» ageri da.',
   'Zer proba ageri da|gaurko|hitzordu-orrian?',
   'Erresonantzia magnetikoa. Hona hemen orria.','Toraxeko erradiografia.','Elektrokardiograma.',
   'Irakurri probaren izena gaurko agirian.','Ados. Gelara sartu aurretik, galdera batzuk egingo dizkizut.'),
  S('xray',0,14,'taupada-markagailu','Pazienteak taupada-markagailua dauka eta haren txartela ekarri du. Oraindik harrera-gunean daude.',
   'Taupada-markagailua daukat.|Erakutsiko dizut|gailuaren txartela?',
   'Bai, mesedez. Hemen itxarongo dugu taldeak datuak egiaztatu arte.','Gaurko hitzordu-orria bakarrik ekarri duzu, beraz.','Ez duzula gailurik esan didazu, ezta?',
   'Onartu txartela eta utzi egiaztapena taldearen esku.','Hemen daukazu. Orain dela urtebete jarri zidaten.'),
  S('xray',14,0,'eskaner','Itxaron bitartean aurreko probaz hitz egin dute. Iaz eskanerra egin zioten pazienteari, ez erresonantzia.',
   'Gaurko proba bera|egin al zizuten|iaz ere?',
   'Ez, iaz eskanerra egin zidaten.','Bai, iaz ere erresonantzia egin zidaten.','Iaz ez zidaten irudi-probarik egin.',
   'Bereizi aurreko proba eta gaurko hitzordua.','Hortaz, iaz beste proba bat egin zizuten.'),
  S('xray',0,14,'kontraste','Oraindik ez dute probaren xehetasunik baieztatu. Pazienteak kontrasteaz galdetu du.',
   'Aurrekoan kontrastea erabili zuten.|Gaur ere|beharko al dut?',
   'Oraindik ez dugu baieztatu. Erradiologoari galdetuko diot.','Aurrekoan ez zuten kontrasterik erabili, beraz.','Hitzorduaren data jakin nahi duzu, ezta?',
   'Ez eman egiaztatu gabeko erantzunik.','Eskerrik asko. Hemen itxarongo dut.'),
 ],Q('Egiaztatzeko dago','«Gailuaren txartela jaso dute. Taldearen erantzunaren zain gaude». Zer dakigu?',
 'Txartela badutela eta erabakia falta dela.','Proba dagoeneko egin dutela.','Proba bertan behera utzi dutela.','Dokumentua jasotzea eta erabakia hartzea bereizi.')),
 V('taupadak','Taupadak paper gainean','Kardiologian, aparatua eta erregistroa bereizi.',[
  S('heart',12,0,'bihotz-erritmo','Pazienteak noizean behin taupaden arteko tarteak desberdinak direla nabaritzen du.',
   'Zer nabaritzen duzu|bihotz-erritmoa|aldatzen zaizunean?',
   'Batzuetan, taupaden artean tarte luzeagoa sumatzen dut.','Taupada guztiak berdin-berdinak iruditzen zaizkit beti.','Ez dut inoiz aldaketarik sumatu.',
   'Deskribatu sentitzen duzuna, arrazoia asmatu gabe.','Ulertzen dizut. Erregistroa ere ikusiko dugu.'),
  S('ecg',0,2,'elektrokardiografo','Erizaina aparatua prestatzen ari da. Pazienteak probaren izena eta tresnarena nahasi ditu.',
   'Elektrokardiograma|esaten al zaio|aparatu horri?',
   'Aparatua elektrokardiografoa da. Elektrokardiograma aparatuak egiten duen erregistroa da.','Elektrokardiografoa paperaren izena da.','Ez, bi hitzek gela hau izendatzen dute.',
   'Bereizi tresna eta harekin lortutako erregistroa.','Orain bai. Ia berdin esaten dira!'),
  S('ecg',2,0,'bihotz-maiztasun','Erizainak azaldu du bihotz-maiztasuna adierazteko minutu bateko taupadak zenbatzen direla.',
   'Zer adierazten du|hemen ageri den|bihotz-maiztasunak?',
   'Bihotzak minutuan zenbat taupada egiten dituen.','Zenbat minutu iraun duen probak.','Minutu batean egiten ditudan arnasaldiak.',
   'Bihotzaz ari gara, ez arnasketaz.','Hori da. Kardiologoak azalduko dizu erregistroa.'),
  S('heart',0,12,'bihotz-errehabilitazio','Pazienteak bihotz-errehabilitazioko taldearekin dauka hurrengo hitzordua, asteazkenean.',
   'Asteazkenean ere|zuregana etorri behar dut|emaitzen bila?',
   'Ez, asteazkenean bihotz-errehabilitazioko taldearekin elkartuko zara.','Bai, nirekin errepikatuko duzu gaurko proba.','Ez duzu hitzordurik asteazkenean.',
   'Hitzorduaren helburua argitu.','Idatziko dut, bada, norekin geratu naizen.'),
 ],Q('Tresna eta erregistroa','«Erregistroa kardiologoari bidali diogu». Zer bidali dute?',
 'Elektrokardiograma.','Elektrokardiografoa.','Errehabilitazioko hitzordu-orria.','Aparatuak sortutako erregistroa bidali dute.'),{1:12}),
 V('mugitu','Nola moldatzen zara etxean?','Fisioterapeutari kontatu nola ibiltzen zinen ebakuntzaren aurretik.',[
  S('ward',25,0,'aldakako protesi','Pazienteari protesia jarri diote ezkerreko aldakan. Fisioterapeuta lehen aldiz etorri zaio gelara.',
   'Hasi aurretik,|esango didazu|zein aldetan egin dizuten ebakuntza?',
   'Ezkerrean. Aldakako protesia jarri didate.','Eskuineko aldakan.','Bi belaunetan egin didate ebakuntza.',
   'Aipatu aldea eta gorputz-atala.','Eskerrik asko. Orain arte nola moldatu zaren jakin nahi nuke.'),
  S('ward',25,0,'mugikortasun','Azken hilabeteetan mugikortasuna galdu du pazienteak. Lehen egunero irteten zen etxetik. Orain, gutxiagotan.',
   'Azken hilabeteotan|aldatu al da|zure mugikortasuna?',
   'Bai, gero eta gutxiagotan irten naiz etxetik.','Ez, beti bezainbeste ibili naiz.','Bai, orain inoiz baino gehiago ibiltzen naiz.',
   'Konparatu lehengo irteerak eta oraingoak.','Eta kalera irtendakoan, nola ibiltzen zinen?'),
  S('ward',25,0,'bastoi','Ebakuntza egin aurretik, kalean erabiltzen zuen bastoia pazienteak, etxean ez.',
   'Etxe barruan ere|bastoiarekin ibiltzen zinen|lehen?',
   'Ez, kalera irteteko bakarrik erabiltzen nuen.','Bai, etxe barruan bakarrik.','Bai, leku guztietan.',
   'Bereizi etxea eta kalea.','Orain badakit zertarako erabiltzen zenuen.'),
  S('ward',0,25,'ohe-ertz','Fisioterapeutak lagunduta, pazientea ohe-ertzean eseri da. Une horretan zorabioa nabaritu du.',
   'Ohe-ertzean eseri naizenetik|zorabiatuta nago.|Geldituko gara pixka batean?',
   'Bai, gelditu egingo gara. Hemen nago zurekin. Erizainari ere esango diot.','Lehenago izan zenuela esan duzu, ezta?','Buruko mina aipatu duzu, ezta?',
   'Aintzat hartu une honetan gertatzen ari zaiona eta laguntza eskatzeko arrazoia.','Eskerrik asko. Eseri aurretik ondo nengoen.'),
 ],Q('Fisioterapeutaren oharra','«Ebakuntza egin baino lehen, etxean bastoirik gabe ibiltzen zen. Kalean, berriz, bastoiarekin». Zeren berri eman du fisioterapeutak?',
 'Ebakuntza aurreko ohituren berri.','Gaur etxean egin duen ibilaldiaren berri.','Biharko saioan egingo duenaren berri.','«Ibiltzen zen» esapideak iraganeko ohitura adierazten du.')),
 V('bigarren-irudia','Bigarren irudiaren gezia','Errehabilitazioan, ariketa bati buruzko zalantza zehaztu.',[
  S('physio',25,0,'ferula','Pazienteak eskumuturreko ferula ekarri du. Zalantza bat argitu nahi du saioa hasi aurretik.',
   'Zeri buruzko zalantza duzu,|ferulari buruzkoa|ala hitzorduari buruzkoa?',
   'Ferulari buruzkoa. Eskumuturrean nola jartzen dudan erakutsi nahi dizut.','Hitzorduaren ordua aldatu nahi nuke.','Ez dut galderarik.',
   'Zehaztu zer ekarri duzun eta zertarako.','Ongi. Ikus dezagun elkarrekin.'),
  S('physio',0,25,'errehabilitazio-saio','Gaurko errehabilitazio-saioan lehengo ariketak berrikusiko dituzte. Ez dute berririk gehituko.',
   'Gaurko errehabilitazio-saioan|ariketa berririk|ikasiko dugu?',
   'Ez, gaur aurrekoak berrikusiko ditugu, zalantzak argitzeko.','Bai, gaurko guztiak berriak dira.','Gaur ez dugu saiorik izango.',
   'Azaldu aurreko saioan egindakoa errepasatuko duzuela.','Oso ondo. Bada ulertu ez dudan irudi bat.'),
  S('physio',25,0,'ariketa-taula','Ariketa-taulako bigarren irudiak sortu dio zalantza pazienteari. Lehenengoa argi du.',
   'Erakutsiko didazu|ariketa-taulako zein irudi|ez duzun ulertu?',
   'Bigarren hau. Gezi bat dauka gainean.','Lehenengoa. Bigarrena argi daukat.','Ez dago irudirik taulan.',
   'Bereizi lehenengo eta bigarren irudiak.','Ikusten dut. Geziaren forma da zalantza sortu dizuna?'),
  S('physio',0,25,'mugimendu zirkular','Taulako bigarren irudian geziak zirkulu bat osatzen du.',
   'Zer adierazten du|bigarren irudiko|gezi biribilak?',
   'Mugimendu zirkularra adierazten du. Nahi baduzu, erakutsiko dizut.','Saioa amaitu dela.','Hurrengo hitzorduaren data.',
   'Lotu geziaren forma eta mugimendu mota.','Bai, mesedez. Ikusita hobeto ulertuko dut.'),
 ],Q('Hurrengo saiorako','Pazienteak idatzi du «Fisioterapeutak bigarren ariketa erakutsi dit berriro». Nork erakutsi dio?',
 'Fisioterapeutak pazienteari.','Pazienteak fisioterapeutari.','Pazienteak beste paziente bati.','Pazientea ari da idazten. «Dit» formak berari erakutsi diotela adierazten du.')),
 V('ontzia','Zein ontzi da nirea?','Lagina identifikatzeko datuak egiaztatu, nahastea argitu eta bidea azaldu.',[
  S('ward',2,0,'gernu-lagin','Erizainak azaldu du gaur gernu-lagina eskatu dutela. Odol-analisia atzo egin zioten pazienteari.',
   'Esango didazu|zer lagin eskatu dizugun gaur|eta zer egin genizun atzo?',
   'Bai, gaur gernu-lagina eskatu didazue. Atzo odola atera zenidaten.','Gaur ere odola ateratzeko da.','Atzo eta gaur gernu-lagina eskatu didazue.',
   'Lotu lagin bakoitza dagokion egunarekin.','Horixe da. Orain ontzia erakutsiko dizut.'),
  S('ward',0,2,'ontzi esteril','Erizainak ontzi esteril bat ekarri dio pazienteari. Haren ondoan edateko uraren edalontzia dago.',
   'Zein da|lagina biltzeko|ekarri didazun ontzia?',
   'Hauxe, ontzi esteril hau. Bestea ura edateko da.','Uraren edalontziaz galdetu didazu, ezta?','Ez dut gaur ontzirik ekarri.',
   'Bereizi laginarentzako ontzia eta edalontzia.','Horrela bai, orain badakit zein den.'),
  S('ward',2,0,'etiketatu','Lagina etiketatu aurretik nortasuna egiaztatzen ari dira. Pazienteak bigarren abizenean akats bat ikusi du.',
   'Lagina etiketatu aurretik,|begiratuko ditugu|datuak elkarrekin?',
   'Bai. Kontuz, bigarren abizena ez dago ondo idatzita.','Bai, abizen biak zuzen daude.','Ontziaren tamaina aldatu nahi dut.',
   'Zehaztu non dagoen akatsa. Ez eman benetako daturik.','Eskerrik asko esateagatik. Lehenik datuak argituko ditugu.'),
  S('ward',0,2,'laborategi kliniko','Akatsa zuzendu eta datuak berriz egiaztatu dituzte. Lagina identifikatuta dago.',
   'Datuak egiaztatu ondoren,|nora bidaliko duzue|lagina?',
   'Laborategi klinikora, han azter dezaten.','Ez dugu oraindik zurekin daturik egiaztatu.','Erradiologiako irudiaz ari zara, ezta?',
   'Adierazi nora bidaliko den eta zertarako.','Eskerrik asko. Horixe jakin nahi nuen.'),
 ],Q('Zer gertatu da lehenik?','«Akatsa zuzendu ondoren, datuak berriz egiaztatu ditugu». Zein da hurrenkera?',
 'Lehenik akatsa zuzendu dute, eta gero datuak egiaztatu.','Lehenik emaitzak eman dituzte.','Ez dute daturik berriro egiaztatu.','«Ondoren» hitzak bi ekintzen arteko hurrenkera markatzen du.')),
 V('hatzekoa','Hatzean eta sudurrean','Bi neurketa bereizi eta kanulak sortutako eragozpena azaldu.',[
  S('ward',0,2,'oxigeno','Pazientea oxigenoa hartzen ari da. Bi gauza ikusten ditu, hatzeko sentsorea eta sudurreko hodia.',
   'Zein da|oxigenoa ematen didana,|sudurrekoa ala hatzekoa?',
   'Sudurrekoa. Hatzekoa neurketa egiteko da.','Hatzari min ematen dizula esan didazu, ezta?','Ez duzu hodirik sudurrean.',
   'Bereizi gasa ematen duen hodia eta neurtzeko sentsorea.','A, bi gauza desberdin dira, beraz.'),
  S('ward',2,0,'sudurreko kanula','Pazienteak ondoeza du belarriaren atzean, sudurreko kanularen hodia pasatzen den tokian.',
   'Non egiten dizu min|sudurreko kanularen|hodiak?',
   'Belarriaren atzean, hementxe.','Sudur puntan bakarrik.','Ez dit inon minik egiten.',
   'Esan non nabaritzen duzun mina eta erakutsi lekua.','Begiratuko dizut, ados? Eskerrik asko esateagatik.'),
  S('ward',0,2,'oxigeno-saturazio','Pazienteak hatzeko sentsoreaz galdetu du. Erizaina oxigeno-saturazioa neurtzen ari da.',
   'Zertarako jarri didazu|sentsore hori|hatzean?',
   'Oxigeno-saturazioa neurtzeko.','Gorputzeko pisua neurtzeko.','Gorputzeko tenperatura bakarrik neurtzeko.',
   'Erantzun «zertarako?» galderari «-tzeko» erabiliz.','Ados. Eta beste neurketa bat ere egingo didazu?'),
  S('ward',2,0,'arnas-maiztasun','Erizainak azaldu du arnas-maiztasuna neurtzeko arnasaldiak zenbatzen dituela.',
   'Zer zenbatzen dut,|orduan,|arnas-maiztasuna neurtzeko?',
   'Minutu batean egiten ditudan arnasaldiak.','Bihotzaren taupadak.','Ospitalean eman ditudan egunak.',
   'Bereizi arnasa hartzea eta bihotzaren taupadak.','Horixe da. Bi neurketak bereizita jasoko ditut.'),
 ],Q('Bi datu, bi esanahi','«Oxigeno-saturazioa (%) · Arnas-maiztasuna (arnasaldiak minutuko)». Zein adierazten da ehunekotan?',
 'Oxigeno-saturazioa.','Arnas-maiztasuna.','Biak.','Arnas-maiztasuna minutuko arnasaldietan adierazten da.'))
];
export function hospitalVisit(v,exchange){
 for(const row of v.steps){
  const {room,a,b,word,context,q,ok,x,y,hint,reply}=row;
  const e=exchange(room,a,b,context,q,ok,x,y,hint,reply,word,{reminder:context});
  // Erantzulearen pistak ez du galdera egiten duenaren asmoa azaltzen.
  const [first]=q.split('|');
  e.sides[a].hint='Hasi honela: «'+first+(/[.?!]$/.test(first)?'':'…')+'»'+(q.endsWith('?')?' Ondoren, osatu galdera.':' Ondoren, azaldu zer nabaritu duzun.');
  v.story.push(e)
 }
 const extra={'irudi-proba':'osatek',ontzia:'micro',taupadak:'ecg',hatzekoa:'oximetry'};
 if(extra[v.id])v.refs.add(extra[v.id]);
 const card=v.story.at(-1);
 card.document=v.reading.title;card.paper=[v.reading]
}

import {hospitalTopics} from './ospitale-hitzak.mjs';
export const units=Object.entries(hospitalTopics).map(([name,words])=>({
 name,words,list:cases.filter(v=>words.includes(v.steps[0].word))
}));
const symbols=['Heart','ClipboardCheck','Stethoscope','Eye','Footprints','Search'];
export function hospitalHtml({act,ico},site,done){
 const complete=cases.filter(v=>done['v:'+v.id]).length;
 const pick=(key,name)=>act('hospital:'+key,name,'tab','aria-pressed="'+(site===key)+'"');
 return '<div class="hpBoard"><div class="advBanner">'+ico('Hospital',30)+'<div><b>Osatuta · '+complete+' / '+cases.length+'</b>'+
 '<span>Bisita bakoitzean, lau elkarrizketa eta ulermen-galdera bat. Solaskidearen rola ere har dezakezu.</span></div></div>'+
 '<div class="tabs" role="group" aria-label="Ospitalea">'+pick('tx','Txagorritxu')+pick('sa','Santiago')+'</div>'+
 '<div class="advGrid">'+units.map(({name,list,words},i)=>{
  const choices=list.map(v=>act('case:'+v.id,'<span><strong>'+v.name+'</strong><small>'+v.description+'</small></span>'+
   ico(done['v:'+v.id]?'CircleCheck':'Play',19),'hpCase',done['v:'+v.id]?'aria-label="'+v.name+' · Osatuta"':'')).join('');
  return '<article class="srArc tone'+i%4+'"><div class="srHead"><span class="advSymbol">'+ico(symbols[i],23)+'</span><h3>'+name+'</h3></div>'+choices+
   act('hospitalWords:'+i,ico('BookOpen',18)+'Hiztegia · '+words.length+' hitz','soft srGo','aria-label="'+name+' · Hiztegia"')+'</article>'
 }).join('')+'</div><p class="note">Egoerak eta espazioak simulatuak dira. Ez sartu benetako daturik.</p></div>'
}
