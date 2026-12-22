import * as T from 'three'
import {clip} from './mesh'

// An envelope reconstructed from the official clock, stride phase and pace.
// Canter and gallop use one respiratory cycle per stride. Quieter gaits
// blend into the resting oscillator, which drifts a little between breaths.
export function breathing(seconds:number,phase:number,speed:number){
 const weight=clip((speed-3.1)/1.5)
 const quiet=Math.sin(2*Math.PI*seconds/3.47+.106*Math.sin(.91*seconds))
 return quiet*(1-weight)+weight*Math.sin(2*Math.PI*(phase-.18))
}
export function hide(mount:number,low:boolean){
 const state=new T.Vector3(),film={soil:new T.Vector4(),bed:new T.Color(0x694f32)}
 const material=new T.MeshPhysicalMaterial({color:0x5a2c16,roughness:.45})
 return {material,state,film}
}
