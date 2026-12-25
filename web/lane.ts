import * as T from 'three'
import type {P} from '../content/courses'
import {canvasTexture,clip} from './mesh'

// Pairs of chalk marks measured in course metres. The active section
// follows the planner's route index so a crossing never shows two lines.
// `ground` is the height of open country at a place. Out there one looks further ahead, and the
// marks are larger and lie on the grass and not in it.
export function lane(sc:T.Scene,ground?:(x:number,v:number)=>number){
 const step=ground?2.4:1.17,far=ground?72:35,big=ground?1.9:1,beside=ground?1.25:.96
 const stamp=canvasTexture(64,96,c=>{
  c.fillStyle='#fffad7'
  for(let n=0;n<5;n++){c.globalAlpha=.26;c.fillRect(4+n*3,5+n*4,56-n*6,86-n*8)}
 })
 const material=new T.MeshBasicMaterial({map:stamp,transparent:true,depthWrite:false,opacity:.81,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 const mesh=new T.InstancedMesh(new T.PlaneGeometry(.154,.37).rotateX(-Math.PI/2),material,92)
 mesh.name='Approach marks';mesh.visible=false;mesh.frustumCulled=false
 sc.add(mesh)
 let path:P[]|undefined,length:number[]=[]
 const mat=new T.Matrix4(),tone=new T.Color()
 return (p?:P[],j=0)=>{
  mesh.visible=!!p
  if(!p)return
  if(path!==p){
   path=p;length=[0]
   for(let i=1;i<p.length;i++)length.push(length[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]))
  }
  const base=length[j]||0
  let i=Math.max(1,j),n=0
  while(i>1&&length[i-1]>base-5)i--
  for(let d=Math.max(0,Math.ceil((base-5)/step)*step);d<=base+far;d+=step){
   while(i<p.length&&length[i]<d)i++
   if(i>=p.length)break
   const a=p[i-1],b=p[i],l=length[i]-length[i-1]
   if(l<.001)continue
   const dx=(b[0]-a[0])/l,dv=(b[1]-a[1])/l,t=d-length[i-1],fade=clip((far-d+base)/12)*clip((d-base+5)/3)
   if(fade<=0)continue
   for(const side of [-beside,beside]){
    const x=a[0]+dx*t+side*dv,v=a[1]+dv*t-side*dx
    mat.makeRotationY(-Math.atan2(dx,dv)).scale(new T.Vector3(fade*big,1,fade*big))
    mesh.setMatrixAt(n,mat.setPosition(x,ground?ground(x,v)+.09:.008,-v))
    mesh.setColorAt(n++,tone.setScalar(.74+.26*fade))
   }
  }
  mesh.count=n;mesh.instanceMatrix.needsUpdate=true
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
 }
}
