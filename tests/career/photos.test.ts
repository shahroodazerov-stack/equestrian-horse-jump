// The photographer: which moments of a ride he has, where he stands, and what is kept.
// Run: npx tsx tests/career/photos.test.ts
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {setWorld} from '../../web/physics/module'
import {coursesAt,stops,visit} from '../../content/circuit'
import type {Course} from '../../content/courses'
import {Happens as H,packAssists} from '../../content/ride-events'
import {traitsOf} from '../../content/horses'
import {neutral} from '../../content/horse'
import {coreAt} from '../../tools/career/saddle'
import {Rider,skills} from '../../tools/riding/players'
import {ridden} from '../../tools/shoot/scripted'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
import {plant} from '../show/planted'
import {shots,type Kind,type Shot} from '../../web/career/photos/moments'
import {caption} from '../../web/career/photos/words'
import {RideOut} from '../../web/show/way-out'
import {dropped,goes,sinks} from '../../web/career/photos/shoot'
import {frame,placeFor} from '../../web/career/photos/places'
import {measured} from '../../web/career/riding'
import type {Ride} from '../../web/vault'

// The riding of the career in one ring of three, and the two before it, which a class that was begun
// earlier may still be ridden on, in the others.
const of=(site:number)=>[measured,25,26][site%3]
const ride=(c:Course,version:number,who:'near'|'good'|'beginner',seed:string,horse=0):Ride=>{
 const r=new Run(coreAt(version),c,horse%3,packAssists(skills[who].help),0,0,undefined,{version,mount:{...neutral,...traitsOf(horse)}}),man=new Rider(c,skills[who],seed)
 while(!r.finished&&r.s[0]<120*c.limit*1.8)r.step(man.ride(r.s))
 return r.finish(r.finished?0:6)
}
setWorld(new WebAssembly.Module(readFileSync(new URL('../../public/world.wasm',import.meta.url))))
const kinds=new Map<Kind,number>(),texts=new Set<string>();let rides=0,taken=0,free=0,tight=0;const rails:[number,number][]=[],walks:number[]=[]
for(const site of stops.keys()){
 const at=coursesAt(site),c=visit(at[site%at.length],site,site%6,stops[site].sand,false,false);if(c.mode===1||c.mode===2)continue
 plant?.(c)
 for(const [who,seed] of [['near','1'],['good','2'],['beginner','3']] as const){
  const version=of(site),core=coreAt(version),r=ride(c,version,who,seed,site%6),list=shots(r);rides++
  assert.deepEqual(shots(structuredClone(r)),list,'The same ride gives the same pictures')
  assert.ok(list.length<=3&&(list.length||!r.events.some(e=>e.type===H.TakeOff)),`${site} ${who}`)
  // One picture of a fence. The walk after a clear round has none in it.
  const atFence=list.filter(s=>s.kind!=='walk');assert.equal(new Set(atFence.map(s=>s.gate)).size,atFence.length);assert.equal(new Set(list.map(s=>s.kind)).size,list.length)
  for(const s of list){
   taken++;kinds.set(s.kind,(kinds.get(s.kind)??0)+1);const t=caption(s);texts.add(t);assert.ok(t.length<60&&!/undefined|NaN/.test(t),t)
   // Two of them are taken when the clock has stopped, and within ten seconds of it.
   const after=s.kind==='walk'||s.kind==='fall';assert.ok(s.tick>0&&(after?s.tick>r.ticks-60&&s.tick<r.ticks+1200:s.tick<r.ticks),`${s.kind} ${s.tick} of ${r.ticks}`);assert.equal(c.g[s.gate].h,s.tall)
   if(s.kind==='walk')assert.ok(!r.result.score&&r.result.status===1,'He walks for a clear round')
   const near=r.events.filter(e=>e.index===s.gate)
   if(s.kind==='rail')assert.ok(near.some(e=>e.type===H.Rail));else if(s.kind==='stop')assert.ok(near.some(e=>e.type===H.Refusal));else if(s.kind==='close')assert.ok(near.some(e=>e.type===H.Rattle)&&!near.some(e=>e.type===H.Rail&&e.tick<r.ticks-20))
   // He is over the fence in every picture that says so, and the photographer sees him.
   const run=new Run(core,r.c,r.horse,r.help,r.fatigue,r.start,r);while(run.s[0]<Math.min(s.tick,r.ticks)&&!run.finished)run.step(empty())
   if(['effort','last','close'].includes(s.kind))assert.ok(run.s[19]>=0,`${site} ${who} ${s.kind} is in the air`)
   // The pole is on its way down when the print is made, and the horse has not gone on yet.
   if(s.kind==='rail'){while(!sinks(run,s.gate,s.tick)&&!run.finished)run.step(empty());if(version===measured){const g=c.g[s.gate],past=(run.s[1]-g.p[0])*g.d[0]+(run.s[2]-g.p[1])*g.d[1];rails.push([dropped(run,s.gate),past])}}
   // On a long rein: the hand is at the neck and the horse walks, or is about to.
   if(s.kind==='walk'){const out=new RideOut(run,r.c);while(goes(run,out.at,(s.tick-r.ticks)/120))out.tick(()=>{});walks.push(run.s[4])}
   const q=run.s,h={x:q[1],y:q[33],z:-q[2],up:q[17],yaw:q[3]},p=placeFor(c,h,s.kind,s.gate,taken)
   if(p.room>.12)free++;else if(p.room<-.35)tight++
   const f=frame(p.at,[[h.x,h.up,h.z],[h.x,h.up+2.6,h.z]],1.5,[0,1]);assert.ok(f.fov>3&&f.fov<=48)
  }
 }
}
console.log('Rails, metres fallen and metres past the fence:',rails.map(q=>q.map(v=>v.toFixed(2)).join('/')).join(' '))
assert.ok(rails.length>8&&rails.filter(([down,past])=>down>=.3&&down<.6&&past<4.6).length>=rails.length*.9,'In nine of ten the pole is seen on its way down, and he is still there')
assert.ok(walks.length>5&&walks.every(v=>v>.9&&v<2.2),'He walks: '+walks.map(v=>v.toFixed(1)).join(' '))
// In a course with a way back there is a turn to be seen, in one round or the other.
assert.ok((kinds.get('turn')??0)>2,`${kinds.get('turn')} turns`)
assert.ok(free/taken>.9,`${free} of ${taken} with a free view`);assert.ok(tight/taken<.04)
// A rail and a stop go before a good jump, and a stop is told as one.
const stop=shots(ridden({rider:'stop',seed:'1',version:25}).rec);assert.equal(stop[0]?.kind,'stop');assert.match(caption(stop[0]),/refusal$/)
const made=(s:Partial<Shot>):string=>caption({tick:1,kind:'effort',gate:1,num:'8',fence:'oxer',tall:1.45,wide:1.5,...s})
assert.equal(made({}),'Number 8, the oxer, 1.45\u00a0m');assert.equal(made({kind:'rail',num:'7B',fence:'vertical'}),'Number 7B, the upright, 1.45\u00a0m, rail down')
assert.equal(made({kind:'last',last:1}),'Number 8, the oxer, 1.45\u00a0m, the last');assert.equal(made({fence:'water',wide:3.8}),'Number 8, the water, 3.80\u00a0m')
assert.equal(made({kind:'turn',from:'4',seconds:2.9}),'The turn from 4 to 8, 2.9 s')
console.log(`Pictures: ${taken} of ${rides} rounds, ${free} with a free view, ${tight} without a place; ${[...kinds].map(([k,n])=>k+' '+n).join(', ')}.`)
console.log([...texts].slice(0,12).join('\n'))
// Monday. Two rounds of a show have been photographed: three prints at most, one is bought,
// its price is gone from the account, and the others are gone from the drawer.
{
 const {all,goes,prints,put}=await import('../../web/career/photos/store'),{buy,offered,price}=await import('../../web/career/photos/sale'),{weekend}=await import('../../web/career/monday')
 const {play}=await import('../../tools/career/play'),{rounds}=await import('../../web/career/memory')
 type Print=Parameters<typeof put>[0];type Shot_=Print['shot']
 const pic=new Blob([new Uint8Array(1000)],{type:'image/jpeg'}),wait:string[]=[];let mondays=0
 play({level:'fair',seed:4,seasons:1,on:{week(_,at){
  const c=at.career,m=at.memory,w=weekend(c),seed=c.state!.seed;if(w===undefined)return
  const rode=rounds(m,{from:w,to:w});mondays++
  const make=(r:typeof rode[number],i:number,kind:Kind,at=r.at):Print=>({id:[seed,at,r.day,r.stage,i].join('.'),of:seed,h:r.h,horse:'Paperboat',at,season:c.season,week:at%52,place:r.place,level:r.level,cls:r.cls,name:'Class',tall:r.tall,day:r.day??3,stage:r.stage,nr:'PAR 1000',made:mondays*100+i,shot:{tick:100+i,kind,gate:i,num:String(i),fence:'oxer',tall:r.tall/100,wide:1} as Shot_})
  put(make(rode[0],9,'effort',w-1),pic)
  rode.forEach((r,k)=>(['effort','rail','last'] as const).forEach((kind,i)=>put(make(r,i,kind),pic)))
  const list=offered(c,m),cash=c.cash
  assert.equal(list.length,3);assert.ok(list.every(p=>p.at===w),'Nothing from the show before');assert.equal(new Set(list.map(p=>p.shot.kind)).size,3)
  if(rode.length>2&&wait.length<4){
   // With an empty account there is nothing to buy, and the prints still hang there.
   c.cash=0;assert.equal(buy(c,m,list[0].id),false);assert.equal(offered(c,m).length,3);c.cash=cash
   assert.equal(buy(c,m,list[1].id),true);assert.equal(cash-c.cash,price(list[1].level));wait.push(list[1].id);c.cash=cash
   assert.deepEqual(offered(c,m),[]);assert.ok(all(c).every(p=>p.kept||p.held&&p.at!==w),'Nothing else of this show, and of the others what waits for the album');assert.equal(buy(c,m,list[0].id),false)
  }
  assert.deepEqual(prints(c).map(p=>p.id),wait,'What was kept stays, in the order of time')
 }}})
 assert.ok(mondays>5&&wait.length===4)
 // A full drawer: the oldest without a rosette goes, and there is still room for the new ones.
 const p=(id:number,more:Partial<Print>={})=>({id:String(id),at:id,made:id,...more}) as Print,forty=Array.from({length:42},(_,i)=>p(i+1,{kept:30,pos:i<2?1:9}))
 assert.deepEqual(goes(forty).map(q=>q.id),['3','4']);assert.deepEqual(goes([...forty.slice(2),...Array.from({length:9},(_,i)=>p(90+i))]),[])
 assert.deepEqual(goes(Array.from({length:14},(_,i)=>p(i+1))).map(q=>q.id),['1','2']);assert.deepEqual([0,3,5].map(price),[25,40,60])
 console.log(`Mondays: ${mondays}, kept ${wait.length}.`)
}
// What had never been before. One fact on the page at most, always true, and it lies first.
{
 const {first,firstText,firsts}=await import('../../web/career/photos/firsts'),{blank}=await import('../../web/career/facts'),{clear,rounds}=await import('../../web/career/memory'),{weekend}=await import('../../web/career/monday'),{play}=await import('../../tools/career/play')
 type P=Parameters<typeof first>[1];type R=ReturnType<typeof rounds>[number]
 const m=blank();m.horses[1]={name:'Paperboat',sex:0,look:0,born:0}
 const ride=(at:number,tall:number,more:Partial<R>={})=>{const f={k:'round',at,day:3,place:'paris',level:2,cls:'grandprix',tall,stage:0,h:1,fresh:90,end:1,faults:0,time:70,limit:75,...more} as R;m.facts.push(f);return f}
 const pic=(r:R,s:Partial<Shot>):P=>({id:'a',of:1,h:r.h,horse:'Paperboat',at:r.at,season:1,week:r.at%52,place:r.place,level:r.level,cls:r.cls,name:'Class',tall:r.tall,day:3,stage:r.stage,nr:'',made:1,shot:{tick:1,kind:'effort',gate:3,num:'3',fence:'oxer',tall:1.3,wide:1,...s}}) as P
 const says=(r:R,s:Partial<Shot>={})=>{const f=first(m,pic(r,s));return f&&firstText(f)}
 assert.equal(says(ride(60,120)),undefined,'Nobody counts first times on the first day');ride(62,120);ride(64,125)
 assert.equal(says(ride(66,140)),'First clear round at 1.40\u00a0m');assert.equal(says(ride(67,140)),undefined);assert.equal(says(ride(68,145,{faults:4,rails:[{n:3,kind:'oxer'}]})),undefined)
 ride(69,130);assert.equal(says(ride(70,130,{end:3,stops:[{n:5,kind:'water'}],faults:8}),{kind:'stop',num:'5',fence:'water'}),'First refusal')
 assert.equal(says(ride(71,130,{faults:4,rails:[{n:3,kind:'oxer'}]}),{kind:'rail'}),undefined);for(let i=0;i<6;i++)ride(72+i,130)
 assert.equal(says(ride(80,130,{faults:4,rails:[{n:3,kind:'oxer'}]}),{kind:'rail'}),'First rail in 7 rounds')
 // In careers that were ridden.
 const heard=new Map<string,number>();let weeks=0
 for(const [seed,level] of [[4,'fair'],[7,'strong']] as const)play({seed,level,seasons:2,on:{week(_,at){
  const w=weekend(at.career),m=at.memory;if(w===undefined)return
  const mine=rounds(m,{from:w,to:w});if(!mine.length)return;weeks++
  const list=mine.flatMap(r=>{const at=(kind:Kind,s?:{n:number,part?:number,kind:string}):P=>({...pic(r,{kind,num:s?s.n+(s.part?' ABC'[s.part]:''):'2',fence:s?.kind==='water'?'water':'oxer'}),day:r.day??3})
   return [at('effort'),...(r.rails?.length?[at('rail',r.rails[0])]:[]),...(r.stops?.length?[at('stop',r.stops[0])]:[]),...(clear(r)?[at('last')]:[]),at('effort',{n:5,kind:'water'}),at('close',{n:7,part:2,kind:'combination'})]}).map(p=>({p,n:1}))
  const f=firsts(m,list);if(!f)return
  const t=firstText(f.first),old=rounds(m,{h:f.p.h}).filter(r=>r.at<w);heard.set(f.first.k,(heard.get(f.first.k)??0)+1);assert.ok(t.length<60&&!/undefined|NaN/.test(t),t)
  if(f.first.k==='height')assert.ok(!old.some(r=>clear(r)&&!r.stage&&r.tall>=f.p.tall),t)
  if(f.first.k==='over'&&f.first.place)assert.ok(old.some(r=>r.place===(f.first as {place?:string}).place&&r.stops?.length),t)
  if(process.argv.includes('-v'))console.log(t)
 }}})
 assert.ok(heard.size>3&&[...heard.values()].reduce((a,b)=>a+b,0)<weeks*.6,'Not on all Mondays: '+JSON.stringify([...heard]))
 console.log(`Firsts: ${JSON.stringify([...heard])} on ${weeks} Mondays.`)
}
