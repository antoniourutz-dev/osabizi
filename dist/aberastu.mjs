import {hospitalTerms,hospitalTopics} from './ospitale-hitzak.mjs';
// Oposik · osasun_entries. Kodeak jatorrizko sarrerari dagozkio.
// Adierak, adibideak eta gaztelaniazko ordainak jokoaren testuingurura egokituta.
export const terms={
 "sukar": {"key": "OS-C001", "d": "Gorputzeko tenperatura ohikoa baino altuagoa izatea.", "es": "fiebre", "sample": "Bart sukarra izan dut."},
 "eztul": {"key": "OS-C003", "d": "Airea biriketatik bat-batean eta zarata eginez botatzea.", "es": "tos", "sample": "Noiztik duzu eztula?"},
 "azkura": {"key": "OS-C007", "d": "Hazka egiteko gogoa eragiten duen sentsazioa.", "es": "picor", "sample": "Besoetan azkura daukat."},
 "beherako": {"key": "OS-C004", "d": "Gorozki bigunak edo likidoak ohi baino maizago egitea.", "es": "diarrea", "sample": "Atzotik beherakoa dut."},
 "goragale": {"key": "OS-C005", "d": "Oka egiteko gogoa.", "es": "náuseas", "sample": "Autobusean goragalea sentitu dut."},
 "buruko min": {"key": "OS-C219", "d": "Buruaren zati batean edo buru osoan sentitzen den mina.", "es": "dolor de cabeza", "sample": "Goizean buruko minarekin esnatu naiz."},
 "hotzikara": {"key": "OS-G14-AB464EACC33296C030", "d": "Bat-batean hotza sentitzean gorputzean sortzen den dardara.", "es": "escalofrío", "sample": "Gauean hotzikarak izan ditut."},
 "logura": {"key": "OS-C188", "d": "Lo egiteko gogoa.", "es": "somnolencia, sueño", "sample": "Bazkaldu ondoren logura sartzen zait."},
 "kopeta": {"key": "OS-G14-B60DCEEEEEDC66BA90", "d": "Bekainen gainetik ileraino doan aurpegi zatia.", "es": "frente", "sample": "Kopetan hartu nuen kolpea."},
 "masail": {"key": "OS-G14-D9B5DEE5AC32A05E00", "d": "Aurpegiaren alde bakoitzean, begiaren azpian eta sudurraren ondoan dagoen atal mamitsua.", "es": "mejilla", "sample": "Eskuineko masaila puztu zait."},
 "sudur": {"key": "OS-EMG26-88B5F62F5708B6BB", "d": "Aurpegiaren erdian dagoen usaimen-organoa.", "es": "nariz", "sample": "Sudurra itxita daukat."},
 "ezpain": {"key": "OS-EMG26-84AA205880280490", "d": "Ahoaren sarrera inguratzen duten bi ertz mamitsuetako bakoitza.", "es": "labio", "sample": "Ezpainak lehortu zaizkit."},
 "hortz": {"key": "OS-EMG26-633A99E4F4B8C201", "d": "Ahoan janaria mozteko edo xehatzeko erabiltzen dugun atal gogorretako bakoitza.", "es": "diente", "sample": "Haurrari lehen hortza atera zaio."},
 "hortzoi": {"key": "OS-S26DEC01-0002", "d": "Hortzen oinarria inguratzen duen ehuna.", "es": "encía", "sample": "Hortzoiak gorrituta dauzkat."},
 "azazkal": {"key": "OS-G14-31F49E1120E5F23058", "d": "Hatzen muturretako goialdea estaltzen duen xafla gogorra.", "es": "uña", "sample": "Azazkala hautsi zait."},
 "esku-ahur": {"key": "OS-G14-6CD79C85D58805D228", "d": "Eskua ixtean hatzen azpian geratzen den barrualdea.", "es": "palma de la mano", "sample": "Jarri esku-ahurra gora begira."},
 "ahots": {"key": "OS-W5-005-L023", "d": "Hitz egitean edo kantatzean eztarrian sortzen dugun soinua.", "es": "voz", "sample": "Atzo ahotsa galdu nuen."},
 "gerri": {"key": "OS-EMG26-8D94394D21B70203", "d": "Enborraren behealdea, saihetsen eta aldaken artekoa.", "es": "cintura, zona lumbar", "sample": "Gerrian min hartu dut kutxa jasotzean."},
 "eztarri": {"key": "OS-G14-F0F2B7B01E5CECC509", "d": "Ahoaren atzean, lepoaren barruan, airea eta janaria igarotzen diren eremua.", "es": "garganta", "sample": "Listua irenstean eztarriak min egiten dit."},
 "sabel": {"key": "OS-EMG26-444B6BD427DB9F4B", "d": "Enborraren atala, bularraldearen eta pelbisaren artean dagoena.", "es": "abdomen", "sample": "Non duzu mina, sabelaren goialdean ala behealdean?"},
 "birika": {"key": "OS-C080", "d": "Arnasa hartzean oxigenoa odolera igarotzea ahalbidetzen duten bularraldeko bi organoetako bakoitza.", "es": "pulmón", "sample": "Irudian bi birikak ikusten dira."},
 "giltzadura": {"key": "OS-C084", "d": "Bi hezur edo gehiago elkartzen diren gunea.", "es": "articulación", "sample": "Belauneko giltzadura aztertu didate."},
 "giltzurrun": {"key": "OS-C086", "d": "Odola iragazi eta gernua sortzen duten bi organoetako bakoitza.", "es": "riñón", "sample": "Giltzurrunetako ekografia egingo didate."},
 "heste": {"key": "OS-EMG26-E7EEE6E6C705147F", "d": "Digestio-hodiaren zatia, urdailaren irteeratik uzkiraino doana.", "es": "intestino", "sample": "Marrazki honetan heste meharra eta heste lodia ageri dira."},
 "artatu": {"key": "OS-V027", "d": "Paziente bati behar duen osasun-arreta eskaini.", "es": "atender a un paciente", "sample": "Erizainak berehala artatu nau."},
 "eman": {"key": "OS-V037", "d": "Zerbait beste norbaiten esku jarri. Sendagaiez ari garela, pazienteari dagokion dosia administratu.", "es": "dar, administrar", "sample": "Erizainak edalontzi bat ur eman dit."},
 "hartu": {"key": "OS-V038", "d": "Zerbait eskuratu. Botika bat, adibidez, ahotik gorputzean sartu.", "es": "tomar, coger", "sample": "Zer ordutan hartu duzu azken dosia?"},
 "sartu": {"key": "OS-S26DEC03-0037", "d": "Kanpotik barrura igaro.", "es": "entrar", "sample": "Kontsultan sar naiteke? Bai, sartu lasai."},
 "hurbildu": {"key": "OS-S26DEC03-0035", "d": "Norbaitengandik edo leku batetik gertuago jarri.", "es": "acercarse", "sample": "Hurbildu leihatilara, mesedez."},
 "jaso": {"key": "OS-C068", "d": "Bidali edo eman diguten zerbait eskuratu. Datu bat agiri batean idatzi ere bai.", "es": "recibir, recoger, registrar", "sample": "Gaur jaso dut hitzordua baieztatzeko mezua."},
 "sendatu": {"key": "OS-V107", "d": "Gaixotasun bat gainditu edo zauri bat osatu.", "es": "curarse, curar", "sample": "Eskuko zauria sendatu zait."},
 "irentsi": {"key": "OS-V071", "d": "Ahoan dagoena eztarritik behera pasatu.", "es": "tragar", "sample": "Ezin dut pilula hau irentsi."},
 "termometro": {"key": "OS-G14-CB35BC0301DCBD83AB", "d": "Tenperatura neurtzeko tresna.", "es": "termómetro", "sample": "Non gorde duzu termometroa?"},
 "estetoskopio": {"key": "OS-IRU013-001", "d": "Bihotzaren eta biriken hotsak entzuteko tresna.", "es": "estetoscopio", "sample": "Medikuak estetoskopioa jarri dit bizkarrean."},
 "esparatrapu": {"key": "OS-AUTO3K-389E33659B03FEA0", "d": "Besteak beste, gaza bat larruazalean finkatzeko zinta itsasgarria.", "es": "esparadrapo", "sample": "Esparatrapu zati bat ekarriko didazu?"},
 "apositu": {"key": "OS-C051", "d": "Zauria estaltzeko eta babesteko haren gainean jartzen den materiala.", "es": "apósito", "sample": "Erizainak apositua aldatu dit."},
 "zunda": {"key": "OS-W5-261207-001", "d": "Gorputzeko hodi edo barrunbe batean sartzen den tutu mehea, besteak beste likidoak sartu edo ateratzeko.", "es": "sonda", "sample": "Zertarako da zunda hau?"},
 "maskara": {"key": "OS-G14-7181E92F23BD320365", "d": "Aurpegi osoa edo zati bat estaltzen duen tresna, adibidez oxigenoa hartzeko erabiltzen dena.", "es": "mascarilla, máscara", "sample": "Oxigeno-maskara ondo jarrita daukat?"},
 "protesi": {"key": "OS-AUTO3K-CC92E6B5BCA578BA", "d": "Falta den gorputz-atal baten ordez jartzen den pieza artifiziala.", "es": "prótesis", "sample": "Hankako protesira ohitzen ari naiz."},
 "garabi": {"key": "OS-S26DEC01-0040", "d": "Pazientea altxatu eta lekuz aldatzen laguntzen duen gailua.", "es": "grúa para trasladar pacientes", "sample": "Ohetik aulkira pasatzeko garabia erabiliko dugu."},
 "kapsula": {"key": "OS-C245", "d": "Sendagaia barruan duen bilgarri txiki disolbagarria.", "es": "cápsula", "sample": "Zenbat kapsula daude kutxan?"},
 "xarabe": {"key": "OS-C247", "d": "Ahotik hartzen den prestakin likidoa, normalean lodia eta gozoa.", "es": "jarabe", "sample": "Xarabea neurtzeko ontzia galdu dut."},
 "ukendu": {"key": "OS-G14-07FEB6EE652306F12A", "d": "Larruazalean zabaltzen den prestakin koipetsua.", "es": "pomada, ungüento", "sample": "Non eman behar dut ukendua?"},
 "analgesiko": {"key": "OS-G14-54F415A295080B5955", "d": "Mina arintzeko erabiltzen den sendagaia.", "es": "analgésico", "sample": "Medikuak galdetu dit ea analgesikorik hartu dudan."},
 "tratamendu": {"key": "OS-C021", "d": "Gaixotasun bat sendatzeko edo haren ondorioak arintzeko neurrien multzoa.", "es": "tratamiento", "sample": "Noiz hasiko dugu tratamendua?"},
 "albo-ondorio": {"key": "OS-C251", "d": "Sendagai edo tratamendu batek bilatzen den eraginaz gain sor dezakeen beste eragin bat.", "es": "efecto secundario", "sample": "Zer albo-ondorio izan ditzake sendagai honek?"},
 "iraungitze-data": {"key": "OS-C259", "d": "Produktu bat noiz arte erabil daitekeen adierazten duen eguna edo hilabetea.", "es": "fecha de caducidad", "sample": "Kutxan begiratu dut zein den iraungitze-data."},
 "tanta": {"key": "OS-MO3-L038", "d": "Likido zati oso txikia eta biribildua.", "es": "gota", "sample": "Begi bakoitzean zenbat tanta jarri behar ditut?"},
 "osasun-etxe": {"key": "OS-G14-CC938D2A2BD2696921", "d": "Lehen mailako osasun-arreta ematen den auzoko edo herriko zentroa.", "es": "centro de salud", "sample": "Gure osasun-etxean emagina ere badago."},
 "osasun-txartel indibidual": {"key": "OS-AUTO3K-9DEA1CF1719E70EA", "d": "Osasun-sisteman pertsona bakoitza identifikatzeko balio duen txartela.", "es": "tarjeta individual sanitaria", "sample": "Osasun-txartel indibiduala etxean ahaztu dut."},
 "osasun-karpeta": {"key": "OS-AUTO3K-14D5443DD904FAE2", "d": "Norberaren osasun-informazioa kontsultatzeko gune digitala.", "es": "carpeta de salud", "sample": "Osasun-karpetan ikusi dut txostena."},
 "historia kliniko": {"key": "OS-G14-BFCE02A0A9916B0E71", "d": "Paziente baten osasunari eta jasotako arretari buruzko agirien eta datuen multzoa.", "es": "historia clínica", "sample": "Medikuak nire historia klinikoa kontsultatu du."},
 "erizaintzako laguntzaile": {"key": "OS-G14-F0CAA3BCD6411146A2", "d": "Erizaintza-taldean pazienteen oinarrizko zainketetan parte hartzen duen profesionala.", "es": "auxiliar de enfermería", "sample": "Erizaintzako laguntzaileak ohea prestatu du."},
 "psikologo": {"key": "OS-G14-90D9A33D8DFA91560D", "d": "Pertsonen jokabidea, pentsamenduak eta emozioak aztertzen dituen profesionala.", "es": "psicólogo, psicóloga", "sample": "Psikologoarekin hitzordua eskatu dut."},
 "fisioterapeuta": {"key": "OS-G14-689F12BD8FE2985215", "d": "Besteak beste, ariketen eta eskuzko tekniken bidez mugimendua berreskuratzen laguntzen duen profesionala.", "es": "fisioterapeuta", "sample": "Fisioterapeutak ariketa erakutsi dit."},
 "jakinarazpen": {"key": "OS-G14-C27070A3496076B7EC", "d": "Gertaera, aldaketa edo erabaki baten berri ematen duen oharra.", "es": "notificación", "sample": "Hitzorduaren aldaketari buruzko jakinarazpena iritsi zait."},
 "barazki": {"key": "OS-G14-598901672E2F52DE0C", "d": "Jateko lantzen den baratzeko landarea, adibidez azenarioa edo letxuga.", "es": "verdura, hortaliza", "sample": "Gaur barazki-purea dugu bazkaltzeko."},
 "arrautza": {"key": "OS-MO1-L028", "d": "Oiloak eta beste hegazti batzuek erruten duten oskoldun elikagaia.", "es": "huevo", "sample": "Postre honek arrautzarik ba al du?"},
 "esne": {"key": "OS-G14-98B4D94AAD43F77CC9", "d": "Ugaztunek kumeak elikatzeko sortzen duten likido zuria.", "es": "leche", "sample": "Kafea esnerik gabe hartuko dut."},
 "laktosa": {"key": "OS-EMG26-0C21D239C30A6A56", "d": "Esneak berez duen azukrea.", "es": "lactosa", "sample": "Laktosarik gabeko esnea eskatu dut."},
 "gatz": {"key": "OS-G14-AC3CB9FC924D83BF19", "d": "Janariari zapore gazia ematen dion ongailu zuria.", "es": "sal", "sample": "Zopa hau gatzik gabe prestatu dugu."},
 "azukre": {"key": "OS-MO1-L020", "d": "Janaria edo edaria gozatzeko erabiltzen den gai gozoa.", "es": "azúcar", "sample": "Ez dut azukrerik nahi kafean."},
 "mastekatu": {"key": "OS-S26DEC01-0015", "d": "Janaria irentsi aurretik ahoan hortzekin txikitu.", "es": "masticar", "sample": "Alde horretan ezin dut ondo mastekatu."},
 "gosaldu": {"key": "OS-MO1-L013", "d": "Goizeko lehen otordua egin.", "es": "desayunar", "sample": "Zer gosaldu duzu gaur?"},
 ...hospitalTerms
};
export const topics={
 "Sintomak": ["sukar", "eztul", "azkura", "beherako", "goragale", "buruko min", "hotzikara", "logura"],
 "Aurpegia eta eskuak": ["kopeta", "masail", "sudur", "ezpain", "hortz", "hortzoi", "azazkal", "esku-ahur"],
 "Gorputza barrutik eta kanpotik": ["ahots", "gerri", "eztarri", "sabel", "birika", "giltzadura", "giltzurrun", "heste"],
 "Kontsultako ekintzak": ["artatu", "eman", "hartu", "sartu", "hurbildu", "jaso", "sendatu", "irentsi"],
 "Tresnak eta materiala": ["termometro", "estetoskopio", "esparatrapu", "apositu", "zunda", "maskara", "protesi", "garabi"],
 "Sendagaiak eta tratamenduak": ["kapsula", "xarabe", "ukendu", "analgesiko", "tratamendu", "albo-ondorio", "iraungitze-data", "tanta"],
 "Zentroko zerbitzuak eta lanbideak": ["osasun-etxe", "osasun-txartel indibidual", "osasun-karpeta", "historia kliniko", "erizaintzako laguntzaile", "psikologo", "fisioterapeuta", "jakinarazpen"],
 "Elikadura eta otorduak": ["barazki", "arrautza", "esne", "laktosa", "gatz", "azukre", "mastekatu", "gosaldu"],
 ...hospitalTopics
};
// Lexikoa · aditz_adierak. Hautatutako adieren arabera sortutako esaldiak.
// Galdera bakoitzean, idatzita dauden kasu-markak eta komunztadura hartu kontuan.
export const verbs={
 "artatu": {"line": "Erizainak pazientea artatu ___.", "answer": "du", "foils": ["da", "dute"], "hint": "Nork artatu du nor?", "why": "Erizainak pazientea artatu du. «Pazientea» NOR da."},
 "deitu": {"line": "Erizainak pazienteari deitu ___.", "answer": "dio", "foils": ["du", "zaio"], "hint": "Nori egin dio dei erizainak?", "why": "«Pazienteari» NORI da. Horregatik erabili dugu «dio»."},
 "abisatu": {"line": "Nik medikuari abisatu ___.", "answer": "diot", "foils": ["dit", "dio"], "hint": "Nik nori abisatu?", "why": "Nik hari abisatu diot. «Dit» erabiliz gero, hark niri abisatu dit."},
 "azaldu": {"line": "Medikuak niri emaitzak azaldu ___.", "answer": "dizkit", "foils": ["dit", "dizkio"], "hint": "Zenbat emaitza? Nori?", "why": "Hark niri emaitza bat azaldu dit. Emaitza bat baino gehiago azaldu dizkit."},
 "ekarri": {"line": "Zuk niri bi manta ekarri ___.", "answer": "dizkidazu", "foils": ["didazu", "dizkizut"], "hint": "Nork ekarri ditu mantak? Zenbat dira?", "why": "Zuk niri manta bat ekarri didazu. Bi ekarri dizkidazu."},
 "eman": {"line": "Nik zuri txostena eman ___.", "answer": "dizut", "foils": ["didazu", "dizkizut"], "hint": "Nor da hartzailea? Zenbat txosten dira?", "why": "Nik zuri txosten bat eman dizut. Zuk niri txostena eman didazu."},
 "eraman": {"line": "Zeladoreek pazientea gelara eraman ___.", "answer": "dute", "foils": ["du", "ditu"], "hint": "Zeladore bat ala gehiago?", "why": "Zeladoreek eraman dute pazientea. NORK plurala da eta NOR singularra."},
 "erantzun": {"line": "Pazienteak nire galderari erantzun ___.", "answer": "dio", "foils": ["du", "da"], "hint": "Zeri erantzun dio?", "why": "«Galderari» datiboan dago. Galdera bati erantzun dio."},
 "eskatu": {"line": "Nik zuri baimena eskatu ___.", "answer": "dizut", "foils": ["didazu", "dit"], "hint": "Nork eskatu dio baimena nori?", "why": "Nik zuri eskatu dizut. Zuk niri eskatu didazu."},
 "galdetu": {"line": "Zuk niri non dudan mina galdetu ___.", "answer": "didazu", "foils": ["dizut", "dio"], "hint": "Nork egin du galdera? Nori?", "why": "Zuk niri galdetu didazu. «Non dudan mina» zehar-galdera da."},
 "hartu": {"line": "Pazienteak bi pilula hartu ___.", "answer": "ditu", "foils": ["du", "dute"], "hint": "Zenbat pilula hartu ditu?", "why": "Paziente bakarra da. Pilulak bi dira. Bat hartu du, bi hartu ditu."},
 "hurbildu": {"line": "Gu leihatilara hurbildu ___.", "answer": "gara", "foils": ["dira", "dugu"], "hint": "Nor hurbildu da?", "why": "Gu hurbildu gara. «Leihatilara» nora joan garen adierazteko erabili dugu."},
 "jaso": {"line": "Nik zure mezua jaso ___.", "answer": "dut", "foils": ["duzu", "ditut"], "hint": "Nork jaso du mezua? Zenbat mezu dira?", "why": "Nik mezu bat jaso dut. Mezu bat baino gehiago jaso ditut."},
 "lagundu": {"line": "Nik pazienteari jaikitzen lagundu ___.", "answer": "diot", "foils": ["dit", "dut"], "hint": "Zein kasutan dago «pazienteari»?", "why": "«Pazienteari» NORI da. Beste egitura hau ere zuzena da. «Nik pazientea lagundu dut»."},
 "sartu": {"line": "Zu kontsultan sartu ___.", "answer": "zara", "foils": ["naiz", "dira"], "hint": "Nor sartu da kontsultan?", "why": "Zu sartu zara. Ni sartu naiz. Haiek sartu dira."},
 "sendatu": {"line": "Haiek dagoeneko sendatu ___.", "answer": "dira", "foils": ["da", "gara"], "hint": "Nor egon da gaixorik? Haiek.", "why": "Haiek sendatu dira. Hemen «haiek» NOR plurala da."},
 "sinatu": {"line": "Guk bi agiri sinatu ___.", "answer": "ditugu", "foils": ["dugu", "dituzte"], "hint": "Nork sinatu ditu? Zenbat agiri?", "why": "Guk agiri bat sinatu dugu. Bi agiri sinatu ditugu."},
 "zaindu": {"line": "Erizain batek bi paziente zaindu ___.", "answer": "ditu", "foils": ["du", "dute"], "hint": "Zenbat paziente zaindu ditu erizainak?", "why": "Erizain batek bi paziente zaindu ditu. NOR plurala da."},
 "entzun": {"line": "Medikuak nire bihotzaren hotsak entzun ___.", "answer": "ditu", "foils": ["du", "dira"], "hint": "Hots bakarra entzun du?", "why": "Hotsak bat baino gehiago dira. Medikuak entzun ditu."},
 "erakutsi": {"line": "Nik zuri erradiografiak erakutsi ___.", "answer": "dizkizut", "foils": ["dizut", "dizkidazu"], "hint": "Nik zuri zer erakutsi? Zenbat dira?", "why": "Nik zuri irudi bat erakutsi dizut. Irudi bat baino gehiago erakutsi dizkizut."},
 "jaiki": {"line": "Pazientea lehen aldiz jaiki ___ lagunduta.", "answer": "da", "foils": ["du", "dira"], "hint": "Nor jaiki da?", "why": "Pazientea bera jaiki da. Pertsona bakarra da."},
 "neurtu": {"line": "Erizainek arnas-maiztasuna neurtu ___.", "answer": "dute", "foils": ["du", "dituzte"], "hint": "Zenbat erizain dira? Zer neurtu dute?", "why": "Erizainek neurtu dute. Neurtu duten datua bakarra da, arnas-maiztasuna."},
 "jarri": {"line": "Nik betaurrekoak mahai gainean jarri ___.", "answer": "ditut", "foils": ["dut", "ditugu"], "hint": "Nork jarri ditu? Zer jarri du?", "why": "«Betaurrekoak» plurala da. Nik jarri ditut."},
 "egiaztatu": {"line": "Farmazialariak eta medikuak bi agiriak egiaztatu ___.", "answer": "dituzte", "foils": ["ditu", "dute"], "hint": "Bi lagunek zenbat agiri aztertu dituzte?", "why": "Bi lagunek agiri bat egiaztatu dute. Bi agiri egiaztatu dituzte."},
 "mugitu": {"line": "Zu ohe-ertzeraino mugitu ___ laguntzarekin.", "answer": "zara", "foils": ["naiz", "dira"], "hint": "Nor mugitu da ohe-ertzeraino?", "why": "Zu zeu mugitu zara. Ez duzu beste ezer mugitu."},
 "jakinarazi": {"line": "Nik zuri bigarren abizeneko akatsa jakinarazi ___.", "answer": "dizut", "foils": ["didazu", "dizkizut"], "hint": "Nork eman du abisua? Nori? Zenbat akats daude?", "why": "Nik zuri akats bat jakinarazi dizut. Zuk niri jakinarazi didazu."},
 "argitu": {"line": "Zuk niri baimen-orriari buruzko bi zalantza argitu ___.", "answer": "dizkidazu", "foils": ["didazu", "dizkizut"], "hint": "Nork nori argitu dizkio zalantzak?", "why": "Zuk niri zalantza bat argitu didazu. Bi zalantza argitu dizkidazu."},
 "jantzi": {"line": "Nik kamisoi garbia jantzi ___.", "answer": "dut", "foils": ["ditut", "naiz"], "hint": "Zer jantzi duzu?", "why": "«Kamisoi garbia» da jantzi dudana. Jantzi bakarra da."},
 "utzi": {"line": "Zuek bastoia besaulkiaren ondoan utzi ___.", "answer": "duzue", "foils": ["dute", "dituzue"], "hint": "Nork utzi du bastoia? Zenbat bastoi dira?", "why": "Zuek utzi duzue. Bastoi bakarra utzi duzue."},
 "etiketatu": {"line": "Erizainak bi ontziak etiketatu ___.", "answer": "ditu", "foils": ["du", "dituzte"], "hint": "Erizain bakarra da. Zenbat ontzi dira?", "why": "Erizainak ontzi bat etiketatu du. Bi ontzi etiketatu ditu."}
};
export function verbRound(shuffle,keys=Object.keys(verbs)){
 const turns=shuffle(keys).slice(0,5).map(key=>{
  const v=verbs[key];
  return {key,...v,options:shuffle([v.answer,...v.foils]),misses:[],done:false}
 });
 return {turns,index:0}
}
export function answerVerb(round,i){
 const t=round?.turns[round.index];
 if(!t||t.done||!Number.isInteger(i)||!t.options[i]||t.misses.includes(i))return false;
 if(t.options[i]===t.answer)t.done=true;
 else t.misses.push(i);
 return true
}
export function advanceVerb(round){
 if(!round?.turns[round.index]?.done)return false;
 round.index++;return true
}
export function verbHtml(round,act){
 const t=round.turns[round.index];
 const back=act('returnBook','Hiztegira itzuli','soft wide');
 if(!t){
  const n=round.turns.filter(t=>t.done&&!t.misses.length).length;
  return '<h3>'+n+' / '+round.turns.length+' lehen saiakeran</h3>'+
   round.turns.map(t=>'<p class="use">'+t.line.replace('___','<strong>'+t.answer+'</strong>')+'</p>').join('')+
   act('verbs','Beste bost esaldi','action wide')+back
 }
 const body='<div class="overline">Aditz laguntzailea · '+(round.index+1)+' / '+round.turns.length+'</div>'+
  '<p>'+t.line.replace('___',t.done?'<strong>'+t.answer+'</strong>':'<b>_____</b>')+'</p>';
 const choices=t.options.map((o,i)=>act('verb:'+i,o,'opt'+(t.misses.includes(i)?' tried':''),t.misses.includes(i)?'disabled':'')).join('');
 const hint=t.misses.length?'<p class="explain" role="status">Saiatu berriro. '+t.hint+'</p>':'';
 return body+(t.done?'<div role="status" class="use">'+t.why+'</div>'+act('verbNext',round.index===round.turns.length-1?'Emaitza ikusi':'Jarraitu','action wide'):
  '<div class="answers">'+choices+'</div>'+hint)+back
}
