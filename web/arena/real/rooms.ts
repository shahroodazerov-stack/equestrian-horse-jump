// Lamps that light a room, a passage under a stand or the way out of a hall: where the sky does not reach, walls and floor were black,
// however many tubes hung over them. Each lamp gives light by its distance and by the side a wall turns to it, and only to what is
// handed over here, so that nothing else on the ground pays for it.
//   lit(root,[{at:[0,4.9,-2],k:.5},…])   k: the light three metres below it. The sunny ground outside has about 1.7, open shade .35.
import * as T from 'three'
import type {P3} from '../body'
import {lastLight} from '../../light/contact'

export type Lamp={at:P3,k:number}
const most=12
const declare=`uniform vec4 lamps_[${most}];uniform vec3 tone_;
 vec3 roomLit_(vec3 p,vec3 n){float s=0.;for(int i=0;i<${most};i++){vec4 l=lamps_[i];if(l.w<=0.)break;vec3 d=l.xyz-p;float r=dot(d,d);s+=l.w*(.22+.78*max(0.,dot(n,d)*inversesqrt(max(r,1e-4))))*15./(6.+r);}return s*tone_;}`
// Lamps stand in the frame of `root`. Warm tubes by default.
export function lit(root:T.Object3D,lamps:readonly Lamp[],tone:P3=[1,.93,.80],frame:T.Object3D=root){
 frame.updateWorldMatrix(true,false);const at=Array.from({length:most},()=>new T.Vector4()),v=new T.Vector3()
 lamps.slice(0,most).forEach((l,i)=>{v.set(...l.at).applyMatrix4(frame.matrixWorld);at[i].set(v.x,v.y,v.z,l.k)})
 const uniforms={lamps_:{value:at},tone_:{value:new T.Vector3(...tone)}},own=new Map<T.Material,T.Material>()
 root.traverse(o=>{
  if(!(o instanceof T.Mesh)||!(o.material instanceof T.MeshStandardMaterial))return
  const was=o.material as T.MeshStandardMaterial;let m=own.get(was)
  // The paints of the kit are one material for the whole game: this room gets a copy of its own.
  if(!m){const compile=was.onBeforeCompile,key=was.customProgramCacheKey;m=was.clone();m.userData={...was.userData,kept:false};m.onBeforeCompile=(s,r)=>compile.call(was,s,r);m.customProgramCacheKey=()=>key.call(was)
   lastLight(m,'-room',declare,`reflectedLight.indirectDiffuse+=diffuseColor.rgb*roomLit_(cameraPosition-vViewPosition*mat3(viewMatrix),normalize(normal*mat3(viewMatrix)));`,uniforms);own.set(was,m)}
  o.material=m})
}
