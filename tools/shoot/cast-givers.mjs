// The people of the prize-giving from as near as one likes, at any second (cast-givers-page.ts).
//   OUT=sheet.jpg COLS=3 W=640 H=640 node tools/shoot/cast-givers.mjs '[{"who":0,"t":6.2,"on":"hand1","from":[40,10,1.5],"fov":14}]'
//   OUT=... node tools/shoot/cast-givers.mjs FILE.json
import {existsSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {serve,start,root} from './host.mjs'
import {heldByCaller,take} from './lock.mjs'
const [what='[]']=process.argv.slice(2)
const list=JSON.parse(existsSync(what)?readFileSync(what,'utf8'):what)
const size=[Number(process.env.W||800),Number(process.env.H||450)],over=Number(process.env.OVER||1)
const free=heldByCaller()?()=>{}:await take(()=>console.log('waiting for the render lock'))
const {vite,base}=await serve(text=>console.log(text),5299),browser=await start(),dir=mkdtempSync(tmpdir()+'/givers-')
try{
 const p=await browser.newPage({viewport:{width:size[0]*over,height:size[1]*over}});p.setDefaultTimeout(900000)
 p.on('pageerror',e=>console.log('PAGE',e.message));p.on('console',m=>{if(m.type()!=='debug'&&!/vite|ReadPixels/.test(m.text()))console.log(m.type(),m.text().slice(0,1500))})
 await p.route('**/givers.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><body style="margin:0"><canvas></canvas>'}));await p.routeWebSocket(/./,()=>{});await p.goto(base+'givers.html')
 const t0=Date.now();await p.evaluate(async([W,H])=>{const {open}=await import('/tools/shoot/cast-givers-page.ts');window.shoot=await open(W,H)},size.map(v=>v*over));console.log('open',Date.now()-t0,'ms')
 const files=[]
 for(const [i,q] of list.entries()){const t=Date.now(),{png,...said}=await p.evaluate(a=>window.shoot(...a),[q,Number(process.env.FRAMES||4)]);files.push(`${dir}/${i}.png`);writeFileSync(files.at(-1),Buffer.from(png,'base64'));console.log(q.who,q.t,JSON.stringify(said),Date.now()-t,'ms')}
 // Made small and packed by Pillow: at most 90 KB each, as those of the cast.
 execFileSync('python3',['-I','-c',`
import sys,json,os
from PIL import Image
files,outs,W,H,sheet,cols=json.loads(sys.argv[1]);done=[]
for f,o in zip(files,outs):
    im=Image.open(f).convert('RGB').resize((W,H),Image.LANCZOS);done.append(im)
    if o:
        for q in (88,84,80,76,70,64):
            im.save(o,'WEBP',quality=q,method=6)
            if os.path.getsize(o)<88000:break
        print(o.split('/')[-1],os.path.getsize(o)//1024,'KB, quality',q)
if sheet:
    cols=min(cols,len(done));s=Image.new('RGB',(W*cols,H*((len(done)+cols-1)//cols)))
    for i,im in enumerate(done):s.paste(im,(W*(i%cols),H*(i//cols)))
    s.save(sheet,**({'quality':90} if sheet.endswith('.jpg') else {}))
`,JSON.stringify([files,list.map(q=>q.file??null),size[0],size[1],process.env.OUT??null,Number(process.env.COLS||6)])],{stdio:'inherit'})
}finally{await browser.close();await vite?.close();free();rmSync(dir,{recursive:true,force:true})}
