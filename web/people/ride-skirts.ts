// The skirts of his coat by their own weight. As long as the pictures follow one another they go on from the last one, in the engine
// (engine/soft/flaps.h). The first picture, and all of them without the engine, have them where the formulas in ride-pose.ts put them.
import {Matrix4} from 'three'
import {engineFlaps,type EngineFlaps} from '../engine/flaps'
// home: the frame of the rider in the world. wind: over the course, in the world, along x and z, metres a second. t: the second of the ride. drawn: how far they stood off by the formulas.
export type Flies={home:Matrix4,t:number,drawn:readonly [number,number],wind?:readonly [number,number]}
export type Skirted={off:readonly [number,number],side:readonly [number,number]}
const none=[0,0] as const
// Put to false by whoever wants skirts, tails and the loose end of the reins where the formulas have them, to compare two in the same pose.
export const byWeight={loose:true}
export function skirtsOf(){
 let made:EngineFlaps|undefined,tried=false,clock=-9,runs=false,last:Skirted={off:none,side:none};const was=new Matrix4(),now=new Matrix4()
 return ({home,t,drawn,wind=none}:Flies,hips:Matrix4):Skirted|undefined=>{
  if(!tried){tried=true;made=engineFlaps()}
  if(!made)return
  const dt=t-clock;if(dt===0)return last
  now.multiplyMatrices(home,hips)
  if(dt>0&&dt<.12){
   if(!runs){made.hips(0,was);made.hips(1,now);made.begin(last.off,last.side,dt);runs=true}else{made.hips(0,was);made.hips(1,now)}
   made.step(dt,t,wind);last={off:made.off,side:made.side}
  }else{runs=false;last={off:drawn,side:none}}
  was.copy(now);clock=t;return last
 }
}
