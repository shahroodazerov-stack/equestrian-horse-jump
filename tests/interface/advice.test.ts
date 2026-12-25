// What the game says after a fence that went wrong has to be what helps. At wide fences
// and inside combinations riders who came quicker left more rails up, and those who were
// told to shorten knocked down twice as many: tools/riding, riding 30, short Paris course.
import assert from 'node:assert/strict'
import {Happens,causes,type Jump} from '../../content/ride-events'
import type {Course,Gate} from '../../content/courses'
import {instead,judge} from '../../web/interface/verdict'
import {choices,speak} from '../../web/interface/trainer'
import {reduceSheet} from '../../web/judging'
import {coursesAt} from '../../content/circuit'
import type {RideEvent} from '../../web/sim'
const c=coursesAt(1).find(q=>q.id.startsWith('challenge'))!,find=(f:(g:Gate)=>boolean)=>c.g.findIndex(g=>g.k===1&&f(g))
const wide=find(g=>g.l>0&&g.part===0),plain=find(g=>!g.l&&g.part===0),inside=find(g=>g.part>1)
assert.ok(wide>0&&plain>0&&inside>0)
const why=(index:number,jump:Partial<Jump>,version=30)=>{
 const at=(tick:number,type:number,value:number,more={}):RideEvent=>({tick,type,index,value,limb:-1,plane:-1,u:0,v:0,...more})
 const lift=at(900,Happens.TakeOff,1.4,{approach:[5.4,.9,1.4,.1,0,1,3.4]})
 return judge({steps:[],fatigue:0,version,events:[lift,at(960,Happens.Rail,4),at(1040,Happens.Jumped,.8,{jump:{index,call:'deep',off:-.4,cause:'distance',forward:5.4,fore:0,hind:.1,impulsion:.8,balance:.9,saved:false,...jump}})]},c as Course,lift)
}
assert.equal(why(wide,{}).why,'wide');assert.equal(why(inside,{}).why,'inside')
for(const w of ['wide','inside'] as const)assert.match(instead(w),/forward/)
// Who has the canter already has to wait, and so has everybody at an upright.
assert.equal(why(wide,{forward:6.6}).why,'deep');assert.equal(why(plain,{}).why,'deep')
assert.equal(why(wide,{call:'long',off:.6}).why,'long')
// The horse of the older ridings was not measured, and is told about as before.
assert.equal(why(wide,{},26).why,'deep')
// Past a narrow fence it is about being straight in time, past a broad one about the middle.
const past=(w:number,side:number)=>{const g={...c.g[plain]!,w},e={tick:900,type:Happens.Refusal,index:0,value:20,side,cause:causes.indexOf('line'),limb:-1,plane:-1,u:0,v:0} as RideEvent
 return judge({steps:[],fatigue:0,version:30,events:[e]},{...c,g:[g]} as Course,e)}
assert.deepEqual([past(1.7,1).word,past(1.7,1).why,past(1.7,0).why,past(4.4,-1).why],['out','narrow','line','line'])
// On the page after the round she says the same, and nothing of it where the horse chose.
const said=(alone:boolean)=>{
 const j={...why(wide,{}),turn:false}
 return choices({jumps:[j],line:[],asked:6,sections:[],extra:0,clear:false,done:true,seconds:50,timeFaults:0},{course:c,horse:'Thalia',status:1,time:50,limit:c.limit,lesson:-1,place:0,alone} as unknown as Parameters<typeof choices>[1]).flatMap(q=>q.kinds.map(k=>k.join('-')))
}
assert.ok(said(false).includes('one-forward'));assert.ok(said(true).includes('one-deep')&&!said(true).some(k=>k.endsWith('forward')))
// Whoever is still helped may ride on after a fence out of turn, from riding 30 on. It costs eight
// faults, on the sheet as well as during the ride, and she says which fence it was.
{
 const at=(tick:number,type:number,index:number,value:number,more={}):RideEvent=>({tick,type,index,value,limb:-1,plane:-1,u:0,v:0,...more})
 const log=[at(100,Happens.Start,0,100),at(900,Happens.Cleared,1,0),at(1500,Happens.WrongWay,3,8),at(3000,Happens.Finish,9,8,{status:1,elapsed:24})]
 assert.deepEqual(reduceSheet(log,[]).result,{status:1,score:8,time:24})
 assert.equal(reduceSheet([...log.slice(0,2),at(1500,Happens.WrongWay,3,0),at(1500,Happens.Eliminated,-1,0,{status:3})],[]).result.score,0,'Where it ends the ride it costs nothing besides')
 const a={jumps:[],line:[],asked:6,sections:[],extra:0,clear:false,done:true,seconds:24,timeFaults:0,order:{jumped:'3',due:'2',cost:8}} as unknown as Parameters<typeof speak>[0]
 assert.match(speak(a,{course:c,horse:'Thalia',status:1,time:24,limit:c.limit,lesson:-1})?.text??'',/3 before 2.*8 faults/)
}
console.log('The advice after a fence is the one that helps')
