// Which photographed sky the weather asks for, and what is left of the sun
// under it. A ride without a weather record keeps the clear sky of its place.
import type {Course} from '../../content/courses'
import {conditionsOf,type Conditions} from './conditions'

type Light={sun:number,tint:[number,number,number],sky:number,exposure:number,haze:number,disc:boolean,polar?:number,mist?:number}
export type SkyKind='rain'|'grey'|'sunbreak'|'clearing'
// The plates are in content/skies.json with the light of each as it was
// photographed. A sunbreak is the rain sky with a hole in it where the sun
// stands: dark cloud, bright grass. No panorama has that by day.
const kinds:Record<SkyKind,{plate:number,light?:Partial<Light>}>={
 rain:    {plate:30},
 grey:    {plate:31},
 sunbreak:{plate:30,light:{sun:4.6,tint:[1.10,1,.80],sky:1.05,exposure:1.42}},
 clearing:{plate:32}
}
export const closed=(kind:SkyKind|undefined)=>kind==='rain'||kind==='grey'
export function kindOf(w:Pick<Conditions,'cloud'|'rain'|'wet'>,evening:boolean):SkyKind|undefined{
 if(w.rain>=.3)return 'rain'
 if(w.rain>0||w.cloud>=.75)return 'grey'
 // The shower has passed and the ground is still wet.
 if(w.wet>=.3&&w.cloud>=.3)return evening?'clearing':'sunbreak'
 return evening&&w.cloud>=.5?'clearing':undefined
}
// Night and the halls keep their own light in every weather.
export const skyKind=(c:Course)=>c.night||c.mode===1&&!c.conditions?undefined:kindOf(conditionsOf(c),c.circuit?.hour==='evening')
export const weatherPlate=(c:Course)=>{const k=skyKind(c);return k&&kinds[k].plate}
// Half of the contrast is gone after 80 metres in thick fog, after 300 in a
// cloudburst. Densities add up by their squares, like the haze itself.
export const mistHaze=(mist:number,rain:number)=>Math.hypot(.010*mist**1.5,.0028*rain**1.6)
export function weatherLight<R extends Light>(c:Course,base:R,rigs:Record<number,Light>):R{
 const w=conditionsOf(c),k=skyKind(c),haze=Math.hypot(base.haze,mistHaze(w.mist,w.rain))
 if(!k){
  if(haze===base.haze)return base
  // Mist in the sun: the light spreads from the sun to the whole sky.
  const mist=Math.min(1,w.mist*1.2+.35*w.rain)
  return {...base,haze,mist:Math.max(base.mist??0,mist),sun:base.sun*(1-.55*w.mist),sky:base.sky*(1+.7*w.mist),disc:base.disc&&w.mist<.5}
 }
 const own={...rigs[kinds[k].plate],...kinds[k].light}
 // Thicker rain is darker, and the camera doesn't hide all of it.
 const dim=k==='rain'?1.12-.42*w.rain:1
 return {...base,...own,haze,mist:Math.min(1,w.mist*1.2+.30*w.rain),sky:own.sky*dim,sun:own.sun*(1-.5*w.mist),disc:k==='clearing',polar:undefined}
}
