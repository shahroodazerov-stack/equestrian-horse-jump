// One way to make any lit material wet.
//
//   soak(material,'leather')       // where the material is made, whatever the weather
//   soakFor(course,low)            // once for each place, before its first frame
//   soakWith(now,seconds)          // once a frame, with what weatherAt wrote
//
// If no water falls or lies during the ride, a material stays as it was: the
// same program, the same pixels, no cost. Otherwise the shader of the material gets
// three short pieces, behind whatever others have done to it. They work out how
// much water this point holds, darken what has soaked it up, lay a film over it
// and fill the hollows of level ground.
//
// Darkening is Lekner and Dorf's (Applied Optics 27, 1988): light that a wet
// surface scatters is partly turned back inside by the film and meets the
// pigment again. Dark colours lose more than light ones, so a wet thing is
// darker and more saturated, and white stays white. The film and the puddles
// follow Sebastien Lagarde's articles on wet surfaces.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {conditionsOf,everWet,type Weather} from './conditions'
import {attachUber,registerSoakSource,UBER_SOAK,UBER_SOAK_FOLIAGE,UBER_SOAK_GROUND,UBER_SOAK_HAIR,UBER_SOAK_TURF,uberGlobals,uberKeyOf} from '../view/shader-uber'

// How each stuff takes water. Adding a kind is adding a row.
//  back   how much light the film turns back into it: 0 no darkening, .6 a great deal
//  fill   the wetness at which its pores are full. Less is sooner
//  film   how far a film covers it when soaked
//  gloss  roughness of that film. Water itself is .05, grains and hairs reach through
//  water  how far its own reflectance gives way to that of water
//  hold   how much of its level ground lies under puddles in standing water
//  run    how clearly water runs down it in streaks
//  under  how much later the sides that look down get wet: 0 at once, .8 hardly ever
type Row={back:number,fill:number,film:number,gloss:number,water:number,hold:number,run:number,under:number}
const row=(back:number,fill:number,film:number,gloss:number,water:number,hold:number,run:number,under:number):Row=>({back,fill,film,gloss,water,hold,run,under})
export const kinds={
 //          back fill film gloss water hold run under
 sand:    row(.62,.38,.90,.27,1,  .54,0,  0),
 turf:    row(.38,.45,.45,.46,1,  .45,0,  0),
 soil:    row(.60,.35,.85,.27,1,  .56,0,  0),
 leather: row(.16,.60,.42,.24,.3, 0,  .3, .55),
 coat:    row(.50,.55,.52,.25,.15,0,  .5, .70),
 cloth:   row(.52,.50,.30,.50,.4, 0,  .2, .60),
 skin:    row(.08,.50,.80,.22,.6, 0,  .3, .50),
 wood:    row(.50,.45,.60,.30,1,  0,  .7, .50),
 painted: row(.06,.50,.90,.12,1,  0,  .6, .50),
 stone:   row(.44,.40,.65,.26,1,  0,  .6, .40),
 paving:  row(.30,.35,.80,.18,1,  .45,0,  0),
 metal:   row(0,  .50,.80,.14,0,  0,  .5, .50),
 foliage: row(.44,.45,.60,.32,1,  0,  0,  .45)
} satisfies Record<string,Row>
export type Kind=keyof typeof kinds

// Shared by everything that is wet: wetness, rain, seconds, gusts in metres a second.
const now={value:new T.Vector4()}
// Where a roof keeps the rain off: a map from above whose red is the height of
// the underside of whatever covers a spot, in parts of `top` metres, and 0 under
// the open sky. `area` is the middle and the size of the map in the world, x and z.
export type Shelter={map:T.Texture,area:[number,number,number,number],top:number}
// How strong the sun or the lamps are: 0 under a closed sky, 1 in full sun.
const beam={value:0}
export const sunOnWet=(k:number)=>{beam.value=Math.min(1,Math.max(0,k))}
const roof={map:{value:null as T.Texture|null},area:{value:new T.Vector4()},top:{value:1}}
// The picture of the place in its puddles, drawn by puddles.ts, and how a point of the ground finds itself in it.
const glass={map:{value:null as T.Texture|null},at:{value:new T.Matrix4()},seen:{value:0}}
registerSoakSource({now,sun:beam,roofMap:roof.map,roofArea:roof.area,roofTop:roof.top,glassMap:glass.map,glassAt:glass.at,glassSeen:glass.seen})
export const glassOf=(map:T.Texture)=>{glass.map.value=map;glass.seen.value=0;return glass}
export const wetNow=()=>now.value.x
let active=false,light=false,covered=false,dew=false
// Everything that can get wet, without keeping any of it alive.
const known=new WeakSet<T.Material>(),alive=new Set<WeakRef<T.Material>>()
// The pair and what it wears. Dew on the ground leaves them dry.
const worn=new WeakSet<T.Material>()
const wetting=(m:T.Material)=>active&&!(dew&&worn.has(m))

// Once for each place. Returns whether anything will be wet there.
export function soakFor(c:Course,low:boolean,shelter?:Shelter,onlyGround=false){
 const all=[...alive].flatMap(ref=>{const m=ref.deref();if(!m)alive.delete(ref);return m?[[m,uberKeyOf(m)] as const]:[]})
 active=everWet(conditionsOf(c));dew=onlyGround;light=low;covered=!!shelter
 uberGlobals.soakLow.value=low?1:0
 if(shelter){roof.map.value=shelter.map;roof.area.value.set(...shelter.area);roof.top.value=shelter.top}
 else roof.top.value=0
 now.value.set(0,0,0,0)
 // Materials made before this, or kept from the last place, follow only if their canonical uber key changed.
 for(const [m,was] of all)if(uberKeyOf(m)!==was)m.needsUpdate=true
 return active
}
export function soakWith(w:Weather,seconds:number){now.value.set(w.wet,w.rain,seconds%4096,w.gust)}

// For what flies up from the ground: how wet that ground is at a tick, 0 in a dry
// ride, and whether a puddle lies at a place. The noise is that of the shader
// below, so a hoof splashes where the picture shows water.
let ground:(tick:number)=>number=()=>0
export const wetness=(tick:number)=>ground(tick)
export function wetBy(of?:(tick:number)=>number){ground=of??(()=>0)}
const fract=(x:number)=>x-Math.floor(x),ease=(a:number,b:number,x:number)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
function grain(x:number,y:number){let a=fract(x*.1031),b=fract(y*.1031),c=a;const d=a*(b+33.33)+b*(c+33.33)+c*(a+33.33);a+=d;b+=d;c+=d;return fract((a+b)*c)}
function cloud(x:number,y:number){
 const i=Math.floor(x),j=Math.floor(y),f=(t:number)=>t*t*(3-2*t),u=f(x-i),v=f(y-j),mix=(a:number,b:number,t:number)=>a+(b-a)*t
 return mix(mix(grain(i,j),grain(i+1,j),u),mix(grain(i,j+1),grain(i+1,j+1),u),v)
}
export function puddleAt(x:number,z:number,wet:number,kind:'sand'|'turf'){
 if(wet<=.42)return 0
 const fray=kind==='turf'?.42:.32,lie=(cloud(x*.27+3,z*.27+3)*.62+cloud(x*1.1+11,z*1.1+11)*.38)*(.80-fray)+cloud(x*2.9+23,z*2.9+23)*.20+.5*fray
 return ease(0,.06,ease(.42,1,wet)*kinds[kind].hold-lie+.02)
}

// Goes after everything else that changes the shader. What is wrapped later still
// works, as long as it keeps the includes it finds. All 13 material kinds and quality
// tiers share unified uber-programs parameterized via uSoakA/uSoakB/uSoakMode uniforms.
export function soak<M extends T.Material>(m:M,kind:Kind):M{
 if(known.has(m)||!(m instanceof T.MeshStandardMaterial||m instanceof T.MeshLambertMaterial))return m
 known.add(m);alive.add(new WeakRef(m))
 const k=kinds[kind],isGround=k.hold>0,was=uberKeyOf(m)
 const state=attachUber(m)
 state.soakA.value.set(k.back,k.fill,k.film,k.gloss)
 state.soakB.value.set(k.water,k.hold,k.run,k.under)
 state.soakMode.value.set(isGround?1:0,kind==='turf'?1:0,kind==='foliage'?1:0,kind==='coat'?1:0)
 state.soakRegistered=true
 state.soakGround=isGround
 state.soakActiveFn=()=>wetting(m)
 state.soakCoveredFn=()=>covered
 state.soakLowFn=()=>light
 state.flags.value|=UBER_SOAK|(isGround?UBER_SOAK_GROUND:0)|(kind==='turf'?UBER_SOAK_TURF:0)|(kind==='foliage'?UBER_SOAK_FOLIAGE:0)|(kind==='coat'?UBER_SOAK_HAIR:0)
 if(uberKeyOf(m)!==was)m.needsUpdate=true
 return m
}

// The horse, its tack and its rider, by what their materials are called. For
// Horse and Riders to replace with a soak() where they make each material.
const wears:[RegExp,Kind][]=[[/^(hide|hair)-/,'coat'],[/^tack-(leather|guard)/,'leather'],[/^tack-steel/,'metal'],[/^tack-/,'cloth'],[/^complexion/,'skin'],[/^(rider-eye|brow)/,'skin']]
const parts:[RegExp,Kind][]=[[/boot|leather|glove|rein/i,'leather'],[/shell|visor/i,'painted'],[/wool|twill|linen|cloth/i,'cloth'],[/hair|mane|tail/i,'coat'],[/skin/i,'skin']]
export function soakPair(root:T.Object3D){
 root.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  for(const m of [o.material].flat() as T.Material[]){
   const id=m.customProgramCacheKey(),kind=(wears.find(([re])=>re.test(id))??parts.find(([re])=>re.test(o.name)||re.test(m.name)))?.[1]
   if(kind){worn.add(m);soak(m,kind)}
  }
 })
}
