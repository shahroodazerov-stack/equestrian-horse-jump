// A part of a real ring while it is built: one mesh for each quarter of it, so that what is behind
// the camera is not drawn. Everything is given in metres of the world.
import * as T from 'three'
import {floorAt,type Corner,type Floor} from '../../../content/small'
import type {Body,P3} from '../body'
import {begin,type Work} from '../parts'
import type {Open} from '../surfaces'
import type {Stage} from './stage'

// Where all of it goes. The root itself is for parts with colours of their own (mesh.bake), which web/gallery-shade.ts
// shades corner by corner. The finishes of web/arena/surfaces.ts take their shadow from the sun of the picture.
const asides=new WeakMap<T.Object3D,T.Group>()
export const aside=(s:Stage)=>{let g=asides.get(s.root);if(!g){asides.set(s.root,g=new T.Group());g.name='Beside the arena';s.root.add(g)}return g}
export type Yard={k:Work,end:()=>T.Object3D}
export function yard(s:Stage,seed:number,open:Open=()=>1):Yard{
 const {k,end}=begin({sc:s.sc,at:new T.Object3D(),w:0,side:9,low:s.low,night:s.night,evening:s.evening,trim:0,gold:0,seat:0,site:s.site,guests:s.guests,bays:s.bays},open,seed)
 return {k,end(){const r=end();aside(s).add(r);return r}}
}
// What a roof takes from the sky: x, z, half its width and depth, turn, height of its edge, and the share
// of light that comes through its cloth. White cloth lets a third through, sheet nothing.
export type Lid={x:number,z:number,w:number,d:number,yaw?:number,y:number,through?:number}
export function under(lids:readonly Lid[]):Open{
 const set=lids.map(l=>({...l,c:Math.cos(l.yaw??0),s:Math.sin(l.yaw??0)}))
 return (x,y,z,_nx,ny)=>{
  let k=1
  for(const l of set){
   if(y>l.y+.05)continue
   const a=x-l.x,b=z-l.z,u=Math.abs(l.c*a-l.s*b),o=Math.abs(l.s*a+l.c*b),e=Math.min(l.w-u,l.d-o)
   if(e<=0)continue
   // How deep it lies under the roof, counted in heights of the edge.
   const deep=Math.min(1,e/Math.max(1,(l.y-y)*1.5)),t=l.through??.34
   k=Math.min(k,1-(1-t)*(.35+.65*deep)*(ny<-.5?1.15:1))
  }
  return Math.max(.08,k)
 }
}
// A ride from before a ring had its real shape carries the old field of ninety by a hundred and twenty metres. The place is
// built round its own rail all the same.
export const atHome=<S extends {floor:Floor}>(s:S,site:number):S=>s.floor.outline?s:{...s,floor:floorAt(site)}
// The corners of the rail, moved out by `by` metres, in the order of the outline.
export function outlineOf(f:Floor,by:number):Corner[]{
 const o=f.outline??[[-f.half-1,f.south+1],[-f.half-1,-f.north-1],[f.half+1,-f.north-1],[f.half+1,f.south+1]] as const,n=o.length
 return o.map((p,i)=>{
  const a=o[(i+n-1)%n],c=o[(i+1)%n],e=(q:Corner,r:Corner):Corner=>{const l=Math.hypot(r[0]-q[0],r[1]-q[1])||1;return [(r[1]-q[1])/l,-(r[0]-q[0])/l]},u=e(a,p),v=e(p,c),x=u[0]+v[0],z=u[1]+v[1],k=by*2/Math.max(.5,x*x+z*z)
  return [p[0]+x*k,p[1]+z*k]
 })
}
// Level ground of any shape.
export function flat(b:Body,m:T.Material,pts:readonly Corner[],y:number){
 for(const [i,j,k] of T.ShapeUtils.triangulateShape(pts.map(p=>new T.Vector2(p[0],p[1])),[])){
  const [a,c,d]=[i,j,k].map(e=>[pts[e][0],y,pts[e][1]] as const),turn=(c[2]-a[2])*(d[0]-a[0])-(c[0]-a[0])*(d[2]-a[2])
  // Three corners in one line are no ground.
  if(Math.abs(turn)<1e-6)continue
  turn>0?b.tri(m,a,c,d,[1,0,0]):b.tri(m,a,d,c,[1,0,0])
 }
}
// A floor laid in slabs or poured in fields: every one has its own tone, and the joints follow `yaw`. `tone` gets the
// number of the slab across and along and the middle of it. What sticks out of the outline is cut off.
export function slabs(b:Body,m:T.Material,pts:readonly Corner[],y:number,o:{w:number,d:number,yaw?:number,tone:(i:number,j:number,x:number,z:number)=>P3}){
 const c=Math.cos(o.yaw??0),s=Math.sin(o.yaw??0),turned=pts.map(([x,z])=>[(c*x-s*z)/o.w,(s*x+c*z)/o.d] as const),was=b.hue
 const [u0,u1,v0,v1]=[0,1].flatMap(k=>[Math.floor(Math.min(...turned.map(p=>p[k]))),Math.ceil(Math.max(...turned.map(p=>p[k])))])
 for(let i=u0;i<u1;i++){
  const strip=cut(cut(turned,0,i,1),0,i+1,-1);if(strip.length<3)continue
  for(let j=v0;j<v1;j++){
   const f=cut(cut(strip,1,j,1),1,j+1,-1);if(f.length<3)continue
   const back=(p:readonly [number,number]):Corner=>[c*p[0]*o.w+s*p[1]*o.d,-s*p[0]*o.w+c*p[1]*o.d],[x,z]=back([i+.5,j+.5]);b.hue=o.tone(i,j,x,z);flat(b,m,f.map(back),y)
  }
 }
 b.hue=was
}
// The part of a polygon on one side of a line, without corners that lie on one another.
function cut(p:readonly (readonly [number,number])[],axis:0|1,at:number,side:1|-1){
 const out:[number,number][]=[]
 p.forEach((q,i)=>{
  const n=p[(i+1)%p.length],a=(q[axis]-at)*side,e=(n[axis]-at)*side;if(a>=0)out.push([q[0],q[1]])
  if(a*e<0){const t=a/(a-e);out.push([q[0]+(n[0]-q[0])*t,q[1]+(n[1]-q[1])*t])}
 })
 return out.filter((q,i)=>{const n=out[(i+1)%out.length];return Math.hypot(q[0]-n[0],q[1]-n[1])>1e-4})
}
