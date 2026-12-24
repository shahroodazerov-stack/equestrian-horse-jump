// The rider on foot: at the head of the horse while the saddle comes off, and beside it on
// the way out. Two hands and a look; the steps are those of body.ts and the joints go to
// the figure of the player through way.afoot (web/people/ride-pose.ts).
import {Matrix4,Vector3} from 'three'
import type {Afoot} from '../../horse/reactions'
import {V,afoot,nods,smooth,tips,upright,type Doing} from './body'
const {sin,PI}=Math
// The parts of the horse in the frame of its head at rest, metres ahead, up and to the right.
const brow=V(1.275,1.905,-.005),bridge=V(1.405,1.70,-.005),chin=V(1.315,1.47,-.10),cheek=V(1.20,1.74,-.10)
export type Lead={
 // stays at the head and strokes it, or leads
 how:'head'|'leads',
 // On the ground in the world, the turn about the upright, metres gone, 0 stands to 1 walks.
 at:Vector3,turn:number,gone:number,stride:number,going:number,
 // Seconds in this place.
 t:number,irons:Matrix4[],look?:Vector3}
type Horse={root:{matrix:Matrix4,updateMatrix():void},head:{matrix:Matrix4}}
const bell=(t:number,a:number,b:number,c:number)=>t<=0?0:smooth(t/a)*(1-smooth((t-a-b)/c))
export function rider(horse:Horse,now:()=>Lead):Afoot{
 return (frame,clock)=>{
  const w=now();horse.root.updateMatrix()
  const m=horse.root.matrix.clone().multiply(horse.head.matrix),on=(p:Vector3)=>p.clone().applyMatrix4(m),breath=sin(clock*1.5)
  const under=on(chin),d:Doing={at:w.at,turn:w.turn,gone:w.gone,stride:w.stride,going:w.going,breath}
  if(w.how==='head'){
   // One hand goes down from the brow to the nose, slowly, and up again. Then the brow of
   // the rider comes down to that of the horse.
   const u=w.t/3.4,k=.5-.5*Math.cos(2*PI*u),near=bell(w.t-2.2,1.6,20,1),flat=on(brow.clone().lerp(bridge,k)).add(V(0,.035,0))
   const palm=upright(w.turn).multiply(nods(.75-.2*k)).multiply(tips(-1.35))
   Object.assign(d,{bow:.10+.10*near,lean:.05+.05*near,look:on(brow.clone().lerp(bridge,.35)),nod:.10*near,tilt:.05*near,elbows:.10,
    hands:[flat.addScaledVector(V(-1,0,0).applyQuaternion(upright(w.turn)),.075),under.clone().add(V(0,-.02,0))],palms:[palm,undefined]})
   return {body:afoot(frame,d),irons:w.irons,reins:[under,under],sag:.03,flat:[1,0],gaze:0,raise:-.12,face:{browIn:.35*near,smileL:.25,smileR:.25,press:.2*near,close:.10+.75*bell(w.t-3.6,.5,1.6,.5),blinks:true}}
  }
  // The right hand a hand's breadth below the bit, the left one with the end of the reins.
  const hold=under.clone().add(V(-.06,-.10,-.10).applyQuaternion(upright(w.turn))),end=V(.24,1.0+.012*sin(2*PI*w.gone/w.stride*2),-.17).applyQuaternion(upright(w.turn)).add(w.at)
  Object.assign(d,{bow:.02,look:w.look,twist:.05,hands:[end,hold]})
  return {body:afoot(frame,d),irons:w.irons,reins:[hold,hold],sag:.02,flat:[0,0],gaze:0,raise:.02,face:{smileL:.3,smileR:.28,browIn:.25,press:.15,blinks:true}}
 }
}
