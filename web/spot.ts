import * as T from 'three'
import {groundAt,type Course} from '../content/courses'
import {canvasTexture,clip} from './mesh'
import type {Approach} from './stride'

// The take-off spot, rolled in lime across the approach the way a groom marks
// it at home. The line is where the horse leaves the ground at its present
// speed. The band in front of the line is the last stride, the time to ask.
export function spot(sc:T.Scene){
 const paint=canvasTexture(256,256,c=>{
  // The line lies along the bottom of the picture, nearest the fence.
  const fade=c.createLinearGradient(0,0,0,256)
  fade.addColorStop(0,'#fff0');fade.addColorStop(.2,'#ffffff12');fade.addColorStop(.86,'#ffffff52');fade.addColorStop(.861,'#fff0')
  c.fillStyle=fade;c.fillRect(20,0,216,256)
  c.fillStyle='#fff';c.fillRect(8,232,240,17)
  c.fillRect(8,150,11,99);c.fillRect(237,150,11,99)
  // Lime never lies evenly.
  c.globalCompositeOperation='destination-out'
  let n=7
  for(let i=0;i<2600;i++){n=n*48271%2147483647;const x=n%256;n=n*48271%2147483647;c.fillStyle='rgba(0,0,0,'+(.1+n%30/100)+')';c.fillRect(x,n%251,1.6,1.6)}
 })
 const across=6,deep=8,flat=new T.PlaneGeometry(1,1,across,deep)
 const mesh=new T.Mesh(flat,new T.MeshBasicMaterial({map:paint,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}))
 mesh.name='Take-off spot';mesh.visible=false;mesh.frustumCulled=false;mesh.renderOrder=2
 sc.add(mesh)
 let show=0,shown=-1,near=0
 return (c?:Course,s?:Float32Array,a?:Approach,dt=0)=>{
  const want=c&&s&&a&&a.last&&a.strides<5.5?a.ready?1:.5*clip((5.5-a.strides)/1.2):0
  show=want>show?Math.min(want,show+dt*5):Math.max(want,show-dt*11)
  const m=mesh.material
  mesh.visible=show>.01;m.opacity=show
  if(!c||!s||!a||!a.last)return
  const g=c.g[a.index],[du,dv]=g.d,w=Math.min(3.2,g.w*.74)
  const take=a.left<0?near:s[21]-a.left
  near=shown===a.index?near+(take-near)*Math.min(1,dt*6||1):take
  shown=a.index
  const side=clip(s[22],-(g.w-w)/2,(g.w-w)/2),p=flat.attributes.position as T.BufferAttribute,hills=c.mode===2
  let i=0
  for(let r=0;r<=deep;r++)for(let k=0;k<=across;k++){
   const d=near-.2+a.zone*1.16*(1-r/deep),o=side+w*(k/across-.5)
   const u=g.p[0]-du*d+dv*o,v=g.p[1]-dv*d-du*o
   p.setXYZ(i++,u,hills?groundAt(c,u,v)+.03:.012,-v)
  }
  p.needsUpdate=true
 }
}
