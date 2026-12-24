// Which photographed sky the weather asks for, and what is left of the sun
// under it. A ride without a weather record keeps the clear sky of its place.
import type {Course} from '../../content/courses'
import {stops} from '../../content/circuit'
import {conditionsOf,type Conditions} from './conditions'

type Light={sun:number,tint:[number,number,number],sky:number,exposure:number,haze:number,disc:boolean,polar?:number,mist?:number}
export type SkyKind='rain'|'grey'|'sunbreak'|'clearing'
// The plates are in content/skies.json with the light of each as it was
// photographed. A sunbreak is the rain sky with a hole in it where the sun
// stands: dark cloud, bright grass. No panorama has that by day. The front of the
// place says how strong it is.
const kinds:Record<SkyKind,{plate:number,light?:Partial<Light>}>={
 rain:    {plate:30},
 grey:    {plate:31},
 sunbreak:{plate:30},
 clearing:{plate:32}
}
// It doesn't rain the same everywhere. Each front changes the rain sky of the
// table above, and says what comes when it has passed.
type Front={
 turn:number                       // degrees that the clouds of the rain are turned
 dim:number                        // times the light of the rain sky
 wash:[number,number,number]       // what the camera calls white in it
 plate:number,after:Partial<Light> // the sky behind it, and the light of the low sun
}
const fronts={
 // Steady rain from the west, and a pale sun after it.
 grey:   {turn:0,  dim:1,   wash:[.985,1,1.02],plate:30,after:{sun:5.0,tint:[1.20,1,.66],sky:1.0,exposure:1.50}},
 // Warm rain off a warm sea. Everything steams, and the sun comes back orange.
 squall: {turn:140,dim:1.10,wash:[1.05,1.005,.92],plate:39,after:{sun:5.4,tint:[1.36,.96,.48],sky:.96,exposure:1.52}},
 // A cold front: blue rain, then air like glass.
 cold:   {turn:70, dim:.94, wash:[.92,1,1.14],plate:32,after:{sun:5.4,tint:[1.16,1,.72],sky:.88,exposure:1.50}},
 // The sky goes black and leaves one bright band. Behind it the sun runs in under the cloud.
 storm:  {turn:200,dim:.80, wash:[.97,1.01,1.03],plate:30,after:{sun:6.2,tint:[1.38,.96,.46],sky:.84,exposure:1.66}},
 // Thunderheads: dark at noon, and violet.
 thunder:{turn:-90,dim:.70, wash:[.99,.965,1.09],plate:39,after:{sun:6.0,tint:[1.26,.98,.58],sky:.80,exposure:1.54}}
} satisfies Record<string,Front>
const strikes:Record<string,keyof typeof fronts>={
 miami:'squall',rio:'squall',wellington:'squall',shanghai:'squall',jungle:'squall',
 dublin:'cold',calgary:'cold',stockholm:'cold',falsterbo:'cold',labaule:'cold',shore:'cold',heather:'cold',alps:'cold',stgallen:'cold',
 aachen:'storm',hickstead:'storm',rotterdam:'storm',versailles:'storm',sydney:'storm',ramatuelle:'storm',autumn:'storm',
 mexico:'thunder',rome:'thunder',monaco:'thunder',barcelona:'thunder',newyork:'thunder',tokyo:'thunder',bluegrass:'thunder',lavender:'thunder'
}
export const frontOf=(c:Course):Front=>fronts[strikes[c.land??stops[c.circuit?.site??0].place??'']??'grey']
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
export const weatherPlate=(c:Course)=>{const k=skyKind(c);return k&&(k==='sunbreak'?frontOf(c).plate:kinds[k].plate)}
// How far the clouds are turned. The sun of a sunbreak stands where its light comes from.
export const weatherTurn=(c:Course)=>skyKind(c)==='rain'?frontOf(c).turn:0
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
 const front=frontOf(c),own={...rigs[weatherPlate(c)!],...kinds[k].light,...(k==='sunbreak'?front.after:{})}
 // Thicker rain is darker, and the camera doesn't hide all of it.
 const dim=k==='rain'?(1.12-.42*w.rain)*front.dim:1
 return {...base,...own,haze,mist:Math.min(1,w.mist*1.2+.30*w.rain),sky:own.sky*dim,sun:own.sun*(1-.5*w.mist),disc:k==='clearing'||k==='sunbreak'&&front.plate!==30,polar:undefined}
}
