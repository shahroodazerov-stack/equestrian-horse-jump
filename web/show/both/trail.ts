// The way that one of the two has ridden, as a strip on the sand, with a bar across it where each
// stride began: so one sees who turned shorter and who needed a stride more. It is made once for
// the whole stretch, and every picture shows as much of it as he has ridden.
import * as T from 'three'
import type {At} from '../replay/stock'
const lies=.03,half=.065,bar={half:.3,long:.075},{hypot,max,min}=Math
// `at` says where he is at a tick, `beats` are the ticks at which a stride began.
export function trail(at:(k:number)=>At,from:number,to:number,beats:readonly number[],colour:T.Color){
 const step=3,n=max(1,Math.ceil((to-from)/step)),way=(k:number)=>{const a=at(k-4),b=at(k+4),l=hypot(b[0]-a[0],b[2]-a[2])||1;return [(b[0]-a[0])/l,(b[2]-a[2])/l]}
 const m=new T.MeshBasicMaterial({color:colour,transparent:true,opacity:.92,depthWrite:false,side:T.DoubleSide,fog:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
 const make=(points:number[],index:number[],name:string)=>{
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(index);g.setDrawRange(0,0)
  const o=new T.Mesh(g,m);o.name=name;o.frustumCulled=false;o.renderOrder=3;o.userData.emitter=true;return o
 }
 const p:number[]=[],i:number[]=[],q:number[]=[],j:number[]=[]
 for(let k=0;k<=n;k++){
  const t=from+step*k,[x,,z]=at(t),[a,b]=way(t);p.push(x+b*half,lies,z-a*half,x-b*half,lies,z+a*half)
  if(k<n)i.push(2*k,2*k+1,2*k+2,2*k+1,2*k+3,2*k+2)
 }
 beats.forEach((t,k)=>{
  const [x,,z]=at(t),[a,b]=way(t)
  for(const [u,s] of [[-1,1],[-1,-1],[1,1],[1,-1]])q.push(x+a*u*bar.long+b*s*bar.half,lies,z+b*u*bar.long-a*s*bar.half)
  j.push(4*k,4*k+1,4*k+2,4*k+1,4*k+3,4*k+2)
 })
 const line=make(p,i,'Way'),bars=make(q,j,'Strides')
 return {parts:[line,bars],
  // From one tick to the other.
  show(a:number,b:number){
   const u=max(0,Math.floor((a-from)/step)),v=min(n,Math.floor((b-from)/step));line.geometry.setDrawRange(6*u,6*max(0,v-u))
   const x=beats.filter(t=>t<a).length,y=beats.filter(t=>t<=b).length;bars.geometry.setDrawRange(6*x,6*max(0,y-x))
  },
  drop(){for(const o of [line,bars]){o.removeFromParent();o.geometry.dispose()}m.dispose()}}
}
