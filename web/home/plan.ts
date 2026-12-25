// Where everything stands at home, in metres. The ring lies in the middle of the
// scene as every ring does: long sides at x 45, ends at z 60, the gate at the near
// end. The barn is on the left, the field with the herd lies behind the far end.
import {entrance} from '../../content/home'
const {abs,hypot,max,min}=Math
export const ring={x:45,z:60,gate:entrance.x,wide:1.95} as const
// The barn, seen from outside: its long side with the six half doors faces the ring.
export const barn={x0:-64.2,x1:-54.6,z0:-2.5,z1:33,eave:3.12,ridge:8.5,door:-59.9} as const
export const doors=[29.3,25.1,20.7,16.6,12.0,7.8] as const
// The field of the yard (web/yard/barn/meadow-set.ts), moved behind the ring.
export const beyond=-83.5
export const heap={x:54.2,z:-31},walker={x:63.5,z:2.5,r:6.1},lorry={x:56.5,z:33.5,yaw:.13} as const
// Ways that wheels and hooves have worn: points in x and z, and half their width.
export const ways:readonly {p:readonly (readonly [number,number])[],r:number,ruts?:boolean}[]=[
 {p:[[-59.9,34.2],[-59.4,41],[-55.6,48.5],[-49.6,55.6],[-42.5,62.4],[-35,68.2],[-30.2,72.5]],r:1.75},
 {p:[[-30,59],[-30,80]],r:2.1},
 {p:[[-51,-4],[-51.4,20],[-52,34],[-54,44]],r:2.7},
 {p:[[-30,76],[-8,74.5],[18,71],[40,68.5],[51,58],[53.5,40],[53.3,12],[52.4,-12],[53.2,-28]],r:1.5,ruts:true},
 {p:[[-31,76],[-46,81],[-70,86],[-110,97],[-160,108]],r:1.6,ruts:true}
]
const cut=(x:number,z:number,a:readonly number[],b:readonly number[])=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=max(0,min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));return hypot(x-a[0]-dx*t,z-a[1]-dz*t)}
const away=(x:number,z:number,x0:number,x1:number,z0:number,z1:number)=>hypot(max(x0-x,0,x-x1),max(z0-z,0,z-z1))
export const outOfRing=(x:number,z:number)=>away(x,z,-ring.x,ring.x,-ring.z,ring.z)
export const outOfBarn=(x:number,z:number)=>away(x,z,barn.x0,barn.x1,barn.z0,barn.z1)
// Metres from here to where the grass is worn away. 0 is bare ground.
export function worn(x:number,z:number){
 let d=99
 for(const w of ways)for(let i=1;i<w.p.length;i++){
  const e=cut(x,z,w.p[i-1],w.p[i]);
  // Between two wheels the grass stays.
  d=min(d,w.ruts?abs(e-.82)*1.5-.42:e-w.r)
 }
 d=min(d,outOfBarn(x,z)-.9,hypot(x-heap.x,(z-heap.z)*.8)-3.9,abs(hypot(x-walker.x,z-walker.z)-4.6)-1.15,hypot((x-lorry.x)*1.1,(z-lorry.z)*.45)-2.6,hypot(x+48.9,(z+13.2)*.8)-2.1,hypot(x-52,z+47)-2.9)
 return max(0,min(d*1.05,outOfRing(x,z)*.9+.12))
}
// How level the ground is: 1 where somebody has built, 0 in the open.
export const levelled=(x:number,z:number)=>min(outOfRing(x,z),outOfBarn(x,z)-.8,away(x,z,-57,-45,-6,44),away(x,z,-36,-24,60,80),away(x,z,57,70,-4,9),away(x,z,-51.5,-46,-15.5,-11))
