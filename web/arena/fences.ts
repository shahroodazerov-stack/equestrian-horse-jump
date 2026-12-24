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
import {fills} from './fences-fill'
import type {Job} from './fences-parts'
import {parisian} from './fences-paris'
import {plain,low as lowWall,sill} from './fences-plain'
import {artwork,hasArt} from './fences-paint'
import {identities,identity} from './identity'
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
// `num` tells a place that has more than three wings which one this fence wears.
export type Design={site:number,v:number,name:string,rails:number,room:number,num?:number}
// Every ring has three designs of one family: the signature for the first
// fence, a framed panel, and a low wall that carries the flowers of the place.
// All parts of a combination wear the same one, so that it reads as one question.
// `room` is the height of what stands under the poles, `rails` how many poles
// hang over it.
export function design(c:Course,g:Gate):Design|undefined{
 if(g.k!==1||c.mode===2)return
 const site=c.circuit?.site??0
 if(!site&&g!==c.g.find(a=>a.k===1))return
 const v=!site||g.num===1||g.num%5===0?0:1+g.num%2,room=space(g.h,g.l,v)
 return {site,v,name:identity(site).fence+(v?'-'+v:''),...room,num:g.num}
}
// The same from its name, for callers that only know the style of a wing.
const named=new Map(identities.map((d,i)=>[d.fence,i]))
export function designOf(style:string,g:Gate):Design|undefined{const [fence,v]=style.split(/-(?=\d$)/),site=named.get(fence);return site===undefined?undefined:{site,v:Number(v??0),name:style,...space(g.h,g.l,Number(v??0))}}
const space=(h:number,l:number,v:number)=>{const level=h-(l?.11:0),rails=level>=1.24||v===1?3:2;return {rails,room:v===1?0:v===2?Math.min(.34,Math.max(.14,level-(rails===3?.685:.415))):Math.max(.14,Math.min(.62,level-(rails===3?.685:.415)))}}
export const apart=['hall','athens']
const lay=(to:T.Object3D,site:number,k:Craft,l:Leaves,low:boolean,wing?:{x:number,side:number})=>{
 const out:T.Mesh[]=[]
 // By daylight all wings and fillers of a ring go into one mesh with its vessels
 // and markers. Geneva and Athens under floodlight work out the shade of each
 // fence for every lamp, and need them apart.
 const lot=apart.includes(stops[site]?.scene)?undefined:ringLot(to)
 if(lot)to.updateWorldMatrix(true,false)
 if(k.idx.length&&lot){
  if(wing){const at=new T.Vector3(wing.x,0,0).applyMatrix4(to.matrixWorld);lot.wings.push({x:at.x,z:at.z,side:wing.side,from:lot.craft.pos.length/3,count:k.pos.length/3})}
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
export function placeWing(to:T.Group,d:Design,side:number,w:number,height:number,low:boolean){
 const j=job(d.site,low,d.site*3+side+2,w,height-(d.v?0:stoop[d.site]??0),0),own=d.site===5?parisian(d.num??1,d.v):undefined
 j.k.in(w*side,0,0,()=>own?own(j,side<0):d.v?d.v===1?plain(j,fills[d.site]):lowWall(j,fills[d.site]):wings[d.site](j),{flip:side<0});if(j.l.idx.length){const l=new Leaves(low,1);l.take(j.l,new T.Matrix4().makeScale(side,1,1).setPosition(w*side,0,0));j.l=l}
 footed(j.k.pos);footed(j.l.pos)
 return lay(to,d.site,j.k,j.l,low,{x:w*side,side})
}
export function placeFiller(to:T.Group,d:Design,width:number,low:boolean){
 if(!d.room)return []
 const j=job(d.site,low,d.site*5+1,width/2-.012,0,d.room);d.v===2?sill(j):fills[d.site](j);footed(j.k.pos);footed(j.l.pos)
 // No leaf reaches the poles.
 let top=0;for(let i=1;i<j.l.pos.length;i+=3)top=Math.max(top,j.l.pos[i]);if(top>d.room)for(let i=1;i<j.l.pos.length;i+=3)j.l.pos[i]*=d.room/top
 return lay(to,d.site,j.k,j.l,low)
}

// ---- fences that wait ----
// A pole in the paint of the place, from end to end.
export const stripes=(k:Craft,a:P3,b:P3,site:number)=>{const n=9,at=(t:number)=>a.map((v,i)=>v+(b[i]-v)*t) as P3,m=k.fine<.7?6:8,q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()),L=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/n,old=k.m.clone()
 for(let i=0;i<n;i++){k.m=old.clone().multiply(new T.Matrix4().compose(new T.Vector3(...at(i/n)),q,new T.Vector3(1,1,1)));k.turn(painted(poleColour(site,i),{rough:.35,wear:.6}),i?i===n-1?[[.05,0],[.05,L],[0,L]]:[[.05,0],[.05,L]]:[[0,0],[.05,0],[.05,L]],0,0,0,{n:m})}k.m=old}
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
 const w=g.w/2,y=Math.max(1.55,g.h+.44),d:Design={site,v,name:'',...space(g.h,g.l,v)},{rails}=d,p=group(root),id=identity(site)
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
