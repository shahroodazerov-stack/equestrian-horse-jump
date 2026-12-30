// The air of a surveyed venue is true to scale: over the ring it hides nothing, and the space under the roof of a stand is as
// dark as it is. Behind the stands it begins to tell. What the air adds to a dark wood is blue before it is white: the park of
// Versailles, 650 metres from the ring on a summer morning, has 61, 81 and 105 where its leaves alone would have 30, 45 and 25. So
// each colour has its own thickness: a haze of .0004 is a clear day with thirty kilometres of sight, .0006 a
// hazy one, .0008 a summer afternoon by the sea with fifteen. It begins behind the near fences: at 150 metres a wood that kept its black
// between the crowns stood there like a cut-out in front of the sky. Two kilometres off the blue has had its fill and the rest catches up:
// the woods below the palace are 136, 154 and 171. Town, ground, marks and hills have distances of their own (estate.ts, land.ts); none of
// them is ever clearer than this, or the slope would stand before the trees that grow on it.
import * as T from 'three'
import {floorAt,sideOf} from '../../content/small'
import {onVenue} from '../venue/parts'
import {EQ_UBER_BLOCK_GLSL,syncUberUbo,uberGlobals} from '../view/shader-uber'

const share=10000,from=30
// A scene asks for it with a density below zero. The haze itself squares it, so
// the sign changes nothing else. Landscapes have mist of their own.
export const veiled=(haze:number,milky=false)=>-haze-(milky?evening:0)
// What the air has laid over something at `far` metres.
// The evening after a hot day is another matter: white air with the low sun in it, thin over the ring and thick behind it. A density of a
// tenth more than the haze says so. `milk` is what a metre of it takes, measured on a wooded hill at 800, 1500 and 4000 metres.
export const milk=8e-4,evening=.1
export const nearHaze=`vec3 airTaken_(float far,float haze){float milk_=step(.05,haze);haze-=milk_*${evening};vec3 h=max(0.,far-${from}.)*haze*${share}.*vec3(4.2,5.,6.8)*1e-5;vec3 a_=1.-exp(-h/(1.+2.4*h));return max(a_,milk_*(1.-exp(-max(0.,far-110.)*vec3(.94,1.,1.1)*${milk})));}`
const line='float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );',blend='gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );'
let hung=false
export function nearAir(){
 if(hung)return
 hung=true
 const chunk=T.ShaderChunk.fog_fragment
 if(!chunk.includes(line))throw Error('Unexpected fog shader')
 if(!chunk.includes(blend))throw Error('Unexpected fog shader')
 // The night (houseLights below) may have been hung first and sets fogFactor after this line, so the blend reads it and haze_ does not.
 T.ShaderChunk.fog_fragment=chunk.replace(line,`${line}
  vec3 haze_=fogDensity<0.?airTaken_(vFogDepth,-fogDensity):vec3(0.);`).replace(blend,'gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,fogDensity<0.?haze_:vec3(fogFactor));')
 T.ShaderChunk.fog_pars_fragment+=`\n#ifdef USE_FOG\n${nearHaze}\n#endif`
}
// The ring under lamps and what lies round it in the dark, for nightfall.ts. A
// density above one is the number of the place plus its haze.
let dark=false
// The numbers of the hall in Paris: Saturday evening, dusk behind the glass, and the
// prize-giving with the house lights down.
export const palaceHaze=4.0003,duskHaze=5.0003,spotHaze=6.0003
// The middle of its ring and how far the sand reaches from there, in metres for the shader.
const nave=(()=>{const e=sideOf(floorAt(5),1);return {stair:floorAt(5).north+7,z:-e.mid,x:e.d-1.5,l:e.half-1.5}})()
const final=(()=>{const e=sideOf(floorAt(8),1);return {z:-e.mid,x:e.d-1,l:e.half-1}})()

let lastAirDensity=NaN
// Populate EqUber's 6 air parameter vec4s (airA..airF) from fogDensity so every
// lit material evaluates one slim parameterized night curve instead of 9 venue branches.
//  airA: (boxCenterX, boxCenterZ, boxHalfX, boxHalfZ)
//  airB: (mode, p1, p2, p3)
//    mode 0: inactive / zero-safe no-op
//    mode 1: generic box / masts / Barcelona / real-stands (submode in airF.x: 0=masts, 1=Barcelona, 2=Gaussian ring+stands)
//    mode 2: Tokyo 3-stage falloff
//    mode 3: Geneva final (airF.w=0) or Doha blue hour (airF.w=1)
//    mode 4: Paris Grand Palais (airF.x=1 honour, 0 dusk/night)
//    mode 5: Monaco harbour dusk
export function setAirDensity(d:number){
 if(d===lastAirDensity)return
 lastAirDensity=d
 const {airA,airB,airC,airD,airE,airF}=uberGlobals
 if(!(d>0.5&&d<9.5)){
  airA.value.set(0,0,43.5,58.5);airB.value.set(0,0,1,1);airC.value.set(0,1,0,0);airD.value.set(1,0,1,1);airE.value.set(1,1,1,1);airF.value.set(0,0,0,0)
  return
 }
 if(d<1.5){
  // Geneva final.
  airA.value.set(0,final.z,final.x,final.l)
  airB.value.set(3,0,5,.9)
  airC.value.set(5,12,.08,.45)
  airD.value.set(.40,.14,.2856,.31416)
  airE.value.set(.120,.140,.195,4.4)
  airF.value.set(1.02,.86,.66,0)
 }else if(d>8.5){
  // Port Hercule (Monaco) at dusk.
  airA.value.set(2,22,24,41)
  airB.value.set(5,7,30,6.6)
  airC.value.set(9.2,-6,4,0)
  airD.value.set(.125,.14,.62,0)
  airE.value.set(.44,.40,.42,0)
  airF.value.set(.26,.40,.44,0)
 }else if(d>7.5){
  // Barcelona at nine in the evening.
  airA.value.set(0,0,43.5,58.5)
  airB.value.set(1,14,70,0)
  airC.value.set(13,24,.70,-6)
  airD.value.set(1,0,1,1)
  airE.value.set(.085,.150,.235,0)
  airF.value.set(1,0,0,0)
 }else if(d>7.2){
  // Tokyo Equestrian Park (Baji Koen).
  airA.value.set(0,8.9,41.5,51.1)
  airB.value.set(2,0,4,.52)
  airC.value.set(7,30,.44,64)
  airD.value.set(.06,8,18,.34)
  airE.value.set(.80,8,1,51.1)
  airF.value.set(8.9,0,0,0)
 }else if(d>6.95){
  // Known masts (floods.ts).
  airA.value.set(0,0,43.5,58.5)
  airB.value.set(1,10,44,.03)
  airC.value.set(13,24,.50,0)
  airD.value.set(1,0,1,1)
  airE.value.set(1,1,1,0)
  airF.value.set(0,0,0,0)
 }else if(d>6.5){
  // Real stands under masts (6.7 + haze).
  airA.value.set(0,0,43.5,58.5)
  airB.value.set(1,30,72,.045)
  airC.value.set(3,24,.38,7)
  airD.value.set(.74,.34,26,32)
  airE.value.set(.66,.67,.69,0)
  airF.value.set(2,21,30,0)
 }else if(d>5.5){
  // Paris prize-giving (honour).
  airA.value.set(0,0,43.5,58.5)
  airB.value.set(4,nave.stair,10,7.5)
  airC.value.set(9,17,.95,.30)
  airD.value.set(9,13,2.6,0)
  airE.value.set(5,12,0,0)
  airF.value.set(1,0,0,0)
 }else if(d>3.5){
  // Paris Grand Palais dusk (5) and night (4).
  const isDusk=d>4.5?1:0
  airA.value.set(0,nave.z,nave.x,nave.l)
  airB.value.set(4,isDusk?.35:1.25,isDusk,0)
  airC.value.set(12,20,1.05,.30)
  airD.value.set(.62,.36,.20,.56)
  airE.value.set(5,12,0,0)
  airF.value.set(0,0,0,0)
 }else if(d>2.5){
  // Generic night class (3 + haze).
  airA.value.set(0,0,43.5,58.5)
  airB.value.set(1,16,80,.045)
  airC.value.set(1,9.5,.88,7)
  airD.value.set(.60,.50,26,32)
  airE.value.set(.60,.61,.63,0)
  airF.value.set(2,21,30,0)
 }else{
  // Doha at the blue hour.
  airA.value.set(0,0,43.5,58.5)
  airB.value.set(3,30,.45,.55)
  airC.value.set(1.15,46,62,0)
  airD.value.set(.15,.19,.30,0)
  airE.value.set(1.34,1.27,1.14,0)
  airF.value.set(.62,.50,.40,1)
 }
}

onVenue('air',({scene})=>{
 const sync=(r:T.WebGLRenderer)=>{
  const f=scene.fog as T.FogExp2|null
  setAirDensity(f&&typeof f.density==='number'?f.density:0)
  syncUberUbo(r)
 }
 const before=scene.onBeforeRender
 scene.onBeforeRender=(...all)=>{before.apply(scene,all);sync(all[0])}
 return {dispose(){scene.onBeforeRender=before}}
})

// Compact parameterized night falloff helper shared by all lit materials.
const airNightPars=`
#if defined(USE_FOG)&&defined(FOG_EXP2)&&(defined(STANDARD)||defined(LAMBERT)||defined(PHONG))
${EQ_UBER_BLOCK_GLSL}
vec3 airNight_(vec3 at,vec3 rgb,vec3 em,vec3 nrm){
 float mode_=ubAirB_.x;
 if(mode_<.5)return rgb;
 float out_=length(max(abs(at.xz-ubAirA_.xy)-ubAirA_.zw,0.)),up=smoothstep(5.,12.,at.y);
 if(mode_<1.5){
  vec3 lit_=max(rgb-em,0.);
  if(ubAirF_.x>.5&&ubAirF_.x<1.5){
   float gone=max(smoothstep(ubAirB_.y,ubAirB_.z,out_),ubAirC_.z*smoothstep(ubAirC_.x,ubAirC_.y,at.y)*smoothstep(ubAirC_.w,ubAirC_.w+10.,out_));
   return em+lit_*mix(vec3(1.),ubAirE_.rgb,gone);
  }
  if(ubAirF_.x>1.5){
   vec2 q=(abs(at.xz)-ubAirF_.yz)/ubAirD_.zw;
   return em+lit_*mix(vec3(ubAirD_.x+ubAirD_.y*exp(-dot(q,q))),ubAirE_.rgb*(1.-ubAirC_.z*smoothstep(ubAirC_.x,ubAirC_.y,at.y))*mix(1.,ubAirB_.w,smoothstep(ubAirB_.y,ubAirB_.z,out_)),smoothstep(-.5,ubAirC_.w,out_));
  }
  return em+lit_*mix(1.,ubAirB_.w,smoothstep(ubAirB_.y,ubAirB_.z,out_))*(1.-ubAirC_.z*smoothstep(ubAirC_.x,ubAirC_.y,at.y));
 }
 if(mode_<2.5){
  return em+max(rgb-em,0.)*mix(1.,ubAirB_.w,smoothstep(ubAirB_.y,ubAirB_.z,out_))*mix(1.,ubAirC_.z,smoothstep(ubAirC_.x,ubAirC_.y,out_))*mix(1.,ubAirD_.x,smoothstep(ubAirC_.y,ubAirC_.w,out_))*mix(1.,mix(ubAirD_.w,ubAirE_.x,smoothstep(ubAirE_.y,ubAirE_.z,abs(at.z-ubAirF_.x)-ubAirE_.w)),smoothstep(ubAirD_.y,ubAirD_.z,at.y));
 }
 if(mode_<3.5){
  if(ubAirF_.w>.5){
   float c_=.5+.5*cos(3.14159*(at.x+at.z)/ubAirB_.y)*cos(3.14159*(at.x-at.z)/ubAirB_.y),pool=c_*sqrt(c_)*(1.-ubAirB_.z*smoothstep(ubAirB_.w,ubAirC_.x,length(at.xz/ubAirC_.yz)));
   vec3 ring=mix(ubAirD_.rgb,ubAirE_.rgb,pool);ring=mix(ring,.62+.40*ring,smoothstep(.10,.60,at.y));
   return rgb*mix(ring,ubAirF_.rgb,smoothstep(-2.,7.,out_-2.*(1.-up)));
  }
  vec2 q=at.xz-ubAirA_.xy;
  float pool=ubAirD_.x+ubAirD_.y*cos(ubAirD_.w*q.y)*cos(ubAirD_.z*q.x);
  pool=mix(pool,.86+.5*(pool-ubAirD_.x),smoothstep(ubAirC_.z,ubAirC_.w,at.y));
  vec3 house=mix(ubAirE_.rgb+ubAirF_.rgb*exp(-out_/ubAirE_.w),vec3(.085,.10,.14),up);
  return rgb*mix(vec3(pool),house,max(smoothstep(ubAirB_.y,ubAirB_.z,out_),up*ubAirB_.w));
 }
 if(mode_<4.5){
  if(ubAirF_.x>.5){
   vec2 k=vec2(at.x/ubAirB_.z,(at.z+ubAirB_.y)/ubAirB_.w);float carpet=exp(-dot(k,k));
   return rgb*(mix(1.,mix(ubAirC_.z,ubAirC_.w,smoothstep(ubAirC_.x,ubAirC_.y,at.y)),max(smoothstep(0.,5.,out_),up))+ubAirD_.z*carpet*(1.-smoothstep(ubAirD_.x,ubAirD_.y,at.y)));
  }
  vec2 p=abs(at.xz-ubAirA_.xy);
  vec2 q=vec2((p.x-11.)/8.,(mod(p.y-7.,14.)-7.)/6.),k=vec2(at.x/10.,(p.y-35.)/8.);
  float pool=ubAirD_.x+ubAirD_.y*exp(-dot(q,q))+ubAirD_.z*exp(-dot(k,k)),wall=smoothstep(25.,38.,max(p.x,p.y-28.))*smoothstep(9.,12.,at.y);
  pool*=1.-ubAirD_.w*smoothstep(-8.,1.,max(p.x-ubAirA_.z,p.y-ubAirA_.w));
  float high=mix(mix(.30,.17,smoothstep(3.,12.,at.y)),.46,smoothstep(15.,26.,at.y));
  if(ubAirB_.z>.5)high*=mix(ubAirC_.z,ubAirC_.w,smoothstep(ubAirC_.x,ubAirC_.y,at.y));
  return rgb*mix(vec3(pool),vec3(high)+vec3(1.10,.93,.70)*wall*ubAirB_.y*exp(-max(0.,at.y-11.)/8.),max(smoothstep(0.,5.,out_),up));
 }
 float gone=max(smoothstep(ubAirB_.y,ubAirB_.z,out_),smoothstep(ubAirB_.w,ubAirC_.x,at.y)*smoothstep(ubAirC_.y,ubAirC_.z,out_));
 float mast_=1.;if(at.y>2.&&at.y<12.6){vec2 r_=at.xz-vec2(21.1,-3.5),m0=abs(at.xz-vec2(1.4,61.6)),m1=abs(at.xz-vec2(30.4,58.2)),m2=abs(r_-vec2(3.6,10.2)*clamp(floor(dot(r_,vec2(.03077,.08718))+.5),0.,4.)),m3=abs(at.xz-vec2(-26.9,4.1)),m4=abs(at.xz-vec2(4.4,-25.2)),m5=at.xz-vec2(-13.33,27.74);
  m5=abs(vec2(dot(m5,vec2(-.4061,-.9138)),dot(m5,vec2(.9138,-.4061))));m5.x=at.y>9.3?m5.x-5.9:abs(m5.x-5.);
  float wide_=at.y>10.2?1.9:.66;mast_=smoothstep(wide_-.06,wide_+.09,min(min(max(m0.x,m0.y),max(m1.x,m1.y)),min(max(m2.x,m2.y),min(max(m3.x,m3.y),min(max(m4.x,m4.y),max(m5.x,m5.y))))));}
 vec3 rest_=mix(ubAirD_.rgb,ubAirE_.rgb*mix(1.,.45,smoothstep(16.,95.,out_)),smoothstep(-25.,-28.,at.x)*smoothstep(46.,24.,at.y));
 rest_=mix(rest_,vec3(.20,.17,.15),smoothstep(-.1,-.4,dot(nrm,viewMatrix[1].xyz)));
 vec3 col_=em+max(rgb-em,0.)*mix(vec3(2.4,2.45,2.5)*smoothstep(0.,8.,at.y)+.8,mix(vec3(1.),rest_,gone),mast_);
 #ifdef UMBRELLA
 col_*=mix(vec3(1.),ubAirF_.rgb,smoothstep(60.,150.,out_));
 #endif
 return col_;
}
#endif
`

export function houseLights(){
 if(dark)return
 dark=true
 // The sun has only just gone: the sky still lights the land, a third as much as the lamps light the ring. It stands
 // before the haze, because town, wood and fields have a haze of their own (estate.ts).
 T.ShaderChunk.tonemapping_fragment+=`
 #if defined(USE_FOG)&&defined(FOG_EXP2)&&(defined(STANDARD)||defined(LAMBERT)||defined(PHONG))
  if(fogDensity>9.5){
   vec3 at=cameraPosition-vViewPosition*mat3(viewMatrix);float out_=length(max(abs(at.xz)-vec2(43.5,58.5),0.));
   gl_FragColor.rgb=totalEmissiveRadiance+max(gl_FragColor.rgb-totalEmissiveRadiance,0.)*mix(1.,.82,smoothstep(6.,24.,at.y)*smoothstep(0.,7.,out_))*mix(1.,.20,smoothstep(-3.,30.,out_));
  }
 #endif`
 const chunk=T.ShaderChunk.fog_fragment,start='#ifdef USE_FOG'
 if(!chunk.includes(start)||!chunk.includes(line))throw Error('Unexpected fog shader')
 T.ShaderChunk.fog_pars_fragment+='\n'+airNightPars+'\n'
 T.ShaderChunk.fog_fragment=chunk.replace(line,`${line}
  if(fogDensity>.5){float thin=fract(fogDensity);if(thin>.5)thin-=.7;else if(thin>.25)thin-=.3;thin*=vFogDepth;fogFactor=1.-exp(-thin*thin);
   // The haze of a harbour at dusk has the colour of its lamps, and none of them stands between the houses on the slope.
   if(fogDensity>8.5&&fogDensity<9.5)fogFactor*=mix(1.,.12,smoothstep(90.,200.,vFogDepth));}`).replace(start,`#ifdef USE_FOG
  #if defined(FOG_EXP2)&&(defined(STANDARD)||defined(LAMBERT)||defined(PHONG))
  if(fogDensity>.5&&fogDensity<9.5){
   gl_FragColor.rgb=airNight_(cameraPosition-vViewPosition*mat3(viewMatrix),gl_FragColor.rgb,totalEmissiveRadiance,normal);
  }
  #endif`)
}
