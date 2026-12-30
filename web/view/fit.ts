// WHICH PICTURE FITS THIS COMPUTER. Auto used to have three pictures to choose from, and a card between two of them
// got the plainer one. Here stand ten, from everything we have down to the least, in the order in which an eye misses things:
// first the many looks of the blur, then shadows of leaves and far beds, then points of the picture. The coat of
// the horse, the light and the footing are the last to give way. The best one whose work the card can do in
// time is taken, and what is left over goes into more points.
//
// The work of a picture is an estimate in thousand million sums, for a card does about as many
// as its maker says. What it really took is measured during the rides (web/view/card.ts) and puts
// the estimate right for this computer, so an error in it lasts for one ride.
import {performance as least,balanced,cinematic,type Preset} from './rows'
const row=(from:Preset,change:Partial<Preset>):Preset=>({...from,...change})
export const rungs:readonly Preset[]=[
 row(cinematic,{scale:[1.15,1.5],brief:20,passes:{samples:4,arcs:4,steps:7,blur:60,beams:34}}),
 cinematic,
 row(cinematic,{passes:{samples:4,arcs:3,steps:5,blur:32,beams:18}}),
 row(cinematic,{passes:{samples:4,arcs:3,steps:5,blur:28,beams:16},plants:.8,leafShade:true,farShade:3072,slant:4}),
 row(cinematic,{scale:[1,1],nearShade:2560,passes:{samples:4,arcs:2,steps:5,blur:28,beams:16},plants:.7,leafShade:true,farShade:3072,brief:8,slant:4}),
 balanced,
 row(balanced,{passes:{samples:4,arcs:2,steps:5,blur:20,beams:10},plants:.5,farShade:2048}),
 row(balanced,{scale:[.8,.8],passes:{samples:4,arcs:2,steps:4,blur:14,beams:8},plants:.45,farShade:1536,nearShade:1536}),
 row(least,{scale:[.8,.8]}),
 least
]
// Thousand million sums: for the picture as such, and for each million points of it.
// Calibrated for the fused direct-GL post-FX, static/dynamic shadow split, IGN PCSS and mega-batched renderer.
export function work(p:Preset){
 const {samples,arcs,steps,blur,beams}=p.passes,shade=((p.nearShade||3072)**2+p.farShade**2)/1e6
 return {fixed:(p.low?.22:.55)+.045*shade+(p.low?.8:1.8)*p.plants*(p.leafShade?.85:1),point:p.rich?(p.slant>4?2.75:2.45)+.035*samples+.02*(2*arcs*steps+blur+beams):1.45}
}
const goal=13 // ms of a picture at sixty a second. The rest is for what else the computer does
export type Window={width:number,height:number,density:number}
const points=(w:Window,scale:number)=>w.width*w.height*scale*scale/1e6
export const costs=(p:Preset,w:Window,scale:number)=>{const q=work(p);return q.fixed+q.point*points(w,scale)}
// On a large display a rich picture of 1700 points across, filled in from the last ones, looks better than a plain one with every point.
// The two richest are for whoever has the points as well.
const enough=(rung:number)=>rung?rung===1?2000:1700:2240
export function fit(power:number,w:Window,from=0,room=goal){
 const can=power*room
 for(let i=from;;i++){
  const p=rungs[i],most=Math.min(p.scale[1],Math.max(p.scale[0],w.density)),low=i===rungs.length-1?p.scale[0]:Math.min(p.scale[0],Math.max(.5,enough(i)/w.width))
  if(costs(p,w,low)>can&&i<rungs.length-1)continue
  const q=work(p),scale=Math.sqrt(Math.max(0,can-q.fixed)/(q.point*points(w,1)))
  // In steps, or every ride would have new surfaces to draw on.
  return {rung:i,scale:Math.min(most,Math.max(low,Math.floor(scale*50)/50))}
 }
}
// What pictures from files may take. Too much of it and the card fetches them again in every picture, which jerks far
// worse than anything else here. `gigabytes` is what the browser says of the memory of the computer, eight at the most.
export const filesFor=(rung:number,gigabytes=8,shared=false)=>{
 const own=rungs[rung].pictures,cap=gigabytes<=2?1024:gigabytes<=4?(shared?1024:2048):shared&&rung>4?2048:0
 return own&&cap?Math.min(own,cap):own||cap
}
