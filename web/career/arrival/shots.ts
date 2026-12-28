// Where the lenses of an arrival stand: one high over the ring, one at eye height inside
// the gate, one long one on the head. The one that reads the board of winners is in board.ts. Each is a pure function of the course and of where
// the horse is, so tests/career/arrival.test.ts can judge all places without a picture.
import {stops} from '../../../content/circuit'
import type {Course,P} from '../../../content/courses'
import {floorOf,inside} from '../../../content/small'
import {entryOf,signTall} from '../../arena/entry'
import {crane} from '../../crane'
import {heightOn} from '../../wild-relief'
import {free,open} from '../../show/ground'
import {on,sight,type Eye} from '../../show/replay/shots'
import type {At} from '../../show/replay/stock'
import type {Does} from './look'
import type {Way} from './walk'
const {abs,atan,hypot,max,min,sin,cos,PI}=Math
export type Kind='place'|'ring'|'wall'|'head'
// `t` goes from 0 to 1 while the shot is on.
export type Lens=(t:number,horse:At,aspect:number)=>Eye
export const gap=(a:At,b:At)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
const wild=(c:Course)=>c.mode===2,ground=(c:Course,x:number,z:number)=>wild(c)?heightOn(c,x,-z):0
const degrees=(half:number,away:number)=>2*atan(half/away)*180/PI
// The angle that shows `tall` metres above and below the middle, and on an upright screen
// at least `wide` metres to each side.
const angle=(tall:number,wide:number,away:number,aspect:number)=>degrees(max(tall,wide/aspect),away)

// --- The way of the horse ----------------------------------------------------------
// Down the lane from behind the gate, or in open country from where the ride begins.
export const pace=1.5
const door=-64.5
export function wayIn(c:Course,does:Does,lasts:number):Way{
 const from:P=wild(c)?[c.spawn[0]-3*sin(c.yaw),c.spawn[1]-3*cos(c.yaw)]:[entryOf(c),door],yaw=wild(c)?c.yaw:0
 // He stands a second and a half after the picture has gone to his head.
 return {from,yaw,...(does==='walks'||does==='fence'?{}:{halt:pace*(lasts+1.15),...(does==='looks'?{wait:1.3}:{})})}
}
// Up to a fence and no nearer than `off` metres. Nothing where something stands on the way.
const off=4.6
export function wayTo(c:Course,i:number):Way|undefined{
 const g=c.g[i],yaw=Math.atan2(...g.d),[x,,z]=on(g,-off-1.3,0,0)
 for(let d=off;d<off+4;d+=.5){const [a,,b]=on(g,-d,0,0);if(!wild(c)&&free(c,a,-b)<.9)return}
 return {from:[x,-z],yaw,halt:1.3}
}

// --- The place ------------------------------------------------------------------------
// Metres to the right, up and towards the gate, and what the lens looks at. A place
// without a line of its own is seen from where its crane stands, but from higher.
type View=[at:At,to:At,fov:number]
const views:Record<string,View[]>={
 // The great stair and its clock, from the sand: they say at once which hall this is. Then
 // the roof, from low down as whoever stands there sees it, and once from the gallery,
 // with the shadow of its ribs on the sand.
 // The cube over the ring from low down in the sand, and the whole bowl from the seats beside the gate.
 palexpo:[[[-15,1.8,47],[8,9,10],60],[[-24,7.6,44],[8,3,4],60],[[24,6.2,-24],[-8,4,34],58]],
 bercy:[[[12.5,1.8,46],[-1,11,14],62],[[-19.5,8.6,48],[4,3.5,10],60],[[13.6,6.2,1.5],[-6,5,40],58]],
 paris:[[[17.5,1.9,-37.5],[0,8.5,-52],62],[[-8,3.4,55],[2,26,-24],64],[[-17,15,56],[7,5,-15],56]],
 // The port and the wall of the boulevard from the first rail; along the quay with the masts; from the deck above the red stand down on the sand.
 monaco:[[[-11,3.4,19.5],[36,5,12],56],[[-6,2.4,26],[40,5,-8],62],[[18.2,6.8,26.2],[-12,0,4],58]],
 // From a seat behind the gate over the whole beach ring, then from the sand to the white sails.
 ramatuelle:[[[-12,8.1,58.4],[-1,2.5,-20],43],[[8,2.4,30],[-20,3,2],55],[[4.4,2.3,-12.2],[-9,3.5,24],56]],
 // The two long stands under their flags, the judges' house with the screens, and once from the top row.
 cascais:[[[14,2.4,6],[-40,4,-6],50],[[-6,2.4,14],[-22,3,60],55],[[-31.4,5.6,-11.4],[5,2,26],54]],
 // The lawn from the bank beside the gate, the grandstand from the grass, the far corner with the heath behind.
 falsterbo:[[[-29,7.4,58],[-24,1,-14],52],[[0,2.4,-10],[46,4,20],55],[[-14,2.4,-30],[-40,3,-66],55]],
 // The clubhouse with its long roof, the white canopies at the gate, and the house of the guests.
 barcelona:[[[10,2.4,-22],[34,4,-58],50],[[-10,2.4,16],[-30,4,60],55],[[-6,2.4,-20],[-8,3,-60],40]],
 // The wall of conifers with the flags, the green roof, and the town on its hill over the tents.
 vejer:[[[8,2.4,-10],[-38,4,-24],50],[[6,2.4,-30],[40,3,-50],40],[[-20,3,30],[10,7,-90],46]]
}
const nameOf=(c:Course)=>{const site=c.circuit?.site??0;return stops[site].hall??stops[site].place??(site===5?'paris':'')}
export function viewsOf(c:Course):View[]{
 if(wild(c)){
  const d:P=[sin(c.yaw),cos(c.yaw)],at=(ahead:number,side:number,up:number):At=>{const x=c.spawn[0]+ahead*d[0]+side*d[1],v=c.spawn[1]+ahead*d[1]-side*d[0];return [x,ground(c,x,-v)+up,-v]}
  return [1,-1].map((s):View=>[at(-13,6*s,6.5),at(34,-5*s,1.5),50])
 }
 const own=views[nameOf(c)];if(own)return own
 const q=crane(c.circuit?.site??0,9,1.78),[x,,z]=q.at,to=q.to
 // A ring with round corners has nothing under a lens in the corner of its box: it comes in until it hangs over the lawn.
 const f=floorOf(c),over=(x:number,z:number):At=>{let k=1;while(f.outline&&k>.4&&inside(f,x*k,z*k)<2.5)k-=.03;return [x*k,11.5,z*k]}
 return [1,-1].map((s):View=>[over(s*x*1.08,z*1.14),[(s>0?to[0]:to[0]*.5)*.7,to[1]*.35+1,to[2]*.8],54])
}
export function placeLens(c:Course,turn:number):Lens{
 const list=viewsOf(c),[at,to,fov]=list[turn%list.length],n=hypot(to[0]-at[0],to[2]-at[2]),d=[(to[0]-at[0])/n,(to[2]-at[2])/n]
 // It moves a metre and a half on its rail, along the ring and not into it.
 return (t,_,aspect)=>{const k=(t-.5)*1.5,p:At=[at[0]-d[1]*k,at[1],at[2]+d[0]*k];return {at:p,to:[to[0]-d[1]*k*.5,to[1],to[2]+d[0]*k*.5],fov:aspect<1.1?min(68,fov*1.25):fov,open:.004}}
}

// --- The ring -------------------------------------------------------------------------
// Somebody of normal height stands inside, a little beside the lane, and sees the gate
// with the name of the town and the horse coming in under it.
const spot=(c:Course,from:P,yaw:number,far:number,a:number,up:number):At=>{const b=yaw+a,x=from[0]+far*sin(b),v=from[1]+far*cos(b);return [x,ground(c,x,-v)+up,-v]}
// The boards of start and finish are no fences, so `sight` knows nothing of them. Metres
// by which a line of sight goes past the nearest one, below nought behind it.
const board=1.2
export function signs(c:Course,from:At,to:At){
 const tallest=signTall(c.circuit?.site)??2.8;let room=9
 for(const g of c.g)if(!g.k)for(const s of [1,-1]){
  const [x,,z]=on(g,0,s*(g.w/2+1.7),0),dx=to[0]-from[0],dz=to[2]-from[2],u=max(0,min(1,((x-from[0])*dx+(z-from[2])*dz)/(dx*dx+dz*dz||1)))
  room=min(room,max(hypot(from[0]+dx*u-x,from[2]+dz*u-z)-board,from[1]+(to[1]-from[1])*u-tallest))
 }
 return room
}
// In open country two posts mark the start. Metres from the nearest one to the lens and to
// what it sees, or to a line that goes past it.
export function posts(c:Course,from:At,to:At){
 let room=9
 for(const g of c.g)if(!g.k)for(const s of [1,-1]){
  const [x,,z]=on(g,0,s*g.w/2,0),dx=to[0]-from[0],dz=to[2]-from[2],u=max(0,min(1,((x-from[0])*dx+(z-from[2])*dz)/(dx*dx+dz*dz||1)))
  room=min(room,hypot(from[0]+dx*u-x,from[2]+dz*u-z)-1)
 }
 return room
}
// By how much the lens sees everything it has to see, and how free it stands itself.
export const clear=(c:Course,at:At,see:readonly At[])=>wild(c)?min(...see.map(q=>min(sight(c,at,q),posts(c,at,q)))):min(free(c,at[0],-at[2])-.5,...see.map(q=>min(sight(c,at,q),open(c,at,q),signs(c,at,q))))
const ahead=(way:Way,d:number,up:number,c:Course):At=>{const x=way.from[0]+d*sin(way.yaw),z=-(way.from[1]+d*cos(way.yaw));return [x,ground(c,x,z)+up,z]}
type Found={at:At,room:number}
function best(c:Course,list:[At,number][],see:At[]):Found{
 let found:Found={at:list[0][0],room:-9},least=1e9
 for(const [at,price] of list){const room=clear(c,at,see),cost=price+30*max(0,.25-room);if(cost<least){least=cost;found={at,room}}}
 return found
}
export function ringEye(c:Course,way:Way,side:number,goes:number):Found{
 const see=[0,.35,.7,1].map(k=>ahead(way,k*goes,1.5,c)),list:[At,number][]=[],turn:P=[way.from[0]+3.5*sin(way.yaw),way.from[1]+3.5*cos(way.yaw)]
 for(const s of [side,-side])for(const up of [1.65,2.1,2.9])for(const far of wild(c)?[12.2,11]:[16,18,14,20.5])for(const a of [.3,.4,.22,.5,.6])list.push([spot(c,turn,way.yaw,far,s*a,up),(s===side?0:1.4)+(wild(c)?12.2-far:abs(far-16))*.15+abs(a-.3)*2+(up-1.65)*1.5])
 return best(c,list.filter(([p])=>wild(c)||inside(floorOf(c),p[0],p[2])>2.5),see)
}
export function ringLens(c:Course,way:Way,side:number,goes:number):Lens{
 const {at}=ringEye(c,way,side,goes),mid=ahead(way,.55*goes,2.5,c)
 // The frame stands and gives way to the horse a little.
 return (_,horse,aspect)=>{const to:At=[mid[0]+.45*(horse[0]-mid[0]),mid[1],mid[2]+.45*(horse[2]-mid[2])];return {at,to,fov:min(46,angle(3.9,2.6,gap(at,mid),aspect)),open:.012}}
}

// --- The head -------------------------------------------------------------------------
// A long lens from before the horse, on the side it looks to. At a fence it stands
// square to the horse, so that the fence is in the picture as well.
const nose=1.15,poll=1.98
export function headEye(c:Course,way:Way,side:number,from:number,to:number,fence=-1):Found{
 const a0=ahead(way,from+nose,poll,c),a1=ahead(way,to+nose,poll,c),list:[At,number][]=[],chest=[0,.25,.5,.75,1].map(t=>ahead(way,from+(to-from)*t,1.5,c))
 if(fence>=0){
  const see=[a1,on(c.g[fence],c.g[fence].l/2,0,1)]
  for(const s of [side,-side])for(const far of [13,11,15,9,17])for(const back of [-1.6,-.4,-2.8,.8])for(const up of [1.7,2.3])list.push([on(c.g[fence],back,s*far,up),(s===side?0:1)+abs(far-13)*.1+abs(back+1.6)*.2+(up-1.7)])
  // The fence itself is meant to be seen, so only what stands before the horse counts.
  const at=(l:[At,number][])=>best(c,l.map(([p,n]):[At,number]=>[[p[0],p[1]+ground(c,p[0],p[2]),p[2]],n]),[...see.slice(0,1),...chest]),first=at(list);if(first.room>.1)return first
  // In a ring full of fences he looks higher and from other places.
  for(const s of [side,-side])for(const far of [7.5,9.5,12,14.5,19])for(const back of [-4.4,-3.4,-2.2,-1,2.2])for(const up of [2.3,2.9,3.6])list.push([on(c.g[fence],back,s*far,up),(s===side?0:1)+abs(far-13)*.1+abs(back+1.6)*.2+(up-1.7)])
  return at(list)
 }
 const turn:P=[a1[0],-a1[2]]
 for(const s of [side,-side])for(const far of [8.5,10,7.5,12,14])for(const a of [.5,.62,.4,.75,.3,.95])for(const up of [1.75,2.2,2.9])list.push([spot(c,turn,way.yaw,far,s*a,up),(s===side?0:1.6)+abs(far-8.5)*.1+abs(a-.5)*2+(up-1.75)*1.2])
 const free_=(l:[At,number][])=>best(c,l.filter(([p])=>wild(c)||inside(floorOf(c),p[0],p[2])>2.5),[a0,a1,...chest]),first=free_(list);if(first.room>.1)return first
 for(const s of [side,-side])for(const far of [5.5,6.5,8,9.5,11,13])for(const a of [.2,.45,.7,1.1,1.3,1.55])for(const up of [1.75,2.4,3.1,3.7])list.push([spot(c,turn,way.yaw,far,s*a,up),(s===side?0:1.6)+abs(far-8.5)*.1+abs(a-.5)*2+(up-1.75)*1.2])
 return free_(list)
}
// `head` is where the lens has the head, and the horse is where its body is.
export const headOf=(horse:At,yaw:number):At=>[horse[0]+nose*sin(yaw),horse[1]+poll,horse[2]-nose*cos(yaw)]
export function headLens(c:Course,way:Way,side:number,from:number,to:number,fence=-1):Lens{
 const {at}=headEye(c,way,side,from,to,fence)
 if(fence>=0){
  // From behind the rail to behind his tail, which is nearly eight metres.
  const g=c.g[fence],rail=on(g,0,0,0),end=ahead(way,way.halt??0,0,c),k=.68,mid:At=[rail[0]+k*(end[0]-rail[0]),(rail[1]+end[1])/2+1.35+ground(c,rail[0],rail[2])*(wild(c)?.5:0),rail[2]+k*(end[2]-rail[2])]
  return (_,__,aspect)=>({at,to:mid,fov:angle(1.8,aspect<1?3:3.75,gap(at,mid),aspect),open:.03})
 }
 // The rider has to fit in beside the head, so the head stands on the other half: on the
 // right for a lens on his right hand, and in the middle where the words would be under it.
 const right=(at[0]-way.from[0])*cos(way.yaw)+(at[2]+way.from[1])*sin(way.yaw)>0
 return (_,horse,aspect)=>{const q=headOf(horse,way.yaw),away=gap(at,q),n=[(q[2]-at[2])/away,-(q[0]-at[0])/away],k=aspect<=1.1?0:right?.28:-.12,aim:At=[q[0]+k*n[0],q[1]-.1,q[2]+k*n[1]]
  return {at,to:aim,fov:angle(.64,.62,away,aspect),open:.035}}
}
