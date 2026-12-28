// One person of the story as a mesh. The pose lies in the stage of the near figures, in
// a row of its own; colour, slope and gloss are pictures of 2048 made for this person;
// six weights move the face. One draw, and one more for the shadow. Skin, eyes, hair and wool
// each have a light of their own, after that of the riders (skin-shader.ts, eye-shader.ts).
import * as T from 'three'
import {crowdLight,crowdLit} from './crowd-light'
import {around,lamps} from './skin-shader'
import {faceUnit,starUnit,unpackCast,type Star as Packed} from './cast-pack'
import {elsewhere,type Star} from './cast'
import {bones} from './crowd-pack'
import {hems} from './cast-hem'
import {combAhead,mane,manes,rooted as rootsOf} from './cast-strands'
import {grown} from './cast-locks'
import {smaller} from '../view/textures'
import {drawable} from '../view/drawable'

type Photo=HTMLImageElement|T.CompressedTexture
type Ready={pack:Packed,colour:Photo,slope:Photo}
const ready=new Map<string,Ready>()
let cast:Promise<void>|undefined
export const loadCast=()=>cast??=load('./crowd/cast.bin').catch(e=>{cast=undefined;throw e})
// People in a file of their own come in the same way (givers.ts).
export async function load(url:string){
 const file=await fetch(url);if(!file.ok)return
 const picture=async(b:Blob)=>{const i=new Image();i.src=URL.createObjectURL(b);await drawable(i);URL.revokeObjectURL(i.src);return i}
 const best=async(name:string,b:Blob,srgb:boolean):Promise<Photo>=>await smaller('crowd/cast/'+name,{srgb,up:false,near:true})??picture(b)
 await Promise.all((await unpackCast(await file.arrayBuffer())).map(async pack=>{
  // The compressed twin (tools/assets/compress.mjs) takes a quarter of the memory on the card. The WebP in the body is there if it fails.
  const [colour,slope]=await Promise.all([best(pack.who,pack.colour,true),best(pack.who+'-slope',pack.slope,false)]);ready.set(pack.who,{pack,colour,slope})
  // A sixteenth of a second for each, now and not when a ring is being built.
  await new Promise(go=>setTimeout(go));hems(pack);combAhead(pack)}))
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
// How dark the line is where the upper lashes grow, how much brown the skin has, and the iris: its edge, its middle and how dark the ring is.
const looks:Record<string,{deep:number,line?:number,tan?:number,shaves?:number,lined?:number,rim:readonly [number,number,number],heart:readonly [number,number,number],ring:number}>={
 tomek:{line:.85,lined:.35,deep:0,rim:[.046,.021,.008],heart:[.105,.052,.020],ring:.60},                       // light brown
 hanneke:{deep:0,rim:[.105,.125,.140],heart:[.240,.250,.235],ring:.72},                     // pale grey
 philippa:{deep:.78,rim:[.014,.0070,.0040],heart:[.042,.0190,.0080],ring:.45},              // dark brown
 madame:{line:.7,deep:0,tan:.12,rim:[.050,.066,.040],heart:[.135,.120,.052],ring:.66},                      // green with some brown
 president:{line:.4,lined:1,deep:0,tan:.30,rim:[.070,.110,.165],heart:[.200,.245,.290],ring:.60},                   // blue, washed out
 steward:{line:.8,deep:.30,tan:.24,shaves:1,rim:[.018,.0090,.0045],heart:[.060,.0270,.0100],ring:.50},               // dark brown
 groom:{line:.7,deep:0,rim:[.034,.040,.022],heart:[.110,.088,.034],ring:.62}}                       // hazel
// Where the two balls lie in the resting head, and how large they are.
// A lash goes where the lid goes that it grows on. Some stood nearer to the ball than to the lid when the bodies were packed, and
// stayed up while their neighbours went down with it: gaps like teeth in a shut eye. Those take the way of the nearest one that moves.
const mended=new WeakSet<Packed>()
function lashesOf(pack:Packed,eyes:ReturnType<typeof eyesOf>){
 if(mended.has(pack))return;mended.add(pack)
 const all:{i:number,az:number,side:number,moves:boolean}[]=[]
 for(let i=0;i<pack.points;i++)if(pack.skin[i*8+3]===2){
  const [x,y,z]=[0,1,2].map(k=>pack.position[i*4+k]/starUnit),side=z>0?1:0,c=eyes.at[side],a=x-c.x,b=y-c.y,d=z-c.z
  if(a<-.002||Math.abs(b)>.024||Math.hypot(a,b,d)>eyes.r+.019)continue
  let far=0;for(let k=0;k<18;k++)far+=Math.abs(pack.face[i*18+k]);all.push({i,az:Math.atan2(d,a),side,moves:far>0})}
 const good=all.filter(l=>l.moves)
 for(const l of all)if(!l.moves){let best:typeof l|undefined,near=.35;for(const g of good)if(g.side===l.side&&Math.abs(g.az-l.az)<near){near=Math.abs(g.az-l.az);best=g}
  if(best)pack.face.copyWithin(l.i*18,best.i*18,best.i*18+18)}
}
function eyesOf(pack:Packed){
 const at=[new T.Vector3(),new T.Vector3()],lo=[new T.Vector3(9,9,9),new T.Vector3(9,9,9)],hi=[new T.Vector3(-9,-9,-9),new T.Vector3(-9,-9,-9)],v=new T.Vector3();let top=-9
 const each=(f:(k:number)=>void)=>{for(let i=0;i<pack.points;i++)if(pack.skin[i*8+3]===4){v.set(pack.position[i*4],pack.position[i*4+1],pack.position[i*4+2]).divideScalar(starUnit);f(v.z>0?1:0)}}
 each(()=>{top=Math.max(top,v.y)});each(k=>{if(v.y>top-.034){lo[k].min(v);hi[k].max(v)}})
 // The front of a ball is there, the back may have been left out. Up and down it is whole.
 const r=(hi[0].y-lo[0].y+hi[1].y-lo[1].y)/4;for(const k of [0,1])at[k].set(hi[k].x-r*1.04,(lo[k].y+hi[k].y)/2,(lo[k].z+hi[k].z)/2)
 return {at,r}
}
// Clothes that were cut (givers.py). `lift_` says for the left and the right arm how far it is raised, how far it is bent and how far it
// goes across the chest; `pit_`, `bow_` and `cuff_` are the shoulder, the elbow and the wrist of the resting body. Cloth that is pulled from the
// armpit to the elbow has ridges there, cloth that is pushed together over the shoulder stands off it, and below an arm it hangs.
const sewn=`
 uniform vec4 lift_[2];uniform vec2 hand_[2];uniform vec3 pit_[2],bow_[2],cuff_[2];uniform float cut_;
 float wav_(float x){float a=abs(fract(x*.15915)*2.-1.);return a*a*(3.-2.*a);}
 // How far the cloth stands out at a place of the resting body, in metres.
 float crumple_(vec3 p,float fine_){
  int j=p.z>0.?1:0;vec4 l=lift_[j];float up=l.x,bend_=l.y,over=l.z;vec3 A=pit_[j],E=bow_[j],W=cuff_[j],a=E-A,b=W-E;
  float la=length(a),t=dot(p-A,a)/(la*la),lb=length(b),t2=dot(p-E,b)/(lb*lb);vec3 c=t2<0.?A+a*clamp(t,0.,1.):E+b*clamp(t2,0.,1.1),out_=p-c;float r=length(out_),on=smoothstep(.115,.085,r)*smoothstep(.02,.24,t);
  float side=j==1?1.:-1.;vec3 ax=a/la;float s=t2<0.?t*la:la+t2*lb;
  // Which way round the sleeve: below is where the armpit is.
  vec3 low=normalize(vec3(0.,-.70,-side*.72));float under=dot(out_/max(r,.01),low),front=out_.x/max(r,.01),h=0.;
  float w1=sin(p.y*31.+p.x*17.)+.6*sin(p.x*43.-p.z*29.+1.3),q=atan(front,under);
  // From the armpit along the under side to the elbow: long ridges that turn a little round the arm.
  h+=on*up*.0064*smoothstep(-.55,.35,under)*smoothstep(.36,.10,abs(s-.10)-.02)*(wav_(q*5.2+s*21.*(front>0.?1.:-1.)+w1*.7)-.45);
  // Pressed together in the crook of the arm: rings, close on the inside, running out behind.
  float k=s-la;h+=on*bend_*.0052*exp(-k*k*190.)*(wav_(k*175.+1.1*cos(q)*2.+w1*.8)-.4)*(.35+.65*smoothstep(-.5,.6,front));
  h+=on*bend_*.0022*exp(-(k-.08)*(k-.08)*120.)*(wav_(k*95.+q*1.7+w1)-.45);
  // On the trunk: a fan of ridges from the armpit over the ribs and across to the front edge or the back seam.
  vec3 P=vec3(A.x,A.y-.075,A.z-side*.012),d=p-P;float far=length(d*vec3(.8,1.,1.)),body_=(1.-on)*smoothstep(.02,.055,far)*smoothstep(.27,.08,far)*step(-.12,p.y);
  float an=atan(-d.y,-side*d.z+.6*abs(d.x));h+=body_*(up*.0090+over*.0058)*smoothstep(-.55,.15,an)*(wav_(an*9.5+w1*.55+far*8.)-.45);
  // Above the raised arm the shoulder of the coat is pushed towards the collar: two short folds across it.
  vec3 T_=vec3(A.x,A.y+.055,A.z-side*.045),e=p-T_;float top=exp(-dot(e,e)*150.)*smoothstep(-.03,.03,p.y-A.y);h+=up*top*.0082*(wav_(side*e.z*78.+e.x*9.+w1*.35+.8)-.35);
  // What is always there: a sleeve breaks where the arm bends a little, a back has two soft drags from the blades.
  h+=.0018*fine_*on*(wav_(s*70.+q*1.4+w1*1.2)-.45)*(.4+.6*smoothstep(.1,.25,s));
  return h;
 }`
// Whose coat is cut and sewn, and lies on the shoulders with a thickness of its own.
const tailored=new Set(['madame','president','steward'])
const bone=(pack:Packed,n:string)=>new T.Vector3().fromArray(pack.frame.joints,3*bones.indexOf(n))
const sleevesOf=(pack:Packed)=>({pit_:{value:[bone(pack,'upperarm_l'),bone(pack,'upperarm_r')]},bow_:{value:[bone(pack,'lowerarm_l'),bone(pack,'lowerarm_r')]},cuff_:{value:[bone(pack,'hand_l'),bone(pack,'hand_r')]}})
// The middle of what stands out from each side of the head: how far out, and there how high and how far back.
function earsOf(pack:Packed){
 const head=bone(pack,'head'),out=[new T.Vector3(9,9,9),new T.Vector3(9,9,9)]
 for(const j of [0,1]){
  const s=j?1:-1,on:number[][]=[];let far=0
  for(let i=0;i<pack.points;i++)if(pack.skin[i*8+3]===1){const x=pack.position[i*4]/starUnit,y=pack.position[i*4+1]/starUnit,z=pack.position[i*4+2]/starUnit*s;if(y>head.y-.03&&y<head.y+.12&&z<.13&&z>.05){on.push([x,y,z]);far=Math.max(far,z)}}
  const tip=on.filter(p=>p[2]>far-.012);if(tip.length<4)continue;const m=[0,1,2].map(k=>tip.reduce((a,p)=>a+p[k],0)/tip.length);out[j].set(m[0],m[1],s*(far-.010))
 }
 return out
}
// What hangs over the legs has a mark (cast-hem.ts) and lies on a thigh that comes forward: it goes to where it would be if it were sewn to it.
const thighs=['pelvis','thigh_l','thigh_r'].map(b=>bones.indexOf(b)*2),calves=['calf_l','calf_r'].map(b=>bones.indexOf(b)*2)
// A coat to below the knee is another thing. Sewn to the thigh it stood out in front like a bell with every step. It hangs from the hips,
// each thread of it straight down, and goes no further out than the legs in it push it: at its own height, or higher up at a knee.
const skirted=new Set(['madame'])
const legsOf=(pack:Packed)=>['thigh_l','calf_l','foot_l','thigh_r','calf_r','foot_r'].map(n=>bone(pack,n))
const skirt=`
 uniform vec3 legs_[6];uniform float skirt_;
 vec3 rigid_(vec4 u,vec4 v,vec3 r){return r+2.*cross(u.xyz,cross(u.xyz,r)+u.w*r)+2.*(u.w*v.xyz-v.w*u.xyz+cross(u.xyz,v.xyz));}
 vec3 hung_(vec3 r_,vec3 face_out){
  vec4 h_=SLOT(${thighs[0]});float top_=max(r_.y,-.07);vec3 at=rigid_(h_,SLOT(${thighs[0]+1}),vec3(r_.x,top_,r_.z)),n_=normalize(vec3(r_.x,0.,r_.z*.8));at.y+=r_.y-top_;float in_=smoothstep(.15,-.25,dot(face_out,n_));
  n_+=2.*cross(h_.xyz,cross(h_.xyz,n_)+h_.w*n_);n_=normalize(vec3(n_.x,0.,n_.z));float far_=-9.;
  for(int j=0;j<2;j++){
   int a=j==0?${thighs[1]}:${thighs[2]},b=j==0?${calves[0]}:${calves[1]};vec4 u=SLOT(a),v=SLOT(a+1);vec3 H=rigid_(u,v,legs_[3*j]),K=rigid_(u,v,legs_[3*j+1]),F=rigid_(SLOT(b),SLOT(b+1),legs_[3*j+2]);
   float up_=clamp((H.y-at.y)/max(.02,H.y-K.y),0.,1.),low_=clamp((K.y-at.y)/max(.02,K.y-F.y),0.,1.);
   far_=max(far_,at.y>K.y?dot(mix(H,K,up_),n_)+mix(.090,.080,up_):max(dot(K,n_)+.080,dot(mix(K,F,low_),n_)+mix(.080,.058,low_)));
  }
  // The front of a coat is doubled: what lies in front at rest stays in front, and the side that looks at the legs keeps behind it.
  float wide_=dot(at,n_)-dot(rigid_(h_,SLOT(${thighs[0]+1}),vec3(0.,top_,0.)),n_),out_=far_+.35*max(0.,wide_-.12)+.010-.032*in_-dot(at,n_),l=max(.10,.05-r_.y);out_=min(.5*(out_+sqrt(out_*out_+.0004)),.9*l);return at+n_*out_+vec3(0.,l-sqrt(l*l-out_*out_),0.);
 }`
const vertex=(stage:string,faces:boolean)=>`
 #define SLOT(i) texelFetch(${stage},ivec2(i,row_),0)
 uniform highp sampler2D stage;uniform int row_;uniform float face_[6];
 ${sewn}${skirt}
 attribute vec4 limb,pull;attribute vec4 bent;attribute vec3 face0,face1,face2,face3,face4,face5;
 varying vec3 at_,slant_;varying vec4 turn_;varying vec2 on_;varying vec4 around;flat varying float kind_;
 ${faces?'uniform vec3 eyes_[2];uniform float ball_,mane_;uniform vec4 watch_;varying vec3 rest_;flat varying vec3 look_,hole_;varying float below_;':''}
 vec3 posed(){
  vec3 bend=bent.xyz;  on_=uv;kind_=limb.w;vec3 p=position/${starUnit}.${faces?`;
  // The fingers of a hand have their two movements where a face has its first: one after another at rest, and spread.
  if(kind_>.5&&kind_<1.5&&abs(position.z)>${starUnit}.*(abs(cuff_[0].z)-.05)&&position.y<${starUnit}.*bow_[0].y)p+=(face0*hand_[position.z>0.?1:0].x+face1*hand_[position.z>0.?1:0].y)/${faceUnit}.;else p+=(face0*face_[0]+face1*face_[1]+face2*face_[2]+face3*face_[3]+face4*face_[4]+face5*face_[5])/${faceUnit}.`:''};
  ${faces?`// The lid turns on the ball of the eye, and the lashes with it. Carried down as they stood, those of a shut eye pointed up like splinters.
  if(kind_>1.5&&kind_<2.5){vec3 r0=position/${starUnit}.,c0=eyes_[r0.z>0.?1:0],e0=r0-c0,go_=p-r0;float far_=length(e0);
   if(far_<ball_+.019&&e0.x>-.002&&abs(e0.y)<.024){float R=ball_*1.10,a=go_.y<0.?2.*asin(clamp(length(go_.xy)/(2.*R),0.,.62)):0.,s=sin(a),c=cos(a),rim_=ball_+.0016;e0*=(min(far_,rim_)+.72*max(0.,far_-rim_)+.0009*smoothstep(.1,.5,a))/far_;p=c0+vec3(c*e0.x+s*e0.y,-s*e0.x+c*e0.y,e0.z)+(go_.y<0.?vec3(0.,0.,go_.z):go_);}}`:''}
  ivec3 b=ivec3(limb.xyz+.5)*2;
  vec4 q=SLOT(b.x)*pull.x+SLOT(b.y)*pull.y+SLOT(b.z)*pull.z,d=SLOT(b.x+1)*pull.x+SLOT(b.y+1)*pull.y+SLOT(b.z+1)*pull.z;float l=1./length(q);q*=l;d*=l;
  ${faces?`rest_=p;
  // Where single hairs are drawn (cast-strands.ts) the strips lie below them, flatter and darker. The brows stay as they are.
  below_=mane_*(kind_>1.5&&kind_<2.5&&!(p.x>eyes_[0].x-.014&&p.y<eyes_[0].y+.042&&abs(p.z)<.062)?1.:0.);p-=bend*.0040*below_;if(kind_>.5&&kind_<1.5)below_=-mane_*max(0.,bent.w);`:''}
  bool tailored=cut_>.5&&kind_<.5&&p.y>-.19;float hangs=0.;
  if(tailored){
   int j=p.z>0.?1:0;vec3 A=pit_[j],a=bow_[j]-A,e=p-vec3(A.x,A.y+.045,A.z-(j==1?.02:-.02));float up=lift_[j].x,t=dot(p-A,a)/dot(a,a),r=length(p-A-a*clamp(t,0.,1.));
   p+=bend*(.62*crumple_(p,0.)+.0105*up*exp(-dot(e,e)*130.)*smoothstep(-.05,.02,p.y-A.y));
   // The weight of a sleeve: it hangs from the arm and lies on it above. The side of the coat goes up with the arm, and its hem.
   hangs=up*smoothstep(.12,.095,r)*smoothstep(.05,.45,t);p.y+=(1.-hangs)*up*.022*smoothstep(.05,.13,abs(p.z))*smoothstep(-.22,.25,p.y)*step(t,.3)*smoothstep(.10,.16,length(p-A));
  }
  p+=2.*cross(q.xyz,cross(q.xyz,p)+q.w*p);p+=2.*(q.w*d.xyz-d.w*q.xyz+cross(q.xyz,d.xyz));
  // A coat was sewn on a body with its arms half raised. When they hang, its shoulder slopes down to the sleeve and does not stand out like a ball.
  if(cut_>.5&&kind_<.5){int i=position.z>0.?1:0;float side=i==1?1.:-1.;vec3 s_=(position/${starUnit}.-pit_[i]-vec3(0.,.045,side*.035))*vec3(.8,1.,1.);float ball=exp(-dot(s_,s_)*150.)*(1.-lift_[i].x);p+=vec3(0.,-.026,-side*.016)*ball;}
  if(pull.w>0.&&skirt_>.5){vec3 r_=position/${starUnit}.;p=mix(p,hung_(r_,bend),smoothstep(-.02,-.16,r_.y));}
  else if(pull.w>0.){
   vec4 h_=SLOT(${thighs[0]});vec3 r_=position/${starUnit}.,n_=normalize(vec3(r_.x,0.,r_.z*.8));n_+=2.*cross(h_.xyz,cross(h_.xyz,n_)+h_.w*n_);vec3 to_=vec3(0.);
   for(int j=0;j<2;j++){vec4 u=SLOT(j==0?${thighs[1]}:${thighs[2]}),v=SLOT(j==0?${thighs[1]+1}:${thighs[2]+1});vec3 a=r_+2.*cross(u.xyz,cross(u.xyz,r_)+u.w*r_)+2.*(u.w*v.xyz-v.w*u.xyz+cross(u.xyz,v.xyz));
    to_+=(a-p)*vec3(1.,1.,smoothstep(.05,.13,abs(r_.z)))*smoothstep(-.002,.010,dot(a-p,n_))*smoothstep(-.035,.035,j==0?-r_.z:r_.z);}
   p+=(to_+n_*.008)*pull.w;
  }
  at_=p;turn_=q;slant_=bend+2.*cross(q.xyz,cross(q.xyz,bend)+q.w*bend);if(tailored){float under_=smoothstep(.1,-.9,slant_.y);p.y-=hangs*(.017*under_+.002);at_=p;}vec4 place=SLOT(52),set_=SLOT(54);float s=sin(place.w),c=cos(place.w),size=SLOT(53).w;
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
   sum.directDiffuse+=lit*edge_(c,w*(1.-.5*HALL_))*tone*.31831*mix(mix(vec3(.91,.80,.70),vec3(1.),deep),vec3(.77,.69,.64),HALL_);float a=rough*rough;      // so many lamps from all sides bleach a face
   sum.directSpecular+=lit*nl*f*mix(lobe_(clamp(a*1.4,.05,1.),nh,nv,nl),lobe_(clamp(a*.60,.02,1.),nh,nv,nl),.20)*(.90-.30*deep);
   // An ear is two millimetres of skin with blood in it: the light of the other side comes through, red.
   if(ear_>0.){float back_=max(0.,-dot(calm_,L)*.75+.25*max(0.,-dot(V,L)));sum.directDiffuse+=lit*ear_*back_*vec3(.13,.024,.012)*(1.-.75*deep);}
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
 hems(pack);if(!low)rootsOf(pack)
 const s=new T.InterleavedBuffer(pack.skin,8),f=new T.InterleavedBuffer(pack.face,18)
 g.setAttribute('position',new T.BufferAttribute(pack.position,4));g.setAttribute('bent',new T.BufferAttribute(pack.normal,4,true));g.setAttribute('uv',new T.BufferAttribute(pack.uv,2,true))
 g.setAttribute('limb',new T.InterleavedBufferAttribute(s,4,0));g.setAttribute('pull',new T.InterleavedBufferAttribute(s,4,4,true))
 for(let i=0;i<6;i++)g.setAttribute('face'+i,new T.InterleavedBufferAttribute(f,3,i*3))
 const index=new Uint16Array(pack.full.length+pack.lite.length);index.set(pack.full);index.set(pack.lite,pack.full.length);g.setIndex(new T.BufferAttribute(index,1))
 const reach=new T.Sphere(new T.Vector3(place.x,place.y+.9,place.z),1.9);g.boundingSphere=new T.Sphere(new T.Vector3(),1e4);g.boundingBox=new T.Box3(new T.Vector3(-1e4,-1e4,-1e4),new T.Vector3(1e4,1e4,1e4))
 const texture=(i:Photo,srgb:boolean)=>{
  const key=who+srgb+low,had=pictures.get(key);if(had){had.of++;return had.t}
  if(i instanceof T.CompressedTexture){
   const levels=(i.mipmaps as unknown as {data:Uint8Array,width:number,height:number}[]).slice(low?1:0),t=new T.CompressedTexture(levels as never,levels[0].width,levels[0].height,i.format as T.CompressedPixelFormat,i.type)
   t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=low?2:8;t.needsUpdate=true;pictures.set(key,{t,of:1});return t}
  let from:TexImageSource=i;if(low){const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d')!;x.drawImage(i,0,0,1024,1024);from=c}
  const t=new T.Texture(from as HTMLImageElement);t.flipY=false;t.premultiplyAlpha=false;if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=low?2:8;t.needsUpdate=true;pictures.set(key,{t,of:1});return t}
 const eyes=eyesOf(pack);lashesOf(pack,eyes);const own=looks[who]??looks.steward
 const uniforms:Record<string,T.IUniform>={...live,stage,row_:{value:0},face_:{value:new Float32Array(6)},colour_:{value:texture(colour,true)},slope_:{value:texture(slope,false)},eyes_:{value:eyes.at},ball_:{value:eyes.r},watch_:{value:new T.Vector4(0,1.6,0,0)},mane_:{value:0},roots_:{value:new T.Vector3(...(manes[who]?.root??[0,0,0])).multiplyScalar(.90)},under_:{value:manes[who]?.under??.40},rim_l:{value:own.line??0},deep:{value:own.deep},tan_:{value:own.tan??0},shaves_:{value:own.shaves??0},lined_:{value:own.lined??0},rim_:{value:new T.Vector3(...own.rim)},heart_:{value:new T.Vector3(...own.heart)},ring_:{value:own.ring},dyed_:{value:new T.Vector4(...(pack.dye??[0,0,0]),pack.dye?1:0)},
  cut_:{value:tailored.has(who)?1:0},skirt_:{value:skirted.has(who)?1:0},legs_:{value:legsOf(pack)},swap_:{value:[0,1,2].map(()=>new T.Vector4(1,1,1,0))},into_:{value:[0,1,2].map(()=>new T.Vector4())},lift_:{value:[new T.Vector4(),new T.Vector4()]},hand_:{value:[new T.Vector2(),new T.Vector2()]},...sleevesOf(pack),ears_:{value:earsOf(pack)}}
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.9,side:T.DoubleSide,alphaToCoverage:!low})
 m.onBeforeCompile=q=>{
  dressed(q,uniforms,true)
  q.fragmentShader=`
 #define SLOT(i) texelFetch(stage,ivec2(i,row_),0)
 uniform highp sampler2D stage;uniform int row_;uniform sampler2D colour_,slope_;uniform vec4 dyed_,swap_[3],into_[3];uniform vec3 ears_[2];
 ${sewn}
 varying vec3 at_,slant_;varying vec4 turn_;varying vec2 on_;flat varying float kind_;vec3 lean_;float mouth_=1.,shut_,gloss_,free_,iris_,fuzz_,fold_,ear_,open_;vec3 calm_,strand_;
 uniform vec3 rim_,heart_,roots_,eyes_[2];uniform float deep,tan_,shaves_,lined_,rim_l,ring_,ball_,under_;varying vec3 rest_;flat varying vec3 look_,hole_;varying float below_;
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
 // Where hair begins there are single roots, not a grey haze that gets thicker.
 float rooted_(float a){vec3 e_=(rest_-ears_[rest_.z>0.?1:0])*vec3(1.,.72,1.);a*=1.-smoothstep(.030,.018,length(e_.xy))*smoothstep(-.016,-.004,(rest_.z>0.?1.:-1.)*e_.z);if(shaves_>0.){vec3 r_=rest_-vec3(eyes_[0].x+.012,eyes_[0].y,0.);a*=1.-exp(-pow((abs(r_.z)-.041)/.013,2.))*smoothstep(.071,.060,r_.y)*smoothstep(.034,.044,r_.y);}if(a<=0.)return 0.;float s_=.65*nn(rest_*vec3(420.,360.,1900.))+.35*nn(rest_*1700.+3.);return clamp(mix(a,mix(a,smoothstep(.30,1.,a+.8*(s_-.5)),.75),smoothstep(.0030,.0008,length(fwidth(rest_)))),0.,1.);}
 // Furrows across a brow, from between the eyes: long, soft, none of them straight and none whole.
 float furrow_(vec3 p){if(lined_<.8)return 0.;float h_=0.,z_=abs(p.z);for(int i=0;i<3;i++){float f=float(i),y_=.0285+.0098*f+.0022*sin(p.z*70.+f*2.1)-1.1*p.z*p.z+.0008*sin(p.z*330.+f*4.),d_=(p.y-y_)/.00125;h_-=.00042*exp(-d_*d_)*smoothstep(.050-.006*f,.026,z_)*(.55+.45*sin(p.z*95.+f*3.7));}return h_*step(-.055,p.x);}
 // The skin of a face from near by, in metres: pores a millimetre apart, and under them the unevenness of what lies below.
 float grain_(vec3 p,float fine_){return -.000055*fine_*smoothstep(.52,.86,nn(p*1250.))+.00007*nn(p*410.+5.)+.00010*nn(p*170.+9.);}
 float hides(vec3 p,vec3 n,vec3 a,vec3 b,float r){vec3 k=b-a,d=a+k*clamp(dot(p-a,k)/max(1e-5,dot(k,k)),0.,1.)-p;float l=length(d);return max(0.,dot(n,d)/l)*min(1.,r/l)*smoothstep(r*1.02,r*1.45,l)*smoothstep(.42,.10,l);}
`+q.fragmentShader
   .replace('#include <map_fragment>',`
  vec4 c_=texture2D(colour_,on_);open_=kind_>.5&&kind_<1.5?clamp((c_.a-.6)/.4,0.,1.):1.;
  c_.rgb*=1.-under_*max(0.,below_);
  // Far away the ends of the hair would melt into the air before the rest does.
  vec2 du_=dFdx(on_)*2048.,dv_=dFdy(on_)*2048.;c_.a*=1.+.22*max(0.,.5*log2(max(dot(du_,du_),dot(dv_,dv_))));float cover_=1.;
  if(kind_>1.5&&kind_<2.5){float wide_=max(0.,.5*log2(max(dot(du_,du_),dot(dv_,dv_))));cover_=mix(clamp((c_.a-.5)/max(fwidth(c_.a),.02)+.5,0.,1.),clamp(c_.a*2.1-.10,0.,1.),smoothstep(.2,1.6,wide_));
   // Where a strip ends in nothing its rim still caught the one beside it in the picture. Under single hairs that stood on the forehead as empty frames.
   if(below_>.3)cover_*=smoothstep(.22,.50,texture2D(colour_,on_,2.6).a);
   if(cover_<.04)discard;${low?'if(cover_<.5)discard;':''}}
  else if(kind_<3.5&&clamp((c_.a-.5)/max(fwidth(c_.a),.08)+.5,0.,1.)<.5||kind_>4.5&&c_.a<.5)discard;
  // Skin is read a little finer than the lens asks for, as on the riders: its pores are what makes it skin.
  bool flesh_=kind_>.5&&kind_<1.5;vec4 s_=texture2D(slope_,on_,flesh_?-.7:0.),q_=normalize(turn_);if(flesh_)c_.rgb=mix(texture2D(colour_,on_,-.6).rgb,roots_,rooted_(clamp(-below_,0.,1.)));gloss_=s_.a;fold_=0.;ear_=0.;
  // The figures of the public have their colour from outside and know nothing of gloss.
  if(dyed_.w>.5){c_.rgb*=mix(vec3(.88),dyed_.rgb,smoothstep(.62,.82,s_.a));gloss_=kind_<.5?.88:kind_<1.5?.56:kind_<2.5?.62:.50;}
  if(kind_<.5)for(int i=0;i<3;i++)if(swap_[i].w>.5){const vec3 Y_=vec3(.2126,.7152,.0722);float l_=dot(c_.rgb,Y_),k_=l_/dot(swap_[i].rgb,Y_),far_=length(c_.rgb/max(1e-4,dot(c_.rgb,vec3(1.)))-swap_[i].rgb/dot(swap_[i].rgb,vec3(1.)));c_.rgb=mix(c_.rgb,into_[i].rgb*k_,smoothstep(.085,.045,far_)*smoothstep(3.2,2.4,k_));}
  // Locks, lashes, the towel and other small things have no slope in the picture.
  vec3 n_=s_.xyz*2.-1.;if(dot(n_,n_)<.2)lean_=normalize(slant_);else{lean_=normalize(n_);
   if(cut_>.5&&kind_<.5&&rest_.y>-.19){const float E=.0016;float h_=crumple_(rest_,1.);vec3 g_=vec3(crumple_(rest_+vec3(E,0.,0.),1.),crumple_(rest_+vec3(0.,E,0.),1.),crumple_(rest_+vec3(0.,0.,E),1.))-h_;g_/=E;g_-=lean_*dot(g_,lean_);g_*=min(1.,1.2/max(length(g_),1e-4));lean_=normalize(lean_-g_);fold_=h_;}
   lean_+=2.*cross(q_.xyz,cross(q_.xyz,lean_)+q_.w*lean_);}iris_=0.;fuzz_=kind_<.5?smoothstep(.93,.99,gloss_):0.;
  vec4 pl_=SLOT(52);float s0_=sin(pl_.w),c0_=cos(pl_.w);
  // The form without its pores, for light that goes under the skin.
  calm_=lean_;if(kind_>.5&&kind_<1.5){// Where a small piece of the picture ends, what lies beside it is of another finger.
   // Never coarser than an eighth of its size. From a few metres away the light read the next piece of the
   // unfolded skin along each seam, and a jagged step ran from the ear to the mouth.
   vec3 m_=texture2D(slope_,on_,max(0.,3.2-max(0.,.5*log2(max(dot(du_,du_),dot(dv_,dv_)))))).xyz*2.-1.,o_=normalize(dot(n_,n_)<.2?slant_:n_);float l_=length(m_);calm_=normalize(mix(o_,m_/max(l_,1e-3),smoothstep(.35,.85,dot(m_,o_)/max(l_,1e-3))*step(.3,l_)));calm_+=2.*cross(q_.xyz,cross(q_.xyz,calm_)+q_.w*calm_);calm_=normalize(calm_);}
  if(kind_>.5&&kind_<1.5){vec3 e_=(rest_-ears_[rest_.z>0.?1:0])*vec3(1.,.72,1.);ear_=smoothstep(.028,.012,length(e_.xy))*smoothstep(-.016,-.004,(rest_.z>0.?1.:-1.)*e_.z);}
  // No face has one hue, as on the riders (skin-shader.ts): red on cheek, nose and ear, yellow on the brow, brown round the eyes, a hollow
  // below the bone, and none of it even. Who stands beside a ring for years has more of it than the pictures of the skin.
  if(flesh_){
   vec3 r_=rest_-vec3(eyes_[0].x+.012,eyes_[0].y,0.);float z_=abs(r_.z),y_=r_.y,on=step(-.055,r_.x)*step(-.13,y_)*step(z_,.09),head_=step(-.17,y_)*step(-.20,r_.x)*step(z_,.10);
   // The photograph of an old skin has short dark scratches on brow and temple. Three long soft furrows are what stays of them.
   if(lined_>0.){float old_=min(1.,lined_*2.)*head_*max(smoothstep(.016,.026,y_),smoothstep(.050,.058,z_)*smoothstep(-.050,-.030,y_));vec3 far_=texture2D(colour_,on_,3.2).rgb;c_.rgb=mix(c_.rgb,mix(far_,c_.rgb,.18),old_*step(.35,open_));
    vec3 m_=texture2D(slope_,on_,3.).xyz*2.-1.;if(dot(m_,m_)>.3&&dot(n_,n_)>.2){m_=normalize(m_);m_+=2.*cross(q_.xyz,cross(q_.xyz,m_)+q_.w*m_);lean_=normalize(mix(lean_,m_,.85*old_));}}
   vec3 b_=r_*vec3(1.,1.,.93)+vec3(0.,0.,.004*sign(r_.z));float patch_=.62*sin(b_.x*395.+1.9*sin(b_.z*310.+b_.y*120.))*sin(b_.y*345.+1.7*sin(b_.x*260.+1.))+.38*sin(b_.z*890.+1.6*sin(b_.y*610.))*sin(b_.y*760.+b_.x*540.+1.5*sin(b_.z*480.+2.));
   float cheek_=exp(-pow((z_-.044)/.020,2.)-pow((y_+.034)/.019,2.))*on,tip_=smoothstep(.018,.007,z_)*smoothstep(-.020,-.034,y_)*smoothstep(-.054,-.045,y_)*on,brow_=smoothstep(.018,.034,y_)*on,orbit_=exp(-pow((z_-.031)/.0185,2.)-pow((y_-.0015)/.0135,2.))*on;
   vec2 l_=vec2(-.0235,-.0265),q0_=vec2(z_-.062,y_+.033);float t_=clamp(dot(q0_,l_)/dot(l_,l_),0.,1.),d_=length(q0_-l_*t_),fall_=exp(-d_*d_/(.0082*.0082))*on*smoothstep(-.05,.25,t_);
   float blood_=.50*cheek_+.45*tip_+.30*ear_-.22*brow_+.12*orbit_+.20*patch_*(.45+.55*cheek_),brown_=.10+.30*orbit_+.16*brow_+.22*fall_+.07*patch_;
   // Deep skin differs in brown and not in red: darker round the eyes and the mouth, and never one even colour.
   brown_+=deep*(.35*orbit_+.20*patch_+.30*exp(-pow((y_+.076)/.020,2.)-pow(z_/.030,2.))*on-.12*cheek_);
   // The picture knows the shade in a nostril and not that of a whole hollow: the socket, the wing of the nose, the dent under the lip. A face lit alike there is a mask.
   float dent_=exp(-pow((y_+.083)/.0062,2.)-pow(z_/.017,2.))*on,wing_=exp(-pow((z_-.019)/.0065,2.)-pow((y_+.036)/.013,2.))*on,inner_=exp(-pow((z_-.0165)/.0075,2.)-pow((y_-.002)/.011,2.))*on;
   open_*=1.-.24*orbit_-.30*inner_-.22*wing_-.24*dent_-.20*fall_;
   // Skin shines where it is greasy, and there it has pores. From three metres one sees neither, but without them it is wax.
   float bone_=exp(-pow((z_-.050)/.013,2.)-pow((y_+.013)/.009,2.))*on,crown_=step(.28,tan_)*smoothstep(.045,.075,y_)*(1.-clamp(-below_*3.,0.,1.))*step(-.17,r_.x);
   float grease_=clamp(.95*tip_+.55*brow_+.60*bone_+.70*crown_+.35*exp(-pow((y_+.098)/.010,2.)-pow(z_/.016,2.))*on+.22*patch_,0.,1.),px_=length(fwidth(rest_)),near_=smoothstep(.0011,.0004,px_),mid_=smoothstep(.0040,.0014,px_)*head_;
   grease_*=(1.-.45*deep)*(1.-.9*smoothstep(-.038,-.046,y_)*smoothstep(-.070,-.060,y_)*smoothstep(.016,.010,z_));
   gloss_=mix(gloss_,max(.33,gloss_-.18),grease_);
   // A brow in the picture is a patch with an edge, as if stuck on. Skin shows between its hairs, which lie outwards and up.
   {float side_=rest_.z>0.?1.:-1.,l_=dot(c_.rgb,vec3(.35,.50,.15)),in_=smoothstep(.006,.011,y_)*smoothstep(.050,.044,y_)*smoothstep(.066,.058,z_)*on*(1.-smoothstep(.2,.5,deep))*smoothstep(.0011,.0005,px_);
    float lie_=.10+.55*nn(vec3(y_*210.,z_*170.,side_*2.)),gap_=.6*nn(vec3((y_-lie_*z_)*3300.,(z_+lie_*y_)*330.,3.*side_))+.4*nn(vec3((y_-(lie_-.25)*z_)*4600.,z_*420.,5.*side_)),dark_=smoothstep(.20,.09,l_);c_.rgb*=1.+in_*dark_*(1.35*smoothstep(.44,.74,gap_)-.10);}
   // The edge of a lid is the darkest line in a face: there the lashes grow (skin-shader.ts).
   {vec3 g_=rest_-eyes_[rest_.z>0.?1:0];float out_=length(g_)-ball_,edge_l=smoothstep(.0030+px_,.0016,out_)*step(.25*ball_,g_.x)*step(abs(g_.z),ball_*1.15)*smoothstep(-.35,.25,g_.y/ball_+.35);c_.rgb*=mix(vec3(1.),vec3(.16,.115,.10),rim_l*edge_l);}
   if(mid_>0.){
    const float E=.00022;float fine_=near_*(.45+.55*clamp(tip_+cheek_+.7*brow_+.6*crown_,0.,1.))*(1.-.6*orbit_);vec3 a_=abs(lean_.y)<.9?normalize(cross(lean_,vec3(0.,1.,0.))):vec3(1.,0.,0.),o_=cross(lean_,a_);
    float h0_=grain_(rest_,fine_)+furrow_(r_),h1_=grain_(rest_+a_*E,fine_)+furrow_(r_+a_*E),h2_=grain_(rest_+o_*E,fine_)+furrow_(r_+o_*E);c_.rgb*=exp(vec3(330.,430.,470.)*min(0.,furrow_(r_)));lean_=normalize(lean_-mid_*((h1_-h0_)*a_+(h2_-h0_)*o_)/E);c_.rgb*=1.+clamp(h0_/.00006,-1.,0.)*.16*fine_;}
   c_.rgb*=exp(-vec3(.055,.34,.31)*(1.-.75*deep)*blood_-mix(vec3(.22,.36,.53),vec3(.33,.37,.42),deep)*brown_*mix(.4,1.,head_))*(1.-.10*fall_);
   // The blue is measured in photographs, as on the riders. A neck was the yellowest of all.
   c_.b*=1.06+.18*(1.-head_*smoothstep(-.145,-.095,y_));c_.rgb*=mix(vec3(1.),vec3(.94,1.15,1.38),deep);
   // Who shaved in the morning has a shadow round the mouth and along the jaw by the evening, blue and not brown, of single stubs.
   if(shaves_>0.){float from_=y_+.30*z_,jaw_=smoothstep(-.050,-.068,from_)*smoothstep(-.140,-.112,y_)*smoothstep(-.100,-.050,r_.x),mouth_=exp(-pow(z_/.023,2.)-pow((y_+.069)/.0078,2.)),lip_=exp(-pow(z_/.020,2.)-pow((y_+.0545)/.0045,2.))*on;
    c_.rgb*=1.-shaves_*vec3(.31,.27,.19)*max(jaw_*(1.-mouth_),.8*lip_)*(.80+.20*patch_)*(1.+.9*(nn(rest_*vec3(2200.,1500.,2200.))-.5)*near_);}
   // A head without hair has seen every summer. As pale as the picture of his skin it was a lamp under the lights of a hall.
   c_.rgb*=1.-tan_*mix(vec3(.62,.80,.98),vec3(1.,1.12,1.25),smoothstep(.030,.075,y_)*head_);
  }
  // Teeth hang in the shade of the lip. Six stand in front, each of its own width and shade, the dog tooth is yellower, and behind it
  // the row turns away into the dark of the cheek. In the picture of the skin they are one white bar, or a grille.
  if(kind_>3.5&&kind_<4.5&&hole_.x>8.){
   float side_=abs(rest_.z),white_=smoothstep(.42,.60,min(c_.r,min(c_.g,c_.b))/max(max(c_.r,max(c_.g,c_.b)),1e-3))*smoothstep(.06,.20,c_.r),row_=mix(1.,.16,smoothstep(.0135,.0265,side_));
   float which_=side_<.0084?0.:side_<.0148?1.:side_<.0220?2.:3.,odd_=hh(vec3(which_,rest_.z>0.?1.:2.,3.));
   vec3 enamel_=mix(1.,.50,deep)*mix(vec3(.62,.595,.545),vec3(.55,.505,.430),which_<.5?0.:which_<1.5?.35:1.)*(.86+.22*odd_);
   c_.rgb*=mix(vec3(.80)*mix(1.,.45,smoothstep(.010,.026,side_)),enamel_*row_,white_);mouth_=mix(1.,row_,.8);}
  // In the ground of a fold there is less light than on its ridge.
  diffuseColor=vec4(c_.rgb,cover_);
  if(fold_!=0.)diffuseColor.rgb*=clamp(1.+fold_*75.,.70,1.12);
  bool eye_=hole_.x<8.;
  if(eye_){vec3 v_=(vec4(normalize(vViewPosition),0.)*viewMatrix).xyz;v_=vec3(v_.x*s0_+v_.z*c0_,v_.y,-v_.x*c0_+v_.z*s0_);v_+=2.*cross(-q_.xyz,cross(-q_.xyz,v_)+q_.w*v_);
   vec3 n1_;float shade_=clamp(s_.a*1.25,.10,1.);diffuseColor.rgb=eyeball(v_,n1_)*shade_*mix(1.,shade_,.4);lean_=n1_+2.*cross(q_.xyz,cross(q_.xyz,n1_)+q_.w*n1_);gloss_=.075+.25*(1.-shade_);}
  // The lower edge of a head of hair is no ledge.
  if(kind_>1.5&&kind_<2.5)lean_=normalize(vec3(lean_.x,max(lean_.y,-.12),lean_.z));
  vec4 e0=SLOT(58),w0=SLOT(59),e1=SLOT(60),w1=SLOT(61),h0=SLOT(62);
  // Two arms before a chest leave it some light from below. With less of it a dark coat had a black hole under the arm.
  shut_=(1.-.62*hides(at_,lean_,e0.xyz,w0.xyz,.046))*(1.-.62*hides(at_,lean_,e1.xyz,w1.xyz,.046))*(1.-.55*hides(at_,lean_,h0.xyz,h0.xyz+vec3(0.,.02,0.),.105)*step(at_.y,h0.y-.06));
  shut_*=mouth_;
  // Rain lies on hair and shoulders.
  float wet_=SLOT(56).w*(.36+.64*clamp(lean_.y*1.4+.25,0.,1.));if(kind_>.5&&kind_<1.5)wet_*=.35;diffuseColor.rgb*=1.-(kind_>1.5&&kind_<2.5?.55:.42)*wet_;`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(gloss_,min(gloss_,.5),wet_);')
   .replace('#include <normal_fragment_maps>',`
  // Along the strand: the way in which the picture of a lock runs from root to tip.
  {vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 a0=dFdx(on_),a1=dFdy(on_);strand_=normalize((q1*a0.x-q0*a1.x)*(a0.x*a1.y-a1.x*a0.y<0.?-1.:1.)+vec3(0.,1e-9,0.));}
  calm_=normalize((viewMatrix*vec4(vec3(sin(SLOT(52).w),0.,cos(SLOT(52).w))*calm_.x+vec3(0.,calm_.y,0.)+vec3(-cos(SLOT(52).w),0.,sin(SLOT(52).w))*calm_.z,0.)).xyz);
  {vec4 pl=SLOT(52);float s=sin(pl.w),c=cos(pl.w);vec3 n=lean_;if(!gl_FrontFacing&&(kind_<1.5&&!(cut_>.5&&kind_<.5)||kind_>2.5&&kind_<3.5))n=-n;
   normal=normalize((viewMatrix*vec4(vec3(s,0.,c)*n.x+vec3(0.,n.y,0.)+vec3(-c,0.,s)*n.z,0.)).xyz);}
  // Where a fold of an ear lies on itself the slopes cancel out. One such dot spreads to a black square in the glow.
  if(!(dot(normal,normal)>.5))normal=vec3(0.,0.,1.);if(!(dot(calm_,calm_)>.5))calm_=normal;`)
   .replace('#include <opaque_fragment>',`#include <opaque_fragment>
  if(isnan(gl_FragColor.r+gl_FragColor.g+gl_FragColor.b)||isinf(gl_FragColor.r+gl_FragColor.g+gl_FragColor.b))gl_FragColor.rgb=diffuseColor.rgb*.3;`)
   .replace('#include <lights_physical_pars_fragment>',`#include <lights_physical_pars_fragment>\n${around}\n${living}`)
   .replace('#include <lights_fragment_begin>',lamps(`lamp_(directLight.direction,directionalLight.color.g<0.?vec3(0.):directionalLight.color,directLight.color,geometryViewDir,normal,material.roughness,diffuseColor.rgb,reflectedLight);
   if(!(kind_>.5&&kind_<2.5))RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);`))
   .replace('#include <aomap_fragment>',`#include <aomap_fragment>
  // Beside a horse in the ring the light of the place does it (light/bounce.ts), and nobody sits around them.
  #ifndef PLACED_
  ${crowdLit}
  #endif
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
  // Where an arm throws its shadow on a coat, the lit sleeve and the sand beside it still shine into it. In the hall it was a hole.
  if(kind_<.5){float left_=dot(reflectedLight.directDiffuse,vec3(.33))/max(.004,dot(diffuseColor.rgb,vec3(.33)));reflectedLight.indirectDiffuse+=diffuseColor.rgb*.31831*mix(.62,0.,smoothstep(.0,.45,left_))*shut_*(1.-SLOT(54).x);}
  {float nv=clamp(dot(normal,geometryViewDir),0.,1.);
   // Skin throws light about in its hollows, wool holds it in its nap, tips of hair let it through.
   if(kind_>.5&&kind_<1.5){vec3 k=diffuseColor.rgb;reflectedLight.indirectDiffuse*=mix(vec3(1.05,.985,.95),vec3(1.02,1.,.98),deep)*mix(.40,1.,smoothstep(.05,1.,open_));reflectedLight.indirectDiffuse+=soft_(normal)*pow(1.-nv,3.5)*vec3(.026,.022,.019)*shut_;reflectedLight.indirectSpecular*=.75-.25*deep;}
   if(fuzz_>0.)reflectedLight.indirectDiffuse+=soft_(normal)*.31831*pow(1.-nv,2.6)*(diffuseColor.rgb*.75+.03)*fuzz_*shut_;
   if(kind_<.5&&gloss_>.90)reflectedLight.indirectSpecular*=.35;
   if(kind_>1.5&&kind_<2.5)reflectedLight.indirectSpecular*=.55;}`)
 }
 m.customProgramCacheKey=()=>'cast-body-31'+low
 const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});depth.onBeforeCompile=q=>dressed(q,uniforms,false);depth.customProgramCacheKey=()=>'cast-shadow-3'
 const mesh=new T.Mesh(g,m);mesh.name=who[0].toUpperCase()+who.slice(1);mesh.customDepthMaterial=depth;mesh.castShadow=mesh.receiveShadow=true;mesh.matrixAutoUpdate=false;mesh.visible=false
 // The points come from the stage, so the frustum is asked about the place.
 ;(mesh as unknown as {boundingSphere:T.Sphere}).boundingSphere=reach
 let near=false;const cost={triangles:0}
 const range=(full:boolean)=>{g.setDrawRange(full?0:pack.full.length,full?pack.full.length:pack.lite.length)}
 mesh.onBeforeRender=()=>range(near);mesh.onBeforeShadow=()=>range(false)
 g.addEventListener('dispose',()=>{gives(uniforms.colour_.value);gives(uniforms.slope_.value);depth.dispose();hairs?.geometry.dispose();(hairs?.material as T.Material|undefined)?.dispose()})
 const seen=uniforms.watch_.value as T.Vector4,rooted=!low&&grown(who),hairs=low||rooted?undefined:mane(who,pack,stage,uniforms.row_ as T.IUniform<number>);if(hairs)mesh.add(hairs)
 return {who,mesh,cost,live,uniforms,near:pack.full.length,detailed:()=>near,face:uniforms.face_.value as Float32Array,
  // What the eyes are on, in the world. Nothing holds them at `heed` 0.
  watch(x:number,y:number,z:number,heed:number){seen.set(x,y,z,heed)},
  // How each arm is held: raised, bent, across the chest, each from 0 to 1.
  sleeve(j:number,up:number,bent:number,over:number){(uniforms.lift_.value as T.Vector4[])[j].set(up,bent,over,0)},
  // How far its fingers lie one after another and how far they are spread.
  // Other clothes: up to three colours of the cloth, each with what is there instead, and for a figure of the public the one it has.
  wears(l:readonly (readonly [number,number])[]){const c=new T.Color();for(const k of [0,1,2]){const a=(uniforms.swap_.value as T.Vector4[])[k],b=(uniforms.into_.value as T.Vector4[])[k];if(l[k]){c.set(l[k][0]);a.set(c.r,c.g,c.b,1);c.set(l[k][1]);b.set(c.r,c.g,c.b,0)}else a.w=0}},
  dyes(c:readonly [number,number,number]){(uniforms.dyed_.value as T.Vector4).set(c[0],c[1],c[2],1)},
  hand(j:number,rest:number,wide:number){(uniforms.hand_.value as T.Vector2[])[j].set(rest,wide)},
  // In which row the pose lies, and how far away the person is for this lens.
  at(row:number,far:number,x:number,y:number,z:number){uniforms.row_.value=row;near=!low&&far<fine;uniforms.mane_.value=hairs||rooted?Math.max(0,Math.min(1,(8-far)/3)):0;cost.triangles=(near?pack.full.length:pack.lite.length)/3;reach.center.set(x,y+.9,z);mesh.visible=!elsewhere.has(who as Star)}}
}
export type Body=ReturnType<typeof body>
