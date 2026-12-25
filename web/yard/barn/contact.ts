// What a hand does to a coat where it lies. The coat is darker under it and
// close round it, because no light gets in there. The skin gives way a little,
// the hair behind the hand stays laid over for a while and shines another way,
// and where he did not expect a hand the skin shivers once.
import * as T from 'three'
import {V,clip} from '../../mesh'
import type {Loose} from '../loose'
import type {Hit} from './touch'

const many=14,long=18,half=many/2,{exp,min,max}=Math
type Taught={a:T.Vector4[],b:T.Vector4[],all:T.Vector4,trail:T.Vector4[],way:T.Vector4[],dent:T.Vector4[],shiver:T.Vector4,since:{value:number},press:T.Vector4,wood:T.Vector4,drag:T.Vector3,tips:T.Vector4[]}
const taught=new WeakMap<T.Material,Taught>()
// A horse has a muscle in his skin, and with it he shakes off a fly. It pulls a patch of skin as
// big as a hand forward and up, in upright folds two fingers apart that are never quite the same, and
// lets it go again. That runs once over a hand's breadth, and then a second time. Nothing
// spreads from the middle. x: how high the fold is, y: how far the skin is pulled, z: its shade.
const lasts=1.55,shiver=`uniform vec4 jerkAt_;uniform float since_;
 float sh_(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
 float sn_(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(sh_(i),sh_(i+vec3(1,0,0)),f.x),mix(sh_(i+vec3(0,1,0)),sh_(i+vec3(1,1,0)),f.x),f.y),mix(mix(sh_(i+vec3(0,0,1)),sh_(i+vec3(1,0,1)),f.x),mix(sh_(i+vec3(0,1,1)),sh_(i+vec3(1,1,1)),f.x),f.y),f.z);}
 vec4 jerk_(vec3 p){
  vec4 o=vec4(0.);
  for(int k=0;k<2;k++){
   float n=float(k),t=since_-.68*n;if(t<0.||t>.86)continue;
   // It starts beside the hand and goes on from there, the second time a little higher.
   float run=min(1.,t/.40),lives=smoothstep(0.,.045,t)*(1.-smoothstep(.30,.86,t));
   vec3 c=jerkAt_.xyz+vec3(.045+.105*run-.05*n,.055+.055*run+.03*n,0.),d=p-c;d.z*=.7;
   float r=length(d*vec3(1.,.80,1.))/.125,e=lives*exp(-r*r)*(k==0?1.:.78);if(e<.003)continue;
   // The folds stand across the pull. They lean, they fork and they end, as folds do.
   // No two are as far apart, and none is a line: it rises out of the skin and goes back into it.
   float w=sn_(p*vec3(8.,5.,8.)+n*5.),q=(p.x+.30*p.y+.085*(w-.5)+.010*sin(t*44.)*(1.-t))/mix(.044,.062,sn_(p*vec3(5.,3.,5.)+11.+n)),f=.5+.5*sin(6.2832*q);
   float b=smoothstep(.30,.78,sn_(p*vec3(17.,12.,17.)+7.+n*3.));
   o.x+=jerkAt_.w*e*.0017*f*b;o.y+=jerkAt_.w*e*.0095*sin(t*44.);o.z+=jerkAt_.w*e*.030*(1.-f)*b;
  }
  return o;
 }
`
// The brush presses. Under the wood the skin goes in by a centimetre and beside it, it comes up a little. It sticks to
// the bristles and goes along with them for a finger's breadth, until it is tight: before the brush it is pushed together
// into two folds, behind it it is smooth. When the brush lifts everything runs back and shakes once.
// press_ is where, and how deep in metres. wood_ is the way the wood lies and half its length, drag_ how far the skin has come along.
const pressing=`uniform vec4 press_,wood_;uniform vec3 drag_;
 float sunk_(vec3 p){
  vec3 d=p-press_.xyz;float q=dot(d,d);if(press_.w<.0002&&dot(drag_,drag_)<1e-8||q>.036)return 0.;
  float along=dot(d,wood_.xyz),far=length(max(vec2(abs(along)-wood_.w+.022,length(d-along*wood_.xyz)-.012),0.)),h=-press_.w*(1.-smoothstep(.004,.040,far));
  float rim=(far-.047)/.017;h+=.34*press_.w*exp(-rim*rim);
  float m=length(drag_);if(m>.0004){
   vec3 g=drag_/m;float w=abs(dot(wood_.xyz,g)),t=dot(d,g)-mix(.030,wood_.w,w*w),s=length(d-g*dot(d,g))/mix(wood_.w,.045,w*w);
   // They are not drawn with a ruler: one bends, the other ends sooner.
   t+=.006*sin(dot(d,wood_.xyz)*46.+press_.x*9.);float a=(t-.017)/.0085,b=(t-.0285)/.0075,c=(t-.041)/.0095,side=exp(-s*s*s*s);
   h+=m*side*(.64*exp(-a*a)-.30*exp(-b*b)+.38*exp(-c*c)*smoothstep(1.,.3,s));}
  return h;}
`
const four=(n:number)=>Array.from({length:n},()=>new T.Vector4())
function teach(m:Loose['material']):Taught{
 const known=taught.get(m);if(known)return known
 const own:Taught={a:four(many),b:four(many),all:new T.Vector4(0,0,0,-1),trail:four(long),way:four(long),dent:four(2),shiver:new T.Vector4(),since:{value:9},press:new T.Vector4(),wood:new T.Vector4(.6,-.8,0,.095),drag:new T.Vector3(),tips:four(5)}
 const before=m.onBeforeCompile.bind(m),key=m.customProgramCacheKey.bind(m)
 m.onBeforeCompile=(s,r)=>{
  before(s,r);Object.assign(s.uniforms,{nearA_:{value:own.a},nearB_:{value:own.b},nearAll_:{value:own.all},trail_:{value:own.trail},trailWay_:{value:own.way},dent_:{value:own.dent},jerkAt_:{value:own.shiver},since_:own.since,press_:{value:own.press},wood_:{value:own.wood},drag_:{value:own.drag},tips_:{value:own.tips}})
  s.vertexShader='uniform vec4 dent_[2];varying vec3 feltAt;\n'+shiver+pressing+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   feltAt=position;for(int i=0;i<2;i++)if(dent_[i].w>0.){vec3 d_=position-dent_[i].xyz;float q_=length(d_);transformed-=normal*dent_[i].w*(exp(-q_*q_/.0021)-.42*exp(-pow((q_-.078)/.030,2.)));}
   transformed+=normal*sunk_(position);{vec3 d_=position-press_.xyz;transformed+=drag_*exp(-dot(d_,d_)/.0072);}
   if(jerkAt_.w>.001){vec4 j_=jerk_(position);transformed+=normal*j_.x*.8+vec3(j_.y,.4*abs(j_.y),0.);}`)
  s.fragmentShader=`uniform vec4 nearA_[${many}],nearB_[${many}],nearAll_,trail_[${long}],trailWay_[${long}],tips_[5];varying vec3 feltAt;float laidOver_,against_;vec3 laidWay_;
   float fh_(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
   float fn_(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(fh_(i),fh_(i+vec3(1,0,0)),f.x),mix(fh_(i+vec3(0,1,0)),fh_(i+vec3(1,1,0)),f.x),f.y),mix(mix(fh_(i+vec3(0,0,1)),fh_(i+vec3(1,0,1)),f.x),mix(fh_(i+vec3(0,1,1)),fh_(i+vec3(1,1,1)),f.x),f.y),f.z);}
  `+shiver+pressing+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   // Where the skin is folded less light gets in, and on the back of a fold there is more of it.
   float sunkBy_=sunk_(feltAt);diffuseColor.rgb*=clamp(1.+38.*sunkBy_,.62,1.10);
   // Each finger tip makes a small hollow of its own: the skin goes in under it by two millimetres and comes up round it, and close
   // beside it, where hair and finger meet, it is dark.
   for(int i=0;i<5;i++)if(tips_[i].w>.01){vec3 d_=feltAt-tips_[i].xyz;float q_=dot(d_,d_);if(q_>.0020)continue;float r_=sqrt(q_),e_=(r_-.0215)/.0065;sunkBy_+=tips_[i].w*(-.0024*exp(-q_/.00015)+.0008*exp(-e_*e_));diffuseColor.rgb*=1.-.46*tips_[i].w*smoothstep(.0170,.0075,r_);}
   vec4 jerked_=vec4(0.);if(jerkAt_.w>.001){jerked_=jerk_(feltAt);diffuseColor.rgb*=1.-jerked_.z;}
   laidOver_=0.;against_=0.;laidWay_=vec3(0.);
   for(int i=0;i<${long};i++)if(trail_[i].w>.01){
    vec3 d_=feltAt-trail_[i].xyz;float q_=dot(d_,d_);if(q_>.0100)continue;
    float w_=trail_[i].w*(1.-smoothstep(.030,.056,sqrt(q_)+.010*(fn_(feltAt*70.)-.5)));if(w_>laidOver_){laidOver_=w_;against_=max(0.,-trailWay_[i].w)*w_;}laidWay_+=w_*trailWay_[i].xyz;}
   if(laidOver_>.01){
    // Four fingers leave four lanes, and between them the hair stands a little.
    diffuseColor.rgb*=1.-.26*against_+.10*(laidOver_-against_);
    #ifdef HIDE_RICH
     hideDye=diffuseColor.rgb;
    #endif
   }`).replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
   roughnessFactor=clamp(roughnessFactor-.06*(laidOver_-against_)+.16*against_,.2,1.);`).replace('#include <clearcoat_normal_fragment_begin>',`
   if(laidOver_>.01){
    vec3 w_=normalize(laidWay_+1e-5),p_=feltAt-w_*dot(feltAt,w_)*.86;float a_=fn_(p_*250.)-.5,b_=fn_(p_*250.+7.)-.5,c_=fn_(p_*92.+3.)-.5;
    normal=normalize(normal+laidOver_*((.20+.5*against_)*(a_*normalize(cross(normal,vec3(0.,1.,.01)))+b_*vec3(0.,1.,0.))+.16*c_*vec3(0.,1.,0.)));
   }
   if(jerkAt_.w>.001||abs(sunkBy_)>1e-6){
    // Folds of the skin over the muscle, and not waves on water.
    float h_=jerked_.x+sunkBy_;
    vec3 P_=-vViewPosition,q0=dFdx(P_),q1=dFdy(P_),r1=cross(q1,normal),r2=cross(normal,q0);float det_=dot(q0,r1);normal=normalize(abs(det_)*normal-sign(det_)*(dFdx(h_)*r1+dFdy(h_)*r2));
   }
   #include <clearcoat_normal_fragment_begin>`).replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
   material.specularColor*=1.+.10*(laidOver_-against_)-.35*against_;`).replace('vec3 totalDiffuse =',`{
    vec3 P_=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz,c_=P_-nearAll_.xyz;
    if(nearAll_.w>0.&&dot(c_,c_)<nearAll_.w*nearAll_.w){
     vec3 N_=normalize((vec4(normalize(vNormal),0.)*viewMatrix).xyz);float open_=1.,tight_=1.,shade_=1.;
     // The shadow of the sun begins two fingers beside what throws it, or it would lie in stripes on him everywhere. The first two fingers are reckoned here:
     // what stands between this place and the sun, close over the skin.
     vec3 sun_=vec3(0.);
     #if NUM_DIR_LIGHTS>0
      sun_=(vec4(directionalLights[0].direction,0.)*viewMatrix).xyz;
     #endif
     for(int i=0;i<${many};i++){
      float r_=nearA_[i].w;if(r_<=0.)continue;vec3 b_=nearB_[i].xyz-nearA_[i].xyz,p_=P_-nearA_[i].xyz;
      vec3 d_=b_*clamp(dot(p_,b_)/max(dot(b_,b_),1e-6),0.,1.)-p_;float l_=max(length(d_),1e-4),o_=min(1.,pow(r_/l_,2.6)),f_=clamp(dot(N_,d_)/l_*.62+.38,0.,1.);
      {float s_=9.;for(int k_=0;k_<2;k_++){vec3 g_=p_+sun_*(k_==0?.013:.032);s_=min(s_,length(b_*clamp(dot(g_,b_)/max(dot(b_,b_),1e-6),0.,1.)-g_)/r_);}shade_*=1.-(i<7?0.:.72)*nearB_[i].w*smoothstep(1.30,.70,s_);}
      open_*=1.-.86*nearB_[i].w*o_*f_;tight_*=1.-.90*nearB_[i].w*smoothstep(1.65,.95,l_/r_)*f_;
     }
     // Close under it it is dark and a hand's breadth away there is nothing left. The light that has gone into the hair comes
     // out again beside it, most of all from pale hair, so it is brown there or grey and never a black cloud.
     open_=mix(.30+.34*smoothstep(.02,.30,dot(diffuseColor.rgb,vec3(.3,.6,.1))),1.,open_*open_*(3.-2.*open_));tight_=mix(.16,1.,tight_);
     reflectedLight.indirectDiffuse*=open_;reflectedLight.indirectSpecular*=open_*open_;float direct_=mix(1.,open_,.35)*tight_*mix(.30,1.,shade_);reflectedLight.directDiffuse*=direct_;reflectedLight.directSpecular*=direct_;
     #ifdef USE_SHEEN
      sheenSpecularDirect*=direct_;sheenSpecularIndirect*=open_;
     #endif
    }
   }
   vec3 totalDiffuse =`)
 }
 m.customProgramCacheKey=()=>key()+'-felt';m.needsUpdate=true;taught.set(m,own);return own
}
export type Lies={at:T.Vector3,to:T.Vector3,out:T.Vector3,elbow:T.Vector3,side:1|-1,press:number,what:'flat'|'wrap'|'brush'|'body'|'fist',hit?:Hit,tips?:{rest:T.Vector3,at:T.Vector3,on:number}[]}
export type Contact=ReturnType<typeof contact>
export function contact(l:Loose){
 const own=teach(l.material),x=V(),p=V(),q=V(),was=[V(),V()],known=[false,false],lies=[0,0],gone=V(),last=V(),prior=V(),pull=V(),runs=V(),d_=V();let next=0,had=false,on=false,much=0,single=false
 for(const v of [...own.a,...own.b,...own.trail,...own.dent,...own.tips])v.set(0,0,0,0);own.shiver.w=0;own.all.w=-1;own.press.set(0,0,0,0);own.drag.set(0,0,0)
 const put=(i:number,from:T.Vector3,to:T.Vector3,r:number,k:number)=>{own.a[i].set(from.x,from.y,from.z,k>.01?r:0);own.b[i].set(to.x,to.y,to.z,k)}
 return {
  // One of the two hands, or nothing where none lies.
  lay(n:0|1,o?:Lies){
   const base=n*half
   if(!o){for(let i=0;i<half;i++)own.a[base+i].w=0;own.dent[n].w=0;if(n)for(const t of own.tips)t.w=0;known[n]=false;lies[n]=0;if(!n)on=false;return}
   const {at,to,out,side}=o,k=clip(.35+.65*o.press);x.crossVectors(out,to).multiplyScalar(side);lies[n]=1
   const point=(v:T.Vector3,a:number,b:number,c:number)=>v.copy(at).addScaledVector(to,a).addScaledVector(x,b).addScaledVector(out,c)
   if(o.what==='brush'||o.what==='body'){
    // The block and its bristles.
    const w=o.what==='body'?.042:.030;put(base,point(p,0,-.066,-.030),point(q,0,.066,-.030),w,k*.95);put(base+1,point(p,0,-.075,-.014),point(q,0,.075,-.014),w*.9,k*.6);for(let i=2;i<half-1;i++)own.a[base+i].w=0
   }else{
    const curl=o.what==='flat'?0:1,far=.112-.030*curl
    put(base,point(p,-.045,-.012,.017),point(q,.030,-.004,.017),.026,k);put(base+1,point(p,-.040,.020,.015),point(q,.018,.014,.017),.022,k*.9)
    for(let i=0;i<3;i++){const b=.022-.021*i;put(base+2+i,point(p,.036,b*.9,.010),point(q,far-.010*(i===2?1.6:0),b*1.5,.0085),.0095,k*.95)}
    put(base+5,point(p,-.012,.036,.012),point(q,.042,.062,.010),.0105,k*.9)
    // Where the fingers are known the dark goes along them, from the knuckle to the pad, and not where a hand of wax would have them.
    if(o.tips)for(let i=0;i<5;i++){const t=o.tips[i];if(i<4&&i>0)put(base+1+i,point(p,.030,.022-.021*(i-1),.012),q.copy(t.at),.0092,k*.95);else if(!i)put(base+5,point(p,-.012,.036,.012),q.copy(t.at),.0100,k*.9);else put(base+1,point(p,.024,-.036,.014),q.copy(t.at),.0088,k*.95)}
    if(n)for(let i=0;i<5;i++){const t=o.tips?.[i];if(t)own.tips[i].set(t.rest.x,t.rest.y,t.rest.z,max(0,t.on));else own.tips[i].w=0}
   }
   put(base+6,point(p,-.09,0,.03),o.elbow,.036,k*.7)
   if(o.hit&&o.what!=='fist'){
    const brush=o.what==='brush'||o.what==='body';own.dent[n].set(o.hit.rest.x,o.hit.rest.y,o.hit.rest.z,brush?0:.0062*o.press)
    if(!n){
     much=brush?o.press:0;const p=o.hit.rest;if(brush){if(on&&prior.distanceTo(p)<.12)pull.addScaledVector(d_.subVectors(p,prior),.55*o.press);own.press.x=p.x;own.press.y=p.y;own.press.z=p.z}
     prior.copy(p);on=brush&&o.press>.05
    }
    // Where it has been the hair lies as the hand went.
    if(o.press>.35){
     if(!known[n]){was[n].copy(o.hit.rest);known[n]=true}
     gone.subVectors(o.hit.rest,was[n]);const d=gone.length()
     if(d>.024){if(d<.30){own.trail[next].set(o.hit.rest.x,o.hit.rest.y,o.hit.rest.z,min(1,o.press));gone.divideScalar(d);last.copy(o.hit.lay);own.way[next].set(gone.x,gone.y,gone.z,o.hit.along??1);next=(next+1)%long}was[n].copy(o.hit.rest)}
    }else known[n]=false
   }
  },
  // It never begins again before it is over.
  // How the wood lies on the standing body, seen from the side, and how long it is.
  grain(x:number,y:number,long=.095){own.wood.set(x,y,0,long)},
  // How far the skin has come along with the brush, in metres.
  get drag(){return own.drag},
  // `once`: one pull and no second one after it.
  shiver(p:T.Vector3,much=1,once=false){if(own.since.value<lasts)return;single=once;own.shiver.set(p.x,p.y,p.z,much);own.since.value=0},
  step(dt:number){
   own.since.value=min(9,own.since.value+dt);if(single&&own.since.value>.68&&own.since.value<lasts&&own.shiver.w>0)own.shiver.w*=exp(-dt*14);if(own.since.value>=lasts)own.shiver.w=0;for(const t of own.trail)t.w*=exp(-dt/6.5)
   // The skin is tight after a centimetre and a bit. Then the bristles slide over it. It runs back like something that hangs on rubber.
   if(!on)much=0;pull.clampLength(0,.013).multiplyScalar(exp(-dt*(on?2.6:16)));own.press.w+=(.0095*much-own.press.w)*(1-exp(-dt*(much?16:9)))
   for(let k=max(1,Math.ceil(dt*120)),h=dt/k;k>0;k--){runs.addScaledVector(d_.subVectors(pull,own.drag),h*900).multiplyScalar(exp(-h*20));own.drag.addScaledVector(runs,h)}
   if(!on&&own.drag.lengthSq()<1e-8&&runs.lengthSq()<1e-6){own.drag.set(0,0,0);runs.set(0,0,0);if(own.press.w<2e-5)own.press.w=0}
   had=!!(lies[0]||lies[1]);if(!had){own.all.w=-1;return}
   p.set(0,0,0);let n=0;for(let k=0;k<2;k++)if(lies[k]){p.add(q.set(own.a[k*half].x,own.a[k*half].y,own.a[k*half].z));n++}
   p.divideScalar(n);own.all.set(p.x,p.y,p.z,.55)
  },
  dispose(){for(const v of [...own.a,...own.trail,...own.dent,...own.tips])v.w=0;own.all.w=-1;own.shiver.w=own.press.w=0;own.drag.set(0,0,0)}
 }
}
