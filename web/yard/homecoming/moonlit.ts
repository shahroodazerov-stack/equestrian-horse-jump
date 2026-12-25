// A black horse in a dark yard. He has no form where nothing shines on him, and what one sees of him at night is what his
// coat mirrors: the moon stands behind him over the wood (yard.ts draws it there) and lies along the crest, the back, the
// jaw and down the front of the legs, and the pale half of the sky lies over the muscles as a broad, weak sheen. Hair is
// no glass, so the light is broken by the locks and takes the way the hair grows. A grey needs less of it than a black.
import * as T from 'three'
import type {Loose} from '../loose'
import {wrap} from '../barn/seasons'

export function moonlit(l:Loose){
 // How bright it is. Nought is a horse as he always was.
 const on={value:0},calm={value:0}
 wrap(l.material,'-moonlit2',s=>{
  s.uniforms.on_ml=on;s.uniforms.calm_ml=calm
  s.fragmentShader='uniform float on_ml,calm_ml;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   // The lamp of the aisle hangs an arm's length over his back, and lay on black hair as white patches with an edge. The more
   // a place mirrors, the more of it is taken away, and what is left is bluish and broken by the locks.
   if(calm_ml>0.){float most_ml=max(totalSpecular.r,max(totalSpecular.g,totalSpecular.b)),ink_ml=1.-smoothstep(.02,.16,dot(hideDye,vec3(.3,.6,.1)));
    outgoingLight+=calm_ml*ink_ml*totalSpecular*(vec3(.86,.95,1.10)*clamp(.62+1.5*(hideLock+.6*hideGlint),.18,1.5)/(1.+9.*most_ml)-1.);}
   if(on_ml>0.){
    vec3 V_ml=normalize(vViewPosition),M_ml=normalize((viewMatrix*vec4(.62,.42,-.66,0.)).xyz),S_ml=normalize((viewMatrix*vec4(-.52,.80,.30,0.)).xyz);
    vec3 skin_ml=normalize(mix(normal,normalize(vNormal),.35));float skim_ml=1.-clamp(dot(skin_ml,V_ml),0.,1.),dark_ml=1.-smoothstep(.02,.16,dot(hideDye,vec3(.3,.6,.1)));
    // Locks a finger wide along the hair, and in them strands.
    float lock_ml=clamp(.55+1.3*(hideLock+.6*hideGlint),.15,1.6);
    float edge_ml=pow(skim_ml,3.2)*smoothstep(-.42,.55,dot(skin_ml,M_ml))*(.35+.65*hideAO);
    // Hair shines across the way it lies: the brightest place is where it stands square between the eye and the sky.
    vec3 H_ml=normalize(S_ml+V_ml);float along_ml=dot(H_ml,normalize(strandT-normal*.12)),band_ml=exp(-6.5*along_ml*along_ml)*smoothstep(-.10,.75,dot(skin_ml,S_ml));
    float furry_ml=(1.-hideHorn)*(1.-.6*hideBare);
    // A bay was a black horse with blue grains in him as soon as he was past the lamp. The whole front of the barn is lit and gives warm
    // light back, and in that he is brown. What he has of the sky is less than on a black, and has no grain.
    float brown_ml=smoothstep(.35,.70,(hideDye.r-hideDye.b)/max(.003,hideDye.r))*dark_ml;vec3 wall_ml=normalize((viewMatrix*vec4(-.35,.12,-.93,0.)).xyz);
    lock_ml=mix(lock_ml,.75,.75*brown_ml);band_ml*=1.-.55*brown_ml;
    outgoingLight=mix(outgoingLight,vec3(dot(outgoingLight,vec3(.3,.6,.1)))*vec3(1.25,.93,.74),.70*on_ml*brown_ml*furry_ml*smoothstep(.0,.35,(outgoingLight.b-outgoingLight.r)/max(.0008,outgoingLight.b)));
    outgoingLight+=on_ml*furry_ml*brown_ml*hideDye*vec3(1.,.80,.56)*(.30+.70*hideAO)*(.10+.34*clamp(.5+.5*dot(skin_ml,wall_ml),0.,1.));
    outgoingLight+=on_ml*furry_ml*(vec3(.62,.75,1.)*edge_ml*lock_ml*mix(.035,.62,dark_ml)+vec3(.84,.91,1.)*band_ml*lock_ml*mix(.0,.030,dark_ml)*(.3+.7*hideAO)+.0020*dark_ml*hideAO*max(0.,.5+.5*dot(skin_ml,S_ml)));
   }
   #include <opaque_fragment>`)
 })
 return {on,calm}
}
