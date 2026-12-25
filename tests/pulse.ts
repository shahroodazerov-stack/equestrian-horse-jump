// Run both clocks on the exact same timestamped browser dispatches.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {BeatClock,RideClock,type Hit,type Timbre,horizon} from '../web/impacts'
type Batch=[number,number,[number,Timbre,number,number][]]
for(const version of ['before','after']){
 const {dispatch}:{dispatch:Batch[]}=JSON.parse(readFileSync('tests/fixtures/earlier/pulse-'+version+'.json','utf8'))
 const peaks=[]
 for(const clock of [new BeatClock(),new RideClock()]){
  let last:{tick:number,time:number}|undefined,count=0
  const errors=[]
  for(const [tick,now,batch] of dispatch){
   const hits:Hit[]=batch.map(([tick,kind,limb])=>({tick,kind,limb,sample:0,rate:1,level:1,pan:0}))
   const times=clock.times(hits,tick,now)
   assert.equal(times.length,batch.length)
   for(const [i,[t,k,,value]] of batch.entries()){
    const time=times[i]
    assert.ok(time>=now&&time<=now+horizon+1e-10)
    if((version==='before')===(clock instanceof BeatClock))assert.ok(Math.abs(time-value)<1e-8)
    if(k!=='grass')continue
    count++
    if(last){
     if(t===last.tick)assert.equal(last.time,time)
     else errors.push(1000*Math.abs((t-last.tick)/120-(time-last.time)))
    }
    last={time,tick:t}
   }
  }
  assert.equal(count,47)
  assert.equal(errors.length,35)
  peaks.push(Math.max(...errors))
  console.log(version,clock.constructor.name,{worst:peaks.at(-1),within25:errors.filter(x=>x<=25).length,mean:errors.reduce((x,y)=>x+y)/errors.length})
 }
 assert.ok(peaks[1]<.6*peaks[0])
 // On the horse itself the step comes with less wait, and the beat stays as even as it was.
 const wait=(quick:boolean)=>{
  const clock=new RideClock(quick),late:number[]=[],errors:number[]=[];let last:{tick:number,time:number}|undefined
  for(const [tick,now,batch] of dispatch){
   const hits:Hit[]=batch.map(([tick,kind,limb])=>({tick,kind,limb,sample:0,rate:1,level:1,pan:0})),times=clock.times(hits,tick,now)
   hits.forEach((h,i)=>{if(h.kind!=='grass')return;late.push(times[i]-now+(tick-h.tick)/120);if(last&&h.tick>last.tick)errors.push(Math.abs((h.tick-last.tick)/120-(times[i]-last.time)));last={tick:h.tick,time:times[i]}})
  }
  return {late:late.sort((a,b)=>a-b)[late.length>>1],worst:Math.max(...errors)}
 }
 const slow=wait(false),quick=wait(true);console.log(version,'wait',slow,quick);assert.ok(quick.late<=slow.late&&quick.worst<slow.worst*1.15)
}
