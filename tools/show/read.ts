// What the two at the microphone say over whole rounds of the newest riding, to be read as a
// listener would, and whether they miss a pole. The hands are those of tools/riding/players.
//   npx tsx tools/show/read.ts keyboard 0 6    rounds 0 to 5, `beginner`, `good` and `near` ride too
// With `new` behind the numbers they speak to somebody who has never watched this.
import {readFileSync} from 'node:fs'
import {Run} from '../../web/run'
import {coreFile,newest} from '../../web/riding-core'
import {coursesAt,stops,visit} from '../../content/circuit'
import {neutral} from '../../content/horse'
import {Rider,skills} from '../riding/players'
import {type Kind} from '../../web/show/moments'
import {field} from '../../web/show'
import {comment,fresh} from '../../web/show/commentary'
import {decisive} from '../../web/show/replay/decisive'
import {brisk,ends,lasts,starts} from '../../web/show/replay/pace'
import {spokenWhy} from '../../web/show/replay/why'
import {Stock} from '../../web/show/replay/stock'
import {fromSingle} from '../../web/show/from-single'
import {en} from '../../web/show/lines/en'
const [who='keyboard',from='0',to='4',ears='']=process.argv.slice(2),version=newest(0),wasm=new WebAssembly.Module(readFileSync(new URL('../../public/'+coreFile(version),import.meta.url)))
const shown=new Set<Kind>(['rail','look','unseated','broke','spook','buck','slip','stumble','stop','runout','fall']),memory=fresh(),missed:string[]=[]
let fell=0,called=0
for(let q=+from;q<+to;q++){
 const site=(q*3)%stops.length,c=visit(coursesAt(site)[q%coursesAt(site).length],site,0,stops[site].sand)
 const run=new Run(wasm,c,q%3,0,0,0,undefined,{version,mount:neutral,ground:{grip:1,deep:0,seed:q+1}}),rider=new Rider(c,skills[who as keyof typeof skills],q),film=new Stock(run as never,c,true),{reader}=film
 while(!run.finished&&run.s[0]<120*300){run.step(rider.ride(run.s),e=>film.event(e,run as never));film.step(run.s)}
 const you={name:'Shahrad Test',team:'CAN',horse:'Thalia'},end=reader.moments.find(m=>m.kind==='finish'||m.kind==='out')
 // After the finish the deciding fence is shown again, and she talks over it.
 const d=end?.kind==='finish'?decisive(film,true):undefined
 const said=comment(en,c,{...fromSingle(c,q%3,you,field(c,q%3,1),'only')!,learner:ears==='new'},q,reader.moments,memory,9,8,d&&{from:5.9,to:6.1+lasts(brisk(d),starts(d),ends(d)),kind:d.kind,gate:d.gate,why:spokenWhy(d.study),...(d.study.effort.jump?{jump:d.study.effort.jump}:{})}).said
 console.log(`\n== ${who} ${q}, ${c.name}: ${end?.kind} with ${end?.faults} in ${end?.clock.toFixed(1)} of ${c.limit}\n   ${d?`shown again: ${d.head}, ${d.study.why}. `:''}${reader.moments.filter(m=>shown.has(m.kind)).map(m=>`${m.kind} ${(m.tick/120).toFixed(1)}`).join(', ')}`)
 for(const t of said)console.log((t.at/120).toFixed(1).padStart(7),t.voice==='caller'?'F':'  I',t.text+(t.cut?' ...':''),` [${t.id}]`)
 for(const m of reader.moments.filter(m=>m.kind==='rail')){
  fell++
  if(said.some(t=>(t.group==='rail'||t.group==='recap')&&t.at>=m.tick&&t.at<m.tick+360))called++;else missed.push(`${q} at ${(m.tick/120).toFixed(1)}`)
 }
}
console.log(`\n${fell} poles fell, ${called} were called within three seconds${missed.length?`, not ${missed.join(', ')}`:''}`)
