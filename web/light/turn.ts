// The weather turns during a ride: a shower comes up, or the sun breaks through.
// Everything that a photographed sky decides moves from the light at the start to
// the light at the end, by the tick alone. A ride whose weather stays builds
// nothing here.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {photographed,surroundOf} from '../daylit'
import {diffuseProbe,horizonColour,skyTurns} from '../photo-sky'
import {evening} from './air'
import {cloudsOf,placeClouds,type Clouds} from './clouds'
import {conditionsOf,endOf,turnedAt} from './conditions'
import {moodFor,type Mood} from './moods'
import {skyKind} from './skies'

const mix=(a:number,b:number,t:number)=>a+(b-a)*t
export function mixMood(a:Mood,b:Mood,t:number,out:Mood):Mood{
 for(const k of ['fill','calm','cool','leaf','contrast','colour','open','sky'] as const)out[k]=mix(a[k],b[k],t)
 for(let i=0;i<2;i++)out.punch[i]=mix(a.punch[i],b.punch[i],t)
 for(let i=0;i<3;i++)out.balance[i]=mix(a.balance[i],b.balance[i],t)
 return out
}
// The course as if it had started in the weather that it turns to.
export const afterTurn=(c:Course):Course|undefined=>{const conditions=endOf(conditionsOf(c));return conditions&&{...c,conditions}}

// Shadows of clouds, also while the weather turns. Under a closed sky there is
// no sun to lose, so there they only fade.
export function driftClouds(light:T.DirectionalLight,c:Course){
 const w=conditionsOf(c),after=afterTurn(c),a=cloudsOf(c),b=after?cloudsOf(after):a
 if(!a&&!b)return
 const k:Clouds={...(a??b)!}
 return (seconds:number)=>{
  if(after){const t=turnedAt(w,seconds);k.depth=mix(a?.depth??0,b?.depth??0,t);k.cover=mix((a??b)!.cover,(b??a)!.cover,t)}
  placeClouds(light,k,seconds)
 }
}

export function turnLight(sc:T.Scene,c:Course,sun:T.DirectionalLight){
 const w=conditionsOf(c),after=afterTurn(c),from=photographed(c),to=after&&photographed(after)
 if(!after||!from||!to||c.night)return
 const same=skyKind(c)===skyKind(after),fog=sc.fog as T.FogExp2|null
 if(same&&from.rig.haze===to.rig.haze&&from.rig.sky===to.rig.sky)return
 const a=from.rig,b=to.rig,v=new T.Vector3(),tint=(r:typeof a)=>new T.Vector3(...r.tint).multiplyScalar(r.sun),k0=tint(a),k1=tint(b)
 const {surround,total}=surroundOf(after,to),first=sc.environment
 // Prepared behind the loading screen, see web/view/warm.ts.
 sc.userData.nextEnvironment=surround
 const probe=sc.getObjectByName('Diffuse surround') as T.LightProbe|undefined,next=diffuseProbe(surround,0)
 next.name='Diffuse surround to come';sc.add(next)
 const dome=(sc.getObjectByName('Cloud layer') as T.Mesh<T.BufferGeometry,T.ShaderMaterial>|undefined)?.material
 const hills=(sc.getObjectByName('Surveyed horizon') as T.Mesh<T.BufferGeometry,T.ShaderMaterial>|undefined)?.material.uniforms
 const sky=dome?.name==='Photographed sky'?skyTurns(dome,to.plate,b):undefined
 // It comes from where the wind blows. In the world z runs against the heading.
 sky?.upwind.value.set(-Math.sin(w.wind[1]),Math.cos(w.wind[1]))
 const disc=sky?.disc.value as number|undefined,shafts=sc.userData.shafts as {key:T.Vector3}|undefined,beam=shafts?.key.clone()
 const air0=fog?.color.clone(),air1=horizonColour(to.plate,b.sky),thin=fog?.density??0,sign=Math.sign(thin)||1
 const m0=moodFor(c),m1=moodFor(after),mood=m0&&m1?structuredClone(m0):undefined
 if(mood)sc.userData.mood=mood
 return {update(seconds:number){
  const t=turnedAt(w,seconds)
  v.lerpVectors(k0,k1,t);const most=Math.max(v.x,v.y,v.z,1e-4)
  sun.color.setRGB(v.x/most,v.y/most,v.z/most);sun.intensity=most
  if(probe)probe.intensity=1-t
  next.intensity=t
  // The mirror image of the sky can't be blended. It changes hands half way.
  const world=t<.5?first:surround
  if(sc.environment!==world)sc.environment=world
  sc.environmentIntensity=t<.5?mix(1,b.sky/a.sky,t):mix(a.sky/b.sky,1,t)
  if(sky){sky.turned.value=t;sky.disc.value=mix(disc??0,b.disc?b.sun:0,t);if(sky.mist)sky.mist.value=mix(a.mist??0,b.mist??0,t)}
  if(hills){hills.key.value.copy(v);hills.fill.value=mix(a.sky,b.sky,t);hills.gain.value=1.25*mix(a.sky*(a.filter??1),b.sky*(b.filter??1),t)}
  if(fog&&air0){fog.color.lerpColors(air0,air1,t);fog.density=sign*(mix(a.haze,b.haze,t)+(sign<0&&b.milky?evening:0))}
  if(shafts&&beam)shafts.key.copy(beam).multiplyScalar(a.disc?mix(1,b.disc?1:0,t):t)
  sc.userData.exposure=mix(a.exposure,b.exposure,t);sc.userData.ambient=mix(a.sky,b.sky,t)/Math.PI
  if(mood)mixMood(m0!,m1!,t,mood)
 },dispose(){(sc.environment===surround?first:surround)?.dispose()},total}
}
