// Plays the three scenes with a real mouse, a finger and a pad, without
// drawing, and says what came of it. node tools/shoot/yard-play.mjs
import {chromium} from 'playwright'
import {strict as assert} from 'node:assert'
const W=960,H=540,base=process.env.BASE||'http://127.0.0.1:5182/'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
try{
 const context=await browser.newContext({viewport:{width:W,height:H},hasTouch:true}),p=await context.newPage(),wire=await context.newCDPSession(p)
 p.setDefaultTimeout(300000);p.on('pageerror',e=>{console.log('PAGE',e.message);process.exitCode=1})
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,600))})
 await p.routeWebSocket(/./,()=>{})
 await p.goto(base+'tools/shoot/play.html?still=1&low=1&coat=bay&scene=groom');await p.waitForFunction(()=>window.yard?.name)
 let clock=await p.evaluate(()=>performance.now())
 const run=(seconds,rate=60)=>p.evaluate(([c,s,r])=>{for(let i=1;i<=s*r;i++)window.yard.frame(c+i*1000/r);return c+s*1000},[clock,seconds,rate]).then(c=>{clock=c})
 const read=()=>p.evaluate(()=>({deed:window.yard.deed,said:[...window.yard.said],hand:{...window.yard.hand},cost:window.yard.cost}))
 const short=o=>JSON.stringify(o,(_,v)=>typeof v==='number'?+v.toFixed(3):v)
 const px=v=>Math.round((v+1)/2*W),py=v=>Math.round((1-v)/2*H)
 // Mouse: eight strokes over neck and shoulder, at sixty pictures a second.
 // Then the same for a new horse at twenty.
 const front=d=>['neck','withers','shoulder'].reduce((n,k)=>n+d.clean[k],0)/3,cleaned=[]
 for(const rate of [60,20]){
  await p.evaluate(()=>window.yard.show('groom'));await run(.5,rate);const before=front((await read()).deed)
  for(let n=0;n<8;n++){await p.mouse.move(px(-.05),py(.35-.06*n));await run(.05,rate);await p.mouse.down();for(let k=1;k<=8;k++){await p.mouse.move(px(-.05+.06*k),py(.35-.06*n-.03*k));await run(.1,rate)}await p.mouse.up();await run(.2,rate)}
  const mouse=await read();cleaned.push(front(mouse.deed)-before);console.log('groom, mouse, '+rate+' a second',short(mouse));assert(!mouse.hand.down)
 }
 console.log('cleaned',cleaned.map(x=>x.toFixed(3)));assert(cleaned[0]>.02,'eight strokes clean something');assert(Math.abs(cleaned[0]-cleaned[1])<.25*cleaned[0],'as much on a slow machine')
 // A finger does the same farther forward, where the mouse has not been.
 const first=await read()
 for(let n=0;n<4;n++){const at=k=>[{x:px(-.60+.06*k),y:py(.10-.12*n-.03*k)}];await wire.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:at(0)});for(let k=1;k<=8;k++){await wire.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:at(k)});await run(.1)}
  if(n===1){await p.waitForTimeout(120);const h=(await read()).hand;assert(h.down&&h.on,'a finger presses');assert(Math.abs(h.x-(-.60+.48))<.02,'and is where it is')}
  await wire.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await run(.2)}
 const touch=await read();console.log('groom, finger',short(touch));assert(!touch.hand.down);console.log('cleaned',(front(touch.deed)-front(first.deed)).toFixed(3));assert(front(touch.deed)>front(first.deed),'a finger cleans too')
 // Leading with a pad: trigger held, stick a little up, let go when it stares.
 await p.evaluate(()=>{window.pad={connected:true,axes:[0,0],buttons:Array.from({length:17},()=>({value:0,pressed:false}))};navigator.getGamepads=()=>[window.pad]})
 await p.evaluate(()=>window.yard.show('lead'));let n=0
 for(;n<90;n++){const s=await p.evaluate(()=>window.yard.state);if(s.phase==='gone')break;await p.evaluate(s=>{window.pad.buttons[7].value=s.fright?0:1},s);await run(.5)}
 const pad=await read();console.log('lead, pad',n/2+' s',short(pad));assert(n<90,'the horse gets to the field')
 // Feeding with the mouse at 30 pictures a second.
 await p.evaluate(()=>{navigator.getGamepads=()=>[];return window.yard.show('feed')});await run(.5,30)
 for(const k of ['hay','hay','oats','balancer']){
  const [a,b]=await p.evaluate(k=>{const g=window.yard.scene;return [g.screen(g.spots[k].clone()),g.screen(g.spots.manger.clone())]},k)
  await p.mouse.move(px(a[0]),py(a[1]));await run(.3,30);await p.mouse.down();await run(.2,30);for(let i=1;i<=6;i++){await p.mouse.move(px(a[0]+(b[0]-a[0])*i/6),py(a[1]+(b[1]-a[1])*i/6));await run(.12,30)}await run(.4,30);await p.mouse.up();await run(.4,30)
 }
 await run(12,30);const fed=await read();console.log('feed, mouse',short(fed))
}finally{await browser.close()}
