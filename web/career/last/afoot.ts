// The rider on foot: at the head of the horse while the saddle comes off, and beside it on
// the way out. Two hands and a look; the steps are those of body.ts and the joints go to
// the figure of the player through way.afoot (web/people/ride-pose.ts).
import {Matrix4,Vector3} from 'three'
import type {Afoot} from '../../horse/reactions'
import {V,afoot,smooth,upright,type Doing} from './body'
const {sin,PI}=Math
// The parts of the horse in the frame of its head at rest, metres ahead, up and to the right.
const bridge=V(1.405,1.70,-.005),chin=V(1.315,1.47,-.10)
export type Lead={
 // stands before the head, or beside it, and strokes it, or leads
 how:'head'|'cheek'|'leads',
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
  if(w.how!=='leads'){
   // One hand goes down the front of his face, slowly, and up again. The other has the reins.
   // `cheek` is beside the head: there the rider leans on him after a moment and stays.
   const side=w.how==='cheek',k=.5-.5*Math.cos(2*PI*w.t/3.4),near=side?bell(w.t-1.5,1.8,30,1):0,body=(x:number,y:number,z:number)=>V(x,y,z).applyQuaternion(upright(w.turn)).add(w.at)
   const stroke=on(V(1.315,1.86,side?-.045:-.055).lerp(V(1.45,1.60,side?-.045:-.055),k)),hold=side?under.clone().add(V(0,-.10,0).add(V(-.04,0,.06).applyQuaternion(upright(w.turn)))):body(.27,1.10+.01*breath,-.10)
   Object.assign(d,{bow:.08+.15*near,lean:.03+.12*near,look:on(side?V(1.24,1.80,-.09):bridge),nod:.10*near,tilt:side?.16*near:0,elbows:.06,hands:side?[stroke,hold]:[hold,stroke]})
   return {body:afoot(frame,d),irons:w.irons,reins:[hold,hold],sag:side?.03:.08,flat:side?[1,0]:[0,1],gaze:0,raise:-.12,face:{browIn:.35*near,smileL:.25,smileR:.25,press:.2*near,close:side?.10+.80*bell(w.t-3.4,.5,2.4,.6):.1,blinks:true}}
  }
  // The right hand a hand's breadth below the bit, the left one with the end of the reins.
  const hold=under.clone().add(V(-.06,-.10,-.10).applyQuaternion(upright(w.turn))),end=V(.24,1.0+.012*sin(2*PI*w.gone/w.stride*2),-.17).applyQuaternion(upright(w.turn)).add(w.at)
  Object.assign(d,{bow:.02,look:w.look,twist:.05,hands:[end,hold]})
  return {body:afoot(frame,d),irons:w.irons,reins:[hold,hold],sag:.02,flat:[0,0],gaze:0,raise:.02,face:{smileL:.3,smileR:.28,browIn:.25,press:.15,blinks:true}}
 }
}
