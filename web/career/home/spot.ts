// Where a guest stands in your ring when the ride is over, and where the lenses stand. The sun
// decides which way the horse looks, and what is planted and built there decides the place.
// Pure geometry on the course: points on the ground are (u, v), and z of the world is -v.
import type {Course,P} from '../../../content/courses'
import {floorOf} from '../../../content/small'
import {free,open} from '../../show/ground'
import {beside,eyeAt,type Stand} from '../../show/honour/place'
import {sight,type Eye} from '../../show/replay/shots'
import type {At} from '../../show/replay/stock'
import {barn} from '../../home/plan'
import type {Lens,Light} from './feels'
const {abs,atan,atan2,hypot,max,min,PI}=Math

// Ahead of the middle of the horse, to its left, up. `tall` and `slim` are half the height that is seen and half the
// width that a tall window needs. The person stands .86 ahead and .62 to the left, with the head at 1.6.
type Set={eye:[number,number,number],to:[number,number,number],tall:number,slim:number,open:number}
const sets:Record<Lens,Set>={
 // The whole horse, and somebody who slides down its near side.
 off:{eye:[5.1,5.3,1.42],to:[.42,.12,1.30],tall:1.36,slim:1.36,open:.012},
 // Over there is the board, and one sees them look up at it from the side.
 board:{eye:[.05,3.75,1.56],to:[.95,.50,1.53],tall:.52,slim:.50,open:.024},
 near:{eye:[4.05,3.35,1.55],to:[.95,.50,1.49],tall:.55,slim:.62,open:.022},
 front:{eye:[4.70,2.20,1.58],to:[.95,.47,1.50],tall:.55,slim:.62,open:.022},
 side:{eye:[2.35,4.30,1.50],to:[.92,.50,1.47],tall:.58,slim:.62,open:.022}
}
const bearing=(l:Lens)=>{const {eye,to}=sets[l];return atan2(eye[1]-to[1],eye[0]-to[0])}
// How far the sun stands beside the lens, seen from the person: to the one side, or past the nose of the horse.
const angles:Record<Light,number[]>={side:[60,50,72,-38,-48],rim:[116,106,128],front:[24,14,-14,34]}
// Without a sun these are degrees from the far end, so that a second grey day has another side of the yard behind it.
const grey:Record<Light,number[]>={side:[60,90,30,120],rim:[175,150,-160,130],front:[-65,-40,-95,-120]}
const rad=PI/180,face:[number,number,number]=[.90,.62,1.58],nose:[number,number,number]=[1.42,.05,1.6],belt:[number,number,number]=[.86,.62,1.0],croup:[number,number,number]=[-1.1,0,1.3]
// What lies behind the person, from the lens: 0 for the open field, up to 1 for the barn, a little for the wood.
function behind(from:P,to:P){
 const d=hypot(to[0]-from[0],to[1]-from[1])||1,x=(to[0]-from[0])/d,z=-(to[1]-from[1])/d
 const k=x<-.05?(barn.x1-to[0])/x:0,at=-to[1]+z*k;if(k>8&&k<75&&at>barn.z0+2&&at<barn.z1-2)return 1
 return z<-.5?.45:0
}
// Fences that stand close behind a head: a pole that grows out of an ear.
function poles(c:Course,from:P,to:P){
 const d=hypot(to[0]-from[0],to[1]-from[1])||1,x=(to[0]-from[0])/d,y=(to[1]-from[1])/d
 return c.g.reduce((n,g)=>{const u=g.p[0]-to[0],v=g.p[1]-to[1],far=u*x+v*y,off=abs(u*y-v*x);return n+(g.k&&far>0&&far<9&&off<g.w/2+.6?1-far/12:0)},0)
}
export type Spot=Stand&{room:number,light:number}
// `sun` points at it. On a grey day it counts for nothing.
export function spotOf(c:Course,lenses:readonly Lens[],light:Light,sun?:{x:number,z:number}):Spot{
 const f=floorOf(c),main=lenses[lenses.length-1],turn=bearing(main),from=sun?atan2(sun.x,-sun.z):0
 const list=(sun?angles:grey)[light].map((a,i)=>({a,cost:.5*i}))
 let best:Spot={at:[0,0],yaw:from+turn+list[0].a*rad,room:-9,light:list[0].a},least=Infinity
 for(const {a,cost} of list){
  // The lens stands on his left, so many degrees beside the sun.
  const yaw=from+turn+a*rad
  for(let u=8-f.half;u<=f.half-8;u+=2.5)for(let v=9-f.south;v<=f.north-9;v+=2.5){
   const own=cost+.008*hypot(u*.8,v);if(own>=least)continue
   const q:Stand={at:[u,v],yaw},space=min(...[1.5,.4,-1.2].map(d=>{const p=beside(q.at,yaw,d,0);return free(c,p[0],p[1])-.75}),((p:P)=>free(c,p[0],p[1])-.55)(beside(q.at,yaw,.86,-.62)));if(space<=0)continue
   let room=space
   for(const l of lenses){
    const eye=eyeAt(q,...sets[l].eye);room=min(room,free(c,eye[0],-eye[2])-.4)
    for(const g of l==='off'?[face,nose,belt,croup]:[face,nose,belt]){const p=eyeAt(q,...g);room=min(room,sight(c,eye,p),open(c,eye,p))}
    if(room<=0)break
   }
   if(room<=0)continue
   const eye=eyeAt(q,...sets[main].eye),here:P=[eye[0],-eye[2]],head=eyeAt(q,...face),there:P=[head[0],-head[2]]
   const all=own+6*max(0,.5-room)-1.1*behind(here,there)+1.3*poles(c,here,there);if(all<least){least=all;best={at:[u,v],yaw,room,light:a}}
  }
 }
 return best
}
// `x` and `y` say where in the picture the middle of it is, and the lens is wide enough that nobody is cut off by that.
export function lensOf(q:Stand,l:Lens,aspect:number,tight:boolean,u=0):Eye&{x:number,y:number}{
 const s=sets[l],at=eyeAt(q,...s.eye),to=eyeAt(q,...s.to),away=hypot(at[0]-to[0],at[1]-to[1],at[2]-to[2]),near=tight&&l!=='off'?.86:1,tall=aspect<1.1
 // A slow step towards them.
 const k=.11*u,eye:At=[at[0]+(to[0]-at[0])*k,at[1]+(to[1]-at[1])*k*.4,at[2]+(to[2]-at[2])*k]
 return {at:eye,to,fov:2*atan(max(s.tall,tall?s.slim/aspect:0)*near/away)*180/PI,open:s.open,x:tall?l==='off'||l==='board'?.5:.57:l==='off'?.7:.66,y:tall?.46:.5}
}
export const faceOf=(q:Stand):At=>eyeAt(q,...face)
