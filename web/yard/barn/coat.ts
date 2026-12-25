// Dust in the coat and the shine under it. One small picture for each horse
// keeps, centimetre by centimetre, how much dust is left and which way the hair
// was last laid. The brush changes it, the shader shows it.
import * as T from 'three'
import {rand,clip} from '../../mesh'
import {ease} from '../loose'
import type {Loose} from '../loose'
import type {Region} from '../hands'

const W=270,H=226,left=-1.08,scale=100            // a centimetre to the cell, seen from the side
const cell=(x:number,y:number)=>[(x-left)*scale,y*scale] as const
// Names for the parts of a horse, from a point on the standing body.
export function regionOf(p:T.Vector3):Region{
 const {x,y}=p
 if(y<.86&&Math.abs(p.z)>.04)return 'legs'
 if(Math.hypot(x-1.06,(y-2.03)*1.1)<.13)return 'poll'
 if(x>1.05-.45*(y-1.75)&&y>1.36&&x>.98)return 'face'
 if(x>.16&&x<.58&&y>1.46)return 'withers'
 if(x>.42+.55*Math.max(0,1.62-y)&&y>1.33)return 'neck'
 if(x>.30)return 'shoulder'
 if(x<-.46)return 'croup'
 return y>1.38?'back':y<1.12?'belly':'back'
}
// The coat learns once to carry dust. Taught twice, the shader would declare
// everything twice and the horse would vanish the second time it is groomed.
type Taught={coatMap:{value:T.Texture},twitch:{value:T.Vector4},clock:{value:number}}
const taught=new WeakMap<T.Material,Taught>()
let none:T.DataTexture|undefined
const clean=()=>{if(!none){none=new T.DataTexture(new Uint8Array([0,128,0,128]),1,1,T.RGBAFormat);none.needsUpdate=true}return none}
function dressed(material:Loose['material']):Taught{
 const known=taught.get(material);if(known)return known
 const before=material.onBeforeCompile.bind(material),key=material.customProgramCacheKey.bind(material)
 const twitch={value:new T.Vector4(0,0,0,0)},clock={value:0},coatMap={value:clean() as T.Texture}
 material.onBeforeCompile=(s,q)=>{
  before(s,q);Object.assign(s.uniforms,{coatMap,twitch_:twitch,clock_:clock})
  s.vertexShader='varying vec3 dustAt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n dustAt=position;')
  s.fragmentShader=`varying vec3 dustAt;uniform sampler2D coatMap;uniform vec4 twitch_;uniform float clock_;float dust_,laid_,cake_,grit_,tufts_;
   float dh_(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
   float dn_(vec3 p){p=vec3(.80*p.x-.36*p.y+.48*p.z,.60*p.x+.48*p.y-.64*p.z,.80*p.y+.60*p.z);vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(dh_(i),dh_(i+vec3(1,0,0)),f.x),mix(dh_(i+vec3(0,1,0)),dh_(i+vec3(1,1,0)),f.x),f.y),mix(mix(dh_(i+vec3(0,0,1)),dh_(i+vec3(1,0,1)),f.x),mix(dh_(i+vec3(0,1,1)),dh_(i+vec3(1,1,1)),f.x),f.y),f.z);}
  `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {
    // The edge of what is brushed does not go over the coat as a line. It breaks up from hair to hair.
    vec2 rag_=(vec2(dn_(dustAt*41.),dn_(dustAt*41.+5.))-.5)*.034+(vec2(dn_(dustAt*150.),dn_(dustAt*150.+5.))-.5)*.012+vec2(.012,-.006)*hideFine;
    vec4 c_=texture2D(coatMap,(vec2(dustAt.x+1.08,dustAt.y)+rag_)/vec2(2.70,2.26));vec2 own_=mix(c_.ba,c_.rg,smoothstep(.02,-.02,dustAt.z));
    float far_=smoothstep(.0012,.006,length(fwidth(dustAt)));
    grit_=mix(dn_(dustAt*vec3(340.,520.,340.))*.6+dn_(dustAt*vec3(140.,60.,140.))*.4,.5,far_*.7);
    float n_=dn_(dustAt*31.)*.6+dn_(dustAt*83.)*.4;
    laid_=own_.y*2.-1.;dust_=clamp(own_.x*1.15-.25*(n_-.4)*step(.02,own_.x),0.,1.);
    // Dust sits on the tips of the hair. Mud holds them together in scales.
    float m_=dn_(dustAt*19.+2.5*n_)*.5+dn_(dustAt*47.)*.3+dn_(dustAt*120.)*.2;cake_=smoothstep(.50,1.20,dust_+.30*(m_-.5));
    // A dusty coat stands up in tufts, a finger wide and longer with the hair.
    vec3 tuft_=vec3(.80*dustAt.x+.60*dustAt.y,.80*dustAt.y-.60*dustAt.x,dustAt.z);
    float t_=.52+.45*hideFine;tufts_=mix(1.,.84+.32*smoothstep(.15,.90,t_),(1.-smoothstep(.0035,.010,length(fwidth(dustAt))))*min(1.,dust_*1.6)*(1.-.5*max(0.,laid_)));
    // It is dry earth and the dust of his own skin, so it is brown and warm on every coat: a
    // bay goes the colour of the lane, a black one brown, and on a grey it is a yellow stain.
    // Mud is browner and darker. It lies between the hairs, and single hairs stand out of it.
    float light_=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722)),in_=1.-smoothstep(-.35,.75,hideFine)*(1.-far_),shows_=clamp(dust_*(.62+.62*in_),0.,1.)*mix(1.,tufts_,.4);shows_=mix(shows_,shows_*shows_*(3.-2.*shows_),.12);
    vec3 earth_=mix(vec3(.128,.083,.050),vec3(.215,.147,.092),smoothstep(.008,.070,light_))*(.80+.40*n_);earth_=mix(earth_,earth_*vec3(.62,.56,.50)*(.80+.3*in_),cake_);
    earth_=mix(earth_,diffuseColor.rgb*vec3(.80,.70,.55),smoothstep(.13,.27,light_));
    diffuseColor.rgb=mix(diffuseColor.rgb,earth_,clamp(shows_*.92+cake_*.15,0.,.86));
    // Scales of the skin, light and very small, where the brush has brought them up.
    diffuseColor.rgb+=vec3(.20,.165,.125)*smoothstep(.83,.96,dn_(dustAt*vec3(610.,560.,610.)))*(1.-far_)*smoothstep(.06,.30,dust_)*(1.-cake_)*.30;
    // Brushed the wrong way the roots show, and they are darker and duller.
    diffuseColor.rgb*=1.-.22*max(0.,-laid_)*(.6+.8*grit_);
    // Clean and laid flat, the coat is deeper in colour than on the tray.
    diffuseColor.rgb=mix(diffuseColor.rgb,pow(diffuseColor.rgb,vec3(1.06))*vec3(1.06,.98,.92),max(0.,laid_)*(1.-dust_));
    diffuseColor.rgb*=min(1.,mix(1.,tufts_,.6));
    #ifdef HIDE_RICH
     hideDye=diffuseColor.rgb;
    #endif
   }`).replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
   roughnessFactor=clamp(roughnessFactor+.42*dust_+.16*max(0.,-laid_)-.04*max(0.,laid_)*(1.-dust_),.2,1.);
   `).replace('#include <clearcoat_normal_fragment_begin>',`
   {
    // Ruffled hair stands in tufts. A twitch runs over the skin in rings.
    vec2 d_=vec2(dn_(dustAt*vec3(150.,55.,150.))-.5,dn_(dustAt*vec3(150.,55.,150.)+9.)-.5);
    float rough_=max(0.,-laid_)*.75+cake_*.55;normal=normalize(normal+rough_*(d_.x*normalize(cross(normal,vec3(0.,1.,.01)))+d_.y*vec3(0.,1.,0.)));
    if(twitch_.w>.001){
     // The muscle under the skin runs along him, so it goes in short ridges that stand upright,
     // and it is seen round the hand and not under it.
     vec3 t_=dustAt-twitch_.xyz;float r_=length(t_*vec3(1.,.62,.8)),h_=twitch_.w*.0013*sin((t_.x+.30*t_.y)*205.+7.*dn_(dustAt*15.)-clock_*52.)*smoothstep(.34,.66,dn_(dustAt*vec3(11.,7.,11.)+floor(clock_*7.)*.37))*smoothstep(.02,.08,r_)*exp(-r_*r_*70.);
     vec3 P_=-vViewPosition,q0=dFdx(P_),q1=dFdy(P_),r1=cross(q1,normal),r2=cross(normal,q0);float det_=dot(q0,r1);
     normal=normalize(abs(det_)*normal-sign(det_)*(dFdx(h_)*r1+dFdy(h_)*r2));
    }
   }
   #include <clearcoat_normal_fragment_begin>`).replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
   material.specularColor*=(1.-.93*min(1.,1.25*dust_))*(1.+.12*max(0.,laid_))*(1.-.45*max(0.,-laid_));
#ifdef USE_SHEEN
    material.sheenColor*=1.-.85*dust_;
#endif
`)
 }
 material.customProgramCacheKey=()=>key()+'-dusty';material.needsUpdate=true
 const own={coatMap,twitch,clock};taught.set(material,own);return own
}
export type Coat=ReturnType<typeof dusty>
// `soil` from 0 to 1: how it spent the night. `shine`: what good weeks left.
export function dusty(l:Loose,soil:number,seed=1,shine=.2){
 const data=new Uint8Array(W*H*4),r=rand(seed*977+13),map=new T.DataTexture(data,W,H,T.RGBAFormat)
 map.magFilter=map.minFilter=T.LinearFilter
 // It lay on one side. There the dust is thick, with a cake of mud at the
 // hip, the elbow and the hock.
 const cakes=Array.from({length:9},(_,i)=>{const side=r()<.72?1:0,spot=[[-.72,1.22,.17],[-.60,.98,.13],[.30,.98,.14],[.50,1.08,.11],[-.80,.62,.09],[-.15,.98,.20],[.62,1.30,.08],[-.86,1.02,.10],[.60,.60,.07]][i];return {side,x:spot[0]+.1*(r()-.5),y:spot[1]+.1*(r()-.5),r:spot[2]*(.6+.7*r())}})
 const grid=Array.from({length:80*80},r),noise=(x:number,y:number)=>{const i=Math.floor(x),j=Math.floor(y),f=ease(x-i),g=ease(y-j),at=(a:number,b:number)=>grid[((a%80+80)%80)*80+(b%80+80)%80];return (at(i,j)*(1-f)+at(i+1,j)*f)*(1-g)+(at(i,j+1)*(1-f)+at(i+1,j+1)*f)*g}
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const x=i/scale+left,y=j/scale,k=4*(j*W+i),a=.8*x+.6*y,b=.8*y-.6*x,n=.55*noise(a*9,b*9)+.3*noise(a*23+7,b*23)+.15*noise(b*61,a*61+3)
  for(let s=0;s<2;s++){
   let d=.16+.40*clip((y-1.35)/.35)+.22*clip((1.0-y)/.6)+(s?.22:0)
   // In drifts, as the straw let go of it.
   d*=clip(-.25+2.3*n,.15,1.45)
   d=Math.min(d,.60)
   for(const c of cakes)if(c.side===s)d+=.55*ease((1.55-Math.hypot(x-c.x,(y-c.y)*.8)/c.r)/1.35+.45*(n-.5))
   data[k+2*s]=Math.round(255*clip(d*soil*(1-.6*ease((x-.84)/.34))));data[k+2*s+1]=Math.round(128+100*shine)
  }
 }
 map.needsUpdate=true
 const {coatMap,twitch,clock}=dressed(l.material);coatMap.value=map;twitch.value.set(0,0,0,0)
 const at=(x:number,y:number,side:number)=>{const [u,v]=cell(x,y),i=Math.round(u),j=Math.round(v);return i<0||j<0||i>=W||j>=H?-1:4*(j*W+i)+(side<0?0:2)}
 return {
  map,twitch,clock,
  dust(p:T.Vector3){const k=at(p.x,p.y,p.z);return k<0?0:data[k]/255},
  laid(p:T.Vector3){const k=at(p.x,p.y,p.z);return k<0?0:data[k+1]/127.5-1},
  // One touch of the brush: where, how wide, how firm, and whether it went
  // with the hair (1) or against it (-1). Returns the dust that came out.
  stroke(p:T.Vector3,wide:number,firm:number,lay:number){
   // The bristles do not all press alike, and at the edge of the brush only some of them do.
   const [u,v]=cell(p.x,p.y),R=wide*scale*1.22,out={dust:0}
   for(let j=Math.max(0,Math.floor(v-R));j<=Math.min(H-1,v+R);j++)for(let i=Math.max(0,Math.floor(u-R));i<=Math.min(W-1,u+R);i++){
    const q=Math.hypot(i-u,j-v)/R*(1+.60*(noise(i*.21,j*.21)-.5)+.45*(noise(i*.63+9,j*.63)-.5));if(q>=1)continue
    const w=(1-ease((q-.12)/.88))**1.4*(.70+.60*noise(i*.9+31,j*.9))*firm
    for(let s=0;s<2;s++){
     // Over the back both sides are under the same brush.
     const near=(p.z<0)===(s===0)?1:Math.abs(p.z)<.06?1-Math.abs(p.z)/.06:0;if(!near)continue
     const k=4*(j*W+i)+2*s,was=data[k],take=was*clip(w*near*(lay>0?.20:.085)*(was>200?.45:1));data[k]=was-take;out.dust+=take/255
     data[k+1]+=(128+(lay>0?112:-92)-data[k+1])*clip(w*near*Math.abs(lay)*.24)
    }
   }
   map.needsUpdate=true;return out.dust
  },
  // Clean again, as far as one can see from the box.
  dispose(){if(coatMap.value===map)coatMap.value=clean();map.dispose()}
 }
}
