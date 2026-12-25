// Portraits of the people of the career, from the same models that stand at the ring.
//   node tools/shoot/cast-portrait.mjs [tomek hanneke philippa] [rest warm ...]   writes public/people/<who>-<look>.webp
//   OUT=sheet.jpg COLS=6 node tools/shoot/cast-portrait.mjs ...                      a sheet as well
//   TRY='[{"who":"tomek","sky":"sun","back":"yard","lens":[20,0,1.5,24]}]' OUT=... W=1280 H=720 node ...   any picture, see Shot in cast-portrait-page.ts
//   HAIR=DIR ...   with single hairs from tools/assets/people/cast_strands.py in the place of the flat bundles of the ring. The
//   portraits of the game are made with it.
// It serves its own files and takes the render lock, like quick.mjs.
import {existsSync,mkdirSync,readFileSync,writeFileSync,rmSync,mkdtempSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {serve,start,root} from './host.mjs'
import {heldByCaller,take} from './lock.mjs'
import {portraits,looks} from './cast-portraits.mjs'
const tries=process.env.TRY?JSON.parse(process.env.TRY.startsWith('[')?process.env.TRY:readFileSync(process.env.TRY,'utf8')):undefined
const args=process.argv.slice(2),whos=Object.keys(portraits).filter(w=>!args.some(a=>a in portraits)||args.includes(w)),faces=looks.filter(l=>!args.some(a=>looks.includes(a))||args.includes(l))
const size=tries?[Number(process.env.W||800),Number(process.env.H||450)]:[640,800],over=Number(process.env.OVER||(tries?1:2)),list=tries??whos.flatMap(who=>faces.filter(l=>portraits[who][l]).map(look=>({who,look,...portraits[who].all,...portraits[who][look],file:`${root}/public/people/${who}-${look}.webp`})))
const free=heldByCaller()?()=>{}:await take(()=>console.log('waiting for the render lock'))
const {vite,base}=await serve(text=>console.log(text),5196),browser=await start(),dir=mkdtempSync(tmpdir()+'/cast-')
try{
 const p=await browser.newPage({viewport:{width:size[0]*over,height:size[1]*over}});p.setDefaultTimeout(900000)
 p.on('pageerror',e=>console.log('PAGE',e.message));p.on('console',m=>{if(m.type()!=='debug'&&!/vite|ReadPixels/.test(m.text()))console.log(m.type(),m.text().slice(0,1500))})
 await p.route('**/cast.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><body style="margin:0"><canvas></canvas>'}));const hair=process.env.HAIR;await p.route('**/hair/*.bin',r=>{const f=hair+'/'+r.request().url().split('/').at(-1);return hair&&existsSync(f)?r.fulfill({path:f,contentType:'application/octet-stream'}):r.fulfill({status:404,body:''})});await p.routeWebSocket(/./,()=>{});await p.goto(base+'cast.html')
 await p.evaluate(async([W,H])=>{const {open}=await import('/tools/shoot/cast-portrait-page.ts');window.shoot=await open(W,H)},size.map(v=>v*over))
 const files=[];mkdirSync(root+'/public/people',{recursive:true})
 for(const [i,q] of list.entries()){const t=Date.now(),{png,...said}=await p.evaluate(a=>window.shoot(...a),[q,Number(process.env.FRAMES||4)]);files.push(`${dir}/${i}.png`);writeFileSync(files.at(-1),Buffer.from(png,'base64'));console.log(q.who,q.look??'',q.sky,JSON.stringify(said),Date.now()-t,'ms')}
 // Made small and packed by Pillow: at most 90 KB each.
 execFileSync('python3',['-I','-c',`
import sys,json
from PIL import Image
files,outs,W,H,sheet,cols=json.loads(sys.argv[1]);done=[]
for f,o in zip(files,outs):
    im=Image.open(f).convert('RGB').resize((W,H),Image.LANCZOS);done.append(im)
    if o:
        for q in (88,84,80,76,70,64):
            im.save(o,'WEBP',quality=q,method=6)
            import os
            if os.path.getsize(o)<88000:break
        print(o.split('/')[-1],os.path.getsize(o)//1024,'KB, quality',q)
if sheet:
    cols=min(cols,len(done));s=Image.new('RGB',(W*cols,H*((len(done)+cols-1)//cols)))
    for i,im in enumerate(done):s.paste(im,(W*(i%cols),H*(i//cols)))
    s.save(sheet,**({'quality':90} if sheet.endswith('.jpg') else {}))
`,JSON.stringify([files,list.map(q=>q.file??null),size[0],size[1],process.env.OUT??null,Number(process.env.COLS||6)])],{stdio:'inherit'})
}finally{await browser.close();await vite?.close();free();rmSync(dir,{recursive:true,force:true})}
