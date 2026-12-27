// Four cameras of an outside broadcast. Each is a function of the course, the ride and
// the time. A place on a tripod is chosen when the shot begins, for the fence that comes
// next, and kept until the next cut. What stands in the ring is asked for a free place
// and a free view, as Sound and show does for its own shots (web/show/replay/shots.ts).
import type {Vector3} from 'three'
import type {Course,Gate} from '../../content/courses'
import {floorOf} from '../../content/small'
import {free,open} from '../show/ground'
import {on,over,sight,stands} from '../show/replay/shots'
import type {At} from '../show/replay/stock'
import {angle} from '../sim'
import {clip,V} from '../mesh'
import {hiddenFrom} from './flank'
// Their numbers go on after the crane, which is 9.
export const tv={fence:10,long:11,wire:12,rail:13}
export const lens={
 // On the grass behind the wing: metres past the fence, metres beside the wing, height,
 // degrees, and where it looks: metres before the fence and height. `free` is what it is worth that no
 // wing and no tree hides him: for a tenth of the jump it goes six metres further or two higher.
 fence:{past:2.6,beside:1.5,high:.3,wide:58,at:-.7,up:2.05,free:60},
 // 400 mm on a full frame. It opens only when he comes so near that he would not fit.
 long:{fov:3.44,high:[4.2,3.2,5.4],tall:3.7,least:46,most:125},
 // On the cable: metres up, behind and beside him, degrees. Before the last fence it swings
 // round to so many degrees before him, from so many metres away. It answers a turn of the
 // horse (turning) later than his way (heavy): eleven metres of cable swing slowly.
 wire:{high:8,away:11,from:120,to:50,start:46,end:12,fov:33,heavy:1.8,turning:1,round:1.1},
 // At the rail: metres outside the ring, height, the height where the rail is a closed board, how tall the picture is at the horse in metres.
 rail:{out:1.5,high:1.22,over:1.78,tall:4.6,heavy:3.2,least:7,most:34}
}
export type Seen={pos:Vector3,target:Vector3,fov:number}
const step=(t:number)=>{t=clip(t);return t*t*(3-2*t)},degrees=180/Math.PI
// The boards of the ring: to each side, to the far end and to the gate end.
const boards=(c:Course)=>{const f=floorOf(c);return {side:f.half+.7,far:-f.north-.6,near:f.south+.6}}
const gate=(c:Course,s:Float32Array):{g:Gate,i:number}|undefined=>{
 // The one he is about to jump, or the last one after it.
 for(const i of [s[24],s[24]-1])if(c.g[i]?.k)return {g:c.g[i],i}
 return undefined
}
const last=(c:Course)=>{for(let i=c.g.length-1;i>=0;i--)if(c.g[i].k)return i;return -1}
// The points of the way over a fence that a camera has to see.
const way=(g:Gate,from:number,to:number)=>Array.from({length:7},(_,k)=>on(g,from+(to-from)*k/6,0,1.5))
// The best of some places. Each is worth less for what it lacks.
function choose(c:Course,list:At[],i:number,see:At[],keep:boolean,cost:(p:At)=>number){
 let best=list[0],least=1e9
 for(const p of list){
  const room=Math.min(...see.map(q=>Math.min(sight(c,p,q,i),open(c,p,q)))),place=keep&&(!stands(c,p,1.6)||free(c,p[0],-p[2])<.35)?40:0
  const all=cost(p)+place+60*Math.max(0,.3-room);if(all<least){least=all;best=p}
 }
 return best
}
// How quickly the man behind a camera answers when the horse goes up and comes down.
// In the moment of the landing he is still on his way down, by a hand's breadth.
export const tilting=12
// A place that follows another one like a carriage with some weight.
export function carriage(){
 let x=0,v=0,was=0,fresh=true
 return {to(goal:number,dt:number,w:number,cut:boolean,led=true){
  if(cut||dt<=0){if(cut){x=goal;fresh=true}was=goal;return x}
  // It knows how fast the goal goes, so it doesn't fall behind on a straight, and is
  // on its way already when the shot begins.
  const rate=led?(goal-was)/dt:0;if(!led)was=goal;if(fresh){v=rate;fresh=false}
  const e=Math.exp(-w*dt),d=x-was,m=(v-rate+w*d)*dt;was=goal
  x=goal+(d+m)*e;v=rate+(v-rate-w*m)*e;return x
 }}
}
export function television(){
 let cam=-1,time=-1,place:At=[0,0,0],aim:At=[0,0,0],hand=1
 const a=carriage(),b=carriage(),c_=carriage(),turn=carriage(),height=carriage()
 let heading=0
 const swing=carriage()
 return (which:number,c:Course,s:Float32Array,reset:boolean,aspect:number,inset:number):Seen=>{
  const t=s[0]/120,dt=t-time,cut=reset||which!==cam||dt<0||dt>.55;cam=which;time=t
  const {side,far:first,near:end}=boards(c)
  const x=s[1],z=-s[2],y=s[33],h=height.to(s[17],dt,tilting,cut),f=gate(c,s),room=1-inset
  const fit=(tall:number,wide:number,away:number)=>2*Math.atan(Math.max(tall/2/room,wide/2/aspect)/away)*degrees
  if(which===tv.fence){
   const n=lens.fence
   if(cut&&f){
    const {g,i}=f,off=g.w/2+1.05,list=[1,-1].flatMap(k=>[[n.past,n.beside],[n.past+.8,n.beside+.5],[n.past,n.beside+1],[n.past-.8,n.beside],[n.past+1.6,n.beside],[n.past+2.6,n.beside+1.2],[n.past+4,n.beside+.4]].flatMap(([past,beside])=>[n.high,n.high+.7,n.high+1.3].map(up=>on(g,g.l+past,k*(off+beside),up))))
    // On the side where he comes from, so that he jumps into the picture.
    place=choose(c,list,i,way(g,-3,g.l+2.5),true,p=>Math.abs(over(g,p)[0]-g.l-n.past)+3*(p[1]-n.high)+n.free*hiddenFrom(c,g,p));aim=on(g,n.at,0,n.up)
   }
   return {pos:V(place[0],y+place[1],place[2]),target:V(aim[0],y+aim[1],aim[2]),fov:Math.max(n.wide,fit(3,4.6,5.6))}
  }
  if(which===tv.long){
   const n=lens.long
   if(cut){
    const dir=f?f.g.d:[Math.sin(s[3]),Math.cos(s[3])],from=f?[f.g.p[0],-f.g.p[1]]:[x,z],mid=(first+end)/2,half=(end-first)/2-1.4,list:At[]=[]
    for(const u of [-1,-.8,-.55,-.3,0,.3,.55,.8,1])for(const v of [-1,1])for(const up of n.high)list.push([u*(side-1),up,mid+v*half])
    for(const v of [-.8,-.5,-.2,.2,.5,.8])for(const u of [-1,1])for(const up of n.high)list.push([u*(side-1),up,mid+v*half])
    place=choose(c,list,f?.i??-1,f?way(f.g,-22,6):[[x,1.5,z]],false,p=>{
     const px=p[0]-from[0],pz=p[2]-from[1],far=Math.hypot(px,pz),off=Math.acos(clip((px*dir[0]-pz*dir[1])/far,-1,1))*degrees
     return off*1.2+Math.max(0,n.least-far)*1.5+Math.max(0,far-n.most)+.4*p[1]
    })
   }
   const far=Math.hypot(place[0]-x,place[2]-z)
   return {pos:V(place[0],y+place[1],place[2]),target:V(x,y+1.42+.6*h,z),fov:Math.min(24,Math.max(n.fov,fit(n.tall,3.6,far)))}
  }
  if(which===tv.wire){
   const n=lens.wire
   heading=cut?s[3]:heading+angle(s[3]-heading)
   const l=last(c),g=c.g[l],near=g&&s[24]>=l?s[24]>l?0:Math.hypot(g.p[0]-x,g.p[1]+z):99
   // On the side towards the middle of the ring, where the cable has room.
   if(cut)hand=-(x*Math.cos(s[3])-z*Math.sin(s[3]))>=0?1:-1
   const round=swing.to((n.from+(n.to-n.from)*step((n.start-near)/(n.start-n.end)))/degrees,dt,n.round,cut,false),course=turn.to(heading,dt,n.turning,cut)
   const az=course+hand*round
   const pos=V(a.to(x+Math.sin(az)*n.away,dt,n.heavy+1,cut),y+n.high,b.to(z-Math.cos(az)*n.away,dt,n.heavy+1,cut))
   pos.x=clip(pos.x,-side,side);pos.z=clip(pos.z,first,end)
   return {pos,target:V(x+Math.sin(s[3])*1.2,y+1.1+.4*h,z-Math.cos(s[3])*1.2),fov:Math.max(n.fov,aspect<1?52:0)}
  }
  // The outside rail. The carriage runs along the long side that is nearer.
  const n=lens.rail
  if(cut)hand=x>=0?1:-1
  const far=Math.min(n.most,Math.max(n.least,side+n.out-hand*x))
  const along=a.to(clip(z,first+6,end-6),dt,n.heavy,cut),wide=b.to(fit(n.tall,n.tall*1.2,far),dt,n.heavy,cut),ahead=c_.to(-Math.cos(s[3])*far*.1,dt,n.heavy,cut)
  return {pos:V(hand*(side+n.out),y+(c.circuit?.site===5?n.over:n.high),along+ahead*.4),target:V(x,y+1.35+.55*h,z+ahead),fov:clip(wide,6,46)}
 }
}
