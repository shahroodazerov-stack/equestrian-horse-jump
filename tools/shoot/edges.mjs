// How clean is the outline of horse and rider while they move? Draws a moment of
// a ride as the film does, frame after frame, then the same moment four times as
// large and scaled down, which is how it would look with 64 samples a pixel.
//   node tools/shoot/edges.mjs OUT_DIR '{"site":5,"cam":3,"near":[3,4]}' ...
// Words of a view are in Reel in strip-page.ts. FRAMES=4 takes so many pictures of
// the ride and a truth for each. PASSES=settle,shutter also writes the picture after
// these passes, and settle-pair is the share of the pair in each pixel.
// edges.py OUT_DIR reads the pictures and prints the steps along the outline.
import {mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {listen,page,serve,start} from './host.mjs'
import {heldByCaller,take} from './lock.mjs'
const [out='edges',...views]=process.argv.slice(2),mine=heldByCaller(),frames=Number(process.env.FRAMES||1)
const passes=[...new Set(['settle',...(process.env.PASSES||'').split(',').filter(Boolean)])]
const alone=async act=>{const free=mine?()=>{}:await take(()=>console.log('waiting for the render lock'));try{return await act()}finally{await free()}}
mkdirSync(out,{recursive:true})
const {vite,base}=await serve(text=>console.log(text),5293),browser=await start()
try{
 const p=await browser.newPage({viewport:{width:Number(process.env.W||854),height:Number(process.env.H||480)}})
 p.setDefaultTimeout(600000);listen(p,text=>{if(!/websocket|feature\.ts/i.test(text))console.log(text)})
 await p.route('**/ride.html*',r=>r.fulfill({contentType:'text/html',body:page('<canvas></canvas>')}))
 await p.goto(base+'ride.html?graphics=gl')
 await alone(()=>p.evaluate(async()=>{await (await import('/tools/shoot/edges-page.ts')).open(document.querySelector('canvas'))}))
 for(const [i,view] of views.entries())for(let k=0;k<frames;k++)await alone(async()=>{
  // {"sheet":"halt.jpg",...} is a sheet as strip.mjs draws it, in the same browser.
  const sheet=JSON.parse(view).sheet
  if(sheet){if(!k){writeFileSync(join(out,sheet),Buffer.from(await p.evaluate(async o=>(await window.film(o)).jpg,JSON.parse(view)),'base64'));console.log(sheet)}return}
  // {"crawl":"paris",...} is FRAMES pictures after each other and the truth of each, for crawl.py.
  // "patch":[[pass, old, new]] tries other words in a shader, "truth":false leaves the truth out,
  // "fine":2 draws it only twice as large, which takes a quarter of the time.
  const crawl=JSON.parse(view).crawl
  if(crawl){
   if(k)return
   const m=await p.evaluate(async([o,n])=>window.crawl(o,n),[{lead:9,every:4,...JSON.parse(view)},frames]),save=(what,png)=>writeFileSync(join(out,crawl+'-'+what+'.png'),Buffer.from(png,'base64'))
   m.out.forEach((q,i)=>save('game'+i,q));m.truth.forEach((q,i)=>save('truth'+i,q));save('pair',m.pair);console.log(crawl);return
  }
  const o={lead:9,every:4,...JSON.parse(view)},name=[o.site,o.cam,i,k].join('-')
  const m=await p.evaluate(async([o,k,passes])=>{const a=k?await window.next(passes):await window.moment(o,passes);a.truth=window.truth(4);return a},[o,k,passes])
  const save=(what,png)=>writeFileSync(join(out,name+'-'+what+'.png'),Buffer.from(png,'base64'))
  save('game',m.game);save('truth',m.truth);for(const [q,png] of Object.entries(m.looks))save(q,png)
  console.log(name)
 })
}finally{await browser.close();await vite.close()}
