import * as T from 'three'
import {mesh} from './mesh'
import {terrain} from '../content/courses'
const {PI,sin,cos}=Math

// Successive arcs open out from each real contact. The outer wave is
// displaced along the local terrain, not attached to the airborne hoof.
export function wakes(sc:T.Scene){
 const capacity=18,segments=48,n=capacity*segments*4
 const pos=new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage)
 const colour=new T.BufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage)
 const idx:number[]=[]
 for(let i=0;i<capacity;i++)for(let j=0;j<segments;j++){
  const a=(i*segments+j)*4,b=(i*segments+(j+1)%segments)*4
  for(let k=0;k<3;k++)idx.push(a+k,b+k,a+k+1,b+k,b+k+1,a+k+1)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',pos);geo.setAttribute('color',colour);geo.setIndex(idx)
 const ripples=mesh(sc,geo,new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,vertexColors:true}))
 ripples.renderOrder=4;ripples.frustumCulled=false;ripples.castShadow=false;ripples.name='Contact wakes'
 type Touch={x:number,z:number,dir:number,tick:number}
 let hits:Touch[]=[]
 function clear(){hits=[];geo.setDrawRange(0,0);ripples.visible=false}
 clear()
 function add(x:number,z:number,dir:number,tick:number){
  hits.push({x,z,dir,tick})
  if(hits.length>capacity)hits.shift()
 }
 function update(now:number){
  hits=hits.filter(h=>now>=h.tick&&now-h.tick<88)
  let count=0
  for(const h of hits){
   const t=(now-h.tick)/88,r=.072+.68*t**.76
   const alpha=(1-t)**1.36
   for(let j=0;j<segments;j++){
    const a=2*PI*j/segments,phase=sin(4*a+.47*h.tick)
    const dist=r*(1+.044*phase+.076*cos(a+h.dir))
    const crest=.124*Math.exp(-(((t-.115)*8)**2))*(.52+.23*sin(6*a+h.tick)+.17*cos(11*a+phase)+.08*cos(19*a))
    for(let k=0;k<4;k++){
     const d=dist+(k-1.6)*(.043+.012*phase)
     const x=h.x+d*cos(a)-.12*t*sin(h.dir),z=h.z+d*sin(a)+.12*t*cos(h.dir)
     pos.setXYZ(count,x,terrain(x,-z)+.091+(k===2?crest+.012:0),z)
     if(k===1)colour.setXYZW(count,.032,.17,.2,alpha*.48)
     else colour.setXYZW(count,.83,.97,1,k===2?alpha*(.43+.14*phase+.08*cos(7*a+t*12)):0)
     count++
    }
   }
  }
  geo.setDrawRange(0,hits.length*segments*18)
  ripples.visible=count>0
  if(count){pos.needsUpdate=true;colour.needsUpdate=true}
 }
 return {add,update,clear}
}
