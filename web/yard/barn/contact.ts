// What a hand does to a coat where it lies. The coat is darker under it and
// close round it, because no light gets in there. The skin gives way a little,
// the hair behind the hand stays laid over for a while and shines another way,
// and where he did not expect a hand the skin shivers once.
import * as T from 'three'
import {V,clip} from '../../mesh'
import type {Loose} from '../loose'
import type {Hit} from './touch'

const many=14,long=18,half=many/2,{exp,min,max}=Math
type Taught={a:T.Vector4[],b:T.Vector4[],all:T.Vector4,trail:T.Vector4[],way:T.Vector4[],dent:T.Vector4[],shiver:T.Vector4,clock:{value:number}}
const taught=new WeakMap<T.Material,Taught>()
const four=(n:number)=>Array.from({length:n},()=>new T.Vector4())
function teach(m:Loose['material']):Taught{
 const known=taught.get(m);if(known)return known
 const own:Taught={a:four(many),b:four(many),all:new T.Vector4(0,0,0,-1),trail:four(long),way:four(long),dent:four(2),shiver:new T.Vector4(),clock:{value:0}}
 const before=m.onBeforeCompile.bind(m),key=m.customProgramCacheKey.bind(m)
 m.onBeforeCompile=(s,r)=>{
  before(s,r);Object.assign(s.uniforms,{nearA_:{value:own.a},nearB_:{value:own.b},nearAll_:{value:own.all},trail_:{value:own.trail},trailWay_:{value:own.way},dent_:{value:own.dent},shiver_:{value:own.shiver},feltClock_:own.clock})
  s.vertexShader='uniform vec4 dent_[2];varying vec3 feltAt;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   feltAt=position;for(int i=0;i<2;i++)if(dent_[i].w>0.){vec3 d_=position-dent_[i].xyz;float q_=length(d_);transformed-=normal*dent_[i].w*(exp(-q_*q_/.0021)-.42*exp(-pow((q_-.078)/.030,2.)));}`)
  s.fragmentShader=`uniform vec4 nearA_[${many}],nearB_[${many}],nearAll_,trail_[${long}],trailWay_[${long}],shiver_;uniform float feltClock_;varying vec3 feltAt;float laidOver_,against_;vec3 laidWay_;
   float fh_(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
   float fn_(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(fh_(i),fh_(i+vec3(1,0,0)),f.x),mix(fh_(i+vec3(0,1,0)),fh_(i+vec3(1,1,0)),f.x),f.y),mix(mix(fh_(i+vec3(0,0,1)),fh_(i+vec3(1,0,1)),f.x),mix(fh_(i+vec3(0,1,1)),fh_(i+vec3(1,1,1)),f.x),f.y),f.z);}
  `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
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
   if(shiver_.w>.001){
    float r_=length(feltAt-shiver_.xyz),h_=shiver_.w*.0036*sin(r_*170.-feltClock_*62.)*exp(-r_*r_*95.);
    vec3 P_=-vViewPosition,q0=dFdx(P_),q1=dFdy(P_),r1=cross(q1,normal),r2=cross(normal,q0);float det_=dot(q0,r1);normal=normalize(abs(det_)*normal-sign(det_)*(dFdx(h_)*r1+dFdy(h_)*r2));
   }
   #include <clearcoat_normal_fragment_begin>`).replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
   material.specularColor*=1.+.10*(laidOver_-against_)-.35*against_;`).replace('vec3 totalDiffuse =',`{
    vec3 P_=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz,c_=P_-nearAll_.xyz;
    if(nearAll_.w>0.&&dot(c_,c_)<nearAll_.w*nearAll_.w){
     vec3 N_=normalize((vec4(normalize(vNormal),0.)*viewMatrix).xyz);float open_=1.,tight_=1.;
     for(int i=0;i<${many};i++){
      float r_=nearA_[i].w;if(r_<=0.)continue;vec3 b_=nearB_[i].xyz-nearA_[i].xyz,p_=P_-nearA_[i].xyz;
      vec3 d_=b_*clamp(dot(p_,b_)/max(dot(b_,b_),1e-6),0.,1.)-p_;float l_=max(length(d_),1e-4),o_=min(1.,r_*r_/(l_*l_)),f_=clamp(dot(N_,d_)/l_*.62+.38,0.,1.);
      open_*=1.-.86*nearB_[i].w*o_*f_;tight_*=1.-.90*nearB_[i].w*smoothstep(1.65,.95,l_/r_)*f_;
     }
     reflectedLight.indirectDiffuse*=open_;reflectedLight.indirectSpecular*=open_*open_;float direct_=mix(1.,open_,.35)*tight_;reflectedLight.directDiffuse*=direct_;reflectedLight.directSpecular*=direct_;
     #ifdef USE_SHEEN
      sheenSpecularDirect*=direct_;sheenSpecularIndirect*=open_;
     #endif
    }
   }
   vec3 totalDiffuse =`)
 }
 m.customProgramCacheKey=()=>key()+'-felt';m.needsUpdate=true;taught.set(m,own);return own
}
export type Lies={at:T.Vector3,to:T.Vector3,out:T.Vector3,elbow:T.Vector3,side:1|-1,press:number,what:'flat'|'wrap'|'brush'|'body'|'fist',hit?:Hit}
export type Contact=ReturnType<typeof contact>
export function contact(l:Loose){
 const own=teach(l.material),x=V(),p=V(),q=V(),was=[V(),V()],known=[false,false],lies=[0,0],gone=V(),last=V();let next=0,had=false
 for(const v of [...own.a,...own.b,...own.trail,...own.dent])v.set(0,0,0,0);own.shiver.w=0;own.all.w=-1
 const put=(i:number,from:T.Vector3,to:T.Vector3,r:number,k:number)=>{own.a[i].set(from.x,from.y,from.z,k>.01?r:0);own.b[i].set(to.x,to.y,to.z,k)}
 return {
  // One of the two hands, or nothing where none lies.
  lay(n:0|1,o?:Lies){
   const base=n*half
   if(!o){for(let i=0;i<half;i++)own.a[base+i].w=0;own.dent[n].w=0;known[n]=false;lies[n]=0;return}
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
   }
   put(base+6,point(p,-.09,0,.03),o.elbow,.036,k*.7)
   if(o.hit&&o.what!=='fist'){
    own.dent[n].set(o.hit.rest.x,o.hit.rest.y,o.hit.rest.z,.0042*o.press)
    // Where it has been the hair lies as the hand went.
    if(o.press>.35){
     if(!known[n]){was[n].copy(o.hit.rest);known[n]=true}
     gone.subVectors(o.hit.rest,was[n]);const d=gone.length()
     if(d>.024){if(d<.30){own.trail[next].set(o.hit.rest.x,o.hit.rest.y,o.hit.rest.z,min(1,o.press));gone.divideScalar(d);last.copy(o.hit.lay);own.way[next].set(gone.x,gone.y,gone.z,o.hit.along??1);next=(next+1)%long}was[n].copy(o.hit.rest)}
    }else known[n]=false
   }
  },
  shiver(p:T.Vector3,much=1){if(own.shiver.w<.12)own.shiver.set(p.x,p.y,p.z,much)},
  step(dt:number){
   own.clock.value+=dt;own.shiver.w=max(0,own.shiver.w-dt*1.7);for(const t of own.trail)t.w*=exp(-dt/6.5)
   had=!!(lies[0]||lies[1]);if(!had){own.all.w=-1;return}
   p.set(0,0,0);let n=0;for(let k=0;k<2;k++)if(lies[k]){p.add(q.set(own.a[k*half].x,own.a[k*half].y,own.a[k*half].z));n++}
   p.divideScalar(n);own.all.set(p.x,p.y,p.z,.55)
  },
  dispose(){for(const v of [...own.a,...own.trail,...own.dent])v.w=0;own.all.w=-1;own.shiver.w=0}
 }
}
