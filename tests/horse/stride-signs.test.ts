// Each way of being ridden is a movement of its own (web/horse/stride-signs.ts), measured on one and the same
// stride of a real ride: collected goes up in front of a level croup, on the forehand he runs flat under a rump
// that stands high, a tight back jolts, and a cross tail strikes, comes back and rests.
import assert from 'node:assert/strict'
import {Aid,ridden as aided} from '../../web/horse/aids'
import {blank} from '../../web/horse/reactions'
import {flick} from '../../web/horse/stride-signs'
import {ridden} from '../../tools/shoot/scripted'
import {tracer} from '../../tools/shoot/trace'
const run=ridden({rider:'good'});let from=0,to=0,last=9
for(let t=760;t<1200&&!to;t++){run.seek(t);if(run.s[7]<last-.5&&last<2){if(from)to=t;else from=t}last=run.s[7]}
const of=async(said:Partial<Record<keyof typeof Aid,number>>)=>{
 const f=await tracer(run,{lay:s=>{for(const [k,v] of Object.entries({ReinL:.5,ReinR:.5,Leg:0,Flow:0,Weight:0,Frame:.47,Forehand:0,Hang:0,Against:0,Beat:0,...said}))s[Aid[k as keyof typeof Aid]]=v}}),r=[];for(let t=from-20;t<to;t++){const q=f(t);if(t>=from)r.push(q)}
 const way=(k:'withers'|'croup')=>Math.max(...r.map(q=>q[k]))-Math.min(...r.map(q=>q[k])),above=r.map(q=>q.withers-q.croup);return {withers:way('withers'),croup:way('croup'),most:Math.max(...above),least:Math.min(...above)}
}
const plain=await of({}),collected=await of({Frame:.8}),heavy=await of({Forehand:.8}),cross=await of({Against:.8})
for(const [n,q] of Object.entries({plain,collected,heavy,cross}))console.log(n.padEnd(10),'withers travel',q.withers.toFixed(1),'croup',q.croup.toFixed(1),'withers over croup',q.least.toFixed(1),'to',q.most.toFixed(1))
assert(collected.withers>plain.withers+3&&collected.croup<plain.croup-4&&collected.most>plain.most+10,'Collected does not go up in front of a level croup')
assert(collected.withers<26,'No withers travels that far')
assert(heavy.withers<plain.withers-3&&heavy.most<-6,'On the forehand he goes up and down, or the croup does not stand high')
assert(cross.croup<plain.croup-4,'A tight back swings')
// Neither collected nor hanging looks like one hard rein, and who hangs tips over more than he moves over.
const mood=(k:number,v:number)=>{const m=blank(),s=new Float32Array(192);s[4]=5.8;s[6]=3;s[7]=.3;s[19]=-1;s[Aid.ReinL]=s[Aid.ReinR]=.5;s[Aid.Frame]=.47;s[k]=v;aided(m,s,25,1,3.1);return m}
assert(Math.abs(mood(Aid.Frame,.8).bend)<.06,'A collected neck is bent');const g=mood(Aid.Hang,.5);assert(g.bank>.04&&g.bank>2*g.aside&&g.roll>.015,'He slips to the side and does not lean')
assert(g.swing<-.05,'The quarters of a horse who hangs do not go out')
// The tail: over in a tenth of a second, and it rests for longer than it moves.
let rest=0,up=0,n=0,most=0,was=0;for(let t=0;t<14.6;t+=1/120){const {side}=flick(t);if(Math.abs(side)<.12)rest++;most=Math.max(most,Math.abs(side-was));if(Math.abs(side)>.95&&Math.abs(was)<=.95)up++;was=side;n++}
console.log('the tail rests',(100*rest/n).toFixed(0),'% of the time,',up,'hard strokes in 14.6 s, at most',most.toFixed(2),'in a tick');assert(rest/n>.45&&up>=8&&most<.18)
