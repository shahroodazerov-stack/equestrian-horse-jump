// In the country the lens that goes along beside him (Trackside, Grandstand, Portrait) passes the
// flags of every fence, some of them at an arm's length: one white cloth, and his head is gone.
// So it goes up in time, looks over the flag and comes down again. In a ring flank.ts does this,
// with the wings and the flowers.
import type {Course} from '../../content/courses'
import {clip} from '../mesh'
import {Spring} from '../pursuit'
import {heightOn} from '../wild-relief'
export const above={
 room:.14,         // metres of air over the cloth, which moves
 sees:[1.35,1.85], // what is seen of him over it, in metres above his ground: from his chest up where the flag
 fills:[2.4,3.4],  // stands so near to the lens that it fills the picture, and his head and the rider where it is so far away
 most:1.9,         // metres that it goes up at most
 near:4,far:17,    // metres that he still has to go until it stands there: from here on all of it, and from there on none
 soft:4            // how heavily it goes. Lower is heavier
}
const {hypot,abs,max,min,sin,cos}=Math
type Flag={x:number,z:number,top:number}
const known=new WeakMap<Course,Flag[]>()
// Every flag of the course with the height of its upper edge, as venue/fence.ts and country-fence.ts hang them.
export function flagsOf(c:Course){
 let list=known.get(c)
 if(!list)known.set(c,list=c.g.flatMap(g=>[-1,1].flatMap(side=>(g.k===2?[0,g.l]:[0]).map(on=>{
  const out=side*(g.w/2+.33),x=g.p[0]+g.d[0]*on+g.d[1]*out,v=g.p[1]+g.d[1]*on-g.d[0]*out
  return {x,z:-v,top:heightOn(c,x,v)+(g.k?max(1.82,g.h+.74):2.38)}
 }))))
 return list
}
// Metres that the lens has to go up, now and in the next second. Seen from him, `yaw` is his way, the flags come towards both of
// them. One that stands between his line and that of the lens will be in the line of sight once, at a place that is known beforehand.
export function wants(c:Course,x:number,y:number,z:number,yaw:number,at:{x:number,y:number,z:number}){
 const dx=sin(yaw),dz=-cos(yaw),ahead=(at.x-x)*dx+(at.z-z)*dz,side=(at.z-z)*dx-(at.x-x)*dz,long=hypot(ahead,side);let most=0
 for(const f of flagsOf(c)){
  const u=((f.z-z)*dx-(f.x-x)*dz)/side;if(u<=.08||u>=1.05)continue
  const off=abs((f.x-x)*dx+(f.z-z)*dz-ahead*u);if(off>=above.far)continue
  // The line from the lens to him passes over the flag.
  const t=max(0,1-u),q=clip((t*long-above.fills[0])/(above.fills[1]-above.fills[0])),high=(f.top+above.room-(y+above.sees[0]+(above.sees[1]-above.sees[0])*q)*t)/(1-t)
  const k=clip((above.far-off)/(above.far-above.near));most=max(most,min(above.most,max(0,high-at.y))*k*k*(3-2*k)*clip((u-.08)/.2))
 }
 return most
}
export function overFlags(){
 const up=new Spring();let last=-1
 return (c:Course,s:Float32Array,at:{x:number,y:number,z:number},cut:boolean)=>{
  const time=s[0]/120,dt=time-last;last=time
  return up.track(wants(c,s[1],s[33],-s[2],s[3],at),cut||dt<0||dt>.55?0:dt,above.soft)
 }
}
