// Where the photographer stands and how the frame is laid. Everything here is worked out
// from the course and from where the horse is at that tick, without a picture, so that a
// test can judge it for every arena. The lens is long, the camera is low, and he stands
// before the horse and to one side, inside the boards and off the track.
import type {Course} from '../../../content/courses'
import {free,open,things} from '../../show/ground'
import {atWork} from '../../people/crowd-jobs'
import {on,sight,stands} from '../../show/replay/shots'
import type {At} from '../../show/replay/stock'
import type {Kind} from './moments'
const {abs,atan,cos,hypot,max,min,sin,tan,PI}=Math
// The horse at that tick: the point on the ground under its middle, how far it is off
// the ground, and the way it goes.
export type Horse={x:number,y:number,z:number,up:number,yaw:number}
export type Place={at:At,room:number,style:Style}
export type Style='quarter'|'near'|'front'|'side'
// Metres before the horse, to the side of it, and over the ground. The last ones are taken
// from the small ladder that every one of them has with him, over the post of a wing.
const styles:Record<Style,[number,number,number][]>={
 quarter:[[14,9,1.2],[12,8,1.15],[16.5,10,1.3],[11,8.6,1.2],[19,12,1.4],[14,9,2.3],[17,11,2.6]],
 near:[[8,13,1.2],[9.5,15,1.3],[6.5,11.5,1.15],[11,18,1.5],[8,13,2.4],[10.5,17,2.7]],
 front:[[19,2.6,1.35],[22,3.4,1.5],[16.5,2.9,1.3],[25,4.6,1.7]],
 side:[[2.2,15,1.3],[2.8,18,1.5],[1.6,12.5,1.25],[2.4,15,2.4],[2.8,18,2.7]]
}
// The picture that a kind asks for first. Two of the same kind on one Monday would look
// alike, so `turn` begins the list somewhere else.
const wish:Record<Kind,Style[][]>={
 effort:[['quarter','near','front','side'],['near','quarter','front','side'],['front','quarter','near','side']],
 last:[['front','quarter','near','side'],['quarter','front','near','side']],
 close:[['near','quarter','side','front'],['quarter','near','side','front']],
 rail:[['quarter','near','front','side'],['near','side','quarter','front']],
 stop:[['quarter','front','near','side'],['near','quarter','front','side']],
 turn:[['quarter','front','near','side'],['front','quarter','near','side']]
}
export const from=(h:Horse,ahead:number,side:number,up:number):At=>[h.x+ahead*sin(h.yaw)+side*cos(h.yaw),h.y+up,h.z-ahead*cos(h.yaw)+side*sin(h.yaw)]
// Head, chest and rider. The quarters may be behind a wing, as they are in every paper.
export const seen=(h:Horse):At[]=>[from(h,1.3,0,h.up+1.75),from(h,.8,0,h.up+1.2),from(h,.1,0,h.up+2.2)]
// What he would rather have free as well, before he takes the first place that will do:
// the boot of the rider, the girth, the loins and the hip, so that no post of the wing cuts the pair in two.
export const whole=(h:Horse):At[]=>[from(h,0,0,h.up+.95),from(h,.35,0,h.up+.85),from(h,-.55,0,h.up+1.1),from(h,-.85,0,h.up+.95)]
// Whoever works in the grass, two other photographers among them, and where: somebody
// between the lens and the pair is a grey blot in the corner of the print.
let work:{c:Course,n:number,at:Folk}|undefined
export type Folk=readonly {x:number,z:number}[]
const workers=(c:Course):Folk=>{const t=things(c);return (work?.c===c&&work.n===t.length?work:work={c,n:t.length,at:atWork(c,t)}).at}
export function before(c:Course,at:At,h:Horse,folk:Folk=workers(c)):boolean{
 const dx=h.x-at[0],dz=h.z-at[2],far=hypot(dx,dz)
 return folk.some(p=>{const u=((p.x-at[0])*dx+(p.z-at[2])*dz)/far;return u>-.3&&u<far-1&&abs((p.x-at[0])*dz-(p.z-at[2])*dx)/far<2.6*u/far+.45})
}
// `sun` is the way the light falls, along the ground. He has it at his back if he can.
// `not` are the styles of the pictures he has already: three of the same would be one. A
// turn has no fence in it and looks like none of the others, and from straight in front it
// is only a chest.
export function placeFor(c:Course,h:Horse,kind:Kind,own:number,turn=0,sun?:[number,number],not:readonly Style[]=[],folk?:Folk):Place{
 const list=wish[kind][turn%wish[kind].length],see=seen(h),body=whole(h),mine=kind==='turn'?-1:own;let best:Place={at:from(h,14,9,1.3),room:-9,style:'quarter'},least=9
 // 1 with the light at his back, -1 with it in the lens. What he gives up for a face with
 // light on it is the angle he would have liked best, and never a free view.
 const lit=(p:At)=>sun?((h.x-p[0])*sun[0]+(h.z-p[2])*sun[1])/hypot(h.x-p[0],h.z-p[2]):1
 for(const [i,style] of list.entries())for(const [k,[a,s,up]] of styles[style].entries())for(const side of turn&1?[-1,1]:[1,-1]){
  const at=from(h,a,side*s,up),view=(q:At)=>min(sight(c,at,q,mine),open(c,at,q)),room=stands(c,at)?min(free(c,at[0],-at[2])-.35,...see.map(view)):-3
  if(room<=.12){if(least===9&&room>best.room)best={at,room,style};continue}
  const cost=.3*i+.02*k+(before(c,at,h,folk)?1.4:0)+.9*max(0,.35-lit(at))+(not.includes(style)?kind==='turn'?.35:.8:0)
  if(cost>=least)continue
  const cut=body.filter(q=>view(q)<=.02).length,all=cost+(cut&&1+.5*cut);if(all<least){least=all;best={at,room,style}}
 }
 return best
}
// What has to be in the frame beside horse and rider: the rail under him, and in a stop
// the whole width that he did not jump. From straight in front the top rail is enough, or
// the horse is a small thing over a lot of wood.
export function rails(c:Course,i:number,kind:Kind,style?:Style):At[]{
 const g=c.g[i];if(!g?.k||kind==='turn')return []
 const near=style==='front'&&kind!=='stop'&&kind!=='rail',wide=min(g.w/2,kind==='stop'?1.9:near?1.1:1.45),low=max(0,g.h-(kind==='stop'?1.1:near?.24:.62))
 return [0,g.l].flatMap(a=>[wide,-wide].flatMap(s=>[on(g,a,s,g.h),on(g,a,s,low)]))
}
export type Frame={to:At,fov:number}
// Points the lens at the middle of all that has to be seen and closes in until it fills
// the print. `lead` gives him a little more room before his nose than behind his tail.
export function frame(at:At,all:readonly At[],aspect:number,ahead:[number,number],fill=.84,lead=.05):Frame{
 let to:At=[0,1,2].map(i=>all.reduce((n,p)=>n+p[i],0)/all.length) as At,half=.1
 for(let k=0;k<4;k++){
  const f=[to[0]-at[0],to[1]-at[1],to[2]-at[2]],far=hypot(f[0],f[1],f[2]),n=f.map(v=>v/far),flat=hypot(n[0],n[2]),right=[-n[2]/flat,0,n[0]/flat],up=[right[1]*n[2]-right[2]*n[1],right[2]*n[0]-right[0]*n[2],right[0]*n[1]-right[1]*n[0]]
  let l=9,r=-9,b=9,t=-9
  for(const p of all){const q=[p[0]-at[0],p[1]-at[1],p[2]-at[2]],z=max(.5,q[0]*n[0]+q[1]*n[1]+q[2]*n[2]),x=(q[0]*right[0]+q[2]*right[2])/z,y=(q[0]*up[0]+q[1]*up[1]+q[2]*up[2])/z;l=min(l,x);r=max(r,x);b=min(b,y);t=max(t,y)}
  half=max((t-b)/2,(r-l)/2/aspect)/fill
  const goes=Math.sign(ahead[0]*right[0]+ahead[1]*right[2])*min(1,2*abs(ahead[0]*right[0]+ahead[1]*right[2])),x=(l+r)/2+goes*lead*half*aspect,y=(b+t)/2+.03*half
  to=[0,1,2].map(i=>at[i]+far*(n[i]+x*right[i]+y*up[i])) as At
 }
 return {to,fov:min(48,max(3.5,2*atan(half)*180/PI))}
}
// The angle of the whole canvas of which the print is a part.
export const widened=(fov:number,part:number)=>2*atan(tan(fov*PI/360)/part)*180/PI
