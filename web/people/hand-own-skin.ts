// The skin of your own hands, by the same thinking as the skin of the faces
// (skin-shader.ts): two pigments over a tone, light that travels some way under the
// surface, a film of oil that is not everywhere the same. New here: nails, veins and
// tendons that stand out when the hand grips, folds that smooth out over a bent
// joint, and the shade inside a closed fist. Pictures by tools/assets/yard/hand-own.py.
//
// hand-own         red brown pigment, green blood, .5 is the tone itself; blue nail, above a half its white rim
// hand-own-relief  slope across and up, millimetre to millimetre
// hand-own-veins   the same for veins and tendons, blue where a vein shines through
// hand-own-shade   red open sky, green how thin the flesh is, blue oil
import * as T from 'three'
import {picture} from '../view/textures'
import {around,lamps} from './skin-shader'

type Maps=Record<'pigment'|'relief'|'veins'|'shade',T.Texture>
let maps:Maps|undefined
export async function loadOwnSkin(){
 if(maps)return
 const [pigment,relief,veins,shade]=await Promise.all(['','-relief','-veins','-shade'].map(k=>picture('stable/hand-own'+k,{near:true,anisotropy:8})));maps={pigment,relief,veins,shade}
}
// What shines on your own hands and sleeves and on nothing else: two lamps a long way off, `at` in the world and
// `lit` as bright as a lamp of the scene, and how the eye has got used to the colour of the light. They are nought and
// one unless a scene says otherwise, and that scene puts them back.
export const ownLight={at:{value:[new T.Vector3(0,1,0),new T.Vector3(0,1,0)]},lit:{value:[new T.Vector3(),new T.Vector3()]},eye:{value:new T.Vector3(1,1,1)}}
export const darkOwn=()=>{for(const l of ownLight.lit.value)l.set(0,0,0);ownLight.eye.value.set(1,1,1)}
export type Tone=readonly [number,number,number]
const usual:Tone=[.250,.128,.080]
export const flexed=15                                     // joints whose bend changes the shape of the flesh
const pars=`
 uniform sampler2D pigment,relief,veins,shade;uniform vec3 tone_;uniform float strain_,deep_,dust_;uniform vec4 wet_,over_[2];uniform vec4 away_;uniform vec3 beside_;uniform vec3 at_ho[2],lit_ho[2],eye_ho;
 varying vec2 at_;varying float shut_,taut_,palm_;varying vec3 body_;
 vec3 albedo_,Ng_,glint_;float open_,thin_,oil_,curve_,dull_,nail_,rim_,film_,under_;
 ${around}
 // What the hand lies on takes half the sky away and gives back a little of its own colour.
 float free_(vec3 d,float a,float b){return mix(1.,smoothstep(a,b,dot(inverseTransformDirection(d,viewMatrix),away_.xyz)),away_.w);}
 float hx_(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
 float vx_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hx_(i),hx_(i+vec2(1,0)),f.x),mix(hx_(i+vec2(0,1)),hx_(i+vec2(1,1)),f.x),f.y);}
 // Skin is a net of small fields with furrows between them. Slope of that net and how deep the furrow is, one field to a unit.
 vec2 hy_(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
 vec3 net_(vec2 p){vec2 i=floor(p),f=p-i,a=vec2(9.),b=a;float A=81.,B=81.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 o=vec2(x,y),d=o+hy_(i+o)*.86+.07-f;float q=dot(d,d);if(q<A){B=A;b=a;A=q;a=d;}else if(q<B){B=q;b=d;}}
  float m=sqrt(A),n=sqrt(B),k=1.-smoothstep(0.,.24,n-m);return vec3((a/max(m,1e-3)-b/max(n,1e-3))*k,k);}
 // The edge of the light is as wide as the light can travel under the surface, and red travels farthest.
 vec3 terminator(vec3 c,vec3 w){vec3 x=c/w;return c/(1.+exp(-1.6*x-.07*x*x*x))+w*.3989*exp(-.5*x*x);}
 float lobe(float a,float nh,float nv,float nl){float a2=a*a,d=nh*nh*(a2-1.)+1.;return .31831*a2/(d*d)*.5/max(mix(2.*nl*nv,nl+nv,a),1e-4);}
 void flesh(vec3 L,vec3 full,vec3 lit,vec3 V,vec3 N,float rough,inout ReflectedLight sum){
  float shadow=clamp(max(lit.r,max(lit.g,lit.b))/max(max(full.r,max(full.g,full.b)),1e-5),0.,1.);
  // Inside a closed fist no lamp arrives, though the shadow picture is too coarse to know it.
  float in_=mix(1.,smoothstep(.15,.75,open_),.85)*(1.-.9*shut_);shadow*=in_;lit*=in_;
  N=normalize(mix(Ng_,N,mix(.35,1.,smoothstep(.02,.45,dot(Ng_,L)))));
  vec3 soft=vec3(pow(shadow,.90),pow(shadow,.98),shadow);
  vec3 c=vec3(dot(normalize(mix(N,Ng_,.72)),L),dot(normalize(mix(N,Ng_,.38)),L),dot(normalize(mix(N,Ng_,.18)),L));
  vec3 w=clamp(vec3(1.9,.80,.48)*curve_,vec3(.045,.018,.010),vec3(.22,.12,.085))*(1.-.45*deep_)*(1.-.6*nail_);
  sum.directDiffuse+=full*soft*terminator(c,w)*albedo_*.31831;
  // Light that has crossed the rim of a finger or the skin between thumb and hand.
  float back=max(0.,-dot(Ng_,L));sum.directDiffuse+=full*thin_*thin_*(back*.8+.02)*(1.-shut_)*mix(.01,1.,shadow*shadow)*vec3(.030,.0068,.003)*(1.-.75*deep_);
  N=normalize(mix(Ng_,glint_,mix(.35,1.,smoothstep(.02,.45,dot(Ng_,L)))));float nl=max(dot(N,L),0.),nv=max(dot(N,V),1e-3);vec3 H=normalize(L+V);float nh=max(dot(N,H),0.),lh=max(dot(L,H),0.),f0=mix(.028,.040,nail_),f=f0+(1.-f0)*pow(1.-lh,5.),a=rough*rough;
  float s=mix(lobe(clamp(a*1.35,.05,1.),nh,nv,nl),lobe(clamp(a*.55,.018,1.),nh,nv,nl),.10+.20*oil_*(1.-.5*nail_));
  // A nail is a small mirror. The open door is wide, and a horse's head in front of it does not cover all of it.
  sum.directSpecular+=mix(lit,max(lit,full*.62*open_),nail_)*nl*f*s*dull_*(1.+.5*nail_);
  // Down catches light along the outline.
  sum.directDiffuse+=lit*pow(1.-nv,3.5)*(.35+.65*max(0.,dot(N,L)))*smoothstep(-.35,.35,dot(N,L))*vec3(.034,.029,.025)*(1.-nail_)*(1.-.7*deep_);
 }`
export function ownSkin(_side:-1|1,_glove?:string,tone:Tone=usual){
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.5,metalness:0}),deep=T.MathUtils.clamp((.53-tone[0])/.43,0,1)
 const flex={value:new Float32Array(flexed)},away={value:new T.Vector4(0,1,0,0)},beside={value:new T.Vector3(.37,.275,.215)},strain={value:.6},dust={value:0},closed={value:0},wet={value:new T.Vector4(.062,.002,.05,0)},over={value:[new T.Vector4(0,-9,0,.01),new T.Vector4(0,-9,0,.01)]}
 const {pigment,relief,veins,shade}=maps!
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{pigment:{value:pigment},relief:{value:relief},veins:{value:veins},shade:{value:shade},tone_:{value:new T.Vector3(...tone)},deep_:{value:deep},strain_:strain,away_:away,beside_:beside,dust_:dust,wet_:wet,over_:over,flex_:flex,closed_:closed,at_ho:ownLight.at,lit_ho:ownLight.lit,eye_ho:ownLight.eye})
  s.vertexShader=`#define FLEX ${flexed}
   #define BEND .008
   attribute vec4 _benda,_bendb;attribute vec3 _turna,_turnb;uniform float flex_[FLEX],closed_;varying vec2 at_;varying float shut_,taut_,palm_;varying vec3 body_;
   // The flesh round a bent joint: the bone pushes out on the back, the inside folds. Each corner knows the two joints that move it most.
   float give_(float k){float x=flex_[int(k+.5)];return sign(x)*pow(abs(x),1.35);}
  `+s.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
   float ga_=_benda.w<0.?0.:give_(_benda.w*127.),gb_=_bendb.w<0.?0.:give_(_bendb.w*127.);objectNormal=normalize(objectNormal+max(ga_,0.)*_turna*2.+max(gb_,0.)*_turnb*2.);`)
   .replace('#include <begin_vertex>',`#include <begin_vertex>
   at_=uv;body_=position;palm_=smoothstep(.15,-.45,normal.y);
   transformed+=(max(ga_,0.)*_benda.xyz+max(gb_,0.)*_bendb.xyz)*BEND;
   taut_=clamp(max(ga_,0.)*length(_benda.xyz)+max(gb_,0.)*length(_bendb.xyz),0.,1.)*1.6*smoothstep(-.2,.35,normal.y);taut_=min(taut_,1.);
   // The palm and the inside of the fingers lie in the dark when the hand closes.
   {float inner_=smoothstep(.15,-.55,normal.y)*smoothstep(.035,.075,position.x);shut_=inner_*closed_;}`)
  s.fragmentShader=s.fragmentShader
   .replace('#include <lights_physical_pars_fragment>','#include <lights_physical_pars_fragment>\n'+pars)
   .replace('#include <map_fragment>',`
    vec3 p_=texture2D(pigment,at_).rgb,s_=texture2D(shade,at_).rgb,v_=texture2D(veins,at_).rgb;
    float brown=(p_.r-.50196)/.19,blood=(p_.g-.50196)/.17;nail_=smoothstep(.12,.42,p_.b);rim_=smoothstep(.62,.92,p_.b);
    open_=s_.r;thin_=s_.g;oil_=s_.b;
    vec3 brown_=vec3(.30,.56,.88)*(.62+.38*deep_),blood_=vec3(.055,.34,.27)*(1.-.45*deep_);
    // A joint that is bent hard squeezes the blood out of the skin over it.
    blood-=.55*max(taut_,0.);
    // The palm is mottled by itself, the back of the hand needs its reds stronger to be seen in a barn.
    albedo_=tone_*exp(-1.3*brown_*min(brown,2.)-mix(1.55,.72,palm_)*blood_*blood);
    // Nothing dark is laid down in a palm. It is paler and yellower than the back, and its lines are where the red is.
    albedo_*=mix(vec3(1.),vec3(1.18,1.34,1.30)*(1.+.28*deep_),palm_*(1.-nail_));
    // A vein lies deep: red light comes back from above it, so it looks blue green and a little darker.
    albedo_*=mix(vec3(1.),vec3(.70,.90,.965),v_.b*(.60+.35*strain_)*(1.-.5*deep_));
    albedo_=mix(albedo_,tone_*vec3(.98,.98,1.04)*exp(-blood_*blood*.95-vec3(.34,.60,.86)*max(brown+.60,0.)),nail_*.95);
    // The free end lets through what is under it: air is white, and the yard is not.
    albedo_=mix(albedo_,mix(tone_,vec3(.40,.34,.25),.55)*exp(-vec3(.95,1.15,1.38)*max(brown+.30,0.)),rim_*.92);
    // Dust out of a coat: greyer, and it stays where the skin is not smooth.
    {float d_=dust_*(.35+.65*vx_(at_*900.))*(.4+.6*vx_(at_*60.));albedo_=mix(albedo_,vec3(.30,.26,.21),clamp(d_,0.,.7)*(1.-.5*nail_));oil_*=1.-.8*dust_;
     // Earth stays longest where it is not washed out: under the rim of a nail, round its bed, and in the folds.
     float bed_=clamp(rim_*.85+nail_*(1.-nail_)*2.4,0.,1.),fold_h=smoothstep(.80,.42,open_)*(1.-nail_);albedo_=mix(albedo_,vec3(.060,.040,.027),clamp(dust_*(1.75*bed_+.75*fold_h),0.,.78));}
    // What his lips have left: a film with a ragged edge, thick in the hollow of the palm, that runs together into drops and lines.
    {vec2 w_=(body_.xz-wet_.xy)/wet_.z*vec2(.82,1.15);float r_=length(w_)+.55*(vx_(body_.xz*95.)-.5)+.30*(vx_(body_.xz*260.+9.)-.5);film_=wet_.w*smoothstep(.98,.72,r_+.6*(1.-wet_.w))*smoothstep(.2,.6,palm_)*mix(.72,1.,vx_(body_.xz*150.+3.));
     albedo_*=1.-vec3(.10,.16,.18)*film_;}
    // Something close over the palm keeps the sky from it.
    under_=1.;for(int k=0;k<2;k++){vec3 d_=over_[k].xyz-body_;float r_=over_[k].w;under_*=1.-.88*smoothstep(.1,.7,palm_)*clamp(r_*r_/max(dot(d_,d_),1e-6),0.,1.);}
    albedo_=clamp(albedo_,0.,.90);diffuseColor.rgb=albedo_;`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(.80,.42,oil_),mix(.68,.36,oil_),nail_);')
   .replace('#include <normal_fragment_maps>',`
    Ng_=normalize(vNormal)*(gl_FrontFacing?1.:-1.);
    {
     // Slopes are true slopes, millimetre to millimetre, along the sheet.
     vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 a0=dFdx(at_),a1=dFdy(at_);float det=a0.x*a1.y-a1.x*a0.y,s=det<0.?-1.:1.;
     vec3 t_=normalize((q0*a1.y-q1*a0.y)*s+1e-12),b_=normalize((q1*a0.x-q0*a1.x)*s+1e-12);
     vec2 r_=(texture2D(relief,at_).rg-.50196)*2.7*clamp(1.-.70*max(taut_,0.)+.5*max(-taut_,0.),.2,1.6)+(v_.rg-.50196)*1.35*strain_;
     float px=length(fwidth(at_))*2048.;
     // Finer than the picture can hold: the grain between the lines.
     vec2 g_=at_*vec2(9100.,9100.);float e_=(1.-smoothstep(.25,.9,px*.9))*(1.-.85*nail_);if(e_>0.)r_+=e_*.16*vec2(vx_(g_+.7)-vx_(g_-.7),vx_(g_+vec2(-.7,.7)+31.)-vx_(g_+vec2(.7,-.7)+31.));
     // From near one sees the small fields of the skin, from farther away only that it does not shine evenly.
     float f_=(1.-smoothstep(.45,1.6,px))*(1.-nail_);if(f_>0.){vec2 w_=at_*vec2(640.,640.);w_+=.35*vec2(vx_(w_*.4),vx_(w_*.4+7.));vec3 c_=net_(w_)*f_*mix(1.,.45,palm_);r_+=.13*c_.xy;albedo_*=1.-vec3(.10,.15,.17)*c_.z;diffuseColor.rgb=albedo_;}
     normal=normalize(Ng_-t_*r_.x-b_*r_.y);glint_=normalize(Ng_-(t_*r_.x+b_*r_.y)*mix(1.65,1.2,nail_));
     float steep_=dot(r_,r_);roughnessFactor+=.30*smoothstep(.02,.25,steep_)*(1.-nail_);dull_=1.-.6*smoothstep(.02,.22,steep_)*(1.-nail_);
     roughnessFactor=clamp(roughnessFactor+.05*smoothstep(1.,6.,px),.2,.9);
     // Under the film the furrows are filled, and it has slow waves and small drops of its own.
     if(film_>0.){vec2 f_=body_.xz*170.;float n_=vx_(f_);vec2 v_=vec2(vx_(f_+vec2(.6,0.))-n_,vx_(f_+vec2(0.,.6))-n_)*.16;
      glint_=normalize(mix(glint_,normalize(Ng_-t_*v_.x-b_*v_.y),.55*film_));roughnessFactor=mix(roughnessFactor,.36,film_);dull_=mix(dull_,1.45,film_);}
     // How tightly the flesh is rounded here, one over millimetres.
     curve_=clamp(length(fwidth(Ng_))/max(length(fwidth(vViewPosition)),1e-6)*.001,.012,.16);
    }`)
   // A lamp on a wall is a lamp as the sun is, and shines into the skin like it.
   .replace('#include <lights_fragment_begin>','#undef RE_Direct\n#define RE_Direct(L,P,N,V,C,M,R) flesh(L.direction,L.color,L.color,V,normal,M.roughness,R)\n'+lamps('flesh(directLight.direction,directionalLight.color.g<0.?vec3(0.):directionalLight.color,directLight.color,geometryViewDir,normal,material.roughness,reflectedLight);')
    .replace('irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );','{vec3 s_=vec3(soft_(normalize(mix(normal,Ng_,.7))).r,soft_(normalize(mix(normal,Ng_,.35))).g,soft_(normal).b);float f_=free_(normalize(mix(normal,Ng_,.6)),-1.15,.80);irradiance+=mix(dot(s_,vec3(.33))*beside_,s_,f_);}')+`
    for(int k=0;k<2;k++)if(lit_ho[k].g>0.)flesh(normalize((viewMatrix*vec4(at_ho[k],0.)).xyz),lit_ho[k],lit_ho[k],geometryViewDir,normal,material.roughness,reflectedLight);`)
   .replace('#include <aomap_fragment>',`
    // Light that is thrown about in a hollow of skin comes out redder.
    {float a=clamp(open_*(1.-.52*shut_)*under_,.06,1.);vec3 k=clamp(albedo_*.85,0.,1.),many=a/(1.-k*(1.-a)*.78);
     // What reaches a hand in the shade is the sky over the yard, and that is cooler than the sun: skin goes to rose and grey there, not to brick.
     reflectedLight.indirectDiffuse*=many*vec3(.96,1.045,1.10);
     // Fingers behind a strap or round a rope lie deep in the shade. There the eye sees brown and grey and no red.
     {float deepIn_=smoothstep(.75,.25,a);vec3 d_=reflectedLight.indirectDiffuse;float l_=dot(d_,vec3(.2126,.7152,.0722));reflectedLight.indirectDiffuse=mix(d_,l_*vec3(1.42,.93,.70),.70*deepIn_)*(1.+.22*deepIn_);reflectedLight.indirectSpecular*=mix(vec3(1.),vec3(.42,.36,.31),deepIn_);}
     float nv=clamp(dot(normal,geometryViewDir),0.,1.);reflectedLight.indirectSpecular*=mix(a*a,1.,.5*a)*1.35*dull_*(1.+1.1*nail_)*mix(.12,1.,free_(reflect(-geometryViewDir,normal),-.25,.55));
     reflectedLight.indirectDiffuse+=soft_(normal)*pow(1.-nv,3.5)*a*vec3(.026,.022,.019)*(1.-nail_)*(1.-.7*deep_);}
    reflectedLight.directDiffuse*=eye_ho;reflectedLight.indirectDiffuse*=eye_ho;reflectedLight.directSpecular*=eye_ho;reflectedLight.indirectSpecular*=eye_ho;`)
 }
 m.customProgramCacheKey=()=>'own-hand-16'
 // Hairs are finer than a point of the picture, so their width is told by how much they cover.
 const fluff=new T.MeshStandardMaterial({color:new T.Color(...tone).multiply(new T.Color(.90,.74,.54)),roughness:.55,transparent:true,depthWrite:false,side:T.DoubleSide})
 fluff.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 hair_;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhair_=uv;')
  s.fragmentShader='varying vec2 hair_;\n'+s.fragmentShader.replace('#include <map_fragment>','diffuseColor.a*=(.32+.36*fract(hair_.x*37.))*smoothstep(1.,.55,hair_.y);')
 }
 fluff.customProgramCacheKey=()=>'own-hair-2'
 return {material:m as T.Material,fluff:fluff as T.Material,
  // How far each joint is bent (0 to 1), how hard the hand grips and how far it is closed.
  // `out` looks away from what the hand lies on, `near` says how close that is.
  state(bends:ArrayLike<number>,grip:number,shut:number,out:T.Vector3,near:number){away.value.set(out.x,out.y,out.z,near);flex.value.set(bends);strain.value=.55+.75*grip;closed.value=shut},
  dust(x:number){dust.value=x},
  // How wet the palm is, and what is close over it: two balls in the frame of the hand, `w` is the radius.
  wet(x:number){wet.value.w=x},over:over.value,
  drop(){m.dispose();fluff.dispose()}}
}
