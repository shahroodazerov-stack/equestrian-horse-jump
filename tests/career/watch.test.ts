// The round of the others that can be watched: a real ride with the faults of the sheet
// and its time, the same one every time, and nothing of it in the career.
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {dirname,join} from 'node:path'
import {cases} from '../../tools/career/watch'
import {coreAt} from '../../tools/career/saddle'
import {measured,versionFor} from '../../web/career/riding'
import {mountOf} from '../../web/career/watch/pair'
import {budget,clockOf,find,most,search,timeOf,type Want} from '../../web/career/watch/find'
import {around,clock,longest,opening,settled,shortest,shown} from '../../web/career/watch/stretch'
import {groundOf} from '../../web/ride/ground'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
import {clock as clock_,top} from '../../web/rivals'
import {opened} from '../../web/contest'
import {stops} from '../../content/circuit'

// The worker that looks for a round is packed as one script, and that can't wait for the table
// of words. So nothing it reads may lead there: the build broke on it once.
{const from=new Map([['web/career/watch/worker.ts','']]),words='content/text/index.ts'
 for(const [file] of from)for(const [,path] of readFileSync(file,'utf8').matchAll(/^(?:import|export)\s+(?!type)(?:[^'"]*?from\s*)?['"](\.[^'"]+)['"]/gm)){const at=join(dirname(file),path),next=[at+'.ts',at+'/index.ts',at].find(p=>/\.\w+$/.test(p)&&existsSync(p));if(next?.endsWith('.ts')&&!from.has(next))from.set(next,file)}
 const way:string[]=[];for(let f=from.has(words)?words:'';f;f=from.get(f)!)way.unshift(f)
 assert.ok(from.size>5);assert.deepEqual(way,[],'The worker reads the words')}

// A weekend that was begun on riding 25 has its courses from before the drawn ones, and the
// others in it rode against the clock as they were set then.
function before<T>(f:()=>T):T{
 const now={...clock_},soft={...top};Object.assign(clock_,{speed:.006,off:.03,swift:.066,high:.065,day:.026});Object.assign(top,{from:.085,most:.103});opened.laid=()=>Object.fromEntries(stops.map((_,site)=>[site,[1e6,0,0]]))
 try{return f()}finally{Object.assign(clock_,now);Object.assign(top,soft);opened.laid=undefined}
}
const led=(list:ReturnType<typeof cases>)=>list.filter(c=>c.who==='lead'),then=led(before(()=>cases('fair',4,1)))
const core=coreAt(versionFor(0)),all=cases('fair',4,1),leads=led(all),wanted=(c:typeof all[number]):Want=>({faults:c.r[0],time:c.from===undefined?c.r[1]:c.r[3]!,status:c.r[2],...(c.from===undefined?{}:{from:c.from})})
assert.ok(leads.length>8,'Somebody has set a time before you')
// With the riding of the career, and with the one before: a weekend that was begun on it is
// ridden to its end on it.
const said:string[]=[]
for(const version of new Set([25,measured])){
let found=0
const core=coreAt(version)
for(const c of (version===25?then:leads).slice(0,12)){
 const w=wanted(c),more={core,version,ground:groundOf(c.course,version)},f=find(c.course,w,mountOf(c.h),undefined,c.seed,budget,more);if(!f)continue
 found++
 assert.equal(f.ride.result.status,1);assert.equal(f.ride.result.score,w.faults,'The faults of the sheet')
 const t=timeOf(f.ride,w.from);assert.ok(Math.abs(t*f.stretch-w.time)<1e-6,'The clock ends on the time of the sheet');assert.ok(Math.abs(f.stretch-1)<=most)
 const k=clockOf(f.ride,w.from);assert.ok(k.from>=0&&k.end>k.from&&k.end===f.ride.ticks)
 // What is shown of it: ten to fifteen seconds, and never a horse that is in the air already.
 const lifts=f.ride.events.filter(e=>e.type===3).map(e=>e.tick),from=opening(lifts,[],k.end),long=(k.end-from)/120
 assert.ok(long>=shortest&&long<=longest&&!lifts.some(t=>from>t-60&&from<t+90),`${long}`);assert.ok(lifts.some(t=>t>from))
 assert.equal(clock(f,w.time,k.end,w.from),w.time);assert.ok(Math.abs(clock(f,w.time,k.end-1,w.from)-w.time)<.02)
 // It is a ride like any other: what is kept of it rides the same round again.
 const again=new Run(core,f.ride.c,f.ride.horse,f.ride.help,f.ride.fatigue,f.ride.start,structuredClone(f.ride));while(!again.finished&&again.s[0]<f.ride.ticks)again.step(empty())
 assert.equal(again.s[29],1);assert.equal(again.s[27],w.faults);assert.ok(Math.abs(again.s[26]-f.ride.result.time)<1e-3)
}
assert.ok(found>=11,`${found} of 12 rounds that led can be watched on riding ${version}`)
said.push(`${found} of 12 on riding ${version}`)
}
// In small pieces it finds the same as in one go, and the same for the same question.
{
 const c=leads[1],w=wanted(c),of=()=>[c.course,w,mountOf(c.h),undefined,c.seed,budget,{core,ground:groundOf(c.course,versionFor(0))}] as const
 const s=search(...of());let n=s.next(),pieces=0;while(!n.done){pieces++;n=s.next()}
 const a=n.value,b=find(...of());assert.ok(a&&b&&pieces>20)
 assert.deepEqual([a.ride.steps,a.ride.events,a.stretch,a.tries],[b.ride.steps,b.ride.events,b.stretch,b.tries])
}
// Nobody is shown who did not come home, and nothing that nobody could ride.
{
 const c=leads[0],m=mountOf(c.h)
 assert.equal(find(c.course,{faults:0,time:40,status:1},m,undefined,1,4,{core}),undefined)
 assert.equal(find(c.course,{faults:0,time:12,status:0},m,undefined,1,4,{core}),undefined)
}
// A rail of the sheet falls in the ride.
{
 const four=all.filter(c=>c.who==='rival'&&c.r[0]===4&&!c.r[2]&&c.kind!=='bars').slice(0,3),got=four.map(c=>find(c.course,wanted(c),mountOf(c.h),undefined,c.seed,budget,{core,ground:groundOf(c.course,versionFor(0))})).filter(f=>f)
 for(const f of got)assert.equal(f!.ride.events.filter(e=>e.type===6).length,1)
}
// The last one after your round. The rail that puts him behind you is the picture: it is seen
// falling, he is left soon after it, and nobody is cut to or left in the air.
{
 const jump=(lift:number,down?:number,stop=false)=>({lift,stop,touches:[{tick:lift+20,down:false},...(down?[{tick:down,down:true}]:[])],...(stop?{}:{jump:{down:!!down}})}) as never
 const round=[jump(900),jump(1700,1740),jump(2500),jump(3300,3350),jump(4100)]
 assert.equal(settled(round,0,0)?.tick,1740,'You are clear');assert.equal(settled(round,0,4)?.tick,3350,'You have a rail yourself');assert.equal(settled(round,4,4)?.tick,1740,'He brings a rail along')
 assert.equal(settled(round,0,8),undefined,'He still passes you');assert.equal(settled([jump(900),jump(1500,undefined,true)],0,0)?.tick,1500,'A stop counts as well')
 const lifts=[900,1700,2500,3300,4100]
 for(const cuts of [[],[{from:0},{from:1130},{from:1990},{from:2700},{from:3500}],lifts.map(t=>({from:t-300}))])for(const fall of [1740,3350]){
  const q=around(fall,lifts,cuts,5200)!,before=(fall-q.from)/120,then=(q.to-fall)/120
  assert.ok(before>=3.3&&before<=7.6&&then>=2&&then<=5.5,`${before} s before the rail and ${then} s after it`)
  assert.ok(!lifts.some(t=>[q.from,q.to].some(at=>at>t-40&&at<t+90)),`From ${q.from} to ${q.to}, in the air`)
 }
 assert.equal(around(4800,lifts,[],5200),undefined,'With the finish so near one sees him home')
}
assert.deepEqual([shown(48.74),shown(67.05),shown(60),shown(119.996)],['48.74','67.05','60.00','120.00'])
console.log(`Watch: rounds that led and are ridden again: ${said.join(', ')}.`)
