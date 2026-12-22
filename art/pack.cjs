const fs=require('fs'),sharp=require('sharp'),read=f=>fs.readFileSync(f,'utf8'),write=fs.writeFileSync
const webp=async f=>'data:image/webp;base64,'+(await sharp(f+'.png').webp({quality:88}).toBuffer()).toString('base64')
;(async()=>{
const frames=[],coords=[],pictures={}
for(let j=-9;j<=9;j++){
let f='map'+j
if(!fs.existsSync(f+'.png'))f='map0'
frames.push(await webp(f));coords.push(JSON.parse(read(f+'.json')))
}
for(let f of 'Laptop Monitor HardDrive Printer Smartphone Keyboard Router Mouse Projector Headphones'.split(' '))pictures[f]=fs.existsSync(f+'.png')?await webp(f):''
write('../assets.js','const frames='+JSON.stringify(frames)+',coords='+JSON.stringify(coords)+',pictures='+JSON.stringify(pictures)+';\n')
})()

