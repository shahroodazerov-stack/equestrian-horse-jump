// Has every arena and every country its ground, and do all shaders there compile? Builds one
// place after the other as the game does and looks straight down at a few spots of the way, very
// small. The tests in Node never see a shader. Takes the longer the fewer cores there are.
//   node tools/shoot/places.mjs            all of them
//   node tools/shoot/places.mjs 5 21 shore arenas by number, countries by name
//   node tools/shoot/places.mjs 1/3        the first of three parts, for three at a time with a PORT each
//   LOW=1 node tools/shoot/places.mjs      as the lowest preset builds them
import {listen,page,serve,start} from './host.mjs'
const {vite,base}=await serve(text=>console.log(text),+(process.env.PORT||5298)),browser=await start(),failed=[]
try{
 const p=await browser.newPage({viewport:{width:64,height:36}})
 p.setDefaultTimeout(300000);listen(p,text=>{if(/^PAGE/.test(text))console.log(text)})
 await p.route('**/ride.html*',r=>r.fulfill({contentType:'text/html',body:page('<canvas></canvas>')}))
 await p.goto(base+'ride.html?graphics=gl')
 const {arenas,trails}=await p.evaluate(async()=>(await import('/tools/shoot/places-page.ts')).open(document.querySelector('canvas')))
 const all=[...trails.map((id,n)=>['trail',n,id]).filter(([,n,id])=>trails.indexOf(id)===n),...Array.from({length:arenas},(_,n)=>['arena',n,String(n)])]
 const args=process.argv.slice(2),part=args.find(a=>/^\d+\/\d+$/.test(a)),[k,of]=(part??'1/1').split('/').map(Number),words=args.filter(a=>a!==part),list=(words.length?all.filter(([kind,,id])=>words.some(w=>kind==='arena'?w===id:/\D/.test(w)&&id.includes(w))):all).filter((_,i)=>i%of===k-1)
 if(!list.length)throw Error('There is no such place')
 for(const [kind,n] of list){
  const t=Date.now(),{name,programs,bad}=await p.evaluate(async([kind,n,low])=>(await import('/tools/shoot/places-page.ts')).look(kind,n,low),[kind,n,!!process.env.LOW]).catch(e=>({name:kind+' '+n,programs:0,bad:[e.message]}))
  if(bad.length)failed.push(name)
  console.log((bad.length?'FAILED ':'ok ')+name+', '+programs+' programs, '+((Date.now()-t)/1000).toFixed(1)+' s');for(const b of bad)console.log('  '+b.slice(0,600))
 }
 console.log(failed.length?'Failed: '+failed.join(', '):list.length+' places have their ground, and every shader compiles')
 process.exitCode=failed.length?1:0
}finally{await browser.close();await vite.close()}
