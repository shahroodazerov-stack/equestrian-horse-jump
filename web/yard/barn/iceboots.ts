// Ice boots, as a groom puts them on after a class: a padded sleeve from below
// the knee over the fetlock, cells of ice inside it, and three straps that
// close on the outside. They are cut out of the skin of this very horse, so
// they stay on the leg whatever the leg does.
import * as T from 'three'
import {V,clip,mix} from '../../mesh'
import {landmarks} from '../../anatomy'
import type {Loose} from '../loose'

const cloth=[.012,.016,.034],strap=[.014,.014,.016]
export type Iced=ReturnType<typeof iceBoots>
export function iceBoots(l:Loose){
 const all=[0,1,2,3].map(leg=>boot(l,leg)).filter(q=>!!q),shown=(on:boolean)=>{for(const q of all)q.mesh.visible=on}
 shown(false)
 return {show:shown,dispose(){for(const q of all)q.dispose()}}
}
function boot(l:Loose,leg:number){
 const h=l.horse,skin=h.geometry,p=skin.getAttribute('position'),n=skin.getAttribute('normal'),index=skin.getIndex(),k=h.scale,joints=landmarks(leg),knee=joints[2].y,ankle=joints[3].y,side=leg<2?-1:1,fore=leg%2===1
 if(!index)return
 // From two fingers below the knee, or the point of the hock, to the middle of the pastern.
 const high=knee-(fore?.050:.075),low=ankle-.052,more=.03,on=(v:number)=>{const x=p.getX(v)*k.x,y=p.getY(v)*k.y,z=p.getZ(v)*k.z;return y>low-more&&y<high+more&&z*side>0&&x>0===fore}
 const kept=new Map<number,number>(),faces:number[]=[],take=(v:number)=>{let i=kept.get(v);if(i===undefined)kept.set(v,i=kept.size);return i}
 for(let i=0;i<index.count;i+=3){const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2);if(on(a)&&on(b)&&on(c))faces.push(take(a),take(b),take(c))}
 if(!faces.length)return
 const g=new T.BufferGeometry(),list=[...kept.keys()],turns=new Float32Array(list.length*3),at=new Float32Array(list.length*3),up=new Float32Array(list.length*3)
 // The middle of the leg at each height, because a leg is not a straight pipe.
 const rows=24,mid=Array.from({length:rows+1},()=>[0,0,0]),level=(y:number)=>clip((y-low)/(high-low))*rows
 for(const v of list){const m=mid[Math.round(level(p.getY(v)*k.y))];m[0]+=p.getX(v)*k.x;m[1]+=p.getZ(v)*k.z;m[2]++}
 const whole=list.reduce((m,v)=>[m[0]+p.getX(v)*k.x/list.length,m[1]+p.getZ(v)*k.z/list.length],[0,0]),centre=(y:number)=>{const u=level(y),i=Math.min(rows-1,Math.floor(u)),a=mid[i],b=mid[i+1],of=(m:number[],q:0|1)=>m[2]?m[q]/m[2]:whole[q];return [mix(of(a,0),of(b,0),u-i),mix(of(a,1),of(b,1),u-i)]}
 list.forEach((v,i)=>{
  // It is one tube: the padding fills the hollow behind the bone, so the outside
  // goes towards a round of the same width at each height.
  const x=p.getX(v)*k.x,y=p.getY(v)*k.y,z=p.getZ(v)*k.z,[cx,cz]=centre(y),s=(y-low)/(high-low),dx=x-cx,dz=z-cz,r=Math.max(.004,Math.hypot(dx,dz)),a=Math.atan2(dz,dx)
  const cell=Math.pow(Math.abs(Math.sin(s*Math.PI*5)),.42),post=Math.pow(Math.abs(Math.cos(a*2.5)),.30),ends=clip(Math.min(s,1-s)*13),want=mix(.050,.057,clip(1-s*2.2))+(fore?0:.004),R=Math.max(r+.010,mix(r+.016,want,.80))+.010*cell*post*ends-.006*(1-ends)
  const nx=dx/r,nz=dz/r;at.set([(cx+nx*R)/k.x,y/k.y,(cz+nz*R)/k.z],3*i);up.set([nx,n.getY(v)*.15,nz],3*i);turns.set([a,s,r],3*i)
 })
 g.setAttribute('position',new T.BufferAttribute(at,3));g.setAttribute('turns',new T.BufferAttribute(turns,3))
 for(const name of ['skinIndex','skinWeight']){const from=skin.getAttribute(name),a=from.clone() as T.BufferAttribute,out=new T.BufferAttribute(new (a.array.constructor as Float32ArrayConstructor)(list.length*4),4,from.normalized);list.forEach((v,i)=>{for(let q=0;q<4;q++)out.setComponent(i,q,from.getComponent(v,q))});g.setAttribute(name,out)}
 g.setIndex(faces);g.setAttribute('normal',new T.BufferAttribute(up,3));g.computeVertexNormals()
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.74,side:T.DoubleSide,sheen:.35,sheenRoughness:.5,sheenColor:new T.Color(.07,.08,.12)})
 m.onBeforeCompile=s=>{
  s.vertexShader='attribute vec3 turns;varying vec3 turn_;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n turn_=turns;')
  s.fragmentShader='varying vec3 turn_;float strap_;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   if(turn_.y<0.||turn_.y>1.)discard;
   // Seams between the cells, a bound edge at both ends, three wide straps.
   float row_=abs(sin(turn_.y*15.708)),col_=abs(cos(turn_.x*2.5)),seam_=smoothstep(.0,.20,row_)*smoothstep(.0,.16,col_),edge_=step(min(turn_.y,1.-turn_.y),.030);
   float at_=min(min(abs(turn_.y-.16),abs(turn_.y-.52)),abs(turn_.y-.87));strap_=(1.-smoothstep(.050,.056,at_))*(1.-edge_);
   vec3 base_=mix(vec3(${cloth.join(',')})*(.45+.75*seam_),vec3(.19,.20,.21),edge_);
   // Rime: the cold comes through where the cells are.
   base_+=vec3(.040,.048,.058)*seam_*(1.-edge_)*smoothstep(.35,1.,row_)*(.6+.4*sin(turn_.x*37.)*sin(turn_.y*210.));
   diffuseColor.rgb=mix(base_,vec3(${strap.join(',')})*(1.+.5*smoothstep(.042,.050,at_)),strap_);`)
 }
 m.customProgramCacheKey=()=>'yard-iceboot'
 const mesh=new T.SkinnedMesh(g,m);mesh.name='ice boot';mesh.position.copy(h.position);mesh.quaternion.copy(h.quaternion);mesh.scale.copy(h.scale);mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;mesh.bind(l.skeleton,h.bindMatrix);h.parent!.add(mesh);void V
 return {mesh,dispose(){mesh.removeFromParent();g.dispose();m.dispose()}}
}
