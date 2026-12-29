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
export const glassOf=(map:T.Texture)=>{glass.map.value=map;glass.seen.value=0;return glass}
export const wetNow=()=>now.value.x
let active=false,light=false,covered=false,dew=false
// Everything that can get wet, without keeping any of it alive.
const known=new WeakSet<T.Material>(),alive=new Set<WeakRef<T.Material>>()
// The pair and what it wears. Dew on the ground leaves them dry.
const worn=new WeakSet<T.Material>()
const wetting=(m:T.Material)=>active&&!(dew&&worn.has(m))
const label=(m:T.Material)=>wetting(m)?'-soak'+(light?'-low':'')+(covered?'-roof':''):''

// Once for each place. Returns whether anything will be wet there.
export function soakFor(c:Course,low:boolean,shelter?:Shelter,onlyGround=false){
 const all=[...alive].flatMap(ref=>{const m=ref.deref();if(!m)alive.delete(ref);return m?[[m,label(m)] as const]:[]})
 active=everWet(conditionsOf(c));dew=onlyGround;light=low;covered=!!shelter
 if(shelter){roof.map.value=shelter.map;roof.area.value.set(...shelter.area);roof.top.value=shelter.top}
 now.value.set(0,0,0,0)
 // Materials made before this, or kept from the last place, follow.
 for(const [m,was] of all)if(label(m)!==was)m.needsUpdate=true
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

const pars=(low:boolean,rich:boolean,rooms:boolean)=>`
 uniform vec4 soakNow;uniform float soakSun;
 float soakDamp=0.,soakFilm=0.,soakPool=0.,soakGlint=0.;
 float soakHash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float soakNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(soakHash(i),soakHash(i+vec2(1.,0.)),f.x),mix(soakHash(i+vec2(0.,1.)),soakHash(i+1.),f.x),f.y);}
 vec3 soakDark(vec3 a,float back){return a*.96*(1.-back)/(1.-back*min(a,vec3(1.)));}
 ${rooms?`uniform sampler2D soakRoof;uniform vec4 soakArea;uniform float soakTop;
 float soakOpen(vec3 p){vec2 q=(p.xz-soakArea.xy)/soakArea.zw+.5;
  if(any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.))))return 1.;
  float under=texture2D(soakRoof,q).r*soakTop;return under<.05?1.:smoothstep(-.1,.1,p.y-under);}`:''}
 ${rich&&!low?`uniform sampler2D soakGlass;uniform mat4 soakAcross;uniform float soakSeen;
 // Slope of the rings that drops leave on standing water. Each cell of eighteen
 // centimetres holds one drop at a time, somewhere else every time.
 vec2 soakRings(vec2 p,float t,float rain){
  vec2 s=vec2(0.);
  for(int k=0;k<2;k++){
   vec2 q=p*5.5+float(k)*vec2(3.7,1.9),c=floor(q);
   float life=t*(1.9+.5*float(k))+7.*soakHash(c+31.*float(k)),n=floor(life),a=life-n;vec2 h=c+n*vec2(5.3,9.7);
   if(soakHash(h+2.7)<.25+.75*rain){
    vec2 d=q-c-.32-.36*vec2(soakHash(h),soakHash(h+11.3));float r=length(d),x=(r-.32*a)*27.;
    s+=d/max(r,.02)*sin(x)*exp(-x*x*.10)*(1.-a)*(1.-smoothstep(.22,.32,r));
   }
  }
  return s*smoothstep(0.,.12,rain);}`:''}
`
// Runs once colour, roughness and normal are known and before the light is worked out.
function surface(k:Row,source:string,ground:boolean,kind:Kind,low:boolean,rooms:boolean){
 const n=(v:number)=>v.toFixed(3),standard=source.includes('roughnessFactor'),flat=source.includes('nonPerturbedNormal')||source.includes('#include <normal_fragment_begin>')
 // What moves must carry its pattern along. The horse and the rider know where
 // each point lies on the standing body, tack knows its place on the pattern.
 const rest=/varying vec3 restAt/.test(source)?'restAt':/varying vec3 body[,;]/.test(source)?'body':/varying vec2 at;/.test(source)?'vec3(at,0.)':'soakAt'
 const hair=kind==='coat'&&rest==='restAt',relief=/\bgroundCavity\b/.test(source)?'groundCavity':'.75'
 // Grass stands up through its puddles, sand only frays their edge.
 const fray=kind==='turf'?.42:.32
 return `
 if(soakNow.x>0.){
  vec3 soakAt=cameraPosition-vViewPosition*mat3(viewMatrix),soakUp=inverseTransformDirection(${flat?'nonPerturbedNormal':'normal'},viewMatrix);
  float level=soakNow.x${rooms?'*soakOpen(soakAt)':''},px=length(fwidth(soakAt.xz));
  ${ground?`
  vec2 p=soakAt.xz;
  float broad=${low?'soakNoise(p*.36+3.)*.74+soakNoise(p*1.7+11.)*.26':'soakNoise(p*.27+3.)*.62+soakNoise(p*1.1+11.)*.38'},hollow=mix(clamp(1.35-${relief}*1.1,0.,1.),.45,smoothstep(.003,.02,px));
  // The first rain falls in spots and the low places fill first.
  float full=clamp(level/${n(k.fill)},0.,1.);
  soakDamp=clamp(full+(broad*.9+hollow*.5-.62)*full*(1.-full)*3.2,0.,1.);
  // Puddles rise out of the low places of the ground. Its grain only frays their edge.
  float lie=broad*${n(low?1-fray:.80-fray)}${low?'':'+soakNoise(p*2.9+23.)*.20'}+(1.-hollow)*${n(fray)},rise=level>.42?smoothstep(.42,1.,level)*${n(low?k.hold-.13:k.hold)}-lie+.02-(1.-soakUp.y)*6.:-1.;
  soakPool=smoothstep(0.,.022+px*.4,rise);
  soakDamp=max(soakDamp,smoothstep(-.12,0.,rise));
  ${kind==='turf'?`// Grass stands through its puddles: between the blades there is only half a mirror.
  soakPool*=mix(smoothstep(.30,.62,soakNoise(p*vec2(41.,33.))),.52,smoothstep(.006,.03,px));`:''}
  soakFilm=${n(k.film)}*smoothstep(.30,.95,level)*mix(.30,1.,max(hollow*hollow,smoothstep(-.20,-.01,rise)))*soakDamp;
  `:`
  vec3 r=${rest};float late=${n(k.under)}*(1.-smoothstep(-.75,.30,soakUp.y));
  ${hair?`// From the topline down, with a ragged edge where the water has got to. What
  // looks down comes later, the inside of the legs last.
  float ragged=soakNoise(vec2(r.x*17.+3.*r.z,r.y*2.6))*.6+soakNoise(vec2(r.x*41.-5.*r.z,r.y*5.))*.4;
  float limb=smoothstep(1.0,.84,r.y),order=.70*clamp((1.60-r.y)/.62,0.,1.)-.22*max(0.,soakUp.y)+.45*late*(1.-limb)+.20*limb*smoothstep(.185,.10,abs(r.z));
  float here=smoothstep(-.14,.22,level*1.14-order-.34*(ragged-.5))*smoothstep(0.,.30,level);`:`
  float here=clamp((level-late*.8)/max(.08,1.-late),0.,1.);`}
  soakDamp=smoothstep(0.,${n(k.fill)},here);soakFilm=${n(k.film)}*smoothstep(.25,.85,here)${hair?'*mix(1.-.62*smoothstep(.10,.85,soakUp.y),1.15,soakSun*.9)':''};
  ${k.run&&rest==='soakAt'?`// Water gathers on an upright surface and runs down in streaks.
  float steep=1.-smoothstep(.35,.75,abs(soakUp.y));
  if(steep>0.){vec2 along=vec2(-soakUp.z,soakUp.x)/max(length(soakUp.xz),.01);float across_=dot(soakAt.xz,along);
   float thread=soakNoise(vec2(across_*34.,soakAt.y*1.3+soakNow.z*.35*step(.01,soakNow.y)))*.65${low?'+.17':'+soakNoise(vec2(across_*83.,soakAt.y*2.9+soakNow.z*.6*step(.01,soakNow.y)))*.35'};
   thread=smoothstep(.42,.70,thread);soakFilm*=mix(1.,.45+.75*thread,steep*${n(k.run)});soakDamp*=mix(1.,.62+.38*thread,steep*${n(k.run)}*(1.-soakDamp*soakDamp));}`:''}
  `}
  diffuseColor.rgb=mix(diffuseColor.rgb,soakDark(diffuseColor.rgb,${n(k.back)}),soakDamp);
  ${kind==='foliage'?`// Water stands on leaves in beads. From afar they are an even seventh of the leaf.
  {vec3 cell=floor(soakAt*vec3(110.,60.,110.));float close=1.-smoothstep(.004,.016,length(fwidth(soakAt)));
   soakBead=mix(.14,2.3*smoothstep(.88,.97,soakHash(cell.xz+cell.y*17.3)),close);}`:''}
  ${hair?`// Between wet hairs the dark skin shows. On a pale horse it is what one sees first.
  {float pale=dot(diffuseColor.rgb,vec3(.3,.6,.1));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.62,.60,.61)+vec3(.004),soakDamp*smoothstep(.05,.30,pale)*(.55+.45*ragged));}
  // Hair clumps into locks that point down and lies flat between them.
  {float far=smoothstep(.003,.012,px),lock=mix(soakNoise(vec2(r.x*130.+40.*r.z,r.y*34.))*.6+soakNoise(vec2(r.x*52.-17.*r.z,r.y*11.))*.4,soakNoise(vec2(r.x*23.+9.*r.z,r.y*8.)),far*.7)-.5;
   normal=normalize(normal+lock*.26*soakFilm*(1.-.5*far)*normalize(cross(normal,mat3(viewMatrix)[1].xyz)+1e-5));
   diffuseColor.rgb*=1.+.34*lock*soakDamp;soakFilm*=clamp(.10+.85*ragged+1.1*lock,.04,1.);
   // Here and there water stands on the hair, and only there it shines hard.
   float stood=smoothstep(.66,.80,soakNoise(vec2(r.x*47.+21.*r.z,r.y*15.)))*smoothstep(-.02,.22,lock)*soakDamp*(1.-.7*far);soakFilm=max(soakFilm,.95*stood);soakGlint=stood;}hideDye=diffuseColor.rgb;`:''}
  ${ground?`
  // Standing water: level, clear at the edge and clouded by what it lies on.
  if(soakPool>0.){
   vec3 top=normalize(mat3(viewMatrix)[1]);vec2 wave=vec2(soakNoise(p*9.+soakNow.z*.9),soakNoise(p*9.+40.-soakNow.z*.8))-.5;
   wave*=.004+.0022*min(soakNow.w,9.);
   ${low?'':'if(soakNow.y>0.&&px<.09)wave+=soakRings(p,soakNow.z,soakNow.y)*.13*(1.-smoothstep(.02,.09,px));'}
   vec3 water=normalize(top+mat3(viewMatrix)*vec3(wave.x,0.,wave.y));
   normal=normalize(mix(normal,water,soakPool));
   diffuseColor.rgb*=1.-soakPool*${low?'.30':'(.30+.36*soakSeen)'}*smoothstep(0.,.10,rise);
  }
  soakFilm=max(soakFilm,soakPool);
  ${relief==='groundCavity'?'// The shade in the hollows gives way to what the water shows.\n  groundCavity=mix(groundCavity,1.,soakFilm*.6+soakPool*.4);':''}
  // Water fills the grain and lies smoother than what it covers.
  normal=normalize(mix(normal,${flat?'nonPerturbedNormal':'normal'},soakFilm*${kind==='turf'?'.15':'.50'}*(1.-soakPool)));
  float gloss=mix(${n(k.gloss)}+.16*smoothstep(.004,.05,px)*(1.-soakPool),.05+.10*soakNow.y*smoothstep(.01,.06,px),soakPool);
  `:`float gloss=mix(${n(k.gloss)},.13,soakGlint);`}
  ${standard?`#ifndef USE_CLEARCOAT
   roughnessFactor=mix(roughnessFactor,min(roughnessFactor,gloss),soakFilm);
  #endif`:'soakGloss=gloss;'}
 }`
}
// The film itself, once the reflectance of what lies under it is known.
const film=(k:Row,hair:boolean)=>`
 if(soakFilm>0.){
  float grazing=1.-saturate(dot(normal,normalize(vViewPosition))),passed=1.-soakFilm*(.02+.98*grazing*grazing*grazing*grazing*grazing);
  material.specularColor=mix(material.specularColor,vec3(${hair?'.0204':'mix(.0204,.05,soakPool)'}),soakFilm*${k.water.toFixed(3)}*(1.-metalnessFactor));
  material.specularF90=mix(material.specularF90,${hair?'mix(.38,.85,soakSun)':'1.'},soakFilm);
  material.diffuseColor*=passed;
  #ifdef USE_CLEARCOAT
   material.clearcoat=max(material.clearcoat,soakFilm);material.clearcoatRoughness=mix(material.clearcoatRoughness,${Math.max(.0525,k.gloss*.7).toFixed(3)},soakFilm);
  #endif
  #ifdef USE_SHEEN
   material.sheenColor*=1.-.85*soakDamp;
  #endif
  ${hair?'material.specularColor*=1.+1.1*soakFilm+3.*soakGlint;returnWeight*=1.-.62*soakFilm;':''}
 }`
// Level ground shows what stands on it. Water that ripples pushes the picture
// aside, and wet grains spread it: a rail in soaked sand is a long pale smear.
const shown=`
 if(soakSeen>0.&&soakFilm>.01){
  vec3 here=cameraPosition-vViewPosition*mat3(viewMatrix);vec4 q=soakAcross*vec4(here.x,0.,here.z,1.);
  vec2 slip=(normal-normalize(mat3(viewMatrix)[1])).xy*mix(.05,.9,soakPool),on=q.xy/q.w*.5+.5+slip,rim=smoothstep(vec2(0.),vec2(.02),on)*smoothstep(vec2(1.),vec2(.98),on);
  radiance=mix(radiance,textureLod(soakGlass,on,mix(4.2,.2+1.6*soakNow.y,soakPool)).rgb*(1.+.5*soakPool),rim.x*rim.y*smoothstep(.05,.5,soakFilm));
 }`
// Lambert materials have no reflection of their own. The sky comes from the light
// probe, the sun from the light that already reached the surface, shadow included.
// A light picture has no mirror of the place. The picture of the sky stood in wet ground right up to the fence, and half of a ring was
// one pale sheet of milk. What is seen flat over the ground shows stands and trees, and those are dark: a quarter of the sky is left.
const lambert=(leaf:boolean,ground=false)=>`
 if(soakFilm>0.){
  vec3 view=normalize(vViewPosition);float facing=saturate(dot(normal,view)),fresnel=(.02+${leaf?'.50':'.98'}*pow(1.-facing,5.))*soakFilm${leaf?'*soakBead':''};
  reflectedLight.directDiffuse*=1.-fresnel;reflectedLight.indirectDiffuse*=1.-fresnel;
  #if defined(USE_LIGHT_PROBES)
   totalEmissiveRadiance+=getLightProbeIrradiance(lightProbe,reflect(-view,normal))*RECIPROCAL_PI*fresnel${ground?'*mix(.25,1.,smoothstep(.10,.55,inverseTransformDirection(reflect(-view,normal),viewMatrix).y))':''};
  #endif
  #if NUM_DIR_LIGHTS>0
  {vec3 L=directionalLights[0].direction,H=normalize(L+view);float toLight=saturate(dot(normal,L)),a=max(soakGloss,.10);a*=a;
   float reached=clamp(reflectedLight.directDiffuse.g/max(1e-4,diffuseColor.g*RECIPROCAL_PI*directionalLights[0].color.g*toLight),0.,1.);
   float nh=saturate(dot(normal,H)),d=nh*nh*(a*a-1.)+1.,f=.02+.98*pow(1.-saturate(dot(view,H)),5.);
   totalEmissiveRadiance+=directionalLights[0].color*soakFilm${leaf?'*(.12+2.*soakBead)':''}*reached*toLight*min(f*a*a/(d*d*12.566*max(.08,facing*toLight)),6.);}
  #endif
 }
`
const before=(source:string,anchors:string[],text:string)=>{for(const a of anchors){const i=source.indexOf(a);if(i>=0)return source.slice(0,i)+text+'\n'+source.slice(i)}}
// Goes after everything else that changes the shader. What is wrapped later still
// works, as long as it keeps the includes it finds.
export function soak<M extends T.Material>(m:M,kind:Kind):M{
 if(known.has(m)||!(m instanceof T.MeshStandardMaterial||m instanceof T.MeshLambertMaterial))return m
 known.add(m);alive.add(new WeakRef(m))
 const compile=m.onBeforeCompile,key=m.customProgramCacheKey,id=key.call(m),k=kinds[kind]
 m.customProgramCacheKey=()=>id+(wetting(m)?label(m)+'-'+kind:'')
 m.onBeforeCompile=(shader,r)=>{
  compile.call(m,shader,r)
  // A copy of a wet material that calls the first one's shader is wet already.
  if(!wetting(m)||shader.fragmentShader.includes('soakNow'))return
  const standard=m instanceof T.MeshStandardMaterial,source=shader.fragmentShader,ground=k.hold>0,hair=kind==='coat'&&source.includes('returnWeight')
  let text=before(source,['void main()'],pars(light,ground,covered)+' float soakBead=1.'+(standard?';\n':',soakGloss=.5;\n'))
  text=text&&before(text,standard?['#include <lights_physical_fragment>']:['#include <lights_lambert_fragment>'],surface(k,source+(standard?'roughnessFactor':''),ground,kind,light,covered))
  text=text&&(standard?before(text,['#include <lights_fragment_begin>','vec3 geometryPosition = - vViewPosition;'],film(k,hair)):before(text,['vec3 outgoingLight ='],lambert(kind==='foliage',ground)))
  if(text&&standard&&ground&&!light)text=before(text,['#include <lights_fragment_end>'],shown)
  if(!text){console.warn('A material stays dry: '+(m.name||id));return}
  shader.uniforms.soakNow=now;shader.uniforms.soakSun=beam
  if(ground&&!light)Object.assign(shader.uniforms,{soakGlass:glass.map,soakAcross:glass.at,soakSeen:glass.seen})
  if(covered)Object.assign(shader.uniforms,{soakRoof:roof.map,soakArea:roof.area,soakTop:roof.top})
  shader.fragmentShader=text
 }
 if(wetting(m))m.needsUpdate=true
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
