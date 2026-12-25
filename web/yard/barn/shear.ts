// The winter coat, and what the clippers have taken of it. One picture for the whole
// horse keeps, every three millimetres, how much is off on this place and how evenly.
// The shader makes long hair of the rest: locks a finger long that lie over each other,
// hang over the edge of a band and throw a shadow on the short hair beside it.
import * as T from 'three'
import {clip,rand} from '../../mesh'
import type {Loose} from '../loose'
import {toLine} from '../../horse/shorn'

const left=-1.08,top=2.26,wide=2.70,fine=3e-3,W=Math.round(wide/fine),H=Math.round(top/fine)
export const blade=.056                              // half of what it takes in one go, in metres
type Taught={cutMap:{value:T.Texture},winter:{value:T.Vector4},twitch:{value:T.Vector4},clock:{value:number}}
const taught=new WeakMap<T.Material,Taught>()
let none:T.DataTexture|undefined
const clean=()=>{if(!none){none=new T.DataTexture(new Uint8Array([0,0,0,0]),1,1,T.RGBAFormat);none.needsUpdate=true}return none}
// winter: how long the coat is in metres, how strong the chalk is, which style, and 1 while it is on.
function dressed(material:Loose['material']):Taught{
 const known=taught.get(material);if(known)return known
 const before=material.onBeforeCompile.bind(material),key=material.customProgramCacheKey.bind(material)
 const own:Taught={cutMap:{value:clean()},winter:{value:new T.Vector4(0,0,0,0)},twitch:{value:new T.Vector4(0,0,0,0)},clock:{value:0}}
 material.onBeforeCompile=(s,q)=>{
  before(s,q);Object.assign(s.uniforms,{cutMap:own.cutMap,winter_:own.winter,twitch_:own.twitch,clock_:own.clock})
  const pars=`uniform sampler2D cutMap;uniform vec4 winter_,twitch_;uniform float clock_;float long_=1.,step_,comb_,lock_,shade_h_;
   vec2 cutAt(vec2 p,float side){vec4 c=texture2D(cutMap,vec2((p.x+1.08)/2.70,p.y/2.26));return side<.5?c.rg:c.ba;}
   // Locks: noise drawn out along the lay of the hair, a finger long, at two widths.
   vec2 locks_(vec2 at,vec2 way,vec2 ux,vec2 uy){
    float a=0.,b=0.;
    for(int k=-6;k<=6;k++){float t=float(k),w=1.-abs(t)*.13;a+=w*textureGrad(strands,at*9.+way*t*.0126,ux*9.,uy*9.).r;b+=w*textureGrad(strands,at*3.6+way*t*.0080+.37,ux*3.6,uy*3.6).r;}
    return vec2(a,b)/7.54-.5;}
  `
  // After the coat's own noise has been declared, which the locks are drawn from.
  const has='uniform sampler2D pigmentMap,formMap,strands;'
  s.fragmentShader=s.fragmentShader.replace(has,has+pars).replace('#include <color_fragment>',`#include <color_fragment>
   if(winter_.w>.5){
    vec3 gx_=dFdx(R),gy_=dFdy(R),n_=abs(normalize(cross(gx_,gy_)+1e-12));vec2 at_,way_,ux_,uy_;
    if(n_.z>.42){at_=R.xy;way_=layAt.xy;ux_=gx_.xy;uy_=gy_.xy;}else if(n_.y>n_.x){at_=R.xz+.37;way_=layAt.xz;ux_=gx_.xz;uy_=gy_.xz;}else{at_=R.zy+.71;way_=layAt.zy;ux_=gx_.zy;uy_=gy_.zy;}
    way_=normalize(way_+1e-5);
    // The locks do not all lie one way, and they part a little.
    float turn_=(textureGrad(strands,at_*.10,ux_*.1,uy_*.1).r-.5)*.55+.9*cloudA*.5;way_+=turn_*vec2(-way_.y,way_.x);way_=normalize(way_);
    vec2 l_=locks_(at_,way_,ux_,uy_);float close_=1.-smoothstep(.0035,.012,px);
    lock_=clamp(.5+l_.x*2.6+l_.y*2.5*mix(.6,1.,close_)+.22*cloudB,0.,1.);
    // Where the eye looks down on the side of the long coat it meets the tips before the roots.
    vec3 P_=-vViewPosition,px_=dFdx(P_),py_=dFdy(P_),see_=normalize(vViewPosition),face_=normalize(vNormal);float flat_=max(.30,dot(see_,face_));vec3 t_=(see_-face_*dot(see_,face_))/flat_;
    float a_=dot(px_,px_),b_=dot(px_,py_),c_=dot(py_,py_),det_=max(1e-14,a_*c_-b_*b_);vec2 h_=vec2(dot(t_,px_),dot(t_,py_)),by_=vec2(c_*h_.x-b_*h_.y,a_*h_.y-b_*h_.x)/det_;
    vec2 off_=(gx_*by_.x+gy_*by_.y).xy;off_*=min(1.,1.6/max(1e-4,length(off_)));
    float high_=winter_.x*.46,len_=winter_.x*(.35+.95*lock_),hair_=0.,half_=0.;vec2 lay_=normalize(layAt.xy+1e-5);
    for(int k=0;k<5;k++){
     float u_=float(k)*.25;vec2 q_=R.xy+off_*high_*u_-lay_*len_*u_*.86;
     float c0_=1.-cutAt(q_,side).r;hair_=max(hair_,smoothstep(.44,.56,c0_));half_=max(half_,smoothstep(.16,.24,c0_));
    }
    vec2 here_=cutAt(R.xy,side);
    long_=max(hair_,.42*half_*smoothstep(.46,.62,lock_));
    // Never on horn, muzzle and lids: there it was short all year.
    float grows_=(1.-hideHorn)*smoothstep(1.34,1.16,R.x+.10*(R.y-1.7))*smoothstep(.34,.62,R.y+.05*cloudA);
    // How much long hair stands round a place that is bare: that takes its light. The tips
    // hang over, so the shade begins where they end and not where they grow.
    vec2 hang_=lay_*winter_.x*.52;float round_=0.;for(int k=0;k<6;k++){float g_=float(k)*1.0472;round_+=1.-cutAt(R.xy+vec2(cos(g_),sin(g_))*.013-hang_,side).r;}round_/=6.;
    float over_=.5*(2.-cutAt(R.xy+vec2(-.003,.009)-hang_,side).r-cutAt(R.xy+vec2(-.006,.019)-hang_,side).r);
    // The last locks before a band have nothing to lie on. They stick out and catch the light.
    float last_=long_*max(here_.x,.6*cutAt(R.xy+lay_*.012,side).r);
    comb_=l_.x*1.5;
    vec3 was_=diffuseColor.rgb;
    // Long: dull, deep between the locks, and bleached at the tips by the autumn.
    float v_=dot(was_,vec3(.3,.6,.1)),tip_=smoothstep(.42,.95,lock_);
    vec3 dull_=mix(was_,vec3(v_)*vec3(1.16,1.,.86),.30),deep_=dull_*mix(vec3(.52,.48,.46),vec3(.72,.70,.70),smoothstep(.10,.36,v_)),pale_=mix(dull_*1.30,vec3(v_)*vec3(1.75,1.45,1.12)+vec3(.007,.0052,.0035),.36);
    vec3 winter=mix(deep_,mix(dull_*.98,pale_,tip_),smoothstep(.10,.62,lock_));
    // Short: the colour of a mouse, even, with the faint lines of the comb until it is gone over again.
    vec3 bare_=mouse(was_)*(1.+(.30*comb_*close_)*(1.-.85*here_.y)+.05*cloudB+.07*tone+.10*hideFine);
    bare_*=1.-.60*smoothstep(.0,.70,round_);bare_*=1.-.42*over_;winter*=1.+last_*(.55*lock_-.05);
    step_=long_*grows_;
    hideShorn=(1.-long_)*grows_;
    diffuseColor.rgb=mix(was_,mix(bare_,winter,long_),grows_);
    // Chalk lies on the tips of the long hair and leaves with it.
    if(winter_.y>.001){float d_=toLine(winter_.z,R.xy);float raw_=length(vec2(dFdx(d_),dFdy(d_)))/max(1e-6,.72*px),g_=clamp(raw_,.4,2.);
     float line_=smoothstep(.0085,.0045,abs(d_/g_+.004*cloudB))*(1.-smoothstep(1.10,1.13,R.x))*(1.-smoothstep(1.7,2.5,raw_));
     float dust_=line_*winter_.y*long_*smoothstep(.18,.60,lock_+.30*cloudC+.15*cloudB);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.70,.70,.66),dust_*.86);}
    hideDye=diffuseColor.rgb;
   }`).replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
   if(winter_.w>.5)roughnessFactor=clamp(mix(roughnessFactor+.10,.74+.10*(.5-lock_),step_),.2,1.);
   `).replace('#include <clearcoat_normal_fragment_begin>',`
   {
    vec3 P_=-vViewPosition,q0=dFdx(P_),q1=dFdy(P_),r1=cross(q1,normal),r2=cross(normal,q0);float det_=dot(q0,r1),h_=0.;
    // The coat is as thick as it is long, less what lies down, and the locks stand up out of it.
    if(winter_.w>.5)h_+=step_*winter_.x*(.20+.30*lock_)*mix(1.,.35,smoothstep(.002,.008,px))+(1.-step_)*comb_*.0009*(1.-smoothstep(.0012,.004,px));
    if(twitch_.w>.001){float r_=length(restAt-twitch_.xyz);h_+=twitch_.w*.0042*sin(r_*190.-clock_*70.)*exp(-r_*r_*120.);}
    normal=normalize(abs(det_)*normal-sign(det_)*clamp(1.,0.,1.)*(dFdx(h_)*r1+dFdy(h_)*r2));
   }
   #include <clearcoat_normal_fragment_begin>`).replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
   if(winter_.w>.5)material.specularColor*=mix(1.,.34+.30*lock_,step_);
`)
 }
 material.customProgramCacheKey=()=>key()+'-winter';material.needsUpdate=true
 taught.set(material,own);return own
}
export type Fleece=ReturnType<typeof fleece>
export function fleece(l:Loose,style:number,long=.026){
 const data=new Uint8Array(W*H*4),map=new T.DataTexture(data,W,H,T.RGBAFormat),r=rand(4099);map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true
 const own=dressed(l.material);own.cutMap.value=map;own.winter.value.set(long,1,style,1);own.twitch.value.set(0,0,0,0)
 // The hair along the edge of the horse is as long as the rest of it.
 const wave=Array.from({length:64},r);let first=H,last=-1,from=W,to=-1,whole=true
 const at=(x:number,y:number,side:number)=>{const i=Math.round((x-left)/fine),j=Math.round(y/fine);return i<0||j<0||i>=W||j>=H?-1:4*(j*W+i)+(side<0?0:2)}
 return {
  ...own,map,
  get style(){return own.winter.value.z},set style(v:number){own.winter.value.z=v},
  cut(p:T.Vector3){const k=at(p.x,p.y,p.z);return k<0?0:data[k]/255},
  even(p:T.Vector3){const k=at(p.x,p.y,p.z);return k<0?0:data[k+1]/255},
  // The blade goes from a to b on the standing horse, as wide as it is. `bite` is how much of
  // the hair it takes: all of it against the lay, half of it across, nothing with it.
  // Returns the hair that fell, in square metres.
  pass(a:T.Vector3,b:T.Vector3,bite:number){
   const dx=b.x-a.x,dy=b.y-a.y,far=Math.hypot(dx,dy);if(far<1e-5||bite<=0)return 0
   const ux=dx/far,uy=dy/far,R=blade+.004,side=b.z<0?0:2,x0=Math.min(a.x,b.x)-R,x1=Math.max(a.x,b.x)+R,y0=Math.min(a.y,b.y)-R,y1=Math.max(a.y,b.y)+R;let fell=0
   const j0=Math.max(0,Math.floor(y0/fine)),j1=Math.min(H-1,Math.ceil(y1/fine)),i0=Math.max(0,Math.floor((x0-left)/fine)),i1=Math.min(W-1,Math.ceil((x1-left)/fine))
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
    const x=i*fine+left-a.x,y=j*fine-a.y,u=x*ux+y*uy,v=x*-uy+y*ux;if(u<-.012||u>far+.010)continue
    // Along its two ends the comb leaves a thin line that stands until the next band takes it.
    const e=Math.abs(v)/blade,w=wave[(i+3*j)&63],edge=clip((1.035-e)*blade/.0045),line=e>.86&&e<.93?.45+.35*w:1,k=4*(j*W+i)+side,want=255*edge*line*bite*clip(1+(u-.016*wave[(j*5+i*3)&63]+.004)/.010)
    if(want>data[k]){fell+=(want-data[k])/255;data[k]=want}else if(e<.8)data[k+1]=Math.min(255,data[k+1]+(u>=0&&u<=far?90*fine/Math.max(fine,far)*3:0))
    // Over the back both sides are under the same blade.
    if(Math.abs(b.z)<.035){const o=k-side+(2-side);if(want>data[o])data[o]=want}
   }
   if(j0<=j1&&i0<=i1){first=Math.min(first,j0);last=Math.max(last,j1);from=Math.min(from,i0);to=Math.max(to,i1)}
   return fell*fine*fine
  },
  // Everything the line asks for that is still there, from a height down, for whoever finishes it.
  finish(style:number,sides:readonly(0|1)[]=[0,1]){for(let j=0;j<H;j++)for(let i=0;i<W;i++){if(toLine(style,i*fine+left,j*fine)<=0)continue;for(const s of sides){const k=4*(j*W+i)+2*s;data[k]=255;data[k+1]=Math.max(data[k+1],220)}}whole=true;map.needsUpdate=true;map.clearUpdateRanges()},
  // Only what has changed since the last picture goes to the graphics card, row by row.
  send(){
   if(whole){whole=false;first=H;last=-1;from=W;to=-1;return}
   if(last<first)return;for(let j=first;j<=last;j++)map.addUpdateRange(4*(j*W+from),4*(to-from+1));map.needsUpdate=true;first=H;last=-1;from=W;to=-1
  },
  dispose(){if(own.cutMap.value===map){own.cutMap.value=clean();own.winter.value.set(0,0,0,0);own.twitch.value.set(0,0,0,0)}map.dispose()}
 }
}
