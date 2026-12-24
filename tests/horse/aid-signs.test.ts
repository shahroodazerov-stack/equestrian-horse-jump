// What the rider has to see from behind, as numbers. A hand or a leg of a half already gives most of the
// sign; one hard rein brings the neck round and sends the quarters to the other side; a turn without the
// outside rein sends them into the turn; and a canter that dies away ends without a step in the back.
import assert from 'node:assert/strict'
import {Aid,pulls,ridden,since} from '../../web/horse/aids'
import {falling,gaitsOf} from '../../web/horse/gait-trunk'
import {blank,type Mood} from '../../web/horse/reactions'
const state=(said:Record<number,number>={})=>{const s=new Float32Array(200);s[4]=5.8;s[5]=s[6]=3;s[7]=.4;s[10]=1.6;s[13]=.6;s[19]=-1;s[Aid.ReinL]=s[Aid.ReinR]=.5;s[Aid.Frame]=.47;for(const k in said)s[k]=said[k];return s}
const mood=(said:Record<number,number>)=>{const m=blank(),s=state(said);ridden(m,s,since,1,3,[],pulls(s));return m}
const plain=mood({}),sign=(said:Record<number,number>,k:keyof Mood)=>(mood(said)[k] as number)-(plain[k] as number)
const share:Record<string,number>={}
for(const [name,half,full,key] of [
 ['forehand',{[Aid.Forehand]:.5},{[Aid.Forehand]:.9},'neck'],['against',{[Aid.Against]:.5},{[Aid.Against]:.9},'neck'],
 ['flow',{[Aid.Flow]:.5},{[Aid.Flow]:.9},'flag'],['frame',{[Aid.Frame]:.70},{[Aid.Frame]:.85},'neck'],['strung',{[Aid.Frame]:.25},{[Aid.Frame]:.10},'neck']
] as [string,Record<number,number>,Record<number,number>,keyof Mood][]){
 const a=sign(half,key),b=sign(full,key);share[name]=a/b
 assert(Math.abs(b)>.15&&a/b>.65&&a/b<=1.001,`${name}: half an aid gives ${(100*a/b).toFixed(0)} % of ${b.toFixed(2)}`)
}
// Above nought is to the left for the neck and to the right for the quarters.
for(const [rein,to] of [[Aid.ReinL,1],[Aid.ReinR,-1]] as const){
 const m=mood({[rein]:.95});assert(m.bend*to>.45&&m.face*to>.25,'One hard rein does not bring the head round');assert(m.swing*to>.06,'The quarters do not step out to the other side')
}
// A turn at .47 g, once with the outside rein and once without.
for(const way of [1,-1]){
 const out=way>0?Aid.ReinL:Aid.ReinR,inner=way>0?Aid.ReinR:Aid.ReinL
 const good=mood({32:.8*way,13:.63,[out]:.82,[inner]:.44}),bad=mood({32:.8*way,13:0,[out]:.32,[inner]:.58})
 assert((good.bend-bad.bend)*way>.25,'Without the outside rein the neck is not bent too far');assert((bad.swing-good.swing)*way>.08,'The quarters do not come in');assert((good.aside-bad.aside)*way>.08,'The shoulder does not fall out')
}
// He falls out of the canter while his rider still asks for it. Without a half-halt the core lets that happen below 4.17 m/s.
let step=0
for(const v of [3.7,3.9,4.1])for(const rate of [1.1,1.35,1.64]){
 const last=state({4:v,7:.999,10:rate}),trot=state({4:v,6:2,7:.001,10:rate})
 step=Math.max(step,gaitsOf(last,since).canter,gaitsOf(trot,since).trot);assert(1-falling(last,since)<.01,'What belongs to the canter is still there when it ends')
}
assert(step<.12,`The canter ends in a step of ${step.toFixed(2)}`)
console.log('Half an aid gives',Object.entries(share).map(([k,x])=>`${k} ${(100*x).toFixed(0)} %`).join(', '),`; last tick of a canter ${step.toFixed(3)}`)
