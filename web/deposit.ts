import * as T from 'three'
import type {Impression} from './footing'
import {clip} from './mesh'
import {harrow} from './harrow'

// Each hoof keeps a little of the footing at the toe and quarters. The
// history comes from accepted dry contacts, including after seeking.
// The hide shader places the film where the horn meets the ground.
export function deposit(film:{soil:T.Vector4,bed:T.Color},sand:boolean,site:number,home=false){
 const {red,green,blue,damp}=harrow(site,home)
 if(sand)film.bed.setRGB(red/255,green/255,blue/255,T.SRGBColorSpace).multiplyScalar(.69-.26*damp)
 else film.bed.set(0x694f32)
 return (marks:Impression[],tick:number)=>{
  const load=[0,0,0,0]
  for(let i=marks.length-1;i>=0;i--){
   const m=marks[i],age=tick-m.tick
   if(age<0)continue
   if(age>=420)break
   const pickup=(m.landing?.9:.22+.23*clip(m.speed/7))*clip(age/6)*Math.exp(-age/172)*clip((420-age)/80)
   load[m.limb]+=pickup*(1-load[m.limb])
  }
  film.soil.fromArray(load)
 }
}
