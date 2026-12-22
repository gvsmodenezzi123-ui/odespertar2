// Opcional para conferir os pixels do módulo C++ fora do editor.
const fs=require('node:fs')
const path=require('node:path')
const os=require('node:os')
const {execFileSync}=require('node:child_process')
const {loadImage,createCanvas}=require('@napi-rs/canvas')
function convert(data) {
    for(let i=0;i<data.length;i+=4) {
        const r=data[i];data[i]=data[i+2];data[i+2]=r
    }
    return data
}
async function run() {
    const dir=fs.mkdtempSync(path.join(os.tmpdir(),'despertar-'))
    const out=path.resolve(process.argv[2]||'Saved/Frames')
    fs.mkdirSync(out,{recursive:true})
    try {
        const img=await loadImage(path.join(__dirname,'../Content/Pixel/School.png'))
        const sheet=createCanvas(img.width,img.height).getContext('2d')
        sheet.drawImage(img,0,0)
        fs.writeFileSync(path.join(dir,'atlas.bgra'),convert(sheet.getImageData(0,0,img.width,img.height).data))
        execFileSync('sh',[path.join(__dirname,'../Tests/run.sh'),dir],{stdio:'inherit'})
        for(const file of fs.readdirSync(dir)) {
            if(!file.endsWith('.bgra')||file==='atlas.bgra')continue
            const c=createCanvas(480,270).getContext('2d')
            const pixels=c.createImageData(480,270)
            pixels.data.set(convert(fs.readFileSync(path.join(dir,file))))
            c.putImageData(pixels,0,0)
            fs.writeFileSync(path.join(out,file.replace('.bgra','.png')),c.canvas.toBuffer('image/png'))
        }
    } finally { fs.rmSync(dir,{recursive:true,force:true}) }
}
run().catch(error=>{console.error(error);process.exitCode=1})
