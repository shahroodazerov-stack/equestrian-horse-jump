// How high the ears of a horse go on the page of the box, for each way it greets
// you and for three hands. The name has to stay above all of them.
//   BASE=http://127.0.0.1:5182/ W=1920 H=1080 flock /tmp/render.lock node tools/yard/heads.mjs
import {chromium} from 'playwright'
const base=process.env.BASE||'http://127.0.0.1:5182/',W=+(process.env.W||1280),H=+(process.env.H||720)
const browser=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
try{
 const p=await (await browser.newContext({viewport:{width:W,height:H}})).newPage();await p.routeWebSocket(/./,()=>{})
 p.on('pageerror',e=>console.log(e.stack?.slice(0,600)))
 await p.addInitScript(()=>localStorage.setItem('athens-04',JSON.stringify({quality:1})))
 await p.goto(base);await p.waitForSelector('body:not(.coming) .home')
 await p.evaluate(async()=>{const own=f=>performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.split('?')[0].endsWith(f))??f;window.y=await import(own('/web/yard/pages/yard.ts'));window.s=(await import(own('/web/app/state.ts'))).app;window.T=await import(own('/web/mesh.ts'));const b=document.createElement('button');b.dataset.act='yard';document.querySelector('.home nav').append(b);b.click()})
 await p.waitForFunction(()=>y.peek().showing,null,{timeout:60000})
 console.log(await p.evaluate(()=>{
  const m=y.peek().made,out=[],real=m.show;window.requestAnimationFrame=()=>0;let g;m.show=(q,w)=>{g=q;real(q,w)}
  const h1=document.querySelector('h1').getBoundingClientRect();out.push(['name',h1.top/innerHeight,h1.bottom/innerHeight,h1.right/innerWidth,'row',document.querySelector('footer').getBoundingClientRect().top/innerHeight].join(' '))
  document.querySelector('[data-act=yard-box1]').click()
  return new Promise(done=>setTimeout(()=>{
   for(const way of ['in','back'])for(const door of ['comes','looks','waits','turns'])for(const how of ['none','high','side']){
    real({...g,mood:{...g.mood,manner:{...g.mood.manner,door}}},way);let top=9,when=0,left=9,right=-9,base=0
    for(let i=0;i<420;i++){
     const t=i/30,hand=how==='none'?{x:0,y:0,on:false,down:false}:how==='high'?{x:-.35+.1*Math.sin(t*2),y:.75,on:t>2,down:false}:{x:.8*Math.sin(t*1.3),y:.2,on:t>2,down:false}
     m.step(1/30,hand,false);if(i===2)m.lens
     if(!m.settled)continue
     const c=m.set.camera,p=m.meet.pose
     for(const z of [-.095,.095]){const v=c.position.clone().set(1.15,2.215,z).applyMatrix4(p.head).applyMatrix4(p.root).project(c),yy=.5-v.y/2;if(yy<top){top=yy;when=t}left=Math.min(left,.5+v.x/2);right=Math.max(right,.5+v.x/2)}
    }
    const b=m.spot('feed');out.push([way,door,how,'top',top.toFixed(3),'at',when.toFixed(1),'x',left.toFixed(2),right.toFixed(2),'bucket',(b.y+b.h/2).toFixed(3)].join(' '))
   }
   done(out.join('\n'))
  },900))
 }))
}finally{await browser.close()}
