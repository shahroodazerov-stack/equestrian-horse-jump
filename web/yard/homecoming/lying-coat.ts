// How dark a fold of his skin is was worked out once, on a horse that stands: the armpit, the
// groin and the throat are black there, because no light ever gets in. On his back they lie
// open, and the black of them stayed on him like a stroke of ink. In here they open with him.
// What lies in straw also has its dust on him afterwards.
import * as T from 'three'
import type {Loose} from '../loose'

export function lyingCoat(l:Loose){
 const m=l.material,before=m.onBeforeCompile,key=m.customProgramCacheKey,open={value:0},dusty={value:0}
 m.onBeforeCompile=(s,r)=>{
  before.call(m,s,r);s.uniforms.openNow=open;s.uniforms.dustyNow=dusty
  s.fragmentShader='uniform float openNow,dustyNow;\n'+s.fragmentShader.replace('hideAO=texture2D(normalMap,vNormalMapUv).b;',`hideAO=texture2D(normalMap,vNormalMapUv).b;
    // The mouth, the nostrils and the ears are as deep as ever.
    hideAO=mix(hideAO,max(hideAO,.62+.38*hideAO),openNow*smoothstep(1.24,1.12,restAt.x));`)
 }
 m.customProgramCacheKey=()=>key.call(m)+'-lying';m.needsUpdate=true
 return {
  set(opens:number,dust:number){open.value=opens;dusty.value=dust},
  dispose(){m.onBeforeCompile=before;m.customProgramCacheKey=key}
 }
}
void T
