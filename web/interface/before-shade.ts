// What hangs behind the two pairs of the page before a ride, like the dark cloth of a photographer.
// It takes the light off the ring and the stands, so that the pairs and the letters stand out from
// them, in a bright noon as well, and each side has a breath of the colour of its rider. The pairs
// keep all of their light. It stands in the ring itself, so nothing has to be cut out.
import * as T from 'three'
import type {Stand} from './before-view'
const {tan,PI,hypot}=Math
const across=12,down=6
export function shade(e:Stand,aspect:number,back:number,white:number,left:string,right?:string){
 const h=2*tan(e.fov*PI/360)*back*1.16,w=h*aspect,g=new T.PlaneGeometry(w,h,across,down),n=g.getAttribute('position').count,col=new Float32Array(4*n)
 const night=new T.Color('#0a0c12'),a=new T.Color(left),b=new T.Color(right??'#0a0c12'),c=new T.Color()
 for(let i=0;i<n;i++){
  const x=(i%(across+1))/across,y=1-Math.floor(i/(across+1))/down,l=Math.max(0,1-x/.46)**1.4,r=right?Math.max(0,1-(1-x)/.46)**1.4:0
  // Darkest where the letters stand: along the upper edge, and below.
  c.copy(night).lerp(a,l).lerp(b,r).multiplyScalar(white*.2);col.set([c.r,c.g,c.b,.895+.06*Math.max(0,y-.6)/.4+.055*Math.max(0,.4-y)/.4],4*i)
 }
 g.setAttribute('color',new T.BufferAttribute(col,4))
 const m=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,fog:false,side:T.DoubleSide}),mesh=new T.Mesh(g,m)
 const d=e.to.map((v,i)=>v-e.at[i]),k=hypot(...d)
 mesh.position.set(e.at[0]+d[0]/k*back,e.at[1]+d[1]/k*back,e.at[2]+d[2]/k*back);mesh.lookAt(...e.at)
 mesh.name='Shade behind the pairs';mesh.renderOrder=6;mesh.castShadow=mesh.receiveShadow=false
 return {mesh,dispose(){mesh.removeFromParent();g.dispose();m.dispose()}}
}
