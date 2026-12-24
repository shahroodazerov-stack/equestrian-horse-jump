// The dirt of a ride comes from its clock, its effort, its weather and its events alone: it
// grows from stride to stride, a seek shows the same as riding there, and rain and a ford
// take it off again.
import assert from 'node:assert/strict'
import {Vector2} from 'three'
import {clean,groundOf,ridden as way,soilAt,soilPars} from '../../web/horse/soil'
import {ridden} from '../../tools/shoot/scripted'
import {Happens as H} from '../../content/ride-events'
import {fordsOf,type Course} from '../../content/courses'

// GLSL knows no number without a point where a float is asked for.
assert(!/[(,*]-?\d+[,)*]/.test(soilPars.replace(/\[\d+\]/g,'')),'a whole number in the shader')
const four=(d=clean())=>[...d.much.value.toArray(),...d.marks.value.toArray()]
const run=ridden({rider:'good',seed:1}),sand={...run.course,circuit:{site:6,mount:0,sand:true}} as Course,turf={...run.course,circuit:{site:0,mount:0,sand:false}} as Course
const at=(c:Course,tick:number)=>{run.seek(tick);const d=clean();soilAt(c,run.rec.events,tick,run.s[12],d);return four(d)}
for(const c of [sand,turf]){
 let last=at(c,0)
 for(let t=0;t<=5400;t+=60){const now=at(c,t);now.forEach((x,i)=>{assert(x>=0&&x<=1);assert(x>=last[i]-1e-9,`the dirt goes away by itself at ${t}`)});last=now}
 const there=at(c,4000);at(c,300);assert.deepEqual(at(c,4000),there,'a seek is dirtier')
}
assert(at(sand,0).every(x=>x===0),'dirty at the gate')
const [dust,drops,grass]=at(sand,4800);assert(dust>.6&&drops>.25&&grass===0,'too clean after forty seconds of sand')
{const [d,,g]=at(turf,4800);assert(g>.5&&d<.2)}
// Who stands does not get dirty however long it takes.
assert.equal(way(9000,0,false),0)
// Rain: no powder, more of what flies.
{const wet=groundOf({...sand,conditions:{seed:1,hour:12,cloud:1,rain:.6,wet:.9,mist:0,wind:[0,0]}} as Course,.9);assert(wet.dust===0&&wet.drops>.9&&wet.mud>.3)}
// A stumble marks the knees, the failing one more. A slip marks the quarters of that side.
{const d=clean();soilAt(turf,[{type:H.Stumble,tick:10,value:.8,limb:3},{type:H.Slip,tick:20,value:.8,limb:0}],100,.01,d);const [l,r,ql,qr]=d.marks.value.toArray();assert(r>l&&l>.2&&ql>.5&&qr===0)
 soilAt(turf,[{type:H.Stumble,tick:200,value:.8,limb:3}],100,.01,d);assert(d.marks.value.length()===0,'before it happened')}
// Through the ford: wet to the belly, cleaner below, then it dries and gets dirty again.
{const c={...run.course,mode:2,land:'autumn',circuit:undefined} as unknown as Course,e=[{type:H.Landing,tick:12000,index:fordsOf(c)[0]}],d=clean(),w=new Vector2(),go=(t:number)=>{soilAt(c,e,t,.1*t/12000,d,w);return [d.much.value.y*d.more.value.z,w.y] as const}
 const before=go(11990),after=go(12400),later=go(24000);assert(before[1]===0&&after[1]>.6&&later[1]===0);assert(after[0]<before[0]*.4&&later[0]>after[0]*2)
 let quick=0,last=go(11900)[1];for(let t=11901;t<22000;t++){const n=go(t)[1];quick=Math.max(quick,Math.abs(n-last));last=n}assert(quick<.08,'the water jumps '+quick)}
console.log('soil ok')
