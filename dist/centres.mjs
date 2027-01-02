// Public, non-personal references. No bookings, uploads or location tracking.
const os='https://www.osakidetza.euskadi.eus/';
const osi=path=>os+path+'/webosk00-arabacon/eu/';
const info=path=>os+path+'/webosk00-oskcon/eu/';
export const sources={
 osatek:['OSATEK · Harrera-gida',os+'contenidos/informacion/osk_ostk_uso_euskera_osatek/eu_def/adjuntos/harrera-gida-Osatek-zentroetan-bertsio-eguneratua.pdf#page=21'],
 micro:['Osakidetza · Mikrobiologiako laginak',os+'informacion/publicaciones/webosk00-oskcon/es/adjuntos/Protocolo42MuestrasMicrobiologia.pdf'],
 ecg:['MedlinePlus · Elektrokardiograma','https://medlineplus.gov/spanish/ency/article/003868.htm'],
 oximetry:['MedlinePlus · Pultsioximetria','https://medlineplus.gov/spanish/pruebas-de-laboratorio/pulsioximetria/'],
 carpeta:['Osakidetza · Osasun Karpeta',info('informazioa/osasun-karpeta')],
 portfolio:['Arabako ESIa · Zerbitzu-zorroa',osi('arabako-esia-zerbitzu-zorroa')],
 vaccine:['Osakidetza · Haurrak eta txertoak',os+'contenidos/informacion/osk_osaesk_recien_nacio/eu_def/adjuntos/txertoak/01_Hoja-6-Vacunas_EU.pdf'],
 cardBook:['Osakidetza · Umearen osasun-kartilla',os+'contenidos/informacion/salud_infancia_/es_def/adjuntos/kartilla.pdf#page=11'],
 araba:['Arabako ESIa · Ospitaleak eta PEAZ',osi('araba-esia-unibertsitate-ospitalearen-informazio-baliagarria')],
 peaz:['Osakidetza · Pazientearen arreta',os+'pazientearen-eta-erabiltzailearen-arreta-zerbitzua/webosk00-cercon/eu/'],
 web:['Osakidetza · Aurretiko web-zita',info('aurretiko-zita-galdera-ohikoenak')],
 eus:['Osakidetza · Hizkuntza-lehentasuna',info('euskararen-erabilera')],
 card:['Osasun Saila · Osasun-txartela', 'https://www.euskadi.eus/informazioa/osasun-txartel-indibiduala/web01-a2inform/eu/'],
 emerg:['Arabako ESIa · Larrialdiak',os+'webosk00-oskcon/eu/contenidos/noticia/cinfo_comienz_funcionar_nuevas/eu_def/index.shtml'],
 out:['AUO · Kanpo-kontsultak',osi('arabako-unibertsitate-ospitalea-kanpo-kontsultak')]
};
const primary=[
 ['Abetxukoko','El Cristo, 6'],['Alde Zaharreko','Correría, 108','gasteizko-alde-zaharreko-osasun-zentroa'],
 ['Aranbizkarra-1','Sierras Alavesas, 20'],['Aranbizkarra-2','Burgos, 23'],
 ['Gazalbide-Txagorritxuko','Chile, 9'],['Habana-Kubako','Cuba, 7'],['Lakua-Arriagako','Julián de Arrese, 5'],
 ['Lakuabizkarreko','Duque de Wellington, 27'],['Olagibelgo','Olagibel, 31','olagibelgo-anbulatorioa'],
 ['Olarizuko','Heraclio Fournier, 19-C'],['Salburuko','Praga etorbidea, 2'],['San Martingo','Pintor Teodoro Dublang, 23'],
 ['Sansomendiko','Paula Montal, 28'],['Zabalganeko','La Ilustración hiribidea, 47'],['Zaramagako','Puerto de Azazeta, 2']
];
export const units=primary.map(([key,address,slug])=>{
 const name=key+(key==='Olagibelgo'?' Anbulatorioa':' Osasun Zentroa');
 const path=slug||key.toLowerCase().replaceAll(' ','-')+'-osasun-zentroa';
 const url=key==='Zabalganeko'?osi(path):os+path+'/webosk00-cercon/eu/';
 return {key:path,name,address,url,paediatrics:key!=='Sansomendiko',kind:'ap',short:key==='Olagibelgo'?'Olagibel':key.replace(/(eko|ko|go)$/,'')};
});
export const hospitals=[
 ['tx','Txagorritxu','Jose Atxotegi, z.g.','945 007 312'],
 ['sa','Santiago','Olagibel, 29','945 007 660'],
 ['out','Kanpo-kontsultak','Francisco Leandro de Viana','945 007 517']
].map(([key,short,address,peaz])=>({key,kind:key,name:'AUO · '+short,address,peaz,short,url:sources[key==='out'?'out':'araba'][1]}));
export const centres=[...hospitals,...units];
export const centre=key=>centres.find(c=>c.key===key)||units[8];
export const compatible=(v,c)=>v.kinds.includes(c.kind)&&(!['kids','vaccine'].includes(v.area)||!!c.paediatrics);
export const rules={
 bloodwork:'Analitiken emaitzak Osasun Karpetan kontsulta daitezke. Prestaketari buruzko zalantzak argitzeko, begiratu zure probarako argibideak eta galdetu osasun-taldeari. Jokoan agertzen diren datu guztiak asmatuak dira.',
 centreInfo:'Hitzordu bakoitzean, egiaztatu eguna, zentroaren izena eta helbidea hitzordu-orrian. Jokoan ageri diren helbideak Osakidetzaren zentro-fitxetakoak dira. Hitzorduak fikziozkoak dira.',
 phone:'Gasteizko osasun-zentroen fitxetan 900 20 30 50 ageri da hitzordua eskatzeko. Telefonoz hitzordua eskatzea eta telefono bidezko kontsulta izatea gauza desberdinak dira. Jokoak ez du deirik egiten.',
 training:'Espezialitateetako elkarrizketak euskaraz aritzeko asmatuak dira. Arabako ESIaren zerbitzu-zorroan oinarritu gara. Espazioen antolamendua eta jolasaren hurrenkera ez dira zentro bakoitzaren benetako zirkuituak. Benetako bisitan, begiratu hitzordu-orriari.',
 vaccine:'Haurrari ulertzeko moduan azaldu zer gertatuko den. Kartillako erregistroa eta txertaketa-egutegia bereizten ditugu jokoan. Ez da dosi edo data klinikorik adierazten.',
 child:'Pediatriako web-zita haurraren OTIarekin hartzen da. Jokoan identifikazioa lantzen da. Ez da benetako hitzordurik eskatzen.',
 call:'Ospitaleko gela batera kanpotik deitzeko, erabili dagokion egoitzako gelen telefono-zenbakia. Txagorritxu: 945 000 882. Santiago: 945 000 887. Erantzungailuak ohe-zenbakia eskatuko du.',
 web:'Lehen mailako arreta. Sartu OTI zenbakia, lehen abizena eta jaiotze-data. Zehaztu arrazoia, aukeratu eguna, begiratu eskainitako modalitatea eta hautatu ordua. Berrespena jasotakoan, gorde kodea.',
 change:'Webgunean, identifikatu eta aukeratu hitzordua kontsultatzeko edo ezeztatzeko aukera. Idatzi kodea eta egiaztatu hitzordua. Eguna aldatzeko, ezeztatu eta eskatu beste bat. Osasun Karpetan lehen mailako arretako hitzordua koderik gabe ezezta daiteke. Bide hori ez da ospitaleko hitzorduetarako.',
 lost:'Ane adinez nagusia da eta NANa dauka. OTIa galdu du. Osasun-zentroan eskabidea bete du, eta NANaren kopia eta errolda-ziurtagiria aurkeztu ditu. OTIa galduz gero, txartela eskuratzeko eskatzen diren agiriak aurkeztu behar dira. Horien artean, beti aurkeztu behar da Euskadiko udalerri bateko errolda-ziurtagiria.',
 stolen:'Aneri OTIa lapurtu diote. Bere osasun-zentrora joan, eskabidea bete eta lapurretaren salaketaren kopia aurkeztu behar du.',
 eus:'Hizkuntza-lehentasuna osasun-zentroko harreran, kontsultan edo Osasun Karpetan erregistra daiteke. Profesional euskalduna nahi izanez gero, galdetu harreran aldaketa egiteko modurik dagoen.',
 primary:'Erreklamazio-orria osasun-zentroko harreran eskatu eta zentroan bertan aurkeztu. Bertan ebatz daiteke edo Arabako ESIko PEAZera bideratu.',
 hospital:'Zentroan erreklamazio-orria eska daiteke. PEAZek kexak, erreklamazioak eta esker oneko mezuak jasotzen eta bideratzen ditu. Egoitza bakoitzak bere harremanetarako datuak ditu.',
 out:'AUOko kanpo-kontsultetako hitzorduei buruz galdetzeko, jarri harremanetan zerbitzuarekin (945 007 500). Bertako PEAZek beste zenbaki bat du. Ez erabili lehen mailako arretako web-hitzordua ezeztatzeko bidea.',
 emerg:'Eszena hau Txagorritxuko Larrialdietan gertatzen da. Arabako ESIak E eremuko −1 solairuko sarbidea, triaje-gelak eta boxak deskribatzen ditu. Elkarrizketak asmatuak dira. Ez da arreta klinikoko protokoloa.'
};
