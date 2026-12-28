// His own hands from the saddle, tick by tick of a real ride, in the studio and through the lens of the game.
//   node tools/shoot/fists.mjs OUT.jpg COLS '{"tick":900}' '{"fence":2,"off":-20}' ...
// fence counts the take-offs from nought and off the ticks from there. "eye":[ahead,up,off side,to ...,fov] is a lens beside
// the horse, "moment":"lane","at":2 a moment of his (ride-moments.ts), "feel":[type,value,side,seconds ago] something that
// happens to him, "late":1 with "fence" that he was left behind there, "laid":{"ReinR":1} a state over the ride, "calm":true reduced motion. CROP=x,y,w,h in parts of the picture.
// WHO=, LOW=1, W=, H=, FRAMES=, VERSION=, RING=, SEED=, SKILL=. It keeps the page: `--stop` ends that.
import {chromium} from 'playwright'
import {createServer as listen,connect} from 'node:net'
import {spawn} from 'node:child_process'
import {mkdirSync,openSync,writeFileSync,rmSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {dirname,resolve} from 'node:path'
const here=fileURLToPath(import.meta.url),root=resolve(dirname(here),'../..'),door='/tmp/fists-studio.sock',args=process.argv.slice(2)
if(args[0]==='--serve'){
 const {createServer}=await import('vite'),{fasterThree}=await import('../three/patch.ts'),{take}=await import('./lock.mjs')
 const vite=await createServer({root,configFile:false,plugins:[fasterThree()],server:{port:5216,strictPort:false,host:'127.0.0.1',hmr:false},logLevel:'error',cacheDir:'/tmp/fists-vite'});await vite.listen()
 const base=`http://127.0.0.1:${vite.config.server.port}/`,browser=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
 let page,key='',changed=false
 vite.watcher.on('change',()=>{changed=true}).on('add',()=>{changed=true})
 rmSync(door,{force:true})
 let queue=Promise.resolve()
 listen(c=>{let text='';c.on('data',d=>{text+=d;if(!text.endsWith('\n'))return;const job=JSON.parse(text);text=''
  queue=queue.then(async()=>{
   if(job.stop){c.end('{}\n');await browser.close();rmSync(door,{force:true});process.exit(0)}
   const free=await take(),log=[]
   try{
    const next=[job.W,job.H,job.who,job.low,job.version,job.ring,job.seed,job.skill].join()
    if(!page||changed||key!==next){
     if(changed)vite.moduleGraph.invalidateAll();changed=false
     await page?.close();page=await browser.newPage({viewport:{width:job.W,height:job.H}});page.setDefaultTimeout(400000);key=''
     await page.route('**/kit.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><body style="margin:0"><canvas></canvas>'}))
     await page.goto(base+'kit.html');page.on('pageerror',e=>log.push('PAGE '+e.message));page.on('console',m=>{if(m.type()!=='debug'&&!/vite|ReadPixels/.test(m.text()))log.push(m.type()+' '+m.text().slice(0,1800))})
     await page.evaluate(async a=>{const {open}=await import('/tools/shoot/fists-page.ts');window.shoot=await open(...a)},[job.W,job.H,job.who,job.low,job.version,job.ring,job.seed,job.skill]);key=next
    }
    const shots=[];for(const s of job.shots){const q=await page.evaluate(a=>window.shoot(...a),s);shots.push(q)}
    c.end(JSON.stringify({shots,log})+'\n')
   }catch(e){key='';c.end(JSON.stringify({error:e.message.slice(0,2000),log})+'\n')}finally{await free()}
  })
 })}).listen(door)
}else{
 const reach=()=>new Promise(r=>{const c=connect(door,()=>r(c));c.on('error',()=>r(undefined))})
 let c=await reach()
 if(args[0]==='--stop'){if(c){c.write('{"stop":true}\n');for await(const _ of c);}process.exit(0)}
 if(!c){const log=openSync('/tmp/fists-studio.log','a');spawn(process.execPath,[here,'--serve'],{detached:true,stdio:['ignore',log,log],cwd:root}).unref();for(let i=0;i<300&&!c;i++){await new Promise(r=>setTimeout(r,200));c=await reach()}}
 const [out,cols,...asked]=args,W=Number(process.env.W||960),H=Number(process.env.H||540),frames=Number(process.env.FRAMES||3),who=Number(process.env.WHO||0),low=process.env.LOW==='1'
 const shots=asked.map(s=>[JSON.parse(s),frames]),env=process.env
 const t0=Date.now();c.write(JSON.stringify({W,H,who,low,shots,version:Number(env.VERSION||27),ring:Number(env.RING||-1),seed:env.SEED||'1',skill:env.SKILL||'good'})+'\n');let text='';for await(const d of c)text+=d
 const got=JSON.parse(text);for(const l of got.log??[])console.log(l);if(got.error){console.log('FAILED',got.error);process.exit(1)}
 if(process.env.EACH){mkdirSync(process.env.EACH,{recursive:true});got.shots.forEach((q,i)=>writeFileSync(`${process.env.EACH}/${String(i).padStart(2,'0')}.jpg`,Buffer.from(q.png,'base64')))}
 // Put the sheet together without a second browser.
 writeFileSync('/tmp/fists-sheet.json',JSON.stringify({out:resolve(out),cols:Math.min(+cols,shots.length),W,H,crop:(env.CROP||'0,0,1,1').split(',').map(Number),shots:got.shots.map(q=>q.png)}))
 const {spawnSync}=await import('node:child_process'),r=spawnSync('python3',['-I','-c',`import json,io,base64
from PIL import Image
d=json.load(open('/tmp/fists-sheet.json'));n=len(d['shots']);c=d['cols'];x,y,w,h=d['crop'];W,H=round(d['W']*w),round(d['H']*h);S=Image.new('RGB',(W*c,H*-(-n//c)))
for i,s in enumerate(d['shots']):
 q=Image.open(io.BytesIO(base64.b64decode(s))).convert('RGB');X,Y=round(x*d['W']),round(y*d['H']);S.paste(q.crop((X,Y,X+W,Y+H)),(i%c*W,i//c*H))
S.save(d['out'],quality=93)`],{encoding:'utf8'});if(r.status)console.log(r.stderr)
 console.log(got.shots.map(q=>[q.tick,q.air.toFixed(2),q.far.toFixed(1),q.ms].join('/')).join(' · '),'·',((Date.now()-t0)/1000).toFixed(1)+' s')
}
