// Rooms behind glass after dark: a pale wall far back that fades towards the floor, no two rooms equally bright, some of them dark, and small lamps in
// the ceiling. Light alone, laid over what stands there, in one call for a whole place.
//
//   const g=inside();g.wall(a,b,3,1);g.lamps(a,b,1.8);g.into(root)
// `foot`: how much of the light is left at the floor.
import * as T from 'three'
import type {P3} from '../body'

const {sin,floor,hypot,max,round}=Math
const hash=(a:number,b=0)=>{const s=sin(a*12.9898+b*78.233)*43758.5453;return s-floor(s)}
export function inside(){
 const p:number[]=[],c:number[]=[],quad=(a:P3,b:P3,h:number,low:P3,high:P3)=>{const A:P3=[a[0],a[1]+h,a[2]],B:P3=[b[0],b[1]+h,b[2]];for(const [q,k] of [[a,low],[b,low],[B,high],[a,low],[B,high],[A,high]] as const){p.push(...q);c.push(...k)}}
 return {
  // From a to b at the height of the floor, h metres up. `k`: how bright, 1 a lounge at night. `room`: how wide one of them is, `dark`: how many are not lit.
  wall(a:P3,b:P3,h:number,k=1,{room=2.9,dark=.25,foot=.22,tone=[.30,.235,.165] as P3}={}){
   const l=hypot(b[0]-a[0],b[2]-a[2]),n=max(1,round(l/room)),at=(t:number):P3=>[a[0]+(b[0]-a[0])*t,a[1],a[2]+(b[2]-a[2])*t]
   for(let i=0;i<n;i++){const o=hash(i+a[0],a[2]+a[1]);if(o<dark)continue;const q=k*(.35+.9*hash(i,b[0]+a[1])),w=.9+.25*hash(i,a[2]),t:P3=[tone[0]*q,tone[1]*q*(.6+.4*w),tone[2]*q*w];quad(at(i/n),at((i+1)/n),h,[t[0]*foot,t[1]*foot*.92,t[2]*foot*.84],t)}},
  lamps(a:P3,b:P3,step:number,k=1){
   const l=hypot(b[0]-a[0],b[2]-a[2]),n=max(1,floor(l/step)),u=[(b[0]-a[0])/l,(b[2]-a[2])/l]
   for(let i=0;i<n;i++){if(hash(i,l+a[0])<.2)continue;const s=(i+.5+.15*hash(i,3))*step,w=.16+.12*hash(i,7),q=k*(1+1.2*hash(i,a[2])),x=a[0]+u[0]*s,z=a[2]+u[1]*s,t:P3=[q,q*.84,q*.62];quad([x-u[0]*w,a[1]-.04,z-u[1]*w],[x+u[0]*w,a[1]-.04,z+u[1]*w],.07,t,t)}},
  // One lit thing: a lamp mirrored in the glass, a screen.
  spark(a:P3,b:P3,h:number,k:number,tone:P3=[.92,.97,1]){const t:P3=[k*tone[0],k*tone[1],k*tone[2]];quad(a,b,h,t,t)},
  into(to:T.Object3D){
   if(!p.length)return
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3))
   const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false}));m.name='Light behind the glass';m.renderOrder=-1;m.userData.noShadow=true;m.userData.emitter=true;to.add(m)
  }
 }
}
export type Inside=ReturnType<typeof inside>
