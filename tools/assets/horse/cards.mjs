// Horses in the distance: the game's own horse and rider, drawn from twelve
// sides in each beat of the walk, trot and canter, with the way each point
// faces, so that a card can take the light of any venue.
// node tools/assets/horse/cards.mjs OUT_DIR   (needs the dev server, BASE)
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
const out=process.argv[2]??'cards';mkdirSync(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:320,height:180}});p.setDefaultTimeout(1500000)
 p.on('pageerror',e=>console.log('PAGE',e.message));p.on('console',m=>{if(m.type()!=='debug')console.log(m.text().slice(0,300))})
 await p.route('**/ride.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://127.0.0.1:5173/')+'ride.html?graphics=gl')
 const {colour,facing,sheet}=await p.evaluate(async()=>{
  const T=await import('/tools/assets/horse/three.ts')
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts'),{tracks,visit}=await import('/content/circuit.ts'),{schooling}=await import('/content/courses.ts')
  const {pair}=await import('/web/pair.ts'),{withLite}=await import('/web/lite.ts'),{withDetail}=await import('/web/mesh.ts')
  const view=await gameView(document.querySelector('canvas')),r=view.r
  const model=(await new T.GLTFLoader().loadAsync('/horse/body-lite.glb').then(withLite)).scene
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer()),rides=await (await fetch('/rounds.json')).json()
  const course=tracks.find(t=>t.id===schooling.id),data=rides.find(q=>q.id==='balanced');data.c=course;data.version=14
  const run=new Run(wasm,course,0,data.help,0,0,data)
  // Ticks of one full stride in each gait of the recorded round.
  const beats=[[0,0,1],[80,127.1,8],[240,87,8],[446,75,8]],frames=beats.flatMap(([from,long,n])=>Array.from({length:n},(_,i)=>Math.round(from+i*long/n)))
  const sides=12,w=136,h=112,wide=3.4,high=2.8,low=-.06,cols=30,mounts=[0,3],rows=Math.ceil(frames.length*sides*mounts.length/cols),W=cols*w,H=rows*h
  const A=new Uint8ClampedArray(W*H*4),B=new Uint8ClampedArray(W*H*4)
  const target=new T.WebGLRenderTarget(w,h,{type:T.FloatType,samples:4}),sc=new T.Scene(),cam=new T.OrthographicCamera(-wide/2,wide/2,high+low,low,.1,30)
  const soft=new T.AmbientLight(0xffffff,Math.PI),key=new T.DirectionalLight(0xffffff,Math.PI);sc.add(soft,key,key.target)
  r.setClearColor(0,0);r.toneMapping=T.NoToneMapping
  const grab=()=>{r.setRenderTarget(target);r.clear();r.render(sc,cam);const d=new Float32Array(w*h*4);r.readRenderTargetPixels(target,0,0,w,h,d);r.setRenderTarget(null);return d}
  let cell=0
  for(const mount of mounts){
   const actor=withDetail(true,()=>pair(model,mount%3,0,true,{...visit(course,1,mount,false,false)}));sc.add(actor.root)
   for(const [f,tick] of frames.entries()){
    run.seek(tick);const s=run.s.slice();s[1]=s[2]=s[3]=s[33]=0
    actor.rider.visible=f>0
    actor.pose(s,s[0]/120,0,Infinity,false,run.prepared,run.leanAt(s),run.lookAt())
    for(let k=0;k<sides;k++,cell++){
     // Counted round from the front, towards the left hand of the picture.
     const a=Math.PI+k*Math.PI/6,eye=new T.Vector3(Math.sin(a),.05,Math.cos(a)).normalize(),right=new T.Vector3(Math.cos(a),0,-Math.sin(a)),up=new T.Vector3().crossVectors(eye,right)
     cam.position.copy(eye).multiplyScalar(12);cam.up.set(0,1,0);cam.lookAt(0,0,0);cam.updateMatrixWorld()
     soft.intensity=Math.PI;key.intensity=0;const base=grab()
     soft.intensity=0;key.intensity=Math.PI
     const lit=[right,right.clone().negate(),up,up.clone().negate(),eye].map(d=>{key.position.copy(d).multiplyScalar(10);key.target.position.set(0,0,0);return grab()})
     for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const i=((h-1-y)*w+x)*4,o=((Math.floor(cell/cols)*h+y)*W+cell%cols*w+x)*4,alpha=base[i+3]
      if(alpha<.02)continue
      const g=q=>Math.max(0,q[i]*.3+q[i+1]*.6+q[i+2]*.1),n=[g(lit[0])-g(lit[1]),g(lit[2])-g(lit[3]),g(lit[4])+1e-4],l=Math.hypot(...n)
      for(let c=0;c<3;c++)A[o+c]=255*Math.pow(Math.min(1,Math.max(0,base[i+c]/alpha)),1/2.2);A[o+3]=255*Math.min(1,alpha)
      B[o]=127.5+127.5*n[0]/l;B[o+1]=127.5+127.5*n[1]/l;B[o+2]=127.5+127.5*n[2]/l;B[o+3]=255
     }
    }
    console.log(mount,f)
   }
   sc.remove(actor.root)
  }
  const png=d=>{const c=document.createElement('canvas');c.width=W;c.height=H;c.getContext('2d').putImageData(new ImageData(d,W,H),0,0);return c.toDataURL('image/png').split(',')[1]}
  return {colour:png(A),facing:png(B),sheet:{W,H,w,h,wide,high,low,cols,sides,frames:frames.length}}
 })
 writeFileSync(out+'/horses.png',Buffer.from(colour,'base64'));writeFileSync(out+'/horses-n.png',Buffer.from(facing,'base64'));console.log(JSON.stringify(sheet))
}finally{await browser.close()}
