import {standardArms} from './standards'
import {luminaires,hallRoof} from './palexpo'
import {palaisGlass,vaultGlass} from './glass-roof'
import {cross,nave} from './arena/palais-form'
import {forge,roofIron} from './arena/palais-iron'
import {lunette,palaisArcade} from './grand-palais'
import {passage,wayIn} from './passage'
import {glazing} from './glazing'
import * as T from 'three'
import {stops} from '../content/circuit'
import {group,box,bake,mesh} from './mesh'
const {sin,cos,PI}=Math
const stone=0xc5bba3,ink=0x222e36

function winterGarden(root:T.Group,glass:boolean,low:boolean){
 const panes=group(root)
 if(glass)vaultGlass(panes,low)
 else hallRoof(root)
 const high=glass?nave.eave:26
 for(const j of [-1,1]){
  // Beside the great window of the crossing the outer wall stops at the gallery.
  if(glass){const x=j*(nave.half+3.4),e=nave.length/2;box(root,stone,x,5.1,nave.z,1,10.2,2*cross.pier);for(const s of [-1,1]){const l=e-cross.pier;box(root,stone,x,high/2,nave.z+s*(cross.pier+l/2),1,high,l)}box(root,stone,0,high/2,nave.z+j*e,2*nave.half+6.8,high,1)}
  else{box(root,ink,j*68,high/2,0,1,high,166);box(root,ink,0,high/2,j*83,136,high,1)}
  if(glass)lunette(root,panes,j,low)
 }
 if(glass){
  // Keep the glazing out of the opaque shell bake. Otherwise the
  // second merge strips the transparent material and blocks the sky.
  root.parent!.add(panes)
  panes.name='Vault glazing'
  bake(panes,true)
  for(const child of panes.children)if(child instanceof T.Mesh){
   child.material=palaisGlass();child.castShadow=child.receiveShadow=false
  }

 }
}
export function architecture(sc:T.Scene,site:number,night:boolean,entry=-30,low=false){
 const {scene,trim,gold}=stops[site],root=group(sc)
 // Keep luminous diffusers separate from the vertex-lit structural meshes.
 const lamps=group(sc)
 if(scene==='hall')luminaires(sc,lamps)
 root.name=stops[site].name
 const glass=scene==='glass',hall=scene==='hall'
 if(glass||hall)winterGarden(root,glass,low)
 for(let side=0;side<4;side++){
  const long=!!(side%2),w=long?60:45,d=long?45:60,a=side*PI/2
  const g=group(root,-d*sin(a),0,-d*cos(a));g.rotation.y=a
  // In the open the forecourt of the place stands here: web/arena/forecourt.ts.
  if(glass){
   palaisArcade(root,side,low)
  }else if(hall)standardArms(g,side)
  if(side===2)glass||hall?passage(g,entry,trim,gold,['iron','villa','royal','alpine'].includes(scene)):wayIn(g,entry,site)
 }
 glazing(sc,root,night,glass||hall)
 // The Palais is seen from one end to the other, so small pieces of it only cost calls.
 bake(root,true,glass?95:44)
 root.userData.galleryShell=true
 for(const o of root.children)if(o instanceof T.Mesh)o.castShadow=o.receiveShadow=false
 // The ribs are drawn elsewhere (web/arena/paris.ts). Here they only throw their
 // shadow on walls and stands, and stands.ts takes them out once that is done.
 if(glass){const iron=mesh(root,forge(roofIron(true)),0xffffff);iron.geometry.setAttribute('color',new T.BufferAttribute(new Float32Array(3*iron.geometry.attributes.position.count),3));iron.castShadow=iron.receiveShadow=false;iron.userData.shadeOnly=true}
 return root
}
