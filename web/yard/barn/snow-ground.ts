// New snow on the field, a hand deep. Nobody has been on it. Whoever walks through it
// leaves a hole for each hoof, a groove where the toe was dragged out, crumbs round it,
// and a hollow as long as a horse where one has rolled. A picture of 36 metres at the gate
// keeps all of it, and the shader looks into the holes, puts the sun on their edges and
// leaves their floor in the blue shade of the sky.
import * as T from 'three'
import {clip,mix,rand} from '../../mesh'
import {noiseShader} from '../../wild-ground'

export const thick=.115                                   // metres of snow
const wide=36,{sin,cos,hypot,exp,floor,ceil,max,min,round}=Math
export type SnowGround=ReturnType<typeof snowGround>
export function snowGround(root:T.Object3D,ground:(x:number,z:number)=>number,sun:T.Vector3,at:{x:number,z:number},low:boolean){
 const N=low?1024:2048,fine=wide/N,x0=at.x-wide/2,z0=at.z-wide/2,data=new Uint8Array(N*N*4),map=new T.DataTexture(data,N,N,T.RGBAFormat)      // three sends single rows only of pictures with four channels
 map.generateMipmaps=false;map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true
 // It lies over everything small and is a little deeper where the wind has put it down.
 const high=(x:number,z:number)=>ground(x,z)+thick+.022*sin(x*.9+1.3*sin(z*.37))*sin(z*.7+x*.21)
 const n=low?110:180,g=new T.PlaneGeometry(2,2,n,n).rotateX(-Math.PI/2),p=g.attributes.position as T.BufferAttribute
 // Fine near the gate and coarse out by the wood.
 const out=(u:number)=>u*(18+142*u*u)
 for(let i=0;i<p.count;i++){const x=clip(at.x+out(p.getX(i)),-158,158),z=clip(at.z+out(p.getZ(i)),-158,158);p.setXYZ(i,x,high(x,z),z)}
 g.computeVertexNormals()
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.86}),flat=max(.05,hypot(sun.x,sun.z))
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{prints:{value:map},patch_:{value:new T.Vector4(x0,z0,1/wide,1/wide)},toSun_:{value:new T.Vector3(sun.x/flat,sun.z/flat,sun.y/flat)},sunAt_:{value:sun}})
  s.vertexShader='varying vec3 at3;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nat3=(modelMatrix*vec4(transformed,1.)).xyz;')
  s.fragmentShader=`varying vec3 at3;uniform sampler2D prints;uniform vec4 patch_;uniform vec3 toSun_,sunAt_;${noiseShader}
   float shade_=0.,glint_=0.;vec3 bent_;
   vec2 snowAt(vec2 q){return texture2D(prints,(q-patch_.xy)*patch_.zw).rg;}
   float highAt(vec2 q){vec2 c=snowAt(q);return c.g*.050-c.r*${(thick*.94).toFixed(4)};}
  `+s.fragmentShader.replace('#include <map_fragment>',`{
    vec3 eye_=cameraPosition-at3;float d_=length(eye_);eye_/=d_;vec2 q_=at3.xz;
    // Drifts, the skin that the wind has left, and grains.
    vec3 a_=pn(q_*.42+3.),b_=pn(q_*vec2(2.1,1.3)+9.),c_=pn(q_*9.);vec2 slope_=(a_.yz-0.)*.42*.17+(b_.yz)*vec2(2.1,1.3)*.030*(1.-smoothstep(14.,46.,d_))+(c_.yz)*9.*.0042*(1.-smoothstep(3.,9.,d_));
    vec3 col=vec3(.835,.865,.905)*(.97+.05*b_.x);
    vec2 uv_=(q_-patch_.xy)*patch_.zw;
    if(uv_.x>.004&&uv_.y>.004&&uv_.x<.996&&uv_.y<.996&&d_<60.){
     // One looks past the near edge onto the far wall of the hole.
     vec2 see_=eye_.xz/max(.16,eye_.y);float h_=0.;for(int i=0;i<6;i++)h_=mix(h_,highAt(q_+see_*h_),.62);
     vec2 w_=q_+see_*h_,here_=snowAt(w_);float e_=${(fine*1.15).toFixed(4)},big_=smoothstep(10.,34.,d_);e_*=1.+2.*big_;
     vec2 rise_=vec2(highAt(w_+vec2(e_,0.))-highAt(w_-vec2(e_,0.)),highAt(w_+vec2(0.,e_))-highAt(w_-vec2(0.,e_)))/(2.*e_);
     slope_=slope_*(1.-.8*here_.r)+rise_*mix(.72,.58,big_);
     // Crumbs of broken snow, each a few centimetres wide.
     vec3 k_=pn(w_*31.),l_=pn(w_*67.+5.);float crumb_=here_.g*(1.-smoothstep(4.,16.,d_));slope_+=(k_.yz*31.*.0031+l_.yz*67.*.0009)*crumb_;
     for(int i=1;i<6;i++){float r_=float(i)*float(i)*.0085+.012;shade_=max(shade_,smoothstep(.004,.026,highAt(w_+toSun_.xy*r_)-h_-r_*toSun_.z));}
     float deep_=here_.r;col*=mix(vec3(1.),vec3(.50,.62,.78),smoothstep(.10,.95,deep_)*.80);
     // At the bottom of a deep one the grass looks through.
     col=mix(col,vec3(.30,.29,.19),smoothstep(.93,1.,deep_)*smoothstep(.45,.7,noise(w_*46.))*.55);
    }
    // One grain in some thousands lies just so.
    if(d_<11.){vec2 z_=floor(q_*210.);float r1_=h2(z_+.5);if(r1_>.985){vec3 f_=normalize(vec3(h2(z_+3.1)-.5,.55,h2(z_+7.7)-.5));glint_=pow(max(0.,dot(f_,normalize(eye_+sunAt_))),160.)*(1.-smoothstep(3.,11.,d_));}}
    bent_=normalize(normalize((inverse(viewMatrix)*vec4(vNormal,0.)).xyz)+vec3(-slope_.x,0.,-slope_.y));
    diffuseColor.rgb=col;
   }`).replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(bent_,0.)).xyz);')
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
    reflectedLight.directDiffuse*=1.-.94*shade_;reflectedLight.directSpecular*=1.-shade_;
    // Light goes a little way into snow and comes out blue.
    reflectedLight.indirectDiffuse*=vec3(1.05,1.08,1.13);reflectedLight.directSpecular+=reflectedLight.directDiffuse*glint_*9.;`)
 }
 m.customProgramCacheKey=()=>'snow-ground-'+low
 const o=new T.Mesh(g,m);o.name='Snow on the field';o.receiveShadow=true;o.castShadow=false;o.renderOrder=-6;root.add(o)
 let first=N,last=-1,from=N,to=-1,whole=true;const r=rand(7411),lump=Float32Array.from({length:4096},r)
 const rough=(i:number,j:number,s:number)=>{const x=i/s,y=j/s,a=floor(x),b=floor(y),u=x-a,v=y-b,h=(p:number,q:number)=>lump[(p*73+q*151)&4095];return mix(mix(h(a,b),h(a+1,b),u),mix(h(a,b+1),h(a+1,b+1),u),v)}
 // Everything within `reach` of a point, seen along a heading: `f` says how deep it is there and how crumbled.
 function stamp(x:number,z:number,heading:number,reach:number,f:(along:number,across:number,i:number,j:number)=>[number,number]){
  const i0=max(0,floor((x-reach-x0)/fine)),i1=min(N-1,ceil((x+reach-x0)/fine)),j0=max(0,floor((z-reach-z0)/fine)),j1=min(N-1,ceil((z+reach-z0)/fine));if(i0>i1||j0>j1)return
  const c=cos(heading),s=sin(heading)
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
   const dx=x0+(i+.5)*fine-x,dz=z0+(j+.5)*fine-z,[deep,crumb]=f(dx*c-dz*s,dx*s+dz*c,i,j),k=4*(j*N+i);if(deep>0)data[k]=max(data[k],round(255*min(1,deep)));if(crumb>0)data[k+1]=max(data[k+1],round(255*min(1,crumb)))
  }
  first=min(first,j0);last=max(last,j1);from=min(from,i0);to=max(to,i1)
 }
 const soft=(a:number,b:number,v:number)=>{const u=clip((v-a)/(b-a));return u*u*(3-2*u)}
 return {
  mesh:o,high,get sunk(){let n=0;for(let i=0;i<data.length;i+=4)n+=+(data[i]>120);return n*fine*fine},
  // One hoof, k times as large as that of a grown horse. The faster it goes, the longer
  // the groove behind and before it, and the further the crumbs fly.
  print(x:number,z:number,heading:number,speed:number,k=1){
   const back=.055+.030*min(6,speed),fore=.050+.020*min(6,speed),R=.082*k,own=r()*500|0,fast=clip((speed-2)/3)
   stamp(x,z,heading,.30+.16*fast,(a,b,i,j)=>{
    const wob=(rough(i+own,j,3.1)-.5)*.030+(rough(i,j+own,1.3)-.5)*.012,hole=hypot(a,b)/R+wob/R,line=a<0?hypot(b/.062,max(0,-a-back)/.05)+.45*clip(-a/back):hypot(b/.052,max(0,a-fore)/.05)+.35*clip(a/fore)
    const d=max(1-soft(.72,1.16,hole),.80*(1-soft(.55,1.12,line+wob*9))),far=max(0,hypot(a*.8-.05*fast,b)-R),near=exp(-far*(21-9*fast))
    return [d,d>.55?.25:near*(.25+.75*rough(i+own,j,2.4))*(a>0?1:.75)]
   })},
  // A nose goes in and is pulled up again.
  nose(x:number,z:number,heading:number,u:number){stamp(x,z,heading,.34,(a,b,i,j)=>{const w=hypot(a/.15,b/.085)+(rough(i,j,3)-.5)*.4,d=(1-soft(.6,1.12,w))*(.5+.5*u);return [d*.92,exp(-max(0,w-1)*3.2)*.75*rough(i,j,2)]})},
  // The place where one lies and rolls. `u` is how much of it is trodden flat already.
  hollow(x:number,z:number,heading:number,u:number){
   stamp(x,z,heading,1.9,(a,b,i,j)=>{const w=hypot(a/1.32,b/.86)+(rough(i,j,17)-.5)*.62+(rough(i,j,6)-.5)*.22,d=(1-soft(.74,1.08,w))*u;return [d*(.50+.42*rough(i,j,9)),(1-soft(.95,1.45,w))*u*(.35+.6*rough(i+9,j,3.4))]})},
  send(){if(whole){whole=false;first=N;last=-1;from=N;to=-1;return}if(last<first)return;for(let j=first;j<=last;j++)map.addUpdateRange(4*(j*N+from),4*(to-from+1));map.needsUpdate=true;first=N;last=-1;from=N;to=-1},
  dispose(){root.remove(o);g.dispose();m.dispose();map.dispose()}
 }
}
