const fs=require('fs'),D=require('docx');
const o=JSON.parse(fs.readFileSync(process.argv[2]||'testuak.json'));
const {Document,Packer,Paragraph,TextRun,Table,TableRow,TableCell,WidthType,ShadingType,HeadingLevel,BorderStyle,Footer,PageNumber,AlignmentType,TableOfContents,LevelFormat}=D;
const W=9866,ink='17364B',teal='0B7A6B',grey='5E7480',red='A33A2A';
const run=(text,x={})=>new TextRun({text,...x});
const P=(kids,x={})=>new Paragraph({children:typeof kids==='string'?[run(kids)]:kids,spacing:{after:110},...x});
const H=(t,l)=>new Paragraph({children:[l===1?new D.Bookmark({id:'p'+t[0],children:[run(t)]}):run(t)],heading:[HeadingLevel.HEADING_1,HeadingLevel.HEADING_2,HeadingLevel.HEADING_3][l-1],pageBreakBefore:l===1});
const line={style:BorderStyle.SINGLE,size:4,color:'C9D8DC'},borders={top:line,bottom:line,left:line,right:line};
const cell=(kids,w,fill)=>new TableCell({children:kids,width:{size:w,type:WidthType.DXA},borders,margins:{top:60,bottom:60,left:95,right:95},...(fill?{shading:{type:ShadingType.CLEAR,fill,color:'auto'}}:{})});
const small=(kids)=>new Paragraph({children:kids,spacing:{after:30}});
function table(widths,head,rows){
 return new Table({width:{size:W,type:WidthType.DXA},columnWidths:widths,rows:[
  new TableRow({tableHeader:true,cantSplit:true,children:head.map((h,i)=>cell([small([run(h,{bold:true,color:'FFFFFF',size:19})])],widths[i],teal))}),
  ...rows.map(r=>new TableRow({cantSplit:true,children:r.map((c,i)=>cell(c,widths[i]))}))]})
}
const tag={q:['Dice',ink],a:['Correcta',teal],x:['Incorrecta',red],r:['Réplica',ink],c:['Reacción',ink],h:['Pista',grey],g:['Contexto',grey]};
const say=(k,text)=>small([run(tag[k][0]+': ',{bold:true,color:tag[k][1],size:18}),run(text.split('|').join(' '),{size:21,...(k==='q'?{bold:true}:{}),...(k==='x'?{color:'5B4742'}:{}),...(k==='h'||k==='g'?{color:'44555E'}:{})})]);
const id=(p,n)=>[small([run(p+'-'+String(n).padStart(3,'0'),{size:18,color:grey,bold:true})])];
const none=()=>[small([run('')])];
const index={};let count={};
const next=(p,ref)=>{count[p]=(count[p]||0)+1;index[p+'-'+String(count[p]).padStart(3,'0')]=ref;return id(p,count[p])};
const talks=(p,list)=>table([1050,5766,3050],['Código','Texto','Corrección'],list.map(t=>[next(p,t.lines),[small([run(t.who+(t.word?'   ·   '+t.word:''),{size:18,color:grey})]),...t.lines.map(([k,s])=>say(k,s))],none()]));
const plain=(p,rows)=>table([1050,5766,3050],['Código','Texto','Corrección'],rows.map(s=>[next(p,s),[small([run(s,{size:21})])],none()]));
const kids=[];
const bullets=l=>l.map(t=>new Paragraph({children:Array.isArray(t)?t:[run(t)],numbering:{reference:'b',level:0},spacing:{after:70}}));
const b=t=>run(t,{bold:true});
const totals=o.dialogues.reduce((a,x)=>a+x.list.length,0),vis=o.visits.reduce((a,x)=>a+x.list.length,0);
kids.push(new Paragraph({text:'OsaBizi · Textos para revisión lingüística',heading:HeadingLevel.TITLE}),
 P('OsaBizi es un juego en euskera para personal sanitario. Este documento reúne sus textos para que una persona experta los corrija antes de difundirlo. Versión 16, 31 de diciembre de 2026.'),
 H2('Cómo revisar'),
 ...bullets([
  [b('Escriba la corrección en la tercera columna'),run(' o cambie el texto con el control de cambios. Si está bien, deje la casilla vacía.')],
  [b('No cambie los códigos'),run(' (D-014, H-120…). Sirven para llevar cada corrección a su sitio en el juego.')],
  [b('Las respuestas marcadas como «Incorrecta» son erróneas a propósito.'),run(' Avise solo si alguna podría darse por buena, si no resulta verosímil o si tiene una falta que no busca enseñar nada.')],
  [b('Los nombres son los del hospital Txagorritxu.'),run(' En los otros 16 centros el juego los sustituye y los declina solo: Iker, Ikerrek, Ikerri. Si ve una frase que dejaría de funcionar con otro nombre, indíquelo.')],
  [b('Tono:'),run(' todos los jugadores saben euskera. Se busca un registro natural y profesional, tratamiento de «zu» y frases cortas.')]]),
 H2('Por dónde empezar'),
 table([3300,1300,5266],['Parte','Textos','Por qué'],[
  ['1. Prioritario',String(o.words.length+o.scenes.length+o.ui[0].rows.length-2+o.themes.length),'Son los más nuevos y nadie los ha revisado: pantallas, lemas de los personajes, traducciones al castellano y las 12 situaciones de Leire.'],
  ['2. Diálogos por sala',String(totals),'Es lo que más se lee al jugar: los turnos diarios salen de aquí.'],
  ['3. Visitas',String(vis)+' diálogos','Recorridos completos que se eligen desde el menú.'],
  ['4. Carteles de Eneko',String(o.signs.length),'Explican reglas de lengua, así que un error aquí enseña mal.'],
  ['5. Ejercicios y escenas breves',String(o.practice.reduce((a,p)=>a+p.rows.length,0)+o.beds.length+o.chats.length+o.stories.reduce((a,s)=>a+s.list.length,0)),'Vocabulario, llamadas de cama, frases sueltas e historias cortas.'],
  ['6. Resto de la interfaz',String(o.ui.slice(1).reduce((a,u)=>a+u.rows.length,0)+o.places.length+o.rules.length+o.info.length),'Botones, ayudas, avisos y nombres de lugares.']
 ].map(r=>r.map((c,i)=>[small([i===0&&!process.env.PART?new D.InternalHyperlink({anchor:'p'+c[0],children:[run(c,{size:20,bold:true,color:teal,underline:{}})]}):run(c,{size:20,bold:i===0})])]))));
function H2(t){return new Paragraph({text:t,heading:HeadingLevel.HEADING_2})}
kids.push(H('1. Prioritario: textos sin revisar',1),H('1.1 Personajes: lema y puntos fuertes',2),
 table([1050,1750,2700,2566,1800],['Código','Personaje','Lema','Puntos fuertes','Corrección'],o.themes.map(t=>[next('L',t),...t.map(x=>[small([run(x,{size:21})])]),none()])),
 H('1.2 Pantallas nuevas',2),P('Algunos textos son trozos de una frase que el juego completa con un número o un nombre, por ejemplo «3 egun jarraian».'),plain('P',o.ui[0].rows.filter(x=>!['Osa','Bizi'].includes(x))),
 H('1.3 Las 12 situaciones de Leire',2),P('Cada situación tiene dos respuestas incorrectas: la primera con un error de lengua y la segunda correcta en euskera pero con un trato inadecuado.'),talks('S',o.scenes),
 H('1.4 Diccionario y traducciones',2),P('La traducción al castellano aparece en el juego bajo la definición. Las 283 están sin revisar.'),
 table([1050,2250,4166,2400],['Código','Palabra y traducción','Definición y ejemplo','Corrección'],o.words.map(([w,d,s,es])=>[next('H',w),[small([run(w,{bold:true,size:21})]),small([run(es,{size:20,color:'7A4918'})])],[small([run(d,{size:21})]),small([run(s?'«'+s+'»':'',{size:20,color:'44555E',italics:true})])],none()])));
const cut=[];cut.push(kids.length);kids.push(H('2. Diálogos por sala',1),P('Cada bloque es un intercambio: quién habla, qué dice, las tres respuestas posibles y la réplica final.'));
for(const g of o.dialogues.sort((a,b)=>a.room.localeCompare(b.room,'eu')))kids.push(H(g.room,2),talks('D',g.list));
cut.push(kids.length);kids.push(H('3. Visitas',1));
for(const v of o.visits){kids.push(H(v.name,2),P(v.description));if(v.list.length)kids.push(talks('V',v.list));if(v.extra.length)kids.push(P([b('Formularios y decisiones')],{spacing:{before:130,after:70},keepNext:true}),plain('F',v.extra.map(x=>x.replace(/^✓ /,'Correcta: ').replace(/^✗ /,'Incorrecta: ').replace(/^(Pista|Agiria|Aukera|Erregistroa) · /,(m,k)=>({Pista:'Pista: ',Agiria:'Documento: ',Aukera:'Opción: ',Erregistroa:'Queda anotado: '})[k]))))}
cut.push(kids.length);kids.push(H('4. Carteles de Eneko',1),P('El jugador elige la versión correcta de cada cartel y después la razón. La razón correcta es la primera.'),
 table([1050,5766,3050],['Código','Texto','Corrección'],o.signs.map(n=>[next('K',n),[small([run(n.type+'   ·   '+n.room,{size:18,color:grey})]),...(n.prompt?[small([run(n.prompt)])]:[]),say(n.printed===n.answer?'a':'x',n.printed+(n.printed===n.answer?'  (el cartel ya estaba bien)':'  (así aparece al principio)')),...(n.printed===n.answer?[]:[say('a',n.answer)]),...n.wrong.map(x=>say('x',x)),small([run('Razón: ',{bold:true,size:18,color:teal}),run(n.reasons[0],{size:21})]),...n.reasons.slice(1).map(x=>small([run('Razón incorrecta: ',{bold:true,size:18,color:red}),run(x,{size:21,color:'5B4742'})]))],none()])));
kids.push(H('5. Ejercicios y escenas breves',1));
for(const p of o.practice)kids.push(H(p.title,2),plain('E',p.rows.map(r=>r.join('  ·  '))));
kids.push(H('Llamadas de cama',2),talks('C',o.beds.map(x=>({...x,who:x.who+'   ·   '+x.title}))),H('Saludos entre compañeros',2),plain('T',o.chats.map(c=>c[0]+':  «'+c[1]+'»  —  «'+c[2]+'»')));
for(const s of o.stories)kids.push(H('Historia · '+s.name,2),talks('Z',s.list));
kids.push(H('6. Resto de la interfaz',1));
for(const u of o.ui.slice(1))kids.push(H(u.label,2),plain('U',u.rows));
kids.push(H('Trámites y avisos',2),plain('N',o.rules),H('Cursos de euskera: información',2),plain('I',o.info.map(x=>x.join('  —  '))),H('Lugares, profesiones y capítulos',2),plain('G',o.places));
const h=(size,color,before,after)=>({run:{font:'Calibri',size,bold:true,color},paragraph:{spacing:{before,after},keepNext:true}});
const doc=new Document({creator:'OsaBizi',title:'OsaBizi · Textos para revisión lingüística',features:{updateFields:false},
 styles:{default:{document:{run:{font:'Calibri',size:22,color:'22343E',language:{value:'eu-ES'}}},title:h(44,ink,0,160),heading1:h(34,teal,0,150),heading2:h(27,ink,280,110),heading3:h(23,ink,200,90)}},
 numbering:{config:[{reference:'b',levels:[{level:0,format:LevelFormat.BULLET,text:'•',alignment:AlignmentType.LEFT,style:{paragraph:{indent:{left:400,hanging:260}}}}]}]},
 sections:[{properties:{page:{size:{width:11906,height:16838},margin:{top:1020,bottom:1020,left:1020,right:1020}}},
  footers:{default:new Footer({children:[new Paragraph({alignment:AlignmentType.RIGHT,children:[run('OsaBizi · Revisión lingüística · v17 · ',{size:17,color:grey}),new TextRun({children:[PageNumber.CURRENT],size:17,color:grey})]})]})},children:process.env.PART?kids.slice([0,...cut][+process.env.PART],[...cut,kids.length][+process.env.PART]):kids}]});
Packer.toBuffer(doc).then(f=>{fs.writeFileSync((process.argv[3]||'.')+'/'+(process.env.PART?'parte-'+process.env.PART:'OsaBizi-textos-revision')+'.docx',f);fs.writeFileSync((process.argv[3]||'.')+'/kodeak.json',JSON.stringify(index));console.log(f.length,count,Object.keys(index).length)});
