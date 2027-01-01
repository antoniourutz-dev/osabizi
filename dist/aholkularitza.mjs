// Notes refer to the specific 2026–27 calls. Dates are examples, not an
// application calendar. Don't collect staff or student details.
export const sources=[
 ['528/2026 Ebazpena · Deialdi nagusia (gaztelaniaz)','https://www.euskadi.eus/bopv2/datos/2026/04/2601781a.pdf'],
 ['1153/2026 Ebazpena · Bigarren lauhilekoa','https://www.euskadi.eus/bopv2/datos/2026/11/2604803e.pdf'],
 ['Osakidetzaren III. Euskara Plana · 8.1 atala','https://www.osakidetza.euskadi.eus/contenidos/informacion/osk_trbg_planes_programas/eu_def/adjuntos/Osakidetzan-Euskararen-Erabilera-Normalizatzeko-III-Plana-2022-2028.pdf#page=52'],
 ['Hizkuntza Eskola Ofiziala · 2024-2025eko adibidea','https://www.osakidetza.euskadi.eus/profesionalentzako-berriak/-/albistea/2025/hizkuntza-eskola-ofizialeko-matrikularen-dirulaguntzak-ematea-2024-2025-ikasturteari-dagokiona/']
];
export const guidance=[
 ['Lanorduetan ikasi','2026-2027ko deialdi nagusian bi orduko ikastaroak, trinkoak eta barnetegiak eskaini zituzten, besteak beste. Lanetik liberatzeko, baimena behar da. Erakundeak lehentasunak eta baliabideak hartzen ditu kontuan.','Eskaera libreak maiatzaren 4tik 17ra egin ziren. Eskaera gidatuak egiteko, berariazko jarraibideak zeuden.',[0,2]],
 ['Txandaka lan egin','Lanorduetatik kanpo, aurrez aurreko eskolak eta autoikaskuntza eskaini ziren. Autoikaskuntzan txandaka lan egiten zutenek lehentasuna zuten, baina plazak mugatuak ziren.','Deialdi nagusiko epea maiatzaren 4tik 29ra izan zen. Bigarren lauhilekoan ezin zen autoikaskuntza hasi.',[0,1]],
 ['Gastuak eta matrikula','IVAPek, baldintzak betez gero, onartutako matrikularen kostua hartzen du bere gain. 1153/2026 Ebazpeneko barnetegietan ostatua eta mantenua ere sartzen dira. Materiala eta joan-etorriak norberaren kontura dira.','Matrikula-kodea jasotzea eta euskaltegian matrikulatzea bi urrats dira. Egiaztatu zentroa homologatuta dagoela eta kodea noiz aurkeztu behar duzun.',[0,1]],
 ['Beste laguntza batzuk','III. Planak beste aukera batzuk ere jasotzen ditu, hala nola mintzamena lantzea eta hizkuntza-eskakizunetako azterketak prestatzea. Hizkuntza Eskola Ofizialeko matrikularako laguntzak ere eman izan dira.','Ikasturte bakoitzeko ebazpena irakurri. Aurreko urteko laguntzak ez du aurtengoa bermatzen.',[2,3]],
 ['Bigarren lauhilekoa','1153/2026 Ebazpenaren eskaera-epea 2026ko azaroaren 13tik 20ra izan zen. Urrian ikastaroa hasi ez zutenek bost orduko aurrez aurreko ikastaroa edo barnetegia eska zezaketen lanorduetan.','Urrian ikasten hasi zirenei bestelako baldintzak zegozkien. Lanorduz kanpo ari zirenek ezin zuten ikastaro berririk eskatu deialdi osagarrian.',[1]],
 ['Eskaera eta jarraipena','Osakidetzaren intranetean, sartu Profesionalak atalean. Aukeratu Euskara eta gero Euskara ikasi. Hautatu dagokizun ikastaro mota eta irakurri uneko jarraibideak.','1153/2026 deialdian, eskaera telematikoki egitea ezinezkoa bazen, zerbitzu-erakundeko langileen zuzendaritzan aurkez zitekeen. Zalantzak argitzeko, jo Euskara Zerbitzura.',[1]]
];
export function infoPage(act,ico){
 return '<p class="eyebrow">Osakidetza · IVAP · 2026–2027</p><p class="yearnote">2026ko maiatzeko eta azaroko eskaera-epeak amaitu dira. Egiaztatu intranetean hurrengo deialdia eta zure baldintzak.</p>'+
 guidance.map(([title,body,note,refs],i)=>'<details class="aid" '+(i===0?'open':'')+'><summary>'+title+'</summary><p>'+body+'</p><p>'+note+'</p>'+refs.map(n=>'<a class="source" href="'+sources[n][1]+'" rel="noopener noreferrer" target="_blank">'+ico('BookOpen',17)+sources[n][0]+'</a>').join('')+'</details>').join('')+
 '<p class="note">2026ko abenduaren 30ean berrikusia. Jokoan ez da eskaerarik izapidetzen.</p>'+act('close','Itzuli','action wide')
}
// Role-appropriate language questions. Each has an intent, two plausible
// alternatives and a short explanation for recalling the distinction.
const doubts={
 ospitalea:[4,'desk','Eneko,|nola galdetuko dut adeitasunez|ea pazienteak hitzordurik duen?','Esango didazu hitzordurik duzun, mesedez?','Esango didazu hitzordurik duzula, mesedez?','Esango didazu hitzordurik duzu, mesedez?','Ez dakigu hitzordurik duen ala ez. Zehar-galdera behar dugu.'],
 arreta:[8,'rights','Nola idatziko dugu|erabiltzaile bakoitzak|bere orria jaso duela?','Erabiltzaile bakoitzak bere orria jaso du.','Erabiltzaile bakoitzak bere orria jaso dute.','Erabiltzaile bakoitza bere orria jaso du.','Bakoitzak singularreko komunztadura eskatzen du hemen.'],
 larrialdiak:[2,'triage','Gertatu denaz galdetu nahi diot Koldori.|Zein da zuzena|zehar-galderan?','Galdetuko diot zer gertatu zaion.','Galdetuko diot zer gertatu zaiola.','Galdetuko diot zer gertatu zaio.','Zer gertatu zaio? galdera zuzena da. Zehar-galderan zaion dagokio.'],
 atarian:[15,'bay','Ospitalera goaz.|Mugimenduaren helmuga|nola adieraziko dut?','Ospitalera eramango dugu.','Ospitalean eramango dugu.','Ospitaletik eramango dugu.','-ra helmuga da eta -tik abiapuntua.'],
 hezurrak:[14,'xray','Bi irudi bidali dizkiot medikuari.|Nola esango dut hori|lehenaldian,|NOR-NORI-NORK erabiliz?','Bi irudi bidali nizkion medikuari.','Bi irudi bidali nion medikuari.','Bi irudi bidali nizkien medikuari.','Bi irudi dira, medikua bakarra da eta nik bidali nituen. Horregatik, «nizkion».'],
 kontsultak:[1,'consult','Paziente bati zuzenduta,|nola galdetu|minaren kokapena?','Non duzu mina?','Nora duzu mina?','Nondik duzu mina?','Non galderak kokalekua eskatzen du. Nora norabidea da eta nondik jatorria.'],
 bihotza:[12,'heart','Eneko,|nola lotuko ditut proba eta iraupena|galdera honetan?','Zenbat iraungo du probak?','Zenbat iraungo da proba?','Zenbat iraungo du proba?','Iraun aditzak du laguntzailea eskatzen du. Horregatik da probak.'],
 zerbitzuak:[17,'kitchen','Erretiluak jaso ditugu.|Nola adierazi|guk egin dugula?','Guk jaso ditugu erretiluak.','Gu jaso ditugu erretiluak.','Guk jaso dugu erretiluak.','Nork jaso ditu erretiluak? Guk. Erretilu bat baino gehiago dira. Horregatik esaten dugu «Guk jaso ditugu erretiluak».'],
 solairua:[20,'ward','Aneri bi burko ekarri dizkiot.|Zein da adizki egokia|orainaldiko laguntzailea erabiliz?','Bi burko ekarri dizkiot.','Bi burko ekarri diot.','Bi burko ekarri diet.','Bi burko, hartzaile bakarra eta ni egile. Dizkiot hirurekin dator bat.'],
 kirurgia:[13,'surgery','Senideei esan diet|gelan itxaron behar dutela.|Zein da agindua zehar-estiloan?','Gelan itxaroteko esan diet.','Gelan itxarotzen esan diet.','Gelan itxaron esan dietela.','Beste bati emandako agindua -tzeko bidez jaso dezakegu.'],
 gizartea:[18,'social','Atean zain daudenei|sartzeko eskatu nahi diet.|Nola esango diet?','Sar zaitezte, mesedez.','Sar zaitez, mesedez.','Sar gaitezen, mesedez.','Hartzaileak bat baino gehiago dira. Zuek formari zaitezte dagokio.'],
 lorategia:[29,'community','Bi talde ditugu.|Nola esan ordutegia|biei eman diedala?','Bi taldeei eman diet ordutegia.','Bi taldeak eman diet ordutegia.','Bi taldetan eman diot ordutegia.','Nori eman? Bi taldeei.'],
 farmazia:[23,'pharmacy','Bi lankideri mezu bana bidali diet.|Nola adierazi|hartzaile biak?','Biei bidali diet mezu bana.','Biak bidali diet mezu bana.','Biei bidali diot mezu bana.','Nori bidali diet mezu bana? Biei. Bakoitzari mezu bat bidali diot.'],
 errehab:[25,'physio','Nola adieraziko dut|saioa amaitutakoan|atseden har dezaketela?','Saioa amaitu ondoren, hartu atseden.','Saioa amaitu aurretik, hartu atseden.','Saioa amaitu bitartean, hartu atseden.','Ondoren hitzak bigarren ekintza lehenengoaren atzetik kokatzen du.'],
 hizkuntza:[27,'classroom','Nola esango dut|tailerra bihar izango dela|baieztatu didatela?','Bihar izango dela baieztatu didate.','Bihar izango den baieztatu didate ala ez.','Bihar izango da baieztatu didate.','Baieztapenaren edukiak -ela darama. Ez da galdera.'],
 haurrak:[10,'kids','Bi gurasoak etorri dira.|Nola adieraziko dut|haiek ekarri dutela umea?','Gurasoek ekarri dute umea.','Gurasoak ekarri dute umea.','Gurasoek ekarri dituzte umea.','«Gurasoek» hitzak egile bat baino gehiago adierazten du. Umea bakarra da. Horregatik, «dute».'],
 auzoa:[4,'localDesk','Eneko,|zita noiz den galdetu didate.|Nola idatziko dut ordu osoa?','Hitzordua 10:00etan da.','Hitzordua 10:00tan da.','Hitzordua 10:00ean da.','10:00etan idazten da, eta «hamarretan» irakurtzen da. Aldiz, 10:30ean idazten da, eta «hamar eta erdietan» irakurtzen da.'],
 odola:[2,'blood','Bi etiketa erakutsi dizkiot|paziente bati.|Nola galdetuko diot|ea biak erakutsi dizkiodan?','Bi etiketak erakutsi dizkizut?','Bi etiketak erakutsi dizut?','Bi etiketak erakutsi dizkizuet?','Hartzailea zu da, ez zuek. Etiketak bi dira.'],
 familia:[1,'family','Zein esaldik adierazten du|etortzea baldintza dela|eta ez ziurtasuna?','Etortzen bazara, elkarrekin ikusiko dugu.','Etortzen zarenean, elkarrekin ikusiko dugu.','Etorri zarenez, elkarrekin ikusiko dugu.','Bazara baldintza da. Zarenean denborazkoa da eta zarenez kausazkoa.'],
 ama:[19,'midwifeRoom','Nola galdetu|laguntzaile bat ekarri nahi duen|pazienteari berari?','Laguntzaileren bat ekarri nahi duzu?','Laguntzaileren bat ekarri nahi du?','Laguntzaileren bat ekarri nahi dut?','Pazienteari zuzenean ari gara. Zu da solaskidea.'],
 ahoa:[29,'schoolRoom','Bi saio antolatu ditugu.|Zein da egokia|ikasleei esateko?','Bi saio prestatu dizkizuegu.','Bi saio prestatu dizuegu.','Bi saio prestatu diguzue.','Saio bat prestatu dizuegu. Bi saio prestatu dizkizuegu. «Diguzue» esanez gero, zuek guri prestatu diguzue saio bat.']
};
const studies=[
 ['Lanorduetan ikasi nahi dut.|Matrikula eginez gero,|ziur al dut|lanetik ateratzeko baimena?','Ez. Baimena behar duzu eta erakundeak eskaera aztertuko du.','Bai, matrikulatzearekin nahikoa da.','Bai, ikastaroa trinkoa bada beti.','Bereizi ikastaroan izena ematea eta lanetik liberatzeko baimena.'],
 ['Txandaka nabil.|2026-2027ko deialdi nagusian|zer aukera zegoen lanorduetatik kanpo?','Aurrez aurreko ikastaroak eta autoikaskuntza, baldintzak betez gero.','Autoikaskuntza bakarrik, plazarik galdu gabe.','Barnetegiak soilik, urte osoan.','Autoikaskuntzan txandak kontuan hartzen ziren. Plazak mugatuak ziren.'],
 ['1153/2026 deialdian|barnetegia onartu didate.|Zein gastu sartzen dira?','Matrikula, ostatua eta mantenua. Materiala eta joan-etorriak ez.','Matrikula eta garraioa soilik.','Gastu guztiak, materiala barne.','Baldintzak egiaztatutakoan, IVAPek ezarritako gastuak hartzen ditu bere gain.'],
 ['Hizkuntza Eskola Ofizialean nabil.|Aurreko ikasturtean laguntza eman bazuten,|aurten ere badagokit?','Ikasturte honetako ebazpena eta baldintzak egiaztatu behar dituzu.','Bai, laguntza automatikoki berritzen da.','Ez, eskola horretarako ez da inoiz laguntzarik izan.','Aurreko urtekoa adibidea da. Begiratu dagokion ikasturteko deialdia.'],
 ['Otsailean hasi nahi nuen autoikaskuntza.|Aukera hori bazegoen|2026-2027ko deialdi osagarrian?','Ez, deialdi horretan ezin zen autoikaskuntza hasi.','Bai, edonork has zezakeen.','Bai, azaroan izena emanez gero beti.','Bigarren lauhilekoko eskaintza eta deialdi nagusikoa desberdinak ziren.'],
 ['2026ko azaroko deialdian,|non egin behar zen|eskaera telematikoa?','Osakidetzaren intranetean, Profesionalak ataleko euskara-ikastaroetan.','Osasun Karpetan, pazientearen hitzorduen artean.','Ikastetxean bakarrik, intraneta erabili gabe.','Kontsultatu deialdiko bidea eta eskabidea egiteko epea.']
];
export function addConsultations(line,register){
 let k=0;
 for(const [zone,[person,room,...usage]] of Object.entries(doubts)){
  for(const [topic,data] of [[-1,usage],[k%6,studies[k%6]],[(k+3)%6,studies[(k+3)%6]]]){
   const [q,a,b,c,hint]=data;
   const ex=line(room,person,22,topic<0?'azaldu':'langile',topic<0?'Argitu lankidearen hizkuntza-zalantza.':'Azaldu deialdian jasotako aukera.',q,a,b,c,'Ulertu dut, Eneko. Eskerrik asko.',hint);
   ex.advice=topic;ex.local=true;
   register(22,ex)
  }
  k++
 }
}
