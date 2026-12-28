import {backlot} from './rig-canvas'
import {standard} from '../web/standard'
import {fenceDepth} from '../web/fence-depth'
import {railFinish} from '../web/rail-finish'
import {cup,pole} from "../web/poles"
import assert from 'node:assert/strict'
import * as T from 'three'
import {coursesAt,stops,tracks,visit} from '../content/circuit'
import {intro,gate} from '../content/courses'
import {bake,group,withDetail} from '../web/mesh'
import {design,placeFiller,placeWing} from '../web/arena/fences'
import {designOf,wingStyle} from '../web/arena/fence-style'
import {lorries as pieces} from '../web/arena/real/lorries'
import {identities,identity} from '../web/arena/identity'
import {borders} from '../web/borders'
import {gears} from '../web/arena/real/gears'
import {flagUp,shows} from '../web/arena/real/jumps'
import {lorries as lots} from '../web/arena/real/lots'
import {marker} from '../web/wings'
import {fall,polePose} from '../web/impacts'
await backlot()
// The fences of the real shows, from both files that hold them.
const lorries:Record<number,unknown>={...pieces,...lots}

const seen=new Set<string>(),kinds=new Set<string>()
let wings=0,panels=0
const point=new T.Vector3()
const check=(root:T.Group,fn:(x:number,y:number,z:number)=>void)=>{
 root.updateMatrixWorld(true)
 let count=0
 root.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  const {position,normal}=o.geometry.attributes
  assert.equal(position.count,normal.count)
  assert.ok(normal.array.every(Number.isFinite))
  for(let i=0;i<position.count;i++){
   point.fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld)
   assert.ok(Number.isFinite(point.x+point.y+point.z))
   fn(point.x,point.y,point.z)
   count++
  }
 })
 return count
}
assert.equal(wingStyle(intro,gate([0,0],[0,1])),'')
assert.equal(wingStyle({...intro,mode:2},intro.g[1]),'')
// The wings of the real shows are pictures, some of them a metre and a half wide, and so are those built after photographs of one show.
for(const [site,stop] of stops.entries())for(const track of coursesAt(site))for(const sand of [false,true]){
 const c=visit(track,site,0,sand),source=JSON.stringify(c),set=lorries[site]
 const first=c.g.find(g=>g.k===1)!
 if(gears[site])assert.match(wingStyle(c,first),new RegExp(`^gear-${site}-`));else if(!set)assert.equal(wingStyle(c,first),identity(site).fence,stop.city)
 for(const g of c.g){
  const style=wingStyle(c,g),own=design(c,g)!
  if(g.k!==1){assert.equal(style,'');continue}
  kinds.add(style)
  // The designs of a place change with their height alone. They may rise
  // behind the flag, never in front of it. The wings of a real show stand as
  // high as in its photographs, and their flags are on sticks in front of them.
  const key=[site,set?'piece-'+own.own:style,Math.round(g.h*8)/8].join('/')
  if(seen.has(key))continue
  seen.add(key)
  for(const low of [true,false])withDetail(low,()=>{
   const h=Math.max(1.55,g.h+.44)
   for(const side of [-1,1]){
    const local=new T.Group()
    placeWing(local,own,side,g.w/2,h,low)
    const n=check(local,(x,y)=>{
     const outside=x*side-g.w/2
     assert.ok(outside>.022&&outside<(shows[site]?1.6:lorries[site]?1.52:1.265),key+' wing horizontal '+outside)
     assert.ok(y>=-.001&&y<h+(outside>.57?.75:set?.36:.045+flagUp(own)),key+' wing vertical '+y+' at '+outside)
    })
    assert.ok(n>50,key+' missing wing')
    wings++
   }
   const bar=new T.Group(),lies=set||own.gear?own:designOf(style,g)!
   placeFiller(bar,lies,g.w,low)
   const top=g.h-(g.l?.11:0)
   const n=check(bar,(x,y)=>{
    assert.ok(Math.abs(x)<g.w/2+.066&&y>0&&y<(own.gear?own.room+.012:top-.4),key+' rail clearance '+[x-g.w/2,y,top])
   })
   assert.equal(n>0,lies.room>0,key+' filler')
   if(n)panels++
  })
 }
 assert.equal(JSON.stringify(c),source)
}
// Three designs in each ring that has no real set yet, all of them its own. Where a real show is, its own fences stand (arena/real/gears.ts, lots.ts).
for(const [i,{fence}] of identities.entries())if(i&&!gears[i]&&!lorries[i])for(const v of ['','-1','-2'])assert.ok(kinds.has(fence+v),fence+v)
assert.ok(![...kinds].some(k=>stops.some((s,i)=>i&&s.scene===k)))
console.log(kinds.size,'designs,',wings,'wing meshes and',panels,'lower panels checked on both detail settings')

for(const low of [true,false])withDetail(low,()=>{
 for(const side of [-1,1]){
  const p=new T.Group()
  marker(p,0,0,side)
  bake(p,true)
  assert.equal(p.children.length,1)
  const flag=p.children[0] as T.Mesh
  const g=flag.geometry,{position,normal,color}=g.attributes
  assert(g.index!.count/3<=(side>0?114:116)&&position.count<=174)
  fenceDepth(g)
  for(const z of [-1,1]){
   const eye=new T.Vector3(side*.1,.17,z)
   assert.ok(new T.Raycaster(eye,new T.Vector3(0,0,-z)).intersectObject(flag).length>0,'Invisible flag')
   // Exclude the pole and both clips. A fold and its change of tone
   // should survive the static merge and the contact bake on each face.
   const depth:number[]=[],tone:number[]=[]
   for(let i=0;i<position.count;i++){
    if(side*position.getX(i)<.045||normal.getZ(i)*z<=0)continue
    assert(position.getY(i)>.031&&position.getY(i)<.304)
    assert(side>0?color.getX(i)>8*color.getY(i):color.getY(i)>.94*color.getX(i))
    depth.push(position.getZ(i))
    tone.push(color.getX(i))
   }
   assert(Math.max(...depth)-Math.min(...depth)>.04)
   assert(Math.max(...tone)-Math.min(...tone)>.32)
  }
 }
})
// Every bed stands off the riding line and off its neighbours.
for(const c of tracks){
 const sc=new T.Scene();borders(sc,c)
 const beds=sc.children.filter(m=>m.name==='Flower border'&&m.userData.half)
 assert.ok(beds.length)
 for(const [i,bed] of beds.entries()){
  // The vessels stand in line with the poles. No corner comes near the line.
  const [a,b]=bed.userData.half
  bed.updateMatrixWorld(true)
  for(const s of [-1,1])for(const t of [-1,1]){const q=bed.localToWorld(new T.Vector3(s*a,0,t*b));assert.ok(c.route.every(([x,v])=>Math.hypot(x-q.x,v+q.z)>1.5))}
  assert.ok(c.route.every(([x,v])=>Math.hypot(x-bed.position.x,v+bed.position.z)>2.79))
  assert.ok(beds.slice(0,i).every(b=>b.position.distanceTo(bed.position)>2.4))
 }
}
console.log('Direction flags visible from both sides. Flower beds clear the riding line on all seven courses.')

// Check the paint fields and the whole cup surface as the end of the
// longest pole tilts away. The segment test is conservative at the cap.
for(const low of [true,false])withDetail(low,()=>{
 const finish=railFinish(low)
 const w=2.15,r=.051
 for(let style=-1;style<=6;style++){
  const p=new T.Group()
  pole(p,2*w+.162,0,0,style,low,i=>i%2?0xffffff:0x3388aa)
  bake(p,true)
  const g=(p.children[0] as T.Mesh).geometry
  assert.ok(g.index.count/3<=(low?330:650))
  const loose=new T.Group()
  pole(loose,2*w+.162,0,0,style,low,i=>i%2?0xffffff:0x3388aa,finish,.39)
  const shaft=loose.children[0] as T.Mesh
  assert.equal(shaft.material,finish)
  const painted=shaft.geometry,uv=painted.attributes.uv
  assert.equal(painted.index!.count,g.index.count)
  for(let j=0;j<g.index.count;j++){
   const before=g.index.getX(j),after=painted.index!.getX(j)
   for(const k of ['position','normal','color']){
    const A=g.attributes[k],B=painted.attributes[k]
    assert(A.getX(before)===B.getX(after)&&A.getY(before)===B.getY(after)&&A.getZ(before)===B.getZ(after))
   }
   assert(uv.getX(after)>=0&&uv.getX(after)<=1)
   if(painted.attributes.normal.getX(after)===0){
    const next=painted.index!.getX(j%3===2?j-2:j+1)
    assert(Math.abs(uv.getY(after)-uv.getY(next))<=(low?.101:.051))
   }
  }
  const {position:a,normal:n}=g.attributes
  const bounds=new T.Box3().setFromBufferAttribute(a)
  assert.ok(Math.abs(bounds.max.x-w-.081)<1e-6&&Math.abs(bounds.min.x+w+.081)<1e-6)
  for(let i=0;i<a.count;i++)assert.ok(Math.abs(Math.hypot(a.getY(i),a.getZ(i))-r)<1e-6)
  const v=new T.Vector3(),u=new T.Vector3(),l=new T.Vector3()
  for(let j=0;j<g.index.count;j+=3){
   const i=g.index.getX(j)
   v.fromBufferAttribute(a,i)
   u.fromBufferAttribute(a,g.index.getX(j+1)).sub(v)
   l.fromBufferAttribute(a,g.index.getX(j+2)).sub(v)
   assert.ok(u.cross(l).dot(v.fromBufferAttribute(n,i))>0)
  }
 }
 const p=new T.Group()
 for(const side of [-1,1])cup(p,side,w,0,0,low)
 bake(p,true)
 const g=(p.children[0] as T.Mesh).geometry
 const v=new T.Vector3(),nearest=new T.Vector3(),tri=new T.Triangle()
 let min=Infinity
 const f=fall({...gate([0,0],[0,1]),h:1.58},0)
 // Rotate each triangle about the rail centre into the pole's frame.
 // Distance to the infinite axis is distance to the YZ projection.
 for(let tick=0;tick<=48;tick++){
  const {y,slide,tilt}=polePose(f,tick/480)
  const a=Math.cos(tilt),b=Math.sin(tilt)
  for(let i=0;i<g.index.count;i+=3){
   let j=i
   for(const t of [tri.a,tri.b,tri.c]){
    t.fromBufferAttribute(g.attributes.position,g.index.getX(j++))
    t.set(0,(t.y+f.rest-y)*a-t.x*b,t.z+slide)
   }
   // The cup is outside the axis. The nearest point is on an edge,
   // including when the projected triangle degenerates into a line.
   for(const [from,to] of [[tri.a,tri.b],[tri.b,tri.c],[tri.c,tri.a]]){
    v.subVectors(to,from)
    const u=Math.max(0,Math.min(1,-v.dot(from)/(v.lengthSq()||1)))
    min=Math.min(min,nearest.copy(from).addScaledVector(v,u).length())
   }
  }
 }
 console.log(low?'Performance':'Full','minimum release clearance in mm',(min-r)*1000)
 assert.ok(min>r)
})

// Test both orientations after the static merge. The support, cap,
// shoe and height channel must all clear every tilted rail end.
for(const low of [true,false])withDetail(low,()=>{
 const w=2,corner=Math.hypot(w+.081,.051)
 for(const side of [-1,1])for(const z of [0,-1.1]){
  const p=new T.Group()
  standard(p,side,w,z,z?1.64:1.94,1.5,0xffeedd,0x295178,true,true,low)
  bake(p,true)
  assert.equal(p.children.length,1)
  check(p,x=>assert(x*side>corner+.003))
  const mesh=p.children[0] as T.Mesh
  const {index,attributes}=mesh.geometry
  const a=new T.Vector3(),b=a.clone(),c=a.clone()
  for(let i=0;i<index!.count;i+=3){
   const first=index!.getX(i)
   a.fromBufferAttribute(attributes.position,first)
   b.fromBufferAttribute(attributes.position,index!.getX(i+1)).sub(a)
   c.fromBufferAttribute(attributes.position,index!.getX(i+2)).sub(a)
   assert(b.cross(c).dot(a.fromBufferAttribute(attributes.normal,first))>0)
  }
  for(let j=0;j<3;j++){
   const y=1.5-.305*j-.081
   const ray=new T.Raycaster(new T.Vector3(w*side,y,z+.03),new T.Vector3(side,0,0))
   const hit=ray.intersectObject(p,true)[0]
   assert(hit&&Math.abs(hit.distance-.087)<1e-5)
   const piece=new T.Group()
   cup(piece,side,w,y+.081,z+.045*j,low,j)
   piece.updateMatrixWorld()
   const sockets=ray.intersectObject(piece,true)
   assert(sockets.some(h=>h.distance<hit.distance&&h.distance>.04))
   assert(new T.Box3().setFromObject(piece).intersectsBox(new T.Box3().setFromObject(mesh)))
  }
 }
})
