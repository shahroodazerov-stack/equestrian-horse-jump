// In the newest riding a pole rocks in its cups and falls a little after the touch, sometimes
// when he has landed already. Whoever talks about it must not know that too early and must
// not miss it, and a stored ride is spoken like the live one.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {neutral} from '../../content/horse'
import {coursesAt,stops,visit} from '../../content/circuit'
import {Happens} from '../../content/ride-events'
import {Run} from '../../web/run'
import {coreFile,newest} from '../../web/riding-core'
import {field} from '../../web/show'
import {Commentary,comment} from '../../web/show/commentary'
import {fromSingle} from '../../web/show/from-single'
import {en} from '../../web/show/lines/en'
import {Reader} from '../../web/show/moments'
import {Stock} from '../../web/show/replay/stock'
import {Rider,skills} from '../../tools/riding/players'

const version=newest(0),wasm=new WebAssembly.Module(readFileSync(new URL('../../public/'+coreFile(version),import.meta.url)))
let fell=0,late=0,first=0,called=0,trots=0,stays=0
for(let q=0;q<34;q++){ // enough rides that twenty poles come down, now that the horses jump finer
 const site=(q*3)%stops.length,c=visit(coursesAt(site)[q%coursesAt(site).length],site,0,stops[site].sand)
 const run=new Run(wasm,c,q%3,0,0,0,undefined,{version,mount:neutral,ground:{grip:1,deep:0,seed:q+1}}),rider=new Rider(c,skills.keyboard,q)
 const you={name:'Shahrad Test',team:'CAN',horse:'Thalia'},sit=fromSingle(c,q%3,you,field(c,q%3,1),'only')!
 const reader=new Reader(c),live=new Commentary(en,c,sit,q),all=[] as Reader['moments']
 live.enter(9)
 while(!run.finished&&run.s[0]<120*240){
  const hands=rider.ride(run.s)
  // Riders carry the canter now. In every sixth ride he has no help with it and forgets it for four seconds, twice.
  if(q%6===0&&run.s[0]%2400>1500&&run.s[0]%2400<1980){hands.fill(0,1,3);hands.fill(0,5)}
  run.step(hands,e=>reader.event(e,run.s));reader.step(run.s)
  const list=reader.take();all.push(...list);live.hear(list,run.s[0])
 }
 live.hear([],(all.at(-1)?.tick??0)+60);live.after(8)
 const where=`ride ${q}, ${c.name}`,said=comment(en,c,sit,q,all,undefined,9,8).said
 assert.deepEqual(live.said,said,`${where}: the stored ride is spoken differently`)
 const downs=reader.moments.filter(m=>m.kind==='rail'&&m.jump),poles=reader.jumps.filter(j=>j.down)
 assert.equal(downs.length,poles.length,`${where}: ${downs.length} poles, ${poles.length} jumps that know of one`)
 for(const [i,m] of downs.entries()){
  const j=m.jump!;fell++;assert.equal(j.fell,m.tick,where);assert(j.touched&&j.leg>=0,where)
  if(j.land&&j.fell!>j.land)late++
  if(i<3){first++;if(said.some(t=>(t.group==='rail'||t.group==='recap')&&t.at>=m.tick&&t.at<m.tick+360))called++}
 }
 for(const t of said){
  if(t.group!=='rub')continue
  const j=reader.jumps.filter(j=>j.land&&j.land<=t.at).at(-1)!;stays++
  assert(!j.down||j.fell!>t.at,`${where}: "${t.text}" over a pole on the ground`)
 }
 trots+=reader.moments.filter(m=>m.kind==='broke').length
 // The replay marks the leg that did it.
 const film=new Stock(new Run(wasm,c,q%3,0,0,0,run.rec,{version,mount:neutral,ground:{grip:1,deep:0,seed:q+1}}))
 for(const e of film.efforts)if(e.touches.length)assert.equal(e.touches.some(t=>t.down),!!e.jump?.down,`${where}: fence ${e.gate} in the replay`)
}
// Who comes back to a fence he has jumped well and rides into it brings a pole down, but the jump stays what it was.
{
 const c=visit(coursesAt(0)[0],0,0,stops[0].sand),run=new Run(wasm,c,0,0,0,0,undefined,{version,mount:neutral}),reader=new Reader(c),rider=new Rider(c,skills.good,1)
 while(!run.finished&&!reader.moments.some(m=>m.kind==='clear')){run.step(rider.ride(run.s),e=>reader.event(e,run.s));reader.step(run.s)}
 const jump=reader.jumps.find(j=>j.land)!,s=run.s.slice(),knock=(after:number)=>{s[0]=jump.land+after;reader.event({type:Happens.Rail,index:jump.gate,tick:s[0],value:4,limb:-1,plane:0} as never,s);return reader.moments.at(-1)!}
 const long=knock(120*90);assert(long.kind==='rail'&&long.faults===4&&!long.jump&&!jump.touched&&!jump.down,'A minute and a half later it was that jump')
 const soon=knock(200);assert(soon.kind==='rail'&&soon.jump===jump&&jump.down&&jump.fell===jump.land+200,'A pole that rolls for a while is not counted')
}
assert(fell>20&&late>=5&&stays>5,`${fell} fell, ${late} after the landing, ${stays} stayed`)
assert(called>=first*.88,`${called} of ${first} called at once`)
assert(trots>=2,`${trots} times out of canter`)
console.log(`poles that roll ok, ${fell} fell, ${late} of them after the landing, ${called} of ${first} called at once, ${trots} times out of canter`)
