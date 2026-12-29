// The approach to a fence that a horse has not forgotten, beside the same one without the memory,
// in the running game: from the saddle, from behind and from the side.
//   npx vite --port 5197 &
//   CORE=module npx tsx tools/career/recall-film.ts OUT-PREFIX [thing=wall] [z=-0.5] [nth=0] [cams=2,0,3]
// CORE is a build of the riding that is not in public/ yet. The page gets it as well.
import {readFileSync} from 'node:fs'
import {chromium} from 'playwright'
import {ridden} from './saddle'
import {coursesAt,stops,visit} from '../../content/circuit'
import {raised} from '../../content/classes'
import {Happens,St} from '../../content/ride-events'
import {newest,coreFile} from '../../web/riding-core'
import {knownOf,thingsAt,type Thing} from '../../web/career/recall/rules'
import {entitled} from '../riding/round'
const [out,...rest]=process.argv.slice(2),o=Object.fromEntries(rest.map(a=>a.split('=') as [string,string])),thing=(o.thing??'wall') as Thing,z=+(o.z??-.5)
const list=stops.flatMap((s,i)=>i?coursesAt(i).slice(0,1).map(c=>({...visit(c,i,0,s.sand)})):[]).map(c=>({c,i:c.g.findIndex(g=>g.num>2&&thingsAt(c,g).includes(thing))})).filter(q=>q.i>0),{c,i}=list[+(o.nth??0)]
const mount={...entitled(125),strength:50,suppleness:50,technique:50,rideability:50} as never
const rides=[z,0].map(z=>ridden(c,{version:newest(0),mount,fatigue:0,known:z?knownOf({[thing]:{z}},c):undefined} as never,'good',{seed:5}))
const ticks=rides.map(r=>r.events.find(e=>(e.type===Happens.TakeOff||e.type===Happens.Refusal)&&e.index===i)!)
console.log(c.id,c.name,'fence',c.g[i].num,rides.map((r,k)=>['faults',r.result.score??'',Object.keys(Happens).find(q=>Happens[q as 'Look']===ticks[k].type),(ticks[k].tick/120).toFixed(2)].join(' ')).join(' | '))
const b=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
try{
 const p=await (await b.newContext({viewport:{width:+(process.env.W??960),height:+(process.env.H??540)}})).newPage();p.setDefaultTimeout(200000)
 p.on('pageerror',e=>console.log('PAGE',e.stack?.slice(0,500)));await p.routeWebSocket(/./,()=>{})
 if(process.env.CORE)await p.route('**/'+coreFile(newest(0)),r=>r.fulfill({body:readFileSync(process.env.CORE!),contentType:'application/wasm'}))
 await p.addInitScript(`localStorage.setItem('last-stride-first','1');localStorage.setItem('athens-04',JSON.stringify({quality:${+(process.env.Q??2)}}))`)
 await p.goto((process.env.BASE||'http://127.0.0.1:5197/')+'?graphics=gl');await p.waitForSelector('body:not(.coming) .home')
 await p.evaluate(`(async()=>{const own=f=>performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.split('?')[0].endsWith(f))??f;window.s=(await import(own('/web/app/state.ts'))).app;window.rp=await import(own('/web/app/ride/replay.ts'));await (await import(own('/web/riding-core.ts'))).loadCore(${newest(0)})})()`)
 for(const [k,r] of rides.entries())for(const before of (o.at??'0.9').split(',').map(Number)){
  const at=Math.round(ticks[k].tick-120*before)
  await p.evaluate(`(async()=>{await rp.replay(${JSON.stringify({...r,id:'demo'+k})},${at});s.play=false})()`)
  await p.waitForFunction(`s.screen==='replay'&&s.run.s[0]>=${at-2}`);console.log(k?'nothing':'remembers',before,await p.evaluate(`['look '+s.run.s[${St.LookHow}].toFixed(2),'wavers '+s.run.s[${St.Wavers}].toFixed(2),'pace '+s.run.s[4].toFixed(2)].join(' ')`))
  for(const cam of (o.cams??'2,0,3').split(',').map(Number)){for(let n=0;n<12&&await p.evaluate('s.cam')!==cam;n++){await p.keyboard.press('c');await p.waitForTimeout(150)};await p.waitForTimeout(+(o.wait??9000));await p.screenshot({path:`${out}${k?'none':'known'}-${before}-${cam}.png`})}
 }
}finally{await b.close()}
