// The class of the day: 400 days in a row. Each is one that the save takes back
// and that a rider can finish, no arena comes twice within a week, two days in
// a row never ask the same, and the same date gives the same class.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {traitsOf} from '../../content/horses'
import {neutral} from '../../content/horse'
import {packAssists} from '../../content/ride-events'
import {dayOf,keyOf,numberOf,oxers,today,weekday} from '../../content/today'
import {stops} from '../../content/circuit'
import {drawnFor} from '../../content/small'
import {asLaid} from '../../content/small'
import {factOf,month,taskOf} from '../../web/interface/today'
import {Run} from '../../web/run'
import {groundOf} from '../../web/ride/ground'
import {field,ranked,twoRounds} from '../../web/show'
import {checked,fresh,type Disk,type Ride} from '../../web/vault'
import {Rider,skills} from '../../tools/riding/players'
const from=numberOf('2026-12-23'),names=['Thalia','Orion','Sienna','Selene','Mistral','Vesper'],asks:Record<string,number>={},facts=new Set<string>()
let none=0 // days on which none of the others is clear, which happens in this sport
assert.equal(keyOf(from),'2026-12-23');assert.equal(dayOf(new Date(2026,11,23,0,0,1)),from);assert.equal(dayOf(new Date(2026,11,23,23,59,59)),from);assert.equal(weekday(from),3)
for(let i=0;i<400;i++){
 const d=today(from+i),c=d.course,jumps=c.g.filter(g=>g.k)
 for(let k=1;k<7;k++)assert.notEqual(d.site,today(from+i-k).site,`${stops[d.site].city} twice within a week`)
 assert.notEqual(d.ask,today(from+i-1).ask,'The same question two days in a row')
 assert.ok(jumps.length>=7&&Math.max(...jumps.map(g=>g.h))<=1.45&&d.tall>=110&&d.tall<=135)
 assert.equal(!!d.off,twoRounds(c),'A Grand Prix has a jump-off, and nothing else has one')
 if(d.off)assert.ok(!twoRounds(d.off)&&d.off.g.filter(g=>g.k).length<jumps.length)
 if(d.ask==='rain')assert.ok(c.conditions!.rain>0,'It has to rain');else assert.ok(!c.conditions?.rain&&!c.conditions?.wet)
 if(d.ask==='light')assert.ok(c.circuit!.hour==='evening'||c.circuit!.floodlights||c.night)
 const rows=field(c,d.mount%3,d.n,d.off,50);assert.equal(rows.length,ranked(rows).length);assert.ok(rows.filter(q=>!q.out).length>9);if(!rows.some(q=>!q.out&&!q.faults))none++
 const fact=factOf(d,names[d.mount]);facts.add(d.ask+fact);for(const text of [fact,taskOf(d,names[d.mount])])assert.ok(text&&!/undefined|NaN|\bno (treble|double|oxer|fence)|\d (treble|double|oxer)\b(?<!\b1 \w+)|\d m\b/.test(text),text)
 if(d.ask==='oxers')assert.ok(oxers(c).length>=3,'A day of oxers has some')
 asks[d.ask]=(asks[d.ask]??0)+1
}
assert.ok(Object.keys(asks).length===6&&Math.min(...Object.values(asks))>40)
// Another computer, another order of asking: the same day.
const again=JSON.stringify(today(from+17));for(let i=100;i<200;i++)today(from+i);assert.equal(JSON.stringify(today(from+17)),again)
// Ridden. All 400 with ALL=1, otherwise every seventh.
// Only riding 34 knows a ring that is longer than a field.
const cores=new Map([24,34].map(v=>[v,new WebAssembly.Module(readFileSync(`public/ride${v}.wasm`))])),step=process.env.ALL?1:7,skill=skills.good
let days=0,clear=0,tried=0,faults=0;const hard:string[]=[];let kept:Ride|undefined
for(let i=0;i<400;i+=step){
 const d=today(from+i)
 for(const c of [d.course,...d.off?[d.off]:[]]){
  days++;let done=false,best=99;const version=drawnFor(c.id)?34:24
  // A course that was built for the best in the world is asked more often.
  for(let k=0;k<(asLaid(c.id)?12:4)&&!done;k++){
   tried++
   const run=new Run(cores.get(version)!,c,d.mount%3,packAssists(skill.help),0,0,undefined,{version,mount:{...neutral,...traitsOf(d.mount)},ground:groundOf(c,version)}),r=new Rider(c,skill,k+1)
   while(!run.finished&&run.s[0]<c.limit*300)run.step(r.ride(run.s))
   const ride=run.finish();done=ride.result.status===1;if(done){best=ride.result.score;kept??=ride;faults+=best;if(!best)clear++}
  }
  if(!done)hard.push(`${keyOf(d.n)} ${stops[d.site].city} ${c.id}`)
 }
}
console.log(`${days} rounds of ${Math.ceil(400/step)} days: ${days-hard.length} finished, ${clear} clear, ${(faults/(days-hard.length)).toFixed(1)} faults on average, ${tried} tries. ${hard.join(', ')}`)
assert.deepEqual(hard,[],'Nobody gets round')
// The save: an old one without days, a new one with them, a damaged day costs
// that day alone, and a ride of the day comes back with its weather.
const old:Disk=checked(JSON.parse(JSON.stringify(fresh())));assert.equal('days' in old,false)
const mine={place:3,of:24,faults:4,time:71.25},full=checked(JSON.parse(JSON.stringify({...fresh(),rides:[kept],days:{'2026-12-22':mine,'2026-12-23':{...mine,place:0},'2026-02-31':mine,'2026-12-24':{...mine,place:99},hallo:mine,'2026-12-25':null}}))) as Disk
assert.deepEqual(full.days,{'2026-12-22':mine,'2026-12-23':{...mine,place:0}});assert.equal(full.rides[0].c.id,kept!.c.id);assert.deepEqual(full.rides[0].c.conditions,kept!.c.conditions)
assert.equal('days' in checked({...fresh(),days:7} as unknown as Disk),false)
// The sheet of the month.
const m=month(from,full.days);assert.equal(m.squares.length,31);assert.equal(m.lead,1,'1 December 2026 is a Tuesday');assert.deepEqual(m.squares.filter(q=>q.ridden).map(q=>q.day),[22,23]);assert.ok(m.squares[22].today&&m.squares[23].later)
assert.equal(month(numberOf('2028-02-10')).squares.length,29)
console.log(asks,facts.size+' different facts in 400 days, '+none+' days without a clear round among the others')
