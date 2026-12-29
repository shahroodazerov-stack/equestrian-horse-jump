// What the horses before this one have torn out of the lawn. In every photograph of a take-off from close by it lies
// there: sods with their grass on, as large as a palm, half of them with the roots up, and crumbs of earth round them.
// Somebody treads them in after the class, not between two riders. Nothing here moves.
import * as T from 'three'
import {stops} from '../../content/circuit'
import {onVenue} from '../venue/parts'
import {rand} from '../mesh'
import {litLikeLawn} from '../light/lawn'
import {turfAt} from './show-turf'
import {takeWorn,type Worn} from './treads'

type C=[number,number,number]
const {sin,cos,sqrt,hypot,atan2,max,PI}=Math
class Heap{
 p:number[]=[];n:number[]=[];c:number[]=[];up:number[]=[]
 // `lies`: which way a leaf turns its face, whatever its triangles say. It takes the light as the sward does.
 tri(a:C,b:C,d:C,hue:readonly C[],up:C=[0,0,0],lies?:C){
  const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],x=u[1]*w[2]-u[2]*w[1],y=u[2]*w[0]-u[0]*w[2],z=u[0]*w[1]-u[1]*w[0],l=hypot(x,y,z)||1
  for(const [k,q] of [a,b,d].entries()){this.p.push(...q);if(lies)this.n.push(...lies);else this.n.push(x/l,y/l,z/l);this.c.push(...hue[k]);this.up.push(up[k])}
 }
 geometry(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setAttribute('leaf',new T.Float32BufferAttribute(this.up,1));g.computeBoundingSphere();return g}
}
const by=(c:C,k:number):C=>[c[0]*k,c[1]*k,c[2]*k]
// A sod one unit wide: torn rim, thick where the toe dug and thin at the other end, with its leaves on the green side and roots below.
function sod(r:()=>number,green:C,pale:C,earth:C,leaves:number){
 const o=new Heap(),n=15,long=1.15+.5*r(),rim=Array.from({length:n},(_,i)=>{const a=i/n*2*PI,k=.58+.62*r();return [cos(a)*k*long,sin(a)*k*.78] as const}),thick=(x:number)=>.16+.20*max(0,.5+.5*x/long)
 const top=rim.map(([x,z])=>[x,.03+.07*r(),z] as C),low=rim.map(([x,z])=>[x*(.60+.25*r()),-thick(x)*(.8+.5*r()),z*(.60+.25*r())] as C),felt:C=[green[0]*.20+earth[0]*.55,green[1]*.20+earth[1]*.60,green[2]*.20+earth[2]*.55],mid:C=[.1*r(),.12,.1*r()],belly:C=[.12,-.38-.10*r(),-.06],knob=rim.map(([x,z])=>{const f=.28+.22*r();return [x*f+.1*(r()-.5),-thick(x)-.10-.16*r(),z*f+.1*(r()-.5)] as C}),tones=rim.map(()=>.55+.8*r())
 for(let i=0;i<n;i++){const j=(i+1)%n,k=()=>by(earth,.62+.75*r());o.tri(mid,top[j],top[i],[felt,felt,felt]);o.tri(top[i],top[j],low[j],[felt,felt,k()]);o.tri(top[i],low[j],low[i],[felt,k(),k()]);const e=(q:number)=>by(earth,tones[q]*(.8+.4*r()));o.tri(low[i],low[j],knob[j],[k(),k(),e(j)]);o.tri(low[i],knob[j],knob[i],[k(),e(j),e(i)]);o.tri(knob[i],knob[j],belly,[e(i),e(j),k()])}
 for(let i=0;i<leaves;i++){
  const a=r()*2*PI,d=.92*sqrt(r()),x=cos(a)*d*long*.9,z=sin(a)*d*.72,b=r()*2*PI,w=.022+.018*r(),l=.60+.85*r(),out=.35+.65*r(),h=l*sqrt(max(.05,1-out*out*.8)),dx=-sin(b)*w,dz=cos(b)*w,t=r(),hue:C=[1.4*(green[0]+(pale[0]-green[0])*t),1.4*(green[1]+(pale[1]-green[1])*t),1.4*(green[2]+(pale[2]-green[2])*t)],m:C=[x+cos(b)*l*out*.42,.08+h*.68,z+sin(b)*l*out*.42],e:C=[x+cos(b)*l*out,.08+h*(.95-.5*out*r()),z+sin(b)*l*out],foot=by(hue,.62),k=1.7+.5*r(),face:C=[.35*cos(b),.93,.35*sin(b)]
  o.tri([x-dx,.06,z-dz],[x+dx,.06,z+dz],[m[0]+dx*.8,m[1],m[2]+dz*.8],[foot,foot,hue],[0,0,.6],face);o.tri([x-dx,.06,z-dz],[m[0]+dx*.8,m[1],m[2]+dz*.8],[m[0]-dx*.8,m[1],m[2]-dz*.8],[foot,hue,hue],[0,.6,.6],face);o.tri([m[0]-dx*.8,m[1],m[2]-dz*.8],[m[0]+dx*.8,m[1],m[2]+dz*.8],e,[hue,hue,by(hue,k)],[.6,.6,1],face)}
 for(let i=0;i<leaves*.5;i++){const a=r()*2*PI,d=.75*sqrt(r()),x=cos(a)*d,z=sin(a)*d*.7,b=r()*2*PI,l=.14+.22*r(),hue:C=[.24,.19,.12];o.tri([x-.012,-.30,z],[x+.012,-.30,z],[x+cos(b)*l,-.34-l*.8,z+sin(b)*l],[hue,hue,hue])}
 return o.geometry()
}
// Five crumbs that fell together.
function crumbs(r:()=>number,earth:C){
 const o=new Heap(),ball=new T.IcosahedronGeometry(1,0),v=ball.getAttribute('position')
 for(let i=0;i<5;i++){const a=r()*2*PI,d=1.9*sqrt(r()),x=cos(a)*d,z=sin(a)*d,s=.10+.26*r()*r(),k=.6+.8*r(),warp=[.7+.6*r(),.5+.4*r(),.7+.6*r()],turn=r()*6,knock=(q:number)=>{const h=Math.sin(v.getX(q)*91.7+v.getY(q)*47.3+v.getZ(q)*73.9+i*17)*43758.5453;return .55+.75*(h-Math.floor(h))},at=(q:number):C=>{const f=knock(q),X=v.getX(q)*warp[0]*s*f,Z=v.getZ(q)*warp[2]*s*f;return [x+X*cos(turn)-Z*sin(turn),s*.25+v.getY(q)*warp[1]*s*f,z+X*sin(turn)+Z*cos(turn)]}
  for(let q=0;q<v.count;q+=3){const e=by(earth,k*(.8+.4*r()));o.tri(at(q),at(q+1),at(q+2),[e,e,e])}}
 return o.geometry()
}
export type Lying={x:number,z:number,turn:number,size:number,kind:number}
// Where they lie: behind the marks, thrown back along the line and to both sides of it.
export function lying(m:Worn,most:number,seed=71):Lying[]{
 const r=rand(seed),out:Lying[]=[],{w,h,hard}=m
 for(let i=0;i<w*h;i++){
  const k=1-Math.exp(-hard[i]/2.6);if(k<.14||r()>3.4*k*k)continue
  const n=hypot(m.dx[i],m.dz[i])||1,a=m.dx[i]/n,b=m.dz[i]/n,back=.12+.75*r()*r(),side=(r()+r()-1)*.55,x=(i%w+.5)/4-m.x-a*back-b*side,z=(Math.floor(i/w)+.5)/4-m.z-b*back+a*side,crumb=r()<.5
  out.push({x,z,turn:atan2(b,a)+(r()-.5)*2.4,size:crumb?.032+.040*r():.030+.052*r()**1.6,kind:crumb?3:Math.floor(r()*3)})}
 // Not more than the ring needs, and no gap in it: every n-th stays away.
 const step=out.length/most;return step<=1?out:out.filter((_,i)=>Math.floor(i/step)!==Math.floor((i-1)/step)||i===0)
}
onVenue('left sods',({scene,course,low})=>{
 const was=takeWorn();if(!was||course.mode===1||course.land||course.circuit?.sand||course.home)return
 const all=lying(was,low?140:560);if(!all.length)return
 const site=stops[course.circuit?.site??0]?.place,turf=turfAt(site),r=rand(977),dry=turf.dry,wet=turf.earth??[1,1,1],earth:C=[(.082+.080*dry)*wet[0],(.062+.058*dry)*wet[1],(.042+.038*dry)*wet[2]],group=new T.Group();group.name='Left sods'
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,name:'Left sods'})
 // Both faces of a leaf have the light of its upper one.
 m.onBeforeCompile=s=>{s.vertexShader='attribute float leaf;varying float bladeUp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n bladeUp=leaf;');s.fragmentShader='varying float bladeUp;\n'+s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n if(bladeUp>.01){normal=normalize(vNormal);nonPerturbedNormal=normal;}')}
 m.customProgramCacheKey=()=>'left-sods';litLikeLawn(m,true,'1.-step(.01,bladeUp)')
 const shapes=[...[0,1,2].map(()=>sod(r,turf.green,turf.pale,earth,low?12:60)),crumbs(r,earth)],up=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler()
 for(const [k,g] of shapes.entries()){
  const list=all.filter(l=>l.kind===k);if(!list.length)continue
  const mesh=new T.InstancedMesh(g,m,list.length);mesh.name='Left sods'
  list.forEach((l,i)=>{
   // A sod comes to rest on one of its two sides, and never quite level.
   const over=k<3&&r()<.30;q.setFromEuler(e.set((over?PI:0)+(r()-.5)*(k<3?.62:.1),-l.turn,(r()-.5)*(k<3?.5:.1),'YXZ'))
   mesh.setMatrixAt(i,up.compose(new T.Vector3(l.x,k<3?l.size*(over?.16:.34)+.004:.001,l.z),q,new T.Vector3(l.size,l.size,l.size)))
   const t=.8+.4*r();mesh.setColorAt(i,new T.Color(t,t*(.97+.06*r()),t))})
  mesh.receiveShadow=true;mesh.castShadow=!low&&k<3;group.add(mesh)}
 scene.add(group)
 return {dispose(){scene.remove(group);for(const o of group.children)(o as T.InstancedMesh).geometry.dispose();m.dispose()}}
})
