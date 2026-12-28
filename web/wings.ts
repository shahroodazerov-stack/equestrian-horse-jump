// The flags of the open country and of the practice ring. What carries the poles of a show is in arena/fences.ts.
import * as T from 'three'
import {mesh,rod,V} from './mesh'
const ivory=0xfff8df,slate=0x253848
const {sin,PI}=Math

// The hoist stays between the two clips. The centre bellies out and
// the free corners turn at different points along a diagonal fold.
export function marker(p:T.Group,x:number,y:number,side:number){
 const red=side>0,n=6,w=red?.396:.332
 const dye=new T.Color(red?0xfa2c24:0xfffdf4),phase=.39*side+.43*sin(5*x+17*y)
 const pos:number[]=[],rgb:number[]=[],idx:number[]=[]
 for(const face of [-1,1]){
  for(let i=0;i<=n;i++){
   const k=pos.length/3,t=i/n,span=red?1-t:1,swell=sin(PI*t)
   const mid=y+.17-.023*t*t+(.012*swell+.004*t)*sin(7.7*t+phase)
   for(let j=0;j<(span?3:1);j++){
    const v=(1-j)*span,fold=sin(8.5*t+phase-.82*v)
    const z=(.023*swell+.016*t)*fold+.014*t*(1+v)+.012*swell*(1-v*v)
    pos.push(x+side*t*(w+.011*v),mid+.112*v,z)
    // Keep the folds readable under the stand roof. Each side catches
    // diffuse light on its own ridges. The double thickness at the clips
    // is darker and less translucent than the loose cloth.
    const ridge=.5+.5*face*fold
    const gain=i?.73+.49*ridge+.064*v:.61
    const sheen=red&&i?.038*ridge*ridge:0
    rgb.push(dye.r*gain,dye.g*gain+sheen,dye.b*gain+sheen)
   }
   if(i)for(let j=0;j<2;j++){
    const a=k-3+j,b=span?k+j:k
    const tri=[a,a+1,b]
    if(span)tri.push(b,a+1,b+1)
    idx.push(...(face*side===1?tri:tri.reverse()))
   }
  }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geometry.userData.preserveTint=true
 geometry.setIndex(idx);geometry.computeVertexNormals()
 mesh(p,geometry,0xffffff)
 // Spend the segments saved on the small clips on the centre fold.
 for(const v of [.065,.277])rod(p,slate,V(x,y+v-.01,0),V(x,y+v+.01,0),.04,.04,5)
 rod(p,ivory,V(x,y+.291,0),V(x,y+.335,0),.041,.019,7)
}
