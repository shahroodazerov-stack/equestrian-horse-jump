// Eight strides on a straight line are eight different ones (web/horse/odd.ts): each comes out
// a little higher, lower, longer in the neck. The same tick gives the same horse however one gets
// there, and two horses are uneven each in his own way.
import assert from 'node:assert/strict'
import {drift,habits} from '../../web/horse/odd'
import {ridden} from '../../tools/shoot/scripted'
import {tracer} from '../../tools/shoot/trace'
import {study} from '../../web/horse/pace-change'

let step=0;for(let i=1;i<4000;i++)step=Math.max(step,Math.abs(drift(i/120,.67,3,1)-drift((i-1)/120,.67,3,1)));assert(step<.05,'chance has no corners')
const all=Array.from({length:40},(_,i)=>habits(i));assert(all.some(h=>h.stiff>0)&&all.some(h=>h.stiff<0)&&all.some(h=>h.ear)&&all.some(h=>!h.ear)&&all.some(h=>h.foot===0)&&all.some(h=>h.foot===2))

const run=ridden({rider:'pace',ring:2,seed:1}),starts:number[]=[],pace:number[]=[]
// Whole strides of a canter without a fence near: from one beginning of the phase to the next.
let last=9;for(let t=0;t<run.rec.ticks&&starts.length<400;t++){run.seek(t);const s=run.s;if(s[6]===3&&s[19]<0&&s[36]===0&&s[7]<last-.5){starts.push(t);pace.push(s[4])}last=s[7]}
const landed=run.rec.events.filter(e=>e.type===12).map(e=>e.tick)
// All at one pace: a horse who draws himself up over eight strides moves more in the last than in the first.
const even=(i:number)=>{const v=pace.slice(i,i+9);return Math.max(...v)-Math.min(...v)<.35}
let from=0;while(from<starts.length-9&&!(landed.every(q=>starts[from]<q-600||starts[from]>q+170)&&starts[from+8]-starts[from]<8*84&&Array.from({length:8},(_,i)=>starts[from+i+1]-starts[from+i]).every(d=>d>50&&d<90)&&even(from)))from++
const eight=starts.slice(from,from+9);assert.equal(eight.length,9,'eight strides in a row')
async function shape(off:boolean,seek=false){
 study.off=off;const f=await tracer(run),rows=eight.slice(0,8).map((a,i)=>{
  const q=Array.from({length:Math.min(eight[i+1],a+90)-a},(_,k)=>f(a+k)),go=(k:'withers'|'neck'|'croup')=>Math.max(...q.map(x=>x[k]))-Math.min(...q.map(x=>x[k]))
  return [go('withers'),go('neck'),go('croup')]
 })
 study.off=false;return rows
}
const now=await shape(false),was=await shape(true),spread=(r:number[][],k:number)=>{const v=r.map(x=>x[k]);return Math.max(...v)-Math.min(...v)}
console.log('eight strides from tick',eight[0],': withers',now.map(x=>x[0].toFixed(1)).join(' '),'cm, neck',now.map(x=>x[1].toFixed(1)).join(' '),'°. Before:',was.map(x=>x[0].toFixed(1)).join(' '),'and',was.map(x=>x[1].toFixed(1)).join(' '))
assert(spread(now,0)>.8&&spread(now,0)<7,'withers '+spread(now,0));assert(spread(now,1)>1.2&&spread(now,1)<9,'neck '+spread(now,1))
// Any two neighbours differ.
for(let i=1;i<8;i++)assert(Math.abs(now[i][0]-now[i-1][0])+Math.abs(now[i][1]-now[i-1][1])>.12,`stride ${i} is the one before it`)
const f=await tracer(run),a=f(eight[4]+20);f(eight[7]);f(eight[1]);const b=f(eight[4]+20);assert.equal(a.withers,b.withers);assert.equal(a.neck,b.neck)
console.log('No stride like the last')
