// Hay that hangs out of the mouth of somebody who was disturbed at it. It goes in while he chews, and the last stalk with it.
import * as T from 'three'
import {V,mix,rand} from '../../mesh'
import type {Loose} from '../loose'

const {sin,cos,max,min}=Math,stalks=15
let shape:T.BufferGeometry|undefined
// One stalk along minus y, from the lips down: a blade with a fold in it, so that it takes the light on one side.
function blade(){
 if(shape)return shape
 const at:number[]=[],index:number[]=[],n=7
 for(let i=0;i<=n;i++){const u=i/n,w=.0013*(1-.55*u);at.push(-w,-u,0,0,-u,.0008,w,-u,0);if(i<n)for(const k of [0,1])index.push(3*i+k,3*i+3+k,3*i+1+k,3*i+1+k,3*i+3+k,3*i+4+k)}
 shape=new T.BufferGeometry();shape.setAttribute('position',new T.Float32BufferAttribute(at,3));shape.setIndex(index);shape.computeVertexNormals();return shape
}
// Whoever takes a brush in his hand has waited until he was done with it.
export function swallow(l?:Loose){l?.head.getObjectByName('Hay in the mouth')?.removeFromParent()}
export function wisp(l:Loose,seed:number){
 swallow(l)
 const r=rand(5100+seed),root=new T.Group(),m=new T.MeshStandardMaterial({color:0xffffff,roughness:.75,side:T.DoubleSide}),own=l.lips,bow={value:0}
 // Each stalk hangs over by its own weight, the longer the more.
 m.onBeforeCompile=s=>{s.uniforms.bowNow=bow;s.vertexShader='uniform float bowNow;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{float u_=-position.y;transformed.z+=u_*u_*(.22+.05*bowNow);transformed.x+=.05*bowNow*u_*u_;}')}
 m.customProgramCacheKey=()=>'hay-in-the-mouth';root.name='Hay in the mouth'
 const mesh=new T.InstancedMesh(blade(),m,stalks),o=new T.Object3D(),tone=new T.Color(),how=Array.from({length:stalks},()=>({x:(r()-.5)*.030,z:(r()-.5)*.052,turn:r()*6.3,tip:.35+.75*r(),side:(r()-.5)*1.5,long:.09+.17*r()**1.3,late:r()}))
 how.forEach((h,i)=>{const g=.75+.5*r(),old=r();mesh.setColorAt(i,tone.setRGB(mix(.30,.40,old)*g,mix(.30,.31,old)*g,mix(.115,.14,old)*g))})
 mesh.frustumCulled=false;mesh.castShadow=true;root.add(mesh);l.head.add(root)
 const down=V(),back=new T.Matrix4(),q=new T.Quaternion()
 return {
  root,
  // `left` is how much of it is still outside, 1 to 0.
  step(left:number,pose:ReturnType<Loose['pose']>,chews:number,t:number){
   if(left<=0){if(root.parent){root.removeFromParent();mesh.dispose();m.dispose()}return}
   // It hangs down wherever the head is held, and swings a little with the jaw.
   down.set(0,1,0).transformDirection(back.copy(pose.root).multiply(pose.face).invert());q.setFromUnitVectors(V(0,1,0),down.normalize());root.quaternion.copy(q);root.position.set(own.x-.034,own.y-.006,0);bow.value=chews*sin(8.5*t)
   how.forEach((h,i)=>{const long=h.long*min(1,max(0,left*1.6-.6*h.late));o.position.set(h.x,.006,h.z);o.rotation.set(h.side+.06*chews*sin(8.5*t+i),h.turn,0);o.rotation.z=h.tip*.55*cos(h.turn);o.scale.set(1,max(1e-4,long),long||1e-4);o.updateMatrix();mesh.setMatrixAt(i,o.matrix)})
   mesh.instanceMatrix.needsUpdate=true
  }
 }
}
