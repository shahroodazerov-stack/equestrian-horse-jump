import * as T from 'three'
import {harrow} from './harrow'

// Hemisphere fill also reaches diffuse materials without reflections.
// Preserve some neutral light returning from the white rail and seating.
export function floorFill(site:number,sand:boolean,late:boolean){
 const {red,green,blue,damp}=harrow(site)
 const soil=sand?new T.Color().setRGB(red/255,green/255,blue/255,T.SRGBColorSpace).multiplyScalar(1.18-.28*damp):
  new T.Color(0x7a9651)
 return soil.lerp(new T.Color(late?0xffe5ca:0xf6f4ed),sand?.31:.275)
}
