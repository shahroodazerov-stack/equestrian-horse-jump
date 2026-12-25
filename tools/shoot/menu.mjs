// The pictures of every arena for the menus, 2560 x 1080, named as the pages ask for
// them (public/venues/NAME.webp, and NAME-small.webp of 480 x 180 for the lists).
//   node tools/shoot/menu.mjs OUT_DIR              all of them
//   node tools/shoot/menu.mjs OUT_DIR 4 13 night   only these
//   SHEET=1 ...    small tries, 640 x 270, and sheet.jpg with all of them
//   ROUND=1 SHEET=1 ...    four tries of each place, towards the four sides, to find its landmark
// Horse and rider stand in the right half, the left third stays calm for white letters.
// Run it again when sand, turf or an arena has changed. stale.mjs says which photographs are
// older than what they show. Its words are explained at Row
// in menu-page.ts. The render lock is held for a minute at a time. A place takes about
// a minute and a half at full size on four cores, all of them about an hour.
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {join} from 'node:path'
import {listen,page,root,serve,start} from './host.mjs'
import {heldByCaller,take} from './lock.mjs'
import {rows} from './menu-rows.mjs'
const [out='menu',...only]=process.argv.slice(2),mine=heldByCaller(),sheet=process.env.SHEET==='1',round=process.env.ROUND==='1'
const W=Number(process.env.W||(sheet?640:2560)),H=Math.round(W*1080/2560),frames=Number(process.env.FRAMES||(sheet?3:14))
mkdirSync(out,{recursive:true})
let list=only.length?only.map(n=>rows.find(r=>r.name===n)).filter(Boolean):rows
if(round)list=list.flatMap(r=>[0,90,180,270].map(look=>({...r,look,fence:undefined,name:r.name+'-'+look})))
// Held for a minute at most, then somebody else gets a turn.
let free,since=0
const rest=async()=>{await free?.();free=undefined}
const alone=async act=>{
 if(free&&Date.now()-since>45000)await rest()
 if(!free){free=mine?()=>{}:await take(()=>console.log('waiting for the render lock'));since=Date.now()}
 return act()
}
const {vite,base}=await serve(text=>console.log(text),5299),browser=await start(),made=[]
try{
 const p=await browser.newPage({viewport:{width:W,height:H}})
 p.setDefaultTimeout(900000);listen(p,text=>{if(!/websocket|feature\.ts/i.test(text))console.log(text)})
 // The shaders of one place are kept for the next.
 await p.route('**/ride.html*',r=>r.fulfill({contentType:'text/html',body:page('<canvas></canvas><script>'+readFileSync(join(root,'tools/shoot/keeper.js'),'utf8')+'</script>')}))
 await p.goto(base+'ride.html?graphics=gl')
 await alone(()=>p.evaluate(async()=>{await (await import('/tools/shoot/menu-page.ts')).open(document.querySelector('canvas'))}))
 for(const row of list){
  const began=Date.now()
  try{
   const got=await alone(()=>p.evaluate(([r,n])=>window.take(r,n),[row,frames])),png=join(out,row.name+'.png')
   writeFileSync(png,Buffer.from(got.png,'base64'));made.push(row.name+(row.kind?':'+row.kind:''))
   console.log(row.name,'fence',got.fence,'miss',got.miss,((Date.now()-began)/1000).toFixed(0)+' s')
  }catch(e){console.log(row.name,'failed:',String(e.message).split('\n')[0])}
 }
}finally{await rest();await browser.close();await vite.close()}
const done=spawnSync('python3',[join(root,'tools/shoot/menu.py'),out,sheet?'sheet':'large',...made],{stdio:'inherit'})
process.exitCode=done.status??1
