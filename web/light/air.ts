// The air of a surveyed venue is true to scale: over 90 metres of ring it hides
// nothing. But dust, pollen and warm turf hang low over a show ground, and a
// long lens looks through all of it. This adds a thin veil that is there after
// a hundred metres and then grows no more, so the hills behind keep their own
// haze. It lifts the dark stands behind a dark horse.
import * as T from 'three'
import {floorAt,sideOf} from '../../content/small'

const veil={share:215,most:.022,reach:75}
// A scene asks for it with a density below zero. The haze itself squares it, so
// the sign changes nothing else. Landscapes have mist of their own.
export const veiled=(haze:number)=>-haze
const line='float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );'
let hung=false
export function nearAir(){
 if(hung)return
 hung=true
 const chunk=T.ShaderChunk.fog_fragment
 if(!chunk.includes(line))throw Error('Unexpected fog shader')
 T.ShaderChunk.fog_fragment=chunk.replace(line,`${line}
  if(fogDensity<0.)fogFactor=1.-(1.-fogFactor)*(1.-min(-fogDensity*${veil.share}.,${veil.most.toFixed(2)})*(1.-exp(-vFogDepth*${(1/veil.reach).toFixed(5)})));`)
}
// The ring under lamps and what lies round it in the dark, for nightfall.ts. A
// density above one is the number of the place plus its haze.
let dark=false
// The numbers of the hall in Paris: Saturday evening, dusk behind the glass, and the
// prize-giving with the house lights down.
export const palaceHaze=4.0003,duskHaze=5.0003,spotHaze=6.0003
// The middle of its ring and how far the sand reaches from there, in metres for the shader.
const nave=(()=>{const e=sideOf(floorAt(5),1);return {stair:(floorAt(5).north+7).toFixed(1),z:(-e.mid).toFixed(2),x:(e.d-1.5).toFixed(2),l:(e.half-1.5).toFixed(2)}})()
const final=(()=>{const e=sideOf(floorAt(8),1);return {z:(-e.mid).toFixed(2),x:(e.d-1).toFixed(2),l:(e.half-1).toFixed(2)}})()
export function houseLights(){
 if(dark)return
 dark=true
 const chunk=T.ShaderChunk.fog_fragment,start='#ifdef USE_FOG'
 if(!chunk.includes(start)||!chunk.includes(line))throw Error('Unexpected fog shader')
 T.ShaderChunk.fog_fragment=chunk.replace(line,`${line}
  if(fogDensity>.5){float thin=fract(fogDensity)*vFogDepth;fogFactor=1.-exp(-thin*thin);}`).replace(start,`#ifdef USE_FOG
  #if defined(FOG_EXP2)&&(defined(STANDARD)||defined(LAMBERT)||defined(PHONG))
  if(fogDensity>.5){
   vec3 at=cameraPosition-vViewPosition*mat3(viewMatrix);
   float out_=length(max(abs(at.xz)-vec2(43.5,58.5),0.)),up=smoothstep(5.,12.,at.y);
   // Geneva: the lamps end at the rail. The first rows have what the sand gives back, the
   // steep ones above them little and the roof nothing. Doha: a warm edge from the shells.
   if(fogDensity<1.5){vec2 q=vec2(at.x/${final.x},(at.z-${final.z})/${final.l});out_=length(max(abs(vec2(at.x,at.z-${final.z}))-vec2(${final.x},${final.l}),0.));float mid_=exp(-1.1*dot(q,q)*dot(q,q)),off_=smoothstep(.5,9.,out_);
    // Every second lamp is drawn in to a spot: a rider comes out of one, is darker for a stride and rides into the next.
    vec2 c_=vec2(at.x+(mod(floor((at.z+60.)/13.),2.)<.5?0.:6.5),at.z+60.),n_=vec2(floor(c_.x/13.+.5),floor(c_.y/13.)),e_=(vec2(c_.x-13.*n_.x,c_.y-13.*n_.y-6.5)-1.5*vec2(sin(n_.x*5.1+n_.y*2.3),cos(n_.x*3.7+n_.y*4.9)))/(4.5+.7*sin(n_.x*2.9+n_.y*7.));
    float spot_=smoothstep(1.24,.52,length(e_))*(1.-smoothstep(5.,9.,at.y));vec3 tint_=mix(vec3(1.05,.99,.90),vec3(.94,1.,1.08),step(0.,sin(n_.x*8.+n_.y*3.)));
    gl_FragColor.rgb*=mix(vec3(.40+.17*mid_)+.86*spot_*tint_,mix(vec3(.50,.52,.56),vec3(.20,.22,.27),smoothstep(3.,12.,at.y)),off_)*mix(1.,.40,smoothstep(12.,23.,at.y));}
   // Paris, the prize-giving. The beams are in web/sun-shadow.ts and stay as they are. What
   // is left of the house light lies on the seats, and one wide soft lamp on the stairs.
   else if(fogDensity>5.5){
    vec2 k=vec2(at.x/10.,(at.z+${nave.stair})/7.5);float carpet=exp(-dot(k,k));
    gl_FragColor.rgb*=mix(1.,mix(.95,.30,smoothstep(9.,17.,at.y)),max(smoothstep(0.,5.,out_),up))+2.6*carpet*(1.-smoothstep(9.,13.,at.y));
   }
   // Paris: a pool under every group of lamps on the long trusses and on the two short
   // ones, less between them and at the rail. Lamps at the foot of the ribs shine up
   // the iron, and the light is gone before it reaches the crown.
   else if(fogDensity>3.5){
    vec2 p=abs(vec2(at.x,at.z-${nave.z}));out_=length(max(p-vec2(${nave.x},${nave.l}),0.));
    vec2 q=vec2((p.x-11.)/8.,(mod(p.y-7.,14.)-7.)/6.),k=vec2(at.x/10.,(p.y-35.)/8.);
    // A ring is lit for the cameras: between two pools there is two thirds of the light, and
    // it falls off over the last metres to the rail. A rider's face must not go out on the way.
    float pool=.62+.36*exp(-dot(q,q))+.20*exp(-dot(k,k)),wall=smoothstep(25.,38.,max(p.x,p.y-28.))*smoothstep(9.,12.,at.y);
    pool*=1.-.56*smoothstep(-8.,1.,max(p.x-${nave.x},p.y-${nave.l}));
    // The sand lights the vault from below.
    float high=mix(mix(.30,.17,smoothstep(3.,12.,at.y)),.46,smoothstep(15.,26.,at.y));
    // At dusk nobody has lit the ribs yet, and the iron is black against the sky.
    // The people under the gallery have the light that comes off the sand and through the panes.
    // They sit in less than half of the light of the ring, or the wall behind a rider is brighter than his face.
    float foot=fogDensity>4.5?.35:1.25;if(fogDensity>4.5)high*=mix(1.05,.30,smoothstep(12.,20.,at.y));
    gl_FragColor.rgb*=mix(vec3(pool),vec3(high)+vec3(1.10,.93,.70)*wall*foot*exp(-max(0.,at.y-11.)/8.),max(smoothstep(0.,5.,out_),up));
   }
   // Four banks aimed at a quarter of the ring each: brightest there, a little less in
   // the middle and at the rail. The faces of the first rows are lit, the tenth row and the roof hardly, and what stands a
   // hundred metres off has only the light of its own windows.
   else if(fogDensity>2.5){vec2 q=(abs(at.xz)-vec2(21.,30.))/vec2(26.,32.);gl_FragColor.rgb=totalEmissiveRadiance+max(gl_FragColor.rgb-totalEmissiveRadiance,0.)*mix(vec3(.60+.50*exp(-dot(q,q))),vec3(.60,.61,.63)*(1.-.88*smoothstep(1.,9.5,at.y))*mix(1.,.045,smoothstep(16.,80.,out_)),smoothstep(-.5,7.,out_));}
   // The masts reach the middle best, and the last metres of sand are left to the shells.
   // Each lamp has its own spot on the sand, no two alike. Between them the floor falls to half, a rider only to four fifths.
   else{float pool_=smoothstep(.30,.86,.5+.5*sin(at.x*.40+1.3*sin(at.z*.17+.6))*cos(at.z*.35+1.2*sin(at.x*.15+2.))),low_=1.-smoothstep(.04,.55,at.y);
    gl_FragColor.rgb*=mix(vec3(1.-.42*smoothstep(.35,1.15,length(at.xz/vec2(46.,62.))))*mix(1.,mix(mix(.80,.46,low_),1.30,pool_),1.-smoothstep(4.,10.,at.y))*mix(vec3(.93,.98,1.10),vec3(1.05,1.,.92),pool_),vec3(.62,.50,.40),smoothstep(-2.,7.,out_-2.*(1.-up)));}
  }
  #endif`)
}
