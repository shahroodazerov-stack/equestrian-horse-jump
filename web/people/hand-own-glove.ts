// A riding glove over your own hand. It is the skin of hand-own.glb pushed out by
// the thickness of the glove, on the same bones, so every shape of the hand is a
// shape of the glove. Seams, stitches, strap and hem come from a picture that
// tools/assets/yard/hand-own.py draws, grain and knit are reckoned here.
//
// hand-own-glove   slope across and up, blue: thread above a half, hollows below
import * as T from 'three'
import {picture} from '../view/textures'
import {flexed} from './hand-own-skin'

export type GloveKind='leather'|'winter'
type Kind={thick:number,cuff:number,colour:readonly [number,number,number],thread:readonly [number,number,number],rough:number}
// In metres. `cuff` is where the glove ends behind the wrist.
export const kinds:Record<GloveKind,Kind>={
 leather:{thick:.0011,cuff:.0405,colour:[.0105,.0082,.0068],thread:[.070,.060,.050],rough:.52},
 winter:{thick:.0023,cuff:.0405,colour:[.0125,.0155,.0245],thread:[.040,.046,.060],rough:.92}
}
let map:T.Texture|undefined,pending:Promise<void>|undefined
export const loadOwnGlove=()=>pending??=picture('stable/hand-own-glove',{near:true,anisotropy:8}).then(t=>{map=t})
export const gloveReady=()=>!!map

export function ownGlove(name:GloveKind,colour?:readonly [number,number,number]){
 const k=kinds[name],knit=name==='winter',m=new T.MeshStandardMaterial({color:0xffffff,roughness:k.rough,metalness:0,side:T.DoubleSide}),flex={value:new Float32Array(flexed)},dust={value:0},grip={value:0}
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{sewn:{value:map},flex_:flex,dust_:dust,grip_:grip,tint_:{value:new T.Vector3(...(colour??k.colour))},thread_:{value:new T.Vector3(...k.thread)}})
  s.vertexShader=`attribute vec4 _benda,_bendb;attribute vec3 _turna,_turnb;uniform float flex_[${flexed}];varying vec2 at_;varying vec3 body_;varying float taut_,fold_,palm_;
   float give_(float k){float x=flex_[int(k+.5)];return sign(x)*pow(abs(x),1.35);}
  `+s.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
   float ga_=_benda.w<0.?0.:give_(_benda.w*127.),gb_=_bendb.w<0.?0.:give_(_bendb.w*127.);objectNormal=normalize(objectNormal+max(ga_,0.)*_turna*1.6+max(gb_,0.)*_turnb*1.6);`)
   .replace('#include <begin_vertex>',`#include <begin_vertex>
   at_=uv;body_=position;palm_=smoothstep(.15,-.45,normal.y);
   float bent_=max(ga_,0.)*length(_benda.xyz)+max(gb_,0.)*length(_bendb.xyz);taut_=min(1.,bent_*1.6*smoothstep(-.2,.35,normal.y));fold_=min(1.,bent_*1.9*smoothstep(.25,-.3,normal.y));
   transformed+=(max(ga_,0.)*_benda.xyz+max(gb_,0.)*_bendb.xyz)*.0072;
   // The hem stands off the arm a little.
   transformed+=normal*(${k.thick.toFixed(5)}+.0016*smoothstep(-.022,-.039,position.x)${knit?'+.0008*smoothstep(-.030,-.039,position.x)':''});`)
  s.fragmentShader=`uniform sampler2D sewn;uniform float dust_,grip_;uniform vec3 tint_,thread_;varying vec2 at_;varying vec3 body_;varying float taut_,fold_,palm_;float sheen_,hollow_;
   vec2 hy_(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
   float vx_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hy_(i).x,hy_(i+vec2(1,0)).x,f.x),mix(hy_(i+vec2(0,1)).x,hy_(i+vec2(1,1)).x,f.x),f.y);}
   // Grain of leather: small pebbles with furrows between them. Slope and furrow.
   vec3 net_(vec2 p){vec2 i=floor(p),f=p-i,a=vec2(9.),b=a;float A=81.,B=81.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 o=vec2(x,y),d=o+hy_(i+o)*.86+.07-f;float q=dot(d,d);if(q<A){B=A;b=a;A=q;a=d;}else if(q<B){B=q;b=d;}}
    float m=sqrt(A),n=sqrt(B),k=1.-smoothstep(0.,.42,n-m);return vec3((a/max(m,1e-3)-b/max(n,1e-3))*k,k);}
  `+s.fragmentShader
   .replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>\n   if(body_.x<${(-k.cuff).toFixed(4)})discard;`)
   .replace('#include <map_fragment>',`
    vec3 s_=texture2D(sewn,at_).rgb;float sewn_=smoothstep(.50,.72,s_.b);hollow_=(1.-sewn_)*clamp(s_.b/.46,0.,1.);
    float wear_=vx_(at_*38.)*.6+vx_(at_*150.)*.4;
    // Leather that is worn is lighter where it rubs, over the joints and at the finger ends.
    vec3 c_=tint_*(.80+.45*wear_)*(1.+${knit?'.12':'.55'}*taut_)*(1.-.55*hollow_);
    c_=mix(c_,thread_*(.8+.4*vx_(at_*2400.)),sewn_*.85);
    {float d_=dust_*(.30+.7*wear_)*(.55+.8*hollow_);c_=mix(c_,vec3(.30,.26,.21),clamp(d_,0.,.6));}
    if(!gl_FrontFacing)c_*=.35;diffuseColor.rgb=c_;`)
   .replace('#include <roughnessmap_fragment>',`float roughnessFactor=mix(${k.rough.toFixed(2)}+${knit?'0.':'.22*(wear_-.5)'}-${knit?'0.':'.10*taut_'}+.16*hollow_,.85,sewn_);`)
   .replace('#include <normal_fragment_maps>',`
    {
     vec3 n_=normalize(vNormal)*(gl_FrontFacing?1.:-1.);
     vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 a0=dFdx(at_),a1=dFdy(at_);float det=a0.x*a1.y-a1.x*a0.y,s=det<0.?-1.:1.;
     vec3 t_=normalize((q0*a1.y-q1*a0.y)*s+1e-12),b_=normalize((q1*a0.x-q0*a1.x)*s+1e-12);
     vec2 r_=(s_.rg-.50196)*2.4*(1.+.9*fold_-.45*taut_);float px=length(fwidth(at_))*2048.;
     ${knit?`
     // Knit: columns of small loops, each a pair of leaning stitches.
     float f_=1.-smoothstep(.9,2.6,px);vec2 w_=at_*vec2(300.,235.);w_+=.10*vec2(vx_(w_*.31),vx_(w_*.31+9.));float c2_=fract(w_.x)-.5,lean_=fract(w_.y+abs(c2_)*.9);
     r_+=f_*.42*(1.-sewn_)*vec2(-sin(6.2832*c2_*2.)*.8,cos(6.2832*lean_));diffuseColor.rgb*=1.-f_*.42*(1.-sewn_)*max(1.-smoothstep(.0,.18,abs(c2_)),smoothstep(.36,.5,abs(c2_)));`:`
     float f_=1.-smoothstep(.55,1.9,px);vec2 w_=at_*470.;w_+=.35*vec2(vx_(w_*.4),vx_(w_*.4+7.));vec3 e_=net_(w_)*f_*(1.-sewn_)*(1.-.55*taut_);
     r_+=.20*e_.xy;roughnessFactor+=.10*e_.z;diffuseColor.rgb*=1.-.22*e_.z;`}
     // Where the hand is shut the inside of a joint lies in soft folds.
     r_+=fold_*.22*vec2(vx_(at_*330.)-.5,vx_(at_*330.+17.)-.5);
     normal=normalize(n_-t_*r_.x-b_*r_.y);roughnessFactor=clamp(roughnessFactor+.10*smoothstep(1.,5.,px),.2,1.);
    }`)
   .replace('#include <aomap_fragment>',`
    {float a_=1.-.55*hollow_;reflectedLight.indirectDiffuse*=a_;reflectedLight.indirectSpecular*=a_*a_*${knit?'.08':'.42'};reflectedLight.directSpecular*=${knit?'.12':'.85'};
     // ${knit?'Fluff':'The finish'} that catches light along the outline.
     float nv_=clamp(dot(normal,geometryViewDir),0.,1.);vec3 all_=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse;reflectedLight.indirectDiffuse+=all_*pow(1.-nv_,${knit?'2.6':'4.'})*${knit?'1.3':'.5'};}`)
 }
 m.customProgramCacheKey=()=>'own-glove-3-'+name
 return {material:m as T.Material,thick:k.thick,
  state(bends:ArrayLike<number>,strength:number){flex.value.set(bends);grip.value=strength},
  dust(x:number){dust.value=x},
  drop(){m.dispose()}}
}
