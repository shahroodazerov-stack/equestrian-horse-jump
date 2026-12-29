// Where the mower does not reach. Its deck is round and the boards are not to be scratched, so along every board, wall
// and hedge a lawn keeps a hand's breadth of longer grass: tufts of different age, a few gone to seed, a few straw. In
// the photographs of the six grass rings it is there in all of them, and without it a board looks set down on a carpet.
import * as T from 'three'
import {stops} from '../../content/circuit'
import {floorOf} from '../../content/small'
import {onVenue} from '../venue/parts'
import {rand} from '../mesh'
import {litLikeLawn} from '../light/lawn'
import {turfAt} from './show-turf'

type C=[number,number,number]
const {sin,cos,hypot,PI,max,round}=Math
// How far the longer grass reaches into the ring, how high it stands at the board, and how much of the edge has it.
type Edge={deep:number,high:number,share:number}
const edges:Record<string,Edge>={
 aachen:{deep:.24,high:.076,share:.95},calgary:{deep:.22,high:.070,share:.90},dublin:{deep:.26,high:.080,share:.95},
 hickstead:{deep:.34,high:.094,share:.96},hamburg:{deep:.26,high:.082,share:.92},stgallen:{deep:.24,high:.072,share:.88}
}
// A tuft one unit high: leaves that arch out of one root, the old ones outside and lower.
function tuft(r:()=>number,green:C,pale:C,leaves:number){
 const p:number[]=[],n:number[]=[],c:number[]=[],u:number[]=[]
 const put=(a:C,b:C,d:C,f:C,q:readonly C[],w:readonly number[])=>{for(const [k,v] of [a,b,d].entries()){p.push(...v);n.push(...f);c.push(...q[k]);u.push(w[k])}}
 for(let i=0;i<leaves;i++){
  const t=(i+.5)/leaves,b=i*2.39996+r(),out=.12+.95*t*(.6+.6*r()),h=(1.06-.55*t)*(.7+.5*r()),w=.014+.010*r(),x=cos(b)*.10*t,z=sin(b)*.10*t,dx=-sin(b)*w,dz=cos(b)*w,old=r()<.03,k=.35*r()
  const hue:C=old?[pale[0]*1.02,pale[1]*.94,pale[2]*1.0]:[.98*(green[0]+(pale[0]-green[0])*k),1.04*(green[1]+(pale[1]-green[1])*k),1.0*(green[2]+(pale[2]-green[2])*k)],foot:C=[hue[0]*.34,hue[1]*.36,hue[2]*.34],tip:C=[hue[0]*1.03,hue[1]*1.04,hue[2]]
  const m:C=[x+cos(b)*out*.42,h*.66,z+sin(b)*out*.42],e:C=[x+cos(b)*out,h*(1-.32*out),z+sin(b)*out],l=hypot(cos(b)*.5,1,sin(b)*.5),f:C=[-cos(b)*.35/l,1/l,-sin(b)*.35/l]
  put([x-dx,0,z-dz],[x+dx,0,z+dz],[m[0]+dx*.85,m[1],m[2]+dz*.85],f,[foot,foot,hue],[0.02,0.02,.6]);put([x-dx,0,z-dz],[m[0]+dx*.85,m[1],m[2]+dz*.85],[m[0]-dx*.85,m[1],m[2]-dz*.85],f,[foot,hue,hue],[.02,.6,.6]);put([m[0]-dx*.85,m[1],m[2]-dz*.85],[m[0]+dx*.85,m[1],m[2]+dz*.85],e,f,[hue,hue,tip],[.6,.6,1])
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('leaf',new T.Float32BufferAttribute(u,1));return g
}
export type Tuft={x:number,z:number,h:number,w:number,turn:number}
// Along a line of corners, on its left or right side, wherever `open` says that grass is there.
export function along(line:readonly (readonly [number,number])[],inwards:1|-1,e:Edge,per:number,r:()=>number,open:(x:number,z:number)=>boolean):Tuft[]{
 const out:Tuft[]=[]
 for(let i=1;i<line.length;i++){
  const [a,b]=[line[i-1],line[i]],l=hypot(b[0]-a[0],b[1]-a[1]);if(l<.05)continue
  const u=(b[0]-a[0])/l,v=(b[1]-a[1])/l
  for(let q=0,n=round(l*per);q<n;q++){
   const s=(q+r())/n*l,x0=a[0]+u*s,z0=a[1]+v*s
   // The man with the trimmer was here, and there he was in a hurry.
   const lush=.5+.28*sin(x0*.61+z0*.83)+.22*sin(x0*1.9-z0*1.37+2);if(r()>e.share*(.45+.75*lush))continue
   const d=-.14+(e.deep+.14)*r()**1.25,h=e.high*(.45+.75*lush)*(1-.55*max(0,d)/e.deep)*(.62+.7*r()),x=x0-v*d*inwards,z=z0+u*d*inwards
   if(open(x,z))out.push({x,z,h,w:h*(1.0+.6*r())+.035,turn:r()*2*PI})}
 }
 return out
}
onVenue('long grass',({scene,course,low})=>{
 const site=stops[course.circuit?.site??-1]?.place,e=site?edges[site]:undefined,o=floorOf(course).outline
 if(!e||!o||course.mode===1||course.land||course.circuit?.sand||course.home)return
 const turf=turfAt(site),r=rand(4711),gate=floorOf(course).gate,south=max(...o.map(p=>p[1])),area=o.reduce((n,p,i)=>{const q=o[(i+1)%o.length];return n+p[0]*q[1]-q[0]*p[1]},0),group=new T.Group();group.name='Long grass'
 const all=along([...o,o[0]],area>0?1:-1,e,low?10:36,r,(x,z)=>!(z>south-1.2&&Math.abs(x-gate)<4.2)&&!(site==='hickstead'&&x>24&&z>28));if(!all.length)return
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,name:'Long grass'})
 m.onBeforeCompile=s=>{s.vertexShader='attribute float leaf;varying float bladeUp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n bladeUp=leaf;');s.fragmentShader='varying float bladeUp;\n'+s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal=normalize(vNormal);nonPerturbedNormal=normal;')}
 m.customProgramCacheKey=()=>'long-grass';litLikeLawn(m,true)
 const shapes=[0,1].map(()=>tuft(r,turf.green,turf.pale,low?5:14)),up=new T.Matrix4(),q=new T.Quaternion(),eu=new T.Euler(),at=new T.Vector3(),size=new T.Vector3(),tone=new T.Color()
 // Pieces of the edge, each gone from the picture where a tuft is finer than a pixel.
 const piece=26,cells=new Map<string,Tuft[]>();for(const t of all){const k=round(t.x/piece)+'|'+round(t.z/piece),l=cells.get(k);if(l)l.push(t);else cells.set(k,[t])}
 for(const list of cells.values()){
  const cx=list.reduce((n,t)=>n+t.x,0)/list.length,cz=list.reduce((n,t)=>n+t.z,0)/list.length,lod=new T.LOD();lod.position.set(cx,0,cz);const near=new T.Group()
  shapes.forEach((g,k)=>{
   const mine=list.filter((_,i)=>i%2===k);if(!mine.length)return
   const mesh=new T.InstancedMesh(g,m,mine.length);mesh.name='Long grass'
   mine.forEach((t,i)=>{q.setFromEuler(eu.set((r()-.5)*.3,t.turn,(r()-.5)*.3));mesh.setMatrixAt(i,up.compose(at.set(t.x-cx,-.006,t.z-cz),q,size.set(t.w,t.h,t.w)));const f=.82+.34*r();mesh.setColorAt(i,tone.setRGB(f*(.96+.12*r()),f,f*.96))})
   mesh.receiveShadow=true;mesh.castShadow=false;mesh.userData.noShadow=true;mesh.computeBoundingSphere();near.add(mesh)})
  lod.addLevel(near,0);lod.addLevel(new T.Object3D(),low?20:34);group.add(lod)}
 scene.add(group)
 return {dispose(){scene.remove(group);for(const g of shapes)g.dispose();m.dispose()}}
})
