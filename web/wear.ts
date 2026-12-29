import * as T from 'three'
import {decoded} from './view/textures'

// Marks of use for everything painted. The grain follows the length of each
// board, chips and rubs sit on top of it, dust gathers in patches and soil
// splashes up from the ground. Edges that people and poles knock against
// lose their paint first.
const sheet={value:null as T.Texture|null}
// What splashes up: the colour of the footing of the place, and 1 where it is sand and lies loose (arena/fences-craft.ts sets it).
export const footing={value:new T.Vector4(.105,.075,.046,0)}
// Each place has its sand tinted after its photographs (web/light/places.ts), and what lies against a fence is the same sand. As light as before, only of its hue.
export const footingHue={value:new T.Vector3(1,1,1)}
let waiting:Promise<void>|undefined
export const loadWear=()=>waiting??=new T.TextureLoader().loadAsync('./wear/wear.webp').then(t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;sheet.value=decoded(t,'./wear/wear.webp')},e=>{waiting=undefined;throw e})

export type Use={grain?:number,chips?:number,grime?:number,splash?:boolean,pole?:boolean,relief?:number}
export function weathered<M extends T.MeshStandardMaterial>(m:M,{grain=.5,chips=.5,grime=.5,splash=false,pole=false,relief=1}:Use={}):M{
 const n=(v:number)=>v.toFixed(3),before=m.onBeforeCompile
 m.onBeforeCompile=(s,r)=>{
  before.call(m,s,r)
  s.uniforms.wearMap=sheet;s.uniforms.footing0=footing;s.uniforms.footingHue=footingHue
  s.vertexShader=(pole?'':'attribute vec3 along;\n')+'varying vec3 wearAt,wearN,wearA;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   {
    vec3 size=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));
    #ifdef USE_INSTANCING
    size*=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    #endif
    wearAt=position*size;wearN=normal/size;wearA=${pole?'vec3(uv,0.)':'along'};
   }`)
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
   uniform sampler2D wearMap;uniform vec4 footing0;uniform vec3 footingHue;varying vec3 wearAt,wearN,wearA;
   float wearRough,wearHigh;
   vec3 wearRelief(vec3 N,vec3 P,float h){
    vec3 q0=dFdx(P),q1=dFdy(P),r1=cross(q1,N),r2=cross(N,q0);float det=dot(q0,r1);
    vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);vec3 v=abs(det)*N-g;return dot(v,v)>1e-22?normalize(v):N;
   }`).replace('#include <color_fragment>',`#include <color_fragment>
   {vec4 footing_=vec4(footing0.rgb*footingHue,footing0.w);
    ${pole?`
    vec2 wuv=vec2(wearAt.x,wearA.y*.36),gx=dFdx(wuv),gy=dFdy(wuv);
    float off=floor(wearA.y);`:`
    vec3 wa=dot(wearA,wearA)>.1?normalize(wearA):vec3(1.,0.,0.),w1=normalize(cross(wa,abs(wa.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),w2=cross(wa,w1),wn=normalize(wearN);
    float n1=abs(dot(wn,w1)),n2=abs(dot(wn,w2)),na=abs(dot(wn,wa));
    vec3 u_=na>max(n1,n2)?w1:wa,v_=na>max(n1,n2)?w2:n2>n1?w1:w2,px=dFdx(wearAt),py=dFdy(wearAt);
    vec2 wuv=vec2(dot(wearAt,u_),dot(wearAt,v_)),gx=vec2(dot(px,u_),dot(px,v_)),gy=vec2(dot(py,u_),dot(py,v_));
    wuv+=vec2(dot(sign(wn),vec3(.31,.57,.83)),dot(sign(wn),vec3(.17,.71,.39)))*step(.5,abs(na-.5)+.5);`}
    vec3 near_=textureGrad(wearMap,wuv*1.35,gx*1.35,gy*1.35).rgb;
    vec3 wide=textureGrad(wearMap,wuv.yx*vec2(.31,.23)+.37,gx.yx*.3,gy.yx*.3).rgb;
    float light_=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
    // Enamel fades a little and never quite reaches the colour in the tin.
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(light_),.07);
    diffuseColor.rgb*=1.+${n(grain)}*.26*(near_.r-.5);
    vec3 bent=fwidth(normalize(wearN)),step_=fwidth(wearAt);
    float edge=smoothstep(35.,130.,length(bent)/max(length(step_),1e-5))*smoothstep(.0045,.0009,length(step_));
    float knock=clamp(edge*(.45+1.2*wide.b),0.,1.)${pole?'+.8*smoothstep(.045,.0,abs(abs(wearA.x-.5)-.485))':''};
    float chip=smoothstep(.62-.34*knock,.86-.34*knock,near_.g+.22*(wide.g+near_.b-.5))*${n(chips)}*1.6;
    chip=min(1.,chip);
    // A light primer shows at the rim, bare timber where it went deep.
    vec3 bare=mix(vec3(.50,.48,.43),vec3(.30,.215,.135),smoothstep(.55,.95,near_.g));
    diffuseColor.rgb=mix(diffuseColor.rgb,bare,chip*.72);
    float dust=smoothstep(.46,.80,wide.b*.62+near_.b*.38)*${n(grime)};
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.66,.61,.54)+vec3(.012,.010,.007),dust*.55);
    ${splash?`
    float low_=exp(-max(wearAt.y,0.)*7.5),mud=smoothstep(.52,.86,near_.b*.45+near_.g*.35+low_*.72);
    diffuseColor.rgb=mix(diffuseColor.rgb,footing_.rgb,mud*.62);dust=max(dust,mud);
    {float y_=max(wearAt.y,0.),grit=.60*near_.b+.40*wide.b,lies=footing_.w*max(smoothstep(.010,.0,y_-.095*grit),clamp(normalize(wearN).y,0.,1.)*smoothstep(.30,.08,y_)*smoothstep(.40,.50,grit));
    diffuseColor.rgb=mix(diffuseColor.rgb,footing_.rgb*vec3(1.95,1.82,1.60)*(1.+.7*(near_.b-.4)),lies*.94);dust=max(dust,lies);}`:''}
    wearRough=.30*dust+.25*chip+.10*(near_.r-.5);
    wearHigh=(near_.r-.5)*.00042*${n(grain)}*2.-chip*.0006;
   }`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+wearRough,.05,1.);')
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   normal=wearRelief(normal,-vViewPosition,wearHigh*${n(relief)});`)
 }
 const key=m.customProgramCacheKey.bind(m)
 m.customProgramCacheKey=()=>key()+`wear${grain},${chips},${grime},${splash},${pole},${relief}`
 return m
}

// The longest side of a part, in the frame of whatever it is merged into.
const size=new T.Vector3(),way=new T.Vector3()
export function lengthwise(g:T.BufferGeometry,to:T.Matrix4,count:number){
 g.boundingBox??(g.computeBoundingBox())
 g.boundingBox!.getSize(size)
 const e=to.elements,s=[0,1,2].map(i=>size.getComponent(i)*Math.hypot(e[4*i],e[4*i+1],e[4*i+2])),i=s.indexOf(Math.max(...s))
 way.set(e[4*i],e[4*i+1],e[4*i+2]).normalize()
 const a=new Int8Array(count*4)
 for(let j=0;j<count;j++){a[4*j]=Math.round(way.x*127);a[4*j+1]=Math.round(way.y*127);a[4*j+2]=Math.round(way.z*127)}
 return new T.BufferAttribute(a,4,true)
}

// A block with its edges eased by `r`. Corners shade as one rounded surface.
export function eased(w:number,h:number,d:number,r:number){
 const pos:number[]=[],nor:number[]=[],idx:number[]=[],half=[w/2,h/2,d/2],at:Record<string,number>={}
 for(let axis=0;axis<3;axis++)for(const s of [-1,1]){
  const u=(axis+1)%3,v=(axis+2)%3,base=pos.length/3
  for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   const p=[0,0,0],n=[0,0,0];p[axis]=s*half[axis];p[u]=i*(half[u]-r);p[v]=j*(half[v]-r);n[axis]=1.0*s;n[u]=.16*i;n[v]=.16*j
   const l=Math.hypot(...n),sign=[0,0,0];sign[axis]=s;sign[u]=i;sign[v]=j
   at[axis+':'+sign]=pos.length/3;pos.push(...p);nor.push(n[0]/l,n[1]/l,n[2]/l)
  }
  if(s>0)idx.push(base,base+1,base+2,base,base+2,base+3);else idx.push(base,base+2,base+1,base,base+3,base+2)
 }
 for(let axis=0;axis<3;axis++){
  const u=(axis+1)%3,v=(axis+2)%3
  for(const i of [-1,1])for(const j of [-1,1]){
   const key=(face:number,e:number)=>{const s=[0,0,0];s[axis]=e;s[u]=i;s[v]=j;return at[face+':'+s]}
   const a=key(u,-1),b=key(u,1),c=key(v,1),q=key(v,-1)
   if(i*j>0)idx.push(a,c,b,a,q,c);else idx.push(a,b,c,a,c,q)
  }
 }
 for(const i of [-1,1])for(const j of [-1,1])for(const k of [-1,1]){
  const s=[i,j,k],a=at['0:'+s],b=at['1:'+s],c=at['2:'+s]
  if(i*j*k>0)idx.push(a,b,c);else idx.push(a,c,b)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));g.setIndex(idx)
 return g
}
