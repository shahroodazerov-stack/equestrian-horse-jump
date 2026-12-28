// HOW EVENLY DOES THE RIDE MOVE? A picture can come right on the beat of the display and still show the ride a few
// centimetres too far. This compares how far the clock of the ride went from one picture to the next with the time between them.
//
//   node tools/cost-even.mjs Paris
import {serve,start} from './shoot/host.mjs'
import {quiet,ride} from './cost/quiet.mjs'
const {vite,base}=await serve(()=>{},5236),browser=await start()
try{const p=await browser.newPage({viewport:{width:1280,height:720}});p.setDefaultTimeout(180000)
await p.addInitScript(quiet);await p.addInitScript(()=>{const r=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>r(t=>{window.beat_=t;window.heard_=performance.now();f(t)})});await p.routeWebSocket(/./,()=>{})
await p.goto(base+'index.html?graphics=gl&menu');await p.waitForSelector('.home')
const place=await p.evaluate(ride,[process.argv[2]??'Paris',3])
const go=setInterval(()=>p.evaluate(()=>{const a=window.app_;if(a.screen==='pause')document.querySelector('[data-act=continue]')?.click();else if(a.run.s[4]<2)for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code:a.cfg.bindings.up,bubbles:true}))}).catch(()=>{}),700)
await p.waitForTimeout(4000)
await p.evaluate(()=>{const a=window.app_,v=a.view,w=v.draw;window.l_=[];v.draw=function(...q){window.l_.push([window.beat_,(a.run.s[0]+a.carry)*1000/120,window.heard_]);return w.apply(this,q)}})
await p.waitForTimeout(8000);clearInterval(go)
const l=await p.evaluate(()=>window.l_),off=[],late=[],step=[];for(let i=1;i<l.length;i++){const d=l[i][0]-l[i-1][0];if(d<=0||d>60)continue;off.push(Math.abs(l[i][1]-l[i-1][1]-d));step.push(d);late.push(l[i][2]-l[i][0])}
const q=(l,f)=>[...l].sort((a,b)=>a-b)[Math.floor(l.length*f)]?.toFixed(2)
console.log(place,`${l.length} pictures, beat ${q(step,.5)} ms; the page hears of it after ${q(late,.1)} to ${q(late,.9)} ms; the ride is off by ${q(off,.5)} ms in the middle, 90 of 100 under ${q(off,.9)}, 99 under ${q(off,.99)}`)
}catch(e){console.log(e.message)}finally{await browser.close();await vite.close();process.exit()}
