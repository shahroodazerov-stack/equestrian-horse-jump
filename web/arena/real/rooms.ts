// Lamps that light a room, a passage under a stand or the way out of a hall: where the sky does not reach, walls and floor were black,
// however many tubes hung over them. Each lamp gives light by its distance and by the side a wall turns to it, and only to what is
// handed over here, so that nothing else on the ground pays for it.
//   lit(root,[{at:[0,2.4,-2],k:.9},…])   k: the light three metres from it. The sunny ground outside has about 1.7, open shade .35. Lamps hang
// at half the height of the room in this sum, or the ceiling over each of them burns out while the floor stays dark.
import * as T from 'three'
import type {P3} from '../body'
import {lastLight} from '../../light/contact'
import {onVenue} from '../../venue/parts'

export type Lamp={at:P3,k:number}
const most=12
const declare=`uniform vec4 lamps_[${most}];uniform vec3 tone_;uniform vec4 shut_;uniform vec2 door_;
 float outside_(vec3 p){vec2 a=min(p.xz-shut_.xy,shut_.zw-p.xz);return mix(1.,door_.x,smoothstep(0.,door_.y,min(a.x,a.y)));}
 vec3 roomLit_(vec3 p,vec3 n){float s=0.;for(int i=0;i<${most};i++){vec4 l=lamps_[i];if(l.w<=0.)break;vec3 d=l.xyz-p;float r=dot(d,d);s+=l.w*(.22+.78*max(0.,dot(n,d)*inversesqrt(max(r,1e-4))))*15./(6.+r);}return s*tone_;}`
// Lamps stand in the frame of `root`. Warm tubes by default. `shut` keeps the daylight out of a closed room, sky and sun: a box in metres of
// the ring [x0,z0,x1,z1], what is left of the day inside, and how far it reaches in from the edge. Draw the box well past the closed walls and
// let its edge lie on the open door. Without it a hall further than a hundred metres from the ring is as light as the open field.
export function lit(root:T.Object3D,lamps:readonly Lamp[],tone:P3=[1,.93,.80],shut?:{box:readonly [number,number,number,number],left:number,soft:number}){
 const frame=root;frame.updateWorldMatrix(true,false);const at=Array.from({length:most},()=>new T.Vector4()),v=new T.Vector3()
 lamps.slice(0,most).forEach((l,i)=>{v.set(...l.at).applyMatrix4(frame.matrixWorld);at[i].set(v.x,v.y,v.z,l.k)})
 const uniforms={lamps_:{value:at},tone_:{value:new T.Vector3(...tone)},shut_:{value:new T.Vector4(...(shut?.box??[0,0,0,0]))},door_:{value:new T.Vector2(shut?.left??1,shut?.soft??1)}},own=new Map<T.Material,T.Material>()
 lights.push({root,at:at.slice(0,lamps.length),tone:uniforms.tone_.value})
 root.traverse(o=>{
  if(!(o instanceof T.Mesh)||!(o.material instanceof T.MeshStandardMaterial))return
  const was=o.material as T.MeshStandardMaterial;let m=own.get(was)
  // The light goes where a glow would go: what comes from the sky is counted down under a roof later on (web/light/nooks.ts), lamps are not.
  // The paints of the kit are one material for the whole game: this room gets a copy of its own.
  if(!m){const compile=was.onBeforeCompile,key=was.customProgramCacheKey;m=was.clone();m.userData={...was.userData,kept:false};m.onBeforeCompile=(s,r)=>compile.call(was,s,r);m.customProgramCacheKey=()=>key.call(was)
   lastLight(m,'-room',declare,`{vec3 at_=cameraPosition-vViewPosition*mat3(viewMatrix);float day_=outside_(at_);reflectedLight.directDiffuse*=day_;reflectedLight.directSpecular*=day_;reflectedLight.indirectDiffuse*=day_;reflectedLight.indirectSpecular*=day_;totalEmissiveRadiance+=diffuseColor.rgb*roomLit_(at_,normalize(normal*mat3(viewMatrix)));}`,uniforms);own.set(was,m)}
  o.material=m})
}
// Whoever stands in such a room is lit by the same lamps. The public of a venue is one mesh for the whole ring, so its shader first asks
// whether somebody stands near one of them at all.
const lights:{root:T.Object3D,at:T.Vector4[],tone:T.Vector3}[]=[],crowd=16,within=8
const near={hallLamps_:{value:Array.from({length:crowd},()=>new T.Vector4())},hallTone_:{value:new T.Vector3()},hallBox_:{value:new T.Vector4()}},reached=new WeakSet<T.Material>()
const asked=`uniform vec4 hallLamps_[${crowd}];uniform vec3 hallTone_;uniform vec4 hallBox_;
 vec3 hallLit_(vec3 p,vec3 n){if(any(lessThan(p.xz,hallBox_.xy))||any(greaterThan(p.xz,hallBox_.zw)))return vec3(0.);
  float s=0.;for(int i=0;i<${crowd};i++){vec4 l=hallLamps_[i];if(l.w<=0.)break;vec3 d=l.xyz+vec3(0.,.8,0.)-p;float r=dot(d,d);s+=l.w*(.35+.65*max(0.,dot(n,d)*inversesqrt(max(r,1e-4))))*15./(9.+r);}return s*hallTone_;}`
onVenue('rooms',({scene,low})=>{
 const here=lights.filter(l=>{let o:T.Object3D|null=l.root;while(o&&o!==scene)o=o.parent;return !!o});lights.splice(0,lights.length,...here)
 const box=near.hallBox_.value.set(0,0,0,0),all=here.flatMap(l=>l.at).sort((a,b)=>Math.abs(a.z)-Math.abs(b.z)).slice(0,crowd)
 for(const [i,v] of near.hallLamps_.value.entries())all[i]?v.copy(all[i]):v.set(0,0,0,0)
 if(low||!all.length)return
 box.set(Math.min(...all.map(v=>v.x))-within,Math.min(...all.map(v=>v.z))-within,Math.max(...all.map(v=>v.x))+within,Math.max(...all.map(v=>v.z))+within);near.hallTone_.value.copy(here[0].tone)
 scene.traverse(o=>{if(!(o instanceof T.Mesh)||!/public|Ring crew|Scanned people|What they (hold|work with)/i.test(o.name))return
  for(const m of [o.material].flat() as T.Material[]){if(reached.has(m)||!(m instanceof T.MeshStandardMaterial||m instanceof T.MeshLambertMaterial))continue
   reached.add(m);lastLight(m,'-room-crew',asked,`totalEmissiveRadiance+=diffuseColor.rgb*hallLit_(cameraPosition-vViewPosition*mat3(viewMatrix),normalize(normal*mat3(viewMatrix)));`,near)}})
 return undefined
})
