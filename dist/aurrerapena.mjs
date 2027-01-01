// V16ko txandetan gako batzuk elkarrizketaren testutik kalkulatzen ziren.
// Hiztegiko bi lema ere aldatu dira. Eguneko txanda, hutsak eta historia
// berreskuratu, ikasitakoa edo bukatutako zereginak galdu gabe.
const moves=new Map(Object.entries({
 "s:108rhmx": "s:i1ljzl",
 "s:10cs8pk": "s:xitza6",
 "s:12mzsma": "s:112svgt",
 "s:17snced": "s:1cle0fc",
 "s:1advxje": "s:1njmxw6",
 "s:1b8ncms": "s:16sy09a",
 "s:1eviwnf": "s:147w6hs",
 "s:1hb22xf": "s:xjhpkn",
 "s:1jeguzt": "s:1lnvwr4",
 "s:1jmn1wp": "s:qpji8k",
 "s:1kivxi6": "s:1yl8h3e",
 "s:1rmf7vr": "s:1ts7cgx",
 "s:1sjblqr": "s:1j1p6lw",
 "s:1t8juo": "s:1yiqdl5",
 "s:1trqkui": "s:g3f1vi",
 "s:1vp8wyo": "s:aydwzq",
 "s:1xdh7xp": "s:1pvoodv",
 "s:1xuraum": "s:tyni34",
 "s:1yt4pf0": "s:hjtty2",
 "s:2pts8g": "s:xpf3ry",
 "s:5n69ug": "s:1b1ix5h",
 "s:7vu15t": "s:1hiq0ft",
 "s:9fkzjg": "s:1gidwg0",
 "s:aqtlfx": "s:r8djj",
 "s:cjv27b": "s:zhllsp",
 "s:dntkf": "s:4qoxqx",
 "s:h2an6d": "s:6x6lvy",
 "s:iv4eog": "s:1rsksfo",
 "s:mtnf5n": "s:1s49qwk",
 "s:n78kuy": "s:171j6c8",
 "s:n7kntk": "s:5uqvaz",
 "s:o0qe35": "s:1qowba1",
 "s:rlsujk": "s:12668cd",
 "s:s3ow23": "s:1ryultb",
 "s:unt9ul": "s:8m28u7",
 "s:upwdzt": "s:sewv2j",
 "s:vx0dil": "s:m5ucl8",
 "s:xeezn1": "s:1bnhjp1",
 "s:ymfkqj": "s:10ktq8s",
 "s:ymxse8": "s:z1r07q",
 "identifikazioa egiaztatu": "nortasuna egiaztatu",
 "d:identifikazioa egiaztatu": "d:nortasuna egiaztatu",
 "w:identifikazioa egiaztatu": "w:nortasuna egiaztatu",
 "odol-lagina": "odol-lagin",
 "d:odol-lagina": "d:odol-lagin",
 "w:odol-lagina": "w:odol-lagin"
}));
export function readProgress(json){
 return JSON.parse(json,(_,value)=>{
  if(typeof value==='string')return moves.get(value)??value;
  if(value&&typeof value==='object'&&!Array.isArray(value)){
   for(const k of Object.keys(value))if(moves.has(k)){
    const dest=moves.get(k);
    if(!Object.hasOwn(value,dest))value[dest]=value[k];
    delete value[k]
   }
  }
  return value
 })
}
