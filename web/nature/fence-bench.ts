// The bench of the builder who makes the jumps of open country: logs in their bark, sawn beams, stones, and the
// turned, woven and sewn things that a course designer adds. Each is laid out here once and used by every body in
// web/nature/fence-bodies.ts. All of it stays inside the height, spread and width that the judges measure.
import {sizeOf} from './props'
import * as T from 'three'
import type {Gate} from '../../content/courses'
import {rand,clip} from '../mesh'
import {Kit,L,type C,type P} from '../wild-houses'
import {solidOf} from './crafted'
const {sin,cos,PI,abs,hypot,floor}=Math

export type Skin='bark'|'stone'|'timber'|'birch'|'ends'|'earth'
export class Sheet{
 pos:number[]=[];uv:number[]=[];rgb:number[]=[];index:number[]=[]
 // Paint or stain on what comes next.
 tint:C=[1,1,1]
 point(x:number,y:number,z:number,u:number,v:number,l:number,warm=1){
  this.pos.push(x,y,z);this.uv.push(u,v);this.rgb.push(l*warm*this.tint[0],l*this.tint[1],l/warm*this.tint[2]);return this.pos.length/3-1
 }
 // Rows of points joined into one smooth surface.
 grid(rows:number,cols:number,at:(i:number,j:number)=>[number,number,number,number,number,number,number?]){
  const n=this.pos.length/3
  for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++)this.point(...at(i,j))
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
   const a=n+i*(cols+1)+j,b=a+cols+1
   this.index.push(a,b,b+1,a,b+1,a+1)
  }
 }
 // aged: what weather, mud and hooves have done to it. Silver where rain falls, brown under the overhang.
 geometry(aged?:(p:P,n:P)=>C){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(this.pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));g.setAttribute('color',new T.Float32BufferAttribute(this.rgb,3))
  g.setIndex(this.index);g.computeVertexNormals()
  if(aged){const p=g.getAttribute('position'),n=g.getAttribute('normal'),c=g.getAttribute('color');for(let i=0;i<p.count;i++){const k=aged([p.getX(i),p.getY(i),p.getZ(i)],[n.getX(i),n.getY(i),n.getZ(i)]);c.setXYZ(i,c.getX(i)*k[0],c.getY(i)*k[1],c.getZ(i)*k[2])}}
  return g
 }
}
export const bump=(s:number,a:number,b:number)=>.5*sin(3.1*a+s)*cos(2.3*b-s*1.7)+.3*sin(7.7*a-2.1*b+s*2.3)+.2*sin(5.3*b+11*a+s)
// What stands near the ground is stained by it.
export const soiled=(y:number)=>.62+.38*clip((y+.02)/.30)
const mix=(a:number,b:number,t:number)=>a+(b-a)*t,smooth=(a:number,b:number,x:number)=>{const t=clip((x-a)/(b-a));return t*t*(3-2*t)}

// A stone with its corners knocked off.
export function rock(at:(x:number,z:number)=>number,r:()=>number,low:boolean,s:Sheet,x:number,y:number,z:number,a:number,b:number,c:number,yaw:number,light:number,sharp=6){
 const n=low?1:3,seed=r()*60,U=r(),V=r(),cy=cos(yaw),sy=sin(yaw),warm=1+.05*(r()-.35)
 for(let side=0;side<6;side++)s.grid(n,n,(i,j)=>{
  const p=2*i/n-1,q=2*j/n-1,sign=side%2?1:-1,axis=side>>1,v=axis===0?[sign,p*sign,q]:axis===1?[q,sign,p*sign]:[p*sign,q,sign]
  const f=1/Math.pow(v.reduce((t,o)=>t+Math.pow(abs(o),sharp),0),1/sharp)*(1+.055*bump(seed,v[0]*1.3+v[2],v[1]*1.7-v[2]))
  const X=v[0]*f*a,Y=v[1]*f*b,Z=v[2]*f*c,tu=axis===0?Z:X,tv=axis===1?Z:Y
  return [x+X*cy-Z*sy,y+Y,z+X*sy+Z*cy,U+tu/.9,V+tv/.9,light*(.9+.1*v[1]*f)*soiled(y+Y-at(x,z)),warm]
 })
}
export type Bench=ReturnType<typeof bench>
type Axis='x'|'y'|'z'
export function bench(node:T.Group,g:Gate,low:boolean,at:(x:number,z:number)=>number){
 const {h,l}=g,w=g.w/2,r=rand(33179*g.num+g.alt*1709+(g.part||0)*211),brush=g.k===5,slim=g.w<=2.7,deep=l>.8
 const parts={bark:new Sheet,stone:new Sheet,timber:new Sheet,birch:new Sheet,ends:new Sheet,earth:new Sheet},k=new Kit(),slabs=new Sheet;k.far=low
 // The timber of a brush ends below its green.
 const top=brush?h-.30:h,low0=Math.min(at(-w,0),at(w,0),at(-w,-l),at(w,-l),0)-.10
 // A log or stake between two points, never quite round or straight.
 function log(s:Sheet,a:T.Vector3,b:T.Vector3,radius:number,taper:number,tile:number,light=1,wander=.012,cap=true){
  const long=a.distanceTo(b),n=low?Math.min(8,Math.max(2,Math.round(long*1.6))):Math.max(long<1.4||radius<.09?3:6,Math.round(long*4.4)),m=low?radius<.09?5:8:radius<.09?7:radius<.15?11:16,seed=r()*40,U=r(),V=r()
  const t=b.clone().sub(a).normalize(),e=new T.Vector3(0,abs(t.y)>.8?0:1,abs(t.y)>.8?1:0).cross(t).normalize(),f=t.clone().cross(e)
  const turns=Math.max(1,Math.round(2*PI*radius/tile))
  const place=(q:number,c:number,k=1)=>{
   const R=(radius*(1-taper*q)*(1+.055*bump(seed,q*long*.9,cos(c)*1.3)+.03*sin(2*c+seed)))*k
   const p=a.clone().lerp(b,q).addScaledVector(e,R*cos(c)+wander*sin(q*3.4+seed)).addScaledVector(f,R*sin(c)+wander*.8*sin(q*5.1-seed));return p
  }
  s.grid(n,m,(i,j)=>{
   const q=i/n,c=j/m*2*PI,p=place(q,c)
   // The underside of each log sits in the shadow of the next.
   const shade=light*(.88+.2*bump(seed+4,q*long*.6,j/m*4))*soiled(p.y-at(p.x,p.z))
   return [p.x,p.y,p.z,U+turns*j/m,V+q*long/tile,shade]
  })
  if(cap)for(const [q,sign] of [[0,-1],[1,1]]){
   const o=parts.ends,pick=Math.floor(r()*4),cu=.25+.5*(pick%2),cv=.25+.5*(pick>>1),c=a.clone().lerp(b,q).addScaledVector(e,wander*sin(q*3.4+seed)).addScaledVector(f,wander*.8*sin(q*5.1-seed)).addScaledVector(t,sign*.004),n0=o.point(c.x,c.y,c.z,cu,cv,light)
   for(let j=0;j<=m;j++){const p=place(q,j/m*2*PI,.985),d=j/m*2*PI;o.point(p.x,p.y,p.z,cu+.232*cos(d),cv+.232*sin(d),light*.9)}
   for(let j=0;j<m;j++)if(sign>0)o.index.push(n0,n0+1+j,n0+2+j);else o.index.push(n0,n0+2+j,n0+1+j)
  }
 }
 // A squared beam with worn arrises. Grain runs along its length.
 function beam(x0:number,x1:number,y0:number,y1:number,z0:number,z1:number,light=1,lift=0,ends=1){
  const n=low?3:Math.max(3,Math.min(12,Math.round((x1-x0)*2.4))),s=parts.timber,seed=r()*30,U=r(),V=r(),c=Math.min(.022,(y1-y0)*.14),turn=.006*(r()-.5)
  const ring=low?[[z1,y0],[z1,y1],[z0,y1],[z0,y0],[z1,y0]]:[[z1-c,y0],[z1,y0+c],[z1,y1-c],[z1-c,y1],[z0+c,y1],[z0,y1-c],[z0,y0+c],[z0+c,y0],[z1-c,y0]],m=ring.length-1
  let v=0
  for(let j=0;j<m;j++){
   const [za,ya]=ring[j],[zb,yb]=ring[j+1],len=hypot(zb-za,yb-ya)
   s.grid(n,1,(i,e)=>{
    const q=i/n,x=x0+(x1-x0)*q,z=e?zb:za,y=e?yb:ya,wave=.0035*bump(seed,x*1.7,y+z)
    const Y=y+wave*(y>(y0+y1)/2?1:-1)+turn*(q-.5)+lift*q
    return [x,Y,z+wave*(z>(z0+z1)/2?1:-1),U+(v+e*len)/1.05,V+x/1.05,light*(.9+.16*bump(seed+2,x*.8,j))*soiled(Y-at(x,z)),1.03]
   })
   v+=len
  }
  for(const [x,sign] of [[x0,-1],[x1,1]] as const){
   const o=parts.ends,pick=Math.floor(r()*4),cu=.25+.5*(pick%2),cv=.25+.5*(pick>>1),n0=o.pos.length/3,Y=lift*Number(sign>0),big=Math.max(z1-z0,y1-y0)
   for(const [z,y] of ring.slice(0,m))o.point(x,y+Y,z,cu+.31*(z-(z0+z1)/2)/big,cv+.31*(y-(y0+y1)/2)/big,light*.72*ends)
   for(let j=1;j<m-1;j++)if(sign>0)o.index.push(n0,n0+j+1,n0+j);else o.index.push(n0,n0+j,n0+j+1)
  }
 }
 // A board or a beam from one point to another at an angle to the front, standing or lying.
 function skew(x0:number,z0:number,x1:number,z1:number,y0:number,y1:number,t:number,light:number){
  const s=parts.timber,Q=hypot(x1-x0,z1-z0),ax=(x1-x0)/Q,az=(z1-z0)/Q,U=r(),V=r(),px=-az*t/2,pz=ax*t/2,ring=[[1,y0],[1,y1],[-1,y1],[-1,y0],[1,y0]] as const;let v=0
  for(let j=0;j<4;j++){const [a,ya]=ring[j],[b,yb]=ring[j+1],e=hypot((b-a)*t/2,yb-ya);s.grid(low?1:5,1,(i,m)=>{const q=i/(low?1:5),o=m?b:a,y=m?yb:ya,X=x0+(x1-x0)*q+px*o,Z=z0+(z1-z0)*q+pz*o;return [X,y,Z,U+(v+m*e)/1.05,V+q*Q/1.05,light*(.92+.12*bump(U*9,q*Q,j))*soiled(y-at(X,Z)),1.03]});v+=e}
 }
 // —— what a joiner, a cooper and a basket maker add ——
 const stained=(s:Sheet,t:C,f:()=>void)=>{const o=s.tint;s.tint=t;f();s.tint=o}
 // A smooth corner each. The material shows both sides, so a triangle has to run the way its light does.
 function tri(p:readonly P[],n:readonly P[],m:readonly (readonly [number,number])[],l_:number,c:readonly C[]){
  const [a,b,d]=p,u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],w=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],q=hypot(...w)
  if(q<1e-9)return // a corner of the patch where three points are two
  // A corner that found no direction among its neighbours takes that of one that did, or of the triangle.
  const known=n.find(o=>hypot(...o)>.5)??w.map(o=>o/q),N=n.map(o=>hypot(...o)>.5?o:known),f=w[0]*N[0][0]+w[1]*N[0][1]+w[2]*N[0][2]
  for(const i of f<0?[0,2,1]:[0,1,2]){k.p.push(...p[i]);k.n.push(...N[i]);k.m.push(m[i][0],m[i][1],l_);k.c.push(...c[i])}
 }
 // A patch of a surface with its own light: at(i,j) gives the place, light comes from its neighbours.
 function patch(nu:number,nv:number,where:(u:number,v:number)=>P,l_:number,t:C|((u:number,v:number)=>C),su:number,sv:number,out:P=[0,0,1]){
  const p:P[][]=[],n:P[][]=[];for(let j=0;j<=nv;j++)p.push(Array.from({length:nu+1},(_,i)=>where(i/nu,j/nv)))
  for(let j=0;j<=nv;j++){n.push([]);for(let i=0;i<=nu;i++){const a=p[j][Math.min(nu,i+1)],b=p[j][Math.max(0,i-1)],c=p[Math.min(nv,j+1)][i],d=p[Math.max(0,j-1)][i],x=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],y=[c[0]-d[0],c[1]-d[1],c[2]-d[2]],m=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],s=(hypot(...m)||1)*(m[0]*out[0]+m[1]*out[1]+m[2]*out[2]<0?-1:1);n[j].push([m[0]/s,m[1]/s,m[2]/s])}}
  // Where all points of a row are one, as on the top of an apple, the light is the mean of the row beside it. Without a
  // direction the card divides by nothing, and the black spreads over the whole fence.
  for(const j of [0,nv]){const o=n[j===0?1:nv-1],m=[0,1,2].map(a=>o.reduce((q,b)=>q+b[a],0)),s=hypot(...m)||1;n[j].forEach((q,i)=>{if(hypot(...q)<.5)n[j][i]=[m[0]/s,m[1]/s,m[2]/s]})}
  const f=typeof t==='function'?t:undefined
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const c=f?f((i+.5)/nu,(j+.5)/nv):t as C;for(const q of [[[j,i],[j,i+1],[j+1,i+1]],[[j,i],[j+1,i+1],[j+1,i]]])tri(q.map(([a,b])=>p[a][b]),q.map(([a,b])=>n[a][b]),q.map(([a,b])=>[b/nu*su,a/nv*sv] as const),l_,[c,c,c])}
 }
 // Turned on a lathe: rows of radius and place along the axis, from c on. The staves of a cask run along it.
 const frame=(axis:Axis)=>axis==='y'?[[0,1,0],[0,0,1],[1,0,0]]:axis==='x'?[[1,0,0],[0,1,0],[0,0,1]]:[[0,0,1],[0,1,0],[1,0,0]]
 function turned(c:P,axis:Axis,rows:readonly (readonly [number,number])[],n:number,l_:number,t:C|((s:number,a:number)=>C),arc:readonly [number,number]=[0,2*PI]){
  const [d,e,f]=frame(axis),big=Math.max(...rows.map(o=>o[0]))
  const point=(j:number,i:number):{p:P,n:P,m:readonly [number,number],c:C}=>{const a=arc[0]+(arc[1]-arc[0])*i/n,[R,s]=rows[j],[R0,s0]=rows[Math.max(0,j-1)],[R1,s1]=rows[Math.min(rows.length-1,j+1)],q=hypot(R1-R0,s1-s0)||1,nr=abs(s1-s0)/q,na=-(R1-R0)/q*Math.sign(s1-s0||1),x=cos(a),y=sin(a)
   return {p:[0,1,2].map(i=>c[i]+d[i]*s+R*(x*e[i]+y*f[i])) as P,n:[0,1,2].map(i=>nr*(x*e[i]+y*f[i])+na*d[i]) as P,m:[a*big,s],c:typeof t==='function'?t(s,a):t}}
  for(let j=0;j+1<rows.length;j++)for(let i=0;i<n;i++)for(const o of [[point(j,i),point(j,i+1),point(j+1,i+1)],[point(j,i),point(j+1,i+1),point(j+1,i)]])tri(o.map(q=>q.p),o.map(q=>q.n),o.map(q=>q.m),l_,o.map(q=>q.c))
 }
 function disc(c:P,axis:Axis,sign:number,R:number,n:number,l_:number,t:C){
  const [d,e,f]=frame(axis),q=(i:number):P=>{const a=i/n*2*PI;return [0,1,2].map(j=>c[j]+R*(cos(a)*e[j]+sin(a)*f[j])) as P},N=d.map(v=>v*sign) as P,m=(i:number)=>{const a=i/n*2*PI;return [R*sin(a),R*cos(a)] as const}
  for(let i=0;i<n;i++)tri([c,q(i),q(i+1)],[N,N,N],[[0,0],m(i),m(i+1)],l_,[t,t,t])
 }
 // A cask of oak staves with six hoops, lying or standing. `s` is its length.
 function cask(c:P,axis:Axis,R:number,s:number,oak:C,head:C=oak,hoop:C=[.060,.054,.050]){
  const n=low?9:20,by=low?[0,.2,.5,.8,1]:[0,.10,.24,.5,.76,.90,1],belly=(q:number)=>R*(.80+.20*sin(PI*(.12+.76*q))**.9*1.02)
  turned(c,axis,by.map(q=>[Math.min(R,belly(q)),q*s-s/2]),n,L.planks,oak)
  for(const q of low?[.05,.28,.72,.95]:[.035,.16,.32,.68,.84,.965]){const o=Math.min(R,belly(q))+.004;turned(c,axis,low?[[o,q*s-s/2-.022],[o,q*s-s/2+.022]]:[[o,q*s-s/2-.024],[o+.006,q*s-s/2-.018],[o+.006,q*s-s/2+.018],[o,q*s-s/2+.024]],n,L.plain,hoop)}
  const [d]=frame(axis);for(const e of [-1,1])disc([0,1,2].map(i=>c[i]+d[i]*e*(s/2-.035)) as P,axis,e,belly(0)*.985,n,L.planks,head)
 }
 // Where the wood of a carving lies in its trunk. A thing that lies has its trunk along x, well above the wet foot, and
 // is cut from beside the heart, so that the rings run along it as on a board: a crack of the material runs from the heart outwards and would be a black gash here.
 function carve(from:number,f:(p:P)=>P=p=>[3.9+p[2]*1.5,p[0]+7,.1+p[1]*1.5]){const s=solidOf(k);for(let i=from;i<k.p.length;i+=3){const q=f([k.p[i],k.p[i+1],k.p[i+2]]);s[i]=q[0];s[i+1]=q[1];s[i+2]=q[2]}}
 // What lies on top: boards on a table, a rail on what is thin, two bearers under a brush. Returns how thick it is.
 function lid(light=1.06){
  if(brush){for(const z of [-.05,-l+.05])beam(-w-.02,w+.02,top-.085,top,z-.05,z+.05,light);return .085}
  if(deep){const n=Math.max(4,Math.round(l/.21)),d=l/n;for(let i=0;i<n;i++)beam(-w-.03-.02*r(),w+.03+.02*r(),top-.070,top-.004*r(),-(i+1)*d+.005,-i*d+(i?0:.025),light*(.9+.24*r()));return .070}
  const R=Math.min(.105,l*.29);log(parts.bark,new T.Vector3(-w-.06,top-R,-l/2),new T.Vector3(w+.09,top-R,-l/2),R*.985,.03,.7,1.06,.004);return 2*R*.95
 }
 // The sills it stands on, front and back: they take up what the meadow falls, and they are the ground line.
 function sill(y:number,light=.92){for(const z of [-.07,-l+.07]){const n=Math.max(1,Math.round((y-low0)/.24)),s=(y-low0)/n;for(let i=0;i<n;i++)beam(-w-.02*r(),w+.02*r(),low0+i*s,low0+(i+1)*s-.003,z-.08,z+.08,light*(.86+.22*r()))}}
 // Dark behind an open front.
 const inside=(y0:number,y1:number,z:number,x=w-.06)=>{k.face([-x,y0,z],[x,y0,z],[x,y1,z],[-x,y1,z],L.plain,[.020,.016,.012]);backed(y0,y1,z-.012,x)}
 // What the landing side and the cameras by the water see of it: upright boards of the sawmill, as wide as they came, two
 // battens across them, wet and green below. One of them has been replaced.
 function backed(y0:number,y1:number,z:number,x:number){
  if(y1-y0<.12)return
  const chance=rand(g.num*4001+(g.part||0)*17+g.alt*59+floor(y1*100))
  const n=low?1:Math.max(3,Math.round(2*x/.19)),new_=floor(chance()*n);let a=-x
  for(let i=0;i<n;i++){const e=i===n-1?x:-x+2*x*(i+1+(low?0:.36*(chance()-.5)))/n,f=low?0:.004+.003*chance(),d=.010*chance(),v=i===new_?[.37,.265,.150] as C:([.225,.180,.130] as C).map(q=>q*(.72+.52*chance())) as unknown as C,y=y1-(low?0:.012*chance())
   const low_=Math.min(y,y0+.30),mid=low?1:.55;k.face([e-f,low_,z-d],[a+f,low_,z-d],[a+f,y,z-d],[e-f,y,z-d],L.boards,v,.96);k.face([e-f,y0,z-d],[a+f,y0,z-d],[a+f,low_,z-d],[e-f,low_,z-d],L.boards,[v[0]*mid,v[1]*(mid+.06),v[2]*mid*.86],.96);a=e}
  if(low)return
  for(const u of y1-y0>.42?[.20,.80]:[.5])k.box(0,y0+(y1-y0)*u,z-.034,2*x-.04,.085,.036,L.boards,[.25,.195,.135],.004*(chance()-.5),.95)
 }
 // Weather, mud and hooves on bark, timber and stone.
 const aged=(kind:Skin)=>(p:P,n:P):C=>{
  const y=p[1]-at(p[0],p[2]),up=smooth(-.35,.75,n[1]),wood=kind==='timber'?1:kind==='bark'?.55:.25
  let c:C=[mix(1.06,1.04,up),mix(.90,1.05,up),mix(.72,1.06,up)].map((v,i)=>mix(1,v*mix(.86,1.05,up),wood)+0*i) as unknown as C
  const mud=clip((.36-y)/.34)*clip(.55+.75*bump(3.7,p[0]*2.9,y*5.1+p[2]*3))*(n[1]<.8?1:.6);c=[mix(c[0],.66,mud),mix(c[1],.53,mud),mix(c[2],.38,mud)]
  // The top edge is rubbed pale where most horses go over, and there it carries scrapes.
  const rub=smooth(h-.11,h-.03,p[1])*smooth(w*.85,w*.25,abs(p[0]))*(brush?0:1)*clip(.5+bump(1.9,p[0]*5.3,p[2]*4));return [c[0]*(1+.30*rub),c[1]*(1+.22*rub),c[2]*(1+.10*rub)]
 }
 // A real thing in the body (web/nature/props.ts), drawn out to the length, height and depth it has to fill: c is the
 // middle of its foot. False where only the far form is built or the scans are not there; then the bench builds it.
 const things:{name:string,at:P,turn:number,size:readonly [number,number,number]}[]=[]
 const real=(name:string,at:P,fill:readonly [number,number,number],turn=0)=>{const own=low?undefined:sizeOf(name);if(!own)return false;things.push({name,at,turn,size:[fill[0]/own[0],fill[1]/own[1],fill[2]/own[2]]});return true}
 // What `f` builds is a piece of its own, which can come away from the rest.
 const free={parts:Object.fromEntries(Object.keys(parts).map(q=>[q,new Sheet])) as typeof parts,k:new Kit()}
 function loose(f:()=>void){
  const all=Object.entries(parts) as [Skin,Sheet][],from=all.map(([,s])=>[s.pos.length/3,s.index.length]),at0=k.p.length;f()
  all.forEach(([q,s],i)=>{const o=free.parts[q],[n,m]=from[i],by=o.pos.length/3-n
   o.index.push(...s.index.splice(m).map(v=>v+by));o.pos.push(...s.pos.splice(3*n));o.uv.push(...s.uv.splice(2*n));o.rgb.push(...s.rgb.splice(3*n))})
  // Which way the strands of a rope run is written down beside its corners, see crafted.ts.
  const own=solidOf(k).splice(at0),to=solidOf(free.k);to.push(...own)
  for(const q of ['p','n','m','c'] as const)free.k[q].push(...k[q].splice(at0))
 }
 // What a body draws by itself, with a picture of its own.
 const own:[T.BufferGeometry,T.Material][]=[]
 return {v:(x:number,y:number,z:number)=>new T.Vector3(x,y,z),things,real,own,loose,free,node,g,h,l,w,r,low,at,parts,slabs,k,brush,slim,deep,top,low0,log,beam,skew,stained,tri,patch,turned,disc,cask,carve,lid,sill,inside,aged,stone:(s:Sheet,x:number,y:number,z:number,a:number,b:number,c:number,yaw:number,light:number,sharp=6)=>rock(at,r,low,s,x,y,z,a,b,c,yaw,light,sharp)}
}
