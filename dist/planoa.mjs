import {plans} from './wings.mjs';

// Zentroaren plano grafikoa. Solairuak ospitalean, hegalak osasun-zentroan.
// Gune bakoitza bere tokian dago: eszenako ordena eta neurri berberak.
const floors={h:['hirugarrena','bigarrena','lehena','behea'],ap:['auzoan','auzob','auzoc']};
export const floorsFor=clinic=>floors[clinic?'ap':'h'];
export const floorOf=zone=>zone?.id;
export function floorMap({act,ico},{clinic,here=null,target=null,visited=null,go='',site=null}){
 const line=(p,extra='')=>{
  const cells=p.row.map(s=>{
   const at=here===s||here?.key===s.key,goal=target===s||target?.key===s.key;
   const mark=(at?'<i class="plHere">'+ico('MapPin',18)+'</i>':'')+(goal?'<i class="plGoal">'+ico('Flag',17)+'</i>':'')+(visited?.has(s.key)&&!at&&!goal?'<i class="plSeen">'+ico('Check',13)+'</i>':'');
   const label=s.label+(at?' · Hemen zaude':'')+(goal?' · Helmuga':'');
   const cls='plRoom'+(at?' at':'')+(goal?' goal':''),body='<span>'+s.label+'</span>'+mark;
   return go?act(go+s.key,body,cls,'aria-label="'+label+'"'):'<div class="'+cls+'" role="img" aria-label="'+label+'">'+body+'</div>'
  });
  // Igogailua bere lekuan: lehen eta bigarren guneen artean, goiko solairuetan.
  if(!clinic&&p.lift!==null)cells.splice(p.id==='behea'?2:1,0,'<div class="plLift" role="img" aria-label="Igogailua">'+ico('ChevronRight',15)+'</div>');
  return '<div class="plFloor '+extra+'"><b title="'+p.name+'">'+p.num+'</b><div class="plRow" style="--n:'+p.row.length+'">'+cells.join('')+'</div></div>'
 };
 let html;
 if(clinic){
  const [a,b,c]=floorsFor(true).map(id=>plans[id]);
  // C hegala harreraren ondotik ateratzen da, eta B hegala beste muturretik.
  const left=a.edges.find(d=>d.key==='auzob').pos[0]<0;
  const wings=left?[b,c]:[c,b];
  html=line(a)+'<div class="plWings">'+wings.map(p=>line(p,'wing')).join('')+'</div>'
 }else html=floorsFor(false).map(id=>line(plans[id])).join('')+(site?.code==='sa'&&!go?'':'<div class="plWings one">'+line(plans.atarian,'wing')+'</div>');
 return '<div class="plan" style="'+(site?'--site:'+site.ink+';--trim:'+site.accent:'')+'">'+html+'</div>'+
  '<div class="plKey"><span>'+ico('MapPin',16)+'Hemen zaude</span>'+(target?'<span class="goal">'+ico('Flag',15)+'Helmuga · '+target.label+'</span>':'')+'</div>'
}
