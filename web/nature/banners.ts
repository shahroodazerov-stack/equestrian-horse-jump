// The tall banners beside every cross-country fence, as cloth. One function
// says where each thread of the cloth is: hung by rings from a short yard, held
// to the pole along one side, folds that run down from the rings, a belly and
// waves from the wind that also bows the grass. The mesh is bent by it, and each
// pixel asks it again for its own normal, so a coarse mesh shows fine folds.
import * as T from 'three'
import {breath,windShader} from './wind'
import {print,figures} from './crest'
import type {C} from '../wild-houses'

export const wide=1.8,long=5.4,notch=.52
// The step of the landscape sets the seconds.
export const flutter={value:0}
export type Banner={x:number,y:number,z:number,turn:number,side:1|-1,num:number,seed:number}
// Right is red and left is white, that is the rule of the sport. Head, foot and
// thread are the colours of the place. What a surface gives back, linear.
const red:C=[.158,.0070,.0115],white:C=[.47,.455,.41]
const livery:Record<string,readonly [head:C,foot:C,thread:C]>={
 autumn:[[.022,.055,.030],[.30,.135,.020],[.44,.29,.07]],alps:[[.020,.060,.045],[.045,.115,.22],[.50,.45,.33]],jungle:[[.012,.085,.050],[.42,.24,.015],[.50,.36,.05]],
 shore:[[.016,.055,.120],[.36,.26,.145],[.50,.40,.24]],blossom:[[.030,.030,.125],[.42,.17,.22],[.52,.42,.30]],lavender:[[.090,.045,.170],[.38,.20,.045],[.48,.36,.14]],
 heather:[[.095,.038,.115],[.050,.062,.078],[.42,.38,.30]],bluegrass:[[.012,.075,.034],[.50,.49,.44],[.46,.38,.16]]
}
const fall=`
 // m: metres from the pole and metres down. w: gust, how it stands to the cloth (across, along), a number of its own.
 // The answer: away from the pole, down, out of the plane.
 vec3 hangs(vec2 m,vec4 w,float t){
  float u=m.x/${wide.toFixed(2)},v=m.y/${long.toFixed(2)},g=w.x,s=w.w*6.283,loose=u*(1.-exp(-3.2*v)),ring=min(1.,u*7.);
  // Folds from the rings. They wander a little on their way down, open out, and a hard wind pulls them flat.
  float f=sin(6.283*(2.55*u+.20*sin(2.3*v+s)+.05*sin(9.*v+s*2.)+w.w))*(.042+.078*smoothstep(0.,.6,v))*(1.25-.62*g)+sin(6.283*(4.*u+.25))*.042*exp(-m.y*1.3);
  // Each fold is sharper on its ridge than in its valley.
  f+=.022*sin(6.283*(5.1*u+.40*sin(2.3*v+s)+.10*sin(9.*v+s*2.)+2.*w.w)+.9)*(1.25-.62*g)*smoothstep(.02,.3,v);
  // From the upper corner at the pole the pull runs across to the loose edge.
  f+=.050*g*sin(5.4*(m.x*1.25-m.y*.62)+s)*smoothstep(.1,.9,v+u*.4);
  float a=4.7*t-3.9*m.x-1.15*m.y+s,b=8.6*t-7.2*m.x+1.7*m.y+s*2.3,c=13.7*t-10.5*m.x-3.1*m.y+s*4.1;
  float wave=g*(.27*loose*sin(a)+.085*loose*u*sin(b)+.022*loose*loose*sin(c)),belly=w.y*g*u*(1.25-.35*u)*v*(1.45-.45*v)*1.25;
  float pull=.105*(1.25-.62*g)*v+.17*g*loose+.13*belly*belly;
  return vec3(m.x*(1.-pull)+.05*w.z*g*loose,m.y*(1.-.010*u)-g*loose*(.16+.10*sin(a-.9))-.12*belly*belly*v+.028*abs(sin(12.566*u))*exp(-m.y*2.6),f*ring+wave+belly);
 }
`,placed=`{
   float foot=${long.toFixed(2)}-${notch.toFixed(2)}*(1.-abs(2.*uv.x-1.));m_=vec2(uv.x*${wide.toFixed(2)},uv.y*foot);
   turn_=vec2(cos(spot.w),sin(spot.w));vec2 along=vec2(turn_.x,-turn_.y),out_=vec2(turn_.y,turn_.x);
   wind_=vec4(clamp(.20+gustAt(spot.xz,flutter)*1.35,0.,1.2),dot(breath.xy,out_),dot(breath.xy,along),own.z);own_=vec3(own.xy,flutter);
   vec3 h=hangs(m_,wind_,flutter);transformed=vec3(spot.x+along.x*h.x+out_.x*h.z,spot.y-h.y,spot.z+along.y*h.x+out_.y*h.z);}`
const head='attribute vec4 spot,own;uniform float flutter;varying vec2 m_;varying vec4 wind_;varying vec3 own_;varying vec2 turn_;\n'+windShader+fall
const bend=(s:{vertexShader:string,uniforms:Record<string,T.IUniform>})=>{s.uniforms.flutter=flutter;s.uniforms.breath=breath;s.vertexShader=head+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed;'+placed)}
const v3=(c:C)=>`vec3(${c.map(n=>n.toFixed(4)).join(',')})`
let sheet:T.Texture|undefined
function material(land:string,low:boolean){
 if(!sheet&&typeof document!=='undefined'){sheet=new T.CanvasTexture(print(low?256:512));sheet.anisotropy=low?1:8;sheet.wrapS=sheet.wrapT=T.ClampToEdgeWrapping}
 const [top,foot,thread]=livery[land]??livery.autumn,lit=new T.MeshStandardMaterial({name:'Banner cloth',side:T.DoubleSide,roughness:.80})
 lit.onBeforeCompile=s=>{bend(s);s.uniforms.print_={value:sheet}
  s.fragmentShader=`uniform sampler2D print_;varying vec2 m_;varying vec4 wind_;varying vec3 own_;varying vec2 turn_;float hem_,fold_;
   ${fall}
   float box_(vec2 p,vec2 r){vec2 d=abs(p)-r;return max(d.x,d.y);}
   // How far a line is covered by this pixel.
   float inked(float d,float w){return clamp(.5-d/max(w,1e-4),0.,1.);}
   float figure(vec2 q,float n){if(abs(q.x)>.5||abs(q.y)>.5)return 0.;vec2 c=vec2(mod(n,${figures[0]}.),floor(n/${figures[0]}.));return texture2D(print_,vec2((c.x+.5+q.x*.98)/${figures[0]}.,1.-(c.y+.5+q.y*.98)/${figures[1]}.)).g;}
  `+s.fragmentShader
   .replace('#include <normal_fragment_begin>',`float faceDirection=1.;vec3 normal;{
     const float e=.02;vec3 h=hangs(m_,wind_,own_.z),a=hangs(m_+vec2(e,0.),wind_,own_.z)-h,b=hangs(m_+vec2(0.,e),wind_,own_.z)-h;
     vec3 n=normalize(cross(vec3(a.x,-a.y,a.z),vec3(b.x,-b.y,b.z)));vec2 along=vec2(turn_.x,-turn_.y),out_=vec2(turn_.y,turn_.x);
     normal=normalize(mat3(viewMatrix)*vec3(along.x*n.x+out_.x*n.z,n.y,along.y*n.x+out_.y*n.z));if(dot(normal,vViewPosition)<0.){normal=-normal;}
    }vec3 nonPerturbedNormal=normal;`)
   .replace('#include <map_fragment>',`{
     // Both faces are printed, so the figures read from either side.
     float side=own_.x,x=m_.x/${wide.toFixed(2)};if(!gl_FrontFacing)x=1.-x;vec2 q=vec2(x*${wide.toFixed(2)},m_.y);
     float w=length(fwidth(m_))*.75,foot=${long.toFixed(2)}-${notch.toFixed(2)}*(1.-abs(2.*x-1.)),below=(foot-q.y)*.87,edge=min(min(q.x,${wide.toFixed(2)}-q.x),min(q.y,below));
     vec3 field=side>0.?${v3(red)}:${v3(white)},ink=side>0.?${v3([.60,.55,.44])}:${v3(top)},thread=${v3(thread)};
     float head_=inked(q.y-.60,w),foot_=inked(below-.52,w);
     vec3 col=mix(field,${v3(top)},head_);col=mix(col,${v3(foot)},foot_);
     col=mix(col,thread,max(inked(abs(q.y-.62)-.022,w),inked(abs(below-.54)-.020,w)));
     // A cord sewn round the field, and a row of small lozenges on the head.
     float rim=min(min(q.x,${wide.toFixed(2)}-q.x)-.11,99.);col=mix(col,thread,inked(abs(rim)-.009,w)*(1.-head_)*(1.-foot_));
     vec2 z=vec2(mod(q.x+.0,.30)-.15,q.y-.36);col=mix(col,thread,inked((abs(z.x)*1.25+abs(z.y)-.085)*.62,w)*.92);
     // The horse in its wreath, and under it the number of the fence.
     vec2 h=vec2(q.x-.90,q.y-1.62)/1.38;float mark=0.;if(max(abs(h.x),abs(h.y))<.5)mark=texture2D(print_,vec2(h.x+.5,.5-h.y)).r;
     float n=own_.y,tens=floor(n/10.),ones=mod(n,10.);vec2 k=vec2(q.x-.90,q.y-3.32)/vec2(.70,1.06);
     mark=max(mark,n<10.?figure(k,n):max(figure(k+vec2(.51,0.),tens),figure(k-vec2(.51,0.),ones)));
     col=mix(col,ink,mark*.94);
     // The hem is doubled and sewn: a darker border, a dint along the seam, a thread that goes in and out.
     hem_=inked(edge-.052,w);float seam=inked(abs(edge-.052)-.004,w),run=edge>q.y-.001||edge>below-.001?q.x:q.y;col*=1.-.16*hem_;col*=1.-.42*seam;
     col=mix(col,thread*1.15,inked(abs(edge-.034)-.0035,w)*step(.38,fract(run*26.))*smoothstep(.012,.003,w));
     // Woven: threads close to the lens, uneven dye further off.
     float weave=sin(q.x*1500.)*sin(q.y*1500.)*smoothstep(.0016,.0004,w);col*=1.+.10*weave+.045*sin(q.x*3.1+own_.y)*sin(q.y*2.3+own_.y*1.7);
     diffuseColor.rgb=col;}`)
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
    #if NUM_DIR_LIGHTS>0
    {
     // Sun behind thin cloth: it glows in its own colour, more where it hangs single and least in the hem.
     vec3 l=directionalLights[0].direction;float back=max(0.,-dot(normal,l)),eye=pow(max(0.,dot(-geometryViewDir,l)),6.);
     vec3 dyed=pow(max(diffuseColor.rgb,vec3(1e-4)),vec3(.86));reflectedLight.directDiffuse+=dyed*directionalLights[0].color*RECIPROCAL_PI*back*(.34+.40*eye)*(1.-.55*hem_);
    }
    #endif`)
   .replace('#include <aomap_fragment>',`{
     // The bottom of a fold sees less of the sky.
     float e=.16;vec3 a=hangs(m_,wind_,own_.z),b=hangs(m_+vec2(e,0.),wind_,own_.z),c=hangs(m_-vec2(e,0.),wind_,own_.z);float dip=(b.z+c.z-2.*a.z)*(gl_FrontFacing?1.:-1.),ao=1.-clamp(dip*3.4,-.12,.45);
     reflectedLight.indirectDiffuse*=ao;reflectedLight.directDiffuse*=mix(1.,ao,.45);}`)
 }
 lit.customProgramCacheKey=()=>'cloth banner '+land+low
 const cast=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});cast.onBeforeCompile=bend;cast.customProgramCacheKey=()=>'cloth banner shade'
 return {lit,cast}
}
// A piece of cloth, u across and v down, seen from its front.
function weft(n:number,m:number,room:number){
 const g=new T.InstancedBufferGeometry(),p:number[]=[],uv:number[]=[],idx:number[]=[]
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){p.push(i/n*wide,-j/m*long,0);uv.push(i/n,j/m);if(i<n&&j<m){const a=j*(n+1)+i;idx.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}}
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(p.map((_,i)=>i%3===2?1:0),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx)
 for(const k of ['spot','own']){const a=new T.InstancedBufferAttribute(new Float32Array(4*room),4);a.setUsage(T.DynamicDrawUsage);g.setAttribute(k,a)}
 return g
}
const lens=new T.Frustum(),grid=new T.Matrix4(),ball=new T.Sphere()
// Hangs all of them. Those near the lens get a fine mesh, the rest a coarse one; what nobody sees is left out.
export const close=4
// Where the masts of a land stand, for whoever asks what is in the water (foot-rings.ts).
export const masts=new WeakMap<T.Object3D,readonly Banner[]>()
export function hang(root:T.Object3D,land:string,all:readonly Banner[],low:boolean){
 masts.set(root,all)
 if(!all.length)return
 const {lit,cast}=material(land,low),fine=weft(low?6:12,low?10:26,close),plain=weft(low?4:6,low?4:7,all.length)
 const middle=new T.Box3().setFromPoints(all.map(b=>new T.Vector3(b.x,b.y,b.z))).getBoundingSphere(new T.Sphere());middle.radius+=long+2
 const meshes=[plain,fine].map((g,i)=>{g.boundingSphere=middle.clone();const o=new T.Mesh(g,lit);o.name=i?'Fence banners near':'Fence banners';o.customDepthMaterial=cast;o.castShadow=!low;o.receiveShadow=true;o.frustumCulled=false;root.add(o);return o})
 const rows=all.map(b=>[[b.x,b.y,b.z,b.turn],[b.side,b.num,b.seed,0]] as const);let last=''
 const fill=(g:T.InstancedBufferGeometry,list:readonly number[])=>{const a=g.getAttribute('spot'),b=g.getAttribute('own');list.forEach((k,i)=>{a.setXYZW(i,...rows[k][0] as unknown as [number,number,number,number]);b.setXYZW(i,...rows[k][1] as unknown as [number,number,number,number])});a.needsUpdate=b.needsUpdate=true;g.instanceCount=list.length}
 const pick=(from:T.Vector3,seen?:T.Frustum)=>{
  const list=all.map((b,i)=>[Math.hypot(b.x-from.x,b.z-from.z),i] as const).filter(([d,i])=>d<130||d<900&&(!seen||seen.intersectsSphere(ball.set(new T.Vector3(all[i].x,all[i].y-long/2,all[i].z),9)))).sort((a,b)=>a[0]-b[0])
  const near=list.filter(([d])=>d<(low?26:60)).slice(0,close).map(e=>e[1]),rest=list.slice(near.length).map(e=>e[1]),key=near.join()+'|'+rest.join();if(key===last)return;last=key;fill(fine,near);fill(plain,rest)
 }
 pick(new T.Vector3(all[0].x,0,all[0].z))
 // Chosen for the frame that follows. Whatever stands within 130 metres is always there, so a cut shows no gap.
 meshes[0].onBeforeRender=(_r,_s,camera)=>{if(!(camera instanceof T.PerspectiveCamera))return;lens.setFromProjectionMatrix(grid.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));pick(ball.center.setFromMatrixPosition(camera.matrixWorld).clone(),lens)}
}
