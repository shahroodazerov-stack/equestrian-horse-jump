// The soft lamp that television carries to a face. Under the lights of a hall the peak of the
// helmet puts the eyes in the dark, and a dark skin is lost. No light is added for it, or every
// shader of the place would have to be made again: what comes to him from all sides comes a
// little more from one (web/light/bounce.ts). Where the place is not looked at, on a slow machine,
// the light from around has to carry it, and then all things have it.
import type {LightProbe,Object3D,SphericalHarmonics3} from 'three'
import {lamp,place} from '../light/bounce'
import type {At} from './replay/stock'
// Under the sky there is light enough from around, and the lamp only opens the shade.
const dim=.3
export class Soft{
 private had:SphericalHarmonics3|undefined
 constructor(private readonly scene:Object3D){}
 // `x`, `y`, `z` point at the lamp and have the length one. `strength` is what falls on a surface
 // that looks into it. At its side a quarter is left, and behind it nothing.
 from(x:number,y:number,z:number,strength:number){
  const much=strength*((this.scene.userData?.ambient??1)<dim?1:.45),probe=this.probe
  if(place.groundLight.value||!probe){lamp.to.set(x,y,z);lamp.much=much;return}
  this.had??=probe.sh.clone();const c=probe.sh.copy(this.had).coefficients,lean=much/4.093,add=[much/3.545,lean*y,lean*z,lean*x]
  for(const i of [0,1,2,3])c[i].addScalar(add[i])
 }
 // For a lens at `at` that looks at `to`: a little beside it, and above.
 beside(at:At,to:At,strength:number,turn=.4){const a=Math.atan2(at[0]-to[0],at[2]-to[2])+turn;this.from(Math.sin(a)*.91,.41,Math.cos(a)*.91,strength)}
 private get probe(){return this.scene.getObjectByName?.('Diffuse surround') as LightProbe|undefined}
 off(){lamp.much=0;if(this.had)this.probe?.sh.copy(this.had);this.had=undefined}
}
