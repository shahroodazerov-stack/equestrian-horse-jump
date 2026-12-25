// The fences of the 32 places. A fence is a question for the rider: poles first,
// then flags, then what the place has to say. The wings keep outside the clear
// width, and whatever rises above the cups stands behind the flag, never in it.
import * as T from 'three'
import {stops} from '../../content/circuit'
import type {Course,Gate} from '../../content/courses'
import {bake,group,rod,V} from '../mesh'
import {cup,pole} from '../poles'
import {railFinish} from '../rail-finish'
import {standard} from '../standard'
import {fenceDepth} from '../fence-depth'
import {Craft,craftMaterial,loadCraft,painted,type P3} from './fences-craft'
import {wingsA} from './fences-a'
import {wingsB} from './fences-b'
import {wings as common} from './fence-wings'
import {seedOf} from './fence-floor'
import {ground,under,type Under} from './fence-kinds'
import {upright,type Tones} from './fence-posts'
import type {Span} from './fence-rock'
import {fills} from './fences-fill'
import type {Job} from './fences-parts'
import {byNumber} from './fences-paris'
import {plain,low as lowWall} from './fences-plain'
import {artwork,hasArt} from './fences-paint'
import {identity} from './identity'
import {numberMarker} from './numbers'
import {planter} from './planters'
import {Leaves,loadGreens} from './planters-leaves'
import {ringLot} from './planters-lot'

// Paint of the poles: middle and every second field, the fields between, the
// two ends. Fresh and clear, one of them always light.
const poles:number[][]=[
 [0xfbf8ee,0x0f6db8],[0xf8f4e4,0x16805a,0xecc53f],[0xf8efd9,0xb8231b],[0xf6f1e2,0x14804c,0xecb23a],[0xf8edd4,0xa23a34],[0xfcf8ee,0x2e8570],[0xfcf8f0,0xd6222f],[0xf5e4bb,0x96153f,0xd9a441],
 [0xfdfcf8,0xd81e27],[0xf6ecd4,0x1b3580,0xcc3c2c],[0xfbfaf2,0x1f5c96],[0xfaf1da,0x1f4fa6,0xe6b63e],[0xf6ead0,0x92264a],[0xfcf9f0,0x1670cc],[0xf9f1e0,0xb03425,0x2a7049],[0xf8cb36,0x1859b8],
 [0xf8f2e4,0xb62a22,0x4d8a3a],[0xfdfcf6,0x1a54bc,0xf58220],[0xfdfbf4,0xd42e26],[0xfbf8ee,0x168a5e,0xf0ab36],[0xfffcf4,0xee5470,0x1fb0a8],[0xf6f2e8,0x1f4680,0x934a34],[0xf8c534,0xe4521f,0x0a8f6a],[0xfdfbf4,0x14171a,0x17a05c],
 [0xf8cb5c,0xc81e24],[0xfaf4e6,0xd43f2b],[0xf6cd36,0x24485c,0xf6f1e2],[0xfcf0d2,0xa63a1c],[0xfdf9f0,0x1388c8,0xf58a34],[0xfdfbf4,0x1c57c2,0xeeba3a],[0xfdfaf2,0x2070cc,0xcc5028],[0xf9f1e0,0x1896b4,0xe6432a]
]
export const poleColour=(site:number,a:number)=>{const [m,b,e]=poles[site]??poles[0],d=Math.abs(a-4);return d%2?b:d>=4&&e!==undefined?e:m}
export {design,designOf,space,type Design} from './fence-style'
import {makeOf,shape,type Design,type Kind,type Wing} from './fence-style'
// What hangs on the lorry besides the paints of the place: every firm that pays for a fence
// brings its own. In the order of `stops`, always dark enough to stand beside white.
const guests:[number,number][]=[
 [0x9a3a2c,0xc98a2a],[0x7a1f2b,0x1f3f7a],[0x2b4c7e,0xc47f24],[0x7a2430,0x23395b],[0x2f5a46,0x8a5a2a],[0x6b1f1c,0x1f2f55],[0x1d3a6b,0xc4842a],[0x1f6a70,0x2a2f4f],
 [0x1d4f8c,0x2c6a4a],[0x5a1f2b,0x1f5a43],[0x7a2a26,0x2f6a3a],[0x7a2c3a,0x2f5a46],[0x24406b,0xb07f30],[0x1f6a5a,0xd0902a],[0x1f3f6b,0xb08234],[0x8c2a26,0x2f5f4a],
 [0x2a4a7a,0xc88e2a],[0x8c2a26,0x1f6a4a],[0x1f4f7a,0xcc952f],[0x1f4f8c,0xb83a34],[0x2a5fa8,0xe07a30],[0x1f5a43,0xb8922f],[0x8c1f5a,0x1f4f9a],[0x1f4fa0,0xd8a22f],
 [0x1f4a6a,0x2f6a4f],[0x24406b,0x2f5f3a],[0x8c3a26,0x2f6a5a],[0x24506a,0x7a2a26],[0xb8352c,0x2f6a4a],[0xb8402c,0x2f6a4a],[0x2f6a4a,0x1f3f6b],[0x5a2a6a,0x2a559c]
]
const luma=(c:number)=>((c>>16&255)*.3+(c>>8&255)*.59+(c&255)*.11)/255
// The colour of one fence and the one that goes with it. The show itself has the first of
// four, so that neighbours in the course never share one.
const hues=(d:Design)=>{const [m,b,e]=poles[d.site]??poles[0],all=[b,guests[d.site][0],e!==undefined&&luma(e)<.72?e:identity(d.site).paint.find(c=>c!==b&&luma(c)<.45)??b,guests[d.site][1]],n=d.wing==='S'?0:d.make;return {m:luma(m)<.62||(m&255)<120?0xf6f1e2:m,b:all[n%4],e:all[(n+1)%4],own:m}}
// One field in two is always light, or a rider would lose the pole before the crowd. The
// second part of a combination turns the fields round.
export function poleTone(d:Design,a:number){
 if(d.wing==='S'&&d.part!==2)return poleColour(d.site,a)
 const {m,b,e}=hues(d),k=Math.abs(a-4),odd=k%2!==Number(d.part===2),n=d.make*3%5
 return n===0?odd?b:m:n===1?odd?m:b:n===2?k===0?e:odd?m:b:n===3?k>=3?k%2?b:m:odd?m:e:odd?b:k===2?e:m
}
// Of the poles that lie on the ground or are crossed there: the fields of the other part.
export const floorTone=(d:Design,a:number)=>poleTone({...d,part:(d.part??0)===2?0:2},a)
// Body, light and accent of one fence.
export function tonesOf(d:Design):Tones{const {m,b,e}=hues(d);return [b,m,e]}
export const apart=['hall','athens']
const lay=(to:T.Object3D,site:number,k:Craft,l:Leaves,low:boolean,wing?:{x:number,side:number,which?:number})=>{
 const out:T.Mesh[]=[]
 // By daylight all wings and fillers of a ring go into one mesh with its vessels
 // and markers. Geneva and Athens under floodlight work out the shade of each
 // fence for every lamp, and need them apart.
 const lot=apart.includes(stops[site]?.scene)?undefined:ringLot(to)
 if(lot)to.updateWorldMatrix(true,false)
 if(k.idx.length&&lot){
  if(wing){const at=new T.Vector3(wing.x,0,0).applyMatrix4(to.matrixWorld),span={x:at.x,z:at.z,side:wing.side,from:lot.craft.pos.length/3,count:k.pos.length/3};lot.wings.push(span);if(wing.which!==undefined)((to.userData.spans??=[]) as Span[]).push({...span,which:wing.which})}
  lot.craft.take(k,to.matrixWorld)
 }
 else if(k.idx.length){const m=k.build(craftMaterial(site,low,!!stops[site]?.sand,hasArt(site)?()=>artwork(site,low):undefined));m.name='Fence of the place';to.add(m);out.push(m)}
 // Its leaves go with the plants of the ring if those are not finished yet.
 if(l.idx.length){to.updateWorldMatrix(true,false);const lot=ringLot(to);if(lot)lot.leaves.take(l,to.matrixWorld);else{const m=l.build();to.add(m);out.push(m)}}
 return out
}
const job=(site:number,low:boolean,seed:number,w:number,H:number,F:number):Job=>{const k=new Craft(low,seed),l=new Leaves(low,seed);return {k,l,H,F,w,site,p:identity(site).paint,r:k.r}}
const wings=[...wingsA,...wingsB]
// Wings with broad shoulders stand this much lower, or the flag would have
// stone behind it instead of sky.
const stoop:Record<number,number>={1:.21,4:.09,8:.05,12:.13,14:.19,15:.02,16:.05,17:.07,24:.19,30:.01}
// What is set into the turf ends at the turf.
const footed=(p:number[])=>{for(let i=1;i<p.length;i+=3)if(p[i]<.001)p[i]=.001}
// One wing about its own foot, front to +z, drawn outwards and turned round for the left.
type Sketch={k:Craft,l:Leaves}
function drawWing(d:Design,side:number,w:number,height:number,low:boolean):Sketch{
 const {site,wing}=d,S=wing==='S',seed=d.make*3+(side>0?1:0)+(d.part??0)*5,j=job(site,low,site*3+side+2+(S?0:d.make*7),w,height-(S?stoop[site]??0:0),0),mir=side<0
 const made=()=>{
  if(S){wings[site](j);return}
  if(wing==='o'||wing==='v'){(wing==='o'?plain:lowWall)(j,fills[site]);return}
  if(wing>='1'&&wing<='5'){byNumber[Number(wing)-1](j,mir,seed);return}
  // The two wings of a fence are one pair, but not one drawing.
  common[wing]!({...j,make:makeOf(d),tones:tonesOf(d),seed:d.make+(d.part===2?1:0)})
 }
 j.k.in(w*side,0,0,made,{flip:mir});const l=new Leaves(low,1);if(j.l.idx.length)l.take(j.l,new T.Matrix4().makeScale(side,1,1).setPosition(w*side,0,0))
 return {k:j.k,l}
}
function drawPost(k:Craft,d:Design,side:number,w:number,z:number,height:number,level:number,front:boolean){
 const make=makeOf(d),seed=d.make*5+(side>0?2:0)+(front?0:3)+(d.num??0);k.in(w*side,0,z,()=>upright({k,site:d.site},{make,H:height,level,front,tones:tonesOf(d),seed,pair:d.make+(d.num??0),bag:seed%7===3,strap:seed%9===4}),{flip:side<0})
}
// What stands and lies between the wings. `part` 0 is what the physics knows as the wall
// under the poles, 1 the rest.
function drawFloor(d:Design,width:number,spread:number,low:boolean,part:0|1):Sketch{
 const j=job(d.site,low,d.site*5+1+(d.kind==='sign'?0:(d.num??0)*3),width/2-.012,0,d.kind==='wall'?Math.min(d.room,d.level-.415):d.room),u:Under={...j,d,seed:seedOf(d),tones:tonesOf(d),spread}
 if(part)ground[d.kind]?.(u);else if(d.room){if(d.kind==='sign')fills[d.site](j);else under[d.kind]!(u)
  // No leaf reaches the poles, and no board does.
  for(const p of [j.l.pos,j.k.pos]){let top=0;for(let i=1;i<p.length;i+=3)top=Math.max(top,p[i]);if(top>d.room)for(let i=1;i<p.length;i+=3)p[i]*=d.room/top}}
 // And none grows through an upright.
 // None hangs out where the horse takes off or lands.
 for(let i=0;i<j.l.pos.length;i+=3){j.l.pos[i]=Math.max(-width/2-.04,Math.min(width/2+.04,j.l.pos[i]));j.l.pos[i+2]=Math.max(-.34,Math.min(.385,j.l.pos[i+2]))}
 return j
}
const done=(s:Sketch)=>{footed(s.k.pos);footed(s.l.pos);return s}
export function placeWing(to:T.Group,d:Design,side:number,w:number,height:number,low:boolean){
 const {k,l}=done(drawWing(d,side,w,height,low));return lay(to,d.site,k,l,low,{x:w*side,side})
}
export function placeFiller(to:T.Group,d:Design,width:number,low:boolean){
 if(!d.room)return []
 const {k,l}=done(drawFloor(d,width,0,low,0));return lay(to,d.site,k,l,low)
}
// All that stands still at one fence: two wings with their uprights, the uprights of the
// back plane, and what lies between. Where the ring has a lot it goes there, wing by wing,
// so that each can rock (fence-rock.ts); in the two halls whose lamps are reckoned for each
// fence it is one mesh.
export function dress(to:T.Group,d:Design,g:{w:number,l:number},height:number,low:boolean){
 const w=g.w/2,parts:{s:Sketch,which?:number,side:number}[]=[]
 for(const side of [-1,1]){const s=drawWing(d,side,w,height,low);drawPost(s.k,d,side,w,0,height,d.level,true);parts.push({s,side,which:side>0?1:0});if(g.l){const k=new Craft(low,d.make*3+side+90);drawPost(k,d,side,w,-g.l,height,d.level+.11,false);if(k.idx.length)parts.push({s:{k,l:new Leaves(low,1)},side,which:side>0?3:2})}}
 const under_=drawFloor(d,g.w,g.l,low,0),rest=drawFloor(d,g.w,g.l,low,1),one=(a:Sketch,b:Sketch)=>{a.k.idx.length?a.k.append(b.k):a.k=b.k;if(b.l.idx.length)a.l.take(b.l,new T.Matrix4());return a};parts.push({s:one(under_,rest),side:0})
 for(const p of parts)done(p.s)
 if(apart.includes(stops[d.site]?.scene)||!ringLot(to)){const [a,...more]=parts;for(const p of more)one(a.s,p.s);return lay(to,d.site,a.s.k,a.s.l,low)}
 return parts.flatMap(({s,which,side})=>lay(to,d.site,s.k,s.l,low,which===undefined?undefined:{x:w*side,side,which}))
}

// ---- fences that wait ----
// A pole in the paint of the place, from end to end.
export const stripes=(k:Craft,a:P3,b:P3,site:number,tone=(i:number)=>poleColour(site,i))=>{const n=9,at=(t:number)=>a.map((v,i)=>v+(b[i]-v)*t) as P3,m=k.fine<.7?6:8,q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()),L=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/n,old=k.m.clone()
 for(let i=0;i<n;i++){k.m=old.clone().multiply(new T.Matrix4().compose(new T.Vector3(...at(i/n)),q,new T.Vector3(1,1,1)));k.turn(painted(tone(i),{rough:.35,wear:.6}),i?i===n-1?[[.05,0],[.05,L],[0,L]]:[[.05,0],[.05,L]]:[[0,0],[.05,0],[.05,L]],0,0,0,{n:m})}k.m=old}
// One wing on its own feet with its middle over x, z. `side` says which hand.
const alone=(k:Craft,l:Leaves,site:number,v:number,x:number,z:number,ry:number,side:number)=>{
 const own=new Leaves(l.low,site+v+3,l.fine),j:Job={k,l:own,H:1.74-(v?0:stoop[site]??0),F:0,w:0,site,p:identity(site).paint,r:k.r},c=Math.cos(ry),s=Math.sin(ry),X=x-side*.71*c,Z=z+side*.71*s
 k.in(X,0,Z,()=>k.in(0,0,0,()=>v?v===1?plain(j,fills[site]):lowWall(j,fills[site]):wings[site](j),{flip:side<0}),{ry});l.take(own,new T.Matrix4().makeRotationY(ry).scale(new T.Vector3(side,1,1)).setPosition(X,0,Z))
}
const white=painted(0xf6f3ea,{wear:.5})
// Stands ready for the jump-off and is open: the wings turn away from each
// other like a gate, the poles lie fanned on the ground. No flag, no number,
// nothing in the cups, so that nobody takes it for a question.
export function spareFence(k:Craft,l:Leaves,site:number,v:number,w:number){
 for(const s of [-1,1]){const a=s*.42;alone(k,l,site,v,s*(w/2+.62),-.22,a,s);k.in(s*(w/2+.02),0,.04,()=>{k.box(white,0,.87,0,.09,1.74,.09);for(let i=0;i<8;i++)k.box(painted(0x2a2d31),-s*.046,.5+i*.15,.0,.004,.02,.02,{b:0});k.box(white,0,.04,0,.09,.08,.62)},{ry:a})}
 for(const [z,a,y] of [[.25,.05,.055],[.42,.12,.055],[.62,.24,.055],[.36,.0,.145]] as const)stripes(k,[-w/2+.12+a,y,z+a*.8],[w/2-.10+a*.4,y,z-a*.5],site)
}
// Wings stood close behind each other, as the crew parks them.
export function spareWings(k:Craft,l:Leaves,site:number,v:number,n:number){for(let i=0;i<n;i++)alone(k,l,site,i%2?1:v,(i-(n-1)/2)*.16+.05*(i%2),(i-(n-1)/2)*.55,.10*((i%3)-1),i%2?1:-1)}

// A whole fence for a look at it: uprights, poles in their cups, wings, filler,
// marker and planters, as the ring puts them together.
export function wholeFence(root:T.Group,site:number,g:{w:number,h:number,l:number,num:number},low:boolean,v=0){
 const w=g.w/2,y=Math.max(1.55,g.h+.44),kind=(['sign','poles','box'] as Kind[])[v]??'sign',d:Design={site,v,name:'',num:g.num,kind,wing:(['S','o','v'] as Wing[])[v]??'S',make:v,...shape(site,kind,g.h,g.l,g.num)},{rails}=d,p=group(root),id=identity(site)
 for(const side of [-1,1]){
  const x=(w+.14)*side;rod(p,0xf6f3ea,V(x,0,0),V(x,y+.29,0),.032)
  const f=side>0?.405:.335,flag=new T.Shape(side>0?[[0,0],[f,-.112],[0,-.224]].map(q=>new T.Vector2(...q as [number,number])):[[0,0],[-f,0],[-f,-.224],[0,-.224]].map(q=>new T.Vector2(...q as [number,number])))
  const cloth=new T.Mesh(new T.ShapeGeometry(flag),new T.MeshStandardMaterial({color:side>0?0xe02a22:0xfffdf4,side:T.DoubleSide,roughness:.7}));cloth.position.set(x,y+.282,0);cloth.castShadow=true;root.add(cloth)
  placeWing(root,d,side,w,y,low)
  for(let j=0;j<(g.l?2:1);j++){const z=-j*g.l,level=g.h-(g.l&&!j?.11:0);standard(p,side,w,z,y,level,0xf6f3ea,id.paint[0],!j,true,low);for(let b=0;b<(j?1:rails);b++)cup(p,side,w,level-b*.305,z+.045*b,low,b)}
 }
 placeFiller(root,d,g.w,low)
 for(let j=0;j<(g.l?2:1);j++)for(let b=0;b<(j?1:rails);b++){const level=g.h-(g.l&&!j?.11:0),r=group(root);pole(r,g.w+.162,level-b*.305,-j*g.l+.045*b,site%6,low,a=>poleColour(site,a),railFinish(site),(.38*j+.27*b)%1);r.traverse(o=>{if(o instanceof T.Mesh)o.castShadow=o.receiveShadow=true})}
 bake(p,true);for(const o of p.children)if(o instanceof T.Mesh)fenceDepth(o.geometry)
 numberMarker(root,site,String(g.num),w+1.50,.42,low)
}
type Look={at?:[number,number],yaw?:number,w?:number,h?:number,l?:number,beds?:boolean,hide?:boolean,sites?:number[],step?:number,v?:number[]}
export async function demo(root:T.Group,ctx:{site:number,low:boolean,scene:T.Scene},o:Look={}){
 await Promise.all([loadCraft(),loadGreens()])
 const [x,z]=o.at??[-30,25],low=ctx.low,g={w:o.w??4,h:o.h??1.3,l:o.l??0,num:1}
 if(o.hide!==false)for(const s of ctx.scene.children)if((s.userData.fence||s.name==='Flower border')&&Math.hypot(s.position.x-x,s.position.z-z)<7){s.visible=false;for(const o of s.children)o.visible=false}
 const list=(o.sites??[ctx.site]).flatMap(s=>(o.v??[0]).map(v=>[s,v]))
 list.forEach(([site,v],i,all)=>{
  const f=group(root,x+(i-(all.length-1)/2)*(o.step??8),0,z);f.rotation.y=o.yaw??0;f.updateMatrixWorld(true)
  wholeFence(f,site,{...g,num:g.num+v},low,v)
  if(o.beds!==false)for(const s of [-1,1])planter(f,site,{x:s*(g.w/2+3.05),z:0,size:'bed',seed:s+3,low})
 })
}
