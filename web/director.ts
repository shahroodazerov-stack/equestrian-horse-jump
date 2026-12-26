// Cuts a replay the way an outside broadcast does. `cuts` tells a whole round,
// `analysis` one fence, and `plain` is the simple rule for a dressage test, for
// open country and for players who want little motion. docs/replay.md has the
// rules in words.
import type {Course} from '../content/courses'
import type {Ride} from './vault'
import {open} from './show/ground'
import type {Decisive} from './show/replay/decisive'
import {bolder} from './show/replay/pace'
import type {At,Effort,Stock} from './show/replay/stock'
import {bend,close,corner,head,homeward,low,on,over,posted,riding,row,side,sight,spring,wide,type Found,type Look,type Shot} from './show/replay/shots'
import {stateSize} from '../content/ride-events'
import {besideHim,flank} from './view/flank'
import {television,tv} from './view/tv'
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
// The four lenses of the broadcast (web/view/tv.ts). They have no eye, so the game draws them.
export const live:Record<'near'|'long'|'wire'|'rail',Shot>={
 near:{name:'near',cam:tv.fence,look:'front'},
 long:{name:'long',cam:tv.long,look:'front'},
 wire:{name:'wire',cam:tv.wire,look:'high'},
 rail:{name:'rail',cam:tv.rail,look:'side'}
}
export const cutAt=(list:Cut[],tick:number)=>{let now=list[0];for(const c of list)if(c.from<=tick)now=c;return now}
export const camAt=(list:Cut[],tick:number)=>cutAt(list,tick)?.cam??3

// In ticks, 120 a second. Nobody cuts in the last three strides before a
// take-off or before the canter is back, and no shot is shorter than
// two seconds.
export const calm=216,settle=30,least=240,most=960
// The cable begins so long before the last fence, because it needs that time to come round.
const swing=480
const near=72
// Where a camera of the game stands beside the horse: ahead, to the right, up.
const beside:Record<number,At>={3:[1,6.4,1.3],5:[3.82,-3.9,2.9],7:[1.55,6.4,3.7]}
export function eyeOf(shot:Shot,film:Stock,tick:number,aspect=16/9,inset=.2){
 const h=film.body(tick);if(shot.eye)return shot.eye(h,aspect,inset)
 const b=beside[shot.cam];if(!b)return
 const a=film.yaw(tick),x=Math.sin(a),z=-Math.cos(a)
 return {at:[h[0]+x*b[0]-z*b[1],h[1]-1.24+b[2],h[2]+z*b[0]+x*b[1]] as At,to:h,fov:33,open:.04}
}
// The same for a lens of the broadcast. It takes its place in the first picture, so it is
// asked in the order of the pictures.
const known=(s:Float32Array,film:Stock,tick:number)=>{const h=film.body(tick);s[0]=tick;s[1]=h[0];s[2]=-h[2];s[3]=film.yaw(tick);s[17]=h[1]-1.24;s[24]=film.next(tick);return h}
function crew(shot:Shot,c:Course,film:Stock){
 const lens=television(),s=new Float32Array(stateSize);let first=true
 return (tick:number,aspect=16/9,inset=.2)=>{
  known(s,film,tick)
  const {pos,target,fov}=lens(shot.cam,c,s,first,aspect,inset);first=false
  return {at:pos.toArray() as At,to:target.toArray() as At,fov,open:.01}
 }
}
// And for the one that rides along at his side in the ring: it goes to the side on which less stands (web/view/flank.ts).
function along_(shot:Shot,c:Course,film:Stock){
 const lens=besideHim(),s=new Float32Array(stateSize),[ahead,,up]=beside[shot.cam];let first=true
 return (tick:number)=>{
  const h=known(s,film,tick),q=lens(c,s,first),x=Math.sin(s[3]),z=-Math.cos(s[3]),on=ahead+q.lead+flank.away*Math.cos(q.round),off=flank.away*Math.sin(q.round);first=false
  return {at:[h[0]+x*on-z*off,h[1]-1.24+up+q.lift,h[2]+z*on+x*off] as At,to:h,fov:33,open:.04}
 }
}
// Where the lens of a shot is at each tick, asked in the order of the pictures. Nothing for one that is never in doubt.
export function lensOf(shot:Shot,c:Course,film:Stock):((tick:number)=>{at:At,to:At,fov:number,open:number})|undefined{
 if(shot.eye)return t=>eyeOf(shot,film,t)!
 if(shot.cam>=tv.fence)return crew(shot,c,film)
 if((shot.cam===3||shot.cam===7)&&(c.mode===0||c.mode===3))return along_(shot,c,film)
 if(beside[shot.cam])return t=>eyeOf(shot,film,t)!
}
// Whether he comes towards the lens. 400 mm from behind shows only a tail that doesn't get smaller.
// With a lower `turned` it is enough that he goes by.
function comes(c:Course,shot:Shot,film:Stock,from:number,to:number,turned=.25){
 const lens=lensOf(shot,c,film)!;let good=0,all=0
 for(let t=from;t<=to;t+=24){const e=lens(t),h=film.body(t),a=film.yaw(t),x=e.at[0]-h[0],z=e.at[2]-h[2];all++;if((x*Math.sin(a)-z*Math.cos(a))/Math.hypot(x,z)>turned)good++}
 return good>=all*.8
}
// How much of a stretch of the ride a shot really shows: the horse is in the frame, and
// nothing stands before it, neither a fence nor a tree in its tub nor a post of the finish.
export function shows(c:Course,shot:Shot,film:Stock,from:number,to:number,step=12){
 const lens=lensOf(shot,c,film);if(!lens)return 1
 let good=0,all=0
 for(let t=from;t<=to;t+=step){
  const e=lens(t)
  // The one behind the wing waits. He jumps into its picture over the rail, and before that
  // the wing hides him: that is what the picture is about.
  if(shot.cam===tv.fence&&!film.efforts.some(q=>t>=q.lift+.45*(q.down-q.lift)&&t<=q.down))continue
  const h=film.body(t),f=e.to.map((v,i)=>v-e.at[i]),p=h.map((v,i)=>v-e.at[i]),n=Math.hypot(...f)
  const deep=(f[0]*p[0]+f[1]*p[1]+f[2]*p[2])/n,off=Math.sqrt(Math.max(0,p.reduce((q,v)=>q+v*v,0)-deep*deep)),half=Math.tan(e.fov*Math.PI/360)*16/9
  all++;if(deep>1.5&&off<deep*half*.86&&sight(c,e.at,[h[0],h[1]+.2,h[2]],own(film,t))>-.05&&open(c,e.at,[h[0],h[1]+.2,h[2]])>-.05&&!posted(c,e.at,h[0],h[2],.4+.95*Math.abs(p[0]*Math.cos(film.yaw(t))+p[2]*Math.sin(film.yaw(t)))/Math.hypot(p[0],p[2])))good++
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
type Name='side'|'row'|'low'|'head'|'track'|'follow'|'portrait'|'stand'|'near'|'long'|'wire'
const wayOf=(film:Stock,e:Effort)=>({lift:film.body(e.lift),land:film.body(e.down),see:[-24,0,.5,1].map(k=>film.body(k<0?e.lift+k:e.lift+(e.down-e.lift)*k))})
const comes_=(film:Stock,e:Effort)=>[200,170,140,110,80,50].map(k=>film.body(Math.max(0,e.lift-k))),leaves=(film:Stock,e:Effort)=>[30,60,90,120,150,180].map(k=>film.body(Math.min(film.ticks,e.down+k)))
const make:Record<Name,(s:Scene)=>Found>={
 // Seen on the way to it and away from it as well, if there is a place for that: in many a ring he comes from behind a tree.
 side:({c,film,g})=>{const e=g.list[0],w=wayOf(film,e),of=(...more:At[])=>side(c,e.gate,{...w,see:[...more,...w.see]},1.2);return [of(...comes_(film,e),...leaves(film,e)),of(...comes_(film,e)),of(...leaves(film,e))].find(q=>q.room>.05)??of()},
 row:({c,film,g})=>row(c,g.list[0].gate,g.list.at(-1)!.gate,g.list.flatMap(e=>wayOf(film,e).see)),
 low:({c,film,g,biggest})=>{const e=biggest&&g.list.includes(biggest)?biggest:g.list.at(-1)!;return low(c,e.gate,wayOf(film,e))},
 head:({c,film,g})=>head(c,g.list.at(-1)!.gate,{...wayOf(film,g.list.at(-1)!),see:g.list.flatMap(e=>wayOf(film,e).see)}),
 track:()=>({shot:riding.track,room:0}),follow:()=>({shot:riding.follow,room:0}),
 portrait:()=>({shot:riding.portrait,room:0}),stand:()=>({shot:riding.stand,room:0}),
 // One fence alone. Of two in a row it would show the second from behind.
 near:({g})=>({shot:live.near,room:g.list.length>1?-3:0}),
 long:()=>({shot:live.long,room:0}),wire:()=>({shot:live.wire,room:0})
}
const fault=(e:Effort)=>!!(e.jump?.down||e.jump?.wet||e.stop||e.touches.length)
const length=(c:Course,g:Group)=>over(c.g[g.list[0].gate],on(c.g[g.list.at(-1)!.gate],0,0,0))[0]
// Which pictures suit a fence. The first row that fits is asked, its shots in
// this order.
type Row=[name:string,fits:(s:Scene)=>boolean,shots:Name[]]
export const table:Row[]=[
 ['the biggest oxer',({g,biggest})=>!!biggest&&g.list.includes(biggest),['near','low','head']],
 ['a combination',({c,g})=>g.list.length>1&&length(c,g)>0&&length(c,g)<17,['row','track','stand']],
 ['a line',({g})=>g.list.length>1,['long','track','head','stand','follow']],
 ['something happened',({g})=>g.list.some(fault),['side','track','stand']],
 ['the last fence',({last})=>last,['head','low','side']]
]
// Everything else goes round, the one longest unseen first.
const single:Name[]=['side','head','track','low','stand','portrait','follow'],between=['corner','long','rail','follow','wide','portrait','stand'] as const
// Somebody rides against your time. Every lens stands on the sand, near him and mostly at his side:
// one sees how fast he is, and never the empty ring from above.
const floor:Name[]=['side','low','head','track'],beside_=['track','corner','rail'] as const,ends:Name[]=['side','low','track']
// He runs along the long side, on the outer half of the ring: only there is the lens at the
// rail near him.
const along=(way:readonly At[])=>way.every((p,i)=>Math.abs(p[0])>20&&(!i||Math.abs(p[2]-way[i-1][2])>1.6*Math.abs(p[0]-way[i-1][0])))
export function cuts(film:Stock,against=false):Cut[]{
 const c=film.course,all=groups(film),seen=new Map<string,number>()
 const oxers=film.efforts.filter(e=>e.jump&&c.g[e.gate].k===1&&c.g[e.gate].l>.6),biggest=oxers.sort((a,b)=>size(c,b)-size(c,a))[0]
 const list:Cut[]=[],look=()=>list.at(-1)?.shot?.look
 const put=(from:number,shot:Shot)=>{list.push({from,cam:shot.cam,shot});seen.set(shot.name,list.length)}
 // Longest unseen first. The order of the table decides between equals.
 const rested=<N extends string>(names:readonly N[])=>[...names].sort((a,b)=>(seen.get(a)??0)-(seen.get(b)??0))
 // Close enough together that no tree in its tub slips through between two of them.
 const line=(from:number,to:number)=>{const n=Math.min(40,Math.max(8,Math.ceil((to-from)/24)));return Array.from({length:n+1},(_,k)=>film.body(from+(to-from)*k/n))}
 const opens=wide(c,line(0,Math.max(60,(all[0]?.from??300)-near)))
 put(0,opens.shot)
 all.forEach((g,k)=>{
  const s:Scene={c,film,g,last:k===all.length-1,biggest},special=against?s.last?ends:floor.filter(n=>n!=='track'):table.find(([,fits])=>fits(s))?.[2]
  const back=k?all[k-1].to+settle:0,start=Math.max(back,g.from-calm)
  let from=k?back:Math.max(start,Math.min(g.from-calm,g.from))
  const end=g.to+settle
  // The way to the last fence and the fence itself belong to the cable. Where a rail fell or
  // the biggest oxer is the last fence, there are better places.
  const cable=!against&&s.last&&k>0&&g.from-back>=swing&&g.to-g.from<600&&!(biggest&&g.list.includes(biggest))&&!g.list.some(fault)&&shows(c,live.wire,film,g.from-swing,end)>.9,lead=cable?swing:calm
  if(k&&g.from-lead-back>=least){
   // Time for a picture of its own between two fences, and on a long way for two.
   const want=cable?'high':special&&make[special[0]](s).shot.look,parts=Math.min(3,Math.ceil((g.from-lead-back)/most)),each=(g.from-lead-back)/parts
   for(let n=0;n<parts;n++){
    const a=Math.round(back+n*each),b=Math.round(a+each),way=line(a,b)
    const shots:Record<typeof between[number]|'track',()=>Shot>={track:()=>riding.track,corner:()=>corner(c,way,[look(),n===parts-1?want:undefined]).shot,wide:()=>wide(c,way,8.5,2.9).shot,follow:()=>riding.follow,portrait:()=>riding.portrait,stand:()=>riding.stand,long:()=>live.long,rail:()=>live.rail}
    const free=rested<keyof typeof shots>(against?beside_:between).filter(n=>n==='rail'?along(way):n!=='long'||comes(c,live.long,film,a,b)).map(n=>shots[n]()).filter(q=>q.look!==look()&&(!against||comes(c,q,film,a,b,-.4)))
    const seen=new Map(free.map(q=>[q,shows(c,q,film,a,b)])),pick=free.find(q=>(n<parts-1||q.look!==want)&&seen.get(q)!>.97)??[...free].sort((a,b)=>seen.get(b)!-seen.get(a)!).find(q=>seen.get(q)!>.8)
    if(pick){put(a,pick);from=g.from-lead}
   }
  }
  if(!k&&from<least)return
  if(cable){put(from,live.wire);return}
  const fine=(q:Shot,low:number)=>q.look!==look()&&(q.cam!==tv.fence||g.from-from<=least)&&shows(c,q,film,g.from-near,g.to)>=Math.min(1,low+.12)&&shows(c,q,film,from,end)>low
  const offer=[...special??[],...rested(against?floor:single)].map(n=>make[n](s)).filter(f=>f.room>-.05).map(f=>f.shot)
  put(from,offer.find(q=>fine(q,.95))??offer.find(q=>fine(q,.85))??offer.find(q=>fine(q,.7))??(against?riding.track:look()==='behind'?riding.stand:riding.follow))
 })
 // From the last fence to the line he is seen from the side, as close as he is to your time. Where
 // a post of the finish would go through that picture, he comes towards a lens behind the line.
 const home=all.at(-1),a=(home?.to??0)+settle,b=film.ticks;if(against&&home&&b-a>60){
  const stays=(q:Shot|undefined)=>!!q&&shows(c,q,film,a,b,3)>.985
  if(list.at(-1)?.shot!==riding.track||!stays(riding.track))put(a,[riding.track,homeward(c,line(a,b)).shot,corner(c,line(a,b),['behind']).shot].find(q=>stays(q)&&comes(c,q,film,a,b,-.4))??riding.track)
 }
 return list
}
// The fence at which somebody else loses it, live and only once. He comes to it from the side, then
// the lens stands beside the wing and stays there while the rail comes down, and then it has his
// face. Where that place is not free the cuts of the round are as they were.
const lies=126
export function undone(film:Stock,list:readonly Cut[],e:Effort):Cut[]{
 const c=film.course,g=groups(film).find(q=>q.list.includes(e)),fell=e.touches.find(t=>t.down),gate=c.g[e.gate];if(!g)return [...list]
 const land=e.stop?on(gate,2,0,0):film.hoof(e.down,1),see=[...wayOf(film,e).see,...(fell?[on(gate,(fell.plane?gate.l:0)+.7,0,.1)]:[])]
 const from=Math.max(0,g.from-calm),to=Math.max(g.to+settle,(fell?.tick??e.lift)+lies),way={lift:film.body(e.lift),land,see,goes:e!==g.list.at(-1)}
 // On the side of him where the lens has been, if one sees him come to the fence from there.
 const seen=([1,-1] as const).map(hold=>side(c,e.gate,fell?{...way,hold}:way,way.goes?.3:-.9)).filter(q=>q.room>-.02).map(q=>({q,on:shows(c,q.shot,film,from,e.lift)})),at=(seen.find(q=>q.on>.85)??seen.sort((a,b)=>b.on-a.on)[0])?.q;if(!at)return [...list]
 // When he has gone, the lens goes in on the rail in the sand.
 const rail=fell&&!way.goes?see[see.length-1]:undefined,shot:Shot={...at.shot,eye:(horse,aspect,inset)=>{
  const q=at.shot.eye!(horse,aspect,inset);if(!rail)return q
  const k=Math.min(1,Math.max(0,(over(gate,horse)[0]-gate.l-2.4)/5)),n=.55*k*k*(3-2*k);return {...q,to:q.to.map((v,i)=>v+n*(rail[i]+(i===1?.35:0)-v)) as At,fov:q.fov*(1-.7*n)}
 }}
 const line=Array.from({length:7},(_,k)=>film.body(Math.min(film.ticks,to+40*k))),face=[riding.portrait,corner(c,line,['behind']).shot,riding.track].find(q=>q.look!=='behind'&&shows(c,q,film,to,Math.min(film.ticks,to+240))>.85)??riding.follow
 const before=list.filter(q=>q.from<=from-least||q===list[0]),put=(from:number,shot:Shot):Cut=>({from,cam:shot.cam,shot})
 return [...before,put(from,shot),put(to,face),...list.filter(q=>q.from>=to+least)]
}
const size=(c:Course,e:Effort)=>c.g[e.gate].h+.45*c.g[e.gate].l
// The decisive fence: from behind on the way to it, from the side when the horse leaves
// the ground, at the rail when the hoof is there, and from the side again.
export function analysis(film:Stock,d:Decisive,brief=false):Cut[]{
 const c=film.course,{effort:e,hoof}=d.study,list:Cut[]=[],put=(from:number,shot:Shot)=>{if(!list.length||from>list.at(-1)!.from)list.push({from:Math.max(from,d.from),cam:shot.cam,shot})}
 const see=[...wayOf(film,e).see,...hoof?[hoof.at]:[]],lift=d.study.take?.at??film.body(e.lift),land=e.stop?film.body(e.lift+40):film.hoof(e.down,1)
 if(d.bend){
  // The lens inside the turn, as long as he turns. A longer way to the fence is seen from behind.
  const a=Math.max(d.from,d.bend.from-20),b=Math.min(d.bend.to+60,e.lift-near),way=Array.from({length:12},(_,k)=>film.body(a+(b-a)*k/11)),q=bend(c,way);put(d.from,q.room>-.2?q.shot:wide(c,way,15).shot)
  if(e.lift-58-b>170)put(b,riding.follow)
 }
 else put(d.from,riding.follow)
 const way={lift,land:e.stop?on(c.g[e.gate],2,0,0):land,see},across=side(c,e.gate,way)
 // What is praised is the take-off, so after the finish the lens is there and nowhere else.
 const bold=brief&&d.kind==='bold'?spring(c,e.gate,way):undefined
 if(bold&&bold.room>.05){put(e.lift-bolder,bold.shot);return list}
 put(e.lift-58,across.shot)
 // Where a rail comes down is hidden from the camera at the take-off.
 const g=c.g[e.gate],hold=over(g,across.shot.eye!(lift,16/9,.2).at)[1]>0?1:-1
 const after=d.kind==='rail'?side(c,e.gate,{...way,see:[...see,on(g,(hoof?.plane?g.l:0)+.7,0,.1)],hold}):across
 // Shown briefly after the finish, a turn is about the turn.
 if(hoof&&!(brief&&d.bend)){
  const at=close(c,e.gate,hoof.at,hoof.plane)
  if(at.room>0){put(hoof.tick-14,at.shot);put(hoof.tick+15,after.shot)}
 }
 return list
}
export type {Look}
