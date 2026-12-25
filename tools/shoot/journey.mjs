// The way of a player through the real game, page by page, with the clock held: what is
// drawn is what a machine with a graphics card shows, however long it takes here.
//   node tools/shoot/journey.mjs FOLDER [port] &     starts it and waits for steps
//   curl -s 127.0.0.1:5296 --data-binary $'open=fresh\nrun=2\nshot=barn'
// Steps, one a line:
//   open=fresh or open=known     the page anew, as somebody who was never here, or was
//   open=FILE.json               the same with a career that `save` has kept, from any port
//   save=FILE.json               keeps everything the game has stored
//   run=SEC                      time goes by, 30 steps a second, nothing is drawn
//   until=EXPRESSION             the same until it is true, a minute at most
//   film=SEC/EVERY/NAME          a picture every so many seconds
//   reel=SEC/TICKS/NAME          every so many thirtieths of a second, one draw each, for movement
//   shot=NAME, act=ACTION, key=Enter, real=MS, eval=EXPRESSION
//   size=1280x720                for the pictures that follow
//   patch=FILE|OLD|NEW           before open: shows a line that belongs to somebody else as it
//                                would be, without a change on the disk
//   pilot=good                   who rides (tools/riding/players.ts), good:7 with other dice, good:clear until a round is clear, pilot= for nobody
// `app` is the state of the game in every expression. The lens and the horse are written
// down in each step, drawn or not: FOLDER/trace.json. journey.py says where the cuts lie.
// The browser stays. Only steps that draw take the render lock.
import {createServer} from 'node:http'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {serve,start} from './host.mjs'
import {take} from './lock.mjs'
const [out,port='5296']=process.argv.slice(2),W=Number(process.env.W||640),H=Number(process.env.H||360)
mkdirSync(out,{recursive:true})
const {vite,base}=await serve(text=>console.log(text),5297),browser=await start()
let p,shots=[],trace=[],size={width:W,height:H},patches=[]
async function open(how){
 const fresh=how==='fresh',kept=how.endsWith('.json')?JSON.parse(readFileSync(how,'utf8')):undefined
 for(const o of kept?.origins??[])o.origin=new URL(base).origin
 await p?.context().close();shots=[];trace=[]
 const c=await browser.newContext({viewport:size,...(kept?{storageState:kept}:{})});p=await c.newPage();p.setDefaultTimeout(600000)
 p.on('pageerror',e=>say('PAGE '+(e.stack??e.message).slice(0,600)));p.on('console',m=>{if(/ dice |nobody clear/.test(m.text()))say(m.text());if(m.type()==='error'&&!/websocket|vite/i.test(m.text()))say('error '+m.text().slice(0,400))})
 await p.routeWebSocket(/./,()=>{})
 for(const file of new Set(patches.map(q=>q[0])))await p.route(u=>u.pathname==='/'+file,async r=>{
  const got=await r.fetch();let body=await got.text()
  for(const [f,old,neu] of patches)if(f===file){if(!body.includes(old))say('not there: '+old);body=body.replace(old,neu)}
  await r.fulfill({response:got,body})
 })
 await p.addInitScript(([fresh,q])=>{
  if(!fresh)localStorage.setItem('last-stride-first','1')
  if(q)localStorage.setItem('athens-04',JSON.stringify({quality:q}));if(fresh&&q)localStorage.setItem('last-stride-first','0')
  // The game leaves a good deal out where it finds no graphics card.
  for(const K of [WebGL2RenderingContext,WebGLRenderingContext]){const get=K.prototype.getParameter;K.prototype.getParameter=function(n){return n===37446||n===7937?'A graphics card':get.call(this,n)}}
  const real=requestAnimationFrame.bind(window),clock=performance.now.bind(performance);let mine=0,held=false,queue=[]
  performance.now=()=>held?mine:clock();window.requestAnimationFrame=f=>{if(!held)return real(f);queue.push(f);return queue.length}
  window.hold=()=>{if(!held){mine=clock();held=true}};window.tick=ms=>{mine+=ms;const q=queue;queue=[];for(const f of q)f(mine)}
  window.stage=async()=>{
   const own=f=>performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.split('?')[0].endsWith(f))??f
   const {app}=await import(own('/web/app/state.ts'));window.app=app;window.input=(await import(own('/web/app/input.ts'))).input
   const v=app.view,lend=v.lend,draw=v.draw,render=v.r.render,photo=v.photograph;let eye,said
   window.trace=[];window.quiet=false
   v.r.render=function(...a){if(!window.quiet)render.apply(this,a)}
   v.lend=(e,...m)=>{eye=e;lend(e,...m)}
   v.draw=(s,...m)=>{draw(s,...m);const c=eye??v.camera,e=c.matrixWorld.elements;said={at:[e[12],e[13],e[14]],to:[-e[8],-e[9],-e[10]],fov:c.fov,horse:[s[1],s[33]+s[17],-s[2],s[3]],lent:!!eye}}
   v.photograph=(e,...m)=>{photo(e,...m);const q=e.matrixWorld.elements;said={at:[q[12],q[13],q[14]],to:[-q[8],-q[9],-q[10]],fov:e.fov}}
   // One step of a thirtieth of a second.
   window.go=async(n,quiet)=>{window.quiet=quiet;for(let i=0;i<n;i++){said=undefined;app.lastDisplay=performance.now();window.tick(1000/30);const s=app.run?.s;window.trace.push({t:performance.now(),screen:app.screen,cam:app.cam,tick:s?.[0],...said});if(!quiet||i%8===7){const g=v.r.getContext();if(!quiet)g.finish();await new Promise(r=>setTimeout(r,0))}}window.quiet=false;return window.trace.splice(0)}
   // near, near:7 with other dice, near:clear with the first dice that bring this very round home clear.
   window.pilot=async said=>{
    const {input}=window;input.own??=input.read;if(!said){input.read=input.own;return}
    const [name,dice='1']=said.split(':'),{Rider,skills}=await import('/tools/riding/players.ts'),{coreOf}=await import(own('/web/riding-core.ts')),{helpNow}=await import(own('/web/interface/aids.ts'));let run,rider
    const clear=()=>{
     const help=helpNow(run)
     for(let n=1;n<60;n++){
      const q=run.rec,r=new run.constructor(coreOf(run.version),app.course,app.horse,q.help,q.fatigue,q.start,undefined,{version:run.version,mount:q.mount,ground:q.ground,things:q.things,tack:q.tack,built:q.built}),who=new Rider(app.course,skills[name],n);r.quiet=run.quiet;r.follow=run.follow
      while(!r.finished&&r.s[0]<36000&&!r.s[27]&&!r.s[28]){const c=who.ride(r.s);c[6]=help;while(c.length<10)c.push(0);r.step(c)}
      if(r.finished&&!r.rec.result.score){console.log('clear with dice '+n);return n}
     }
     console.log('nobody clear');return 1
    }
    input.read=()=>{if(app.run!==run){run=app.run;rider=new Rider(app.course,skills[name],dice==='clear'?clear():+dice)}return rider.ride(app.run.s)}
   }
  }
 },[fresh,Number(process.env.Q||0)])
 await p.goto(base+'?graphics=gl')
 for(;;){if(await p.evaluate(async()=>!!(await import('/web/app/state.ts')).app.view))break;await p.waitForTimeout(200)}
 await p.evaluate(()=>window.stage())
}
let talk=[];const say=t=>{talk.push(t);console.log(t)}
const go=async(n,quiet)=>{const got=await p.evaluate(([n,q])=>window.go(n,q),[n,quiet]);trace.push(...got);return got.at(-1)}
// Two pictures before the one that counts, so that what gathers over time is there.
async function shot(name){
 await p.evaluate(()=>window.hold())
 const at=await go(3,false);await p.waitForTimeout(60)
 const file=String(shots.length).padStart(3,'0')+'-'+name+'.jpg';await p.screenshot({path:join(out,file),type:'jpeg',quality:92});shots.push({file,name,i:trace.length-1,...at})
}
async function step(line){
 const [k,...rest]=line.split('='),v=rest.join('=')
 if(k==='open')return open(v)
 if(k==='save')return p.context().storageState({path:v,indexedDB:true})
 if(k==='patch'){patches.push(v.split('|'));return}
 if(k==='size'){const [width,height]=v.split('x').map(Number);size={width,height};return p?.setViewportSize(size)}
 if(k==='hold')return p.evaluate(()=>window.hold())
 if(k==='run'){await p.evaluate(()=>window.hold());for(let n=Math.round(+v*30);n>0;n-=60)await go(Math.min(60,n),true);return}
 if(k==='until'){await p.evaluate(()=>window.hold());for(let i=0;i<(+process.env.MOST||1800);i+=6){if(await p.evaluate(v))return;await go(6,true);await p.waitForTimeout(4)}return say('never: '+v)}
 // Something that is built, drawn and compiled in real time.
 if(k==='wait'){for(let i=0;i<1200;i++){if(await p.evaluate(v))return;await p.evaluate(()=>window.go(1,true));await p.waitForTimeout(100)}return say('never: '+v)}
 if(k==='film'){const [sec,every,name='']=v.split('/');for(let t=0;t<+sec-1e-6;t+=+every){await shot(name||'t');const n=Math.round(+every*30)-3;if(n>0)await go(n,true)}return}
 if(k==='reel'){const [sec,every='2',name='r']=v.split('/');await p.evaluate(()=>window.hold());for(let i=0;i<+sec*30/+every;i++){const q=+every-1;if(q)await go(q,true);const at=await go(1,false);const file=String(shots.length).padStart(3,'0')+'-'+name+'.jpg';await p.screenshot({path:join(out,file),type:'jpeg',quality:88});shots.push({file,name,i:trace.length-1,...at})}return}
 if(k==='shot')return shot(v)
 if(k==='act')return p.evaluate(a=>{let b=document.querySelector(`[data-act="${a}"]`);if(!b){b=document.createElement('button');b.dataset.act=a;(document.querySelector('.home nav')??document.querySelector('#ui')).append(b)}b.click()},v)
 if(k==='key')return p.keyboard.press(v)
 if(k==='real')return p.waitForTimeout(+v)
 if(k==='pilot')return p.evaluate(n=>window.pilot(n),v)
 if(k==='eval')return say(JSON.stringify(await p.evaluate(v)))
 if(k==='page')return p.screenshot({path:join(out,v+'.jpg'),type:'jpeg'})
 throw Error('No step '+k)
}
const draws=/^(open|film|reel|shot|wait)/
// One list of steps after the other.
let before=Promise.resolve()
const server=createServer((q,r)=>{
 let text='';q.on('data',d=>text+=d);q.on('end',()=>before=before.then(async()=>{
  talk=[]
  for(const line of text.split('\n').map(l=>l.trim()).filter(Boolean)){
   if(line==='quit'){r.end('bye\n');server.close();await browser.close();await vite.close();process.exit(0)}
   const free=draws.test(line)?await take():undefined,t=Date.now()
   try{await step(line)}catch(e){say('FAILED '+line+' '+e.message.slice(0,500));await free?.();break}
   await free?.();say(line.slice(0,70)+' '+((Date.now()-t)/1000).toFixed(1)+' s')
  }
  writeFileSync(join(out,'trace.json'),JSON.stringify({shots,trace}));r.end(talk.join('\n')+'\n')
 }))
}).listen(Number(port),'127.0.0.1',()=>console.log('ready'))
