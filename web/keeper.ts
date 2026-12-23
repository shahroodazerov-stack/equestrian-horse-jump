import * as T from 'three'
import {V,bake,group,box,rod,curve,oval,mesh} from './mesh'
import {weathered} from './wear'

// Local X follows the first span towards the hand. The leather
// doubles back through the ring, with the billet held by a keeper.
// Bridle leather, black or havana to match the saddle. It is dyed through,
// so handling polishes it and does not chip it as it would paint.
export const hides:Record<string,{strap:number,thread:number,tone:[number,number,number],seam:[number,number,number],top:number,rim:number}>={
 havana:{strap:0x2f1a11,thread:0x7a5236,tone:[.040,.0165,.0085],seam:[.26,.15,.075],top:0x29170f,rim:0x52301e},
 black:{strap:0x1b1716,thread:0x6b6660,tone:[.0115,.0098,.0092],seam:[.10,.095,.088],top:0x1a1514,rim:0x2b2523},
 london:{strap:0x6e3a1c,thread:0xc9a77a,tone:[.170,.062,.0205],seam:[.60,.45,.27],top:0x67361a,rim:0x935832},
 oak:{strap:0x4b2714,thread:0xa07850,tone:[.088,.0320,.0125],seam:[.42,.28,.15],top:0x452412,rim:0x74432a}
}
const straps=new Map<string,T.Material>()
export function bridleLeather(kind='havana'){
 if(!straps.has(kind)){
  const m=weathered(new T.MeshPhysicalMaterial({
   color:hides[kind].strap,roughness:.42,clearcoat:.16,clearcoatRoughness:.36
  }),{chips:0,grime:.15}),wear=m.onBeforeCompile,key=m.customProgramCacheKey
  // The horse stands between the leather and most of the bright ground.
  m.onBeforeCompile=(shader,r)=>{
   wear.call(m,shader,r)
   shader.fragmentShader=shader.fragmentShader.replace('#include <aomap_fragment>',`#include <aomap_fragment>
    reflectedLight.indirectSpecular*=.5;clearcoatSpecularIndirect*=.5;`)
  }
  m.customProgramCacheKey=()=>key.call(m)+'bridle'
  m.userData.kept=true;straps.set(kind,m)
 }
 return straps.get(kind)!
}
export function reinEnd(root:T.Object3D,side:number,low:boolean,kind='havana'){
 const holder=group(root)
 holder.name='Rein billet'
 const folded=bridleLeather(kind),thread=hides[kind].thread,metal=0xc89e66
 const face=side
 const layers=low?6:12,verts:number[]=[],idx:number[]=[]
 // Carry a bevel around the U, leaving a throat for the ring wire.
 const rim=[[-.008,.0018],[-.0096,.0008],[-.0096,-.0008],[-.008,-.0018],[.008,-.0018],[.0096,-.0008],[.0096,.0008],[.008,.0018]]
 for(let i=-2;i<=layers+2;i++){
  const f=Math.max(0,Math.min(1,i/layers))*Math.PI
  const reach=i<0?-i:i>layers?i-layers:0
  for(const [y,z] of rim){
   const k=verts.length/3,m=k%8===7?k-7:k+1
   const r=.0076+z-.0019*reach
   verts.push(-r*Math.sin(f)+.015*reach,y,r*Math.cos(f))
   if(i>-2)idx.push(k-8,m,m-8,m,k-8,k)
  }
 }
 const loop=new T.BufferGeometry()
 loop.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 loop.setIndex(idx);loop.computeVertexNormals()
 // Bake with the same vertex-colour layout as the smaller fittings.
 loop.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(2*verts.length/3),2))
 mesh(holder,loop,folded)
 box(holder,folded,.044,0,.0042*face,.048,.018,.0046)
 box(holder,0x1c0f09,.034,0,0,.01,.022,.016)
 if(!low){
  for(const s of [-1,1]){
   const y=.0064*s
   const seam=[.066,.045,.023,.012,0].map(x=>[x,y,face*(.0065+Math.max(0,.023-x)*.135)])
   for(let j=1;j<=8;j++){
    const t=j*Math.PI/8
    seam.push([-.0095*Math.sin(t),y,face*.0095*Math.cos(t)])
   }
   curve(holder,thread,seam,.00042,24,4)
   rod(holder,metal,V(.032,.0103*s,-.007),V(.032,.0103*s,.007),.0011,.0011,6)
  }
  oval(holder,metal,.053,0,face*.0065,.0038,.0038,.0015)
  oval(holder,0x402c1d,.053,0,face*.0079,.0012,.0012,.0003)
 }
 bake(holder,true)
 const direction=V(),across=V(),out=V(),basis=new T.Matrix4()
 return (start:T.Vector3,next:T.Vector3)=>{
  direction.subVectors(next,start).normalize()
  across.set(-direction.y,direction.x,0).normalize()
  out.crossVectors(direction,across)
  holder.quaternion.setFromRotationMatrix(basis.makeBasis(direction,across,out))
  holder.position.copy(start)
 }
}
