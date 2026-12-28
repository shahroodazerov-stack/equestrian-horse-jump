// Photograph saddlery and clothes on the pair in canter, without a venue.
//   node tools/shoot/kit.mjs OUT.jpg COLS "light:view[:field=value]..." ...
// light low high cloud night. Views stand in kit-page.ts: whole follow saddle cantle pommel seat girth iron
// bridle bit poll face breast hands legs hind jacket chest back flank thigh, from the saddle eyes fists sleeve, or x,y,z,x,y,z,fov (ahead, up, off side).
// Fields belong to the horse, with r. in front to the rider: leather=black, r.jacket=101f3d. Also tick=, mode=, mount=,
// hide=REGEX for meshes that are left out. WHO=0 to 5, LOW=1, W=, H=, FRAMES=, EACH=dir keeps single pictures,
// BONES=FILE writes the matrices of the rider's joints in each picture.
// over=.5 shows the pair in the air, from take-off (0) to landing (1); the lens rises with the rider's seat.
// moment=greet,1.2 shows a moment of the rider's own (web/people/ride-moments.ts) after so many seconds; ,NTH,SIDE may follow.
// friend=NAME shows one of the others at the prize-giving, as light as they are drawn there, for example friend=Robin Sample.
// It serves itself and keeps the page: `node tools/shoot/kit.mjs --stop` ends that.
import {chromium} from 'playwright'
import {createServer as listen,connect} from 'node:net'
import {spawn} from 'node:child_process'
import {mkdirSync,openSync,writeFileSync,rmSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {dirname,resolve} from 'node:path'
const here=fileURLToPath(import.meta.url),root=resolve(dirname(here),'../..'),door='/tmp/kit-studio.sock',args=process.argv.slice(2)
if(args[0]==='--serve'){
 const {createServer}=await import('vite'),{fasterThree}=await import('../three/patch.ts'),{take}=await import('./lock.mjs')
 const vite=await createServer({root,configFile:false,plugins:[fasterThree()],server:{port:5196,strictPort:false,host:'127.0.0.1',hmr:false},logLevel:'error',cacheDir:'/tmp/kit-vite'});await vite.listen()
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
    const next=[job.W,job.H,job.who,job.low].join()
    if(!page||changed||key!==next){
     if(changed)vite.moduleGraph.invalidateAll();changed=false
     await page?.close();page=await browser.newPage({viewport:{width:job.W,height:job.H}});page.setDefaultTimeout(400000);key=''
     await page.route('**/kit.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><body style="margin:0"><canvas></canvas>'}))
     await page.goto(base+'kit.html');page.on('pageerror',e=>log.push('PAGE '+e.message));page.on('console',m=>{if(m.type()!=='debug'&&!/vite|ReadPixels/.test(m.text()))log.push(m.type()+' '+m.text().slice(0,1800))})
     await page.evaluate(async([W,H,who,low])=>{const {open}=await import('/tools/shoot/kit-page.ts');window.shoot=await open(W,H,who,low)},[job.W,job.H,job.who,job.low]);key=next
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
 if(!c){const log=openSync('/tmp/kit-studio.log','a');spawn(process.execPath,[here,'--serve'],{detached:true,stdio:['ignore',log,log],cwd:root}).unref();for(let i=0;i<300&&!c;i++){await new Promise(r=>setTimeout(r,200));c=await reach()}}
 const [out,cols,...asked]=args,W=Number(process.env.W||760),H=Number(process.env.H||570),frames=Number(process.env.FRAMES||4),who=Number(process.env.WHO||0),low=process.env.LOW==='1'
 const shots=asked.map(s=>{
  const [light,view,...rest]=s.split(':'),o={tick:500,frames,mode:0,mount:0,horse:{},rider:{}}
  for(const q of rest){const i=q.indexOf('='),k=q.slice(0,i),v=q.slice(i+1),value=/^[0-9a-f]{6}$/.test(v)?'#'+v:v;if(k==='tick'||k==='mode'||k==='mount')o[k]=+v;else if(k==='hide')o.hide=v;else if(k==='over')o.over=+v;else if(k==='moment')o.moment=v.split(',');else if(k.startsWith('r.'))o.rider[k.slice(2)]=k==='r.number'?+v:value;else o.horse[k]=value}
  return [light,/^-?[\d.]+,/.test(view)?view.split(',').map(Number):view,o]
 })
 const t0=Date.now();c.write(JSON.stringify({W,H,who,low,shots})+'\n');let text='';for await(const d of c)text+=d
 const got=JSON.parse(text);for(const l of got.log??[])console.log(l);if(got.error){console.log('FAILED',got.error);process.exit(1)}
 if(process.env.BONES)writeFileSync(process.env.BONES,JSON.stringify(got.shots.map(q=>q.bones)))
 if(process.env.EACH){mkdirSync(process.env.EACH,{recursive:true});got.shots.forEach((q,i)=>writeFileSync(`${process.env.EACH}/${asked[i].split(':').slice(0,2).join('-').replaceAll(',','_')}.jpg`,Buffer.from(q.png,'base64')))}
 // Put the sheet together without a second browser.
 writeFileSync('/tmp/kit-sheet.json',JSON.stringify({out:resolve(out),cols:Math.min(+cols,shots.length),W,H,shots:got.shots.map(q=>q.png)}))
 const {spawnSync}=await import('node:child_process'),r=spawnSync('python3',['-I','-c',`import json,io,base64
from PIL import Image
d=json.load(open('/tmp/kit-sheet.json'));n=len(d['shots']);c=d['cols'];S=Image.new('RGB',(d['W']*c,d['H']*-(-n//c)))
for i,s in enumerate(d['shots']):S.paste(Image.open(io.BytesIO(base64.b64decode(s))).convert('RGB'),(i%c*d['W'],i//c*d['H']))
S.save(d['out'],quality=93)`],{encoding:'utf8'});if(r.status)console.log(r.stderr)
 console.log(asked.map((a,i)=>a+' '+got.shots[i].ms).join(' · '),'·',((Date.now()-t0)/1000).toFixed(1)+' s')
}
