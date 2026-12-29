// The landscapes as they were before the courses had questions in them: single
// fences of five metres on straight lines. Nobody rides them any more, but a
// ride that was saved then carries their fences, and the vault has to know them.
import {gate,len,length,type Course,type Gate,type P} from './courses'
import {after,bent,brush,built,coast,corner,ditch,drop,either,flat,lands,log,loop,on,one,over,pond,round,table,thenOn as then,track as lay,trailOf,up,type Land,type Site} from './country'

const rand=(seed:number)=>()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
function track(l:Land):Course{
 const pts=l.strand?coast(l):loop(l),n=pts.length
 // Close the loop but leave a gap between the finish and the start.
 const spline=(i:number):P=>{const k=Math.floor(i),t=i-k;return [0,1].map(j=>{const [a,b,c,d]=[-1,0,1,2].map(q=>pts[(k+n+q)%n][j]);return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*b-a-3*c+d)))}) as P}
 let route:P[]=[],last=spline(0);route.push(last)
 for(let i=1;i<=24000;i++){const q=spline(i/24000*(n-.36)),a=q[0]-last[0],b=q[1]-last[1];if(a*a+b*b>.3&&len(q,last)>=.55){route.push(q);last=q}}
 const total=length(route),pace=route.slice(1).map((q,i)=>len(route[i],q)),station=(d:number)=>{
  let i=0;while(i<route.length-2&&d>pace[i])d-=pace[i++]
  const a=route[i],b=route[i+1],w=len(a,b),f:P=[(b[0]-a[0])/w,(b[1]-a[1])/w];return {p:[a[0]+d*f[0],a[1]+d*f[1]] as P,f}
 }
 // How far the heading turns over forty metres either side.
 const bend=(d:number)=>{const a=station(Math.max(0,d-26)).f,b=station(d).f,c=station(Math.min(total-1,d+18)).f;return Math.max(Math.acos(Math.min(1,a[0]*b[0]+a[1]*b[1])),Math.acos(Math.min(1,c[0]*b[0]+c[1]*b[1])))}
 // The run into the water starts seven metres before the middle of the river.
 const fords:number[]=[],wet:number[]=[]
 if(!l.strand)for(const q of [l.a,l.b]){let best=1e9,at=0,d=0;for(let i=1;i<route.length;i++){d+=len(route[i-1],route[i]);const k=len(route[i],q);if(k<best){best=k;at=d}}wet.push(at-7)}
 const spots:number[]=[],r=rand(l.seed*104729)
 for(let d=92;d<total-70;){
  const near=wet.find(w=>Math.abs(w-d)<74&&!spots.includes(w))
  if(near!==undefined){spots.push(near);d=near+88+r()*34;continue}
  // Settle on the straightest stride within reach.
  let best=d,score=9;for(let q=d-16;q<=d+34;q+=2){if(wet.some(w=>Math.abs(w-q)<62)||q>total-62)continue;const s=bend(q)+.0016*Math.abs(q-d);if(s<score){score=s;best=q}}
  if(score<.30)spots.push(best)
  d=best+92+r()*46
 }
 const g:Gate[]=[gate(station(0).p,station(0).f)],kinds=[5,3,5,3,4,5,3,5,5,3,5,3,3,5,3,4,3,5]
 spots.forEach((d,i)=>{
  const {p,f}=station(d),ford=wet.includes(d),k=ford?3:kinds[(i+l.seed)%kinds.length]
  if(ford)fords.push(i+1)
  g.push(gate(p,f,i+1,ford?.74:k===6?.25:.88+(i*7%4)*.06,k===6?1.6:.35,(i+l.seed)%6,0,k,5))
 })
 g.push(gate(route.at(-1)!,station(total-.5).f,spots.length+1))
 const hill=length(route,true)
 return {id:'xc-'+l.id,name:l.name,mode:2,night:false,land:l.id,fords,question:l.line,g,route,spawn:[route[0][0]-14*g[0].d[0],route[0][1]-14*g[0].d[1]],yaw:Math.atan2(...g[0].d),len:hill,limit:Math.ceil(hill/9)}
}
// The six with steps and corners as they were for a day: the longer way ran beside the straight
// one and cost a third of a second, so nobody had a reason to dare anything (until 25 December).
const beside:Record<string,readonly Site[]>={
 alps:[one(log(.98)),one(table(1.05,1.0)),one(brush(1.08)),built({beside:3,tail:14,back:14},either(up(.9)),after(7.6,either(log(1.0,1.8)))),one(brush(1.10)),one(table(1.10,1.3)),
  one(log(1.02),on(6,pond()),on(7,either(brush(1.05,1.8)))),one(brush(1.10)),bent(table(1.08),on(6,either(brush(1.06,1.9)))),one(table(1.12,1.3)),round(one(log(1.05),then(2,either(log(1.02,1.7))),then(3,either(brush(1.05,1.7))))),one(brush(1.10)),bent(table(1.10,1.2),on(7,either(log(1.04,1.8)))),one(table(1.08,1.1),then(3,either(brush(1.06,1.6)))),
  one(log(1.02),on(5,pond()),on(7,either(log(1.02,1.7)))),one(brush(1.10)),one(table(1.10,1.2)),one(brush(1.05))],
 autumn:[one(log(1.0)),one(brush(1.10)),one(table(1.10,1.1)),one(table(1.08,1.0),then(2,either(brush(1.06,1.6)))),one(brush(1.12)),
  one(log(1.05)),built({ramp:[20,12,1.05],wide:7},either({...over(log(.85,5,.45),1.05),ford:true},.72),on(7,either(brush(1.06,1.6)))),one(table(1.12,1.3)),bent(table(1.10,1.2),on(6,either(brush(1.08,1.65)))),one(brush(1.12)),one(log(1.05),then(2,ditch(1.8)),then(2,either(log(1.05,1.6)))),one(brush(1.12)),round(one(brush(1.10),then(2,either(brush(1.06,1.6))),then(3,either(brush(1.06,1.6))))),one(table(1.12,1.3)),
  one(log(1.05),on(5,pond()),on(7,either(log(1.05,1.6)))),bent(brush(1.12),on(6,either(brush(1.08,1.9)))),one(brush(1.05))],
 lavender:[one(log(.92)),one(brush(1.02)),one(table(1.0,1.0)),one(ditch(1.7),then(3,either(brush(1.0,1.7)))),one(brush(1.04)),one(table(1.04)),
  one(pond(),on(7,either(log(.98,1.6)))),one(brush(1.05)),bent(table(1.04),on(7,either(brush(1.02,1.6)))),one(log(1.0)),built({wide:10,beside:3,loop:1.22},either(drop(.9)),after(8.2,either(up(.9))),after(7.6,either(brush(1.0,1.6)))),one(brush(1.04)),one(table(1.06,1.2)),bent(brush(1.04),on(6,either(log(1.0,1.6)))),one(table(1.04)),
  one(log(.98),on(6,pond()),on(8,either(brush(1.0,1.6)))),one(brush(1.04)),one(log(1.0)),one(brush(1.0))],
 heather:[one(log(.95)),one(brush(1.05)),one(table(1.04,1.0)),one(log(1.0),then(3,either(log(1.0,1.8)))),one(brush(1.06)),built({beside:3,loop:1.05},either(up(.7)),after(4.1,either(up(.7))),after(9.4,either(drop(1.4)))),
  one(pond(),on(7,either(brush(1.02,1.8)))),one(table(1.06,1.2)),bent(log(1.02),on(7,either(brush(1.04,1.7)))),one(log(1.02)),one(log(1.0),then(2,ditch(1.7)),then(2,either(log(1.0,1.7)))),one(brush(1.08)),one(table(1.08,1.2)),one(brush(1.05),then(3,either(brush(1.02,1.7)))),one(brush(1.06)),
  one(log(1.0),on(6,pond()),on(7,either(log(1.0,1.8)))),one(brush(1.06)),one(table(1.05)),one(brush(1.02))],
 bluegrass:[one(log(.90)),one(brush(1.0)),one(table(.98,1.0)),one(log(.95),then(3,either(brush(.95,1.65)))),one(brush(1.0)),one(table(1.0)),
  one(pond(),on(8,either(brush(.95,1.65)))),one(table(1.02)),one(ditch(1.6)),bent(brush(1.0),on(7,either(log(.95,1.6)))),one(log(.95)),
  round(one(table(1.0,1.0),then(3,either(corner(1.0,1.4,2.2,1))))),one(brush(1.02)),one(table(1.02,1.2)),one(log(.95),on(6,pond())),one(brush(1.0)),one(log(.98)),bent(log(.95),on(7,either(brush(.95,1.6)))),one(brush(.98))],
 jungle:[one(log(.96)),one(brush(1.06)),one(table(1.06,1.0)),one(table(1.04,1.0),then(3,either(brush(1.04,1.9)))),one(brush(1.08)),one(table(1.08,1.2)),
  one(pond(),on(7,either(brush(1.04,1.8)))),one(brush(1.08)),bent(log(1.02),on(6,either(brush(1.04,1.85)))),one(table(1.08,1.2)),one(brush(1.06),then(2,either(brush(1.04,1.9))),then(3,either(brush(1.04,1.9)))),one(brush(1.08)),one(table(1.08,1.3)),bent(brush(1.06),on(6,either(log(1.02,1.65)))),one(log(1.04)),round(one(table(1.06,1.1),then(3,either(corner(1.02,1.4,2.1,1)))),1.05),
  one(log(1.0),on(5,pond()),on(7,either(brush(1.04,1.8)))),one(table(1.06)),one(log(1.02)),one(brush(1.04))]
}
// All eight had their ground flat and no corners before that (`flat` in country.ts).
// Laid out when the first of them is asked for: a save with such a ride needs them, and no other start.
let all:readonly Course[]|undefined
export const trailsBefore=():readonly Course[]=>all??=[...lands.map(track),...lands.map(l=>trailOf(l.id)!),...lands.filter(l=>beside[l.id]).map(l=>lay(l,beside[l.id],'cross-'+l.id))]
