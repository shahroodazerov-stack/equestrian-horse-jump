// Ice boots, as a groom puts them on after a class: a padded sleeve from below
// the knee over the fetlock, cells of ice inside it, and three straps that
// close on the outside. They hang on the joints of this very horse, so they
// stay on the leg whatever the leg does.
import * as T from 'three'
import {V,clip,mix} from '../../mesh'
import {landmarks} from '../../anatomy'
import type {Loose} from '../loose'

const cloth=[.0060,.0078,.0165],strap=[.0048,.0048,.0055]
export type Iced=ReturnType<typeof iceBoots>
export function iceBoots(l:Loose){
 const all=[0,1,2,3].map(leg=>boot(l,leg)).filter(q=>!!q),shown=(on:boolean)=>{for(const q of all)q.mesh.visible=on}
 shown(false)
 return {show:shown,dispose(){for(const q of all)q.dispose()}}
}
function boot(l:Loose,leg:number){
 const h=l.horse,skin=h.geometry,p=skin.getAttribute('position'),k=h.scale,joints=landmarks(leg),knee=joints[2].y,ankle=joints[3].y,side=leg<2?-1:1,fore=leg%2===1
 // From two fingers below the knee, or the point of the hock, to the middle of the pastern.
 const high=knee-(fore?.050:.075),low=ankle-.052,more=.02,near:[x:number,y:number,z:number,v:number][]=[]
 for(let v=0;v<p.count;v++){const x=p.getX(v)*k.x,y=p.getY(v)*k.y,z=p.getZ(v)*k.z;if(y>low-more&&y<high+more&&z*side>0&&x>0===fore)near.push([x,y,z,v])}
 if(near.length<12)return
 // The middle of the leg and how thick it is at each height. The sleeve is a
 // tube of its own round that, so it is as smooth as padding is.
 const rows=54,cols=36,line=Array.from({length:rows+1},(_,i)=>{
  const y=mix(high,low,i/rows);let w=0,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,cx=0,cz=0
  for(const [x,Y,z] of near){const q=Math.exp(-(((Y-y)/.016)**2));if(q<.05)continue;w+=q;x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);cx+=q*x;cz+=q*z}
  return w?{x:(x0+x1)/2*.7+cx/w*.3,z:(z0+z1)/2*.7+cz/w*.3,r:Math.max(x1-x0,z1-z0)/2}:undefined
 }),known=line.filter(q=>!!q);if(!known.length)return
 const all=line.map((q,i)=>q??known[Math.min(known.length-1,Math.round(i/rows*(known.length-1)))]),smooth=all.map((_,i)=>{let w=0,x=0,z=0,r=0;for(let j=0;j<=rows;j++){const q=Math.exp(-(((i-j)/5)**2));w+=q;x+=q*all[j].x;z+=q*all[j].z;r+=q*all[j].r}return {x:x/w,z:z/w,r:r/w}})
 const count=(rows+1)*(cols+1),at=new Float32Array(count*3),turns=new Float32Array(count*3),faces:number[]=[],index=skin.getAttribute('skinIndex'),weight=skin.getAttribute('skinWeight'),I=new Uint16Array(count*4),W=new Float32Array(count*4)
 for(let i=0;i<=rows;i++){
  // Which joints carry this height: the same all the way round, so that nothing twists.
  const y=mix(high,low,i/rows),s=1-i/rows,joint=new Map<number,number>();for(const [,Y,,v] of near){const q=Math.exp(-(((Y-y)/.012)**2));if(q>.02)for(let n=0;n<4;n++){const w=weight.getComponent(v,n);if(w>0){const b=index.getComponent(v,n);joint.set(b,(joint.get(b)??0)+q*w)}}}
  const top=[...joint].sort((a,b)=>b[1]-a[1]).slice(0,4),sum=top.reduce((q,[,w])=>q+w,0)||1,{x,z,r}=smooth[i],ends=clip(Math.min(s,1-s)*16),pad=Math.max(r+.013,.054+.007*clip(1-s*2.4))
  for(let j=0;j<=cols;j++){
   const n=i*(cols+1)+j,a=j/cols*2*Math.PI,cell=Math.pow(Math.abs(Math.sin(s*Math.PI*5)),.5)*Math.pow(Math.abs(Math.cos(a*2)),.35),held=[.16,.52,.87].some(q=>Math.abs(s-q)<.052)?.35:1,R=pad+.0085*cell*ends*held-.007*(1-ends)
   at.set([(x+Math.cos(a)*R)/k.x,(y+.004*Math.sin(a*2+leg)*(1-ends))/k.y,(z+Math.sin(a)*R)/k.z],3*n);turns.set([a,s,R],3*n);top.forEach(([b,w],q)=>{I[4*n+q]=b;W[4*n+q]=w/sum})
   if(i<rows&&j<cols)faces.push(n,n+1,n+cols+1,n+1,n+cols+2,n+cols+1)
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(at,3));g.setAttribute('turns',new T.BufferAttribute(turns,3));g.setAttribute('skinIndex',new T.BufferAttribute(I,4));g.setAttribute('skinWeight',new T.BufferAttribute(W,4));g.setIndex(faces);g.computeVertexNormals()
 // The seam of the tube is closed: its first and its last column share a normal.
 {const n=g.getAttribute('normal'),q=V();for(let i=0;i<=rows;i++){const a=i*(cols+1),b=a+cols;q.set(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,q.x,q.y,q.z);n.setXYZ(b,q.x,q.y,q.z)}}
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.74,side:T.DoubleSide,sheen:.18,sheenRoughness:.5,sheenColor:new T.Color(.05,.06,.09)})
 m.onBeforeCompile=s=>{
  s.vertexShader='attribute vec3 turns;varying vec3 turn_;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n turn_=turns;')
  s.fragmentShader='varying vec3 turn_;float strap_;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   // Seams between the cells, a bound edge at both ends, three wide straps.
   float row_=abs(sin(turn_.y*15.708)),col_=abs(cos(turn_.x*2.)),seam_=smoothstep(.0,.20,row_)*smoothstep(.0,.16,col_),edge_=step(min(turn_.y,1.-turn_.y),.030);
   float at_=min(min(abs(turn_.y-.16),abs(turn_.y-.52)),abs(turn_.y-.87));strap_=(1.-smoothstep(.050,.056,at_))*(1.-edge_);
   vec3 base_=mix(vec3(${cloth.join(',')})*(.45+.75*seam_),vec3(.115,.120,.125),edge_);
   // Rime: the cold comes through where the cells are.
   base_+=vec3(.0100,.0125,.0155)*seam_*(1.-edge_)*smoothstep(.45,1.,row_);
   diffuseColor.rgb=mix(base_,vec3(${strap.join(',')})*(1.+.5*smoothstep(.042,.050,at_)),strap_);`)
 }
 m.customProgramCacheKey=()=>'yard-iceboot'
 const mesh=new T.SkinnedMesh(g,m);mesh.name='ice boot';mesh.position.copy(h.position);mesh.quaternion.copy(h.quaternion);mesh.scale.copy(h.scale);mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;mesh.bind(l.skeleton,h.bindMatrix);h.parent!.add(mesh)
 return {mesh,dispose(){mesh.removeFromParent();g.dispose();m.dispose()}}
}
