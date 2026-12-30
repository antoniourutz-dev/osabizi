// Study drawings. Each button owns its own gradient and pattern identifiers.
const steel={
 blade:'<path d="M56 238q-8 0-8-9l2-133 4-21h9l5 22 3 132q0 9-9 9z"/><path d="M54 82V9q18 5 18 42l-4 22-6 10z"/><path d="M59 39v29M52 105h15m-15 6h15m-15 6h15m-15 6h15m-15 6h15m-15 6h15m-15 6h15m-15 6h15" stroke="#718a96" fill="none" stroke-width="2.7"/>',
 retractor:'<path d="M25 26L56 9l13 6 1 199 27 13-21 13-29-14V40z"/><path d="M27 27l28-15 11 5-18 22zm22 198 19-11 27 13-19 10z" fill="#b9ced3"/><path d="M56 52v150" stroke="white" stroke-width="3"/>',
 forceps:'<path d="M51 235Q40 197 39 139L42 11l5 3 3 114 10 82 10-82 3-114 5-3 3 128Q80 197 69 235q-9 6-18 0Z"/><path d="M45 109l4 55m26-55-4 55" stroke="#516c7b" stroke-dasharray="2 3" stroke-width="6" fill="none"/>',
 tube:'<path d="M42 54v162a18 18 0 0 0 36 0V54z" fill="#e1fcffab"/><path d="M46 130h28v86a14 14 0 0 1-28 0z" fill="#93353c"/><rect x="37" y="23" width="46" height="43" rx="8" fill="#9774bd"/><rect x="42" y="90" width="30" height="82" rx="3" fill="#fff"/><path d="M50 101v48m7-48v48" stroke="#576d7a" stroke-dasharray="2 3" stroke-width="5"/>',
 glove:'<path d="M25 225l5-44Q10 143 7 110Q2 87 17 95l13 21-7-68q2-15 12-6l9 54-3-74q5-14 13-3l7 76 1-83q6-13 13 0l1 85 10-65q8-11 12 4l-6 92q16-49 23-25l-11 50q-1 14-17 31l5 41z" fill="#7fcdff" stroke="#d3f0ff" stroke-width="2"/><path d="M24 224h70" stroke="#bce6ff" stroke-width="10"/>',
 gauze:'<rect x="13" y="81" width="92" height="113" rx="4" transform="rotate(-9 58 112)" fill="#bdd5e0"/><rect x="17" y="61" width="95" height="114" rx="6" fill="#fffffb"/><path d="M23 119h84M65 70v99" stroke="#90b6c1" opacity=".58" stroke-dasharray="1 3" stroke-width="84"/>',
 syringe:'<path d="M60 4v56" stroke="white" stroke-width="2"/><path d="M53 51h14v23H53z" fill="#5bb5eb"/><path d="M50 182h20v48H50zM38 228h44v8H38z"/><rect x="41" y="73" width="38" height="115" rx="4" fill="#e4faffca"/><path d="M43 86v74" stroke="#53636b" stroke-width="13" stroke-dasharray="2 8"/><path d="M42 162h36v12H42z" fill="#1e3746"/><path d="M30 185h60v6H30z"/>'
};
function hinged(kind,paint){
 const cut=kind==='scissors',short=kind==='holder',y=short?60:cut?98:94;
 const blade=cut?'<path d="M55 100L39 26Q36 9 50 17L67 94z"/>':short?
  '<path d="M53 65 47 20q4-8 9-1l10 40Z"/>':
  '<path d="M54 98 48 11q3-5 5 0l13 84Z"/><path d="M51 18l5 42" stroke="#567787" stroke-dasharray="1 3" stroke-width="3"/>';
 const side=blade+'<path d="M55 '+y+' L65 '+y+' 42 195l-9-4z"/>'+
  (cut?'':'<path d="M38 174h25v6H38z"/>')+
  '<ellipse cx="33" cy="210" rx="19" ry="25" transform="rotate(18 33 210)" stroke-width="8" stroke="'+paint+'" fill="none"/>';
 return side+'<g transform="translate(120 0) scale(-1 1)">'+side+'</g><circle cx="60" cy="'+y+'" r="7" fill="#ccdbe2"/><path d="M57 '+(y+3)+'l6-6" stroke-width="2"/>'
}
export function illustration(kind,i){
 const id='metal'+i,fill='url(#'+id+')';
 return '<svg class="toolDrawing" aria-hidden="true" viewBox="0 0 120 250"><defs><linearGradient id="'+id+'"><stop stop-color="#657d8a"/><stop offset=".18" stop-color="#f8ffff"/><stop offset=".5" stop-color="#aec4d0"/><stop offset=".77" stop-color="#fff"/><stop offset="1" stop-color="#859ca9"/></linearGradient></defs><g stroke="#365261" stroke-width="1.1" fill="'+fill+'">'+(steel[kind]||hinged(kind,fill))+'</g></svg>'
}
