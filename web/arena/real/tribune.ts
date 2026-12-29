// Rows of tip-up seats on a raked deck, for halls, stadium stands and hired steel stands alike.
//
// A block is given by two lines on the ground: the edge of its first step and the edge of its last. So a
// straight side, the wedge in a corner and the end behind the goal are the same thing. What one sees is
// built and nothing else: the steps, the stairs between the blocks, the ways out as holes in the rows, a wall
// or a drape in front with its railing, and the seats: tipped up where nobody sits, the pan down under whoever does.
//
//   const b=new Body()
//   tribune(s,b,[{front:[[21,-32],[21,32]],back:[[36,-35],[36,35]],y:1.9,rows:19,rise:.42,stairs:[.2,.4,.6,.8],full:.95}],{seat:0x2b2d31})
//   b.into(group(s.root));settle(...)
import * as T from 'three'
import {rand} from '../../mesh'
import type {Body,P3} from '../body'
import {paint} from '../surfaces'
import type {Stage} from './stage'

const {hypot,atan2,sin,round,max,min}=Math
export type P2=readonly [number,number]
export type Block={
 // The edge of the first step and of the last one, as [x, z]. The left end comes first, seen from the ring.
 front:readonly [P2,P2],back:readonly [P2,P2]
 // Height of the first step above the ground, how many rows there are and how far each one rises.
 y:number,rows:number,rise:number|((row:number)=>number)
 // Stairs, as a share of the width from the left. Their own width is 1.2 m.
 stairs?:readonly number[],wide?:number
 // Ways out: from and to as a share of the width, first and last row that is missing.
 holes?:readonly {from:number,to:number,row:number,last:number}[]
 // How many of the seats are taken, 0 to 1, or a number for each place. `rows` that nobody may sit in stay empty.
 full?:number|((at:number,row:number)=>number)
 // How dark it is for the public here, 1 in the light of the ring.
 shade?:number|((at:number,row:number)=>number)
 // Metres from seat to seat. .5
 pitch?:number
 // What stands before the first row: a wall down to the ground, and a railing on it. Without `wall` nothing.
 wall?:number,rail?:false|'bars'|'glass'
 // Where the horses go through under that wall: from and to along x in metres of the world, and how high.
 door?:readonly [number,number,number]
 // Rows that are a bare step: for a camera, for wheelchairs.
 bare?:(at:number,row:number)=>boolean
 // Nobody can tell seats from the ring in the dark up there.
 plain?:boolean
 // The end of the block is seen, on the left, on the right: it is closed down to the ground.
 cheeks?:readonly [boolean,boolean]
}
export type Look={cheek?:number,seat?:number,step?:number,riser?:number,stair?:number,rail?:number,nose?:number
 // Rows with whole seats. Further up a seat is its back and nothing else.
 whole?:number}
const mix=(a:P2,b:P2,t:number):P2=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
// A step looks up and its front looks at the ring, whichever way round the block was given.
function face(b:Body,m:T.Material,p:P3,q:P3,r:P3,s:P3,to:P3){
 const u=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],v=[s[0]-p[0],s[1]-p[1],s[2]-p[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
 n[0]*to[0]+n[1]*to[1]+n[2]*to[2]>=0?b.quad(m,p,q,r,s):b.quad(m,s,r,q,p)
}
export function tribune(s:Stage,b:Body,blocks:readonly Block[],look:Look={}){
 const low=s.low,step=paint('concrete',look.step??0x3a3a3c),riser=paint('concrete',look.riser??0x2c2c2f),stair=paint('concrete',look.stair??0x55524f),steel=paint('steel',look.rail??0x0d0e10),nose=paint('steel',look.nose??0x8f8f88),pane=paint('glass',0x141719)
 let people=0,seats=0;const whole=look.whole??8
 type Place=[number,number,number,number]
 const up:Place[]=[],down:Place[]=[],backs:Place[][]=[]
 for(const [k,block] of blocks.entries()){
  const {front,back,rows,holes=[],stairs=[]}=block,wide=block.wide??1.2,r=rand(4099+977*k),mid=(l:readonly [P2,P2])=>mix(l[0],l[1],.5),f=mid(front),e=mid(back)
  const far:Place[]=[];backs.push(far)
  // Everybody looks at right angles to the first step.
  const w=hypot(front[1][0]-front[0][0],front[1][1]-front[0][1]),along:P2=[(front[1][0]-front[0][0])/w,(front[1][1]-front[0][1])/w],n:P2=(f[0]-e[0])*along[1]-(f[1]-e[1])*along[0]>0?[along[1],-along[0]]:[-along[1],along[0]],yaw=atan2(n[0],n[1])
  const line=(row:number)=>[mix(front[0],back[0],row/rows),mix(front[1],back[1],row/rows)] as const,rise=(row:number)=>typeof block.rise==='number'?block.rise:block.rise(row)
  const level=[block.y];for(let i=1;i<=rows;i++)level.push(level[i-1]+rise(i))
  const of=<T extends number>(v:T|((at:number,row:number)=>number)|undefined,at:number,row:number,plain:number)=>typeof v==='function'?v(at,row):v??plain
  const at=(row:number,t:number,y:number):P3=>{const [a,z]=line(row),p=mix(a,z,t);return [p[0],y,p[1]]}
  for(let i=0;i<rows;i++){
   const gone=holes.filter(h=>i>=h.row&&i<=h.last).sort((a,z)=>a.from-z.from),parts:[number,number][]=[];let from=0
   for(const h of gone){if(h.from>from)parts.push([from,h.from]);from=h.to}
   if(from<1)parts.push([from,1])
   const y=level[i],[A,B]=line(i),long=hypot(B[0]-A[0],B[1]-A[1])
   for(const [t0,t1] of parts){
    face(b,step,at(i,t0,y),at(i,t1,y),at(i+1,t1,y),at(i+1,t0,y),[0,1,0])
    if(i)face(b,riser,at(i,t0,level[i-1]),at(i,t1,level[i-1]),at(i,t1,y),at(i,t0,y),[n[0],0,n[1]])
   }
   // The stairs: a block of half the height on every step, with a worn light edge.
   for(const q of stairs){
    if(gone.some(h=>q>h.from&&q<h.to))continue
    const a=q-wide/2/long,z=q+wide/2/long,h=level[i+1]-y,m=y+h/2;if(i===rows-1)continue
    face(b,stair,at(i,a,y+.006),at(i,z,y+.006),at(i+.5,z,y+.006),at(i+.5,a,y+.006),[0,1,0])
    face(b,stair,at(i+.5,a,y),at(i+.5,z,y),at(i+.5,z,m),at(i+.5,a,m),[n[0],0,n[1]])
    face(b,stair,at(i+.5,a,m),at(i+.5,z,m),at(i+1,z,m),at(i+1,a,m),[0,1,0])
    if(!low){const edge=(row:number,Y:number)=>{const o=.012;face(b,nose,[at(row,a,Y)[0]+n[0]*o,Y-.05,at(row,a,Y)[2]+n[1]*o],[at(row,z,Y)[0]+n[0]*o,Y-.05,at(row,z,Y)[2]+n[1]*o],[at(row,z,Y)[0]+n[0]*o,Y+.004,at(row,z,Y)[2]+n[1]*o],[at(row,a,Y)[0]+n[0]*o,Y+.004,at(row,a,Y)[2]+n[1]*o],[n[0],0,n[1]])};edge(i+.5,m);if(i)edge(i,y)}
   }
   if(block.plain)continue
   // Seats stand on the half of the step that lies further back. People come in twos and fours, so gaps
   // lie together as well.
   const pitch=block.pitch??.5,count=Math.floor((long-.3)/pitch),off=(long-count*pitch)/2;let group=0,here=false
   for(let j=0;j<count;j++){
    const d=off+(j+.5)*pitch,t=d/long
    if(stairs.some(q=>Math.abs(q*long-d)<wide/2+pitch*.42)||gone.some(h=>t>h.from-.3/long&&t<h.to+.3/long)||block.bare?.(t,i)){group=0;continue}
    if(group--<=0){here=r()<of(block.full,t,i,.9);group=r()<.18?0:round(r()*3.4)}
    const [x,,z]=at(i+.62,t,y)
    seats++
    if(!here){(i<whole&&!low?up:far).push([x,y,z,yaw]);continue}
    people++
    s.guests.push({x:x+n[0]*.05+.05*(r()-.5),y,z:z+n[1]*.05+.05*(r()-.5),yaw:yaw+.22*(r()-.5),size:1,width:1,kind:0,shirt:0,phase:r()*6.283,lean:0,shade:of(block.shade,t,i,1),row:i,seated:true} as Stage['guests'][number])
    // Between the people one sees the seats they sit on, and from the rows behind them nothing but backs.
    if(!low)(i<whole?down:far).push([x,y,z,yaw])
   }
  }
  // The walls of a way out, and the dark behind it.
  const dark=paint('render',0x050506)
  for(const h of holes){
   const y0=level[h.row],y1=level[min(rows,h.last+1)],top=h.last+1
   for(const t of [h.from,h.to]){const q=t===h.from?1:-1;for(let i=h.row;i<=h.last;i++)face(b,riser,at(i,t,y0),at(i+1,t,y0),at(i+1,t,level[i]),at(i,t,level[i]),[along[0]*q,0,along[1]*q])}
   face(b,step,at(h.row,h.from,y0),at(h.row,h.to,y0),at(top,h.to,y0),at(top,h.from,y0),[0,1,0]);face(b,dark,at(top,h.from,y0),at(top,h.to,y0),at(top,h.to,y1),at(top,h.from,y1),[n[0],0,n[1]])
   for(const t of [h.from,h.to])for(let i=h.row;i<h.last;i+=low?3:1)b.bar(steel,at(i,t,level[i]+.95),at(min(h.last,i+(low?3:1)),t,level[min(h.last,i+(low?3:1))]+.95),.04,.04,false)
   b.bar(steel,at(top,h.from,y1+.95),at(top,h.to,y1+.95),.04,.04,false);b.bar(steel,at(top,h.from,y1+.5),at(top,h.to,y1+.5),.03,.03,false)
  }
  if(block.wall!==undefined){
   const m=paint('canvas',block.wall),y=block.y,o=.02,p=(t:number,v:number,d=0):P3=>{const q=at(0,t,v);return [q[0]+n[0]*(o+d),v,q[2]+n[1]*(o+d)]}
   // A drape has folds. Two metres of it are never one plane.
   const c=low&&!block.door?max(1,round(w/8)):max(2,round(w/.55)),foot=(i:number)=>{const d=block.door,a=p(i/c,0)[0],e=p((i+1)/c,0)[0];return d&&Math.max(a,e)>d[0]&&Math.min(a,e)<d[1]?d[2]:-.02},fold=(i:number)=>low?0:.035*sin(i*2.4+k)+.03*sin(i*.7)
   for(let i=0;i<c;i++)face(b,m,p(i/c,foot(i),fold(i)),p((i+1)/c,foot(i),fold(i+1)),p((i+1)/c,y,fold(i+1)*.4),p(i/c,y,fold(i)*.4),[n[0],0,n[1]])
   if(block.rail){
    const bars=low?[1.08]:block.rail==='glass'?[1.08,.12]:[1.08,.74,.42,.12],posts=round(w/(low?4:2))
    for(const v of bars)b.bar(steel,p(0,y+v),p(1,y+v),v>1?.055:.03,v>1?.045:.03,false)
    for(let i=0;i<=posts;i++)b.bar(steel,p(i/posts,y-.12),p(i/posts,y+1.08),.045,.045,false)
    if(block.rail==='glass')for(let i=0;i<posts;i++)if(!low||i%2)face(b,pane,p((i+.03)/posts,y+.14,-.01),p((i+.97)/posts,y+.14,-.01),p((i+.97)/posts,y+1,-.01),p((i+.03)/posts,y+1,-.01),[n[0],0,n[1]])
   }
  }
  // The open end of a block is hung with cloth as high as the hand rail on it, or one sees the steps from the side.
  for(const t of [0,1])if(block.cheeks?.[t]){
   const q=t?1:-1,m=look.cheek===undefined?riser:paint('canvas',look.cheek),up=1.02,A=at(0,t,level[0]+up),C=at(rows,t,level[rows-1]+up)
   for(const s of [1,-1])face(b,m,at(0,t,0),at(rows,t,0),C,A,[along[0]*q*s,0,along[1]*q*s])
   b.bar(steel,A,C,.05,.045,false)
  }
 }
 const own=look.seat??0x2b2d31
 for(const [list,g] of [[up,shell('up')],[down,shell('down')],...backs.map(l=>[l,shell('far')] as const)] as const){
  if(!list.length||low&&list.length>4000)continue
  const m=new T.InstancedMesh(g,new T.MeshLambertMaterial({vertexColors:true}),list.length),to=new T.Matrix4(),colour=new T.Color()
  // No two of them have been sat on for the same number of years, and none stands quite straight.
  list.forEach(([x,y,z,a],i)=>{const q=sin(i*12.9898)*43758.5453,v=q-Math.floor(q);m.setMatrixAt(i,to.makeRotationY(a+.05*(v-.5)).setPosition(x,y,z));m.setColorAt(i,colour.set(own).multiplyScalar(.84+.34*v))})
  m.name='Seats';m.computeBoundingSphere();m.castShadow=false;m.receiveShadow=false;s.sc.add(m)
 }
 return {people,seats}
}
// A tip-up seat of moulded plastic: a back that is hollow across, with cut corners and a thick edge, and the pan before
// it, up or down. Every face looks its own way, so the seat is there from the ring and from the row behind it.
const made=new Map<string,T.BufferGeometry>()
function shell(kind:'up'|'down'|'far'){
 const known=made.get(kind);if(known)return known
 const p:number[]=[],c:number[]=[],q=(v:readonly (readonly number[])[],k:number)=>{for(let i=2;i<v.length;i++)for(const e of [v[0],v[i-1],v[i]]){p.push(e[0],e[1],e[2]);c.push(k,k,k)}}
 // The back leans: how far back it is at a height.
 const lean=(y:number)=>-.13-.20*(y-.40)
 if(kind==='far'){
  const A=[-.215,.40,lean(.40)],B=[.215,.40,lean(.40)],C=[.22,.82,lean(.82)],D=[-.22,.82,lean(.82)],E=[.22,.81,lean(.82)-.04],F=[-.22,.81,lean(.82)-.04]
  q([A,B,C,D],.95);q([D,C,E,F],1.5);q([[.215,.38,lean(.4)-.035],[-.215,.38,lean(.4)-.035],F,E],.7)
 }else{
  const edge:[number,number][]=[[-.19,.40],[.19,.40],[.222,.55],[.222,.75],[.165,.835],[-.165,.835],[-.222,.75],[-.222,.55]],hollow=(x:number)=>-.035*(1-(x/.222)**2),t=.03
  const front=edge.map(([x,y])=>[x,y,lean(y)+.02]),rear=edge.map(([x,y])=>[x,y,lean(y)-t])
  // Two halves meet in the hollow in the middle.
  const top=[0,.835,lean(.835)+.02+hollow(0)],foot=[0,.40,lean(.40)+.02+hollow(0)]
  q([foot,front[1],front[2],front[3],front[4],top],1);q([foot,top,front[5],front[6],front[7],front[0]],.93)
  q([...rear].reverse(),.72)
  for(const i of [2,3,4,5,6])q([front[i],front[i],rear[i],rear[(i+1)%8],front[(i+1)%8]].slice(1),i===4?1.55:i===3||i===5?1.4:1.1)
  if(kind==='up'){
   const P=[[-.20,.36,-.04],[.20,.36,-.04],[.205,.69,-.09],[-.205,.69,-.09]],R=P.map(([x,y,z])=>[x,y,z-.035])
   q(P,.84);q([P[3],P[2],R[2],R[3]],1.4);q([P[1],R[1],R[2],P[2]],.9);q([R[0],P[0],P[3],R[3]],.9)
  }else{
   const P=[[-.205,.425,.27],[.205,.425,.27],[.20,.415,-.10],[-.20,.415,-.10]],R=P.map(([x,y,z])=>[x*.96,y-.045,z-.01])
   q(P,.9);q([R[0],R[1],P[1],P[0]],1.35);q([R[1],R[2],P[2],P[1]],1);q([R[3],R[0],P[0],P[3]],1);q([...R].reverse(),.5)
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();g.userData.kept=true
 made.set(kind,g);return g
}
