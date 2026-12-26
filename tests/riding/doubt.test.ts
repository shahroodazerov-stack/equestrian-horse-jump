// He doubts the fence that he is ridden to. One that he passes on the way round a turn, jumped already, is no doubt of his.
import assert from 'node:assert/strict'
import {presets,St} from '../../content/ride-events'
import {doubtOf} from '../../web/ride/doubt'
import {skills} from '../../tools/riding/players'
import {entitled,round,rounds} from '../../tools/riding/round'
{// By itself: another fence far away, then the right one while the old doubt still runs out, then a doubt of its own.
 const s=new Float32Array(256),at=(tick:number,seen:number,dist:number,doubt:number)=>{s[0]=tick;s[20]=seen;s[21]=dist;s[24]=4;s[St.Wavers]=doubt;return doubtOf(s)}
 assert.equal(at(0,4,20,.5),.5);assert.equal(at(12,2,20,1),0);assert.equal(at(24,4,24,.8),0);assert.equal(at(24,4,24,.8),0,'asked twice in one tick')
 assert.equal(at(72,4,18,0),0);assert.equal(at(84,4,16,.4).toFixed(1),'0.4');assert.equal(at(96,2,6,.5),.5,'he really rides to that one')
 assert.equal(at(0,4,20,.6).toFixed(1),'0.6','a new ride')
}
// Whole rounds. all: doubts the core tells of. shown: those that get through. real: how long it doubted the right fence, in
// ticks, and lost: how much of that was not shown because an old doubt was still running out.
function ride(n:number,tall:number,skill:'near'|'keyboard',traits={}){
 const q={all:0,shown:0,wrong:0,real:0,lost:0,stops:0}
 for(const e of rounds(tall,n)){
  let raw=false,on=false
  q.stops+=round(e.course,skills[skill],{seed:e.seed,traits:{...entitled(tall),...traits},act:s=>{
   const d=doubtOf(s),w=s[St.Wavers],right=s[20]===s[24]
   if(w>.35&&!raw){raw=true;q.all++}else if(w<.15)raw=false
   if(d>.35&&!on){on=true;q.shown++}else if(d<.15)on=false
   if(d&&!right&&s[21]>=8)q.wrong++
   if(right&&w>.35){q.real++;if(d<=.35)q.lost++}
  }}).stops
 }
 return q
}
const sure=ride(16,130,'near'),timid=ride(16,140,'keyboard',{courage:15,trust:15})
console.log('sure horses',JSON.stringify(sure),'timid ones',JSON.stringify(timid))
assert.equal(sure.wrong+timid.wrong,0)
assert.ok(sure.all>4&&!sure.shown,'a horse that is sure of himself doubts nothing')
assert.ok(timid.shown>2&&timid.lost<timid.real/4,'and one that is afraid still says it')
