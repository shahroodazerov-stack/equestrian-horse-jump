// The deciding fence, shown again by itself after the finish. The film that grows with the
// ride is the film of the stored ride, the picture begins where the ride really was, it is
// short, and what the expert says over it is the reason that stands in the picture.
// Run: npx tsx tests/show/again.test.ts
import {strict as ok} from 'node:assert'
import {readFileSync} from 'node:fs'
import {coursesAt,stops,visit} from '../../content/circuit'
import {neutral} from '../../content/horse'
import {Rider,skills} from '../../tools/riding/players'
import {analysis} from '../../web/director'
import {coreFile,newest} from '../../web/riding-core'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
import {field} from '../../web/show'
import {Commentary,fresh,type Again} from '../../web/show/commentary'
import {fromSingle} from '../../web/show/from-single'
import {en} from '../../web/show/lines/en'
import {again as lines} from '../../web/show/lines/en/again'
import {decisive,type Decisive} from '../../web/show/replay/decisive'
import {brisk,ends,lasts,speedAt,starts} from '../../web/show/replay/pace'
import {Stock} from '../../web/show/replay/stock'
import {spokenWhy} from '../../web/show/replay/why'
const version=newest(0),wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(version))),kinds=new Set<string>(),you={name:'Shahrad Test',team:'CAN',horse:'Thalia'}
const praised=new Set(['turn','bold','last'])
let behind=0,shown=0,why=0,bends=0,lying=0
for(const [site,track,who,seed] of [[5,3,'near',3],[5,2,'good',4],[7,1,'near',5],[9,2,'near',10],[12,1,'good',6],[1,1,'keyboard',8],[14,1,'near',3],[2,1,'good',3],[9,1,'good',4],[1,1,'near',3],[17,1,'near',2],[2,1,'near',8],[23,2,'near',6],[24,3,'good',31]] as const){
 const c=visit(coursesAt(site)[track],site,0,stops[site].sand),run=new Run(wasm,c,0,0,0,0,undefined,{version,mount:neutral,ground:{grip:1,deep:0,seed}}),man=new Rider(c,skills[who],seed),live=new Stock(run as never,c,true)
 while(!run.finished&&run.s[0]<36000){run.step(man.ride(run.s),e=>live.event(e,run as never));live.step(run.s)}
 const ride=run.finish(0);if(ride.result.status!==1)continue
 const stored=new Stock(new Run(wasm,c,0,ride.help,0,0,ride) as never),d=decisive(live,true)!,e=d.study.effort
 ok.equal(live.ticks,stored.ticks);ok.deepEqual(live.efforts,stored.efforts);ok.deepEqual(d,decisive(stored,true));kinds.add(d.kind)
 // Left behind over the fence that was the best one, he has nothing to be proud of there: another fence comes, or the last one.
 if(praised.has(d.kind)&&e.jump){
  const old=e.jump.report,told=(fold:number,mouth=0)=>{e.jump!.report={...old,fold,mouth};const q:Decisive=decisive(live,true)!;if(old)e.jump!.report=old;else delete e.jump!.report;return q}
  for(const bad of [told(-.6),told(.6),told(0,.6)]){ok.ok(bad.gate!==d.gate,`${d.head}, and the rider was left behind there`);if(bad.kind==='last')ok.equal(bad.what,bad.study.effort.jump!.last?'Last fence':'Clear')}
  ok.equal(told(-.3).gate,d.gate);behind++
 }
 // The states that were kept every two seconds lead to the same place as the whole ride does.
 const at=starts(d),quick=new Run(wasm,c,0,ride.help,0,0,ride),whole=new Run(wasm,c,0,ride.help,0,0,ride);quick.snaps=run.snaps.slice();quick.seek(at);whole.seek(at)
 for(let i=0;i<120;i++){ok.deepEqual([...quick.s],[...whole.s]);quick.step(empty());whole.step(empty())}
 // Five seconds, seven with a turn before it, and slowest where the hoof is at the rail.
 // A hind foot can touch at the very moment the forefeet land: then the two are one tick.
 const m=brisk(d),s=lasts(m,at,ends(d));ok.ok(s>(d.bend?4:4.4)&&s<8,`${d.head} lasts ${s.toFixed(1)} s`)
 // A short turn is shown whole, slowest where it is tightest, and nothing hides him there.
 if(d.bend){bends++;ok.ok(at<d.bend.tight-60&&ends(d)>d.bend.to,`${d.head}: the picture begins at ${at}, the turn at ${d.bend.from}`);ok.ok(speedAt(m,d.bend.tight)<speedAt(m,at))}
 // A bold take-off is slowest where he leaves the ground, and the lens there is low.
 else if(d.kind==='bold')for(const t of [at,e.lift-40,e.lift+40,e.down])ok.ok(speedAt(m,t)>speedAt(m,e.lift))
 else if(d.study.hoof)for(const t of [e.lift,e.down,at])ok.ok(t===d.study.hoof.tick||speedAt(m,t)>speedAt(m,d.study.hoof.tick))
 // Every picture has its tripod.
 const list=analysis(live,d,true);ok.ok(list.filter((q,i)=>q.shot?.eye&&(list[i+1]?.from??1e9)>at+60)[0].from<e.lift)
 // Where a plant or the boards take the place in the grass, he is shown as every other fence is.
 if(d.kind==='bold'&&list.length===2){ok.ok(list[1].shot!.eye!(live.body(e.lift),16/9,0).at[1]<1.6,d.head);lying++}
 // Her words begin with the picture and end with it, before anybody talks about the board.
 for(let k=0;k<6;k++){
  const talk=new Commentary(en,c,fromSingle(c,0,you,field(c,0,1),'only')!,seed*100+k,fresh()),reason=spokenWhy(d.study),a:Again={from:5.9,to:6.1+s,kind:d.kind,gate:d.gate,why:reason,...(e.jump?{jump:e.jump}:{})},end=live.reader.moments.at(-1)!.tick
  talk.enter(9);talk.hear(live.reader.moments,end);talk.after(8,a)
  const said=talk.said.filter(q=>q.group==='again');ok.ok(said.length===1||said.length===2&&said[1].id.endsWith('/2'),`${d.head}: ${said.length} sentences`)
  ok.ok(said[0].at>=end+a.from*120-1&&said.at(-1)!.until<=end+a.to*120+1,`${said.map(q=>q.text)} lasts longer than the picture`)
  for(const q of talk.said)ok.ok(q===said[0]||q===said[1]||q.until<=said[0].at||q.at>=said.at(-1)!.until,'Two at once: '+q.text)
  shown++
  const l=lines.find(q=>q.id===said[0].id)!;if(reason&&d.kind==='rail'){why++;const w=l.when.why as string|readonly string[]|undefined;ok.ok(w===undefined?!l.when.is:[w].flat().includes(reason),`${reason}, and she says: ${said[0].text}`)}
 }
}
ok.ok(behind>2,'nothing was praised');ok.ok(bends>0,'no short turn among them');ok.ok(lying>0,'no bold one from the grass');ok.ok(kinds.size>1&&shown>20,'Different kinds of fences: '+[...kinds])
console.log(`${shown} replays after the finish, shown for ${[...kinds].join(', ')}, ${why} times with a reason`)
