// The water that a horse throws up in the country: the wall when he lands in it, a smaller
// one from every leg of each stride, the ropes that a hoof pulls out behind it, mist, and
// the drops that fall from belly and tail when he is out again.
//
// What it looks like on photographs and in slow motion, and what is built here:
//  0 to .06 s   a hoof opens the water. A clear sheet stands around it, ahead more than behind.
//  .06 to .2    two wings run out to the sides and ahead, 4 to 8 m/s at the rim, white where
//               they took in air (foot and rim), clear between. Holes open in them.
//  .2 to .45    only the seams between the holes are left: ropes and fingers that point where
//               they fly. The rim is at its highest, boots to shoulders of the rider.
//  .45 to 1.1   ropes are drops, 3 mm to 4 cm. They rain down, the finest hang as mist.
//
// Everything is closed in time and follows from the steps of the ride alone (where, when, how
// fast, how long he was in the air before), so a jump in a replay shows the same water.
//
// It is drawn into the finished picture, like the rain (web/light/rain.ts) and through the same
// door: gathering the frames takes a drop that flies for noise and leaves a tenth of it. That
// is why there was next to nothing to see before.
import * as T from 'three'
import {groundAt,type Course} from '../../content/courses'
import {waterAt} from '../../content/country'
import {clip,rand} from '../mesh'
import type {Impression} from '../footing'
import type {Fall,Lens} from '../light/rain'
import {relief} from '../wild-relief'

export const slots=16,lasts=186
// kind 0: a hoof comes down, 1: it tears itself out, 2: a wet horse drips on dry land.
// u: speed that the water leaves with, carry: how much of his speed it takes along, m/s.
// mass: 1 is a foreleg at a landing. side: 1 for a right leg. opens: seconds that a sheet is fed.
export type Cast={tick:number,x:number,v:number,y:number,dir:number,speed:number,u:number,carry:number,mass:number,side:number,seed:number,kind:0|1|2,opens:number,life:number,landing:boolean}
const smooth=(a:number,b:number,x:number)=>{const t=clip((x-a)/(b-a));return t*t*(3-2*t)}
const depthAt=(c:Course,x:number,v:number)=>(waterAt(c,x,v)??-1e3)-groundAt(c,x,v)
// Did this foot come down out of a jump? Then how long he was in the air, how hard he comes
// down and how fast he came. The ride marks one foreleg only, and with the pace that he has
// left afterwards, so it is read from the steps: the last hoof before that left the ground.
export function flightOf(c:Course,all:readonly Impression[],i:number){
 const m=all[i];if(m.limb%2===0)return
 let from:Impression|undefined,first=m
 for(let j=i-1;j>=0&&j>i-9;j--){const o=all[j];if(m.tick-o.tick<14&&o.limb%2){first=o;continue}if(o.off!==undefined&&o.off<m.tick&&(!from||o.off>from.off!))from=o}
 if(!from)return
 const t=(first.tick-from.off!)/120;if(t<.33||t>1.6)return
 return {t,fall:Math.min(8,Math.max(1.5,1+4.905*t+(groundAt(c,from.x,from.v)-groundAt(c,m.x,m.v))/t)),speed:Math.max(m.speed,first.speed)}
}
// Everything that is in the air at this tick, the sheets first.
export function castsOf(c:Course,all:readonly Impression[],tick:number):Cast[]{
 const out:Cast[]=[];if(!c.land)return out
 let end=all.length;while(end&&all[end-1].tick>tick)end--
 for(let i=end-1;i>=0&&tick-all[i].tick<lasts+110;i--){
  const m=all[i],deep=depthAt(c,m.x,m.v),pool=smooth(.012,.10,deep),S=Math.max(0,m.speed),hind=m.limb%2===0,seed=rand(Math.imul(m.tick*13+m.limb*7+3,2654435761))
  seed();const own=seed(),side=m.limb<2?-1:1,put=(o:Partial<Cast>)=>{
   const all_={tick:m.tick,x:m.x,v:m.v,y:0,dir:m.dir,speed:S,u:0,carry:0,mass:0,side,seed:own,kind:0 as const,opens:.06,life:1,landing:false,...o}
   const age=(tick-all_.tick)/120;if(age>=0&&age<all_.life&&all_.mass>.02)out.push(all_)
  }
  if(pool>0){
   const y=waterAt(c,m.x,m.v)!
   let jump=flightOf(c,all,i)
   // The hind legs land in the water that the forelegs have opened, with all his weight behind them.
   if(hind)for(let j=i-1;j>=0&&m.tick-all[j].tick<75&&!jump;j--)jump=flightOf(c,all,j)
   if(jump){
    const u=8.2*(1-Math.exp(-1.2*Math.hypot(.5*jump.speed,jump.fall)/5.4))*(hind?.84:1)
    put({y,u:u*(.6+.4*pool),carry:.36*jump.speed,mass:(hind?.72:1)*pool*clip(u/4.6),opens:.115,life:Math.min(lasts/120,.62+.17*u),landing:true})
   }else{
    const go=clip((S-.7)/8.3),u=.85+.37*S
    put({y,u:u*(.55+.45*pool),carry:.30*S,mass:.44*go**1.15*pool*(hind?1:.86),opens:.07,life:.42+.17*u})
   }
   // What the hoof pulls after it when it leaves, up and back.
   if(m.off!==undefined&&S>2.2){const u=.4+.36*S;put({tick:m.off,y,u:u*(.55+.45*pool),carry:.05*S,mass:.17*clip((S-1.5)/7)*pool*(hind?1:.6),kind:1,dir:m.releaseDir??m.dir,opens:.09,life:.42+.19*u,seed:(own*7.31)%1})}
  }else{
   // On dry land again: how long ago was the last foot in the water, and how deep?
   let since=Infinity;for(let j=i-1;j>=0&&m.tick-all[j].tick<620;j--)if(depthAt(c,all[j].x,all[j].v)>.03){since=(m.tick-all[j].tick)/120;break}
   if(since<5)put({y:groundAt(c,m.x,m.v)+.03,mass:.13*Math.exp(-since/1.9),kind:2,opens:.4,life:1})
  }
 }
 return out.sort((a,b)=>Number(a.kind>0)-Number(b.kind>0)||b.tick-a.tick||a.side-b.side)
}
// How many drops and lobes of mist a cast has. They never change while it flies.
export const share=(q:Cast,low:boolean)=>({drops:Math.round(q.mass*(q.kind===2?900:1450)*(low?.24:1)),mist:q.kind?0:Math.round((q.landing?7:4.5)*q.mass*(low?.5:1))})
export const limit={high:9000,low:2200},grid=(low:boolean):[number,number]=>low?[22,6]:[44,9]
// What is drawn now, within the limits: the oldest gives way.
export function listed(all:readonly Cast[],low:boolean){
 const kept:Cast[]=[];let drops=0
 for(const q of [...all].sort((a,b)=>b.tick-a.tick)){const n=share(q,low).drops;if(kept.length<slots&&drops+n<=(low?limit.low:limit.high)){kept.push(q);drops+=n}}
 const on=all.filter(q=>kept.includes(q)),sheets=on.filter(q=>q.kind===0).length*2,[a,b]=grid(low),mist=on.reduce((n,q)=>n+share(q,low).mist,0)
 return {on,drops,mist,sheets,triangles:drops*2+mist*2+sheets*a*b*2,draws:Number(on.length>0)*2+Number(mist>0)}
}
// Where water is that left at angle a (0 ahead, 1 behind him) and at part b of the time that
// the sheet was fed, w=1 to the right. The same sum as `way` in the shader: along his way, to
// the right and up, in metres from the hoof. n is the noise that makes the fingers.
export const drag=1.7
export function way(q:Cast,a:number,b:number,w:number,t:number,n=.9){
 const phi=q.kind===1?2.25+1.75*a:.12+2.38*a,s=Math.sin(phi),c=Math.cos(phi),lag=1-.56*b,g=(q.kind===1||w===q.side?1:.68)*n*lag
 const H=q.u*(q.kind===1?.55:.46+.56*s)*g,V=q.u*(q.kind===1?1.02:.60+.56*s)*g,age=Math.max(0,t-b*q.opens),e=(1-Math.exp(-drag*age))/drag
 return {along:(c*H+q.carry*(1-.3*a)*lag)*e+q.carry*Math.min(t,b*q.opens),right:(q.kind===1?s:w*s)*H*e,up:V*e-9.81*(age-e)/drag}
}

const common=`
 #define SLOTS ${slots}
 uniform vec4 castA[SLOTS],castB[SLOTS],castC[SLOTS],castD[SLOTS];
 uniform vec3 sun,key,air,tint;uniform float fill,haze,shutter;uniform vec4 box;uniform sampler2D chart;
 vec4 h4(vec2 p){vec4 q=fract(vec4(p.xyxy)*vec4(.1031,.1030,.0973,.1099));q+=dot(q,q.wzxy+33.33);return fract((q.xxyz+q.yzzw)*q.zywx);}
 float n1(float x,float s){float i=floor(x),f=x-i;f=f*f*(3.-2.*f);return mix(h4(vec2(i,s)).x,h4(vec2(i+1.,s)).x,f);}
 // How much of the sun comes through the trees here.
 float openAt(vec2 q){vec2 uv=(q-box.xy)/box.zw;return uv.x>0.&&uv.y>0.&&uv.x<1.&&uv.y<1.?textureLod(chart,uv,0.).b:1.;}
 // A = place and seconds, B = way he goes, carry, u. C = mass, side, seed, kind. D = opens, life, landing.
 // k is the drag of what flies, own a speed of its own on top.
 vec3 way(int i,float a,float b,float w,float t,float k,float own,vec3 stray,out vec3 fly){
  vec4 B=castB[i],C=castC[i],D=castD[i];bool tail=C.w>.5;
  float phi=tail?2.25+1.75*a:.12+2.38*a,s=sin(phi),c=cos(phi),lag=1.-.56*b;
  float n=(.60+.52*n1(a*5.+3.,C.z*51.+w)+.30*n1(a*15.,C.z*83.+w*2.)+.16*n1(a*41.,C.z*37.+w*3.))*own;
  float g=(tail||w*C.y>0.?1.:.68)*n*lag,H=B.w*(tail?.55:.46+.56*s)*g,V=B.w*(tail?1.02:.60+.56*s)*g;
  float fed=min(t,b*D.x),age=t-fed,l=exp(-k*age),e=(1.-l)/k;
  vec3 f=vec3(B.x,0.,B.y),r=vec3(-B.y,0.,B.x),v=f*(c*H+B.z*(1.-.3*a)*lag)+r*((tail?s:w*s)*H)+vec3(0.,V,0.)+stray*B.w;
  fly=v*l;fly.y-=9.81*e;
  vec3 p=v*e;p.y-=9.81*(age-e)/k;
  // The hole grows while it is fed, and the hoof goes on in it.
  return p+f*(B.z*fed+c*(.05+.5*fed))+r*((tail?s:w*s)*(.05+.7*fed));
 }
 // A cloud of drops sends the light on: most of it ahead, the rest to all sides.
 float ahead(vec3 eye){float d=max(0.,dot(eye,sun));return .42*d*d+1.5*pow(d,9.);}`
const tail=`
 uniform sampler2D depthMap;uniform vec2 frame;uniform vec4 clipZ;
 float behind(){return clipZ.x/(texture2D(depthMap,gl_FragCoord.xy/frame).x*2.-1.+clipZ.y);}`
// ---- sheets
const sheetVertex=`${common}
 varying vec3 at_,n_;varying vec4 of_;varying vec3 ab_;varying float open_;
 void main(){
  int i=gl_InstanceID/2;float w=float(gl_InstanceID-2*i)*2.-1.;vec4 A=castA[i],D=castD[i];float t=A.w;
  at_=n_=ab_=vec3(0.);of_=vec4(0.);open_=1.;
  if(t<0.||t>D.y||castC[i].w>.5||castC[i].x<.05){gl_Position=vec4(2.,2.,2.,1.);return;}
  float a=position.x,b=position.y;vec3 no=vec3(0.),fly,x,y;
  vec3 p=way(i,a,b,w,t,${drag},1.,no,fly);
  vec3 pa=way(i,a+.02,b,w,t,${drag},1.,no,x)-p,pb=p-way(i,a,b+.04,w,t,${drag},1.,no,y);
  n_=normalize(cross(pa,pb)*w+vec3(0.,1e-5,0.));ab_=vec3(a*w,b,length(pa)*50.);
  // Its foot opens like a bowl, and what has fallen back is gone.
  of_=vec4(p.y,t,castC[i].x,castC[i].z);at_=A.xyz+p;open_=openAt(at_.xz);
  gl_Position=projectionMatrix*viewMatrix*vec4(at_,1.);
 }`
const heavens=`
 uniform sampler2D plate;uniform float azimuth,bias,gain;
 vec3 heavens(vec3 d){
  #ifdef SKY
  float t=clamp(asin(clamp(d.y,0.,1.))/1.5707963,0.,1.),e=t/(bias*(1.-t)+1.),u=fract((atan(d.z,d.x)-azimuth)/6.2831853);vec3 x=min(pow(textureLod(plate,vec2(u,max(.004,e)),2.).rgb,vec3(2.2)),.985);return x/(1.-x)*gain;
  #else
  return air;
  #endif
 }`
const sheetFragment=`${common}${tail}${heavens}
 uniform sampler2D laceMap;varying vec3 at_,n_;varying vec4 of_;varying vec3 ab_;varying float open_;
 void main(){
  if(of_.x<-.01)discard;
  float t=of_.y,b=ab_.y,seed=of_.w*13.7;vec3 eye=at_-cameraPosition;float far=length(eye);eye/=far;
  // The seams between holes. Along the flight they are drawn out, so the pattern is squeezed there.
  vec2 q=vec2(ab_.x*1.55+seed,b*(.34+.12*of_.z)+seed*.7);
  q.x+=.035*(texture2D(laceMap,q*1.7).b-.5);
  float net=texture2D(laceMap,q).r,fine=texture2D(laceMap,q*vec2(2.7,2.1)+.37).r,cloud=texture2D(laceMap,q*.6+.21).b,grain=texture2D(laceMap,q*vec2(7.3,3.7)).r;
  float h=net*.62+fine*.34+cloud*.30+grain*.10;
  // It holds for a moment, then holes open from the rim down until only ropes are left.
  float torn=smoothstep(.015,.40,t),need=.10+1.02*torn+.30*(1.-b)*torn*(1.-torn)*2.-.20*b*(1.-smoothstep(.1,.35,t));
  float soft=max(.045,fwidth(h)*1.2),body=smoothstep(need-soft,need+soft,h);
  float edge=1.-smoothstep(need,need+.20,h);
  // White: at the foot, at the rim, in the thick seams, and more with every hole that opens.
  float white=clamp(.16+.62*smoothstep(.02,.22,t)+.50*edge*smoothstep(.02,.1,t)+.45*smoothstep(.55,.95,fine+.35*cloud)+.4*smoothstep(.16,.0,b)-.25*smoothstep(.5,.2,h),0.,1.);
  vec3 n=normalize(n_);vec2 bump=vec2(dFdx(h),dFdy(h));n=normalize(n+.9*(texture2D(laceMap,q*2.3).rgb-.45)*vec3(1.,.5,1.));if(dot(n,eye)>0.)n=-n;
  float c=max(.03,-dot(n,eye)),f=.02+.98*pow(1.-c,5.);vec3 r=reflect(eye,n);
  vec3 sky=r.y>0.?heavens(r):mix(air,tint*.10,smoothstep(0.,-.5,r.y));
  float on=ahead(eye);vec3 lit=(key*open_*(.30+.40*max(0.,dot(n,sun))+on)+fill)*.3183;
  vec3 foam=mix(vec3(.80,.82,.83),tint,.18)*lit;
  // Between the seams one sees through it, a little darker and in the colour of this water.
  float film=(1.-white)*(.13+.22*smoothstep(.2,.7,h));
  float shine=pow(max(0.,dot(n,normalize(sun-eye))),180.)*7.;
  float cover=clamp(white*.90+film,0.,1.)*body;
  vec3 col=(foam*white*.90+tint*lit*.55*film)*body+body*(sky*f*(1.-.7*white)+key*open_*shine*.10*(1.-.6*white));
  float fade=smoothstep(.45,1.5,far)*smoothstep(-.01,.05,of_.x)*smoothstep(-.02,.05,behind()-(gl_FragCoord.w>0.?1./gl_FragCoord.w:0.))*(1.-smoothstep(.50,.80,t))*smoothstep(0.,.02,t);
  col*=fade;cover*=fade;if(cover+max(col.g,0.)<.004)discard;
  float veil=1.-exp(-pow(haze*far,2.));gl_FragColor=vec4(mix(col,air*cover,veil),cover);
 }`
// ---- ropes and drops
const dropVertex=`${common}
 uniform float upto[SLOTS];uniform vec2 frame;uniform vec3 pace,lens;
 varying vec2 on_;varying vec4 tell_;varying float far_,open_,ahead_;varying vec2 up_;
 void main(){
  gl_Position=vec4(2.,2.,2.,1.);on_=vec2(0.);tell_=vec4(0.);far_=1.;open_=1.;ahead_=0.;up_=vec2(0.,1.);
  int i=0;float id=float(gl_InstanceID),from=0.;
  for(int k=0;k<SLOTS;k++){if(id<upto[k]){i=k;break;}from=upto[k];}
  float j=id-from;vec4 A=castA[i],B=castB[i],C=castC[i],D=castD[i];float t=A.w;if(t<0.||t>D.y)return;
  vec4 r=h4(vec2(j+.5,C.z*517.3)),q=h4(vec2(j+91.7,C.z*331.9+7.)),z=h4(vec2(j+13.1,C.z*733.7+3.));
  // Most are small. A few are lumps of three and four centimetres.
  float size=.0030+.0085*r.z*r.z*r.z+.030*pow(r.z,26.),k=mix(2.5,.75,smoothstep(.003,.016,size)),rope=0.;vec3 fly,p;
  if(C.w>1.5){
   // From belly, girth, tail and legs of a horse that goes on.
   float late=r.x*D.x,age=t-late;if(age<0.)return;
   vec3 f=vec3(B.x,0.,B.y),s=vec3(-B.y,0.,B.x);float high=q.x<.55?.86+.16*q.y:q.x<.75?1.25-.8*q.y:.15+.6*q.y,where=q.x<.55?-.75+1.35*r.w:q.x<.75?-1.25-.2*r.w:(r.w<.5?-.85:.45)+.25*z.x;
   float S=castD[i].w;fly=f*S*.86;fly.y=-9.81*age;p=f*(where+S*late+S*.86*age)+s*(z.y-.5)*.5;p.y=high-4.905*age*age;if(p.y<0.)return;size=.0022+.0036*r.z*r.z;
  }else{
   float w=r.y<.66?C.y:-C.y,b=pow(q.x,1.3),own=.52+.62*q.y+.62*pow(q.z,5.);
   // Drops come loose from the rim at once and from the sheet as it tears.
   float loose=b*D.x+(q.w<.30?.0:.03+.26*z.w*z.w+.05*b);if(t<loose)return;
   p=way(i,r.x,b,w,t,k,own,(z.xyz-.5)*vec3(.62,.44,.62),fly);if(p.y<-.004)return;
   rope=step(.74,q.w)*(1.-smoothstep(.22,.52,t))*(.05+.17*z.x)*min(1.,C.x*1.6);if(rope>0.)size=.007+.011*r.z;
   float lands=smoothstep(D.y,D.y-.08,t);size*=lands;
  }
  vec3 P=A.xyz+p,v=normalize(fly+1e-5),half_=(fly-pace)*shutter*.5+v*rope*.5;
  vec4 a=viewMatrix*vec4(P-half_,1.),e=viewMatrix*vec4(P+half_,1.);float zed=-.5*(a.z+e.z);if(min(-a.z,-e.z)<.30)return;
  vec4 pa=projectionMatrix*a,pe=projectionMatrix*e;vec2 from_=pa.xy/pa.w*.5*frame,to=pe.xy/pe.w*.5*frame,d=to-from_;float l=length(d);d=l>.01?d/l:vec2(0.,1.);
  float wide=size*projectionMatrix[1][1]*.5*frame.y/zed,blur=2.*min(abs(lens.y*(1./lens.x-1./zed)),lens.z),W=sqrt(wide*wide+blur*blur*.5+1.1);
  vec2 at=mix(from_-d*W*.5,to+d*W*.5,position.y)+vec2(-d.y,d.x)*position.x*W*.5;
  gl_Position=vec4(at/frame*2.,0.,1.);on_=vec2(position.x,position.y*2.-1.);far_=zed;up_=vec2(d.x,d.y);
  // What the pixel cannot hold becomes thinner, not smaller. A streak shares its light over its length.
  float still=(wide+rope*wide/size)/(l+wide+.001);
  tell_=vec4(min(1.,1.5*wide/W)*mix(1.,clamp(still*1.35,.34,1.),smoothstep(1.,6.,l))*smoothstep(.45,1.3,zed),wide,r.w,rope>0.?1.:0.);
  open_=openAt(P.xz);ahead_=ahead(normalize(P-cameraPosition));
 }`
const dropFragment=`${common}${tail}
 uniform sampler2D laceMap;varying vec2 on_;varying vec4 tell_;varying float far_,open_,ahead_;varying vec2 up_;
 void main(){
  float d=tell_.w>.5?on_.x*on_.x*mix(1.,2.6,abs(texture2D(laceMap,vec2(tell_.z*7.,on_.y*.05+tell_.z)).r))+pow(abs(on_.y),4.):dot(on_*vec2(1.,1.),on_)*.5+.5*on_.x*on_.x+.5*pow(abs(on_.y),5.);
  float a=(1.-smoothstep(.35,1.,d))*tell_.x*smoothstep(-.03,.03,behind()-far_);if(a<.006)discard;
  // Each drop is a lens: the sky stands at its foot, the ground at its top, the sun is one point in it.
  float y=on_.y*up_.y+on_.x*up_.x,big=smoothstep(2.,6.,tell_.y);
  vec3 white=vec3(.86,.88,.89)*(key*open_*(.38+1.1*ahead_)+fill*1.1)*.3183,clear=mix(air*.95+key*open_*.03,tint*(key*open_*.10+fill*.3)*.3183,smoothstep(-.5,.7,y));
  vec3 col=mix(mix(white,air,.22),mix(clear,white,.42),big);
  float spot=smoothstep(.55,.0,length(on_-vec2(.30,.35)))*(.35+.65*fract(tell_.z*17.));col+=key*open_*spot*mix(.10,.55,big)*(.5+ahead_);
  float veil=1.-exp(-pow(haze*far_,2.));col=mix(col,air,veil);gl_FragColor=vec4(col*a,a);
 }`
// ---- mist
const mistVertex=`${common}
 uniform float mists[SLOTS];uniform vec2 gust;varying vec2 on_;varying vec4 tell_;varying float far_,open_;varying vec3 eye_;
 void main(){
  gl_Position=vec4(2.,2.,2.,1.);on_=vec2(0.);tell_=vec4(0.);far_=1.;open_=1.;eye_=vec3(0.);
  int i=0;float id=float(gl_InstanceID),from=0.;for(int k=0;k<SLOTS;k++){if(id<mists[k]){i=k;break;}from=mists[k];}
  float j=id-from,t=castA[i].w;vec4 C=castC[i],D=castD[i],r=h4(vec2(j+.5,C.z*211.));if(t<0.||t>D.y||C.w>.5)return;
  vec3 fly,p=way(i,.15+.8*r.x,.25,j-2.*floor(j*.5)<.5?C.y:-C.y,t,3.1,.62+.3*r.y,vec3(0.),fly);
  float R=(.13+.62*sqrt(t)*(.7+.6*r.z))*(.6+.4*D.z);p.y=max(p.y+.25*t,R*.35);p.xz+=gust*t*.5;
  vec3 P=castA[i].xyz+p;vec4 e=viewMatrix*vec4(P,1.);far_=-e.z;if(far_<1.1)return;
  e.xy+=position.xy*R*vec2(1.,.86);gl_Position=projectionMatrix*e;on_=position.xy;eye_=normalize(P-cameraPosition);open_=openAt(P.xz);
  float age=t/D.y;tell_=vec4(.17*min(1.,.35+C.x)*smoothstep(0.,.10,t)*(1.-age)*(1.-age)*smoothstep(1.1,2.8,far_),r.w,R,t);
 }`
const mistFragment=`${common}${tail}
 uniform sampler2D laceMap;varying vec2 on_;varying vec4 tell_;varying float far_,open_;varying vec3 eye_;
 void main(){
  float d=dot(on_,on_);if(d>1.)discard;
  vec2 q=on_*tell_.z*.55+tell_.y*9.;float n=texture2D(laceMap,q*.5).b*.6+texture2D(laceMap,q*1.7+tell_.w*.05).b*.4;
  float a=tell_.x*(1.-d)*(1.-d)*smoothstep(.22,.75,n)*1.6*smoothstep(0.,.55,behind()-far_);if(a<.003)discard;
  vec3 col=vec3(.80,.82,.84)*(key*open_*(.40+ahead(eye_))+fill)*.3183;
  // The bow stands 42 degrees around the point opposite the sun, red outside.
  float bow=acos(clamp(dot(eye_,-sun),-1.,1.))*57.29578;vec3 x=(vec3(bow)-vec3(42.2,41.1,39.9))/vec3(1.2,1.1,1.2);col+=key*open_*.16*exp(-x*x)*smoothstep(.9,.35,sun.y);
  float veil=1.-exp(-pow(haze*far_,2.));gl_FragColor=vec4(mix(col,air,veil)*a,a);
 }`

type Ride={contacts?:Impression[]}
export function plunging(scene:T.Scene,c:Course,low:boolean,light:T.DirectionalLight){
 const river=(scene.getObjectByName('Living water') as T.Mesh<T.BufferGeometry,T.ShaderMaterial>|undefined)?.material
 if(!c.land||!river)return
 const u=river.uniforms,w=relief(c)!.b.water,shallow=new T.Color(w.shallow),mud=new T.Color(.205,.142,.080),bright=(q:T.Color)=>q.multiplyScalar(1/Math.max(q.r,q.g,q.b))
 // Thick water has the colour of this river, and the darker its bed the more of its mud.
 const tint=bright(shallow).lerp(bright(mud),.62*clip((.85-w.clear)/.3)).lerp(new T.Color(1,1,1),.34)
 const four=()=>Array.from({length:slots},()=>new T.Vector4(0,0,0,-1))
 const shared={castA:{value:four()},castB:{value:four()},castC:{value:four()},castD:{value:four()},upto:{value:new Float32Array(slots)},mists:{value:new Float32Array(slots)},
  sun:u.sun,key:{value:new T.Vector3()},air:u.air,fill:u.fill,haze:u.haze,box:u.box,chart:u.chart,laceMap:u.laceMap,plate:u.plate,azimuth:u.azimuth,bias:u.bias,gain:u.gain,gust:{value:new T.Vector2()},
  tint:{value:new T.Vector3(tint.r,tint.g,tint.b)},shutter:{value:1/110},depthMap:{value:null as T.Texture|null},frame:{value:new T.Vector2(1,1)},clipZ:{value:new T.Vector4()},pace:{value:new T.Vector3()},lens:{value:new T.Vector3(5,0,16)}}
 const make=(name:string,vertexShader:string,fragmentShader:string)=>new T.ShaderMaterial({name,vertexShader,fragmentShader,uniforms:shared,defines:river.defines?.SKY!==undefined?{SKY:''}:{},transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,
  // The alpha of the picture says where the pair is. Water leaves it alone.
  blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor})
 const world=new T.Scene(),add=(g:T.InstancedBufferGeometry,m:T.ShaderMaterial,order:number)=>{const o=new T.Mesh(g,m);o.name=m.name;o.frustumCulled=false;o.renderOrder=order;world.add(o);return o}
 const [na,nb]=grid(low),sheet=new T.InstancedBufferGeometry(),p:number[]=[],index:number[]=[]
 for(let j=0;j<=nb;j++)for(let i=0;i<=na;i++){p.push(i/na,j/nb,0);if(i&&j){const k=j*(na+1)+i;index.push(k-na-2,k-na-1,k-1,k-1,k-na-1,k)}}
 sheet.setAttribute('position',new T.Float32BufferAttribute(p,3));sheet.setIndex(index)
 const card=(y0:number)=>{const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,y0,0,1,y0,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,1,3,2]);return g}
 const fogs=add(card(-1),make('Mist of a splash',mistVertex,mistFragment),1),wings=add(sheet,make('Sheets of water',sheetVertex,sheetFragment),2),drops=add(card(0),make('Drops of a splash',dropVertex,dropFragment),3)
 const all=[fogs,wings,drops],count=(o:T.Mesh,n:number)=>{(o.geometry as T.InstancedBufferGeometry).instanceCount=n;o.visible=n>0}
 let live=false,drawn=false,inner:Fall|undefined,wet=0
 const mine:Fall={
  taste:new T.Vector3(),glass:new T.Vector4(),
  // The first picture stands behind the loading screen and draws all of it, so that no shader is made during the ride.
  falling:()=>!drawn||live||!!inner?.falling(),
  draw(r,eye,to,depth,lens:Lens){
   if(live||!drawn){
    const e=eye.projectionMatrix.elements
    if(!drawn)for(const o of all)count(o,1)
    shared.depthMap.value=depth;shared.clipZ.value.set(e[14],e[10],0,0);shared.frame.value.set(to.width,to.height);shared.lens.value.set(lens.focus,lens.strength,lens.widest)
    const clears=r.autoClear;r.autoClear=false
    try{r.setRenderTarget(to);r.render(world,eye)}finally{r.autoClear=clears}
    if(!drawn&&!live)for(const o of all)count(o,0)
    drawn=true
   }
   if(inner?.falling())inner.draw(r,eye,to,depth,lens)
   // Whoever wants a calm picture has no water on the lens.
   if(lens.calm&&!inner?.glass.x)mine.glass.x=0
  }
 }
 return {world,shared,update(s:Float32Array,cam:number,run?:object){
  if(scene.userData.fall!==mine){inner=scene.userData.fall as Fall|undefined;scene.userData.fall=mine}
  const found=castsOf(c,(run as Ride|undefined)?.contacts??[],s[0]),{on,drops:n,mist,sheets}=listed(found,low)
  live=on.length>0;wet=0
  let a=0,b=0
  for(let i=0;i<slots;i++){
   const q=on[i],A=shared.castA.value[i];if(!q){A.w=-1;shared.upto.value[i]=a;shared.mists.value[i]=b;continue}
   const k=share(q,low),age=(s[0]-q.tick)/120
   A.set(q.x,q.y,-q.v,age);shared.castB.value[i].set(Math.sin(q.dir),-Math.cos(q.dir),q.carry,q.u);shared.castC.value[i].set(q.mass,q.side,q.seed,q.kind);shared.castD.value[i].set(q.opens,q.life,Number(q.landing),q.speed)
   shared.upto.value[i]=a+=k.drops;shared.mists.value[i]=b+=k.mist
   // Behind him the lens rides into what the landing threw up, half a second later.
   if(q.landing&&q.mass>.4)wet=Math.max(wet,smooth(.42,.62,age)*(1-smooth(.95,1.5,age))*Math.min(1,q.mass))
  }
  count(drops,n);count(fogs,mist);count(wings,sheets)
  shared.key.value.set(light.color.r,light.color.g,light.color.b).multiplyScalar(light.intensity)
  const v=cam===9?0:s[4];shared.pace.value.set(v*Math.sin(s[3]),0,-v*Math.cos(s[3]))
  const wind=u.breath?.value as T.Vector4|undefined;if(wind)shared.gust.value.set(wind.x,wind.y)
  const rain=inner?.glass
  if(rain&&rain.x>=wet*.5||low||cam!==0||!wet)mine.glass.copy(rain??new T.Vector4(0,0,0,cam))
  // They run down fast and lean back with the wind of the ride.
  else mine.glass.set(.62*wet,s[0]/120*5,2,cam+31)
 },dispose(){for(const o of all){o.geometry.dispose();(o.material as T.Material).dispose()}if(scene.userData.fall===mine)delete scene.userData.fall}}
}
