// Definizio bererako erantzun baliagarriak izan daitezke. Bi lemak gorde,
// baina ez jarri elkarren aurka, ezta bi distraktore gisa ere.
const pairs=[
 ['ohe','ohe artikulatu'],['komun','komun irisgarri'],['entzumen','entzumen-galera'],
 ['eserleku','besaulki'],['besaulki','aulki'],['jaiki','esnatu'],['bastoi','makulu'],
 ['alta-txosten','tratamendu-orri'],['tratamendu-orri','mediku-errezeta'],['baimen-orri','baimen informatu'],
 ['arnastu','inhalatu'],['arnasa hartu','inhalatu'],['elektrokardiografo','elektrokardiograma'],
 ['lagin','gernu-lagin'],['laborategi','laborategi kliniko'],['konprimatu','kapsula'],
 ['protesi','aldakako protesi'],['ebakuntzako zauri','zauri'],['oxigeno','oxigeno-saturazio'],
 ['bihotz-maiztasun','bihotz-erritmo'],['errehabilitazio','errehabilitazio-saio'],
 ['azal','larruazal'],['botika','sendagai'],['gihar','muskulu'],
 ['lagun','laguntzaile'],['mediku','sendagile'],['hanka','zango'],
 ['arnastu','arnasa hartu'],['erradiografia','plaka'],['belarri','entzumen'],
 ['azterketa','proba'],['kontsulta','kontsultategi'],['agiri','ziurtagiri'],
 ['txosten','txosten mediko'],['txanda','hitzordu'],['ordu','hitzordu'],
 ['odol-ateratze','odol-analisi'],['analitika','odol-analisi'],
 ['baimen','baimen informatu'],['kexa','erreklamazio'],['ebakuntza','kirurgia'],
 ['osasun-etxe','anbulatorio'],['osasun-txartel indibidual','txartel'],['apositu','gaza'],
 ['laguntzaile','erizaintzako laguntzaile'],['analgesiko','botika'],['analgesiko','sendagai'],
 ['lagundu','artatu'],['jakinarazpen','agiri'],['goragale','zorabio'],['buruko min','min'],
 ['min','min egin'],['txerto','txertaketa'],['hantura','puztu']
];
export const aliases={
 'eskaner':['TAC','TC','tomografia konputarizatu'],'erresonantzia magnetiko':['RM','RMN'],
 'bastoi':['makila'],'oxigeno-saturazio':['SpO₂','SpO2'],'konprimatu':['pastilla'],
 'printzipio aktibo':['osagai aktibo'],
 'hatz lodi':['erpuru'],'talde sanitario':['osasun-talde'],'tentsio arterial':['odol-presio'],
 'nortasuna egiaztatu':['identifikazioa egiaztatu'],'odol-lagin':['odol-lagina']
};
const fold=s=>s.toLocaleLowerCase('eu').normalize('NFD').replace(/[\u0300-\u0302\u0308]/g,'').replace(/[-\s]+/g,' ').trim();
export function matchesWord(word,query,es=''){
 const q=fold(query);
 return !q||[word,...(aliases[word]||[]),es].some(t=>fold(t).includes(q))
}
export function rivals(word,pool,dictionary,fallback=[]){
 const selected=[word];
 for(const list of [pool,fallback]){
  for(const candidate of list){
   if(!Object.hasOwn(dictionary,candidate)||selected.some(w=>w===candidate||
    dictionary[w]?.d===dictionary[candidate].d||pairs.some(p=>p.includes(w)&&p.includes(candidate))))continue;
   selected.push(candidate);
   if(selected.length===3)return selected.slice(1)
  }
 }
 return selected.slice(1)
}

// Esaldi bakoitzaren testuinguruan berariaz onartutako hurrenkerak.
// Ez orokortu esaldi bateko ordena egitura bereko esaldi guztietara.
const variants=new Map([
 ['Joan aurretik,|esango didazu|zeure hitzez|zer egin behar duzun?',[[0,2,1,3]]],
 ['Ziztada txiki bat|nabarituko duzu.|Hasi baino lehen|esango|dizut.',[[2,3,4,0,1]]],
 ['Non|duzu min?|Erakutsiko|didazu, mesedez?',[[2,3,0,1]]],
 ['Zer|ez duzu ulertu?|Elkarrekin|ikusiko dugu.',[[2,3,0,1]]],
 ['Euskara ikasten|ari naiz.|Polikiago|hitz egingo duzu, mesedez?',[[2,3,0,1]]],
 ['Barkatu itxaronaldia.|Oraintxe|galdetuko dut|eta itzuliko|naiz.',[[1,2,3,4,0]]],
 ['Ulertzen dut|zure kezka.|Medikuari|abisatuko|diot.',[[2,3,4,0,1]]],
 ['Noiztik|zaude horrela?|Zerbait|hartu duzu?',[[2,3,0,1]]],
 ['Ez jaiki|bakarrik, mesedez.|Nik|lagunduko dizut.',[[2,3,0,1]]]
]);
const same=(a,b)=>a.length===b.length&&a.every((t,i)=>t===b[i]);
export function assessOrder(own,said){
 if(!own.length||own.length!==said.length||said.some(t=>!t))return 'wrong';
 if(same(own,said))return 'ok';
 if(!same([...own].sort(),[...said].sort()))return 'wrong';
 if(variants.get(own.join('|'))?.some(order=>same(order.map(i=>own[i]),said)))return 'variant';
 // Zati guztiak badaude, puntuazioak ere zentzua izan behar du.
 if(/[,;:]$/.test(said.at(-1))||
    /[.?!]$/.test(own.at(-1))&&!/[.?!]$/.test(said.at(-1))||
    said.some((s,i)=>i>0&&/[.?!]$/.test(said[i-1])&&/^\p{Ll}/u.test(s)))return 'broken';
 // Ezin da zuzentasuna ondorioztatu. Ez sar hutsen zerrendan.
 return 'compare'
}
export const compareText='Zati guztiak erabili dituzu. Begiratu ereduari eta alderatu zure esaldiarekin. Saiatu ereduaren hurrenkera osatzen.';
export const reorderText='Berrikusi hitzen hurrenkera eta saiatu berriro.';
