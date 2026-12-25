// What a screen shows between two ticks of a ride. The core counts 120 a second, and a picture nearly never falls on one of them: the
// game draws what PoseBuffer makes of the two around it, at 60 pictures a second as well as in slow motion. Every other tool here looks
// at whole ticks. This one rides twice, once on whole ticks and once as a screen does, and says how far the two are apart in millimetres
// and where. On whole ticks everything can be smooth while the player sees a horse that jerks: for months the head
// was 84 mm off on average, because the means in horse/gait-change.ts forgot everything between two ticks.
//   npx tsx tools/jump/between.ts '{"rider":"near","horse":0,"site":5,"tall":150,"seed":1,"most":2500}'        60 pictures a second
//   npx tsx tools/jump/between.ts '{"horse":2,"site":0,"tall":120,"seed":3,"most":2500,"step":0.25,"off":0}'  a quarter of the speed
// Left and right are the hands of the rider, eyes his face, seat where he sits.
// step: ticks from one picture to the next, off: the first one. The worst places are named T or L for the last take-off or landing, with the
// number of the fence and the ticks since then.
import {Happens as H} from '../../content/ride-events'
import {PoseBuffer} from '../../web/pose'
import {follow} from '../../web/horse/life'
import type {Run} from '../../web/run'
import {ridden} from '../shoot/scripted'
import {skeleton} from './joints'

const legs=['LH','LF','RH','RF'],trunk=['withers','croup','poll','nose','seat','eyes'] as const,hands=['left','right']
export const parts:readonly string[]=[...trunk,...legs,...hands]
type Place=readonly [number,number,number]
export type Picture={t:number,at:Record<string,Place>}
export type Wish={rider:string,horse:number,site:number,tall:number,seed:string,most:number}
export const plain:Wish={rider:'near',horse:0,site:5,tall:150,seed:'1',most:2500}
// Every part of him in each of these moments, in metres beside the middle of the horse. They have to go forwards.
export async function pictures(wish:Partial<Wish>,moments:Iterable<number>):Promise<{run:Run,shown:Picture[]}>{
 const w={...plain,...wish},run=ridden(w as never) as Run,{actor,read}=await skeleton(run,w.horse),buffer=new PoseBuffer(),shown:Picture[]=[];let now=-1
 for(const t of moments){
  const k=Math.ceil(t-1e-9);if(k>run.rec.ticks)break
  if(k!==now){run.seek(k-1);buffer.previous.set(run.s);run.seek(k);now=k}
  const s=buffer.sample(run.s,t-k+1,run.rec.version)
  follow(actor.way,{events:run.rec.events,c:run.course,version:run.rec.version,steps:run.rec.steps},s,undefined,undefined,run.lookAt(s).rider.head)
  actor.pose(s,s[0]/120,0,run.sinceTouchdown(s),false,run.prepared,run.leanAt(s),run.lookAt(s),run.rec.version,run.shoesAt(s))
  const j=read(t,s),at:Record<string,Place>={};for(const p of trunk)at[p]=[j[p].x,j[p].y,j[p].z];legs.forEach((l,i)=>{const v=j.legs[i][5];at[l]=[v.x,v.y,v.z]});hands.forEach((h,i)=>{at[h]=actor.limbs[i].hand.position.toArray() as [number,number,number]})
  shown.push({t,at})
 }
 return {run,shown}
}
export function* every(step:number,from:number,to:number){for(let i=0;from+i*step<=to;i++)yield from+i*step}
export type Apart={part:string,mean:number,most:number,jump:number,places:{t:number,mm:number}[]}
// How far the pictures of a screen are from the straight way between the two whole ticks around them. jump is the most by which that
// changes from one picture to the next: where he goes over into the next movement a little sooner or later he is off for a moment, and nobody sees it.
export function apart(whole:readonly Picture[],shown:readonly Picture[],over=8):Apart[]{
 const ticks=new Map(whole.map(p=>[p.t,p.at]))
 return parts.map(part=>{
  let sum=0,n=0,most=0,jump=0,was:number[]|undefined;const places:{t:number,mm:number}[]=[]
  for(const {t,at} of shown){
   const k=Math.floor(t+1e-9),f=t-k,a=ticks.get(k)?.[part],b=f>1e-6?ticks.get(k+1)?.[part]:a;if(!a||!b)continue
   const off=[0,1,2].map(i=>1000*(at[part][i]-a[i]-f*(b[i]-a[i]))),mm=Math.hypot(...off);sum+=mm;n++;most=Math.max(most,mm)
   if(was)jump=Math.max(jump,Math.hypot(...off.map((x,i)=>x-was![i])));was=off
   if(mm<=over)continue
   const last=places.at(-1);if(!last||t-last.t>=12)places.push({t,mm});else if(mm>last.mm){last.t=t;last.mm=mm}
  }
  return {part,mean:sum/Math.max(1,n),most,jump,places:places.sort((a,b)=>b.mm-a.mm)}
 })
}
if(process.argv[1]?.endsWith('between.ts')){
 const o={...plain,step:2,off:.3,...JSON.parse(process.argv[2]??'{}')}
 const whole=await pictures(o,every(1,1,o.most)),screen=await pictures(o,every(o.step,1+o.off,o.most)),marks=whole.run.rec.events.filter(e=>e.type===H.TakeOff||e.type===H.Landing)
 const where=(t:number)=>{const e=marks.filter(e=>e.tick<=t+1).at(-1);return e?(e.type===H.TakeOff?'T':'L')+((e.index??0)+1)+(t<e.tick?'':'+')+(t-e.tick).toFixed(2):'start+'+t.toFixed(2)}
 for(const {part,mean,jump,places} of apart(whole.shown,screen.shown))console.log(part.padEnd(8),'mean',mean.toFixed(2).padStart(6),'mm, jumps',jump.toFixed(1).padStart(5),'mm, over 8 mm',String(places.length).padStart(3),'times ',places.slice(0,7).map(p=>p.mm.toFixed(0)+'@'+where(p.t)).join(' '))
}
