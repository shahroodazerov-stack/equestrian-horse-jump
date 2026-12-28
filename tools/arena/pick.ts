// What stands at a point of a picture of the workbench: the names of whatever the line of sight goes through, the nearest first.
import {InstancedMesh,Mesh,Raycaster,Vector2,type Camera,type Material,type Object3D,type Scene} from 'three'
export function pick(sc:Scene,lens:Camera,x:number,y:number){
 const ray=new Raycaster(),out:string[]=[];ray.setFromCamera(new Vector2(2*x-1,1-2*y),lens);ray.far=2000
 sc.traverseVisible(o=>{
  if(!(o instanceof Mesh)&&!(o instanceof InstancedMesh))return
  try{const h=ray.intersectObject(o,false)[0];if(h){let way='',p:Object3D|null=o;while(p&&p!==sc){way=(p.name||'·')+'/'+way;p=p.parent}out.push(h.distance.toFixed(1).padStart(7)+' m  '+way+'  '+(o.material as Material).name+'  '+h.point.toArray().map(v=>v.toFixed(1)))}}catch{/* no corners of its own */}
 })
 return out.sort((a,b)=>parseFloat(a)-parseFloat(b)).slice(0,6)
}
