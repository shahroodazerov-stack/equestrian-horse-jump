// Water that has run down him gathers where it cannot run on, along the line of his belly, at the elbows and under the jaw. A drop
// swells there, lets go and falls into the grass.
import * as T from 'three'
import {V,rand} from '../../mesh'
import type {Loose} from '../loose'

const many=22,{min,max}=Math
export function drips(l:Loose){
 const g=new T.SphereGeometry(1,7,6),m=new T.MeshStandardMaterial({color:0xdfe6ea,roughness:.05,metalness:.0,envMapIntensity:2.4,emissive:0x8e989c,emissiveIntensity:.18,transparent:true,opacity:.92}),mesh=new T.InstancedMesh(g,m,many),r=rand(907+l.who.seed),o=new T.Object3D(),p=V(),body=new T.Matrix4()
 // On the standing horse: the keel of the belly from the girth to the flank, and the two elbows. How low he hangs there his own skin says.
 const skin=(l.root.getObjectByName('Thalia') as T.Mesh|undefined)?.geometry.attributes,at=(skin?.rest??skin?.position) as T.BufferAttribute|undefined,keel=new Float32Array(24).fill(9)
 if(at)for(let i=0;i<at.count;i++){const x=at.getX(i),y=at.getY(i);if(x<-.46||x>.42||y<.75||y>1.15||Math.abs(at.getZ(i))>.09)continue;const k=min(23,max(0,Math.floor((x+.46)/.88*24)));keel[k]=min(keel[k],y)}
 const under=(x:number)=>{const y=keel[min(23,max(0,Math.floor((x+.46)/.88*24)))];return y<2?y:.95}
 // He is not a gutter. It runs together in three or four places, where a fold or a whorl leads it, and drips there quickly. Elsewhere there is one now and then.
 const nests=[-.31,.24,-.06,.36].map(x=>x+.07*(r()-.5))
 const from=Array.from({length:many},(_,i)=>{const nest=nests[Math.floor(r()*r()*nests.length)],x=i<17?i<13?max(-.42,min(.40,nest+.055*(r()+r()-1))):-.42+.82*r():.44+.05*r(),z=i<17?.11*(r()-.5):(r()<.5?-1:1)*(.15+.02*r());return {p:V(x,i<17?under(x)-.004:.93,i<17?z*.4:z),every:i<13?.7+2.2*r()*r()+.5*Math.abs(i%3):3+7*r(),late:9*r(),big:.0018+.0052*r()**2.4}})
 mesh.name='Drops under him';mesh.frustumCulled=false;mesh.castShadow=false
 return {
  mesh,
  // `floor` is the height of the grass under him, `sec` the clock of the field.
  step(sec:number,floor:number){
   if(!mesh.parent)l.root.parent?.add(mesh);const seen=l.root.visible;mesh.visible=seen;if(!seen)return
   body.copy(l.root.matrix).multiply(l.body.matrix)
   from.forEach((d,i)=>{const t=(sec+d.late)%d.every,hangs=d.every-.42,fall=t-hangs;p.copy(d.p).applyMatrix4(body);const k=d.big*(fall<0?.35+.65*(t/hangs):1);if(fall>0)p.y=max(floor-.05,p.y-4.9*fall*fall);o.position.copy(p);o.scale.set(k*.8,k*(fall>0?1.5+5*fall:1.45),k*.8);o.updateMatrix();mesh.setMatrixAt(i,o.matrix)})
   mesh.instanceMatrix.needsUpdate=true
  },
  dispose(){mesh.removeFromParent();mesh.dispose();g.dispose();m.dispose()}
 }
}
