const {PNG}=require('pngjs'),fs=require('fs'),{execFileSync}=require("child_process")
const proof=process.argv.includes('--proof')
const variant=process.argv.slice(2).find(x=>!x.startsWith('-'))||''
const dir='/tmp/osarender'+variant+'/'
if(variant==='autoa'){
 execFileSync("magick",[dir+"garden.png","-crop","680x500+1160+580","+repage","-strip","-quality","95","dist/art/autoa.webp"])
 process.exit(0)
}
const {data,width,height}=PNG.sync.read(fs.readFileSync(proof?'/tmp/proofdep.png':dir+'depth0001.png'),{skipRescale:true})
const wide=['behea','lehena','bigarrena','auzoan','hirugarrena','auzob','auzoc'].includes(variant),units=wide?(variant==='auzoan'?96:['auzob','auzoc'].includes(variant)?64:84):40;
const step=proof?1:2,w=width/step,h=height/step
const dest=new PNG({width:w,height:h})
for (let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=4*(y*w+x)
  const d=(wide?35:14)-(wide?70:28)*data[((y*step)*width+x*step)*4]/65535
  const rel=d-((y*step+.5)-height/2)*units/width/Math.tan(31.5*Math.PI/180)
  let mask=rel<.09?0:Math.min(255,Math.round(rel*31))
  dest.data[i]=dest.data[i+1]=dest.data[i+2]=mask;dest.data[i+3]=255
}
fs.writeFileSync("dist/art/"+(variant?variant+"-":"")+"z.png",PNG.sync.write(dest,{colorType:0}))
execFileSync("magick",[proof?"/tmp/proof.png":dir+"garden.png","-strip","-quality",proof?"84":variant==='auzoc'?"82":"88","dist/art/"+(variant||"ospitalea")+".webp"])
if(variant)process.exit(0)
const all=require('lucide')
const names="BookOpen BookOpenText Check CircleHelp CircleQuestionMark X House Play UserRound ChevronLeft ChevronRight Plus Minus Speech MessageCircle MoreHorizontal BadgeCheck RotateCcw ListChecks Move Footprints Hand Heart MapPin MousePointer2 Keyboard HandHeart Lightbulb Sparkles Repeat Search Star NotebookPen Flag Hospital MessagesSquare Wrench CircleCheck RefreshCw Undo2 PersonStanding Medal RotateCw Target CircleX Maximize Minimize Gamepad2 BookMarked Circle Ellipsis ArrowUpRight Navigation CheckCheck Map Compass Eye ClipboardCheck GraduationCap Users Info MousePointerClick BookHeart TextCursorInput Stethoscope PanelTop Boxes Shuffle Trophy Crown ThumbsUp DoorOpen".split(" ")
const icons={}
for(let k of names) if(all[k])icons[k]=all[k].map(([p,a])=>'<'+p+' '+Object.entries(a).filter(([a])=>a!=='key').map(([a,b])=>a+'="'+b+'"').join(' ')+'/>').join('')
fs.writeFileSync("dist/icons.mjs","export const glyphs="+JSON.stringify(icons)+";\nexport const icon=(name,size=22)=>'<svg aria-hidden=\"true\" width=\"'+size+'\" height=\"'+size+'\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.35\" stroke-linejoin=\"round\" stroke-linecap=\"round\">'+glyphs[name]+'</svg>';")
console.log(Object.keys(icons).join(' '))
