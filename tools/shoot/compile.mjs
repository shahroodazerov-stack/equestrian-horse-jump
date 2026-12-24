// Do the shaders of horse, rider and tack compile, and those of the pass that follows the
// limbs? Draws nothing, so it needs no render lock and takes seconds. The tests in Node
// never see a shader.
//   node tools/shoot/compile.mjs
import {listen,page,serve,start} from './host.mjs'
const {vite,base}=await serve(text=>console.log(text),5297),browser=await start()
try{
 const p=await browser.newPage({viewport:{width:64,height:64}})
 p.setDefaultTimeout(180000);listen(p,text=>{if(!/websocket/i.test(text))console.log(text)})
 await p.route('**/ride.html*',r=>r.fulfill({contentType:'text/html',body:page('<canvas></canvas>')}))
 await p.goto(base+'ride.html?graphics=gl')
 const {programs,bad}=await p.evaluate(async()=>(await import('/tools/shoot/compile-page.ts')).compile(document.querySelector('canvas')))
 for(const text of bad)console.log(text)
 console.log(programs+' programs, '+(bad.length?bad.length+' with errors':'all of them compile'))
 process.exitCode=bad.length?1:0
}finally{await browser.close();await vite.close()}
