// Geometry of buildings, written straight into one buffer for each paint.
// Everything is given in metres in the frame of the stand, so a truss of a
// hundred bars costs no objects and no matrices.
import * as T from 'three'
import {finishOf,habit} from './surfaces'

const {sin,cos,PI,hypot,max}=Math
export type P3=readonly [number,number,number]
const sub=(a:P3,b:P3):P3=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a:P3,b:P3):P3=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=(a:P3):P3=>{const l=hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]},add=(a:P3,b:P3,k=1):P3=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k]
export const along=(a:P3,b:P3,t:number):P3=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
type Pile={p:number[],n:number[],l:number[],c?:number[]}
// A wall that rain can run down: its paint, the way it looks, and the part of that plane it covers.
type Wall={m:T.Material,hue?:P3,yaw:number,d:number,a0:number,a1:number,y0:number,y1:number,lay:P3,rim:boolean|'head'}
type Drip={yaw:number,p:P3,w:number,l:number,k:number}
const sown=(a:number,b:number,c=0)=>{const s=sin(a*12.9898+b*78.233+c*37.719)*43758.5453;return s-Math.floor(s)}
export class Body{
 private piles=new Map<T.Material,Pile>()
 // Multiplies the paint of whatever is drawn while it is set: no two boards, tiles or panes are quite one colour.
 hue?:P3
 // Under a roof the rain never reaches the wall that looks at the ring.
 dry=false
 // Off while a wall is pieced together round its openings: the pieces have no head and no foot of their own.
 rim:boolean|'head'=true
 private walls:Wall[]=[];private drips:Drip[]=[]
 // The colours of the last n corners. The first one that differs gives all before it the plain paint.
 private dye(q:Pile,m:T.Material,n:number,own?:(P3|undefined)[]){
  if(!q.c&&!this.hue&&!own)return
  const {r,g,b}=(m as T.MeshStandardMaterial).color,c=q.c??=[];for(let i=c.length;i<q.p.length-3*n;i+=3)c.push(r,g,b)
  for(let i=0;i<n;i++){const h=own?.[i]??this.hue;h?c.push(r*h[0],g*h[1],b*h[2]):c.push(r,g,b)}
 }
 private pile(m:T.Material){let q=this.piles.get(m);if(!q)this.piles.set(m,q={p:[],n:[],l:[]});return q}
 // Corners run anticlockwise as seen from outside. lay is the way of the grain.
 tri(m:T.Material,a:P3,b:P3,c:P3,lay?:P3,na?:P3,nb?:P3,nc?:P3,own?:(P3|undefined)[]){
  const q=this.pile(m),n=na??unit(cross(sub(b,a),sub(c,a))),l=lay??unit(sub(b,a))
  const u=nb??n,v=nc??n;q.p.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);q.n.push(n[0],n[1],n[2],u[0],u[1],u[2],v[0],v[1],v[2]);q.l.push(l[0],l[1],l[2],l[0],l[1],l[2],l[0],l[1],l[2]);this.dye(q,m,3,own)
 }
 quad(m:T.Material,a:P3,b:P3,c:P3,d:P3,lay?:P3){const N=cross(sub(c,a),sub(d,b));if(Math.hypot(...N)<1e-9)return;const n=unit(N),l=lay??(hypot(...sub(b,a))>hypot(...sub(d,a))?unit(sub(b,a)):unit(sub(d,a)));this.tri(m,a,b,c,l,n,n,n);this.tri(m,a,c,d,l,n,n,n)}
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
  const q=this.pile(m),was=q.p.length;let u:P3|undefined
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
  this.dye(q,m,(q.p.length-was)/3)
  if(caps)for(const [i,s] of [[0,-1],[rings.length-1,1]] as const){const {ring,d}=rings[i];for(let j=1;j<n-1;j++)s>0?this.tri(m,ring[0].p,ring[j].p,ring[j+1].p,d):this.tri(m,ring[0].p,ring[j+1].p,ring[j].p,d)}
 }
 // Rings around an upright axis: [radius, height] from the foot to the top.
 turn(m:T.Material,x:number,z:number,rows:number[][],n:number,lay:P3=[0,1,0],tint?:(a:number,y:number)=>number[],from=0,to=2*PI){
  const q=this.pile(m),was=q.p.length,own:number[]=[]
  for(let i=1;i<rows.length;i++){const [r0,y0]=rows[i-1],[r1,y1]=rows[i];if(r0===r1&&y0===y1)continue
   const l=hypot(r1-r0,y1-y0),nr=(y1-y0)/l,ny=-(r1-r0)/l
   for(let j=0;j<n;j++){const A=from+(to-from)*j/n,B=from+(to-from)*(j+1)/n,v=(r:number,y:number,a:number):P3=>[x+r*sin(a),y,z+r*cos(a)],N=(a:number):P3=>[nr*sin(a),ny,nr*cos(a)]
    for(const [r,y,a] of [[r0,y0,A],[r0,y0,B],[r1,y1,B],[r0,y0,A],[r1,y1,B],[r1,y1,A]]){q.p.push(...v(r,y,a));q.n.push(...N(a));q.l.push(...lay);if(tint)own.push(...tint(a,y))}}}
  this.dye(q,m,(q.p.length-was)/3,tint?[]:undefined);if(tint)q.c!.splice(was,own.length,...own)
 }
 // A wall between two points of its foot, and water that leaves an edge above it: a sill, a gutter, a ledge.
 wall(m:T.Material,yaw:number,p:P3,q:P3,y0:number,y1:number,lay:P3){
  if(y1-y0<1.6||hypot(p[0],p[2])>380||!['render','brick','stone','concrete','timber'].includes(finishOf(m)??''))return
  const c=cos(yaw),s=sin(yaw),a=c*p[0]-s*p[2],b=c*q[0]-s*q[2];if((Math.abs(b-a))*(y1-y0)<5||Math.abs(b-a)<3&&hypot(p[0],p[2])>120)return
  this.walls.push({m,hue:this.hue,yaw,d:s*p[0]+c*p[2],a0:Math.min(a,b),a1:max(a,b),y0,y1,lay,rim:this.rim})
 }
 drip(yaw:number,p:P3,w:number,l:number,k:number){if(!habit.low)this.drips.push({yaw,p,w,l,k})}
 // A streak is two slim triangles in the paint of the wall: dark where the water leaves the edge, gone at its point.
 private streak(q:Wall,a:number,y:number,w:number,l:number,k:number){
  const c=cos(q.yaw),s=sin(q.yaw),at=(u:number,v:number):P3=>{const x=s*q.d+c*u,z=c*q.d-s*u,e=.006+(x*x+z*z)*1.6e-6;return [x+s*e,v,z+c*e]},n:P3=[s,0,c],h=q.hue??[1,1,1] as P3,e:P3=[h[0]*k,h[1]*k*.99,h[2]*k*.96]
  a=Math.min(q.a1-w*.6,max(q.a0+w*.6,a));y=Math.min(y,q.y1-.01);l=Math.min(l,y-q.y0-.02);if(l<.15||q.a1-q.a0<w*1.3)return
  const L=at(a-w/2,y),C=at(a+w*.08,y),R=at(a+w/2,y),B=at(a+w*.16*sin(a*9),y-l);this.tri(q.m,B,C,L,q.lay,n,n,n,[h,e,h]);this.tri(q.m,B,R,C,q.lay,n,n,n,[h,h,e])
 }
 // The shade under the head of a wall and what the ground has thrown against its foot. Neither ends in a ruled line.
 private edges(q:Wall){
  const c=cos(q.yaw),s=sin(q.yaw),H=q.y1-q.y0,W=q.a1-q.a0,n=habit.low?1:Math.max(1,Math.round(W/4.5)),h=q.hue??[1,1,1] as P3,k=habit.body*(.55+.45*habit.age),N:P3=[s,0,c]
  const at=(u:number,v:number):P3=>{const x=s*q.d+c*u,z=c*q.d-s*u,e=.004+Math.min(.11,(x*x+z*z)*1.1e-6);return [x+s*e,v,z+c*e]},dark=(t:number):P3=>[h[0]*(1-t),h[1]*(1-t*1.02),h[2]*(1-t*1.06)]
  for(const up of q.rim==='head'?[true]:[true,false]){const y=up?q.y1-.005:q.y0,row=Array.from({length:n+1},(_,i)=>{const r=sown(q.d+i,q.a0,y),l=Math.min(up?2.1:1.9,H*(up?.26:.22))*(.6+.8*r)*(up?-1:1),a=q.a0+W*i/n;return {a:at(a,y),b:at(a,y+l),t:dark(k*(up?.34:.40)*(.75+.5*sown(r,i)))}})
   for(let i=0;i<n;i++){const A=row[i],B=row[i+1];if(up){this.tri(q.m,A.b,B.b,B.a,q.lay,N,N,N,[h,h,B.t]);this.tri(q.m,A.b,B.a,A.a,q.lay,N,N,N,[h,B.t,A.t])}else{this.tri(q.m,A.a,B.a,B.b,q.lay,N,N,N,[A.t,B.t,h]);this.tri(q.m,A.a,B.b,A.b,q.lay,N,N,N,[A.t,h,h])}}}
 }
 // A pane as it looks from the street: the lintel shades its head, the room behind it is lighter towards the sill,
 // and no two rooms are alike. a and c are its lower corners, the glass is upright.
 pane(m:T.Material,a:P3,c:P3,h:number){
  const w=hypot(c[0]-a[0],c[2]-a[2])||1,r=sown(a[0]+a[1],a[2],c[0]),e=sown(r,a[1],c[2]),d=habit.body,t=this.hue?1:.62+.95*r*r,g=(k:number):P3=>{const q=this.hue??[1,1,1];return [q[0]*t*k,q[1]*t*k,q[2]*t*k*1.02]},up=(p:P3,v:number):P3=>[p[0],p[1]+v,p[2]],lay:P3=[r,e,sown(e,r)],n:P3=[-(c[2]-a[2])/w,0,(c[0]-a[0])/w]
  const s=h-Math.min(.42,h*.2),lit=g(1+.35*d),mid=g(1-.28*d),dim=g(1-.72*d),q=(A:P3,B:P3,v0:number,v1:number,x:P3,y:P3)=>{this.tri(m,up(A,v0),up(B,v0),up(B,v1),lay,n,n,n,[x,x,y]);this.tri(m,up(A,v0),up(B,v1),up(A,v1),lay,n,n,n,[x,y,y])}
  q(a,c,0,s,lit,mid);q(a,c,s,h,dim,dim)
 }
 private weather(){
  const {walls,drips}=this;this.walls=[];this.drips=[];if(habit.age<=0)return
  const old=habit.age
  if(habit.body)for(const q of walls)if(q.rim&&q.a1-q.a0>3&&finishOf(q.m)!=='timber'&&!(this.dry&&cos(q.yaw)>.5))this.edges(q)
  if(habit.low)return
  for(const d of drips){const c=cos(d.yaw),s=sin(d.yaw),a=c*d.p[0]-s*d.p[2],o=s*d.p[0]+c*d.p[2];let best:Wall|undefined
   for(const q of walls)if(cos(q.yaw-d.yaw)>.9995&&a>q.a0&&a<q.a1&&d.p[1]>q.y0+.2&&d.p[1]<q.y1+.1&&o-q.d>-.05&&o-q.d<.6&&(!best||q.d>best.d))best=q
   if(best)this.streak(best,a,d.p[1],d.w,d.l,1-(1-d.k)*old)}
  // Under every gutter it overflows somewhere, seldom at the same distance.
  for(const q of walls){if(q.y1-q.y0<2.8||this.dry&&cos(q.yaw)>.5)continue;const n=Math.round((q.a1-q.a0)*(.2+.28*old));for(let i=0;i<n;i++){const r=sown(q.d,q.a0+i,q.y1),e=sown(i,q.d+q.y1,q.a1);this.streak(q,q.a0+(i+r)*(q.a1-q.a0)/n,q.y1-.02,.16+.5*e*e,(.35+1.9*r*e)*(q.y1-q.y0>6?1.3:1),1-(.22+.42*sown(r,e))*old)}}
 }
 // Everything as one mesh for each paint, ready for settle().
 into(g:T.Object3D){
  this.weather()
  for(const [m,q] of this.piles){
   const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(q.p,3));o.setAttribute('normal',new T.Float32BufferAttribute(q.n,3));o.setAttribute('lay',new T.Float32BufferAttribute(q.l,3))
   if(q.c&&q.c.length===q.p.length){o.setAttribute('color',new T.Float32BufferAttribute(q.c,3));o.userData.preserveTint=true}
   const e=new T.Mesh(o,m);e.castShadow=e.receiveShadow=true;g.add(e)
  }
  this.piles.clear();return g
 }
}
