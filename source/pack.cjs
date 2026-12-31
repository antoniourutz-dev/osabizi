const {PNG}=require('pngjs'),fs=require('fs'),{execFileSync}=require("child_process")
const k=process.argv[2],dir='/tmp/osa-modules/'+k+'/',output='dist/art/eraikinak/'+k
const image=execFileSync("magick",[dir+"garden.png","-strip","-quality",k==='parkea'?'79':'88',"webp:-"],{maxBuffer:16000000})
if(k==='parkea'){fs.writeFileSync(output+'.webp',image);process.exit(0)}
if(/^(?:tx|sa|oz[0-9]+)$/.test(k)){
 execFileSync("magick",[dir+"garden.png","-trim","+repage","-resize","252x175","-gravity","center","-background","none","-extent","256x180","-strip","-quality","83",output+".webp"])
}
const {data,width,height}=PNG.sync.read(fs.readFileSync(dir+'depth0001.png'),{skipRescale:true})
const step=2,w=width/step,h=height/step
const dest=new PNG({width:w,height:h})
for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const i=4*(y*w+x)
 const d=35-70*data[((y*step)*width+x*step)*4]/65535
 const rel=d-((y*step+.5)-height/2)*28/width/Math.tan(31.5*Math.PI/180)
 const mask=rel<.09?0:Math.min(255,Math.round(rel*31))
 dest.data[i]=dest.data[i+1]=dest.data[i+2]=mask;dest.data[i+3]=255
}
// The WebP and matching PNG depth pass always travel together.
const header=Buffer.alloc(4)
header.writeUInt32LE(image.length)
fs.writeFileSync(output+'.obz',Buffer.concat([header,image,PNG.sync.write(dest,{colorType:0})]))
