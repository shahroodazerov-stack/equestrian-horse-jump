// Jumps for open country. Every surface is photographed; the outline stays inside the height and spread that the
// judges measure. The bodies are in web/nature/fence-bodies.ts, which one stands where in web/nature/fence-list.ts,
// steps, ditches and corners in web/nature/fence-ground.ts, and the tools for all of them in fence-bench.ts.
import * as T from 'three'
import {groundAt as built,terrain,type Course,type Gate} from '../content/courses'
import {trails} from '../content/country'
import {rand,clip,mesh} from './mesh'
import {picture} from './view/textures'
import {frameOf,weave} from './cloth'
import {scan} from './ground-scan'
import {sow} from './flora'
import {edgeOf} from './nature/ground-steps'
import {overgrown} from './nature/moss'
import {crafted,withSolid} from './nature/crafted'
import {bench,rock,Sheet,type Bench,type Skin} from './nature/fence-bench'
import {arch,reliefFrom} from './nature/fence-bodies'
import {bodyOf,foliage} from './nature/fence-list'
import {hangOf,nameOf} from './nature/fence-names'
import {drawProps,placeProp} from './nature/props'
import {corner,ditch,lipLog,revet} from './nature/fence-ground'
import {drawn} from './nature/fence-relief'
import type {Into} from './venue/gather'
import {Kit,L} from './wild-houses'
import {drawable} from './view/drawable'
const {sin,cos,PI,abs}=Math

const names=['bark','stone','timber','birch','ends'] as const
const sheets=new Map<string,T.Texture>()
let heights:{data:Uint8ClampedArray,size:number}|undefined,waiting:Promise<void>|undefined
export const loadCountry=()=>waiting??=Promise.all(names.flatMap(n=>[n,n+'-n']).map(async name=>{
 sheets.set(name,await picture('country/'+name,{srgb:!name.endsWith('-n'),repeat:true}))
 if(name==='stone-n'){
  // The height of each stone also moves the wall itself.
  const own=new Image();own.src='./country/'+name+'.webp';await drawable(own)
  const size=256,c=document.createElement('canvas');c.width=c.height=size
  const x=c.getContext('2d',{willReadFrequently:true})!;x.drawImage(own,0,0,size,size)
  heights={data:x.getImageData(0,0,size,size).data,size}
 }
})).then(()=>{},e=>{waiting=undefined;throw e})

reliefFrom(()=>heights)
// The carved log of a land, brought with it.
const logs:Record<string,string>={autumn:'fox',bluegrass:'hound',shore:'seal',blossom:'koi',jungle:'caiman',heather:'salmon',alps:'trout'}
const cut_=new Map<string,Promise<void>>()
export function loadCarved(land:string){
 const n=logs[land];if(!n)return
 let going=cut_.get(n);if(!going)cut_.set(n,going=Promise.all([picture('country/carved-'+n,{srgb:true}),picture('country/carved-'+n+'-o')]).then(([a,b])=>drawn(n,a,b),()=>{cut_.delete(n)}))
 return going
}
// How much grows on a trunk that has lain in this land for some winters.
const damp:Partial<Record<string,number>>={alps:.85,jungle:1.05,shore:.40,autumn:.95,blossom:1.15,lavender:.38,heather:1.0,bluegrass:.62}
export type Skins=Record<Skin,T.MeshStandardMaterial>
export function skins():Skins{
 const make=(name:Skin,rough:number,depth:number)=>{
  const map=name==='earth'?scan('trail'):sheets.get(name),relief=name==='earth'?scan('trail-n'):sheets.get(name+'-n')
  const m=new T.MeshStandardMaterial({name:'Country '+name,map,normalMap:relief??null,roughness:rough,vertexColors:true,side:T.DoubleSide})
  if(relief)m.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`
    vec3 relief=texture2D(normalMap,vNormalMapUv).xyz;vec2 slope=(relief.xy*2.-1.)*${depth.toFixed(2)};
    normal=normalize(tbn*vec3(slope,1.));
   `).replace('#include <aomap_fragment>',`
    float cavity=smoothstep(.02,.75,texture2D(normalMap,vNormalMapUv).z);
    reflectedLight.directDiffuse*=mix(.68,1.,cavity);reflectedLight.indirectDiffuse*=mix(.40,1.,cavity);reflectedLight.indirectSpecular*=cavity;
   `).replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.6;')
   m.customProgramCacheKey=()=>'country-'+depth
  }
  m.customProgramCacheKey=()=>'country-'+(relief?depth:0)
  if(name==='bark'&&relief)m.userData.moss=overgrown(m)
  return m
 }
 return {bark:make('bark',.93,1.5),stone:make('stone',.94,1.5),timber:make('timber',.86,1.4),birch:make('birch',.74,1.1),ends:make('ends',.92,.9),earth:make('earth',.96,1.6)}
}
export function groundAt(g:Gate,x:number,z:number,c?:Course){
 const u=g.p[0]+x*g.d[1]-z*g.d[0],v=g.p[1]-x*g.d[0]-z*g.d[1]
 return c?built(c,u,v)-built(c,...g.p):terrain(u,v)-terrain(...g.p)
}
// A fence is handed over without its course. Only a course with steps is asked for: there the ground is not the meadow.
const homes=new WeakMap<Gate,Course|null>()
export function homeOf(g:Gate){
 let c=homes.get(g);if(c===undefined)homes.set(g,c=trails.find(t=>t.steps&&t.g.some(q=>q.p[0]===g.p[0]&&q.p[1]===g.p[1]&&q.k===g.k))??null)
 return c??undefined
}

// The fence is built twice: as it is met from the saddle, and with a fifth of the corners for the far side of the park.
export const lodNear=42
export function countryJump(node:T.Group,g:Gate,low:boolean,skin:Skins,course?:Course){
 const {k}=g,c=homeOf(g),at=(x:number,z:number)=>groundAt(g,x,z,c),edge=edgeOf(c,g)
 const grown=skin.bark.userData.moss as {value:number}|undefined;if(course&&grown)grown.value=damp[course.land??'']??.5
 // A fence on a bank stands on the bank. Whoever set the group down may know only the meadow under it.
 if(c){const lift=built(c,...g.p)-node.position.y;if(Math.abs(lift)>.02){const on=new T.Group();on.position.y=lift;node.add(on);node.updateWorldMatrix(true,true);node=on}}
 const place=course??c,made=(root:T.Object3D,far:boolean,first:boolean)=>{
  const b=bench(node,g,far,at)
  if(edge)revet(b,c!,edge,k,first)
  // Nothing stands on a step. The flags are all there is.
  if(k!==7){
   if(g.corner)corner(b,g,first);else if(edge&&k===3)lipLog(b);else if(k===6)ditch(b,g)
   else{bodyOf(place,g)(b);if(first){if(k===5)green(b,place);foot(b,place);if(place&&nameOf(place,g)==='turf')lawn(b)}}
  }
  quarried(b.k,b.slabs,b.aged('stone'))
  // No log is quite round. What stands a finger above the measured height is planed off.
  for(const l of [b,b.free].flatMap(q=>[...Object.values(q.parts).map(s=>s.pos),q.k.p]))for(let i=1;i<l.length;i+=3)if(l[i]>g.h&&l[i]<g.h+.03&&abs(l[i-1])<g.w/2+.1)l[i]=g.h
  const name=['','','','Timber','Bank','Brush','Ditch','Step'][k]+' '+g.num+(g.alt?' • outside':'')+' '
  for(const [kind,s] of Object.entries(b.parts) as [Skin,Sheet][])if(s.pos.length)mesh(root as T.Group,s.geometry(kind==='earth'||kind==='ends'?undefined:b.aged(kind)),skin[kind]).name=name+kind
  // The log that its clips let go of, see loose-log.ts.
  for(const [kind,s] of Object.entries(b.free.parts) as [Skin,Sheet][])if(s.pos.length){const o=mesh(root as T.Group,s.geometry(kind==='earth'||kind==='ends'?undefined:b.aged(kind)),skin[kind]);o.name=name+'log '+kind;o.userData.loose=true}
  if(b.free.k.p.length){const o=mesh(root as T.Group,withSolid(b.free.k),dressed(skin));o.name=name+'log rope';o.userData.loose=true}
  // Scans among it: one more call, near by only.
  if(b.things.length){for(const t of b.things)placeProp(root,t.name,...t.at,t.turn,{size:t.size});drawProps(root,false,true)}
  if(b.k.p.length)mesh(root as T.Group,withSolid(b.k),dressed(skin)).name=name+'dress'
  // The log under it throws the shadow already.
  for(const [g,m] of b.own){const o=mesh(root as T.Group,g,m);o.name=name+'carving';o.castShadow=false}
 }
 // On Performance too: nothing on a course comes nearer to the lens, and all of them together are thirty thousand triangles.
 const lod=new T.LOD(),[a,z]=[new T.Group(),new T.Group()];lod.name='Fence '+g.num;made(a,false,true);made(z,true,false);lod.addLevel(a,0);lod.addLevel(z,lodNear,.06);z.visible=false;node.add(lod)
 return pennants(node,g,low)
}
// Painted, woven, sewn and carved things share one material for all fences of a course.
const coats=new WeakMap<Skins,T.Material>()
const dressed=(skin:Skins)=>{let m=coats.get(skin);if(!m)coats.set(skin,m=crafted(.25));return m}
// Single stones, copings and what lies at the foot of a wall are of the pitted grey stone of the houses, and are drawn with
// all that is painted and carved.
function quarried(k:Kit,s:Sheet,aged?:Parameters<Sheet['geometry']>[0]){
 if(!s.pos.length)return
 const g=s.geometry(aged),[p,n,c]=['position','normal','color'].map(q=>g.getAttribute(q))
 for(const i of s.index){k.p.push(p.getX(i),p.getY(i),p.getZ(i));k.n.push(n.getX(i),n.getY(i),n.getZ(i));k.m.push(s.uv[2*i]*.9,s.uv[2*i+1]*.9,L.stucco);k.c.push(c.getX(i)*.39,c.getY(i)*.345,c.getZ(i)*.28)}
}
// The brush of the land in its frame: tips of fir, cypress and birch by the metre, with the few long ones that the shears
// missed. They give way to a horse.
function green(b:Bench,c?:Course){
 const {node,g,w,l,h,slim}=b,r=rand(g.num*733+(g.part||0)*97+g.alt),[hue,light]=foliage[c?.land??'']??foliage.plain,leaf=hue[(g.num+(g.part||0))%hue.length]
 if(slim){const n=3,wide=g.w/n;for(const [z,q] of [[-l*.45,.9],[-l*.70,1]])for(let i=0;i<n;i++)sow(node,'brush',new T.Vector3((-w+wide*(i+.5))*.94,h-(1-q)*.12-.02,z),(i*7+g.num+(q<1?1:0))%2?PI:0,new T.Vector3(wide*1.04,.9*q,Math.max(.8,l/.5)),[leaf,leaf],(.72+.3*r())*light)}
 else{const n=Math.round(g.w),wide=g.w/n;for(let i=0;i<n;i++)sow(node,'brush',new T.Vector3(-w+wide*(i+.5),h,-l/2),(i*7+g.num)%2?PI:0,new T.Vector3(wide*1.02,1,l/.35),[leaf,leaf],(.8+.35*r())*light)}
}
// The turf that a ditcher has cut and laid over a mound grows on: tufts of it out of the front, over the edge and on the crown.
function lawn(b:Bench){
 if(b.low)return
 const {node,g,w}=b,r=rand(g.num*577+31),o=arch(b),n=Math.round(w*(b.brush?15:22))
 for(let i=0;i<n;i++){const t=b.brush?.06+.36*r():.05+.78*r(),[y,z]=o.at(PI*t),k=.60+.36*r(),lie=1-(b.brush?.25:.55)*sin(PI*t)
  sow(node,'green',new T.Vector3((2*(i+r())/n-1)*(w-.05),y-.02,z+.045*cos(PI*t)),r()*6.28,new T.Vector3(k,k*(.70+.50*r())*lie,k),['white','white'],.80+.40*r())}
}
// Grass that no mower reaches, up against the foot of it and round its ends.
function foot(b:Bench,c?:Course){
 const {node,g,w,l,at}=b;if(!c||c.land==='shore'||c.fords?.includes(g.num))return
 const r=rand(g.num*1249+(g.part||0)*31+g.alt*7)
 for(let i=0,n=b.low?3:b.slim?6:11;i<n;i++){const end=r()<.5,s=r()<.5?-1:1,x=end?s*(w+.05+.32*r()):s*w*(.45+.55*r()),z=end?-l*r()+.12*(r()-.5):r()<.6?.10+.10*r():-l-.10-.1*r(),k=.42+.5*r();sow(node,r()<.55?'green':'tall',new T.Vector3(x,at(x,z)-.03,z),r()*6.28,new T.Vector3(k,k*(.55+.5*r()),k),['white','white'],.72+.25*r())}
}
// Rushes and half-sunk stones along both sides of a crossing.
export function shore(node:T.Group,g:Gate,low:boolean,skin:Skins){
 const r=rand(1037*g.num),s=new Sheet,at=(x:number,z:number)=>groundAt(g,x,z)
 for(const side of [-1,1])for(let patch=0;patch<9;patch++){
  const x=side*(5.25+r()*.75),z=.2-patch*1.62-r()*.6
  for(let j=0;j<(low?3:6);j++){
   const a=.06+.17*r()*r()+.03,u=x+side*(r()-.4)*1.1,v=z+(r()-.5)*1.5
   rock(at,r,low,s,u,at(u,v)+a*.16,v,a*1.15,a*.62,a*.85,r()*6,.55+.35*r(),3.2)
  }
  if(r()<.86)for(let j=0;j<4;j++){
   const u=x+side*(.1+r()*.9),v=z+(r()-.5)*1.7,k=1.5+1.4*r()
   sow(node,j?'tall':'green',new T.Vector3(u,at(u,v)-.03,v),r()*6.28,new T.Vector3(k*.8,k*1.15,k*.8),['white','white'],.7+.25*r())
  }
 }
 const k=new Kit();quarried(k,s);mesh(node,withSolid(k),dressed(skin)).name='Stones by the water'
}
// Woven flags on both uprights, moving in the prevailing wind.
function pennants(node:T.Group,g:Gate,low:boolean){
 const w=g.w/2,n=low?g.alt?9:7:g.alt?12:10,pos:number[]=[],rgb:number[]=[],uv:number[]=[],index:number[]=[]
 for(const side of [-1,1])for(let j=0;j<=n;j++)for(const v of [-1,1]){
  const t=j/n
  pos.push(side*(w+.14+.018+t*.36),1.68+v*.115,0);uv.push(t*.36+(g.num%7)*2,v*.115+.115+(side>0?1:0))
  const c=side>0?[.56,.020,.024]:[.74,.74,.71],dark=g.alt&&t>.34&&t<.67?[.012,.012,.014]:c;rgb.push(...dark)
  if(j<n&&v<0){const a=pos.length/3-1;index.push(a,a+2,a+3,a,a+3,a+1)}
 }
 const geo=new T.BufferGeometry(),p=new T.Float32BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',p);geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index);geo.computeVertexNormals()
 const o=mesh(node,geo,cloth());o.name='Jump flags '+g.num;o.frustumCulled=true
 geo.computeBoundingSphere();geo.boundingSphere!.radius+=.2
 const q=geo.getAttribute('normal') as T.BufferAttribute,rest=Float32Array.from(pos),windX=g.d[1]-.51*g.d[0],windZ=-g.d[0]-.51*g.d[1],offset=g.p[0]*.013-g.p[1]*.008
 let last=NaN
 return (tick:number)=>{
  if(tick===last)return
  last=tick
  // Both edges of the cloth swing alike, so a column needs its place and its normal once. A course that has gathered
  // its flags (venue/gather.ts) takes them where they stand.
  const t=tick/120,gust=.6+.4*sin(1.1*t+offset),into=o.userData.into as Into|undefined,e=into?.to.elements,out=into?into.pos:p.array as Float32Array,lit=into?into.nor:q.array as Float32Array,first=into?.first??0
  for(let i=0;i<p.count;i+=2){
   const x=rest[3*i],a=clip((abs(x)-w-.158)/.36),phase=7.1*t-5.2*a+offset+.31*x,side=Math.sign(x)
   const swing=a*(.10*gust+.045*sin(phase)+.02*sin(2.7*phase)),bend=.10*gust+.045*sin(phase)+.02*sin(2.7*phase)+a*(.31*side*.36-5.2)*(.045*Math.cos(phase)+.054*Math.cos(2.7*phase))
   const X=x-side*a*a*.05*gust+windX*swing*.3,dy=-a*a*.05*(1.3-gust)+.012*a*sin(phase+.8),Z=windZ*swing
   // Along the cloth, for one step of a. The other way it hangs upright.
   const dx=side*(.36-a*.1*gust)+windX*bend*.3,dz=windZ*bend,long=Math.hypot(dx,dz),nx=-dz/long,nz=dx/long
   for(let k=0;k<2;k++){
    const j=3*(first+i+k),Y=rest[3*(i+k)+1]+dy
    if(e){out[j]=e[0]*X+e[4]*Y+e[8]*Z+e[12];out[j+1]=e[1]*X+e[5]*Y+e[9]*Z+e[13];out[j+2]=e[2]*X+e[6]*Y+e[10]*Z+e[14];lit[j]=e[0]*nx+e[8]*nz;lit[j+1]=e[1]*nx+e[9]*nz;lit[j+2]=e[2]*nx+e[10]*nz}
    else{out[j]=X;out[j+1]=Y;out[j+2]=Z;lit[j]=nx;lit[j+1]=0;lit[j+2]=nz}
   }
  }
  if(into)into.new=true;else p.needsUpdate=q.needsUpdate=true
 }
}
// Bunting that has hung outside for a week: woven, hemmed all round with a double seam, creased where it is tied to its
// pole, and the sun comes through it. uv: metres on the cloth, and whole numbers that tell one flag from the next.
let silk:T.MeshStandardMaterial|undefined
function cloth(){
 if(silk)return silk
 silk=new T.MeshStandardMaterial({name:'Flag cloth',vertexColors:true,side:T.DoubleSide,roughness:.70});Object.assign(silk,{defines:{STANDARD:'',USE_UV:''}})
 silk.onBeforeCompile=s=>{
  s.uniforms.thread_={value:weave('twill')}
  s.fragmentShader='uniform sampler2D thread_;float hem_=0.;'+frameOf+`
   float n2_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    #define R_(o) fract(sin(dot(i+o,vec2(127.1,311.7)))*43758.5453)
    return mix(mix(R_(vec2(0.)),R_(vec2(1.,0.)),f.x),mix(R_(vec2(0.,1.)),R_(vec2(1.)),f.x),f.y);}
   // Height of the creases: they run out from the two ties, and long soft ones lie across the fly.
   float crease_(vec2 q,float k){float d0=length(q),d1=length(q-vec2(0.,.23)),a0=atan(q.y,q.x+.004),a1=atan(.23-q.y,q.x+.004);
    return .0042*exp(-d0*9.)*sin(a0*17.+k)+.0042*exp(-d1*9.)*sin(a1*15.+k*1.7)+.0034*(n2_(q*vec2(19.,7.)+k*3.)-.5)+.0011*(n2_(q*vec2(60.,34.)+k)-.5);}
  `+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
    float red_=step(.6,vUv.y);vec2 q_=vec2(mod(vUv.x,2.),max(0.,vUv.y-red_));float k_=floor(vUv.x*.5)*2.3+red_*5.1;
    vec2 rim_=min(q_,vec2(.36,.23)-q_);float in_=min(rim_.x,rim_.y),wide_=max(.0004,fwidth(in_));hem_=1.-smoothstep(.0125-wide_,.0125+wide_,in_);
    // The seam: a row of short stitches a finger's breadth from the edge.
    float run_=rim_.x<rim_.y?q_.y:q_.x,stitch=(1.-smoothstep(.0005,.0007+wide_,abs(in_-.0112)))*step(.35,fract(run_*330.))*(1.-smoothstep(.0008,.002,wide_));
    float rain=n2_(q_*vec2(26.,9.)+k_*7.),dust=smoothstep(.55,.95,n2_(q_*13.+k_*3.)+.35*(1.-q_.y/.23));
    diffuseColor.rgb*=(1.-.16*hem_)*(1.-.35*stitch)*(.90+.14*rain);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.70+vec3(.030,.024,.015),dust*.45);
    // The eyelets at the pole.
    float eye_=min(length(q_-vec2(.012,.022)),length(q_-vec2(.012,.208)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.41,.38),(1.-smoothstep(.0052,.0058+wide_,eye_)));diffuseColor.rgb*=smoothstep(.0020,.0028+wide_,eye_);`)
   .replace('#include <normal_fragment_maps>',`{float h_=crease_(q_,k_);vec2 e_=vec2(.002,0.),slope_=vec2(crease_(q_+e_.xy,k_)-h_,crease_(q_+e_.yx,k_)-h_)/.002;float close_=1.-smoothstep(.0006,.0022,wide_);
     vec2 thread=texture2D(thread_,q_*9.).xy*2.-1.;normal=bend(normal,-vViewPosition,q_,-slope_*1.5+thread*.42*close_+vec2(rim_.x<rim_.y?1.:0.,rim_.x<rim_.y?0.:1.)*.35*smoothstep(.003,.0,abs(in_-.0125))*close_);}`)
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
    #if NUM_DIR_LIGHTS>0
    reflectedLight.directDiffuse+=pow(max(diffuseColor.rgb,vec3(1e-4)),vec3(1.25))*directionalLights[0].color*RECIPROCAL_PI*max(0.,-dot(normal,directionalLights[0].direction))*.62*(1.-.45*hem_);
    #endif`)
 }
 silk.customProgramCacheKey=()=>'flag cloth';return silk
}
