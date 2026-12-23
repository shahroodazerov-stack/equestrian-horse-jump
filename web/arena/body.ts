// Geometry of buildings, written straight into one buffer for each paint.
// Everything is given in metres in the frame of the stand, so a truss of a
// hundred bars costs no objects and no matrices.
import * as T from 'three'

const {sin,cos,PI,hypot,max}=Math
export type P3=readonly [number,number,number]
const sub=(a:P3,b:P3):P3=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a:P3,b:P3):P3=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=(a:P3):P3=>{const l=hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]},add=(a:P3,b:P3,k=1):P3=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k]
export const along=(a:P3,b:P3,t:number):P3=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
type Pile={p:number[],n:number[],l:number[],c?:number[]}
export class Body{
 private piles=new Map<T.Material,Pile>()
 private pile(m:T.Material){let q=this.piles.get(m);if(!q)this.piles.set(m,q={p:[],n:[],l:[]});return q}
 // Corners run anticlockwise as seen from outside. lay is the way of the grain.
 tri(m:T.Material,a:P3,b:P3,c:P3,lay?:P3,na?:P3,nb?:P3,nc?:P3){
  const q=this.pile(m),n=na??unit(cross(sub(b,a),sub(c,a))),l=lay??unit(sub(b,a))
  q.p.push(...a,...b,...c);q.n.push(...n,...(nb??n),...(nc??n));q.l.push(...l,...l,...l)
 }
 quad(m:T.Material,a:P3,b:P3,c:P3,d:P3,lay?:P3){const n=unit(cross(sub(c,a),sub(d,b))),l=lay??(hypot(...sub(b,a))>hypot(...sub(d,a))?unit(sub(b,a)):unit(sub(d,a)));this.tri(m,a,b,c,l,n,n,n);this.tri(m,a,c,d,l,n,n,n)}
 // Two faces, for anything seen from both sides.
 leaf(m:T.Material,a:P3,b:P3,c:P3,d:P3,lay?:P3){this.quad(m,a,b,c,d,lay);this.quad(m,d,c,b,a,lay)}
 // A block. skip names the faces nobody sees: l r (x), b t (y), k f (back and front, z).
 slab(m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number,skip='',lay?:P3){
  const X=w/2,Y=h/2,Z=d/2,v=(i:number,j:number,k:number):P3=>[x+i*X,y+j*Y,z+k*Z],l=lay??(w>=h&&w>=d?[1,0,0]:h>=d?[0,1,0]:[0,0,1]) as P3
  if(!skip.includes('f'))this.quad(m,v(-1,-1,1),v(1,-1,1),v(1,1,1),v(-1,1,1),l)
  if(!skip.includes('k'))this.quad(m,v(1,-1,-1),v(-1,-1,-1),v(-1,1,-1),v(1,1,-1),l)
  if(!skip.includes('t'))this.quad(m,v(-1,1,1),v(1,1,1),v(1,1,-1),v(-1,1,-1),l)
  if(!skip.includes('b'))this.quad(m,v(-1,-1,-1),v(1,-1,-1),v(1,-1,1),v(-1,-1,1),l)
  if(!skip.includes('r'))this.quad(m,v(1,-1,1),v(1,-1,-1),v(1,1,-1),v(1,1,1),l)
  if(!skip.includes('l'))this.quad(m,v(-1,-1,-1),v(-1,-1,1),v(-1,1,1),v(-1,1,-1),l)
 }
 // A rectangular bar from a to b, w across and h in the plane that stands upright through it.
 bar(m:T.Material,a:P3,b:P3,w:number,h:number,ends=true){
  const d=unit(sub(b,a)),s=unit(Math.abs(d[1])>.99?cross(d,[1,0,0]):cross(d,[0,1,0])),u=cross(s,d),k=(o:P3,i:number,j:number)=>add(add(o,s,i*w/2),u,j*h/2)
  const A=[k(a,-1,-1),k(a,1,-1),k(a,1,1),k(a,-1,1)],B=[k(b,-1,-1),k(b,1,-1),k(b,1,1),k(b,-1,1)]
  for(let i=0;i<4;i++){const j=(i+1)%4;this.quad(m,A[j],A[i],B[i],B[j],d)}
  if(ends){this.quad(m,A[0],A[1],A[2],A[3],d);this.quad(m,B[3],B[2],B[1],B[0],d)}
 }
 // A round tube that follows the points. n sides, smooth.
 pipe(m:T.Material,pts:P3[],r:number,n=6,r2=r,caps=false){
  const q=this.pile(m);let u:P3|undefined
  const rings=pts.map((o,i)=>{
   const d=unit(sub(pts[Math.min(pts.length-1,i+1)],pts[max(0,i-1)]))
   u=unit(u?sub(u,[0,1,2].map(k=>d[k]*(u![0]*d[0]+u![1]*d[1]+u![2]*d[2])) as unknown as P3):cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0]))
   const v=cross(d,u),k=r+(r2-r)*i/max(1,pts.length-1)
   return {d,ring:Array.from({length:n},(_,j)=>{const a=2*PI*j/n,N=add([u![0]*cos(a),u![1]*cos(a),u![2]*cos(a)],v,sin(a));return {p:add(o,N,k),n:N}})}
  })
  for(let i=1;i<rings.length;i++)for(let j=0;j<n;j++){
   const {d,ring:A}=rings[i-1],B=rings[i].ring,a=A[j],b=A[(j+1)%n],c=B[(j+1)%n],e=B[j]
   for(const w of [a,b,c,a,c,e]){q.p.push(...w.p);q.n.push(...w.n);q.l.push(...d)}
  }
  if(caps)for(const [i,s] of [[0,-1],[rings.length-1,1]] as const){const {ring,d}=rings[i];for(let j=1;j<n-1;j++)s>0?this.tri(m,ring[0].p,ring[j].p,ring[j+1].p,d):this.tri(m,ring[0].p,ring[j+1].p,ring[j].p,d)}
 }
 // Rings around an upright axis: [radius, height] from the foot to the top.
 turn(m:T.Material,x:number,z:number,rows:number[][],n:number,lay:P3=[0,1,0],tint?:(a:number,y:number)=>number[],from=0,to=2*PI){
  const q=this.pile(m);if(tint)q.c??=[]
  for(let i=1;i<rows.length;i++){const [r0,y0]=rows[i-1],[r1,y1]=rows[i];if(r0===r1&&y0===y1)continue
   const l=hypot(r1-r0,y1-y0),nr=(y1-y0)/l,ny=-(r1-r0)/l
   for(let j=0;j<n;j++){const A=from+(to-from)*j/n,B=from+(to-from)*(j+1)/n,v=(r:number,y:number,a:number):P3=>[x+r*sin(a),y,z+r*cos(a)],N=(a:number):P3=>[nr*sin(a),ny,nr*cos(a)]
    for(const [r,y,a] of [[r0,y0,A],[r0,y0,B],[r1,y1,B],[r0,y0,A],[r1,y1,B],[r1,y1,A]]){q.p.push(...v(r,y,a));q.n.push(...N(a));q.l.push(...lay);if(tint)q.c!.push(...tint(a,y))}}}
 }
 // Everything as one mesh for each paint, ready for settle().
 into(g:T.Object3D){
  for(const [m,q] of this.piles){
   const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(q.p,3));o.setAttribute('normal',new T.Float32BufferAttribute(q.n,3));o.setAttribute('lay',new T.Float32BufferAttribute(q.l,3))
   if(q.c&&q.c.length===q.p.length){o.setAttribute('color',new T.Float32BufferAttribute(q.c,3));o.userData.preserveTint=true}
   const e=new T.Mesh(o,m);e.castShadow=e.receiveShadow=true;g.add(e)
  }
  this.piles.clear();return g
 }
}
