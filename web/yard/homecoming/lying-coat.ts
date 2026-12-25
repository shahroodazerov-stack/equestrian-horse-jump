// How dark a fold of his skin is was worked out once, on a horse that stands: the armpit, the
// groin and the throat are black there, because no light ever gets in. On his back they lie
// open, and the black of them stayed on him like a stroke of ink. In here they open with him.
// What lies in straw also has its dust on him afterwards.
import * as T from 'three'
import {coat} from '../../../content/coats'
import type {Loose} from '../loose'

export function lyingCoat(l:Loose){
 const m=l.material,before=m.onBeforeCompile,key=m.customProgramCacheKey,open={value:0},dusty={value:0},locks={value:0},wool={value:0}
 m.onBeforeCompile=(s,r)=>{
  before.call(m,s,r);s.uniforms.openNow=open;s.uniforms.dustyNow=dusty;s.uniforms.locksNow=locks;s.uniforms.woolNow=wool
  s.fragmentShader='uniform float openNow,dustyNow,locksNow,woolNow;\n'+s.fragmentShader.replace('hideAO=texture2D(normalMap,vNormalMapUv).b;',`hideAO=texture2D(normalMap,vNormalMapUv).b;
    // The mouth, the nostrils and the ears are as deep as ever.
    hideAO=mix(hideAO,max(hideAO,.62+.38*hideAO),openNow*smoothstep(1.24,1.12,restAt.x));`)
   // Under one lamp near by a coat is not a skin. The hair lies in locks, along him on the trunk and down on the legs, each
   // with a light side. And straw leaves its dust on him, in patches where he had his weight.
   .replace('hideDye=dye;diffuseColor.rgb=dye;',`{float leg_=smoothstep(1.02,.80,R.y),fine_=smoothstep(.0045,.0016,px);vec3 run_=mix(vec3(R.x*26.+R.y*22.,R.y*190.-R.x*70.,R.z*190.),vec3(R.x*230.,R.y*30.,R.z*230.),leg_);
     float lock_=cloud3(run_+cloudOwn),wisp_=cloud3(run_*vec3(1.7,2.1,2.1)+cloudOwn*3.1);float hair_=(.62*lock_+.38*wisp_-.5)*locksNow*fine_*(1.-hideBare)*smoothstep(1.34,1.22,R.x)*(1.-smoothstep(.13,.07,R.y));
     dye*=1.+.55*hair_;foldUp+=.0016*hair_;
     // From five metres no lock is seen any more, but where a hundred of them lie together the coat is a little lighter or
     // darker along the way it grows. Without that he was smooth leather in the evening. On a foal it is still wool.
     if(woolNow>0.){vec3 lies2_=mix(vec3(R.x*8.+R.y*7.,R.y*58.-R.x*21.,R.z*58.),vec3(R.x*70.,R.y*9.,R.z*70.),leg_);float far_=smoothstep(.0008,.0022,px)*smoothstep(.012,.0045,px)*(1.-hideBare)*smoothstep(1.34,1.22,R.x),hanks_=(.60*cloud3(lies2_+cloudOwn*1.7)+.40*cloud3(lies2_*vec3(1.9,2.2,2.2)+cloudOwn*2.3)-.5)*far_*woolNow;dye*=1.+.50*hanks_;foldUp+=.0016*hanks_;}
     // On a dark coat a little of it is seen as much as a lot on a grey, and as a film with soft ends: he is not a pinto.
     // The mane has kept it off the crest: a brown hem came out there when he threw his mane over.
     float dust_=dustyNow*smoothstep(.95,1.45,R.y+.06*cloudA)*smoothstep(.62,.44,R.x)*(.55+.45*smoothstep(-.45,.45,cloudA))*(1.-hideBare),pale_=smoothstep(.03,.30,dot(dye,vec3(.3,.6,.1)));dye=mix(dye,vec3(.36,.275,.165)*(.55+.9*lock_),mix(.075,.40,pale_)*dust_);}
    hideDye=dye;diffuseColor.rgb=dye;`)
   // A lamp a man's height over him burnt a white patch into the shoulder of a black horse. The more a place mirrors, the less is added.
   .replace('vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;',`vec3 totalSpecular=reflectedLight.directSpecular+reflectedLight.indirectSpecular;
    totalSpecular/=1.+locksNow*mix(18.,1.5,smoothstep(.02,.25,dot(hideDye,vec3(.3,.6,.1))))*max(totalSpecular.r,max(totalSpecular.g,totalSpecular.b));
    #if NUM_DIR_LIGHTS > 0
    // The hair stands off at his outline, and where the sun comes from behind it lets the light through.
    if(woolNow>0.){vec3 sun_=directionalLights[0].direction;float edge_=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);totalSpecular+=woolNow*edge_*smoothstep(-.30,.50,dot(normal,sun_))*directionalLights[0].color*(hideDye*.95+.012)*.30;}
    #endif`)
 }
 m.customProgramCacheKey=()=>key.call(m)+'-lying';m.needsUpdate=true
 // The lamp hangs a man's height above him, and a coat that was brushed for a show gives it back.
 const gloss=m.specularIntensity
 // The lamp is nearer to his crest than to anything else on him, and a black mane was brown under it.
 const dark=new Map<T.MeshStandardMaterial,T.Color>(),tone=new T.Color(coat(l.look.coat).hair.mane)
 if(tone.r*.3+tone.g*.6+tone.b*.1<.03)l.mane.traverse(o=>{const q=(o as T.Mesh).material as T.MeshStandardMaterial|undefined;if(q?.userData?.shine)dark.set(q,q.color.clone())})
 return {
  // Out in the yard one stands at his neck and sees single hairs. There the coat is as it always was.
  // `woolly` is how much of it one sees from a few metres, under the sky.
  box(on:boolean,woolly=0){locks.value=Number(on);wool.value=woolly;for(const [q,c] of dark)q.color.copy(c).multiplyScalar(on?.5:1);m.specularIntensity=gloss*(on?dark.size?.8:1.7:1)},
  set(opens:number,dust:number){open.value=opens;dusty.value=dust},
  dispose(){m.onBeforeCompile=before;m.customProgramCacheKey=key;m.specularIntensity=gloss}
 }
}
void T
