import * as T from 'three'
import {terrain,xc} from '../content/courses'
import {singles} from '../content/field'
import {canvasTexture,rand} from './mesh'
import {travelling} from './forest'
import type {Plant,Species} from './groves'

// The country beyond the course. Pine woods, olive groves planted in rows,
// and open maquis with a few cypresses, laid out from the world position.
// The trees are the scanned ones of the course itself, so that nothing
// changes character with distance.
const interval=8,stride=64
const key=(x:number,z:number)=>x*4096+z
const {floor,cos,sin}=Math
// Leave an open corridor around every running line. The short
// practice approaches can cut the inside of a long sweeping bend.
export function clearance(){
 const occupied=new Set<number>()
 function protect(x:number,z:number){
  const i=floor(x/interval),j=floor(z/interval)
  for(let a=-7;a<=7;a++)for(let b=-7;b<=7;b++)if(a*a+b*b<52)
   occupied.add(key(i+a,j+b))
 }
 const seen=new Set<number>()
 for(const c of [xc,...singles]){
  for(const [x,v] of [c.spawn,...c.route]){
   const id=key(floor(x/interval),floor(-v/interval))
   if(!seen.has(id)){protect(x,-v);seen.add(id)}
  }
 }
 return occupied
}
let protectedLand:Set<number>|undefined
const soft=(a:number,b:number,v:number)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)}
// Stable in world space. The same grove is visible from either side
// of a bend and when entering an isolated school from the menu.
export function copse(i:number,j:number){
 const mask=protectedLand??=clearance(),result:Plant[]=[]
 const r=rand(7159+Math.imul(i,32771)+Math.imul(j,98519))
 const add=(kind:Species,x:number,z:number,w:number,h:number,tint:number)=>result.push({kind,x,z,y:terrain(x,-z)-.05,w,h,yaw:r()*6.283,tint})
 for(let m=0;m<stride/interval;m++)for(let n=0;n<stride/interval;n++){
  const a=i*stride/interval+m,b=j*stride/interval+n
  const u=r(),v=r(),dice=r(),width=r(),height=r(),tone=.77+.42*r(),kind=r()
  if(mask.has(key(a,b)))continue
  const X=(a+.5)*interval,Z=(b+.5)*interval
  const wood=soft(.25,.95,sin(X*.0117+1.4*cos(Z*.0093))+.62*sin(Z*.0171+X*.0067)+.22*sin(X*.061+Z*.047))
  const orchard=(1-wood)*soft(.1,.42,sin(Z*.0143-X*.0081+2.1)+.5*cos(X*.0232+Z*.0051))
  if(dice<wood*.82){
   const x=(a+u)*interval,z=(b+v)*interval
   if(kind<.74)add('pine',x,z,3.1+width*1.7,6.2+height*4.6,tone)
   else if(kind<.86)add('cypress',x,z,.8+width*.5,6+height*5,tone)
   else add('olive',x,z,2.2+width*1.3,3.6+height*2,tone)
   if(kind>.4)add('scrub',x+2.7*sin(kind*40),z+2.7*cos(kind*40),1+width*1.3,.9+height*1.3,tone)
  }else if(dice<wood*.82+orchard*.78){
   // Olives keep to their rows, give or take a replanted tree.
   add('olive',(a+.4+.2*u)*interval,(b+.4+.2*v)*interval,2+width*1.2,3.3+height*1.8,tone)
  }else if(kind<.40){
   add('scrub',(a+u)*interval,(b+v)*interval,.8+width*1.7,.6+height*1.5,tone)
   if(kind<.16)add('scrub',(a+u)*interval+2.1*sin(tone*90),(b+v)*interval+2.1*cos(tone*90),.6+width,.5+height*.9,tone)
  }else if(kind<.44)add(kind<.42?'cypress':'pine',(a+u)*interval,(b+v)*interval,kind<.42?.8+width*.5:3+width*1.6,6+height*4,tone)
 }
 return result
}

// A crown's shadow as it lies on rough grass: ragged at the rim, with
// flecks of sun through the leaves and the trunk joining it at the foot.
function crownShade(){
 return canvasTexture(256,256,ctx=>{
  const r=rand(5521);ctx.fillStyle='#fff'
  ctx.fillRect(124,150,8,106)
  for(let i=0;i<620;i++){
   const a=r()*6.283,q=Math.sqrt(r()),x=128+cos(a)*q*104,y=98+sin(a)*q*78
   ctx.globalAlpha=.16+.34*r();ctx.beginPath();ctx.ellipse(x,y,5+9*r(),4+7*r(),r()*3,0,6.3);ctx.fill()
  }
 })
}
const capacity=6400
// One draw per specimen for all distant crowns. A five-metre locus is
// shared by the approach and reverse cameras, including on a seek.
export function woodland(scene:T.Scene,low:boolean){
 const trees=travelling(scene,low?1100:1900,{name:'Attica tree line'})
 // Fit a three-by-three grid to the receiving slope so that four
 // smaller sections can follow a convex summit or a shallow hollow.
 const bed=new T.BufferGeometry()
 function groundAttribute(name:string,size:number){
  const a=new T.BufferAttribute(new Float32Array(capacity*9*size),size)
  bed.setAttribute(name,a.setUsage(T.DynamicDrawUsage));return a
 }
 const cast=groundAttribute('position',3),st=groundAttribute('uv',2),fade=groundAttribute('color',4)
 const faces=new Uint32Array(capacity*24)
 for(let i=0;i<capacity;i++)for(let j=0;j<4;j++){
  const a=i*9+j+(j>>1)
  faces.set([a,a+1,a+3,a+3,a+1,a+4],24*i+6*j)
 }
 bed.setIndex(new T.BufferAttribute(faces,1))
 bed.setDrawRange(0,0)
 const ground=new T.Mesh(bed,new T.MeshBasicMaterial({map:crownShade(),color:0x1b1d12,transparent:true,
  side:T.DoubleSide,opacity:.62,depthWrite:false,vertexColors:true}))
 ground.material.forceSinglePass=true
 ground.name='Attica tree line shade'
 ground.frustumCulled=false
 scene.add(ground)
 let lastX=Infinity,lastZ=Infinity
 const tiles=new Map<number,Plant[]>(),seen:Plant[]=[]
 const end=low?302:408
 return (s:Float32Array)=>{
  const x=Math.round(s[1]/5)*5,z=-Math.round(s[2]/5)*5
  if(x===lastX&&z===lastZ)return
  lastX=x;lastZ=z
  const left=floor((x-end)/stride),right=floor((x+end)/stride)
  const top=floor((z-end)/stride),bottom=floor((z+end)/stride)
  const used=new Set<number>()
  let shadow=0
  seen.length=0
  for(let i=left;i<=right;i++)for(let j=top;j<=bottom;j++){
   const k=key(i,j)
   used.add(k)
   let batch=tiles.get(k)
   if(!batch)tiles.set(k,batch=copse(i,j))
   for(const p of batch){
    const dx=p.x-x,dz=p.z-z,d2=dx*dx+dz*dz
    if(d2>end*end||d2<9*9)continue
    const d=Math.sqrt(d2)
    const opacity=Math.min(1,(end-d)/60)
    if(opacity<.06)continue
    p.fade=1-opacity;seen.push(p)
    // Past this the shade is thinner than a line of the picture.
    if(d>260||p.kind==='scrub'&&d>120||shadow>=capacity*9)continue
    const lateral=1.12*p.w/Math.hypot(16,19)
    for(let row=0;row<3;row++)for(let col=-1;col<=1;col++){
     const height=.5*row*p.h/31*(p.kind==='scrub'?.8:1.04)
     const u0=p.x-19*height+16*lateral*col
     const v0=p.z+16*height+19*lateral*col
     cast.setXYZ(shadow,u0,terrain(u0,-v0)+.035,v0)
     st.setXY(shadow,.5+.496*col,.004+.496*row)
     fade.setXYZW(shadow,1,1,1,Math.min(opacity,(260-d)/60)*.9)
     shadow++
    }
   }
  }
  for(const k of tiles.keys())if(!used.has(k))tiles.delete(k)
  trees.fill(seen)
  bed.setDrawRange(0,shadow/9*24)
  for(const attr of [cast,st,fade]){
   attr.clearUpdateRanges()
   if(shadow)attr.addUpdateRange(0,shadow*attr.itemSize)
   attr.needsUpdate=true
  }
 }
}
