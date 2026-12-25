// The camera behind the horse is carried by him: what each stride, a horse that pulls, one that
// doubts the fence and a stumble do to it.
import assert from 'node:assert/strict'
import {ridingLens,type Blow,type Lens} from '../../web/feel'
import {Happens,St} from '../../content/ride-events'
const canter=(with_:Record<number,number>={},events:Blow[]=[],shake=.6)=>{
 const lens=ridingLens(),s=new Float32Array(200),all:Lens[]=[]
 for(let t=0;t<120*7;t++){s[0]=t;s[4]=5.8;s[6]=3;s[7]=t/120*1.65%1;s[8]=1;s[19]=-1;for(const k in with_)s[k]=t>200?with_[k]:0;all.push({...lens.sample(s,9,shake,false,false,events)})}
 return all
}
const span=(l:Lens[],k:keyof Lens)=>{const v=l.slice(-300).map(q=>q[k]);return Math.max(...v)-Math.min(...v)},mean=(l:Lens[],k:keyof Lens)=>l.slice(-291).reduce((a,q)=>a+q[k],0)/291
const calm=canter(),pulls=canter({[St.Against]:.8}),doubts=canter({[St.Wavers]:.9}),trips=canter({},[{type:Happens.Stumble,tick:500,value:.6}])
console.log('a stride: up',(100*span(calm,'up')).toFixed(1),'cm, back',(100*span(calm,'back')).toFixed(1),'cm; he pulls: back',(100*span(pulls,'back')).toFixed(1),'cm; he doubts: up',(100*span(doubts,'up')).toFixed(1),'cm, sway',(100*span(calm,'side')).toFixed(1),'to',(100*span(doubts,'side')).toFixed(1),'cm')
// His back moves by 22 centimetres. A fifth of it reaches the eyes, and never so much that one gets sick of it.
assert(span(calm,'up')>.04&&span(calm,'up')<.07);assert(span(calm,'tilt')<.013)
assert(span(pulls,'back')>1.4*span(calm,'back')&&mean(pulls,'back')<mean(calm,'back')-.03,'he takes the lens along');assert(mean(pulls,'up')<mean(calm,'up')-.03)
assert(span(doubts,'up')<.65*span(calm,'up')&&span(doubts,'side')>1.3*span(calm,'side'),'he goes with less swing and from side to side')
// A stumble begins when the foot gives way, is deepest within a quarter of a second, and leaves nothing behind.
const fall=trips.map((q,i)=>calm[i].up-q.up),deep=fall.indexOf(Math.max(...fall))
console.log('a stumble:',(100*fall[deep]).toFixed(1),'cm down after',((deep-500)/120).toFixed(2),'s')
assert(fall.slice(0,500).every(v=>v===0)&&fall[deep]>.05&&deep-500<30&&fall.slice(500+72).every(v=>Math.abs(v)<1e-9))
// No picture jumps, and with the setting at none nothing moves at all.
for(const l of [calm,pulls,doubts,trips])for(let i=1;i<l.length;i++){assert(Math.abs(l[i].up-l[i-1].up)<.012);assert(Math.abs(l[i].tilt-l[i-1].tilt)<.003)}
for(const l of [canter({[St.Against]:.8},[],0),canter({[St.Wavers]:.9},[],0)])for(const k of ['up','side','tilt','roll'] as const)assert(span(l,k)<1e-9)
console.log('The camera behind him is carried: each stride, a pull, a doubt and a stumble.')
