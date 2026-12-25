// Water that has run down him gathers where it cannot run on, along the line of his belly, at the elbows and under the jaw. A drop
// swells there, lets go and falls into the grass.
import * as T from 'three'
import {V,rand} from '../../mesh'
import type {Loose} from '../loose'

const many=22,{min,max}=Math
export function drips(l:Loose){
 const g=new T.SphereGeometry(1,7,6),m=new T.MeshStandardMaterial({color:0xaeb8c0,roughness:.06,metalness:.0,envMapIntensity:1.6,transparent:true,opacity:.86}),mesh=new T.InstancedMesh(g,m,many),r=rand(907+l.who.seed),o=new T.Object3D(),p=V(),body=new T.Matrix4()
 // On the standing horse: the keel of the belly from the girth to the flank, and the two elbows.
 const from=Array.from({length:many},(_,i)=>{const x=i<17?-.42+.82*r():.44+.05*r(),z=i<17?.11*(r()-.5):(r()<.5?-1:1)*(.15+.02*r()),u=(x+.42)/.82;return {p:V(x,i<17?.985-.075*Math.sin(Math.PI*min(1,max(0,.25+.62*u)))+.10*max(0,.25-u):.93,z),every:1.6+3.4*r(),late:9*r(),big:.0030+.0022*r()}})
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
