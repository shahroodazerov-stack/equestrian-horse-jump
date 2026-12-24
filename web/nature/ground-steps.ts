// Where a course builder has cut an edge into the country: banks, drops, a
// sunken road, a platform by the water. The grid of a landscape has a point
// every two and a half metres and would draw such an edge as a soft slope. So
// around the steps of a course the grid gives way to a patch of its own that is
// cut exactly along every edge, at the same heights that the horse is ridden on.
import * as T from 'three'
import {stepsAt,type Course,type Gate,type Step} from '../../content/courses'
import {step,type Relief} from '../wild-relief'

// How far the side of a step falls off beyond its width (stepsAt in content/courses.ts).
export const fall=(q:Step)=>1.5*Math.abs(q.h)+.3
// A face that is jumped, not a climb that is galloped up.
export const sheer=(q:Step)=>q.l<1
// The edge that belongs to a fence: at its foot, or behind its back rail.
export function edgeOf(c:Course|undefined,g:Gate){
 return c?.steps?.find(q=>{const x=q.p[0]-g.p[0],v=q.p[1]-g.p[1],a=x*g.d[0]+v*g.d[1],b=x*g.d[1]-v*g.d[0];return sheer(q)&&Math.abs(b)<.4&&a>-.1&&a<g.l+.1&&(g.k===7?a<.1:a>.1)})
}
// How far from the middle of a fence the built ground reaches to each side.
export const breadth=(c:Course|undefined,g:Gate)=>{const q=edgeOf(c,g);return q?q.w/2+fall(q):0}

type P=[number,number]
// Cuts all triangles along a line. Whoever shares an edge gets the same new point, so no seam opens.
function cut(tris:P[][],nx:number,nv:number,k:number,here:(t:P[])=>boolean){
 const out:P[][]=[]
 for(const t of tris){
  const d=t.map(p=>{const e=p[0]*nx+p[1]*nv-k;return Math.abs(e)<1e-4?0:e})
  if(!(Math.min(...d)<0&&Math.max(...d)>0)||!here(t)){out.push(t);continue}
  const a:P[]=[],b:P[]=[]
  for(let i=0;i<3;i++){
   const j=(i+1)%3,p=t[i],q=t[j],e=d[i],f=d[j];if(e>=0)a.push(p);if(e<=0)b.push(p)
   if(e*f<0){const u=e/(e-f),m:P=[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u];a.push(m);b.push(m)}
  }
  for(const s of [a,b])for(let i=1;i+1<s.length;i++)out.push([s[0],s[i],s[i+1]])
 }
 return out
}
export function builtGround(root:T.Object3D,r:Relief,low:boolean){
 const {c}=r,tiles=root.children.filter(o=>o.name==='Countryside') as T.Mesh<T.BufferGeometry>[]
 if(!c.steps?.length||!tiles.length)return
 // Steps of one question share a patch.
 const sites:Step[][]=[];for(const q of c.steps){const own=sites.find(s=>s.some(o=>Math.hypot(o.p[0]-q.p[0],o.p[1]-q.p[1])<60));if(own)own.push(q);else sites.push([q])}
 for(const site of sites){
  let i0=1e9,i1=-1e9,j0=1e9,j1=-1e9
  for(const q of site)for(const a of [-1.5,q.l+q.flat+q.back])for(const e of [-1,1]){const b=e*(q.w/2+fall(q)+.5),x=q.p[0]+a*q.d[0]+b*q.d[1],v=q.p[1]+a*q.d[1]-b*q.d[0],i=(x-r.x0)/step,j=(-v-r.z0)/step;i0=Math.min(i0,i);i1=Math.max(i1,i);j0=Math.min(j0,j);j1=Math.max(j1,j)}
  // Whole squares of the coarsest grid, so that the seam lies on points that every level of detail has.
  const m=8;i0=Math.floor(i0/m)*m;j0=Math.floor(j0/m)*m;i1=Math.ceil(i1/m)*m;j1=Math.ceil(j1/m)*m
  const X0=r.x0+i0*step,X1=r.x0+i1*step,Z0=r.z0+j0*step,Z1=r.z0+j1*step
  for(const t of tiles){
   const p=t.geometry.getAttribute('position') as T.BufferAttribute;let moved=false
   for(let k=0;k<p.count;k++){const x=p.getX(k),z=p.getZ(k);if(x>X0+.1&&x<X1-.1&&z>Z0+.1&&z<Z1-.1){p.setY(k,p.getY(k)-3);moved=true}}
   if(moved)p.needsUpdate=true
  }
  let tris:P[][]=[];const s=step
  for(let z=Z0,j=0;z<Z1-.01;z+=s,j++)for(let x=X0,i=0;x<X1-.01;x+=s,i++){const a:P=[x,-z],b:P=[x+s,-z],d:P=[x,-z-s],e:P=[x+s,-z-s];if((i+j)%2)tris.push([a,d,b],[b,d,e]);else tris.push([a,d,e],[a,e,b])}
  for(const q of site){
   const [dx,dv]=q.d,a0=q.p[0]*dx+q.p[1]*dv,b0=q.p[0]*dv-q.p[1]*dx,f=fall(q),end=q.l+q.flat+q.back,far=s*.75
   // Only squares that the step reaches are cut. Outside, the ground between two points of the grid is straight anyway.
   const known=new Map<number,boolean>(),here=(t:P[])=>{
    const i=Math.floor(((t[0][0]+t[1][0]+t[2][0])/3-X0)/s),j=Math.floor((-(t[0][1]+t[1][1]+t[2][1])/3-Z0)/s),k=j*4096+i;let on=known.get(k)
    if(on===undefined){const x=X0+(i+.5)*s,v=-(Z0+(j+.5)*s),a=x*dx+v*dv-a0,b=Math.abs(x*dv-v*dx-b0);known.set(k,on=a>-far&&a<end+far&&b<q.w/2+f+far)}
    return on
   }
   for(const a of [0,q.l,...(low?[.5]:[.25,.5,.75]).map(u=>q.l+q.flat+q.back*u)])tris=cut(tris,dx,dv,a0+a,here)
   for(const e of [-1,1])for(const u of low?[0,.5,1]:[0,.22,.5,.78,1])tris=cut(tris,dv,-dx,b0+e*(q.w/2+f*u),here)
  }
  const pos:number[]=[],nor:number[]=[],high=(x:number,v:number)=>r.height(x,v),e=.004
  for(const t of tris){
   const mx=(t[0][0]+t[1][0]+t[2][0])/3,mv=(t[0][1]+t[1][1]+t[2][1])/3
   if(Math.abs((t[1][0]-t[0][0])*(t[2][1]-t[0][1])-(t[2][0]-t[0][0])*(t[1][1]-t[0][1]))<1e-6)continue
   for(const [x,v] of t){
    // Each side of an edge keeps its own slope: the light breaks there as it does on a real one.
    const k=Math.min(.35,.03/Math.max(.001,Math.hypot(mx-x,mv-v))),u=x+(mx-x)*k,w=v+(mv-v)*k,gx=(high(u+e,w)-high(u-e,w))/(2*e),gv=(high(u,w+e)-high(u,w-e))/(2*e),l=1/Math.hypot(gx,1,gv)
    pos.push(x,high(x,v),-v);nor.push(-gx*l,l,gv*l)
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.computeBoundingSphere()
  const o=new T.Mesh(g,tiles[0].material);o.name='Built ground';o.receiveShadow=true;o.castShadow=false;o.userData.groundGrid=true;root.add(o)
 }
}
export {stepsAt}
