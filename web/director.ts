// Cuts a replay the way an outside broadcast does. `cuts` tells a whole round,
// `analysis` one fence, and `plain` is the simple rule for a dressage test, for
// open country and for players who want little motion. docs/replay.md has the
// rules in words.
import type {Course} from '../content/courses'
import type {Ride} from './vault'
import type {Decisive} from './show/replay/decisive'
import type {At,Effort,Stock} from './show/replay/stock'
import {close,corner,head,low,on,over,riding,row,side,sight,wide,type Found,type Look,type Shot} from './show/replay/shots'
// `cam` is the camera of the game at that moment. A `shot` with an eye of its
// own takes the picture in its place.
export type Cut={from:number,cam:number,shot?:Shot}
const turns=[3,7,5,3,5,7]
export function plain(r:Pick<Ride,'events'|'ticks'|'c'>):Cut[]{
 const list:Cut[]=[{from:0,cam:r.c.mode===1?7:0}]
 const cut=(from:number,cam:number)=>{
  const last=list.at(-1)!
  if(from<=last.from+100&&list.length>1)last.cam=cam
  else if(cam!==last.cam)list.push({from,cam})
 }
 if(r.c.mode===1){
  // A test is judged from the side, with a closer look now and then.
  for(let t=1500,i=0;t<r.ticks-500;t+=1400,i++)cut(t,[3,7,5,7][i%4])
  return list
 }
 const lifts=r.events.filter(e=>e.type===3)
 lifts.forEach((e,i)=>{
  const land=r.events.find(q=>q.type===12&&q.tick>e.tick)?.tick??e.tick+110,next=lifts[i+1]?.tick??r.ticks
  const trouble=r.events.some(q=>[6,7,8,14].includes(q.type)&&q.index===e.index)
  // Related fences stay in one shot.
  if(i&&e.tick-150<list.at(-1)!.from+60)return
  cut(e.tick-140,trouble?3:turns[i%turns.length])
  const gap=next-land
  if(gap>330)cut(land+70,i%3===1?7:0)
 })
 return list
}
export const cutAt=(list:Cut[],tick:number)=>{let now=list[0];for(const c of list)if(c.from<=tick)now=c;return now}
export const camAt=(list:Cut[],tick:number)=>cutAt(list,tick)?.cam??3

// In ticks, 120 a second. Nobody cuts in the last three strides before a
// take-off or before the canter is back, and no shot is shorter than
// two seconds.
export const calm=216,settle=30,least=240,most=960
const near=72
// Where a camera of the game stands beside the horse: ahead, to the right, up.
const beside:Record<number,At>={3:[1,6.4,1.3],5:[3.82,-3.9,2.9],7:[1.55,6.4,3.7]}
export function eyeOf(shot:Shot,film:Stock,tick:number,aspect=16/9,inset=.2){
 const h=film.body(tick);if(shot.eye)return shot.eye(h,aspect,inset)
 const b=beside[shot.cam];if(!b)return
 const a=film.yaw(tick),x=Math.sin(a),z=-Math.cos(a)
 return {at:[h[0]+x*b[0]-z*b[1],h[1]-1.24+b[2],h[2]+z*b[0]+x*b[1]] as At,to:h,fov:33,open:.04}
}
// How much of a stretch of the ride a shot really shows: the horse is in the frame, and
// nothing stands before it.
export function shows(c:Course,shot:Shot,film:Stock,from:number,to:number,step=12){
 if(!shot.eye&&!beside[shot.cam])return 1
 let good=0,all=0
 for(let t=from;t<=to;t+=step){
  const e=eyeOf(shot,film,t)!,h=film.body(t),f=e.to.map((v,i)=>v-e.at[i]),p=h.map((v,i)=>v-e.at[i]),n=Math.hypot(...f)
  const deep=(f[0]*p[0]+f[1]*p[1]+f[2]*p[2])/n,off=Math.sqrt(Math.max(0,p.reduce((q,v)=>q+v*v,0)-deep*deep)),half=Math.tan(e.fov*Math.PI/360)*16/9
  all++;if(deep>1.5&&off<deep*half*.86&&sight(c,e.at,[h[0],h[1]+.2,h[2]],own(film,t))>-.05)good++
 }
 return all?good/all:0
}
// The fence under the horse just now may stand before it: it is what we look at.
const own=(film:Stock,t:number)=>film.efforts.find(e=>t>e.lift-150&&t<e.down+90)?.gate??-1
type Group={list:Effort[],from:number,to:number}
// Fences so close behind each other that nobody may cut between them.
export function groups(film:Stock):Group[]{
 const all:Group[]=[]
 for(const e of film.efforts){
  const g=all.at(-1)
  if(g&&e.lift-g.to<calm+settle)(g.list.push(e),g.to=e.down);else all.push({list:[e],from:e.lift,to:e.down})
 }
 return all
}
type Scene={c:Course,film:Stock,g:Group,last:boolean,biggest?:Effort}
type Name='side'|'row'|'low'|'head'|'track'|'follow'|'portrait'|'stand'
const wayOf=(film:Stock,e:Effort)=>({lift:film.body(e.lift),land:film.body(e.down),see:[-24,0,.5,1].map(k=>film.body(k<0?e.lift+k:e.lift+(e.down-e.lift)*k))})
const make:Record<Name,(s:Scene)=>Found>={
 side:({c,film,g})=>side(c,g.list[0].gate,wayOf(film,g.list[0]),1.2),
 row:({c,film,g})=>row(c,g.list[0].gate,g.list.at(-1)!.gate,g.list.flatMap(e=>wayOf(film,e).see)),
 low:({c,film,g,biggest})=>{const e=biggest&&g.list.includes(biggest)?biggest:g.list.at(-1)!;return low(c,e.gate,wayOf(film,e))},
 head:({c,film,g})=>head(c,g.list.at(-1)!.gate,{...wayOf(film,g.list.at(-1)!),see:g.list.flatMap(e=>wayOf(film,e).see)}),
 track:()=>({shot:riding.track,room:0}),follow:()=>({shot:riding.follow,room:0}),
 portrait:()=>({shot:riding.portrait,room:0}),stand:()=>({shot:riding.stand,room:0})
}
const fault=(e:Effort)=>!!(e.jump?.down||e.jump?.wet||e.stop||e.touches.length)
const length=(c:Course,g:Group)=>over(c.g[g.list[0].gate],on(c.g[g.list.at(-1)!.gate],0,0,0))[0]
// Which pictures suit a fence. The first row that fits is asked, its shots in
// this order.
type Row=[name:string,fits:(s:Scene)=>boolean,shots:Name[]]
export const table:Row[]=[
 ['the biggest oxer',({g,biggest})=>!!biggest&&g.list.includes(biggest),['low','head']],
 ['a combination',({c,g})=>g.list.length>1&&length(c,g)>0&&length(c,g)<17,['row','track','stand']],
 ['a line',({g})=>g.list.length>1,['track','head','stand','follow']],
 ['something happened',({g})=>g.list.some(fault),['side','track','stand']],
 ['the last fence',({last})=>last,['head','low','side']]
]
// Everything else goes round, the one longest unseen first.
const single:Name[]=['side','head','track','low','stand','portrait','follow'],between=['corner','follow','wide','portrait','stand'] as const
export function cuts(film:Stock):Cut[]{
 const c=film.course,all=groups(film),seen=new Map<string,number>()
 const oxers=film.efforts.filter(e=>e.jump&&c.g[e.gate].k===1&&c.g[e.gate].l>.6),biggest=oxers.sort((a,b)=>size(c,b)-size(c,a))[0]
 const list:Cut[]=[],look=()=>list.at(-1)?.shot?.look
 const put=(from:number,shot:Shot)=>{list.push({from,cam:shot.cam,shot});seen.set(shot.name,list.length)}
 // Longest unseen first. The order of the table decides between equals.
 const rested=<N extends string>(names:readonly N[])=>[...names].sort((a,b)=>(seen.get(a)??0)-(seen.get(b)??0))
 const line=(from:number,to:number)=>Array.from({length:9},(_,k)=>film.body(from+(to-from)*k/8))
 const opens=wide(c,line(0,Math.max(60,(all[0]?.from??300)-near)))
 put(0,opens.shot)
 all.forEach((g,k)=>{
  const s:Scene={c,film,g,last:k===all.length-1,biggest},special=table.find(([,fits])=>fits(s))?.[2]
  const back=k?all[k-1].to+settle:0,start=Math.max(back,g.from-calm)
  let from=k?back:Math.max(start,Math.min(g.from-calm,g.from))
  if(k&&g.from-calm-back>=least){
   // Time for a picture of its own between two fences, and on a long way for two.
   const want=special&&make[special[0]](s).shot.look,parts=Math.min(3,Math.ceil((g.from-calm-back)/most)),each=(g.from-calm-back)/parts
   for(let n=0;n<parts;n++){
    const a=Math.round(back+n*each),b=Math.round(a+each),way=line(a,b)
    const shots:Record<typeof between[number],()=>Shot>={corner:()=>corner(c,way,[look(),n===parts-1?want:undefined]).shot,wide:()=>wide(c,way,8.5,2.9).shot,follow:()=>riding.follow,portrait:()=>riding.portrait,stand:()=>riding.stand}
    const free=rested(between).map(n=>shots[n]()).filter(q=>q.look!==look())
    const pick=free.find(q=>(n<parts-1||q.look!==want)&&shows(c,q,film,a,b)>.93)??free.find(q=>shows(c,q,film,a,b)>.8)
    if(pick){put(a,pick);from=g.from-calm}
   }
  }
  if(!k&&from<least)return
  const end=g.to+settle,fine=(q:Shot,low:number)=>q.look!==look()&&shows(c,q,film,g.from-near,g.to)>=Math.min(1,low+.12)&&shows(c,q,film,from,end)>low
  const offer=[...special??[],...rested(single)].map(n=>make[n](s)).filter(f=>f.room>-.05).map(f=>f.shot)
  put(from,offer.find(q=>fine(q,.85))??offer.find(q=>fine(q,.7))??(look()==='behind'?riding.stand:riding.follow))
 })
 return list
}
const size=(c:Course,e:Effort)=>c.g[e.gate].h+.45*c.g[e.gate].l
// The decisive fence: from behind on the way to it, from the side when the horse leaves
// the ground, at the rail when the hoof is there, and from the side again.
export function analysis(film:Stock,d:Decisive):Cut[]{
 const c=film.course,{effort:e,hoof}=d.study,list:Cut[]=[],put=(from:number,shot:Shot)=>{if(!list.length||from>list.at(-1)!.from)list.push({from:Math.max(from,d.from),cam:shot.cam,shot})}
 const see=[...wayOf(film,e).see,...hoof?[hoof.at]:[]],lift=d.study.take?.at??film.body(e.lift),land=e.stop?film.body(e.lift+40):film.hoof(e.down,1)
 if(d.kind==='turn')put(d.from,wide(c,Array.from({length:9},(_,k)=>film.body(d.from+(e.lift-near-d.from)*k/8)),15).shot)
 else put(d.from,riding.follow)
 const way={lift,land:e.stop?on(c.g[e.gate],2,0,0):land,see},across=side(c,e.gate,way)
 put(e.lift-58,across.shot)
 // Where a rail comes down is hidden from the camera at the take-off.
 const g=c.g[e.gate],hold=over(g,across.shot.eye!(lift,16/9,.2).at)[1]>0?1:-1
 const after=d.kind==='rail'?side(c,e.gate,{...way,see:[...see,on(g,(hoof?.plane?g.l:0)+.7,0,.1)],hold}):across
 if(hoof){
  const at=close(c,e.gate,hoof.at,hoof.plane)
  if(at.room>0){put(hoof.tick-14,at.shot);put(hoof.tick+15,after.shot)}
 }
 return list
}
export type {Look}
