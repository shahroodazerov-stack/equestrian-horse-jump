// Shaped ground: banks of turf behind the rail, and the far hills that close
// a view. Turf is the scanned lawn of the ring in the colours of its country.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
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
// Mountains that stand on their own ground: forest where a crown can hold on,
// bare rock where it is too steep, snow above a line. snow is a height, rock
// and wood are colours, steep says from which slope on the rock is bare.
export function wilds(murk:number,k:number,o:{rock?:number,rock2?:number,wood?:number,wood2?:number,snow?:number,steep?:number,crown?:number,streak?:number}={}){
 const m=new T.MeshStandardMaterial({roughness:.96}),c=(v:number)=>new T.Color(v).toArray().map(x=>x.toFixed(4)).join(','),q=(o.crown??9).toFixed(2)
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 at3,n3;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nat3=(modelMatrix*vec4(transformed,1.)).xyz;n3=normalize(mat3(modelMatrix)*normal);')
  s.fragmentShader=`varying vec3 at3,n3;${noise}
   vec2 cell(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,h=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),r=vec2(gh2(i+g),gh2(i+g+17.));float d=length(g+r*.8+.1-f);if(d<a){a=d;h=gh2(i+g+5.);}}return vec2(a,h);}
   float relief(vec2 w,float r){return mix(1.-cell(w/${q}).x,gn(w*vec2(.16,.035))*.8+gn(w*vec2(.5,.11))*.35,r);}
   vec3 lean_;float deep_;\n`+s.fragmentShader.replace('#include <map_fragment>',`{
    vec3 n=normalize(n3);float side=abs(n.x)>abs(n.z)?at3.z:at3.x,px=length(fwidth(at3))/${q};vec2 w=vec2(at3.x+at3.z*.21,at3.y*1.15-at3.z*.8),v=vec2(side,at3.y);
    float big=gn(w*.011)*.55+gn(w*.043)*.3+gn(w*.13)*.15,bare=smoothstep(${((o.steep??.62)+.09).toFixed(2)},${((o.steep??.62)-.09).toFixed(2)},n.y+.34*(big-.5)+.12*(gn(v*vec2(.09,.03))-.5));
    vec2 e=cell(w/${q});float crown=1.-e.x,near=1.-smoothstep(.22,.75,px);
    vec3 wood=mix(vec3(${c(o.wood??0x24401f)}),vec3(${c(o.wood2??0x4f6b2c)}),clamp(big*.9+(e.y-.5)*.55*near,0.,1.))*(.45+mix(.55,.95*crown,near));
    // Water runs down the face in dark tongues; ledges keep a strip of green.
    float warp=side+9.*gn(v*vec2(.02,.035))+3.*gn(v*vec2(.09,.13)),run=gn(vec2(warp*.075,at3.y*.009))*.42+gn(vec2(warp*.23+3.,at3.y*.02))*.30+gn(vec2(warp*.71,at3.y*.045))*.28,ledge=gn(v*vec2(.045,.12)+5.)*.6+gn(v*vec2(.15,.33))*.4;
    bare*=1.-.92*smoothstep(.56,.66,ledge+.16*(big-.5));
    vec3 rock=mix(vec3(${c(o.rock2??0x4c4640)}),vec3(${c(o.rock??0xa39684)}),smoothstep(${(.38-(o.streak??.1)).toFixed(2)},.62,run))*(.62+.42*gn(v*.09+big*3.)+.34*gn(v*vec2(.31,.24)));
    vec3 col=mix(wood,rock,bare);
    ${o.snow!==undefined?`float line=${o.snow.toFixed(1)}+${(o.snow*.22).toFixed(1)}*(gn(vec2(side*.018,at3.y*.01))-.5)*2.+${(o.snow*.1).toFixed(1)}*(run-.5)*2.;float white=smoothstep(-6.,10.,at3.y-line-26.*smoothstep(.62,.34,n.y));col=mix(col,vec3(.86,.89,.94)*(.86+.2*run),white);bare=mix(bare,1.,white);`:''}
    diffuseColor.rgb=col;deep_=mix(.42+.75*crown,1.,max(bare,1.-near));
    // Crowns and cracks lean towards the light, as long as they are wider than a dot.
    {float d=${(+q*.16).toFixed(2)},h0=relief(w,bare),hx=relief(w+vec2(d,0.),bare),hy=relief(w+vec2(0.,d),bare);lean_=vec3((h0-hx),(h0-hy)*.8,0.)*mix(4.2,2.2,bare)*near;}}`)
   .replace('#include <normal_fragment_maps>','normal=normalize(normal+mat3(viewMatrix)*(vec3(1.,0.,.21)*lean_.x+vec3(0.,1.,-.5)*lean_.y));')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.35;material.specularF90=.1;')
   .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=deep_;reflectedLight.directDiffuse*=mix(1.,deep_,.5);')
 }
 m.customProgramCacheKey=()=>'wilds'+JSON.stringify(o);return distant(m,murk,k)
}
// The mountain itself: h over a grid, foot is where it goes under. Finer near the middle when pinch is set.
export function massif(root:T.Object3D,m:T.Material,o:{x0:number,x1:number,z0:number,z1:number,nx:number,nz:number,h:(x:number,z:number)=>number,foot?:number,name:string,pinch?:number}){
 const p:number[]=[],i:number[]=[],{nx,nz}=o,foot=o.foot??-4,k=o.pinch??0,ease_=(t:number)=>{const s=2*t-1;return .5+.5*(s*(1-k)+k*s*s*s)}
 for(let j=0;j<=nz;j++)for(let a=0;a<=nx;a++){const x=o.x0+(o.x1-o.x0)*ease_(a/nx),z=o.z0+(o.z1-o.z0)*j/nz;p.push(x,max(foot-1,o.h(x,z)),z);if(j&&a){const q=j*(nx+1)+a;if(max(p[3*q+1],p[3*q-2],p[3*(q-nx-1)+1],p[3*(q-nx-2)+1])>foot)i.push(q-nx-2,q-1,q-nx-1,q-nx-1,q-1,q)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(i);g.computeVertexNormals();const e=new T.Mesh(g,m);e.name=o.name;e.userData.noShadow=true;root.add(e);return e
}
// Value noise in the plane, for shaping ground.
const hash=(x:number,y:number)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)}
export const ripple=(x:number,y:number)=>{const a=Math.floor(x),b=Math.floor(y),f=x-a,g=y-b,u=f*f*(3-2*f),v=g*g*(3-2*g);return (hash(a,b)*(1-u)+hash(a+1,b)*u)*(1-v)+(hash(a,b+1)*(1-u)+hash(a+1,b+1)*u)*v}
// Red sandstone: beds of the old sea floor one on another, joints that run
// down through them, dark varnish where rain has come over the edge.
export function sandstone(murk:number,k:number,o:{light?:number,deep?:number,bed?:number,dressed?:number}={}){
 const m=new T.MeshStandardMaterial({roughness:.94,side:T.DoubleSide}),c=(v:number)=>new T.Color(v).toArray().map(x=>x.toFixed(4)).join(','),b=(1/(o.bed??1)).toFixed(3)
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 at3,n3;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nat3=(modelMatrix*vec4(transformed,1.)).xyz;n3=normalize(mat3(modelMatrix)*normal);')
  s.fragmentShader=`varying vec3 at3,n3;${noise}
   // What stands proud: hard beds, the grain of the sand, knobs between the hollows.
   float face_(vec2 v){float w=v.y*${b}+1.1*gn(v*vec2(.045,.03))+.25*gn(v*.31);float bed=gn(vec2(.7,w*.62))*.6+gn(vec2(3.1,w*2.1))*.3+gn(vec2(5.3,w*6.3))*.14;float pit=smoothstep(.62,.9,gn(v*vec2(.42,.62)+9.))*.55+smoothstep(.6,.9,gn(v*vec2(1.3,1.9)))*.22;return bed+.22*gn(v*vec2(1.7,.35))+.12*gn(v*3.7)-pit;}
   vec3 lean_;float deep_;\n`+s.fragmentShader.replace('#include <map_fragment>',`{
    vec3 n=normalize(n3);vec3 a=abs(n);float side=a.x>a.z?at3.z+at3.x*.3:at3.x+at3.z*.3;vec2 v=a.y>.8?at3.xz*.7:vec2(side,at3.y);float px=max(length(dFdx(at3)),length(dFdy(at3))),near=1.-smoothstep(.12,.7,px),mid=1.-smoothstep(.5,2.6,px);
    float h=face_(v),w=at3.y*${b}+1.1*gn(v*vec2(.045,.03))+.25*gn(v*.31),band=gn(vec2(.7,w*.31)),fine=gn(vec2(3.1,w*1.5)),big=gn(v*.021+3.)*.6+gn(v*.07)*.4;
    vec3 rock=mix(vec3(${c(o.deep??0x8f4a2a)}),vec3(${c(o.light??0xd99a63)}),clamp(.12+.75*band+.45*(fine-.5)+.35*(big-.5),0.,1.));
    float run=gn(vec2(side*.23,at3.y*.018))*.6+gn(vec2(side*.83,at3.y*.05))*.4;rock=mix(rock,vec3(.085,.040,.026),smoothstep(.55,.80,run+.12*(big-.5))*.62*(1.-smoothstep(.45,.8,a.y)));
    rock=mix(rock,vec3(${c(o.light??0xd99a63)})*1.04,smoothstep(.55,.9,n.y)*.55);
    diffuseColor.rgb=rock*(.70+.5*mix(.6,h,mid));deep_=mix(1.,.45+.8*h,mid*${(.8-.55*(o.dressed??0)).toFixed(2)});
    {float e=.14+px*.7;vec2 g=vec2(face_(v+vec2(e,0.))-h,face_(v+vec2(0.,e))-h)/e;vec3 t=a.y>.8?vec3(1.,0.,0.):a.x>a.z?vec3(.29,0.,.96):vec3(.96,0.,.29);lean_=-(t*g.x+vec3(0.,1.,0.)*g.y)*mix(.16,.30,near)*mid*(1.+near*.4)*${(1-.7*(o.dressed??0)).toFixed(2)};}}`)
   .replace('#include <normal_fragment_maps>','normal=normalize(normal+mat3(viewMatrix)*lean_);')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.4;material.specularF90=.12;')
   .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=deep_;reflectedLight.directDiffuse*=mix(1.,deep_,.35);')
 }
 m.customProgramCacheKey=()=>'sandstone'+JSON.stringify(o);return distant(m,murk,k)
}
// Any skin over a grid, u along and v up. Several can share one material and one call.
export function skins(root:T.Object3D,m:T.Material,list:{P:(u:number,v:number)=>readonly number[],nu:number,nv:number,loop?:boolean}[],name:string){
 const all=list.map(({P,nu,nv,loop})=>{const p:number[]=[],i:number[]=[];for(let j=0;j<=nv;j++)for(let a=0;a<=nu;a++){p.push(...P(a/nu,j/nv));if(j&&a){const q=j*(nu+1)+a;i.push(q-nu-2,q-nu-1,q-1,q-nu-1,q,q-1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(i);g.computeVertexNormals()
  if(loop){const n=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu,v=new T.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}}return g})
 const e=new T.Mesh(all.length>1?mergeGeometries(all):all[0],m);e.name=name;e.castShadow=e.receiveShadow=true;root.add(e);return e
}
// A high mountain far away: rock in beds, snow that lies where it is not too
// steep and fills the gullies, woods at the foot. The air grows thicker towards
// the foot (mist), so the outline never stands on the horizon like a card.
export type Summit={x0:number,x1:number,z0:number,z1:number,nx:number,nz:number,h:(x:number,z:number)=>number,name:string,murk:number,k:number,mist?:number,damp?:number,rock:number,rock2:number,white?:number,line:number,soft:number,gully?:number,steep?:number,tree?:number,wood?:number,wood2?:number,grain?:number,run?:number}
// run is how much of the pattern runs straight down (1) instead of along the beds (0).
export function summit(root:T.Object3D,o:Summit){
 const p:number[]=[],i:number[]=[],dip:number[]=[],{nx,nz}=o,H:number[]=[],W=nx+1,at=(j:number,a:number)=>H[Math.max(0,Math.min(nz,j))*W+Math.max(0,Math.min(nx,a))],cell=((o.x1-o.x0)/nx+(o.z1-o.z0)/nz)/2
 for(let j=0;j<=nz;j++)for(let a=0;a<=nx;a++)H.push(max(-6,o.h(o.x0+(o.x1-o.x0)*a/nx,o.z0+(o.z1-o.z0)*j/nz)))
 for(let j=0;j<=nz;j++)for(let a=0;a<=nx;a++){const y=at(j,a);p.push(o.x0+(o.x1-o.x0)*a/nx,y,o.z0+(o.z1-o.z0)*j/nz);dip.push(((at(j-1,a)+at(j+1,a)+at(j,a-1)+at(j,a+1))/4-y)/cell);if(j&&a){const q=j*W+a;if(max(H[q],H[q-1],H[q-W],H[q-W-1])>-5)i.push(q-W-1,q-1,q-W,q-W,q-1,q)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('dip',new T.Float32BufferAttribute(dip,1));g.setIndex(i);g.computeVertexNormals()
 const c=(v:number)=>'vec3('+new T.Color(v).toArray().map(x=>x.toFixed(4)).join(',')+')',n=(v:number)=>v.toFixed(4),s0=o.grain??1,run=o.run??1,m=new T.MeshStandardMaterial({roughness:.95})
 m.onBeforeCompile=s=>{
  s.vertexShader='attribute float dip;varying vec3 at3,n3;varying float dip_;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nat3=(modelMatrix*vec4(transformed,1.)).xyz;n3=normalize(mat3(modelMatrix)*normal);dip_=dip;')
  s.fragmentShader=`varying vec3 at3,n3;varying float dip_;${noise}
   float beds(vec2 v){return gn(vec2(v.x*.006,v.y*.11+4.*gn(v*.012)))*.55+gn(vec2(v.x*.021+7.,v.y*.29+2.*gn(v*.03)))*.45;}
   float runs(vec2 v){float w=v.x+7.*gn(v*vec2(.03,.05));return gn(vec2(w*.09,v.y*.016))*.5+gn(vec2(w*.24,v.y*.045))*.3+gn(vec2(w*.55,v.y*.12))*.2;}
   float crag(vec2 v){return beds(v)*${n(1-.55*run)}+runs(v)*${n(.55*run)};}
   vec3 lean_;float deep_;\n`+s.fragmentShader.replace('#include <map_fragment>',`{
    vec3 n=normalize(n3);vec2 v=vec2(at3.x+at3.z*.37,at3.y)/${n(s0)};float y=at3.y,big=gn(v*vec2(.013,.02)),mid=gn(v*vec2(.05,.075)),fine=gn(v*vec2(.17,.25)),h0=crag(v);
    vec3 rock=mix(${c(o.rock2)},${c(o.rock)},smoothstep(.34,.66,h0+.2*(mid-.5)))*(.74+.5*fine);
    float lie=n.y+dip_*${n(o.gully??.5)}+.22*(mid-.5)+${n(.16*run)}*(runs(v)-.5),deepness=dip_*${n((o.gully??.5)*o.soft)};
    float snow=smoothstep(${n((o.steep??.62)-.09)},${n((o.steep??.62)+.09)},lie)*smoothstep(${n(o.line-o.soft)},${n(o.line+o.soft)},y+${n(o.soft*1.5)}*(big-.5)+${n(o.soft*.9*run)}*(runs(v)-.5)+deepness);
    float green=smoothstep(${n((o.tree??-99)+24)},${n((o.tree??-99)-24)},y+34.*(big-.5)+20.*(mid-.5))*smoothstep(.40,.62,n.y+.2*(fine-.5));
    vec3 col=mix(rock,mix(${c(o.wood??0x2d4427)},${c(o.wood2??0x66793f)},clamp(big*.8+mid*.5-.1,0.,1.))*(.7+.55*fine),green);
    col=mix(col,${c(o.white??0xeef2f7)}*(.88+.16*runs(v)),snow);diffuseColor.rgb=col;deep_=mix(.62+.55*h0,1.,snow*.8);
    vec2 g=vec2(crag(v+vec2(${n(2.2)},0.))-h0,crag(v+vec2(0.,${n(2.2)}))-h0);lean_=-vec3(g.x,g.y,0.)*mix(3.4,1.1,max(snow,green));}`)
   .replace('#include <normal_fragment_maps>','normal=normalize(normal+mat3(viewMatrix)*lean_);')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.35;material.specularF90=.1;')
   .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=deep_;')
   .replace('#include <fog_fragment>',`float far_=vFogDepth*${n(o.k)}*(1.+${n(o.mist??1.5)}*exp(-max(at3.y,0.)/${n(o.damp??60)}));vec3 through=exp(-far_*vec3(1.55,2.15,3.6)*1e-5*${n(o.murk)});gl_FragColor.rgb=gl_FragColor.rgb*through+fogColor*.92*(1.-through);`)
 }
 m.customProgramCacheKey=()=>'summit'+JSON.stringify({...o,h:0});const e=new T.Mesh(g,m);e.name=o.name;e.frustumCulled=false;e.userData.noShadow=true;root.add(e);return e
}
// Dunes, a beach, dry pasture: sand in ripples with grass that holds it where
// it can. cover is the share of grass, high adds more of it with the height.
export function strand(o:{sand:number,sand2?:number,grass:number,grass2:number,cover:number,high?:number,rib?:number,wet?:number}){
 const c=(v:number)=>'vec3('+new T.Color(v).toArray().map(x=>x.toFixed(4)).join(',')+')',n=(v:number)=>v.toFixed(3),m=new T.MeshStandardMaterial({roughness:.96})
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 at3,n3;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nat3=(modelMatrix*vec4(transformed,1.)).xyz;n3=normalize(mat3(modelMatrix)*normal);')
  s.fragmentShader=`varying vec3 at3,n3;${noise}\nvec2 tilt_;float deep_;\n`+s.fragmentShader.replace('#include <map_fragment>',`{
   vec2 q=vec2(at3.x+at3.z*.23,at3.z-at3.y*1.2-at3.x*.2);float px=max(length(dFdx(at3)),length(dFdy(at3))),near=1.-smoothstep(.03,.22,px),mid_=1.-smoothstep(.3,1.6,px),big=gn(q*.045)*.55+gn(q*.13)*.3+gn(q*.41)*.15,fine=gn(q*2.3)*.5+gn(q*6.1)*.5,blade=gn(vec2(q.x*9.,q.y*2.6))*.6+gn(vec2(q.x*21.,q.y*5.))*.4;
   float g=smoothstep(.52,.64,big+.26*(gn(q*.83)-.5)+${n(o.cover-.5)}+${n(o.high??0)}*at3.y+.22*(fine-.5)*mid_);
   float rib=sin(q.y*${n(o.rib??14)}+3.*gn(q*.5)+1.4*gn(q*1.7));
   vec3 sand=mix(${c(o.sand)},${c(o.sand2??o.sand)},gn(q*.21+5.))*(.86+.22*fine)*(1.+.07*rib*near);
   vec3 grass=mix(${c(o.grass)},${c(o.grass2)},clamp(gn(q*.17+9.)*.7+blade*.6*mid_-.1,0.,1.))*(.66+.62*mix(.5,blade,mid_));
   diffuseColor.rgb=mix(sand,grass,g);deep_=mix(1.,.62+.5*blade,g*mid_);tilt_=mix(vec2(.03,.16*cos(q.y*${n(o.rib??14)}+3.*gn(q*.5)))*near,vec2(gn(q*3.1)-.5,gn(q*3.7+4.)-.5)*.9*mid_,g);}`)
   .replace('#include <normal_fragment_maps>','normal=normalize(normal+mat3(viewMatrix)*vec3(tilt_.x,0.,tilt_.y));')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.4;material.specularF90=.12;')
   .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=deep_;')
 }
 m.customProgramCacheKey=()=>'strand'+JSON.stringify(o);return m
}
