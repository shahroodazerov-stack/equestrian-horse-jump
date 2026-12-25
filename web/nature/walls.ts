// The dry stone walls, boards and rails that go with a ride. They come and go in long stretches, and whoever
// wants to know where one stands (herds, houses, the builder of the wall itself) asks here.
import {noise,type Relief} from '../wild-relief'
import {riverOf} from '../../content/country'

// How far from the middle of the ride each kind stands.
export const wallOff={board:17.5,wall:21,rail:15.5} as const
export const wallAway=(r:Relief)=>r.b.fence?wallOff[r.b.fence]:0
// Is there one beside point i of the course? side is 1 on the right hand, -1 on the left.
export const walled=(r:Relief,side:number,i:number)=>!!r.b.fence&&noise(i*.0042+side*9+riverOf(r.c)!.l.seed,1.7)>.50
// The same for any place: the stretch beside which it lies decides.
export function wallBeside(r:Relief,x:number,v:number){
 if(!r.b.fence)return false
 const R=r.c.route;let k=2,best=1e9;for(let i=2;i<R.length-3;i+=3){const d=(R[i][0]-x)**2+(R[i][1]-v)**2;if(d<best){best=d;k=i}}
 const dx=R[k+2][0]-R[k-2][0],dv=R[k+2][1]-R[k-2][1],side=(x-R[k][0])*dv-(v-R[k][1])*dx>0?1:-1
 for(let i=Math.max(2,k-14);i<=Math.min(R.length-4,k+14);i+=7)if(walled(r,side,i))return true
 return false
}
