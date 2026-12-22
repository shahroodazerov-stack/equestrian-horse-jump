import * as T from 'three'
import {sow} from './flora'
import {V,rand} from './mesh'

const {sin,cos}=Math
const planting=[
 // offset beyond long and short rails, clear stem, crown radius
 [4.7,7.7,3.74,2.65],[10.43,9.55,5.31,3.36],
 [8.82,3.32,2.86,2.21],[5.94,12.21,3.67,2.36]
]

// The north end has two intersecting slopes. The southern return
// has just one. Use the highest actual triangle under every trunk.
export function dates(sc:T.Scene,land:T.Group){
 land.updateWorldMatrix(true,true)
 const soil:T.Mesh[]=[]
 land.traverse(o=>{if(o instanceof T.Mesh&&o.name==='Grass bank')soil.push(o)})
 const shadows:{root:T.Vector3,cx:number,cy:number,cz:number,r:number}[]=[]
 const ray=new T.Raycaster()
 ray.ray.direction.set(0,-1,0)
 for(const side of [-1,1])for(const end of [-1,1]){
  const plants=rand(35811+side*2317+end*345)
  for(const [i,[u,v,h,r]] of planting.entries()){
   ray.ray.origin.set(side*(45+u),16,end*(60+v))
   const hit=ray.intersectObjects(soil,false)[0]
   if(!hit)continue
   const seed=40376+side*125+end*7871+1417*i
   const tall=h*(.91+.16*plants()),yaw=seed%6.28
   // The model has a clear stem of 4.24 m under a crown of 2.7 m.
   sow(sc,'date',hit.point,yaw,V(r/2.7,tall/4.24,r/2.7),['white','white'],.92+.14*plants())
   shadows.push({root:hit.point,cx:hit.point.x,cy:hit.point.y+tall,cz:hit.point.z,r})
   for(let j=0;j<8;j++){
    const a=j*2.4+plants(),d=.87+.176*j
    ray.ray.origin.copy(hit.point).setY(16)
    ray.ray.origin.x+=d*cos(a)
    ray.ray.origin.z+=d*sin(a)
    const floor=ray.intersectObjects(soil,false)[0]
    if(floor)sow(sc,j%3?'tall':'patch',floor.point,j*2.4+seed,j%3?.8+.5*plants():.9,j%3?['white','white']:['pink','apricot'],j%3?.55:1)
   }
  }
 }
 // Attenuate the closest lamp contribution on each return. The centre
 // of a crown falls away from the nearest source. The other banks
 // project far beyond the edge of the bank and leave a diffuse fill.
 for(const hill of soil){
  const {position:p,color}=hill.geometry.attributes
  const point=V()
  for(let i=0;i<p.count;i++){
   point.fromBufferAttribute(p,i).applyMatrix4(hill.matrixWorld)
   const u=Math.abs(point.x)-45,v=Math.abs(point.z)-60
   if(u<0||v<0)continue
   let shade=1
   for(const {root,cx,cy,cz,r} of shadows){
    const d=(point.x-root.x)**2+(point.z-root.z)**2
    if(d<86){
     const roots=.68*Math.exp(-d/1.52)
     const scale=(cy-point.y)/(21-cy)
     const cover=((point.x-cx-(cx-Math.sign(cx)*50)*scale)**2+
      (point.z-cz-(cz-Math.sign(cz)*57)*scale)**2)/(1.35*r*r)
     shade*=1-Math.max(roots,.33*Math.exp(-cover))
    }
   }
   color.setXYZ(i,color.getX(i)*shade,color.getY(i)*shade,color.getZ(i)*shade)
  }
 }
}
