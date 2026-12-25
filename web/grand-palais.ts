// The great hall. Each end light is viewed from inside the nave.
// Lay the glass and the ironwork out in XY, with +Z towards the ring.
import * as T from 'three'
import {pane} from './glazing'
import {V,mesh,group,box,rand} from './mesh'
import {cross,gallery,nave,skin} from './arena/palais-form'

const {PI,cos,sin,abs}=Math
// Mignonette green as the smiths mixed it, one tone with the ribs of
// web/arena/palais-iron.ts. Gilding is sparing.
const green=0x687e68,lead=0x4f6252,patina=0x7b8f78,bronze=0xa8956a,gold=0xcdb67c
const porcelain=0xf0e8cf,mint=0x85b8aa,ocean=0x236c7b,amber=0xe8a753
const divisions=96

// An indexed batch of rectangular iron sections. Use separate vertices
// at the corners so the flanges cast and receive light on their own planes.
// On Performance a bar is its face and, where it is deep, its two flanks.
function foundry(low=false){
 const points:number[]=[],rgb:number[]=[],ix:number[]=[],tint=new T.Color()
 function plate(a:T.Vector3,b:T.Vector3,c:T.Vector3,d:T.Vector3,col:number,light=1){
  tint.set(col).multiplyScalar(light)
  const k=points.length/3
  const triangle=a.equals(d)
  for(const p of triangle?[a,b,c]:[a,b,c,d]){
   points.push(p.x,p.y,p.z)
   rgb.push(tint.r,tint.g,tint.b)
  }
  ix.push(k,k+1,k+2)
  if(!triangle)ix.push(k+2,k+3,k)
 }
 function bar(a:T.Vector3,b:T.Vector3,width:number,depth:number,col:number,z=0){
  const n=V(b.y-a.y,a.x-b.x,0).setLength(width/2)
  const start=a.clone().lerp(b,-.012),end=b.clone().lerp(a,-.012)
  const A=start.clone().add(n).setZ(z),B=end.clone().add(n).setZ(z)
  const C=end.clone().sub(n).setZ(z),D=start.clone().sub(n).setZ(z)
  const E=A.clone().setZ(z-depth),F=B.clone().setZ(z-depth)
  const G=C.clone().setZ(z-depth),H=D.clone().setZ(z-depth)
  plate(A,B,C,D,col)
  if(low&&depth<.25)return
  plate(E,F,B,A,col,.78);plate(D,C,G,H,col,.78)
  if(low)return
  plate(E,A,D,H,col,.69);plate(B,F,G,C,col,.69)
  plate(H,G,F,E,col,.7)
 }
 // uv: metres on the pane, for glass that carries dirt and thin bars.
 function geometry(uv=false){
  const geo=new T.BufferGeometry()
  if(uv)geo.setAttribute('uv',new T.Float32BufferAttribute(points.flatMap((v,i)=>i%3===2?[]:[v]),2))
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setIndex(ix);geo.computeVertexNormals()
  geo.userData.preserveTint=true
  return geo
 }
 return {plate,bar,geometry}
}

// The end light meets the straight chords of the roof exactly. At the crown
// even a small step in a rectangular infill exposes a sliver of clear sky.
export function crown(i:number){
 const f=i*nave.chords/divisions,j=Math.min(nave.chords-1,Math.floor(f)),a=skin(j/nave.chords),b=skin((j+1)/nave.chords)
 return V(a[0],a[1]-nave.eave).lerp(V(b[0],b[1]-nave.eave),f-j)
}
function endFrame(root:T.Group,side:number){
 const g=group(root,0,nave.eave,nave.z+(nave.length/2-.28)*side)
 if(side>0)g.rotation.y=PI
 return g
}
// The great arch of the end wall, and the rings of glass inside it.
const rise=nave.spring+nave.rise-nave.eave,arch=.7*rise,rings=[0,3.09,3.8,8.2,9.4,14.6,15.5,20.9,22.4].map(r=>r*arch/22.4)
export function lunette(root:T.Group,panes:T.Group,side:number,low=false){
 const g=endFrame(root,side),glass=endFrame(panes,side)
 const metal=foundry(low),tiles=foundry(),{bar}=metal,q=low?2:1
 const r=rand(360+side),rows=rings.length+2
 const point=(j:number,i:number):T.Vector3=>{
  if(j<rings.length){const a=PI*i/divisions;return V(rings[j]*cos(a),rings[j]*sin(a))}
  const q=point(rings.length-1,i),e=crown(i)
  return j===rows-1?e:q.lerp(e,.5)
 }
 // Old rose and sea green near the hub, nearly clear glass around it.
 for(let j=1;j<rows;j++)for(let i=0;i<divisions;i+=q){
  const even=Math.floor(i/8)%2===0
  const col=j===1?amber:j===2?(i%4?ocean:porcelain):j===3?(even?porcelain:0xc9ded3):j===4?(i%4<2?mint:amber):j===6?(i%4?0xd9e6dc:mint):j===8?0xcfe0d6:
   [0xe3ebe6,0xd4e2e0,0xe9ece2,0xdae4e0][Math.floor(4*r())]
  tiles.plate(point(j-1,i),point(j,i),point(j,i+q),point(j-1,i+q),col,.87+.11*r())
  if(j<rings.length){const heavy=j>=rings.length-2||j===3||j===4;bar(point(j,i),point(j,i+q),heavy?.26:.13,heavy?.42:.2,heavy?green:lead,heavy?.34:.2)}
  if(j<rings.length&&i%4===0&&(j>2||i%8===0))bar(point(j-1,i),point(j,i),i%16===0?.30:.12,i%16===0?.40:.17,i%16===0?green:lead,i%16===0?.36:.2)
 }
 // Between the last two rings the arch is laced like a girder.
 for(let i=0;i<divisions;i+=low?4:2){bar(point(rings.length-2,i),point(rings.length-1,i+(low?4:2)),.09,.12,patina,.40);bar(point(rings.length-1,i),point(rings.length-2,i+(low?4:2)),.09,.12,patina,.38)}
 // Outside it stand tall mullions with a rail or two, up to the roof.
 const top=(x:number)=>{for(let i=0;i<divisions/2;i++){const a=crown(i),b=crown(i+1);if(x<=a.x&&x>=b.x)return a.y+(b.y-a.y)*(a.x-x)/(a.x-b.x)}return crown(divisions/2).y}
 for(const k of [-1,1])for(let j=0;j<13;j++){
  const u=1.55+4.62*j,low=u<arch?Math.sqrt(arch*arch-u*u):0,h=top(u);if(h-low<.5)continue
  bar(V(k*u,low),V(k*u,h),j%3===2?.36:.15,j%3===2?.5:.24,j%3===2?green:lead,.3)
 }
 for(const y of [.194,.39,.58,.72].map(q=>q*rise)){let i=0;while(i<divisions/2&&crown(i).y<y)i++;const w=crown(i).x+.5,q=y<arch?Math.sqrt(arch*arch-y*y):0;for(const k of [-1,1])if(w-q>.6)bar(V(k*q,y),V(k*w,y),.14,.2,lead,.26)}
 box(g,green,0,.05,.402,2*gallery.half[0],.62,.9)
 box(g,gold,0,.42,.812,2*gallery.half[0]-1,.09,.12)
 mesh(g,metal.geometry(),green).name='Radial tracery'
 mesh(glass,tiles.geometry(true),porcelain).name='Fan glazing'
}

// A rolled section with two outer flanges. Follow the spring line
// continuously so adjacent chords meet flush along the underside.
function section(trace:ReturnType<typeof foundry>,radius:number,height:number,y:number,
 width:number,depth:number,count:number,circle=false,low=false){
 const point=(i:number,d:number,z:number)=>{
  const a=(circle?2:1)*i*PI/count
  return V((radius+d)*cos(a),y+(height+d)*sin(a),z)
 }
 const half=width/2
 for(let i=0;i<count;i++){
  const a=point(i,-half,0),b=point(i,half,0),c=point(i+1,half,0),d=point(i+1,-half,0)
  const e=point(i,-half,-depth),f=point(i,half,-depth),g=point(i+1,half,-depth),h=point(i+1,-half,-depth)
  trace.plate(a,b,c,d,green);trace.plate(e,a,d,h,patina,.86);if(low)continue
  trace.plate(h,g,f,e,green)
  trace.plate(b,f,g,c,green,.81)
  const t=half*.75
  trace.plate(point(i,-t,.032),point(i,t,.032),point(i+1,t,.032),point(i+1,-t,.032),circle?bronze:patina)
  if(!circle)trace.plate(point(i,-half,.055),point(i,-t,.055),point(i+1,-t,.055),point(i+1,-half,.055),bronze)
 }
}

const cream=0xf4ecda,limestone=0xe6dabb,shade=0x39433d,stone=0xb9ae90,sill=0xcbbf9f
// Pale plaster behind the iron: a round headed opening in every bay, its stone
// arch and keystone, the reveal, and deep shade in front of the glass.
function wallBay(w:ReturnType<typeof foundry>,u:number,pitch:number,y0:number,ys:number,top:number,r:number,z:number,deep:number,col:number,low=false){
 const n=low?10:16,at=(i:number,q:number,e:number)=>V(u-q*cos(PI*i/n),ys+q*sin(PI*i/n),z+e),L=u-pitch/2,R=u+pitch/2
 w.plate(V(L,y0,z),V(u-r,y0,z),V(u-r,ys,z),V(L,ys,z),col);w.plate(V(u+r,y0,z),V(R,y0,z),V(R,ys,z),V(u+r,ys,z),col)
 // Out from the arch to the edge of the bay, then up to the frieze.
 const rim=(i:number)=>{const a=PI*i/n,q=Math.min(pitch/2/Math.max(1e-3,abs(cos(a))),(top-ys)/Math.max(1e-3,sin(a)));return V(u-q*cos(a),ys+q*sin(a),z)}
 for(let i=0;i<n;i++){const a=rim(i),b=rim(i+1);w.plate(at(i,r,0),at(i+1,r,0),b,a,col)
  if(abs(a.x-b.x)>1e-6&&abs(a.y-b.y)>1e-6){const c=V(i<n/2?L:R,top,z);w.plate(...(i<n/2?[a,b,c,a]:[a,b,c,a]) as [T.Vector3,T.Vector3,T.Vector3,T.Vector3],col)}
  // Archivolt in two steps, and the soffit.
  for(const [q0,q1,e,k] of [[r-.02,r+.34,.16,1],[r+.34,r+.52,.07,.92]])w.plate(at(i,q0,e),at(i+1,q0,e),at(i+1,q1,e),at(i,q1,e),limestone,k*(i%2?.96:1.02))
  if(!low)w.plate(at(i,r+.52,.07),at(i+1,r+.52,.07),at(i+1,r+.52,0),at(i,r+.52,0),limestone,.9)
  w.plate(at(i+1,r-.02,-deep),at(i+1,r-.02,.16),at(i,r-.02,.16),at(i,r-.02,-deep),limestone,.66)
 }
 for(const s of [-1,1]){const x=u+s*r,q=[V(x,y0,z-deep),V(x,y0,z+.1),V(x,ys,z+.1),V(x,ys,z-deep)];w.plate(...(s>0?[q[1],q[0],q[3],q[2]]:q) as [T.Vector3,T.Vector3,T.Vector3,T.Vector3],limestone,.66)
  // Impost block the arch stands on, and the pilaster below it.
  w.bar(V(x+s*.24-.33,ys-.02,0),V(x+s*.24+.33,ys-.02,0),.26,.5,limestone,z+.30);w.bar(V(x+s*.25,y0,0),V(x+s*.25,ys-.1,0),.42,.4,sill,z+.14)}
 w.bar(V(u,ys+r-.12,0),V(u,ys+r+.74,0),.52,.5,limestone,z+.36)
}
export const upper={floor:gallery.floor,spring:13.55,radius:2.86,wall:-3.02}
export function palaisArcade(root:T.Object3D,side:number,low=false){
 // Meet the other arcade on the centre of the corner pier.
 const long=side%2>0,half=gallery.half[side],n=gallery.bays[side],w=half*2,pitch=w/n,a=side*PI/2,d=gallery.d[side]
 const g=group(root,-d*sin(a),0,-d*cos(a)+(long?gallery.mid:0));g.rotation.y=a
 g.name='Nave arcade'
 // At the crossing the upper storey makes way for the great window.
 const away=(j:number)=>long&&j>=cross.bays[0]&&j<=cross.bays[1],gone=(j:number)=>away(j)&&away(j-1)
 const runs=long?[[-half,-cross.pier],[cross.pier,half]]:[[-half,half]]
 box(g,stone,0,5.0,-6.335,w+8,10,4.82)
 for(const [a,b] of runs){const m=(a+b)/2,l=b-a
  box(g,stone,m,15,-6.335,l+(long?0:8),10.1,4.82)
  // Frieze: dark slats between two iron rails, below the gutter.
  box(g,shade,m,18.78,-.62,l,2.4,.5);box(g,green,m,17.692,-.62,l,.55,1.5);box(g,patina,m,17.99,-.3,l,.12,1.8);box(g,bronze,m,17.44,.16,l,.074,.1)
  box(g,green,m,20.02,-.35,l,.34,2.3);box(g,lead,m,19.75,.5,l,.24,.42);box(g,cream,m,20.0,-2.9,l,.3,4.6)
 }
 // The lower walk is recessed behind a stone string course.
 box(g,shade,0,5.17,-3.81,w,10.34,.417)
 box(g,sill,0,10.114,-1.369,w,.561,5.016)
 box(g,limestone,0,10.36,-1.371,w,.12,5.248)
 box(g,green,0,9.70,1.0,w,.52,.26);box(g,green,0,9.784,-1.426,w,.217,4.892)
 box(g,bronze,0,9.985,1.165,w,.07,.12)
 box(g,green,0,10.52,1.04,w,.07,.11);box(g,green,0,11.40,1.04,w,.085,.15)

 const details=foundry()
 section(details,pitch/2,4.658,12.746,.537,1.062,low?10:14,false,low)
 const arch=details.geometry(),wall=foundry(low),iron=foundry(low)
 for(let j=0;j<=n;j++){
  const x=-half+j*pitch
  if((!long||j>0&&j<n)&&!gone(j)){
   box(g,green,x,6.506,0,.62,13.012,.94).name='Nave pier'
   for(const sign of [-1,1])iron.bar(V(x+.27*sign,.3,0),V(x+.27*sign,12.4,0),.12,.12,patina,.60)
   iron.bar(V(x,10.6,0),V(x,12.4,0),.10,.1,bronze,.58)
   // Three plates make the capital. The spandrel above it is drawn by web/arena/palais-wall.ts.
   for(const [y,q,h,c] of [[12.649,1.30,.24,patina],[12.44,1.08,.15,bronze],[12.25,.92,.2,green]])box(g,c,x,y,0,q,h,q+.12)
   box(g,green,x,15.2,-.1,.24,4.6,.5)
   box(g,green,x,18.8,-.2,.5,2.5,.8)
  }
  if(j===n)break
  const u=x+pitch/2
  // On the ground the same wall stands behind the hired stands: a taller arch in every bay, down to the floor.
  wallBay(wall,u,pitch,0,5.35,9.32,2.95,-3.35,.5,(j*5)%7===2?0xe6dac0:cream,low)
  if(!away(j)){
   mesh(g,arch,green,u,0,.531).name='Arcaded girder'
   wallBay(wall,u,pitch,upper.floor,upper.spring,17.7,upper.radius,upper.wall,.55,(j*7)%5===1?0xebe0c8:cream,low)
   for(let k=1;k<12;k++){const t=x+pitch*k/12;iron.plate(V(t-.05,17.95,-.33),V(t+.05,17.95,-.33),V(t+.05,19.7,-.33),V(t-.05,19.7,-.33),k%4?lead:green,.9)}
  }
  const open=pitch-1.631
  // What one sees through the lower ones is painted: web/arena/palais-rooms.ts.
  for(const [y,h,z] of away(j)?[[6.1,6.941,-3.78]]:[[6.1,6.941,-3.78],[13.6,5.9,-3.72]]){
   if(y>9)pane(g,0x253b40,u,y,z+.223,open,h,.131)
   for(const k of [-1,0,1])iron.bar(V(u+open*k/4,y-h/2,0),V(u+open*k/4,y+h/2,0),.12,.1,k?limestone:green,z+.40)
   iron.bar(V(u-open/2,y+.22*h,0),V(u+open/2,y+.22*h,0),.09,.1,green,z+.42)
  }
  // Brackets under the balcony, one on each pier and one between.
  for(const q of [x+pitch/2])iron.bar(V(q,9.0,0),V(q,9.75,0),.16,1.3,green,.95)
  for(let k=1;k<8;k++)iron.bar(V(x+pitch*k/8,10.55,0),V(x+pitch*k/8,11.38,0),k%4?.05:.10,.07,green,1.07)
 }
 // The crossing is held between two piers of stone that go back to the window.
 if(long)for(const s of [-1,1]){box(g,limestone,s*(cross.pier-.25),15.1,-3.4,1.5,9.9,5.6);box(g,cream,s*(cross.pier-1.3),20.0,-3.05,4.1,.4,6.5);box(g,sill,s*(cross.pier-.25),11.1,-3.3,1.8,1.4,6)}
 if(long){box(g,limestone,0,10.75,-3.05,2*cross.pier,.7,.7);box(g,sill,0,11.12,-3.05,2*cross.pier-1.6,.14,1.0)}
 mesh(g,wall.geometry(),cream).name='Plaster and stone';mesh(g,iron.geometry(),green).name='Small iron'
}
