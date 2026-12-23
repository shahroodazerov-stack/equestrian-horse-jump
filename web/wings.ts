import {aegean} from './aegean'
import {anthemion} from './anthemion'
import {sow} from './flora'
import {pergola} from './pergola'
import {island} from './island'
import {caique,planks} from './caique'
import {courtyard,blueGate} from './courtyard'
import {span} from './span'
import {pegasus} from './pegasus'
import {aqueductWing} from './aqueduct'
import {meander,meanderPanel} from './meander'
import * as T from 'three'
import type {Course,Gate} from '../content/courses'
import {bake,box,group,mesh,rod,V} from './mesh'
import {relief} from './floodlights'
import {design,designOf,placeFiller,placeWing} from './arena/fences'

const ivory=0xfff8df,stone=0xe5d7b7,slate=0x253848,blue=0x106cc3,sea=0x54cafe
const {cos,sin,PI}=Math
// Coordinates on a wing run outwards from the inside edge of the jump.
// A half turn preserves triangle winding when baking the opposite wing.
// Only Athens wears these: it was built first and has a design for almost every
// fence. The other rings have three of their own each, see arena/fences.ts.
function standard(c:Course,g:Gate){
 if(g.k!==1||c.mode===2||c.circuit?.site)return ''
 if(c.id==='school'&&g.num===2&&g.l)return 'anthemion'
 if(g.part&&g.num!==1&&c.id!=='school'&&g.num===c.g.find(a=>a.part===1&&a.num!==1&&a.k===1)?.num)return 'ionic'
 if(g.num===11&&!g.part&&!g.l&&g.h>=1.15)return 'courtyard'
 if(g.num===8&&!g.part&&!g.l&&g.h>=1.29&&g.style===3)return 'aqueduct'
 if(g.num===9&&!g.part&&g.h>=1.12)return 'meander'
 if(g.style===6&&!g.part&&g.num===c.g.find(a=>a.k===1&&a.style===6&&!a.part&&a.h>=1.1&&a.num>2&&a.num!==9)?.num)return 'pegasus'
 if(g.style===4&&g.l>=1&&!g.part&&g.num>=6&&
    !c.g.some(a=>a.k===1&&a.style===4&&a.l>=1&&!a.part&&a.num>g.num))return 'span'
 if(g.style===5&&!g.part&&!g.l&&g.h>=1.1&&g.num>1&&
    g.num===c.g.find(a=>a.k===1&&a.style===5&&!a.part&&!a.l&&a.h>=1.1&&a.num>1&&a.num!==9&&a.num!==11)?.num)return 'caique'
 if(g.style===0)return 'drachma'
 if(g.style===2)return 'lattice'
 return g.style===1?'athens':''
}

// Use the last undecorated tall vertical in these two colour families.
// Keep original combination wings and the earlier named designs.
export function wingStyle(c:Course,g:Gate){
 const own=design(c,g);if(own)return own.name
 const style=standard(c,g)
 if(style||c.mode===2||c.circuit?.site)return style
 if(g.k===1&&g.num>1&&!g.part&&g.l>=1&&g.h>=1.05)return 'pergola'
 const single=(a:Gate)=>a.k===1&&a.num>1&&!a.l&&!a.part&&a.h>=1.1&&(a.style===3||a.style===6)
 return single(g)&&!c.g.some(a=>a.num>g.num&&single(a)&&!standard(c,a))?'island':''
}

function beam(p:T.Group,col:number,x:number,y:number,u:number,v:number,z:number,t:number,d:number){
 const b=box(p,col,(x+u)*.5,(y+v)*.5,z,Math.hypot(x-u,y-v)+.002,t,d)
 b.rotation.z=Math.atan2(v-y,u-x)
}
function slab(p:T.Group,col:number,outline:number[][],z:number,depth:number){
 const shape=new T.Shape(outline.map(([x,y])=>new T.Vector2(x,y)))
 const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,steps:1})
 mesh(p,geo,col,0,0,z-depth/2)
}
function vault(p:T.Group,col:number,x:number,y:number,rx:number,ry:number,z:number,t:number,d:number,n:number){
 const pts:number[][]=[]
 for(let i=0;i<=n;i++)pts.push([x+rx*cos(i*PI/n),y+ry*sin(i*PI/n)])
 for(let i=n;i>=0;i--)pts.push([x+(rx-t)*cos(i*PI/n),y+(ry-t)*sin(i*PI/n)])
 slab(p,col,pts,z,d)
}

// The two sets of diagonals are on opposite sides of the moulding.
function fret(p:T.Group,x:number,y:number,w:number,h:number,n:number,z=0){
 for(const a of [-1,1]){
  box(p,ivory,x,y+a*h/2,z,w+.027,.028,.091)
  box(p,stone,x+a*w/2,y,z,.027,h,.09)
 }
 const dx=w/n
 for(let i=0;i<n;i++){
  const u=x-w*.5+i*dx
  for(const j of [-1,1])beam(p,ivory,u,y-h*j/2,u+dx,y+h*j/2,z+.017*j,.022,.029)
 }
}
function tower(p:T.Group,y:number){
 const h=y-.46
 box(p,stone,.56,h/2,0,.97,h,.66)
 box(p,ivory,.56,.064,0,1.01,.128,.706)
 box(p,0xcabb9b,.56,h-.075,0,.992,.13,.69)
 for(const a of [-1,1]){
  const z=a*.337
  box(p,0xf5eacf,.56,h*.5,z,.87,h-.27,.029)
  for(let i=0;i<3;i++)box(p,ivory,.56+.449*(i-1),h+.091,z,.074,.227,.102)
  for(const j of [-1,1])fret(p,.56+j*.223,h+.095,.383,.16,3,z)
 }
 for(const i of [-1,1])box(p,ivory,.56+i*.451,h+.096,0,.07,.227,.66)
 box(p,stone,.56,h+.24,0,.984,.091,.704)
 for(let i=0;i<4;i++){
  const x=.143+i*.278
  for(const j of [-1,1]){
   box(p,0xf4e8cc,x,y-.142,j*.255,.151,.144,.177)
   box(p,ivory,x,y-.067,j*.255,.166,.035,.192)
  }
 }
}
// A cut-out Ionic scroll. Widen the stem towards the foot and let the
// amber inlay taper on both faces as it winds into the eye.
const cobalt=0x174497,amber=0xf59a32
function volute(p:T.Group,y:number,n:number){
 const s=(y-.135)/1.81
 const post=group(p,0,.109,0)
 post.scale.y=s
 const pt=(x:number,y:number)=>new T.Vector2(x,y)
 // Continue each tangent into a shrinking spiral. The small return
 // lies along the foot and has an open eye above the plinth.
 function scroll(foot:boolean){
  const stem=foot
   ?new T.CubicBezierCurve(pt(.948,.082),pt(.63,.082),pt(.117,.021),pt(.117,.338))
   :new T.CubicBezierCurve(pt(.95,.01),pt(.96,.36),pt(.251,.693),pt(.251,1.23))
  const centre=foot?pt(.373,.338):pt(.677,1.23)
  const count=foot?n*2:n*3
  const path=stem.getSpacedPoints(n)
  for(let i=1;i<=count;i++){
   const u=i/count,t=PI-(foot?2.64:2.82)*PI*u
   const r=foot?.256-.206*u:.426-.349*u
   path.push(pt(centre.x+r*cos(t),centre.y+r*sin(t)))
  }
  return path.map((v,i)=>{
   const tangent=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(0,i-1)]).normalize()
   const r=foot?.073-.039*Math.max(0,i-n)/count:
    i<n?.114+.028*(1-i/n):.114-.062*(i-n)/count
   return {v,tangent,r}
  })
 }
 const head=scroll(false),foot=scroll(true)
 const outline=(path:typeof head,scale:number,depth:number,z:number,col:number)=>{
  const left:number[][]=[],right:number[][]=[]
  for(const {v,tangent,r} of path){
   const radius=scale*r
   for(const side of [1,-1]){
    const x=v.x-side*tangent.y*radius,h=v.y+side*tangent.x*radius
    ;(side>0?left:right).push([x,h])
   }
  }
  slab(post,col,[...left,...right.reverse()],z,depth)
 }
 outline(head,1,.214,0,cobalt)
 outline(foot,1,.192,0,cobalt)
 box(p,cobalt,.609,.069,0,1.046,.138,.47)
 box(p,amber,.609,.112,0,1.054,.022,.484)
 // Inlays on both faces sit just above the cobalt relief.
 for(const side of [-1,1]){
  outline(head,.73,.021,.114*side,0xf88719)
  outline(head,.48,.012,.129*side,0xff9c29)
  outline(foot,.72,.016,.101*side,0xf88719)
  if(n>10)outline(foot,.45,.009,.113*side,0xff9c29)
 }
}

function coins(p:T.Group,local:T.Group,w:number,y:number,l:number,side:number,low:boolean){
 const scale=Math.min(1.275,(y-.32)/.842),radius=scale*.421
 const plate=relief(local,(w+.625)*side,low,side>0)
 plate.position.set((w+.625)*side,radius+.16,.059)
 plate.scale.setScalar(scale)
 plate.rotation.y=-side*.138
 const gold=0xe2ad46,silver=0xd5dbe2
 for(const a of [-1,1])beam(p,0x8f8b75,.59,.74,.59+.328*a,.117,-.104*side,.074,.112)
 box(p,slate,.58,.078,0,1.01,.156,.489)
 const stack=group(local,w*side)
 stack.name='Drachma wing'
 const count=low?16:32
 function struck(x:number,cy:number,z:number,r:number,col:number){
  const disk=group(stack,x*side,cy,z)
  disk.rotation.y=-.21*side
  rod(disk,col,V(0,0,-.047),V(0,0,.047),r,r,count)
  for(const a of [-1,1]){
   const face=group(disk,0,0,a*.052)
   face.rotation.y=a<0?PI:0
   mesh(face,new T.TorusGeometry(r*.885,r*.047,4,count),col)
   const pts:number[][]=[]
   for(let i=0;i<16;i++){
    const s=r*(i%2?.292:.693)
    pts.push([s*cos(i*PI/8),s*sin(i*PI/8)])
   }
   slab(face,col,pts,.012,.033)
   rod(face,col,V(0,0,.02),V(0,0,.039),r*.19,r*.117,10)
  }
 }
 struck(.358,.256,.368,.244,side>0?silver:gold)
 struck(.788,.356,-.335,.337,side>0?gold:silver)
 if(l>.78){
  struck(.598,.613,-l,.487,gold)
  box(p,slate,.555,.086,-l*side,.944,.17,.499)
 }
 bake(stack)
 for(const o of stack.children)if(o instanceof T.Mesh){
  o.material=new T.MeshStandardMaterial({color:o.material.color,metalness:.43,roughness:.35})
 }
}

export function decorateWing(local:T.Group,p:T.Group,c:Course,g:Gate,side:number,y:number,low:boolean){
 const style=wingStyle(c,g)
 if(!style)return
 const own=design(c,g)
 if(own){placeWing(local,own,side,g.w/2,y,low);return}
 const w=g.w/2,wing=group(p,w*side)
 wing.rotation.y=side<0?PI:0
 const n=low?10:24
 if(style==='anthemion')anthemion(wing,y,g.l,side,low)
 else if(style==='aqueduct')aqueductWing(wing,low)
 else if(style==='pergola')pergola(wing,y,g.l,side,low)
 else if(style==='island')island(wing,y,low)
 else if(style==='caique')caique(wing,y,low)
 else if(style==='courtyard')courtyard(wing,y,side,low)
 else if(style==='span')span(wing,y,g.l,side,low)
 else if(style==='meander')meander(wing,y,g.l,side,low)
 else if(style==='pegasus')pegasus(wing,y,low)
 else if(style==='ionic')volute(wing,y,n)
 else if(style==='athens')aegean(wing,y,low)
 else if(style==='drachma')coins(wing,local,w,y,g.l,side,low)
 else if(style==='lattice'){
  tower(wing,y)
  if(g.h>=1.1){
   // The tower disappears into the baked fence. Record the foot
   // in the surviving batch, including the left tower's half turn.
   const foot=V(.765,0,.59*side)
   sow(wing,'urn',foot,g.num*1.3+side,1,g.num%2?['red','white']:['white','pink'])
   wing.updateMatrix()
   const bases:T.Vector3[]=p.userData.planters??=[]
   bases.push(foot.applyMatrix4(wing.matrix))
  }
 }
}

// A carved wave with a returning tip. Extrude a single profile so both
// faces and the edge catch the sun. The moulding follows the same path.
function breaker(p:T.Group,x:number,y:number,width:number,height:number,dir:number,high:boolean,low:boolean){
 const curve=new T.CurvePath<T.Vector2>()
 const v=(u:number,h:number)=>new T.Vector2(x+dir*width*u,y+height*h)
 curve.add(new T.CubicBezierCurve(v(-.46,0),v(-.18,.03),v(-.32,.83),v(.065,.83)))
 curve.add(new T.CubicBezierCurve(v(.065,.83),v(.445,.83),v(.445,.25),v(.117,.28)))
 curve.add(new T.CubicBezierCurve(v(.117,.28),v(-.08,.30),v(-.018,.57),v(.116,.55)))
 const steps=low?13:24,path=curve.getSpacedPoints(steps)
 const outline=(scale:number)=>{
  const a:number[][]=[],b:number[][]=[]
  for(let j=0;j<=steps;j++){
   const centre=path[j],t=path[Math.min(j+1,steps)].clone().sub(path[Math.max(0,j-1)]).normalize()
   const r=scale*height*(.139-.082*j/steps)
   a.push([centre.x-r*t.y,centre.y+r*t.x])
   b.push([centre.x+r*t.y,centre.y-r*t.x])
  }
  return [...a,...b.reverse()]
 }
 slab(p,high?0xffc568:0x123988,outline(1),.118,.103)
 const inlay=outline(high?.61:.76)
 for(const side of [-1,1])slab(p,high?cobalt:0x2469c2,inlay,.118+.060*side,.02)
}

function wavePanel(p:T.Group,g:Gate,level:number,low:boolean){
 // The first panel hangs below the lower pole. The second is a deeper
 // blue ground line with the waves turned back towards the centre.
 const high=g.part===1
 const w=g.w-.042,tiles=Math.round(w/(high?.43:.60)),pitch=w/tiles
 const base=high?level-.698:.086
 const height=high?.246:Math.min(.483,level-.565)
 const panel=group(p)
 panel.name=high?'Hanging wave':'Ground wave'
 box(panel,cobalt,0,base,.118,w,high?.055:.119,.162)
 box(panel,high?amber:0x428eda,0,base+.016,.118,w,.027,.176)
 for(let i=0;i<tiles;i++){
  const dir=high?1:i<tiles/2?1:-1
  breaker(panel,(i+.5-tiles/2)*pitch,base+.02,pitch,height,dir,high,low)
 }
 for(const side of [-1,1]){
  const x=side*(w/2-.047)
  if(high){
   // Catch the panel at both ends on the fixed standards. The falling
   // top rail moves away from these brackets towards negative Z.
   box(panel,cobalt,x,base+.118,.118,.06,.252,.099)
   box(panel,0x2455a1,x+.057*side,base+.201,.123,.138,.069,.098)
   box(panel,0x8696a4,x+.132*side,base+.201,.089,.088,.095,.071)
  }else box(panel,cobalt,x,.04,.118,.129,.078,.214)
 }
}

export function filler(p:T.Group,g:Gate,style:string,low=false){
 // Beside the batch of the wings: it has a material of its own.
 const own=designOf(style,g);if(own){placeFiller((p.parent??p) as T.Group,own,g.w,low);return}
 const level=g.h-(g.l?.11:0)
 if(style==='caique')planks(p,g.w,level)
 if(style==='courtyard')blueGate(p,g.w,level)
 if(style==='meander')meanderPanel(p,g.w,level)
 if(style==='ionic'&&level>.9&&(g.part===1||g.part===2))wavePanel(p,g,level,low)
 else if(style==='ionic'&&level>.9){
  const w=g.w-.05,count=Math.round(w/.435),dx=w/count
  box(p,cobalt,0,level-.641,.088,w,.054,.114)
  for(let i=0;i<count;i++){
   const x=(i+.5-count*.5)*dx
   vault(p,cobalt,x,level-.62,dx*.49,.189,.088,.084,.097,10)
   for(const side of [-1,1])vault(p,amber,x,level-.62,dx*.424,.161,.088+.053*side,.03,.014,10)
  }
 }
 if(style==='lattice'||(style==='athens'&&level>.9)){
  for(const a of [-1,1])box(p,slate,a*(g.w*.5-.025),level-.554,.086,.18,.047,.107)
 }
 if(style==='lattice'){
  fret(p,0,level-.554,g.w-.18,.18,Math.round(g.w/.168),.08)
 }else if(style==='athens'&&level>.9){
  box(p,blue,0,level-.558,.088,g.w-.14,.214,.113)
  for(const s of [-1,1])for(let i=0;i<32;i++){
   const dx=(g.w-.19)/32,x=-16*dx+i*dx
   const wave=(a:number)=>level-.56+.062*sin(a*PI/8)
   beam(p,sea,x,wave(i),x+dx,wave(i+1),.088+.065*s,.032,.034)
  }
 }
}

// The hoist stays between the two clips. The centre bellies out and
// the free corners turn at different points along a diagonal fold.
export function marker(p:T.Group,x:number,y:number,side:number){
 const red=side>0,n=6,w=red?.396:.332
 const dye=new T.Color(red?0xfa2c24:0xfffdf4),phase=.39*side+.43*sin(5*x+17*y)
 const pos:number[]=[],rgb:number[]=[],idx:number[]=[]
 for(const face of [-1,1]){
  for(let i=0;i<=n;i++){
   const k=pos.length/3,t=i/n,span=red?1-t:1,swell=sin(PI*t)
   const mid=y+.17-.023*t*t+(.012*swell+.004*t)*sin(7.7*t+phase)
   for(let j=0;j<(span?3:1);j++){
    const v=(1-j)*span,fold=sin(8.5*t+phase-.82*v)
    const z=(.023*swell+.016*t)*fold+.014*t*(1+v)+.012*swell*(1-v*v)
    pos.push(x+side*t*(w+.011*v),mid+.112*v,z)
    // Keep the folds readable under the stand roof. Each side catches
    // diffuse light on its own ridges. The double thickness at the clips
    // is darker and less translucent than the loose cloth.
    const ridge=.5+.5*face*fold
    const gain=i?.73+.49*ridge+.064*v:.61
    const sheen=red&&i?.038*ridge*ridge:0
    rgb.push(dye.r*gain,dye.g*gain+sheen,dye.b*gain+sheen)
   }
   if(i)for(let j=0;j<2;j++){
    const a=k-3+j,b=span?k+j:k
    const tri=[a,a+1,b]
    if(span)tri.push(b,a+1,b+1)
    idx.push(...(face*side===1?tri:tri.reverse()))
   }
  }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geometry.userData.preserveTint=true
 geometry.setIndex(idx);geometry.computeVertexNormals()
 mesh(p,geometry,0xffffff)
 // Spend the segments saved on the small clips on the centre fold.
 for(const v of [.065,.277])rod(p,slate,V(x,y+v-.01,0),V(x,y+v+.01,0),.04,.04,5)
 rod(p,ivory,V(x,y+.291,0),V(x,y+.335,0),.041,.019,7)
}
