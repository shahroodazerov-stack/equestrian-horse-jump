// Jumps for open country. Every surface is photographed; the outline stays inside the height and spread that the
// judges measure. The bodies are in web/nature/fence-bodies.ts, which one stands where in web/nature/fence-list.ts,
// steps, ditches and corners in web/nature/fence-ground.ts, and the tools for all of them in fence-bench.ts.
import * as T from 'three'
import {groundAt as built,terrain,type Course,type Gate} from '../content/courses'
import {trails} from '../content/country'
import {rand,clip,mesh} from './mesh'
import {scan} from './ground-scan'
import {sow} from './flora'
import {edgeOf} from './nature/ground-steps'
import {crafted,withSolid} from './nature/crafted'
import {bench,rock,Sheet,type Bench,type Skin} from './nature/fence-bench'
import {reliefFrom} from './nature/fence-bodies'
import {bodyOf,foliage} from './nature/fence-list'
import {drawProps,placeProp} from './nature/props'
import {corner,ditch,lipLog,revet} from './nature/fence-ground'
import type {Into} from './venue/gather'
const {sin,PI,abs}=Math

const names=['bark','stone','timber','slab','ends'] as const
const sheets=new Map<string,T.Texture>()
let heights:{data:Uint8ClampedArray,size:number}|undefined,waiting:Promise<void>|undefined
export const loadCountry=()=>waiting??=Promise.all(names.flatMap(n=>n==='ends'?[n]:[n,n+'-n']).map(async name=>{
 const t=await new T.TextureLoader().loadAsync('./country/'+name+'.webp')
 t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8
 if(!name.endsWith('-n'))t.colorSpace=T.SRGBColorSpace
 sheets.set(name,t)
 if(name==='stone-n'){
  // The height of each stone also moves the wall itself.
  const size=256,c=document.createElement('canvas');c.width=c.height=size
  const x=c.getContext('2d',{willReadFrequently:true})!;x.drawImage(t.image as HTMLImageElement,0,0,size,size)
  heights={data:x.getImageData(0,0,size,size).data,size}
 }
})).then(()=>{},e=>{waiting=undefined;throw e})

reliefFrom(()=>heights)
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
  return m
 }
 return {bark:make('bark',.93,1.5),stone:make('stone',.94,1.5),timber:make('timber',.86,1.4),slab:make('slab',.92,1.2),ends:make('ends',.9,1),earth:make('earth',.96,1.6)}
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
 // A fence on a bank stands on the bank. Whoever set the group down may know only the meadow under it.
 if(c){const lift=built(c,...g.p)-node.position.y;if(Math.abs(lift)>.02){const on=new T.Group();on.position.y=lift;node.add(on);node.updateWorldMatrix(true,true);node=on}}
 const place=course??c,made=(root:T.Object3D,far:boolean,first:boolean)=>{
  const b=bench(node,g,far,at)
  if(edge)revet(b,c!,edge,k,first)
  // Nothing stands on a step. The flags are all there is.
  if(k!==7){
   if(g.corner)corner(b,g,first);else if(edge&&k===3)lipLog(b);else if(k===6)ditch(b,g)
   else{bodyOf(place,g)(b);if(first){if(k===5)green(b,place);foot(b,place)}}
  }
  // No log is quite round. What stands a finger above the measured height is planed off.
  for(const l of [...Object.values(b.parts).map(s=>s.pos),b.k.p])for(let i=1;i<l.length;i+=3)if(l[i]>g.h&&l[i]<g.h+.03&&abs(l[i-1])<g.w/2+.1)l[i]=g.h
  const name=['','','','Timber','Bank','Brush','Ditch','Step'][k]+' '+g.num+(g.alt?' • outside':'')+' '
  for(const [kind,s] of Object.entries(b.parts) as [Skin,Sheet][])if(s.pos.length)mesh(root as T.Group,s.geometry(kind==='earth'||kind==='ends'?undefined:b.aged(kind)),skin[kind]).name=name+kind
  // Scans among it: one more call, near by only.
  if(b.things.length){for(const t of b.things)placeProp(root,t.name,...t.at,t.turn,{size:t.size});drawProps(root,false,true)}
  if(b.k.p.length)mesh(root as T.Group,withSolid(b.k),dressed(skin)).name=name+'dress'
 }
 if(low)made(node,true,true);else{
  const lod=new T.LOD(),[a,z]=[new T.Group(),new T.Group()];lod.name='Fence '+g.num;made(a,false,true);made(z,true,false);lod.addLevel(a,0);lod.addLevel(z,lodNear,.06);z.visible=false;node.add(lod)
 }
 return pennants(node,g,low)
}
// Painted, woven, sewn and carved things share one material for all fences of a course.
const coats=new WeakMap<Skins,T.Material>()
const dressed=(skin:Skins)=>{let m=coats.get(skin);if(!m)coats.set(skin,m=crafted(.25));return m}
// The brush of the land in its frame: a dense body and long wild tips above it that give way to a horse.
function green(b:Bench,c?:Course){
 const {node,g,w,l,h,slim}=b,r=rand(g.num*733+(g.part||0)*97+g.alt),[hue,light]=foliage[c?.land??'']??foliage.plain,leaf=hue[(g.num+(g.part||0))%hue.length]
 if(slim){const n=3,wide=g.w/n;for(const [z,q] of [[-l*.45,.9],[-l*.70,1]])for(let i=0;i<n;i++)sow(node,'brush',new T.Vector3((-w+wide*(i+.5))*.94,h-(1-q)*.12-.02,z),(i*7+g.num+(q<1?1:0))%2?PI:0,new T.Vector3(wide*1.04,.9*q,Math.max(.8,l/.5)),[leaf,leaf],(.72+.3*r())*light)}
 else{const n=Math.round(g.w),wide=g.w/n;for(let i=0;i<n;i++)sow(node,'brush',new T.Vector3(-w+wide*(i+.5),h,-l/2),(i*7+g.num)%2?PI:0,new T.Vector3(wide*1.02,1,l/.35),[leaf,leaf],(.8+.35*r())*light)}
 // Single shoots that the shears missed and the first horses have left standing: small, each its own way, never a block on a block.
 for(let i=0,n=slim?4:9;i<n;i++){const u=.13+.13*r()*(1+r());sow(node,'brush',new T.Vector3((-w+g.w*(i+.1+.8*r())/n)*.95,h+.015+.10*r(),-l*(.30+.40*r())),r()*6.28,new T.Vector3(u,.42+.45*r(),.35+.45*r()),[leaf,leaf],(.85+.55*r())*light)}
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
 mesh(node,s.geometry(),skin.slab).name='Stones by the water'
}
// Woven flags on both uprights, moving in the prevailing wind.
function pennants(node:T.Group,g:Gate,low:boolean){
 const w=g.w/2,n=low?g.alt?6:4:g.alt?12:10,pos:number[]=[],rgb:number[]=[],index:number[]=[]
 for(const side of [-1,1])for(let j=0;j<=n;j++)for(const v of [-1,1]){
  const t=j/n
  pos.push(side*(w+.14+.018+t*.36),1.68+v*.115,0)
  const c=side>0?[.60,.018,.022]:[.80,.80,.78],dark=g.alt&&t>.34&&t<.67?[.012,.012,.014]:c;rgb.push(...dark)
  if(j<n&&v<0){const a=pos.length/3-1;index.push(a,a+2,a+3,a,a+3,a+1)}
 }
 const geo=new T.BufferGeometry(),p=new T.Float32BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',p);geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(index);geo.computeVertexNormals()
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
let silk:T.MeshStandardMaterial|undefined
const cloth=()=>silk??=new T.MeshStandardMaterial({name:'Flag cloth',vertexColors:true,side:T.DoubleSide,roughness:.82})
