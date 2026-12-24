import * as T from 'three'
import {box,mesh} from './mesh'

// The slats and ties share a planed section. Use separate normals for
// the narrow bevels so they catch the actual sun or the floodlights.
export const tieHeights=[.29,.92] as const
export function wingBoard(p:T.Group,part:'picket'|'tie'|'post'|'shoe',paint:number,
 x:number,y:number,z:number,w:number,h:number,d:number,angle=0){
 const tie=part==='tie',shoe=part==='shoe'
 // Work along the grain, then turn the section for ties and feet.
 const half=(tie?w:shoe?d:h)/2,a=(tie?h:w)/2,b=(shoe?h:d)/2
 const e=Math.min(.012,.21*a,.18*b)
 const profile=[[-a+e,-b],[a-e,-b],[a,-b+e],[a,b-e],[a-e,b],[-a+e,b],[-a,b-e],[-a,-b+e]]
 const pos:number[]=[],rgb:number[]=[],indices:number[]=[]
 const enamel=new T.Color(paint),edge=enamel.clone(),grain=new T.Color(0xd3ae7e)
 const batch=Math.sin(11.3*x+4.7*y+8.1*z)
 // A little of the warmer undercoat shows through on rubbed edges.
 edge.lerp(grain,.022+.012*batch)
 function vertex(u:number,t:number,v:number,colour:T.Color,gain:number){
  if(tie)pos.push(t,-u,v)
  else if(shoe)pos.push(u,-v,t)
  else pos.push(u,t,v)
  const value=gain*(.988+.037*batch+.032*Math.sin(63*u+37*v+3*x))
  rgb.push(colour.r*value,colour.g*value,colour.b*value)
  return pos.length/3-1
 }
 const base=part==='picket'||part==='post'?.79:1
 for(let i=0;i<8;i++){
  const left=profile[i],right=profile[(i+1)%8],bevel=i%2
  const tint=bevel?edge:enamel
  let previous=-1
  function row(t:number,gain:number,joint=false){
   const start=pos.length/3
   for(const [u,v] of [left,right]){
    // A sloping slat meets both edges of a level tie at different
    // distances along its length. Keep the contact shadow horizontal.
    const along=joint?(t-y-u*Math.sin(angle))/Math.cos(angle):t
    const heel=shoe&&v>0?.65:1
    vertex(u,along,v,tint,gain*heel*(bevel?1.13:1))
   }
   if(previous>=0)indices.push(previous,start,previous+1,previous+1,start,start+1)
   previous=start
  }
  row(-half,base)
  if(part==='picket'&&i===4)for(const height of tieHeights){
   row(height-.093,1,true);row(height-.044,.68,true)
   row(height+.044,.81,true);row(height+.082,1,true)
  }
  row(half,tie||shoe?1:1.045)
 }
 for(const side of [-1,1]){
  const ids=profile.map(([u,v])=>vertex(u,half*side,v,edge,side<0?base*.88:1.035))
  if(side>0)ids.reverse()
  for(let i=1;i<7;i++)indices.push(ids[0],ids[i],ids[i+1])
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(indices);g.computeVertexNormals()
 g.userData.preserveTint=true
 const board=mesh(p,g,0xffffff,x,y,z)
 board.rotation.z=angle
 return board
}

// Clear the full end of the loose pole, including its radius at tilt.
// Distances are measured outwards from the end of the scored opening.
export function standard(p:T.Group,side:number,w:number,z:number,top:number,level:number,paint:number,trim:number,cap:boolean,track:boolean,low:boolean,bare=false){
 const pos:number[]=[],tint:number[]=[],index:number[]=[]
 const vertex=(x:number,y:number,d:number,c:T.Color,gain=1)=>{
  tint.push(c.r*gain,c.g*gain,c.b*gain)
  return pos.push(side*(w+x),y,z+d)/3-1
 }
 function face(a:number,b:number,c:number){
  if(side>0)index.push(a,b,c)
  else index.push(a,c,b)
 }
 function timber(x:number,rx:number,rz:number,cut:number,rings:number[],color:number){
  const c=new T.Color(color)
  const points=[[-rx+cut,-rz],[rx-cut,-rz],[rx,-rz+cut],[rx,rz-cut],[rx-cut,rz],[-rx+cut,rz],[-rx,rz-cut],[-rx,-rz+cut]]
  for(let i=0;i<8;i++){
   const a=points[i],b=points[(i+1)%8]
   for(let j=0;j<rings.length;j++){
    const n=vertex(x+a[0],rings[j],a[1],c)
    vertex(x+b[0],rings[j],b[1],c)
    if(j){face(n-2,n,n-1);face(n-1,n,n+1)}
   }
  }
  for(const y of [rings[0],rings[rings.length-1]]){
   const ids=points.map(([u,v])=>vertex(x+u,y,v,c))
   if(y>rings[0])ids.reverse()
   for(let i=1;i<7;i++)face(ids[0],ids[i],ids[i+1])
  }
 }
 const front=z===0
 // Other uprights are built in arena/fence-posts.ts. The strip with its holes is the same.
 if(!bare){
 timber(.153,.058,.08,.008,[0,.164,.255,top-.145,top],paint)
 // The bearer across: sawn off at a slant at both ends, a rubber sole under each, two
 // struts that hold the upright and the bolts that hold the struts.
 const dark=new T.Color(0x1d1f20),bright=new T.Color(0xaeb8bd)
 function slab(outline:number[][],x0:number,x1:number,c:T.Color,cut=.008){
  // Drawn in depth and height, anticlockwise from outside, with its long edges eased.
  const n=outline.length,mid=outline.reduce((a,[d,h])=>[a[0]+d/n,a[1]+h/n],[0,0]),shrink=outline.map(([d,h])=>[d-Math.sign(d-mid[0])*Math.min(cut,Math.abs(d-mid[0])*.4),h-Math.sign(h-mid[1])*Math.min(cut,Math.abs(h-mid[1])*.4)])
  const loops=[[x0,shrink],[x0+cut,outline],[x1-cut,outline],[x1,shrink]] as [number,number[][]][]
  for(let k=0;k<3;k++)for(let i=0;i<n;i++){
   const j=(i+1)%n,[xa,A]=loops[k],[xb,B]=loops[k+1],g=k===1?1:1.05,a=vertex(xa,A[i][1],A[i][0],c,g),b=vertex(xa,A[j][1],A[j][0],c,g),e=vertex(xb,B[j][1],B[j][0],c,g),f=vertex(xb,B[i][1],B[i][0],c,g)
   face(a,b,e);face(a,e,f)
  }
  for(const [k,flip] of [[0,true],[3,false]] as const){const [xx,A]=loops[k],ids=A.map(([d,h])=>vertex(xx,h,d,c,.96));if(flip)ids.reverse();for(let i=1;i<n-1;i++)face(ids[0],ids[i],ids[i+1])}
 }
 const r=front?.55:.40,board=new T.Color(trim),paint_=new T.Color(paint)
 slab([[r,.020],[r,.062],[r-.13,.128],[.13-r,.128],[-r,.062],[-r,.020]],.112,.256,board)
 for(const e of [-1,1]){
  const at=e*(r-.075);slab([[at+.06,0],[at+.06,.024],[at-.06,.024],[at-.06,0]],.118,.250,dark,.002)
  if(!low){
   const foot=r-.20,top_=.47,q=[[foot+.045,.126],[.074,top_],[.074,top_-.075],[foot-.045,.126]],strut=e>0?q:q.map(([d,h])=>[-d,h]).reverse()
   slab(strut,.128,.178,paint_,.005)
   for(const [d,h] of [[foot*.94*e,.170],[.092*e,top_-.055]])slab([[d+.012,h-.012],[d+.012,h+.012],[d-.012,h+.012],[d-.012,h-.012]],.178,.186,bright,.002)
  }
 }
 if(cap)timber(.153,.064,.101,.011,front?[top-.08,top-.004]:[top-.027,top+.027],trim)
 }
 function emit(slots:boolean){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(tint,3))
  geo.setIndex(index);geo.computeVertexNormals()
  geo.userData.preserveTint=true
  const piece=mesh(p,geo,0xffffff)
  if(slots)piece.userData.sockets=true
  pos.length=tint.length=index.length=0
 }
 if(index.length)emit(false)
 if(track){
  // The three rails sit five pitches apart. Hide the stamped channel
  // below the bottom socket and terminate just under the cap.
  const end=top-(cap?.102:.024),base=.206
  box(p,0x9daab2,side*(w+.092),(end+base)/2,z+.03,.008,end-base,.061)
  const dark=new T.Color(0x263544),rim=new T.Color(0xb7c4cc)
  // Recessed sockets. Winding on the inner face points towards the jump.
  const shape=low?[[-8,-17],[8,-17],[8,15],[-8,15]]:
   [[-6,-17],[6,-17],[6,-3],[11,3],[11,10],[6,16],[-6,16],[-11,10],[-11,3],[-6,-3]]
  const pitch=.305/5
  for(let y=level-.081+Math.floor((end-.02-level+.081)/pitch)*pitch;y>base+.02;y-=pitch){
   const ids=shape.map(([d,h])=>vertex(.087,y+h*.001,.03+d*.001,dark))
   // Split around the neck so the non-convex keyhole stays filled.
   if(low){face(ids[0],ids[1],ids[2]);face(ids[2],ids[3],ids[0]);continue}
   const hub=vertex(.087,y-.002,.03,dark)
   for(let i=0;i<ids.length;i++){
    const j=(i+1)%ids.length
    face(hub,ids[i],ids[j])
    const [d,h]=shape[i]
    vertex(.086,y+h*.00119,.03+d*.00128,rim,h>0?.34:1)
   }
   for(let i=0;i<ids.length;i++){
    const j=(i+1)%ids.length
    face(ids[i],hub+1+i,hub+1+j);face(ids[i],hub+1+j,ids[j])
   }
  }
  if(index.length)emit(true)
 }
}

// Move only the stamped faces to the tail of the single indexed batch.
// They still participate in the contact bake, even when out of view.
export function sortSockets(p:T.Group){
 let count=0
 for(const part of p.children.slice()){
  if(!(part instanceof T.Mesh)||!part.userData.sockets)continue
  count+=part.geometry.index.count
  p.add(part)
 }
 return count
}

export function socketRange(geometry:T.BufferGeometry,count:number){
 const total=geometry.index!.count
 geometry.computeBoundingSphere()
 const radius=geometry.boundingSphere!.radius+geometry.boundingSphere!.center.length()
 // Keep the relief until the 22 mm opening subtends about one pixel.
 // The conservative sphere includes the far post of a spread.
 return (distance:number,focal:number)=>{
  const near=distance-radius<=Math.max(9,.023*focal)
  geometry.setDrawRange(0,near?total:total-count)
 }
}
