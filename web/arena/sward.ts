// Shaped ground: banks of turf behind the rail, and the far hills that close
// a view. Turf is the scanned lawn of the ring in the colours of its country.
import * as T from 'three'
import {scan} from '../ground-scan'
import {regions} from '../estate-styles'

const {max,min,hypot}=Math
const noise=`float gh2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh2(i),gh2(i+vec2(1.,0.)),f.x),mix(gh2(i+vec2(0.,1.)),gh2(i+1.),f.x),f.y);}`
// Mown on the level, long and darker where it is steep. bare shows soil or rock through it.
export function turfed(region:string,{bare=0x9a8a68,wild=.35,mown=0}:{bare?:number,wild?:number,mown?:number}={}){
 const r=regions[region],m=new T.MeshStandardMaterial({roughness:.95}),pic=scan('turf'),lean=scan('turf-n')
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{pic:{value:pic??null},lean:{value:lean??null},lawn_:{value:new T.Color(r.lawn)},field_:{value:new T.Color(r.field)},bare_:{value:new T.Color(bare)}})
  s.vertexShader='varying vec3 at3,n3;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nat3=(modelMatrix*vec4(transformed,1.)).xyz;n3=normalize(mat3(modelMatrix)*normal);')
  s.fragmentShader=`varying vec3 at3,n3;uniform sampler2D pic,lean;uniform vec3 lawn_,field_,bare_;${noise}\nvec2 tilt_;float deep_;\n`+s.fragmentShader.replace('#include <map_fragment>',`{
   // Laid along the slope, so that a steep face is not drawn out.
   vec2 q=vec2(at3.x+at3.z*.31,at3.z*.95-at3.x*.31-at3.y*1.25);float away=smoothstep(25.,120.,length(vViewPosition)),steep=smoothstep(.93,.62,n3.y);
   ${pic?'vec3 mean=vec3(.1376,.2424,.0239);float grain=mix(dot(texture2D(pic,q*.62).rgb/mean,vec3(.3,.6,.1)),dot(texture2D(pic,q.yx*.23+.3).rgb/mean,vec3(.3,.6,.1)),.35);vec3 gn_=texture2D(lean,q*.62).xyz;':'float grain=1.;vec3 gn_=vec3(.5,.5,1.);'}
   float big=gn(q*.021+7.)*.5+gn(q*.083)*.3+gn(q*.31)*.2,tuft=gn(q*1.9)*.55+gn(q*4.7)*.45;
   vec3 c=vec3(.60,.62,.66)*mix(lawn_,field_,clamp(${wild.toFixed(2)}+.45*(big-.5)+.1*steep,0.,1.))*(.55+.45*grain)*(.78+.44*big);
   ${mown?`c*=1.+(1.-steep)*(step(.5,fract(at3.x/${(2*mown).toFixed(2)}))*.11-.055);`:''}
   c*=mix(1.,.5+.66*tuft,steep*.85);
   float worn=smoothstep(.66,.9,gn(q*.37+3.)+.25*steep+.12*(tuft-.5));c=mix(c,bare_*(.7+.5*tuft),worn*.3);
   diffuseColor.rgb=c;tilt_=(gn_.xy*2.-1.)*(1.-away*.8)*(.7+.8*steep);deep_=mix(1.,.72+.28*tuft,steep);}`)
   .replace('#include <normal_fragment_maps>','normal=normalize(normal+mat3(viewMatrix)*vec3(tilt_.x,0.,-tilt_.y));')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.4;material.specularF90=.12;')
   .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=deep_;')
 }
 m.customProgramCacheKey=()=>'turfed'+wild+mown+!!pic;return m
}
// A grid lifted by h. Corners may be pinched by warp to follow a curved rail.
export function mound(root:T.Object3D,m:T.Material,o:{x0:number,x1:number,z0:number,z1:number,nx:number,nz:number,h:(x:number,z:number)=>number,name?:string}){
 const p:number[]=[],i:number[]=[],{nx,nz}=o
 for(let j=0;j<=nz;j++)for(let k=0;k<=nx;k++){const x=o.x0+(o.x1-o.x0)*k/nx,z=o.z0+(o.z1-o.z0)*j/nz;p.push(x,o.h(x,z),z);if(j&&k){const a=j*(nx+1)+k;if(max(p[3*a+1],p[3*a-2],p[3*(a-nx-1)+1],p[3*(a-nx-2)+1])>-.25)i.push(a-nx-2,a-1,a-nx-1,a-nx-1,a-1,a)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(i);g.computeVertexNormals()
 const e=new T.Mesh(g,m);e.name=o.name??'Turf bank';e.castShadow=e.receiveShadow=true;root.add(e);return e
}
export const ease=(a:number,b:number,x:number)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
// Air between the eye and something drawn k times nearer than it is.
export function distant(m:T.MeshStandardMaterial,murk:number,k:number){
 const before=m.onBeforeCompile,key=m.customProgramCacheKey()
 m.onBeforeCompile=(s,r)=>{before.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>',`float far_=vFogDepth*${k.toFixed(3)};vec3 through=exp(-far_*vec3(1.55,2.15,3.6)*1e-5*${murk.toFixed(2)});gl_FragColor.rgb=gl_FragColor.rgb*through+fogColor*.92*(1.-through);`)}
 m.customProgramCacheKey=()=>key+'far'+murk+k;return m
}
// Everything under root seen through k times more air. The copy keeps what the finish adds to the program.
export function aired(root:T.Object3D,murk:number,k:number){
 root.traverse(o=>{if(!(o instanceof T.Mesh))return;const m=o.material as T.MeshStandardMaterial,c=m.clone();c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey;delete c.userData.kept;o.material=distant(c,murk,k);o.frustumCulled=false;o.userData.noShadow=true})
}
// A range of hills beyond everything: h(u) over the length, faced towards the
// ring. paint colours a sheet laid over its front, u to the right and v up.
export function range(root:T.Object3D,o:{from:[number,number],to:[number,number],deep:number,h:(u:number,v:number)=>number,foot:number,murk:number,k:number,low:boolean,name:string,size:[number,number],paint:(c:CanvasRenderingContext2D,w:number,h:number)=>void}){
 const [ax,az]=o.from,[bx,bz]=o.to,L=hypot(bx-ax,bz-az),dx=(bx-ax)/L,dz=(bz-az)/L,nx=o.low?60:150,nz=o.low?8:16,p:number[]=[],uv:number[]=[],ix:number[]=[]
 // The foot is nearest. (dz,-dx) leads away from the ring when from is left of to.
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const u=i/nx,v=j/nz;p.push(ax+dx*L*u+dz*o.deep*v,o.foot+o.h(u,v),az+dz*L*u-dx*o.deep*v);uv.push(u,v);if(i&&j){const a=j*(nx+1)+i;ix.push(a-nx-2,a-nx-1,a-1,a-nx-1,a,a-1)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals()
 const c=document.createElement('canvas');[c.width,c.height]=o.size;o.paint(c.getContext('2d')!,...o.size);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const m=distant(new T.MeshStandardMaterial({map,roughness:1}),o.murk,o.k),e=new T.Mesh(g,m);e.name=o.name;e.frustumCulled=false;e.userData.noShadow=true;root.add(e);return e
}
