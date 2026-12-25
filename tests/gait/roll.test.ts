// The canter rolls. Croup and withers go up and down once in a stride, and the way there is one round wave: a lid on a wave that is far
// too large made the croup go up in a tenth of a second, stand still for as long and fall again, like a lift between two floors.
// A round wave spends a fifth of its time in the highest tenth of its way and a fifth in the lowest. Every horse on his own body, for the
// long and the heavy ones showed it most.
import assert from 'node:assert/strict'
import {ridden} from '../../tools/shoot/scripted'
import {whole} from '../../tools/gait/whole'
await Promise.all(([[{rider:'near',site:7,seed:1,tall:160},3,2000],[{rider:'beginner',site:5,seed:2,tall:110},2,4100],[{rider:'near',site:5,seed:4,tall:145},5,2000]] as const).map(async([ride,horse,from])=>{
 const strides:{croup:number,withers:number}[][]=[];let open:typeof strides[0]=[],phase=1,sound=true
 await whole(ridden({version:32,horse,...ride}),{horse,style:horse,from,to:from+1100,see({croup,withers},s){
  if(s[7]<phase-.5){if(sound&&open.length>25)strides.push(open);open=[];sound=true}
  // Only the canter between the fences: before one the croup belongs to the jump.
  phase=s[7];sound&&=s[19]<0&&s[6]===3&&s[36]<.05&&s[4]>4;open.push({croup,withers})
 }})
 assert(strides.length>6)
 for(const k of ['croup','withers'] as const){
  const all=strides.map(l=>l.map(q=>q[k])),mean=(f:(l:number[],low:number,way:number)=>number)=>all.reduce((a,l)=>{const low=Math.min(...l);return a+f(l,low,Math.max(...l)-low)},0)/all.length
  const top=mean((l,low,way)=>l.filter(x=>x>low+.9*way).length/l.length),bottom=mean((l,low,way)=>l.filter(x=>x<low+.1*way).length/l.length),fast=Math.max(...all.flatMap(l=>l.slice(1).map((x,i)=>Math.abs(x-l[i]))))
  console.log(`horse ${horse}, ${strides.length} strides, ${k}: ${mean((l,low,way)=>way).toFixed(0)} cm up and down, ${(100*top).toFixed(0)} % of it at the top, ${(100*bottom).toFixed(0)} % at the bottom, at most ${(1.2*fast).toFixed(1)} m/s`)
  assert(top<.3&&bottom<.3,`the ${k} of horse ${horse} stands still in the middle of the canter`);assert(fast<3.6,`the ${k} of horse ${horse} is thrown up or down at ${(1.2*fast).toFixed(1)} m/s`)
 }
}))
