// How far the horse goes to and fro in one stride of the canter, in rounds that a rider really rides: the waves of the
// stride, of his mood, of the hand and of the weight all lie on top of each other there, and together they may not be
// more than a horse does. The measurements on real horses are in docs/gaits.md. Before this was watched the hips rolled
// by 18 degrees, twice as far as on any horse, and nobody saw it in a stride by itself (tools/gaits.ts).
import assert from 'node:assert/strict'
import {seen,strides,travel,type Line} from '../../tools/gait/body'
import {ridden} from '../../tools/shoot/scripted'
import {ridden as onTheFlat} from '../../tools/gait/flat'

const middle=(v:number[])=>v.sort((a,b)=>a-b)[v.length>>1]
// The most that has been measured, and a little on top for a round with turns in it, where nothing is measured on a straight track.
const most={hips:[9.5,11],tips:[16,17.5],trunk:[9,9.8],neck:[11,12],poll:[28,28.5],withers:[23,23],lean:[7.8,8.5]} as const,said:string[]=[]
for(const [ring,seed,style] of [[1,1,0],[2,2,1]]){
 const run=ridden({rider:'good',ring,seed,version:26}),at=await seen(run,{style}),all:Line[]=[]
 for(let t=1850;t<2850;t+=3)all.push(at(t))
 const flat=strides(all).filter(l=>l[0].gait>=3&&l.every(q=>q.left<0||q.left>2.6))
 assert(flat.length>8,'too few whole strides between the fences: '+flat.length)
 for(const [k,[real,top]] of Object.entries(most) as [keyof typeof most,readonly [number,number]][]){
  const m=middle(flat.map(l=>travel(l,q=>q[k])));said.push(k+' '+m.toFixed(1))
  assert(m<top,`ring ${ring}: ${k} goes ${m.toFixed(1)} to and fro in one stride, a real horse at most ${real}`)
 }
 // Hands that close on one stride and open on the next do not pump the neck: over three strides it stands where it stands.
 const mean=flat.map(l=>l.reduce((x,q)=>x+q.neck,0)/l.length),jolt=mean.slice(2).map((x,i)=>Math.abs(x-2*mean[i+1]+mean[i]))
 assert(middle(jolt)<6,`ring ${ring}: the neck goes up and down by ${middle(jolt).toFixed(1)}° from one stride to the next`)
 // A show jumper sees where he goes: the nose stands in front of the plumb line, and never far behind it.
 const nose=flat.flat().map(q=>q.nose).sort((a,b)=>a-b),usual=nose[nose.length>>1];said.push('nose '+usual.toFixed(0))
 assert(usual>9&&usual<35,`ring ${ring}: the nose is ${usual.toFixed(1)}° in front of the plumb line`)
 assert(nose[Math.floor(nose.length*.05)]>-1,`ring ${ring}: he goes behind the hand, ${nose[Math.floor(nose.length*.05)].toFixed(1)}°`)
}
// Walking into the ring and out again, on a long rein. The hips of a real horse roll by 8.5 to 10.5 degrees there and ours went
// by 2: what a rider sees of a free horse swings, and does not stand like a table on four legs. The first step out of the halt is smaller.
{
 const run=onTheFlat(),at=await seen(run,{style:0}),all:Line[]=[]
 for(let t=130;t<4180;t+=3)all.push(at(t))
 const swung=(gait:number,from:number)=>middle(strides(all).filter(l=>l[0].gait===gait&&l[0].v>from).map(l=>travel(l,q=>q.hips)))
 const walk=swung(1,1.2),trot=swung(2,2.4);said.push('walk '+walk.toFixed(1)+', trot '+trot.toFixed(1))
 assert(walk>5.5&&walk<11,`the hips roll by ${walk.toFixed(1)}° at the walk, a real horse by 8.5 to 10.5`)
 assert(trot>5&&trot<13,`the hips roll by ${trot.toFixed(1)}° at the trot, a real horse by 5.9 to 12.9`)
}
console.log('In one stride of a round, degrees and cm:',said.join(', '))
