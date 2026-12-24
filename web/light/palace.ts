// The hall in Paris after dark. The panes let nothing in any more, and lamps hang
// under the ribs. Light that comes from a hundred lamps has no ribs in its shade.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {lateUnderGlass} from './places'

// Along the nave every second rib carries four lamps: how far round the barrel, in
// degrees from the right-hand wall, and how far below the iron they hang.
const round=[50,75,105,130],below=2.6,radius=.42
export function palaceLamps(sc:T.Scene,c:Course,sun:T.DirectionalLight){
 if(!lateUnderGlass(c))return
 const panes=sc.getObjectByName('Vault glazing')
 panes?.traverse(o=>{if(o instanceof T.Mesh){const m=o.material as T.MeshBasicMaterial;m.color.multiplyScalar(.02);m.opacity=.97}})
 // Beside the dome the roof has gaps, and nothing may shine in there.
 sc.traverse(o=>{if(/^(Photographed sky|Cloud layer)$/.test(o instanceof T.Mesh&&(o.material as T.Material).name||o.name))o.visible=false})
 sc.background=new T.Color(.004,.005,.007)
 const far=sc.getObjectByName('Distant shadow') as T.DirectionalLight|undefined
 if(far)far.shadow.intensity=0
 sun.shadow.radius=7;sun.shadow.intensity=.78
 const g=new T.CylinderGeometry(radius,radius*.8,.34,18),shell=new T.MeshStandardMaterial({color:0x15171a,roughness:.6,metalness:.4}),face=new T.SphereGeometry(radius*.9,16,8,0,Math.PI*2,Math.PI/2,Math.PI/2).scale(1,.7,1).translate(0,-.16,0)
 const glow=new T.MeshBasicMaterial({color:new T.Color(15,14.6,13.6)}),spots:T.Matrix4[]=[]
 glow.userData.emitter=true
 for(let j=-9;j<=9;j+=2)for(const a of round){const q=a*Math.PI/180;spots.push(new T.Matrix4().makeTranslation(68*Math.cos(q),18+18*Math.sin(q)-below,j*8.2))}
 const all=[new T.InstancedMesh(g,shell,spots.length),new T.InstancedMesh(face,glow,spots.length)]
 all.forEach((m,k)=>{spots.forEach((s,i)=>m.setMatrixAt(i,s));m.name=k?'Lamp faces':'Lamp housings';m.userData.noShadow=true;m.frustumCulled=false;sc.add(m)})
 return {dispose(){for(const m of all){sc.remove(m);m.geometry.dispose();(m.material as T.Material).dispose();m.dispose()}}}
}
