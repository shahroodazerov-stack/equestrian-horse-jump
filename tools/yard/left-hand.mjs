// The left hand over a whole piece of work, in the real game: first strokes, he dozes, one stops
// and he wakes, the other side. In every picture in which one sees it, it holds the strap, or its palm and
// at least three finger tips lie on his skin, or it is on its way. Fails if it waits in the air or goes out like a lamp.
//   BASE=http://127.0.0.1:5183/ flock /tmp/render.lock node tools/yard/left-hand.mjs     (about a minute; LOG=1 prints every state)
import {chromium} from 'playwright'
const W=960,H=540,base=process.env.BASE||'http://127.0.0.1:5183/',near=Number(process.env.NEAR||6),way=1
const browser=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
let bad=0
try{
 const c=await browser.newContext({viewport:{width:W,height:H}}),p=await c.newPage();p.setDefaultTimeout(240000);p.on('pageerror',e=>{console.log('PAGE',e.stack?.slice(0,900));process.exitCode=1});p.on('console',m=>{if(m.type()==='log'&&process.env.LOG)console.log(m.text())})
 await p.routeWebSocket(/./,()=>{})
 await p.addInitScript(q=>{
  localStorage.setItem('athens-04',JSON.stringify({...JSON.parse(localStorage.getItem('athens-04')||'{}'),quality:q}))
  const real=requestAnimationFrame.bind(window),clock=performance.now.bind(performance);let mine=0,held=false,queue=[]
  performance.setResourceTimingBufferSize(5000);performance.now=()=>held?mine:clock();window.requestAnimationFrame=f=>{if(!held)return real(f);queue.push(f);return queue.length}
  window.hold=()=>{mine=clock();held=true};window.tick=ms=>{mine+=ms;const q=queue;queue=[];for(const f of q)f(mine)}
 },Number(process.env.Q||0))
 await p.goto(base);await p.waitForSelector('body:not(.coming) .home');await p.evaluate(()=>window.hold());await p.waitForTimeout(150)
 await p.evaluate(async()=>{const own=f=>performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.split('?')[0].endsWith(f))??f;window.y=await import(own('/web/yard/pages/yard.ts'));window.s=(await import(own('/web/app/state.ts'))).app;window.reads=(await import('/tools/yard/left-hand-page.ts')).reads;window.seen=[];window.clock_=0;window.part='';window.each=3})
 const act=a=>p.evaluate(a=>{let b=document.querySelector(`[data-act="${a}"]`);if(!b){b=document.createElement('button');b.dataset.act=a;(document.querySelector('.home nav')??document.querySelector('#ui').firstElementChild).append(b)}b.click()},a)
 const run=async sec=>{const n=Math.max(1,Math.round(sec*30));for(let i=0;i<n;i+=10)await p.evaluate(k=>{for(let i=0;i<k;i++){s.lastView=1e15;tick(1000/30);clock_+=1/30;const w=y.peek().made?.work;if(w?.kind==='groom'&&w.scene.hand){const g=w.scene,vis=g.hand.left.group.visible,was=seen[seen.length-1];if(Math.round(clock_*30)%each===0||(was&&was.shown!==vis)||(vis&&g.hand.other.on<.98)){const horse=y.peek().made.horse.horse;seen.push({t:clock_,part_:part,...reads(g,y.peek().made.set.camera,horse)})}else if(was)seen.push({...was,t:clock_,same:true})}}s.lastView=0},Math.min(10,n-i))}
 await act('stable');for(const t=Date.now();;){if(await p.evaluate(()=>{tick(1);return y.peek().showing}))break;await p.waitForTimeout(60);if(Date.now()-t>200000)throw Error('the yard stays dark')}
 await run(1);await act('yard-do-groom')
 const part=n=>p.evaluate(n=>{window.part=n},n),move=(x,y)=>p.mouse.move(x*W,y*H),mirror=x=>x
 const strokes=async(x,y,x2,y2,n)=>{for(let j=0;j<n;j++){await move(x,y+j%5*.05);await run(.05);await p.mouse.down();for(let i=1;i<=8;i++){await move(x+(x2-x)*i/8,y+j%5*.05+(y2-y)*i/8);await run(.09)}await p.mouse.up();await run(.12)}}
 await part('first');await run(1);await strokes(.40,.33,.62,.44,1);await move(.75,.60);await run(1.2);await strokes(.40,.33,.62,.44,5);await move(.75,.60);await run(.8)
 await part('dozes');await strokes(.40,.33,.62,.44,8);await move(.75,.60);await run(3);await strokes(.45,.40,.70,.52,5)
 await part('wakes');await run(6);await move(.55,.45);await run(2)
 await part('low');await strokes(.50,.60,.72,.70,4);await run(2)
 await part('other');await act('yard-side');await run(3);await strokes(.60,.33,.38,.44,8);await move(.25,.60);await run(3)
 const all=await p.evaluate(()=>seen);let was,air=0,longest=0;const sums={}
 for(const q of all){
  const sum=sums[q.part_]??={pictures:0,seen:0,strap:0,lies:0,way:0,bad:0,pop:0,palm:[],tips:[]};sum.pictures++
  if(was&&was.shown&&!q.shown&&was.part>.02){sum.pop++;bad++;console.log('goes out in the picture',q.t.toFixed(2),was.part.toFixed(2),was.at.map(v=>v.toFixed(2)).join('/'))}
  if(was&&!was.shown&&q.shown&&q.part>.10){sum.pop++;bad++;console.log('is there at once',q.t.toFixed(2),q.part.toFixed(2))}
  was=q;if(!q.shown||q.part<.02){air=0;continue}
  sum.seen++;const lies=q.palm<near&&q.tips.filter(v=>Math.abs(v)<near).length>=3;if(!q.strap){sum.palm.push(q.palm);sum.tips.push(...q.tips.map(Math.abs))}
  sum.turn=(sum.turn??0);if(q.strap){sum.strap++;air=0}else if(lies){sum.lies++;air=0}else{air+=1/30;longest=Math.max(longest,air);if(air>way){sum.bad++;bad++;if(sum.bad%8===1)console.log('in the air',q.t.toFixed(2),q.part_,'on',q.on.toFixed(2),'palm',q.palm.toFixed(1),'tips',q.tips.map(v=>v.toFixed(1)).join(' '),'at',q.at.map(v=>v.toFixed(2)).join('/'))}else sum.way++}
 }
 const mid=(a,k)=>a.length?[...a].sort((x,y)=>x-y)[Math.floor(k*(a.length-1))].toFixed(1):'-'
 for(const [k,v] of Object.entries(sums))console.log(k.padEnd(7),`pictures ${v.pictures} seen ${v.seen} strap ${v.strap} lies ${v.lies} on its way ${v.way} in the air ${v.bad} pops ${v.pop}; palm mm half ${mid(v.palm,.5)} nine of ten ${mid(v.palm,.9)}; tips ${mid(v.tips,.5)} ${mid(v.tips,.9)}`)
 console.log('longest on its way',longest.toFixed(2),'s');if(bad)process.exitCode=1;console.log(bad?'FAILS '+bad:'stands')
}finally{await browser.close()}
