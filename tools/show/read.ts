// What the two at the microphone say over whole rounds of the newest riding, to be read as a
// listener would, and whether they miss a pole. The hands are those of tools/riding/players.
//   npx tsx tools/show/read.ts keyboard 0 6    rounds 0 to 5, `beginner`, `good` and `near` ride too
import {readFileSync} from 'node:fs'
import {Run} from '../../web/run'
import {coreFile,newest} from '../../web/riding-core'
import {coursesAt,stops,visit} from '../../content/circuit'
import {neutral} from '../../content/horse'
import {Rider,skills} from '../riding/players'
import {Reader,type Kind} from '../../web/show/moments'
import {field} from '../../web/show'
import {comment,fresh} from '../../web/show/commentary'
import {fromSingle} from '../../web/show/from-single'
import {en} from '../../web/show/lines/en'
const [who='keyboard',from='0',to='4']=process.argv.slice(2),version=newest(0),wasm=new WebAssembly.Module(readFileSync(new URL('../../public/'+coreFile(version),import.meta.url)))
const shown=new Set<Kind>(['rail','look','unseated','broke','spook','buck','slip','stumble','stop','runout','fall']),memory=fresh(),missed:string[]=[]
let fell=0,called=0
for(let q=+from;q<+to;q++){
 const site=(q*3)%stops.length,c=visit(coursesAt(site)[q%coursesAt(site).length],site,0,stops[site].sand)
 const run=new Run(wasm,c,q%3,0,0,0,undefined,{version,mount:neutral,ground:{grip:1,deep:0,seed:q+1}}),rider=new Rider(c,skills[who as keyof typeof skills],q),reader=new Reader(c)
 while(!run.finished&&run.s[0]<120*300){run.step(rider.ride(run.s),e=>reader.event(e,run.s));reader.step(run.s)}
 const you={name:'Shahrad Test',team:'CAN',horse:'Thalia'},end=reader.moments.find(m=>m.kind==='finish'||m.kind==='out')
 const said=comment(en,c,fromSingle(c,q%3,you,field(c,q%3,1),'only')!,q,reader.moments,memory,9,8).said
 console.log(`\n== ${who} ${q}, ${c.name}: ${end?.kind} with ${end?.faults} in ${end?.clock.toFixed(1)} of ${c.limit}\n   ${reader.moments.filter(m=>shown.has(m.kind)).map(m=>`${m.kind} ${(m.tick/120).toFixed(1)}`).join(', ')}`)
 for(const t of said)console.log((t.at/120).toFixed(1).padStart(7),t.voice==='caller'?'F':'  I',t.text+(t.cut?' ...':''),` [${t.id}]`)
 for(const m of reader.moments.filter(m=>m.kind==='rail')){
  fell++
  if(said.some(t=>(t.group==='rail'||t.group==='recap')&&t.at>=m.tick&&t.at<m.tick+360))called++;else missed.push(`${q} at ${(m.tick/120).toFixed(1)}`)
 }
}
console.log(`\n${fell} poles fell, ${called} were called within three seconds${missed.length?`, not ${missed.join(', ')}`:''}`)
