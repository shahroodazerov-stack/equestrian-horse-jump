// One person of the story as a mesh. The pose lies in the stage of the near figures, in
// a row of its own; colour, slope and gloss are pictures of 2048 made for this person;
// six weights move the face. One draw, and one more for the shadow. Skin, eyes, hair and wool
// each have a light of their own, after that of the riders (skin-shader.ts, eye-shader.ts).
import * as T from 'three'
import {crowdLight,crowdLit} from './crowd-light'
import {around,lamps} from './skin-shader'
import {faceUnit,starUnit,unpackCast,type Star as Packed} from './cast-pack'
import {elsewhere,type Star} from './cast'

type Ready={pack:Packed,colour:HTMLImageElement,slope:HTMLImageElement}
const ready=new Map<string,Ready>()
export const loadCast=()=>load('./crowd/cast.bin')
// People in a file of their own come in the same way (givers.ts).
export async function load(url:string){
 const file=await fetch(url);if(!file.ok)return
 const picture=async(b:Blob)=>{const i=new Image();i.src=URL.createObjectURL(b);await i.decode();URL.revokeObjectURL(i.src);return i}
 await Promise.all((await unpackCast(await file.arrayBuffer())).map(async pack=>{const [colour,slope]=await Promise.all([picture(pack.colour),picture(pack.slope)]);ready.set(pack.who,{pack,colour,slope})}))
}
// A check has numbers and no pictures.
export const known=(pack:Packed)=>{const none={width:4,height:4} as HTMLImageElement;ready.set(pack.who,{pack,colour:none,slope:none})}
// Somebody out of another file, with the pictures already open (cast-rail.ts).
export const enter=(pack:Packed,colour:HTMLImageElement,slope:HTMLImageElement)=>{ready.set(pack.who,{pack,colour,slope})}
export const packOf=(who:string)=>ready.get(who)?.pack
export const packs=()=>[...ready.values()].map(r=>r.pack)
// Beyond this many metres of a lens like the eye one does not see what the light level leaves out.
export const fine=12
// The light of the ring on people, from whoever was dressed last: the numbers of the crowd, which go on living.
export const lit:{live?:Record<string,T.IUniform>}={}
// How much brown the skin has, and the iris: its edge, its middle and how dark the ring is.
const looks:Record<string,{deep:number,rim:readonly [number,number,number],heart:readonly [number,number,number],ring:number}>={
 tomek:{deep:0,rim:[.046,.021,.008],heart:[.150,.070,.022],ring:.60},                       // light brown
 hanneke:{deep:0,rim:[.105,.125,.140],heart:[.240,.250,.235],ring:.72},                     // pale grey
 philippa:{deep:.78,rim:[.014,.0070,.0040],heart:[.042,.0190,.0080],ring:.45},              // dark brown
 madame:{deep:0,rim:[.050,.066,.040],heart:[.135,.120,.052],ring:.66},                      // green with some brown
 president:{deep:0,rim:[.070,.110,.165],heart:[.200,.245,.290],ring:.60},                   // blue, washed out
 steward:{deep:.30,rim:[.018,.0090,.0045],heart:[.060,.0270,.0100],ring:.50},               // dark brown
 groom:{deep:0,rim:[.034,.040,.022],heart:[.110,.088,.034],ring:.62}}                       // hazel
// Where the two balls lie in the resting head, and how large they are.
function eyesOf(pack:Packed){
 const at=[new T.Vector3(),new T.Vector3()],lo=[new T.Vector3(9,9,9),new T.Vector3(9,9,9)],hi=[new T.Vector3(-9,-9,-9),new T.Vector3(-9,-9,-9)],v=new T.Vector3();let top=-9
 const each=(f:(k:number)=>void)=>{for(let i=0;i<pack.points;i++)if(pack.skin[i*8+3]===4){v.set(pack.position[i*4],pack.position[i*4+1],pack.position[i*4+2]).divideScalar(starUnit);f(v.z>0?1:0)}}
 each(()=>{top=Math.max(top,v.y)});each(k=>{if(v.y>top-.034){lo[k].min(v);hi[k].max(v)}})
 // The front of a ball is there, the back may have been left out. Up and down it is whole.
 const r=(hi[0].y-lo[0].y+hi[1].y-lo[1].y)/4;for(const k of [0,1])at[k].set(hi[k].x-r*1.04,(lo[k].y+hi[k].y)/2,(lo[k].z+hi[k].z)/2)
 return {at,r}
}
const vertex=(stage:string,faces:boolean)=>`
 #define SLOT(i) texelFetch(${stage},ivec2(i,row_),0)
 uniform highp sampler2D stage;uniform int row_;uniform float face_[6];
 attribute vec4 limb,pull;attribute vec3 bend,face0,face1,face2,face3,face4,face5;
 varying vec3 at_,slant_;varying vec4 turn_;varying vec2 on_;varying vec4 around;flat varying float kind_;
 ${faces?'uniform vec3 eyes_[2];uniform float ball_;uniform vec4 watch_;varying vec3 rest_;flat varying vec3 look_,hole_;':''}
 vec3 posed(){
  on_=uv;kind_=limb.w;vec3 p=position/${starUnit}.${faces?`+(face0*face_[0]+face1*face_[1]+face2*face_[2]+face3*face_[3]+face4*face_[4]+face5*face_[5])/${faceUnit}.`:''};
  ivec3 b=ivec3(limb.xyz+.5)*2;
  vec4 q=SLOT(b.x)*pull.x+SLOT(b.y)*pull.y+SLOT(b.z)*pull.z,d=SLOT(b.x+1)*pull.x+SLOT(b.y+1)*pull.y+SLOT(b.z+1)*pull.z;float l=1./length(q);q*=l;d*=l;
  ${faces?'rest_=p;':''}
  p+=2.*cross(q.xyz,cross(q.xyz,p)+q.w*p);p+=2.*(q.w*d.xyz-d.w*q.xyz+cross(q.xyz,d.xyz));
  at_=p;turn_=q;slant_=bend+2.*cross(q.xyz,cross(q.xyz,bend)+q.w*bend);vec4 place=SLOT(52),set_=SLOT(54);float s=sin(place.w),c=cos(place.w),size=SLOT(53).w;
  around=vec4(set_.z,set_.w,p.y,distance(cameraPosition,place.xyz));
  ${faces?`// Each eye by itself turns to what is watched, as far as an eye can turn. The head has done its share.
  look_=vec3(1.,0.,0.);hole_=vec3(9.);
  if(kind_>3.5&&kind_<4.5&&rest_.y>eyes_[0].y-ball_*1.5){
   vec3 c0=eyes_[rest_.z>0.?1:0],e_=c0+2.*cross(q.xyz,cross(q.xyz,c0)+q.w*c0)+2.*(q.w*d.xyz-d.w*q.xyz+cross(q.xyz,d.xyz)),g_=(watch_.xyz-place.xyz)/size;
   g_=vec3(g_.x*s+g_.z*c,g_.y,-g_.x*c+g_.z*s)-e_;g_+=2.*cross(-q.xyz,cross(-q.xyz,g_)+q.w*g_);
   float az=clamp(atan(g_.z,g_.x),-.52,.52)*watch_.w,el=clamp(atan(g_.y,length(g_.xz)),-.42,.30)*watch_.w-.03;look_=vec3(cos(el)*cos(az),sin(el),cos(el)*sin(az));hole_=c0;
  }`:''}
  return place.xyz+size*(vec3(s,0.,c)*p.x+vec3(0.,p.y,0.)+vec3(-c,0.,s)*p.z);
 }`
const living=`
 vec3 edge_(vec3 c,vec3 w){vec3 x=c/w;return c/(1.+exp(-1.6*x-.07*x*x*x))+w*.3989*exp(-.5*x*x);}
 float lobe_(float a,float nh,float nv,float nl){float a2=a*a,d=nh*nh*(a2-1.)+1.;return .31831*a2/(d*d)*.5/max(mix(2.*nl*nv,nl+nv,a),1e-4);}
 void lamp_(vec3 L,vec3 full,vec3 lit,vec3 V,vec3 N,float rough,vec3 tone,inout ReflectedLight sum){
  vec3 H=normalize(L+V);float nl=max(dot(N,L),0.),nv=clamp(dot(N,V),1e-3,1.),nh=max(dot(N,H),0.),lh=clamp(dot(L,H),0.,1.),f=.028+.972*pow(1.-lh,5.);
  if(kind_>.5&&kind_<1.5){
   // What of a lamp a place on the face sees is a cone round its open side, as on the riders (skin-shader.ts).
   {float rim=sqrt(max(0.,1.-open_)),free=mix(.10,1.,smoothstep(rim-.42,rim+.36,dot(calm_,L)))*mix(.35,1.,smoothstep(.15,.62,open_));lit*=mix(mix(.45,1.,smoothstep(.15,.70,open_)),free,HALL_);}
   // The edge of the light is as wide as light travels under the skin, and red travels farthest.
   N=normalize(mix(calm_,N,mix(.35,1.,smoothstep(.05,.50,dot(calm_,L)))));nl=max(dot(N,L),0.);nh=max(dot(N,H),0.);
   vec3 c=vec3(dot(normalize(mix(N,calm_,.85)),L),dot(normalize(mix(N,calm_,.5)),L),dot(normalize(mix(N,calm_,.3)),L)),w=vec3(.19,.085,.055)*(1.-.5*deep);
   sum.directDiffuse+=lit*edge_(c,w*(1.-.5*HALL_))*tone*.31831*mix(vec3(1.),vec3(.77,.69,.64),HALL_);float a=rough*rough;      // so many lamps from all sides bleach a face
   sum.directSpecular+=lit*nl*f*mix(lobe_(clamp(a*1.4,.05,1.),nh,nv,nl),lobe_(clamp(a*.60,.02,1.),nh,nv,nl),.20)*(.90-.30*deep);
   float rim=pow(1.-nv,3.5)*(.35+.65*nl)*smoothstep(-.35,.35,dot(N,L));sum.directDiffuse+=lit*rim*vec3(.042,.035,.030);
  }else if(kind_>1.5&&kind_<2.5){
   // Strands: light wraps round them, comes through at the tips and draws a soft band.
   // A strand is a thin rod: it shines across its length. The first band is the lamp itself, the second has gone
   // through the hair and wears its colour. No two strands lie quite alike, so the bands break up.
   float w=dot(N,L)*.62+.38,thru=pow(max(0.,-dot(L,V)),4.),tl=dot(strand_,L),odd=(hh(vec3(floor(on_.x*1100.),7.,3.))-.5)*.07;
   vec3 t1=normalize(strand_+N*(.10+odd)),t2=normalize(strand_-N*(.14-odd));float s1=sqrt(max(0.,1.-pow(dot(t1,H),2.))),s2=sqrt(max(0.,1.-pow(dot(t2,H),2.))),on2_=smoothstep(-.1,.30,dot(N,L));
   sum.directDiffuse+=lit*tone*.31831*(max(0.,w)*mix(1.,sqrt(max(0.,1.-tl*tl)),.45)+.9*thru);sum.directSpecular+=lit*(.011*pow(s1,60.)*vec3(1.)+tone*.13*pow(s2,16.))*on2_*(1.-.5*HALL_);
  }else if(fuzz_>0.)sum.directDiffuse+=lit*(tone*.80+.035)*.31831*pow(1.-nv,2.4)*smoothstep(-.35,.45,dot(N,L))*fuzz_;
 }`
const dressed=(s:T.WebGLProgramParametersWithUniforms,uniforms:Record<string,T.IUniform>,faces:boolean)=>{
 Object.assign(s.uniforms,uniforms)
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+vertex('stage',faces)).replace('#include <begin_vertex>','vec3 transformed=posed();').replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);')
}
// Somebody who is drawn twice, at the gate and beside the horse (cast-lane.ts), has one set of pictures on the card.
const pictures=new Map<string,{t:T.Texture,of:number}>()
const gives=(t:T.Texture)=>{for(const [k,p] of pictures)if(p.t===t&&!--p.of){pictures.delete(k);t.dispose()}}
export function body(who:string,stage:T.IUniform<T.DataTexture>,live:Record<string,T.IUniform>,low:boolean,place:{x:number,y:number,z:number}){
 if(live.seatGlow&&live.ride)lit.live=live
 const {pack,colour,slope}=ready.get(who)!,g=new T.BufferGeometry()
 const s=new T.InterleavedBuffer(pack.skin,8),f=new T.InterleavedBuffer(pack.face,18)
 g.setAttribute('position',new T.BufferAttribute(pack.position,4));g.setAttribute('bend',new T.BufferAttribute(pack.normal,4,true));g.setAttribute('uv',new T.BufferAttribute(pack.uv,2,true))
 g.setAttribute('limb',new T.InterleavedBufferAttribute(s,4,0));g.setAttribute('pull',new T.InterleavedBufferAttribute(s,4,4,true))
 for(let i=0;i<6;i++)g.setAttribute('face'+i,new T.InterleavedBufferAttribute(f,3,i*3))
 const index=new Uint16Array(pack.full.length+pack.lite.length);index.set(pack.full);index.set(pack.lite,pack.full.length);g.setIndex(new T.BufferAttribute(index,1))
 const reach=new T.Sphere(new T.Vector3(place.x,place.y+.9,place.z),1.9);g.boundingSphere=new T.Sphere(new T.Vector3(),1e4);g.boundingBox=new T.Box3(new T.Vector3(-1e4,-1e4,-1e4),new T.Vector3(1e4,1e4,1e4))
 const texture=(i:HTMLImageElement,srgb:boolean)=>{
  const key=who+srgb+low,had=pictures.get(key);if(had){had.of++;return had.t}
  let from:TexImageSource=i;if(low){const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d')!;x.drawImage(i,0,0,1024,1024);from=c}
  const t=new T.Texture(from as HTMLImageElement);t.flipY=false;t.premultiplyAlpha=false;if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=low?2:8;t.needsUpdate=true;pictures.set(key,{t,of:1});return t}
 const eyes=eyesOf(pack),own=looks[who]??looks.steward
 const uniforms:Record<string,T.IUniform>={...live,stage,row_:{value:0},face_:{value:new Float32Array(6)},colour_:{value:texture(colour,true)},slope_:{value:texture(slope,false)},eyes_:{value:eyes.at},ball_:{value:eyes.r},watch_:{value:new T.Vector4(0,1.6,0,0)},deep:{value:own.deep},rim_:{value:new T.Vector3(...own.rim)},heart_:{value:new T.Vector3(...own.heart)},ring_:{value:own.ring},dyed_:{value:new T.Vector4(...(pack.dye??[0,0,0]),pack.dye?1:0)}}
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.9,side:T.DoubleSide})
 m.onBeforeCompile=q=>{
  dressed(q,uniforms,true)
  q.fragmentShader=`
 #define SLOT(i) texelFetch(stage,ivec2(i,row_),0)
 uniform highp sampler2D stage;uniform int row_;uniform sampler2D colour_,slope_;uniform vec4 dyed_;
 varying vec3 at_,slant_;varying vec4 turn_;varying vec2 on_;flat varying float kind_;vec3 lean_;float shut_,gloss_,free_,iris_,fuzz_,open_;vec3 calm_,strand_;
 uniform vec3 rim_,heart_,eyes_[2];uniform float deep,ring_,ball_;varying vec3 rest_;flat varying vec3 look_,hole_;
${crowdLight}
 float hh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
 float nn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
 // An eye: threads in the iris, a dark ring, a wet front that stands out over it.
 vec3 eyeball(vec3 seen_,out vec3 clear_){
  vec3 b=normalize(rest_-hole_),f=look_,u=normalize(vec3(0.,1.,0.)-f*f.y),r=cross(f,u);float c=dot(b,f),side=hole_.z>0.?1.:-1.;
  const float LIM=.455;float th=acos(clamp(c,-1.,1.));clear_=normalize(mix(b,normalize(b-f*.42),smoothstep(LIM+.07,LIM-.05,th)));
  // The iris lies two and a half millimetres behind the clear front: seen from the side it moves.
  vec3 q=b-seen_*.17*max(0.,(c-cos(LIM))/(1.-cos(LIM)))/max(.35,dot(seen_,f));vec2 i_=vec2(dot(q,r),dot(q,u))/sin(LIM);float rho=length(i_);vec2 d=i_/max(rho,1e-3);float px=length(fwidth(i_));
  float a=nn(vec3(d*11.,rho*1.3+side))*.55+nn(vec3(d*27.,rho*2.1))*.45,wavy=nn(vec3(d*5.,3.+side)),collar=.50+.08*(wavy-.5);a=mix(.5,a,exp(-px*5.));
  vec3 iris=mix(heart_,rim_,smoothstep(collar-.12,collar+.24,rho+.22*(a-.5)));iris*=.45+1.2*a*a+.38*exp(-pow((rho-collar)/.08,2.));iris*=1.-ring_*smoothstep(.70,1.,rho);
  iris=mix(vec3(.0022),iris,smoothstep(.345-px,.385+px,rho));iris_=smoothstep(1.06+px,.94-px,th/LIM);
  float out_=abs(b.z)*1.3,thin=exp(-pow((th-LIM-.03)/.11,2.));vec3 white=mix(vec3(.400,.350,.300),vec3(.29,.295,.300),.55*thin);white=mix(white,vec3(.42,.235,.190),.55*smoothstep(.45,1.,out_));
  float vein=smoothstep(.030,.0,abs(nn(b*vec3(9.,31.,13.)+2.5*nn(b*9.))-.5))*smoothstep(.55,1.,th)*exp(-length(fwidth(b))*24.);white=mix(white,vec3(.42,.09,.06),.5*vein)*mix(vec3(1.),vec3(.70,.60,.48),deep);
  return mix(white,iris,iris_);
 }
 #if NUM_DIR_LIGHTS>3
  #define HALL_ 1.
 #else
  #define HALL_ 0.
 #endif
 float hides(vec3 p,vec3 n,vec3 a,vec3 b,float r){vec3 k=b-a,d=a+k*clamp(dot(p-a,k)/max(1e-5,dot(k,k)),0.,1.)-p;float l=length(d);return max(0.,dot(n,d)/l)*min(1.,r/l)*smoothstep(r*1.02,r*1.45,l)*smoothstep(.42,.10,l);}
`+q.fragmentShader
   .replace('#include <map_fragment>',`
  vec4 c_=texture2D(colour_,on_);open_=kind_>.5&&kind_<1.5?clamp((c_.a-.6)/.4,0.,1.):1.;
  // Far away the ends of the hair would melt into the air before the rest does.
  vec2 du_=dFdx(on_)*2048.,dv_=dFdy(on_)*2048.;c_.a*=1.+.22*max(0.,.5*log2(max(dot(du_,du_),dot(dv_,dv_))));if(kind_<3.5&&clamp((c_.a-.5)/max(fwidth(c_.a),.08)+.5,0.,1.)<.5||kind_>4.5&&c_.a<.5)discard;
  // Skin is read a little finer than the lens asks for, as on the riders: its pores are what makes it skin.
  bool flesh_=kind_>.5&&kind_<1.5;vec4 s_=texture2D(slope_,on_,flesh_?-.7:0.),q_=normalize(turn_);if(flesh_)c_.rgb=texture2D(colour_,on_,-.6).rgb;gloss_=s_.a;
  // The figures of the public have their colour from outside and know nothing of gloss.
  if(dyed_.w>.5){c_.rgb*=mix(vec3(.88),dyed_.rgb,smoothstep(.62,.82,s_.a));gloss_=kind_<.5?.88:kind_<1.5?.56:kind_<2.5?.62:.50;}
  // Locks, lashes, the towel and other small things have no slope in the picture.
  vec3 n_=s_.xyz*2.-1.;if(dot(n_,n_)<.2)lean_=normalize(slant_);else{lean_=normalize(n_);lean_+=2.*cross(q_.xyz,cross(q_.xyz,lean_)+q_.w*lean_);}diffuseColor.rgb=c_.rgb;iris_=0.;fuzz_=kind_<.5?smoothstep(.93,.99,gloss_):0.;
  vec4 pl_=SLOT(52);float s0_=sin(pl_.w),c0_=cos(pl_.w);
  // The form without its pores, for light that goes under the skin.
  calm_=lean_;if(kind_>.5&&kind_<1.5){vec3 m_=texture2D(slope_,on_,3.2).xyz*2.-1.;calm_=normalize(m_);calm_+=2.*cross(q_.xyz,cross(q_.xyz,calm_)+q_.w*calm_);calm_=normalize(calm_);}
  bool eye_=hole_.x<8.;
  if(eye_){vec3 v_=(vec4(normalize(vViewPosition),0.)*viewMatrix).xyz;v_=vec3(v_.x*s0_+v_.z*c0_,v_.y,-v_.x*c0_+v_.z*s0_);v_+=2.*cross(-q_.xyz,cross(-q_.xyz,v_)+q_.w*v_);
   vec3 n1_;float shade_=clamp(s_.a*1.25,.10,1.);diffuseColor.rgb=eyeball(v_,n1_)*shade_*mix(1.,shade_,.4);lean_=n1_+2.*cross(q_.xyz,cross(q_.xyz,n1_)+q_.w*n1_);gloss_=.075+.25*(1.-shade_);}
  // The lower edge of a head of hair is no ledge.
  if(kind_>1.5&&kind_<2.5)lean_=normalize(vec3(lean_.x,max(lean_.y,-.12),lean_.z));
  vec4 e0=SLOT(58),w0=SLOT(59),e1=SLOT(60),w1=SLOT(61),h0=SLOT(62);
  shut_=(1.-.80*hides(at_,lean_,e0.xyz,w0.xyz,.046))*(1.-.80*hides(at_,lean_,e1.xyz,w1.xyz,.046))*(1.-.55*hides(at_,lean_,h0.xyz,h0.xyz+vec3(0.,.02,0.),.105)*step(at_.y,h0.y-.06));
  // Rain lies on hair and shoulders.
  float wet_=SLOT(56).w*(.36+.64*clamp(lean_.y*1.4+.25,0.,1.));if(kind_>.5&&kind_<1.5)wet_*=.35;diffuseColor.rgb*=1.-(kind_>1.5&&kind_<2.5?.55:.42)*wet_;`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(gloss_,min(gloss_,.5),wet_);')
   .replace('#include <normal_fragment_maps>',`
  // Along the strand: the way in which the picture of a lock runs from root to tip.
  {vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 a0=dFdx(on_),a1=dFdy(on_);strand_=normalize((q1*a0.x-q0*a1.x)*(a0.x*a1.y-a1.x*a0.y<0.?-1.:1.)+vec3(0.,1e-9,0.));}
  calm_=normalize((viewMatrix*vec4(vec3(sin(SLOT(52).w),0.,cos(SLOT(52).w))*calm_.x+vec3(0.,calm_.y,0.)+vec3(-cos(SLOT(52).w),0.,sin(SLOT(52).w))*calm_.z,0.)).xyz);
  {vec4 pl=SLOT(52);float s=sin(pl.w),c=cos(pl.w);vec3 n=lean_;if(!gl_FrontFacing&&(kind_<1.5||kind_>2.5&&kind_<3.5))n=-n;
   normal=normalize((viewMatrix*vec4(vec3(s,0.,c)*n.x+vec3(0.,n.y,0.)+vec3(-c,0.,s)*n.z,0.)).xyz);}
  // Where a fold of an ear lies on itself the slopes cancel out. One such dot spreads to a black square in the glow.
  if(!(dot(normal,normal)>.5))normal=vec3(0.,0.,1.);if(!(dot(calm_,calm_)>.5))calm_=normal;`)
   .replace('#include <opaque_fragment>',`#include <opaque_fragment>
  if(isnan(gl_FragColor.r+gl_FragColor.g+gl_FragColor.b)||isinf(gl_FragColor.r+gl_FragColor.g+gl_FragColor.b))gl_FragColor.rgb=diffuseColor.rgb*.3;`)
   .replace('#include <lights_physical_pars_fragment>',`#include <lights_physical_pars_fragment>\n${around}\n${living}`)
   .replace('#include <lights_fragment_begin>',lamps(`lamp_(directLight.direction,directionalLight.color.g<0.?vec3(0.):directionalLight.color,directLight.color,geometryViewDir,normal,material.roughness,diffuseColor.rgb,reflectedLight);
   if(!(kind_>.5&&kind_<2.5))RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);`))
   .replace('#include <aomap_fragment>',`#include <aomap_fragment>
  ${crowdLit}
  // Under the roof of a lane the light of the ring is far away, for them as for the pair (light/bounce.ts).
  {float left_=1.-SLOT(54).x;reflectedLight.directDiffuse*=left_;reflectedLight.indirectDiffuse*=left_;reflectedLight.directSpecular*=left_;reflectedLight.indirectSpecular*=left_;}
  #if NUM_DIR_LIGHTS>0
  // At the gate no shadow map follows the sun. A head and a chest still stand in their own
  // way: without this the light comes through the neck and shines on lips and lids.
  {vec3 l_=(vec4(directionalLights[0].direction,0.)*viewMatrix).xyz;vec4 pl=SLOT(52),h_=SLOT(62);float s=sin(pl.w),c=cos(pl.w);l_=vec3(l_.x*s+l_.z*c,l_.y,-l_.x*c+l_.z*s);
   vec3 up_=at_-h_.xyz;float skull=smoothstep(-.17,-.11,up_.y),own_=smoothstep(-.34,.10,dot(normalize(up_*vec3(.9,.7,1.)),l_));
   vec3 mid_=at_-vec3(h_.x,0.,h_.z)*clamp(at_.y/max(.1,h_.y),0.,1.);mid_.y=0.;float r_=length(mid_),chest=(1.-skull)*step(0.,at_.y)*(1.-smoothstep(.19,.24,r_)),side_=smoothstep(-.40,.10,dot(mid_/max(r_,1e-3),l_)+.35*l_.y);
   free_=kind_>1.5&&kind_<2.5?1.:mix(1.,own_,skull)*mix(1.,side_,chest);reflectedLight.directDiffuse*=free_;reflectedLight.directSpecular*=free_;}
  #endif
  reflectedLight.indirectDiffuse*=shut_;reflectedLight.indirectSpecular*=shut_;
  {float nv=clamp(dot(normal,geometryViewDir),0.,1.);
   // Skin throws light about in its hollows, wool holds it in its nap, tips of hair let it through.
   if(kind_>.5&&kind_<1.5){vec3 k=diffuseColor.rgb;reflectedLight.indirectDiffuse*=mix(vec3(1.05,.985,.95),vec3(1.02,1.,.98),deep)*mix(.40,1.,smoothstep(.05,1.,open_));reflectedLight.indirectDiffuse+=soft_(normal)*pow(1.-nv,3.5)*vec3(.026,.022,.019)*shut_;reflectedLight.indirectSpecular*=.75-.25*deep;}
   if(fuzz_>0.)reflectedLight.indirectDiffuse+=soft_(normal)*.31831*pow(1.-nv,2.6)*(diffuseColor.rgb*.75+.03)*fuzz_*shut_;
   if(kind_<.5&&gloss_>.90)reflectedLight.indirectSpecular*=.35;
   if(kind_>1.5&&kind_<2.5)reflectedLight.indirectSpecular*=.55;}`)
 }
 m.customProgramCacheKey=()=>'cast-body-8'
 const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});depth.onBeforeCompile=q=>dressed(q,uniforms,false);depth.customProgramCacheKey=()=>'cast-shadow'
 const mesh=new T.Mesh(g,m);mesh.name=who[0].toUpperCase()+who.slice(1);mesh.customDepthMaterial=depth;mesh.castShadow=mesh.receiveShadow=true;mesh.matrixAutoUpdate=false;mesh.visible=false
 // The points come from the stage, so the frustum is asked about the place.
 ;(mesh as unknown as {boundingSphere:T.Sphere}).boundingSphere=reach
 let near=false;const cost={triangles:0}
 const range=(full:boolean)=>{g.setDrawRange(full?0:pack.full.length,full?pack.full.length:pack.lite.length)}
 mesh.onBeforeRender=()=>range(near);mesh.onBeforeShadow=()=>range(false)
 g.addEventListener('dispose',()=>{gives(uniforms.colour_.value);gives(uniforms.slope_.value);depth.dispose()})
 const seen=uniforms.watch_.value as T.Vector4
 return {who,mesh,cost,live,uniforms,face:uniforms.face_.value as Float32Array,
  // What the eyes are on, in the world. Nothing holds them at `heed` 0.
  watch(x:number,y:number,z:number,heed:number){seen.set(x,y,z,heed)},
  // In which row the pose lies, and how far away the person is for this lens.
  at(row:number,far:number,x:number,y:number,z:number){uniforms.row_.value=row;near=!low&&far<fine;cost.triangles=(near?pack.full.length:pack.lite.length)/3;reach.center.set(x,y+.9,z);mesh.visible=!elsewhere.has(who as Star)}}
}
export type Body=ReturnType<typeof body>
