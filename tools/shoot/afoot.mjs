// Photographs of a rider who has got down and stands beside the horse (web/people/afoot.ts).
//   OUT=sheet.jpg COLS=3 node tools/shoot/afoot.mjs '[{"who":4,"look":"hurt","t":14}]'
//   OUT=... W=960 H=540 node tools/shoot/afoot.mjs FILE.json
// Each picture is a Shot, see afoot-page.ts: who 0 to 5, look rest warm cold worry hurt joy, t the seconds of
// the loop, light sun low front back side cloud hall, mount, plate, eye/to/fov in the frame of the horse or
// head:[bearing,height,metres,fov,x,y] for a portrait. Without a lens it is the good shot, four metres away.
//   node tools/shoot/afoot.mjs portraits [halvard luana valentin] [rest ...]        writes public/people/<who>-<look>.webp
import {existsSync,mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {serve,start,root} from './host.mjs'
import {heldByCaller,take} from './lock.mjs'
import {portraits,looks} from './afoot-portraits.mjs'
const [what='[]',...args]=process.argv.slice(2),faces=what==='portraits'
const whos=Object.keys(portraits).filter(w=>!args.some(a=>a in portraits)||args.includes(w)),wanted=looks.filter(l=>!args.some(a=>looks.includes(a))||args.includes(l))
const list=faces?whos.flatMap(who=>wanted.filter(l=>portraits[who][l]).map(look=>({look,...portraits[who].all,...portraits[who][look],file:`${root}/public/people/${who}-${look}.webp`}))):JSON.parse(existsSync(what)?readFileSync(what,'utf8'):what)
const size=faces?[640,800]:[Number(process.env.W||800),Number(process.env.H||450)],over=Number(process.env.OVER||(faces?2:1))
const free=heldByCaller()?()=>{}:await take(()=>console.log('waiting for the render lock'))
const {vite,base}=await serve(text=>console.log(text),5197),browser=await start(),dir=mkdtempSync(tmpdir()+'/afoot-')
try{
 const p=await browser.newPage({viewport:{width:size[0]*over,height:size[1]*over}});p.setDefaultTimeout(900000)
 p.on('pageerror',e=>console.log('PAGE',e.message));p.on('console',m=>{if(m.type()!=='debug'&&!/vite|ReadPixels/.test(m.text()))console.log(m.type(),m.text().slice(0,1500))})
 await p.route('**/afoot.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><body style="margin:0"><canvas></canvas>'}));await p.routeWebSocket(/./,()=>{});await p.goto(base+'afoot.html')
 const t0=Date.now();await p.evaluate(async([W,H])=>{const {open}=await import('/tools/shoot/afoot-page.ts');window.shoot=await open(W,H)},size.map(v=>v*over));console.log('open',Date.now()-t0,'ms')
 const files=[];mkdirSync(root+'/public/people',{recursive:true})
 for(const [i,q] of list.entries()){const t=Date.now(),{png,...said}=await p.evaluate(a=>window.shoot(...a),[q,Number(process.env.FRAMES||4)]);files.push(`${dir}/${i}.png`);writeFileSync(files.at(-1),Buffer.from(png,'base64'));console.log(q.who,q.look,q.t,JSON.stringify(said),Date.now()-t,'ms')}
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
