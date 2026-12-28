// The page of tests/render/lamps.test.mjs: white squares under a hundred lamps, drawn by three.js and read back.
import * as T from 'three'
import {renderer} from '../../web/render'
import {lampRig,type LampOf} from '../../web/engine/render/lamps'
const lamps:LampOf[]=[]
for(let z=0;z<6;z++)for(let x=0;x<20;x++)lamps.push({at:[-38+4*x,15,-50+20*z],aim:[-38+4*x+(x%3?1.5:-4),0,-50+20*z+(z%2?4:-4)],power:1000,beam:44,kelvin:x%4?5600:3200})
lamps.push({at:[0,4,-60],tube:[12,0,0],power:60,kelvin:3000,reach:40})
export async function run(kind:'lambert'|'standard'|'physical'){
 const canvas=document.createElement('canvas'),{r}=await renderer(canvas)
 const sc=new T.Scene(),rig=lampRig(sc,lamps,{ground:3})!
 rig.move(2,{at:[6,9,3],aim:[2,0,5],power:300,beam:20,tint:[1,.2,.1]})
 const size=48,target=new T.WebGLRenderTarget(size,size,{type:T.FloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter,colorSpace:T.LinearSRGBColorSpace})
 // Rough and without a mirror, so only the even part is left, which one can compare with the sum.
 const m=kind==='lambert'?new T.MeshLambertMaterial({side:T.DoubleSide}):kind==='standard'?new T.MeshStandardMaterial({roughness:1,side:T.DoubleSide}):new T.MeshPhysicalMaterial({roughness:1,specularIntensity:0,side:T.DoubleSide})
 const square=new T.Mesh(new T.PlaneGeometry(1,1),m);sc.add(square)
 const eye=new T.PerspectiveCamera(20,1,.1,400),data=new Float32Array(4*size*size),rows:{want:number,got:number}[]=[]
 r.outputColorSpace=T.LinearSRGBColorSpace
 let k=1;const dice=()=>(k=k*16807%2147483647)/2147483647
 for(let i=0;i<60;i++){
  const p=new T.Vector3(84*dice()-42,4*dice()*dice()+.05,118*dice()-59),n=new T.Vector3(i%3?dice()-.5:0,i%3?dice()*.9+.1:1,i%3?dice()-.5:0).normalize()
  square.position.copy(p);square.scale.setScalar(.02);square.lookAt(p.clone().add(n));square.updateMatrixWorld()
  eye.position.copy(p).addScaledVector(n,2).add(new T.Vector3(.3,0,.2));eye.lookAt(p);eye.fov=.3;eye.updateProjectionMatrix();eye.updateMatrixWorld()
  r.setRenderTarget(target);r.clear();r.render(sc,eye);r.readRenderTargetPixels(target,0,0,size,size,data)
  const q=4*(size*size/2+size/2),got=(.2126*data[q]+.7152*data[q+1]+.0722*data[q+2])*Math.PI
  rows.push({want:rig.at(p.toArray(),n.toArray()),got})
 }
 // And the rig gone: the same shader has to draw black and not fail.
 sc.remove(rig);rig.dispose();const error=r.getContext().getError()
 return {rows,error,report:rig.report,ground:rig.level}
}
