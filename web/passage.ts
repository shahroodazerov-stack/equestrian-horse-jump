// The route editor places the start anywhere along the south rail.
// Keep the full depth to the last pair of posts free of piers, steps,
// quay walls and truss supports, not just the mouth of the gate.
import * as T from 'three'
import {V,box,group,rod,mesh} from './mesh'

type Point={p:T.Vector3,n:T.Vector3}

// Clip each candidate triangle in the local frame of the entrance.
// Emit the outside of each plane immediately. Only the remainder
// proceeds to the next plane. No fragment can be submitted twice.
function opening(g:T.BufferGeometry,matrix:T.Matrix4,planes:T.Plane[]){
 const {position:p,normal:n}=g.attributes
 const index=g.index,inverse=matrix.clone().invert()
 const points:number[]=[],normals:number[]=[]
 function point(j:number){
  const k=index?index.getX(j):j
  return {p:V().fromBufferAttribute(p,k).applyMatrix4(matrix),n:V().fromBufferAttribute(n,k)}
 }
 function emit(polygon:Point[]){
  for(let j=2;j<polygon.length;j++){
   const tri=[polygon[0],polygon[j-1],polygon[j]]
   if(V().subVectors(tri[1].p,tri[0].p).cross(V().subVectors(tri[2].p,tri[0].p)).lengthSq()<1e-13)continue
   for(const v of tri){
    points.push(...v.p.clone().applyMatrix4(inverse).toArray())
    normals.push(...v.n.toArray())
   }
  }
 }
 for(let j=0;j<(index?.count??p.count);j+=3){
  let inside=[point(j),point(j+1),point(j+2)]
  for(const plane of planes){
   if(!inside.length)break
   const out:Point[]=[],keep:Point[]=[]
   let a=inside[inside.length-1],d=plane.distanceToPoint(a.p)
   for(const b of inside){
    const f=plane.distanceToPoint(b.p)
    if((d<0)!==(f<0)){
     const u=d/(d-f)
     const cut={p:a.p.clone().lerp(b.p,u),n:a.n.clone().lerp(b.n,u).normalize()}
     out.push(cut);keep.push(cut)
    }
    if(f<0)out.push(b)
    else keep.push(b)
    a=b;d=f
   }
   emit(out)
   inside=keep
  }
 }
 if(!points.length)return
 const patch=new T.BufferGeometry()
 patch.setAttribute('position',new T.Float32BufferAttribute(points,3))
 patch.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 return patch
}

// `through` goes on through the wall behind the aisle, where there is a room to look into.
export function cutPassage(south:T.Group,entry:number,through=false){
 const cavity=new T.Box3(V(-3.512,-.365,through?-29:-21.356),V(3.512,5.116,-14.045))
 const planes=[
  new T.Plane(V(1,0,0),-cavity.min.x),new T.Plane(V(-1,0,0),cavity.max.x),
  new T.Plane(V(0,1,0),-cavity.min.y),new T.Plane(V(0,-1,0),cavity.max.y),
  new T.Plane(V(0,0,1),-cavity.min.z),new T.Plane(V(0,0,-1),cavity.max.z)
 ]
 south.updateWorldMatrix(true,true)
 const local=new T.Matrix4().makeTranslation(entry,0,0).multiply(south.matrixWorld.clone().invert())
 const bounds=new T.Box3(),map=new T.Matrix4(),hidden:T.Mesh[]=[],glass:[T.Mesh,T.Box3][]=[]
 south.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  const g=o.geometry as T.BufferGeometry
  if(!g.boundingBox)g.computeBoundingBox()
  map.multiplyMatrices(local,o.matrixWorld)
  bounds.copy(g.boundingBox!).applyMatrix4(map)
  if(!cavity.intersectsBox(bounds))return
  if(through&&o.userData.glazed){glass.push([o,bounds.clone()]);return}
  const patch=cavity.containsBox(bounds)?undefined:opening(g,map,planes)
  if(patch)o.geometry=patch
  else hidden.push(o)
 })
 for(const m of hidden)m.removeFromParent()
 // A pane is drawn from its size, not from its triangles (web/glazing.ts), so what is left
 // of it beside and above the way through is put in as smaller panes.
 for(const [m,b] of glass){
  const {min:a,max:c}=b,l=cavity.min.x,r=cavity.max.x,top=cavity.max.y
  for(const [x0,x1,y0,y1] of [[a.x,l,a.y,c.y],[r,c.x,a.y,c.y],[Math.max(a.x,l),Math.min(c.x,r),top,c.y]]){
   if(x1-x0<.3||y1-y0<.3)continue
   const o=m.clone();o.scale.x*=(x1-x0)/(c.x-a.x);o.scale.y*=(y1-y0)/(c.y-a.y);o.position.x+=(x0+x1-a.x-c.x)/2;o.position.y+=(y0+y1-a.y-c.y)/2;m.parent!.add(o)
  }
  m.removeFromParent()
 }
}

const {PI}=Math
const slate=0x2d3542,cream=0xece5d6,shadow=0x161f28,steel=0x89959e
// The lintel picks up the cut ends of the structure. The pair of
// service doors stands just beyond the last rail post at 21 metres.
// Paris looks into the backstage (web/arena/backstage.ts); the others end at a pair of doors.
let deep=false
export const looksThrough=(yes:boolean)=>{deep=yes}
export function passage(south:T.Group,entry:number,trim:number,gold:number,classic:boolean){
 cutPassage(south,entry,deep)
 const g=group(south,-entry,0,0)
 g.name='South approach'
 const face=classic?0xd9c5a4:trim,wood=classic?0x76523b:0x374650
 const width=7.752
 box(g,slate,0,5.236,-17.865,width,.526,7.936)
 if(!deep)box(g,shadow,0,2.551,-21.513,6.895,5.102,.422)
 for(const k of [-1,1]){
  // Deep reveals, timber kickboards and splayed sill plates.
  box(g,0x46505a,k*3.53,2.514,-17.72,.651,5.028,7.355)
  for(let i=0;i<11;i++){
   const z=-14.416-.65*i
   box(g,i%2?wood:0x594639,k*3.19,.811,z,.101,1.621,.624)
   box(g,0x7a7a70,k*3.183,3.389,z,.083,3.057,.609)
  }
  for(let i=0;i<4;i++){
   const z=-14.69-2*i
   box(g,slate,k*3.153,3.356,z,.14,3.118,.115)
   box(g,cream,k*3.116,4.624,z,.093,.147,1.45)
   box(g,steel,k*3.231,4.744,z,.466,.124,1.682)
  }
  box(g,gold,k*3.142,1.738,-17.677,.108,.142,7.223)
  // Recessed double gate with its own high glazing bars and pull.
  if(!deep){
  box(g,wood,k*1.535,1.789,-21.281,3.035,3.569,.125)
  for(let j=0;j<8;j++){
   const x=k*(.225+j*.381)
   box(g,j%3?wood:0x504741,x,1.757,-21.195,.35,3.491,.057)
   box(g,0x344852,x,4.127,-21.215,.332,.809,.062)
  }
  for(const y of [.252,1.687,3.45,4.684])box(g,shadow,k*1.54,y,-21.175,3.082,.113,.064)
  for(const y of [.713,2.737])box(g,0x171e22,k*2.652,y,-21.175,.924,.124,.071)
  rod(g,steel,V(k*.188,1.012,-21.183),V(k*.188,1.476,-21.183),.039,.039,8)
  }
  const jamb=group(g,k*3.508,0,-14.073)
  box(jamb,face,0,2.587,0,.822,5.174,.987)
  box(jamb,slate,0,.474,.014,.932,.943,1.083)
  box(jamb,gold,0,.966,.026,.969,.086,1.129)
  box(jamb,cream,0,4.592,.023,.949,.191,1.142)
  box(jamb,face,0,4.825,.054,1.026,.285,1.189)
  box(jamb,trim,0,2.765,.537,.564,3.335,.108)
  for(const u of [-1,1])box(jamb,gold,u*.245,2.77,.608,.028,3.333,.047)
  for(let j=-1;j<=1;j++)box(jamb,cream,0,2.84+j*.37,.606,.246,.246,.047).rotation.z=Math.PI/4
 }
 for(let j=0;j<4;j++){
  const d=-14.753-j*1.941
  box(g,slate,0,4.872,d,6.458,.223,.211)
  box(g,steel,0,4.74,d,2.47,.114,.467)
  box(g,0xffefcc,0,4.67,d,2.235,.073,.33)
 }
 box(g,face,0,5.517,-14.104,8.148,1.184,1.293)
 box(g,trim,0,5.571,-13.424,7.832,.922,.149)
 for(const h of [5.117,6.014])box(g,gold,0,h,-13.349,8.151,.062,.123)
 box(g,cream,0,6.172,-14.03,8.365,.246,1.847)
 box(g,slate,0,6.329,-14.084,8.572,.14,2.137)
 for(const k of [-1,1]){
  box(g,gold,k*2.241,5.537,-13.313,2.91,.046,.052)
  for(let i=0;i<6;i++)box(g,cream,k*(.854+i*.228),5.624,-13.29,.063,.206,.072).rotation.z=-k*.57
 }
 const shoe=new T.TorusGeometry(.387,.081,7,26,Math.PI*1.283)
 mesh(g,shoe,gold,0,5.633,-13.239).rotation.z=Math.PI*.859
}

// In the open there is no tunnel: the lane goes on under the sky between the houses
// of the forecourt (web/arena/forecourt.ts) to the warm-up ring. Each place has its
// own edge along it, lights, and a field gate at the end that stands open.
// Edge: rails, boards, wall, rope, cane (woven), pales. One row per arena.
type Light='lantern'|'bowl'|'globe'|'none'|'gas'|'coach'|'storm'|'ship'|'shade'|'slot'|'tin'|'red'|'paper'|'farol'
type Lane=[edge:'rails'|'boards'|'wall'|'rope'|'cane'|'pales',paint:number,cap:number,light:Light,post:number]
const lanes:Record<number,Lane>={0:['wall',0xf1ede2,0x1a5fa0,'bowl',0xf1ede2],1:['boards',0xf4f1e4,0x17503f,'none',0x17503f],2:['rails',0x8b5d38,0x6d4427,'storm',0x7a4d2c],3:['pales',0x1b5a3f,0xd9b35a,'globe',0x15402e],4:['wall',0xc9b184,0xe2d3ae,'none',0xcdbb97],
 6:['rope',0xf5f3ee,0x8c4a26,'ship',0x8c4a26],7:['wall',0xe0cda6,0xb98a45,'slot',0xe6d6b6],9:['pales',0x1a2430,0xc9a24a,'gas',0x1a2430],10:['rails',0xf6f4ec,0xf6f4ec,'none',0xf6f4ec],11:['pales',0x1c2f52,0xc9a24a,'lantern',0xe6dabf],12:['wall',0xdccba8,0xe9dcbf,'coach',0xdccba8],
 13:['cane',0xe6dcc0,0x1f5fa8,'ship',0xfaf7ee],14:['wall',0x8a4432,0xc9bda2,'shade',0x8a4432],15:['boards',0xf1ead8,0xb03a2c,'lantern',0x8a3a2c],16:['rails',0xa9764a,0x8a5f3a,'none',0x8a5f3a],17:['boards',0xfbfaf4,0xef7d22,'slot',0x1f4e9c],18:['pales',0xfaf8f0,0xa4382c,'none',0xa4382c],
 19:['boards',0xfaf8f1,0x1f6b45,'none',0xfaf8f1],20:['wall',0xf7ead9,0xf2a7a0,'globe',0x7fd0cb],21:['pales',0x2f353b,0x55626d,'shade',0x3b4650],22:['wall',0xe0873a,0xf7efdc,'tin',0xd9487a],23:['rope',0xb0814e,0x1b7a50,'globe',0x9d7449],24:['boards',0xa42828,0xc79a4a,'red',0xa42828],
 25:['cane',0xb59a5c,0x5a4030,'paper',0x8a6240],26:['rails',0xb0a89a,0x2f5a46,'none',0x2f5a46],27:['wall',0xc98a58,0xb87a4a,'bowl',0xc98a58],28:['cane',0xc9b283,0xfaf6ec,'storm',0xfaf6ec],29:['wall',0xf7f3e8,0x2456a4,'farol',0xf7f3e8],30:['wall',0xfcfaf3,0xb5653c,'farol',0xfcfaf3],31:['wall',0xa8603e,0x1f7f95,'coach',0xe2cfa6]}
// The light of the place on its post, h metres up. `s` is the side of the lane, `q` tells
// one lamp from the next: they hang at their own angle, and one of them is out.
function lamp(g:T.Group,kind:Light,cap:number,x:number,h:number,z:number,s:number,q:number){
 const glow=q%7===3?0xb9b09a:0xffe2a6,dark=0x23282a,ball=(r:number,c:number,y:number,dx=0,dz=0)=>mesh(g,new T.SphereGeometry(r,10,7),c,x+dx,y,z+dz),in_=-s*.24
 if(kind==='lantern'){box(g,dark,x,h+.10,z,.24,.06,.24);box(g,glow,x,h+.29,z,.17,.32,.17);for(const a of [-1,1])for(const b of [-1,1])box(g,dark,x+a*.095,h+.29,z+b*.095,.025,.34,.025);rod(g,dark,V(x,h+.46,z),V(x,h+.62,z),.18,.02,4)}
 else if(kind==='globe'){rod(g,cap,V(x,h+.06,z),V(x,h+.16,z),.07,.05,8);mesh(g,new T.SphereGeometry(.17,12,8),glow,x,h+.30,z)}
 else if(kind==='bowl'){rod(g,cap,V(x,h+.06,z),V(x,h+.30,z),.09,.27,12);rod(g,0xf0a845,V(x,h+.29,z),V(x,h+.32,z),.23,.22,12)}
 else if(kind==='gas'){// Four panes that widen upwards, a crown and the bar for the ladder.
  rod(g,dark,V(x,h+.04,z),V(x,h+.42,z),.045,.032,8);rod(g,dark,V(x-.26,h+.30,z),V(x+.26,h+.30,z),.014,.014,6);rod(g,glow,V(x,h+.46,z),V(x,h+.80,z),.09,.15,4);for(const a of [0,1,2,3]){const t=a*PI/2;rod(g,dark,V(x+.10*Math.sin(t),h+.44,z+.10*Math.cos(t)),V(x+.165*Math.sin(t),h+.82,z+.165*Math.cos(t)),.012,.012,4)}rod(g,dark,V(x,h+.42,z),V(x,h+.46,z),.10,.11,8);rod(g,dark,V(x,h+.81,z),V(x,h+.97,z),.19,.06,4);rod(g,dark,V(x,h+.97,z),V(x,h+1.05,z),.03,.008,6)}
 else if(kind==='coach'){// A carriage lamp on an arm, brass inside, its chimney black.
  rod(g,dark,V(x,h-.12,z),V(x+in_,h-.04,z),.018,.016,6);rod(g,0xb98d3e,V(x+in_,h-.22,z),V(x+in_,h-.06,z),.030,.045,8);rod(g,glow,V(x+in_,h-.05,z),V(x+in_,h+.17,z),.085,.085,8);for(const y of [-.05,.17])rod(g,dark,V(x+in_,h+y-.012,z),V(x+in_,h+y+.012,z),.10,.10,10);rod(g,dark,V(x+in_,h+.18,z),V(x+in_,h+.30,z),.085,.035,8)}
 else if(kind==='storm'){// A stable lantern on a nail.
  const Y=h-.44-.03*(q%3);rod(g,dark,V(x,h-.06,z),V(x+in_,h-.02,z),.012,.010,5);for(const e of [-1,1])rod(g,0x6d7274,V(x+in_,h-.03,z),V(x+in_+e*.085,Y+.20,z),.004,.004,4);rod(g,0x7d3b2c,V(x+in_,Y-.10,z),V(x+in_,Y-.03,z),.095,.085,10);rod(g,glow,V(x+in_,Y-.03,z),V(x+in_,Y+.15,z),.060,.052,10);rod(g,0x7d3b2c,V(x+in_,Y+.15,z),V(x+in_,Y+.24,z),.075,.030,10);for(const e of [-1,1])rod(g,0x6d7274,V(x+in_+e*.085,Y-.06,z),V(x+in_+e*.085,Y+.20,z),.007,.007,4)}
 else if(kind==='ship'){// A bulkhead lamp in its cage, on the side of the post.
  const X=x-s*.17;rod(g,0xb98d4a,V(x-s*.12,h-.26,z),V(X,h-.26,z),.12,.12,12);mesh(g,new T.SphereGeometry(.085,10,7),glow,X-s*.03,h-.26,z);for(let a=0;a<3;a++){const t=a*PI/3;rod(g,0xb98d4a,V(X-s*.01,h-.26+.11*Math.cos(t),z+.11*Math.sin(t)),V(X-s*.13,h-.26,z),.007,.007,4);rod(g,0xb98d4a,V(X-s*.01,h-.26-.11*Math.cos(t),z-.11*Math.sin(t)),V(X-s*.13,h-.26,z),.007,.007,4)}}
 else if(kind==='shade'){// Enamel shade on a bent pipe, green outside and white within.
  rod(g,dark,V(x,h,z),V(x,h+.46,z),.020,.020,8);rod(g,dark,V(x,h+.46,z),V(x+in_*.8,h+.56,z),.018,.018,6);rod(g,dark,V(x+in_*.8,h+.56,z),V(x+in_*1.4,h+.44,z),.018,.018,6);rod(g,0x2f4a3c,V(x+in_*1.4,h+.31,z),V(x+in_*1.4,h+.44,z),.20,.045,14);rod(g,0xf0eee2,V(x+in_*1.4,h+.305,z),V(x+in_*1.4,h+.312,z),.185,.185,14);mesh(g,new T.SphereGeometry(.05,8,6),glow,x+in_*1.4,h+.29,z)}
 else if(kind==='slot'){box(g,glow,x-s*.153,h-.30,z,.012,.62,.045);box(g,dark,x-s*.150,h-.30,z,.010,.70,.10)}
 else if(kind==='tin'){// Pierced tin, a point of light in every hole.
  rod(g,dark,V(x,h+.06,z),V(x,h+.14,z),.05,.05,6);rod(g,0x9d978a,V(x,h+.14,z),V(x,h+.44,z),.12,.12,8);rod(g,0x9d978a,V(x,h+.44,z),V(x,h+.62,z),.14,.015,8);for(let i=0;i<24;i++){const a=(i%8)*PI/4+.39,r=.119;box(g,glow,x+r*Math.sin(a),h+.20+.09*Math.floor(i/8),z+r*Math.cos(a),.026,.026,.026).rotation.y=a}}
 else if(kind==='red'){rod(g,dark,V(x,h-.02,z),V(x+in_*1.4,h+.10,z),.014,.012,5);const X=in_*1.4,o=ball(.17,0xc8301f,h-.13,X);o.scale.set(1,.82,1);for(const y of [-.275,.015])rod(g,0xc79a4a,V(x+X,h-.13+y+.13-.012,z),V(x+X,h-.13+y+.13+.012,z),.062,.062,8);rod(g,0xc79a4a,V(x+X,h-.29,z),V(x+X,h-.46,z),.016,.024,6)}
 else if(kind==='paper'){// Paper in a frame of cedar, a small roof over it.
  box(g,0xfff0cc,x,h+.24,z,.20,.34,.20);for(const a of [-1,1])for(const b of [-1,1])box(g,dark,x+a*.105,h+.24,z+b*.105,.022,.40,.022);for(const y of [.10,.24,.38])for(const e of [-1,1]){box(g,dark,x,h+y,z+e*.104,.21,.012,.010);box(g,dark,x+e*.104,h+y,z,.010,.012,.21)}box(g,0x4a3a2e,x,h+.455,z,.34,.030,.34);box(g,0x4a3a2e,x,h+.485,z,.22,.030,.22)}
 else if(kind==='farol'){// Of Andalusia: wide above, narrow below, on a scroll from the wall.
  const X=x+in_*1.2;rod(g,dark,V(x,h-.02,z),V(X,h+.10,z),.013,.013,5);rod(g,dark,V(x,h-.22,z),V(X*.4+x*.6,h+.02,z),.010,.010,5);rod(g,dark,V(X,h+.10,z),V(X,h+.04,z),.008,.008,4);rod(g,dark,V(X,h-.04,z),V(X,h+.05,z),.15,.04,6);rod(g,glow,V(X,h-.34,z),V(X,h-.05,z),.060,.125,6);for(let i=0;i<6;i++){const a=(i+.5)*PI/3;rod(g,dark,V(X+.063*Math.sin(a),h-.35,z+.063*Math.cos(a)),V(X+.132*Math.sin(a),h-.04,z+.132*Math.cos(a)),.007,.007,4)}rod(g,dark,V(X,h-.42,z),V(X,h-.34,z),.015,.07,6)}
}
export const laneOf=(site:number)=>lanes[site]??lanes[1]
export function wayIn(south:T.Group,entry:number,site:number){
 const [edge,paint,cap,light,post]=laneOf(site),g=group(south,-entry,0,0),x=3.28,z0=-4.4,z1=-24.6,step=2.02;g.name='South approach'
 const wall=edge==='wall'||edge==='boards',tone=(k:number)=>new T.Color(paint).multiplyScalar(k).getHex()
 for(const s of [-1,1]){
  if(edge==='wall'){box(g,paint,s*x,.46,(z0+z1)/2,.36,.92,z0-z1);box(g,tone(.86),s*x,.09,(z0+z1)/2,.44,.18,z0-z1);box(g,cap,s*x,.965,(z0+z1)/2,.50,.09,z0-z1)}
  for(let i=0;i<=10;i++){const z=z0-i*step,tall=light!=='none'&&(i%10===0||i===5&&site%2===1)
   // A taller post carries the light.
   if(!wall||tall){const h=tall?1.62:edge==='rope'?1.02:1.24,w=tall?.30:edge==='rope'?.10:.13;box(g,tall?post:edge==='cane'||edge==='rope'?cap:paint,s*x,h/2,z,w,h,w);if(tall){box(g,cap,s*x,h+.03,z,w+.14,.07,w+.14);box(g,post,s*x,.12,z,w+.12,.24,w+.12)
     lamp(g,light,cap,s*x,h,z,s,i*3+(s>0?1:0)+site)}}
   if(i===10)break
   const m=z-step/2
   if(edge==='rails')for(const [y,k] of [[.40,.94],[.78,1],[1.14,1.04]])box(g,tone(k),s*x,y,m,.06,.14,step)
   else if(edge==='boards'){for(let j=0;j<4;j++)box(g,j===3?cap:tone([.93,1,.97][j]),s*x,.17+j*.27,m,.07,.25,step-.02);box(g,cap,s*x,1.16,m,.16,.05,step)}
   else if(edge==='pales'){for(const y of [.28,.96])box(g,paint,s*x,y,m,.05,.08,step);for(let j=0;j<11;j++){const q=z-(j+.5)*step/11;box(g,j%2?paint:tone(1.06),s*(x+.035),.62,q,.025,1.1,.07);if(paint<0x800000)box(g,cap,s*(x+.035),1.21,q,.04,.07,.04)}}
   else if(edge==='rope')for(const y of [.55,.92]){let last=V(s*x,y,z);for(let k=1;k<=5;k++){const t=k/5,p=V(s*x,y-.52*t*(1-t),z-t*step);rod(g,paint,last,p,.022,.022,5);last=p}}
   else if(edge==='cane'){for(let j=0;j<18;j++)box(g,tone(.86+.05*((j*7)%5)),s*x,.60+.03*((j*3)%2),z-(j+.5)*step/18,.05,1.14,step/18-.012);for(const y of [.25,.95])box(g,cap,s*(x-.045),y,m,.04,.07,step)}
  }
  // The field gate at the end, turned back out of the way.
  const p=group(g,s*3.55,0,z1-.5);box(p,post,0,1.0,0,.42,2.0,.42);box(p,cap,0,2.05,0,.60,.10,.60);mesh(p,new T.SphereGeometry(.19,12,8),cap,0,2.28,0)
  const l=group(p,s*.1,0,-.3);l.rotation.y=s*.5;for(const y of [.30,.56,.86,1.22])box(l,edge==='wall'?cap:paint,0,y,-1.7,.05,.10,3.3);for(const z of [-.08,-3.32])box(l,edge==='wall'?cap:paint,0,.75,z,.09,1.24,.10);const d=box(l,edge==='wall'?cap:paint,.04,.76,-1.7,.03,.08,3.36);d.rotation.x=.27
 }
}

// The apron extends outside the travelling shadow map. Integrate the
// lintel, roof, sidewalls and doors along the venue's key direction.
// Positive Z now runs from the ring into the passage.
// With `open` there is no roof over the lane and no shade but that of its edges.
export function approachSoil(sun:T.Vector3,night:boolean,soft:boolean,low:boolean,open=false){
 const bounds=(open?[]:[
  [0,5.241,17.865,7.752,.541,7.936],[0,5.596,14.02,8.53,1.53,1.966],
  [-3.529,2.52,17.536,.829,5.04,7.85],[3.529,2.52,17.536,.829,5.04,7.85],
  [0,2.5,21.31,6.89,5,.415]
 ]).map(([x,y,z,w,h,d])=>new T.Box3().setFromCenterAndSize(V(x,y,z),V(w,h,d)))
 const g=new T.PlaneGeometry(6,26,low?16:32,low?78:156)
 const p=g.attributes.position,color=new Float32Array(3*p.count)
 const axis=sun.clone().normalize(),cone=soft||night?.104:.023
 const ray=new T.Ray(),tmp=V()
 const samples=[axis]
 for(let i=0;i<8;i++){
  const a=i*Math.PI*.25
  samples.push(axis.clone().add(V(cone*Math.cos(a),0,cone*Math.sin(a))).normalize())
 }
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),d=13-p.getY(i)
  ray.origin.set(x,.006,d)
  let shade=0
  for(const direction of samples){
   ray.direction.copy(direction)
   if(bounds.some(box=>ray.intersectBox(box,tmp)))shade++
  }
  const wall=Math.exp(-((3-Math.abs(x))**2)*7)
  const recess=open?0:1/(1+Math.exp(1.33*(14.385-d)))
  const contact=wall*(.097+.287*Math.exp(-((d-3*Math.round(d/3))**2)*6))
  const occlusion=1-contact-.44*recess-.175*wall*recess
  const roof=shade/samples.length*(night?.32:soft?.45:.66)
  const v=Math.max(.062,occlusion*(1-roof))
  color.set([v*(1-.139*roof),v,v*(1+.23*roof)],3*i)
 }
 g.setAttribute('color',new T.BufferAttribute(color,3))
 return g
}
