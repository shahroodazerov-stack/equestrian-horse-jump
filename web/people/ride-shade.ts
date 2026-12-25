// What his hands keep from the neck under them. A fist a finger's breadth over the coat takes most of the sky from it,
// and the map of the sun is too coarse for a rein. So the coat and the plaits work it out by themselves from eighteen
// round bars: two fists, two forearms, the spare rein in eight pieces, and the first half of each rein to the bit. Only for
// the lens in the saddle (`root.userData.eyes`), for every other picture `shadeNow.x` is nought and nothing is counted.
//
//  the sky     each bar covers a part of it, the more the nearer, and beyond a hand's breadth none
//  a lamp      whatever shines asks whether a bar stands in its way: hard close by, wide where the light is wide
import * as T from 'three'
import {softFrom} from '../sun-shadow'
import {V} from '../mesh'
const BARS=18,LONG=.20 // how far the shade of a hand on the sky reaches, metres
export type Shade={bars:number[],amount:number,root:T.Object3D,cover(m:T.Material):void}
const pars=`
 uniform vec4 shadeA[${BARS}],shadeB[${BARS}];uniform vec3 shadeNow,shadeBox;
 float shadeOn=0.;
 // How much of the sky the bars leave for this place. The sky is above, so what stands over it counts most.
 float underHands(vec3 p,vec3 n){
  float open_=1.;vec3 up_=normalize(n+.55*normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz));
  for(int i=0;i<${BARS};i++){
   vec3 a_=shadeA[i].xyz,ba_=shadeB[i].xyz-a_,pa_=p-a_;float r_=shadeA[i].w;
   vec3 d_=pa_-ba_*clamp(dot(pa_,ba_)/max(dot(ba_,ba_),1e-7),0.,1.);float l_=max(length(d_),r_*.8);
   float away_=l_-r_;if(away_>${LONG})continue;
   float faces_=clamp(.55+.45*dot(-d_,up_)/l_,0.,1.),near_=r_/l_;
   open_*=1.-shadeB[i].w*faces_*near_*(1.-smoothstep(.25*${LONG},${LONG},away_));
  }
  // Eighteen bars side by side are no roof: what the coat, the gloves and the sand give one another stays.
  return .36+.64*open_;
 }
 // How much of a lamp in that direction comes past them.
 float pastHands(vec3 p,vec3 l){
  float lit_=1.;
  for(int i=0;i<${BARS};i++){
   vec3 a_=shadeA[i].xyz,ba_=shadeB[i].xyz-a_,pa_=p-a_;float along_=dot(l,ba_),bb_=max(dot(ba_,ba_),1e-7),pb_=dot(pa_,ba_),t_=clamp((pb_-dot(pa_,l)*along_)/max(bb_-along_*along_,1e-7),0.,1.);
   vec3 q_=a_+ba_*t_-p;float s_=dot(q_,l);if(s_<-shadeA[i].w)continue;s_=max(s_,0.);
   float d_=length(q_-l*s_),w_=.0025+shadeNow.y*s_;
   // A lamp wider than the bar is never quite behind it.
   lit_*=1.-min(1.,2.4*shadeA[i].w/w_)*(1.-smoothstep(shadeA[i].w-w_,shadeA[i].w+w_,d_));
  }
  return .08+.92*lit_;
 }
`
export const lamp='#define RE_Direct(L,P,N,V,C,M,R) ',sum='vec3 totalDiffuse =',start='vec4 diffuseColor ='
export function shade(root:T.Object3D):Shade{
 const a=Array.from({length:BARS},()=>new T.Vector4(0,0,0,.001)),b=Array.from({length:BARS},()=>new T.Vector4()),now=new T.Vector3(),box=new T.Vector3()
 const uniforms={shadeA:{value:a},shadeB:{value:b},shadeNow:{value:now},shadeBox:{value:box}},view=new T.Matrix4(),p=V(),q=V(),low=V(),high=V()
 const out:Shade={bars:new Array(BARS*8).fill(0),amount:0,root,cover}
 let seen:T.Object3D|undefined,suns:T.DirectionalLight[]=[],count=0
 // From the place of the horse into that of the lens, once for each picture and material.
 const place=(scene:T.Object3D,camera:T.Camera)=>{
  now.x=out.amount;if(!out.amount)return
  if(seen!==scene||count++>400){seen=scene;count=0;suns=[];scene.traverse(o=>{if((o as T.DirectionalLight).isDirectionalLight&&o.castShadow)suns.push(o as T.DirectionalLight)})}
  // The strongest lamp says how wide a lamp is here: a sun, a sky behind glass, a row of lights.
  let best:T.DirectionalLight|undefined;for(const l of suns)if(l.visible&&(!best||l.intensity*l.color.g>best.intensity*best.color.g))best=l
  const c=best?.shadow.camera,r=best?.shadow.radius??0;now.y=c&&r>=softFrom&&r<softFrom+3?Math.min(.55,Math.max(.03,(r-softFrom)*(c.right-c.left)/(c.far-c.near))):.03
  view.multiplyMatrices(camera.matrixWorldInverse,root.matrixWorld);low.setScalar(1e9);high.setScalar(-1e9)
  for(let i=0,k=0;i<BARS;i++,k+=8){
   const s=out.bars;p.set(s[k],s[k+1],s[k+2]).applyMatrix4(view);q.set(s[k+4],s[k+5],s[k+6]).applyMatrix4(view)
   a[i].set(p.x,p.y,p.z,s[k+3]);b[i].set(q.x,q.y,q.z,s[k+7]);if(i<4){low.min(p).min(q);high.max(p).max(q)}
  }
  // Beyond this ball nothing is asked.
  box.copy(low).add(high).multiplyScalar(.5);now.z=low.distanceTo(high)*.5+.30
 }
 // A coat or a plait that knows of his hands. The words that it looks for are those of web/hide.ts and web/hair.ts.
 function cover(m:T.Material){
  const build=m.onBeforeCompile,key=m.customProgramCacheKey,before=m.onBeforeRender
  m.onBeforeCompile=(shader,r)=>{
   build.call(m,shader,r);Object.assign(shader.uniforms,uniforms)
   const f=shader.fragmentShader;if(![lamp,sum,start].every(w=>f.includes(w)))return // a coat without its maps
   shader.fragmentShader=pars+f.replace(lamp,lamp+'if(shadeOn>0.&&dot(L.color,vec3(1.))>0.)L.color*=mix(1.,pastHands(P+N*.002,L.direction),shadeNow.x);')
    .replace(start,'shadeOn=shadeNow.x>0.&&distance(-vViewPosition,shadeBox)<shadeNow.z?1.:0.;\n '+start)
    .replace(sum,`if(shadeOn>0.){float shade_=mix(1.,underHands(-vViewPosition,normalize(vNormal)),shadeNow.x);reflectedLight.indirectDiffuse*=shade_;reflectedLight.indirectSpecular*=shade_*shade_;reflectedLight.directSpecular*=.35+.65*shade_;}
     ${sum}`)
  }
  m.customProgramCacheKey=()=>key.call(m)+'-hands-3'
  m.onBeforeRender=function(r,s,c,...rest){before.call(this,r,s,c,...rest);place(s,c)}
 }
 return out
}
// What stands over the neck, written down once a tick. n counts the bars. strength: how much of the sky it takes at most.
export const bar=({bars}:Shade,i:number,from:T.Vector3,to:T.Vector3,radius:number,strength:number)=>{bars[8*i]=from.x;bars[8*i+1]=from.y;bars[8*i+2]=from.z;bars[8*i+3]=radius;bars[8*i+4]=to.x;bars[8*i+5]=to.y;bars[8*i+6]=to.z;bars[8*i+7]=strength}
