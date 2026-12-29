// The sand of home over that of every other ring (web/nature/arena-sand.ts, web/light/soak.ts):
// where it has closed and where it is dug up, where the water goes, and what the light of the
// hour does with it. Two small maps of the whole ring carry that, half a metre to a texel.
import * as T from 'three'
import {soak} from '../light/soak'
import type {Outside} from '../yard/barn/meadow-set'
import {murk} from './light'
import {barn,ring} from './plan'
import {churned,closed,fresh,lie,soaked} from './sand'
const {abs,hypot,max,min,round}=Math

export type Weathered={
 calm:number                        // how far the light of the sky loses its blue on the sand
 shade:[number,number,number]       // what colour it has then
 wet:[number,number,number]         // times the colour of sand that has drunk
 film:number                        // how much of the sky wet sand shows where no water stands on it
 mirror:number                      // how bright the sky is in what stands there
 stands:number                      // water in single prints, away from the track too
 frost:number                       // rime, where the sun has not been yet
 lamps:number                       // the two lamps at the rail
}
export function weathered(o:Outside,on:boolean):Weathered{
 const grey=o.kind==='grey',late=o.kind==='evening'||o.kind==='dusk',cold=o.cold
 return {
  calm:late?.86:grey?.80:.45,shade:late?[1.03,.985,.93]:grey?[1.05,.985,.90]:[1.01,.99,.97],
  wet:grey?[.96-.03*cold,.92-.03*cold,.875-.03*cold]:[1,.97,.93],film:grey?1.35:.75,mirror:murk(o),stands:grey?min(1,o.wet*1.5):0,
  frost:!grey&&!late&&cold>.45&&o.wet<.2?min(1,(cold-.35)*1.6):0,lamps:on?1:0
 }
}
// Where the barn keeps the sun off. Rime goes there last.
function inShade(x:number,z:number,sun:T.Vector3){
 const l=hypot(sun.x,sun.z)||1,dx=sun.x/l,dz=sun.z/l,up=sun.y/l
 for(let s=1;s<42;s+=1){const u=x+dx*s,v=z+dz*s;if(u>barn.x0&&u<barn.x1&&v>barn.z0&&v<barn.z1){const roof=barn.eave+(barn.ridge-barn.eave)*(1-abs(u-(barn.x0+barn.x1)/2)/((barn.x1-barn.x0)/2));if(s*up<roof)return 1}}
 return 0
}
const step=.5,nx=2*ring.x/step+1,nz=2*ring.z/step+1
function maps(sun:T.Vector3,frost:boolean){
 const zone=new Uint8Array(4*nx*nz),ground=new Uint16Array(4*nx*nz),half=T.DataUtils.toHalfFloat,byte=(v:number)=>round(255*min(1,max(0,v))),e=.18
 for(let j=0,n=0;j<nz;j++)for(let i=0;i<nx;i++,n+=4){
  const x=i*step-ring.x,z=j*step-ring.z
  zone[n]=byte(closed(x,z));zone[n+1]=byte(churned(x,z));zone[n+2]=byte(soaked(x,z));zone[n+3]=frost?byte(.30+.70*inShade(x,z,sun)):0
  ground[n]=half((lie(x+e,z)-lie(x-e,z))/(2*e));ground[n+1]=half((lie(x,z+e)-lie(x,z-e))/(2*e));ground[n+2]=half(lie(x,z));ground[n+3]=half(fresh(x,z))
 }
 const made=<A extends Uint8Array|Uint16Array>(a:A,type:T.TextureDataType,name:string)=>{const t=new T.DataTexture(a as unknown as Uint8Array<ArrayBuffer>,nx,nz,T.RGBAFormat,type);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;t.name=name;return t}
 return [made(zone,T.UnsignedByteType,'Use of the sand at home'),made(ground,T.HalfFloatType,'Lie of the sand at home')] as const
}
const v3=(a:readonly number[])=>`vec3(${a.map(v=>v.toFixed(3)).join()})`
export function homeFooting(mat:T.MeshStandardMaterial|T.MeshLambertMaterial,o:Outside,w:Weathered,lamps:readonly (readonly [number,number])[]){
 // The water first, so that what follows can say how much of it lies where.
 soak(mat,'sand')
 const [zone,ground]=maps(o.sun,w.frost>0),near=mat instanceof T.MeshStandardMaterial,inner=mat.onBeforeCompile,key=mat.customProgramCacheKey
 mat.addEventListener('dispose',()=>{zone.dispose();ground.dispose()})
 mat.onBeforeCompile=(shader,r)=>{
  inner.call(mat,shader,r)
  let text=shader.fragmentShader
  if(!text.includes('sandLay')||text.includes('homeZone'))return
  const wet=text.includes('soakNow'),put=(anchor:string,by:(a:string)=>string)=>{if(text.includes(anchor))text=text.replace(anchor,()=>by(anchor));else console.warn('The sand at home lacks: '+anchor)}
  Object.assign(shader.uniforms,{homeZone:{value:zone},homeLie:{value:ground}})
  put('void main()',a=>'uniform sampler2D homeZone,homeLie;\n'+a)
  put('vec3 photo=texture2D(groundColour',a=>`
   vec2 homeAt=((q+vec2(${ring.x}.,${ring.z}.))/${step}+.5)/vec2(${nx}.,${nz}.);vec4 zone_=texture2D(homeZone,homeAt),lie_=texture2D(homeLie,homeAt);
   float pitted_=${near?'mix(1.,textureLod(sandNear,q*'+(1/20.48).toFixed(7)+',2.6).z,sandWin)':'groundCavity'};
   {
    // Where it has closed only the deep prints are left, and not many of them.
    float steep_=length(groundSlope),few_=smoothstep(.45,.66,groundNoise(q*.92+17.)*.65+groundNoise(q*2.7+2.)*.35+.10*zone_.g),deep_=smoothstep(.16,.60,steep_)*few_,soft_=mix(.74,1.,zone_.r)*(1.-.75*zone_.g);
    ${near?'vec4 broad4_=textureLod(sandNear,q*'+(1/20.48).toFixed(7)+',3.9);':''}vec2 broad_=${near?'mix(groundSlope*.4,(broad4_.xy-.5)*2.381,sandWin)':'groundSlope*.3'};
    groundSlope=mix(groundSlope*.72,broad_*(.25+.80*few_)+(groundSlope-broad_)*mix(.10,1.05,deep_),soft_)*(1.+.35*zone_.g);
    groundCavity=mix(groundCavity,mix(.84,groundCavity,.25+.75*deep_),soft_);groundCavity=clamp(groundCavity-(1.-groundCavity)*.40*zone_.g,.05,1.);sandShade=mix(sandShade,mix(1.,sandShade,.30+.70*deep_),soft_);
    // The tines of this morning.
    float comb_=lie_.a*(1.-smoothstep(.010,.045,px));if(comb_>0.){float t_=q.x*9.1+.8*groundNoise(q*vec2(.9,.35)),own_=(.25+.9*groundNoise(vec2(floor(t_)*3.7,q.y*.8)))*smoothstep(.22,.62,groundNoise(q*.7+33.)*.6+groundNoise(q*3.3+3.)*.4);groundSlope.x+=comb_*own_*.24*sin(6.2832*t_);groundCavity-=.10*comb_*own_*(.5+.5*cos(6.2832*t_));}
    groundSlope+=lie_.xy*1.25;
   }
   `+a)
  if(wet)put('float level=soakNow.x',()=>'float level=soakNow.x*(.62+1.55*zone_.b)')
  put(near?'#include <lights_physical_fragment>':'#include <lights_lambert_fragment>',a=>`
   {
    ${wet?`diffuseColor.rgb*=mix(vec3(1.),${v3(w.wet)},soakDamp*(1.-.5*soakPool));soakFilm=min(1.,soakFilm*mix(${w.film.toFixed(2)},1.,soakPool));
    ${w.stands?`// Where a hoof went in deep the water has come after it.
    float pit_=smoothstep(.70,.60,pitted_)*smoothstep(.34,.62,groundNoise(q*.47+5.)*.75+.55*zone_.b)*smoothstep(.40,.66,groundNoise(q*2.3+7.)*.8+.40*zone_.b)*${w.stands.toFixed(2)};
    normal=normalize(mix(normal,normalize(mat3(viewMatrix)[1]),pit_));soakPool=max(soakPool,pit_);soakFilm=max(soakFilm,pit_);diffuseColor.rgb*=1.-.45*pit_;${near?'roughnessFactor=mix(roughnessFactor,.07,pit_);':'soakGloss=mix(soakGloss,.10,pit_);'}groundCavity=mix(groundCavity,1.,pit_);`:''}`:''}
    ${w.frost?`// Rime sits on what stands up and is gone where a hoof has been.
    float rime_=zone_.a*(1.-.75*zone_.g)*smoothstep(.55,.98,groundCavity)*(.45+.55*groundNoise(q*2.1+40.))*smoothstep(.15,.65,groundNoise(q*.31+8.)*.6+zone_.a*.55)*${(.80*w.frost).toFixed(3)};
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.56,.59,.62)*(.72+.5*groundNoise(q*37.)),rime_);`:''}
   }
   `+a)
  put('reflectedLight.indirectDiffuse*=mix(vec3(1.),vec3(groundCavity)*mix(vec3(1.10,1.02,.90),vec3(1.),groundCavity),.92);',a=>a+`
   {
    // A camera that has turned to a low sun sees sand in the shade as grey brown, not as blue.
    const vec3 eye_=vec3(.2126,.7152,.0722);float had_=dot(reflectedLight.indirectDiffuse,eye_);
    reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,had_*diffuseColor.rgb/max(1e-4,dot(diffuseColor.rgb,eye_))*${v3(w.shade)},${w.calm.toFixed(2)});
    reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,vec3(dot(reflectedLight.indirectSpecular,eye_))*${v3(w.shade)},${w.calm.toFixed(2)});
    ${wet&&near?`reflectedLight.indirectSpecular*=mix(1.,${w.mirror.toFixed(3)},soakFilm);`:''}
    ${w.lamps?lamps.map(([x,z])=>`{vec3 l_=vec3(${x.toFixed(2)}-q.x,6.2,${z.toFixed(2)}-q.y);float r_=dot(l_,l_);vec3 g_=normalize(vec3(-groundSlope.x*1.3,1.,-groundSlope.y*1.3));reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.,.66,.34)*${(16*w.lamps).toFixed(1)}*max(0.,dot(g_,l_)/sqrt(r_))/(r_+8.)*groundCavity;}`).join('\n'):''}
   }`)
  if(!near&&wet)put('vec3 outgoingLight =',a=>`totalEmissiveRadiance=mix(totalEmissiveRadiance,vec3(dot(totalEmissiveRadiance,vec3(.2126,.7152,.0722)))*${v3(w.shade)},${w.calm.toFixed(2)})*mix(${min(1,w.film).toFixed(2)},${(w.mirror*.5).toFixed(3)},soakPool);\n`+a)
  shader.fragmentShader=text
 }
 mat.customProgramCacheKey=()=>key.call(mat)+'-home-'+[w.calm,...w.shade,...w.wet,w.film,w.mirror,w.stands,w.frost,w.lamps].map(v=>v.toFixed(3)).join()
 mat.needsUpdate=true
}
