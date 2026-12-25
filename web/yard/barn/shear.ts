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
type Taught={cutMap:{value:T.Texture},lockMap:{value:T.Texture},winter:{value:T.Vector4},twitch:{value:T.Vector4},clock:{value:number}}
const taught=new WeakMap<T.Material,Taught>()
let none:T.DataTexture|undefined
const clean=()=>{if(!none){none=new T.DataTexture(new Uint8Array([0,0,0,0]),1,1,T.RGBAFormat);none.needsUpdate=true}return none}
// The winter coat, painted once: some two thousand locks on a tile of 24 centimetres, all
// combed one way. Each has its own length, width, bend and frayed tip, and where two cross
// the tip of one lies on the root of the other.
let painted:T.DataTexture|undefined
function locked(){
 if(painted)return painted
 const {n,data}=paint(2300,.34)
 painted=new T.DataTexture(data,n,n,T.RGBAFormat);painted.wrapS=painted.wrapT=T.RepeatWrapping;painted.magFilter=T.LinearFilter;painted.minFilter=T.LinearMipmapLinearFilter;painted.generateMipmaps=true;painted.anisotropy=4;painted.needsUpdate=true
 return painted
}
// The same locks lying across each other every way, light and dark only: hair on the floor.
export function felted(){
 const {n,data}=paint(2100,PI_);for(let k=0;k<n*n;k++){const v=Math.min(255,255*(.30+.62*data[4*k]/255)*(.80+.40*data[4*k+1]/255)*(.84+.30*data[4*k+3]/255));data[4*k]=data[4*k+1]=data[4*k+2]=v;data[4*k+3]=255}
 const map=new T.DataTexture(data,n,n,T.RGBAFormat);map.wrapS=map.wrapT=T.RepeatWrapping;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true
 return map
}
const PI_=Math.PI
function paint(locks:number,wild:number){
 const n=512,data=new Uint8Array(n*n*4),high=new Float32Array(n*n).fill(-1),r=rand(6113)
 for(let q=0;q<locks;q++){
  const x0=r()*n,y0=r()*n,long=52+78*r()*r()+16*r(),half=5.5+8.5*r(),turn=(r()+r()-1)*wild,bend=(r()-.5)*26,own=r(),lift=.30*r(),hairs=Array.from({length:24},()=>[.60+.40*Math.sqrt(r()),r()]),c=Math.cos(turn),s=Math.sin(turn)
  for(let a=0;a<long;a+=.7){
   const u=a/long,w=half*(.62+.38*Math.sin(Math.PI*Math.min(1,u*1.5+.12)))*(1-.55*u*u)
   for(let b=-w;b<=w;b+=.7){
    const v=b/w,h=hairs[Math.min(23,Math.floor((v+1)*12))];if(u>h[0])continue
    const z=(.24+.46*u**.8)*(1-.62*v*v)*(1-.35*smooth_(.86,1,u/h[0]))+lift,e=b+bend*u*u,x=((Math.round(x0+a*c-e*s)%n)+n)%n,y=((Math.round(y0+a*s+e*c)%n)+n)%n,k=y*n+x;if(z<=high[k])continue
    high[k]=z;data[4*k]=255*clip(z);data[4*k+1]=255*(.12+.76*h[1]);data[4*k+2]=255*u;data[4*k+3]=255*own
   }
  }
 }
 return {n,data}
}
const smooth_=(a:number,b:number,x:number)=>{const u=clip((x-a)/(b-a));return u*u*(3-2*u)}
// winter: how long the coat is in metres, how strong the chalk is, which style, and 1 while it is on.
export const anchor=/uniform sampler2D pigmentMap[^;]*;/
function dressed(material:Loose['material']):Taught{
 const known=taught.get(material);if(known)return known
 const before=material.onBeforeCompile.bind(material),key=material.customProgramCacheKey.bind(material)
 const own:Taught={cutMap:{value:clean()},lockMap:{value:locked()},winter:{value:new T.Vector4(0,0,0,0)},twitch:{value:new T.Vector4(0,0,0,0)},clock:{value:0}}
 material.onBeforeCompile=(s,q)=>{
  before(s,q);Object.assign(s.uniforms,{cutMap:own.cutMap,lockMap:own.lockMap,winter_:own.winter,twitch_:own.twitch,clock_:own.clock})
  const pars=`uniform sampler2D cutMap,lockMap;uniform vec4 winter_,twitch_;uniform float clock_;float fleeceLong=1.,fleeceStep,fleeceComb,fleeceLock,fleeceWall;
   vec2 fleeceCut(vec2 p,float side){vec4 c=texture2D(cutMap,vec2((p.x+1.08)/2.70,p.y/2.26));return side<.5?c.rg:c.ba;}
   vec2 fleeceTwo(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
   // The painted locks, laid out in patches of five centimetres. Each patch turns with the
   // hair under it and a little of its own accord, and where two meet the higher lock lies on top.
   vec4 fleeceLocks(vec2 at,vec2 way,vec2 ux,vec2 uy){
    vec2 g=at/.052,i=floor(g),f=g-i;vec4 sum=vec4(0.);float all=0.;
    for(int k=0;k<4;k++){
     vec2 a=vec2(float(k&1),float(k>>1)),o=1.-abs(f-a),h=fleeceTwo(i+a);float turn=(h.x-.5)*.62,c=cos(turn),s=sin(turn);vec2 d=vec2(way.x*c-way.y*s,way.x*s+way.y*c),e=vec2(-d.y,d.x),p=at-(i+a)*.052;
     vec4 t=textureGrad(lockMap,vec2(dot(p,d),dot(p,e))/.24+h,vec2(dot(ux,d),dot(ux,e))/.24,vec2(dot(uy,d),dot(uy,e))/.24);
     o=smoothstep(0.,1.,o);float w=o.x*o.y*exp(7.*t.r);sum+=t*w;all+=w;
    }
    return sum/max(all,1e-5);}
  `
  // After the coat's own noise has been declared, which the locks are drawn from.
  // Whatever else stands in that line: without it the shader breaks and the horse is gone.
  s.fragmentShader=s.fragmentShader.replace(anchor,m=>m+pars).replace('#include <color_fragment>',`#include <color_fragment>
   if(winter_.w>.5){
    vec3 gx_=dFdx(R),gy_=dFdy(R),n_=abs(normalize(cross(gx_,gy_)+1e-12));vec2 at_,way_,ux_,uy_;
    if(n_.z>.42){at_=R.xy;way_=layAt.xy;ux_=gx_.xy;uy_=gy_.xy;}else if(n_.y>n_.x){at_=R.xz+.37;way_=layAt.xz;ux_=gx_.xz;uy_=gy_.xz;}else{at_=R.zy+.71;way_=layAt.zy;ux_=gx_.zy;uy_=gy_.zy;}
    way_=normalize(way_+1e-5);
    // R is how high a place in the lock lies, G the single hairs, B how far from the root, A which lock.
    vec4 l_=fleeceLocks(at_,way_,ux_,uy_);float close_=1.-smoothstep(.0012,.0045,px);
    fleeceLock=l_.r;vec2 lay_=normalize(layAt.xy+1e-5),here_=fleeceCut(R.xy,side);
    // A lock is gone when the place it grows from is bare, wherever it hangs. So the edge of a
    // band has the shape of the locks above it and is as soft as they are long.
    // But the blade has gone through the locks as well: only the ends of a few hang over it, and the rest of the edge is as fine as the hairs
    // that it is made of. With whole locks hanging over, the edge was a row of teeth, each a centimetre wide.
    float hang_=winter_.x*(.05+l_.b*(.10+.52*l_.a*l_.a*l_.a)+.16*l_.g*close_+.05*cloudC),root_=1.-fleeceCut(R.xy-lay_*hang_,side).r,own_c=1.-here_.x;
    fleeceLong=smoothstep(.5-.14-60.*px,.5+.14+60.*px,mix(own_c,root_,mix(1.,.6,smoothstep(.0015,.005,px))));
    // Never on horn, muzzle and lids: there it was short all year.
    float grows_=(1.-hideHorn)*smoothstep(1.34,1.16,R.x+.10*(R.y-1.7))*smoothstep(.34,.62,R.y+.05*cloudA);
    // The coat beside a band stands as a wall and takes the light from the short hair at its foot.
    vec2 off_=lay_*winter_.x*.45;fleeceWall=0.;float over_=.5*(2.-fleeceCut(R.xy+vec2(-.002,.010)-off_,side).r-fleeceCut(R.xy+vec2(-.004,.021)-off_,side).r),round_=0.;
    for(int k=0;k<8;k++){float g_=float(k)*2.3999+.7;round_+=.125*(1.-fleeceCut(R.xy+vec2(cos(g_),sin(g_))*.0048*sqrt(float(k)+.6),side).r);}
    fleeceWall=mix(round_,fleeceLong,.25);
    // At the edge the locks lose their hold and open.
    float last_=fleeceLong*clamp(1.5*max(here_.x,fleeceCut(R.xy+lay_*.014,side).r),0.,1.);
    fleeceComb=l_.g-.5;
    vec3 was_=diffuseColor.rgb;float v_=dot(was_,vec3(.3,.6,.1)),light_c=smoothstep(.05,.42,v_);
    // Long: dull, dark where one looks between the locks, and bleached at the tips by the
    // autumn. White hair lets the light through, so on a grey horse there is little shade in it.
    vec3 dull_=mix(was_,vec3(v_)*vec3(1.16,1.,.86),.24),pale_=mix(dull_*1.34,vec3(v_)*vec3(1.70,1.42,1.10)+vec3(.0070,.0052,.0035),.40);
    float deep_=smoothstep(.46,.16,fleeceLock),tip_=smoothstep(.52,.95,l_.b)*smoothstep(.40,.70,fleeceLock);
    vec3 winter=dull_*(1.+mix(1.75,.46,light_c)*(fleeceLock-.50)+mix(.75,.22,light_c)*(l_.a-.5)+mix(.62,.20,light_c)*fleeceComb*close_);
    winter*=mix(vec3(1.),mix(vec3(.55,.50,.47),vec3(.80,.77,.74),light_c),deep_);winter=mix(winter,pale_*(1.+.4*fleeceComb*close_),tip_*mix(.58,.42,light_c));
    winter*=1.+last_*(.20*l_.b-.04);
    // Short: the colour of a mouse and even. Where the blade ended a thin line stands until it is gone over again.
    float ridge_=smoothstep(.97,.82,here_.x)*(1.-fleeceLong)*(1.-.8*here_.y);
    vec3 bare_=mouse(was_)*(1.+.12*fleeceComb*close_*(1.-.6*here_.y)+.05*cloudB+.05*tone+.06*hideFine);
    bare_=mix(bare_,mix(bare_,dull_,.55)*.90,ridge_);
    bare_*=1.-.30*round_;bare_*=1.-.46*over_;
    fleeceStep=fleeceLong*grows_;
    hideShorn=(1.-fleeceLong)*grows_;
    diffuseColor.rgb=mix(was_,mix(bare_,winter,fleeceLong),grows_);
    // Chalk lies on the tips of the long hair and leaves with it. White on a dark horse and
    // blue on a light one.
    if(winter_.y>.001){float d_=toLine(winter_.z,R.xy);float raw_=length(vec2(dFdx(d_),dFdy(d_)))/max(1e-6,.72*px),g_=clamp(raw_,.4,2.);
     // A stick that is drawn over hair: it catches on the tips of the locks and jumps the
     // hollows between them, now and then the hand presses less, and dust falls beside it.
     float off_c=abs(d_/g_+.0045*cloudB+.0035*(l_.a-.5)+.0012*fleeceComb),holds_c=(1.-smoothstep(1.10,1.13,R.x))*(1.-smoothstep(1.7,2.5,raw_))*winter_.y*fleeceLong*(1.-.8*last_);
     float line_=smoothstep(.0048,.0014,off_c),press_=clamp(.62+.42*sin(R.x*31.+4.*cloudB)*sin(R.y*23.+2.)+.35*cloudC,.12,1.),skips_=smoothstep(.40,.62,fleeceLock+.34*cloudC+.30*fleeceComb-.22*(1.-press_));
     float dust_=holds_c*(line_*skips_*press_*(.70+.75*fleeceComb*close_)+.16*smoothstep(.017,.003,off_c)*smoothstep(.42,.78,fleeceLock+.35*fleeceComb+.25*cloudC));
     diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.47,.46,.43),vec3(.040,.075,.185),smoothstep(.16,.24,v_)),clamp(dust_,0.,.78));}
    hideDye=diffuseColor.rgb;
   }`).replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
   if(winter_.w>.5)roughnessFactor=clamp(mix(roughnessFactor+.10,.92,fleeceStep),.2,1.);
   `).replace('#include <clearcoat_normal_fragment_begin>',`
   {
    vec3 P_=-vViewPosition,q0=dFdx(P_),q1=dFdy(P_),r1=cross(q1,normal),r2=cross(normal,q0);float det_=dot(q0,r1),h_=0.;
    // The coat is as thick as it is long, less what lies down, and the locks stand up out of it.
    if(winter_.w>.5)h_+=winter_.x*(.20*fleeceWall+.22*fleeceStep*fleeceLock*(1.-smoothstep(.0014,.0045,px)));
    // Where it tickles he pulls the skin together in upright folds, two fingers apart and no two alike, and lets go again.
    // They stand where they are and tremble. A stone in water makes rings, and skin does not.
    if(twitch_.w>.001){vec3 t_=restAt-twitch_.xyz-vec3(.03,.02,0.);float e_=exp(-dot(t_*vec3(1.,.78,.7),t_*vec3(1.,.78,.7))/.0105),q_=(restAt.x+.34*restAt.y+.075*(cloud3(restAt*vec3(17.,11.,17.))-.5)+.009*sin(clock_*44.)*twitch_.w)/.037,f_=.5+.5*sin(6.2832*q_+4.*cloud3(restAt*vec3(9.,23.,9.)+3.));h_+=twitch_.w*e_*.0030*f_*f_*(3.-2.*f_)*smoothstep(.22,.66,cloud3(restAt*vec3(23.,13.,23.)+7.));}
    // At the step from long to short the slope is as steep as a wall. A point of the picture that shows only that wall mirrored a
    // window straight into the lens, and on a black horse white sparks stood along the edge.
    vec3 tilt_=dFdx(h_)*r1+dFdy(h_)*r2;tilt_*=min(1.,.95*abs(det_)/max(1e-12,length(tilt_)));normal=normalize(abs(det_)*normal-sign(det_)*tilt_);
   }
   #include <clearcoat_normal_fragment_begin>`).replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
   if(winter_.w>.5){material.specularColor*=mix(1.,.10+.22*fleeceLock,fleeceStep);material.roughness=mix(material.roughness,max(material.roughness,.80),fleeceStep);
    float rim_=clamp(fwidth(fleeceLong)*2.5+4.*fleeceLong*(1.-fleeceLong),0.,1.);material.specularColor*=1.-.9*rim_;material.roughness=max(material.roughness,.75*rim_);}
`).replace('vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;',`vec3 totalSpecular=reflectedLight.directSpecular+reflectedLight.indirectSpecular;
   if(winter_.w>.5){float most_=max(totalSpecular.r,max(totalSpecular.g,totalSpecular.b)),rim_=clamp(fwidth(fleeceLong)*2.5+4.*fleeceLong*(1.-fleeceLong),0.,1.);totalSpecular/=1.+most_*(3.*fleeceStep+60.*rim_);}`)
 }
 material.customProgramCacheKey=()=>key()+'-winter2';material.needsUpdate=true
 taught.set(material,own);return own
}
export type Fleece=ReturnType<typeof fleece>
export function fleece(l:Loose,style:number,long=.026){
 const data=new Uint8Array(W*H*4),map=new T.DataTexture(data,W,H,T.RGBAFormat),r=rand(4099);map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true
 const own=dressed(l.material);own.cutMap.value=map;own.winter.value.set(long,1,style,1);own.twitch.value.set(0,0,0,0)
 // The hair along the edge of the horse is as long as the rest of it.
 const wave=Array.from({length:256},r);let first=H,last=-1,from=W,to=-1,whole=true
 const at=(x:number,y:number,side:number)=>{const i=Math.round((x-left)/fine),j=Math.round(y/fine);return i<0||j<0||i>=W||j>=H?-1:4*(j*W+i)+(side<0?0:2)}
 return {
  ...own,map,
  get style(){return own.winter.value.z},set style(v:number){own.winter.value.z=v},
  cut(p:T.Vector3){const k=at(p.x,p.y,p.z);return k<0?0:data[k]/255},
  even(p:T.Vector3){const k=at(p.x,p.y,p.z);return k<0?0:data[k+1]/255},
  // The blade goes from a to b on the standing horse, as wide as it is. `bite` is how much of
  // it takes hold: all of it against the lay, less and less across, nothing with it.
  // Returns the hair that fell, in square metres.
  pass(a:T.Vector3,b:T.Vector3,bite:number){
   const dx=b.x-a.x,dy=b.y-a.y,far=Math.hypot(dx,dy),broad=blade*bite;if(far<1e-5||broad<.008)return 0
   const ux=dx/far,uy=dy/far,R=blade+.004,side=b.z<0?0:2,x0=Math.min(a.x,b.x)-R,x1=Math.max(a.x,b.x)+R,y0=Math.min(a.y,b.y)-R,y1=Math.max(a.y,b.y)+R;let fell=0
   const j0=Math.max(0,Math.floor(y0/fine)),j1=Math.min(H-1,Math.ceil(y1/fine)),i0=Math.max(0,Math.floor((x0-left)/fine)),i1=Math.min(W-1,Math.ceil((x1-left)/fine))
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
    const x=i*fine+left-a.x,y=j*fine-a.y,u=x*ux+y*uy,v=x*-uy+y*ux,e=Math.abs(v)/broad;if(e>1.08)continue
    // The head has round shoulders, and it does not sink into the coat everywhere at once.
    const t=v/.0075+40,n=Math.floor(t),g=t-n,sink=(wave[n&255]*(1-g)+wave[n+1&255]*g),bow=.016*e**4;if(u<bow-.006-.007*sink||u>far+.012-bow)continue
    // Where the blade was set down and lifted it has not taken hold at once, or the band began in steps as high as a point
    // of this picture. Along its two ends the comb leaves the hair a little longer: a line, until the next band takes it.
    const edge=clip((1.03-e)*broad/.0045),k=4*(j*W+i)+side,ends=clip((u-bow+.006+.007*sink)/.0075)*clip((far+.012-bow-u)/.0060),want=Math.round(255*edge*ends*(1-.20*smooth_(.80,.88,e)))
    if(want>data[k]){fell+=(want-data[k])/255;data[k]=want}else if(e<.8)data[k+1]=Math.min(255,data[k+1]+(u>=0&&u<=far?90*fine/Math.max(fine,far)*3:0))
    // Over the back both sides are under the same blade.
    if(Math.abs(b.z)<.035){const o=k-side+(2-side);if(want>data[o])data[o]=want}
   }
   if(j0<=j1&&i0<=i1){first=Math.min(first,j0);last=Math.max(last,j1);from=Math.min(from,i0);to=Math.max(to,i1)}
   return fell*fine*fine
  },
  // Everything the line asks for that is still there, from a height down, for whoever finishes it.
  finish(style:number,sides:readonly(0|1)[]=[0,1]){for(let j=0;j<H;j++)for(let i=0;i<W;i++){const d=toLine(style,i*fine+left,j*fine);if(d<=-.004)continue;const to=Math.round(255*clip(.5+d/.007));for(const s of sides){const k=4*(j*W+i)+2*s;data[k]=Math.max(data[k],to);if(d>0)data[k+1]=Math.max(data[k+1],220)}}whole=true;map.needsUpdate=true;map.clearUpdateRanges()},
  // Only what has changed since the last picture goes to the graphics card, row by row.
  send(){
   if(whole){whole=false;first=H;last=-1;from=W;to=-1;return}
   if(last<first)return;for(let j=first;j<=last;j++)map.addUpdateRange(4*(j*W+from),4*(to-from+1));map.needsUpdate=true;first=H;last=-1;from=W;to=-1
  },
  dispose(){if(own.cutMap.value===map){own.cutMap.value=clean();own.winter.value.set(0,0,0,0);own.twitch.value.set(0,0,0,0)}map.dispose()}
 }
}
