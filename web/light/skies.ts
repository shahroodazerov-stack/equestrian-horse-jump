// Which photographed sky the weather asks for, and what is left of the sun
// under it. A ride without a weather record keeps the clear sky of its place.
import type {Course} from '../../content/courses'
import {stops} from '../../content/circuit'
import {conditionsOf,type Conditions} from './conditions'

type Light={sun:number,tint:[number,number,number],sky:number,exposure:number,haze:number,disc:boolean,polar?:number,mist?:number,relief?:number,milky?:boolean}
export type SkyKind='rain'|'grey'|'sunbreak'|'clearing'
// The plates are in content/skies.json with the light of each as it was
// photographed. A sunbreak is the sky that comes behind
// the rain, and the front of the place names it.
const kinds:Record<SkyKind,{plate:number,light?:Partial<Light>}>={
 rain:    {plate:30},
 grey:    {plate:31,light:{relief:1.5}},
 sunbreak:{plate:30},
 clearing:{plate:21,light:{sun:3.2,tint:[1.10,1,.84],sky:1.5,exposure:1.50}}
}
// It doesn't rain the same everywhere, but it is grey nearly everywhere. Each
// front changes the rain sky of the table above, and says what comes behind it.
type Front={
 turn:number                       // degrees that the clouds of the rain are turned
 dim:number                        // times the light of the rain sky
 wash:[number,number,number]       // what the camera calls white in it
 plate:number,after:Partial<Light> // the sky behind it, and the light under it
 low?:boolean                      // the sun comes back from the side where the evening sun stands
}
const fronts={
 // Steady rain, and pale broken cloud after it.
 grey:   {turn:0,  dim:1,   wash:[1,1,1],       plate:17,after:{sun:3.8,tint:[1.05,1,.92],sky:1.7,exposure:1.38,disc:false}},
 // Warm rain off the sea. Dark, short, and then white cloud.
 squall: {turn:140,dim:.92, wash:[1.01,1,.99],  plate:13,after:{sun:4.6,tint:[1.05,1,.93],sky:1.5,exposure:1.36}},
 // A cold front. Clear air behind it.
 cold:   {turn:70, dim:.96, wash:[.99,1,1.01],  plate:14,after:{sun:4.8,tint:[1.05,1,.93],sky:1.35,exposure:1.38}},
 // Thunderheads. It gets dark at noon.
 thunder:{turn:-90,dim:.74, wash:[1,1,1],       plate:22,after:{sun:4.4,tint:[1.05,1,.93],sky:1.5,exposure:1.40}},
 // The one that looks like a painting: a black sky, and a low sun in under it.
 storm:  {turn:200,dim:.83, wash:[1,1,1],       plate:30,after:{sun:5.6,tint:[1.22,1,.70],sky:.95,exposure:1.56},low:true}
} satisfies Record<string,Front>
// One place in five gets the storm.
const strikes:Record<string,keyof typeof fronts>={
 miami:'squall',rio:'squall',wellington:'squall',shanghai:'squall',jungle:'squall',tokyo:'squall',
 calgary:'cold',stockholm:'cold',labaule:'cold',shore:'cold',alps:'cold',stgallen:'cold',falsterbo:'cold',ramatuelle:'cold',cascais:'cold',
 mexico:'thunder',rome:'thunder',monaco:'thunder',barcelona:'thunder',newyork:'thunder',bluegrass:'thunder',lavender:'thunder',athens:'thunder',
 hickstead:'storm',sydney:'storm',aachen:'storm',vejer:'storm',versailles:'storm',autumn:'storm'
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
  return {...base,haze,milky:undefined,mist:Math.max(base.mist??0,mist),sun:base.sun*(1-.55*w.mist),sky:base.sky*(1+.7*w.mist),disc:base.disc&&w.mist<.5}
 }
 const front=frontOf(c),own={...rigs[weatherPlate(c)!],...kinds[k].light,...(k==='sunbreak'?front.after:{})}
 // Thicker rain is darker, and the camera doesn't hide all of it.
 const dim=k==='rain'?(1.12-.42*w.rain)*front.dim:1
 return {...base,...own,haze,mist:Math.min(1,w.mist*1.2+.30*w.rain),sky:own.sky*dim,sun:own.sun*(1-.5*w.mist),disc:k==='clearing'||k==='sunbreak'&&front.plate!==30,polar:undefined,relief:own.relief,milky:undefined}
}
