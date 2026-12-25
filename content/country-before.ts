// The landscapes as they were before the courses had questions in them: single
// fences of five metres on straight lines. Nobody rides them any more, but a
// ride that was saved then carries their fences, and the vault has to know them.
import {gate,len,length,type Course,type Gate,type P} from './courses'
import {coast,flat,lands,loop,trailOf,type Land} from './country'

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
// Six of the eight had their ground flat and no corners until 24 December (`flat` in country.ts).
export const trailsBefore:readonly Course[]=[...lands.map(track),...lands.filter(l=>flat[l.id]).map(l=>trailOf(l.id)!)]
