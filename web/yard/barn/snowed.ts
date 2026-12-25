// Snow on a horse. It stays on the long hair of the back, and where he has rolled it hangs
// in lumps on his side, his neck and his mane. When he shakes himself most of it goes.
import * as T from 'three'
import type {Loose} from '../loose'
import {wrap} from './seasons'

export type Snowed=ReturnType<typeof snowed>
export function snowed(l:Loose){
 // x: on the back, y: on the sides, z: how much is still loose.
 const on={value:new T.Vector4()}
 wrap(l.material,'-snowed',s=>{
  s.uniforms.snowed_=on
  s.fragmentShader='uniform vec4 snowed_;float lies_=0.;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   if(snowed_.x+snowed_.y>.001){
    // Where he lay it is pressed into the hair in patches, with torn edges and powder round them.
    float wide_=cloud3(R*vec3(3.1,4.3,3.4)+5.)*.6+cloud3(R*vec3(7.7,8.9,8.)+2.)*.4,lump_=cloud3(R*vec3(19.,31.,21.)+3.)*.5+cloud3(R*vec3(43.,71.,47.))*.32+cloud3(R*vec3(110.,170.,120.))*.18;
    float trunk_=smoothstep(.62,.95,R.y+.10*cloudA)*(smoothstep(1.16,.70,R.x+.35*(R.y-1.5))*.55+.45*smoothstep(1.62,1.10,R.x+.20*(R.y-1.5))),back_=snowed_.x*smoothstep(1.26,1.52,R.y-.16*max(0.,R.x-.55)+.12*cloudA)*trunk_,side_=snowed_.y*trunk_;
    float full_=max(back_*(.62+.55*wide_),side_*smoothstep(.30,.78,wide_));
    // Mostly it is powder that hangs in the tips of the hair and lets the coat through. Only
    // where it was pressed in are there lumps, small ones, and they thin out towards the edge.
    float fine_=mix(cloud3(R*vec3(150.,330.,170.))*.55+cloud3(R*vec3(390.,520.,410.))*.45,.5,smoothstep(.001,.006,length(fwidth(R)))),powder_=full_*(.30+.42*lump_)*smoothstep(.62-.50*full_,.95-.30*full_,fine_+.30*lump_);
    lies_=clamp(max(powder_,smoothstep(.985-full_*.62,1.13-full_*.50,lump_+.16*fine_)*.90),0.,1.)*step(.02,full_)*(1.-hideHorn);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.83,.86,.90)*(.86+.22*lump_),lies_*.94);hideDye=mix(hideDye,vec3(.83,.86,.90),lies_);
   }`).replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
   roughnessFactor=mix(roughnessFactor,.96,lies_);`).replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
   material.specularColor*=1.-.8*lies_;`)
 })
 return on.value
}
