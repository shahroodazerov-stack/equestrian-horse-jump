// The leather that holds the iron: two layers with a row of stitches at each edge. It lies flat on
// the flap at the top, makes a quarter turn on the way down and goes round the bar of the iron.
import * as T from 'three'
import {hides} from '../keeper'
import {sewn} from './leather'
const {max,min,cos,sin}=Math,ramp=(x:number,a:number,b:number)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)},clamp=(x:number)=>min(1,max(0,x))
const HALF=.0125,THICK=.0021
// Across the strap: where, how far out of the middle, which way it faces, how far from the edge, how open.
const across:[number,number,number,number,number,number][]=[
 [-1,.8,-.2,1,0,1],[-.92,1,0,1,.0010,1],[-.5,1.04,0,1,.0062,1],[.5,1.04,0,1,.0062,1],[.92,1,0,1,.0010,1],[1,.8,.2,1,0,1],
 [1,.8,1,.2,.0004,.8],[1,.06,1,0,.0001,.2],[1,-.06,1,0,.0001,.2],[1,-.8,1,-.2,.0004,.8],
 [1,-.8,.2,-1,0,.7],[.92,-1,0,-1,.0010,.7],[-.92,-1,0,-1,.0010,.7],[-1,-.8,-.2,-1,0,.7],
 [-1,-.8,-1,-.2,.0004,.8],[-1,-.06,-1,0,.0001,.2],[-1,.06,-1,0,.0001,.2],[-1,.8,-1,.2,.0004,.8]]
const rows=[0,.08,.17,.26,.36,.46,.56,.65,.73,.80,.86,.91,.945,.965,.978,.987,.993,.997,1],leathers=new Map<string,T.Material>()
const leather=(kind:string)=>{
 if(!leathers.has(kind)){const h=hides[kind],m=sewn(new T.Color().setRGB(...h.tone),new T.Color().setRGB(...h.seam));m.userData.kept=true;leathers.set(kind,m)}
 return leathers.get(kind)!
}
export function stirrupLeather(root:T.Object3D,kind:string,links:number){
 const n=across.length,m=rows.length,position=new Float32Array(n*m*3),normal=new Float32Array(n*m*3),color=new Float32Array(n*m*4),uv=new Float32Array(n*m*2),run=new Float32Array(n*m*2),index:number[]=[]
 for(let i=0;i<m;i++)for(let j=0;j<n;j++){
  const [x,y,,,edge,open]=across[j],k=i*n+j,way=rows[i]*.55
  color.set([edge*10,1,open*.95,.5],k*4);uv.set([x*HALF+(y<0?.04:0),way],k*2);run.set([(way+.001)/4,0],k*2)
  if(i&&![5,9,13,17].includes(j)){const a=k-n,b=a+1,c=k+1;index.push(a,b,k,b,c,k)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(position,3));g.setAttribute('normal',new T.BufferAttribute(normal,3));g.setAttribute('color',new T.BufferAttribute(color,4));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('uv1',new T.BufferAttribute(run,2));g.setIndex(index)
 const mesh=new T.Mesh(g,leather(kind));mesh.name='Leather';mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;root.add(mesh)
 const at=Array.from({length:links},()=>new T.Vector3()),line=new T.CatmullRomCurve3(at,false,'centripetal'),p=new T.Vector3(),along=new T.Vector3(),out=new T.Vector3(),wide=new T.Vector3(),ahead=new T.Vector3(),q=new T.Vector3()
 // side: which way is away from the horse. iron: how the iron is turned, if the strap hangs in it.
 return {mesh,at,lay(side:number,iron?:T.Quaternion){
  if(iron)ahead.set(1,0,0).applyQuaternion(iron)
  for(let i=0;i<m;i++){
   const u=rows[i];line.getPoint(u,p);line.getTangent(min(u,.985),along)
   out.set(0,0,side);out.addScaledVector(along,-out.dot(along)).normalize()
   if(iron){const t=ramp(u,.45,.93)*Math.PI/2;q.copy(ahead).addScaledVector(along,-ahead.dot(along)).addScaledVector(out,-ahead.dot(out)+ahead.dot(along)*out.dot(along)).normalize();out.multiplyScalar(cos(t)).addScaledVector(q,sin(t))}
   wide.crossVectors(along,out).normalize()
   // Round the bar and up again: the end of the strap is a loop.
   const d=(u-.987)/.013,round=iron?d>0?.0071*Math.sqrt(max(0,1-d*d)):THICK+(.0071-THICK)*ramp(u,.94,.987):THICK,w=HALF
   for(let j=0;j<n;j++){
    const [x,y,nx,ny]=across[j],k=(i*n+j)*3,far=y*round
    position[k]=p.x+wide.x*x*w+out.x*far;position[k+1]=p.y+wide.y*x*w+out.y*far;position[k+2]=p.z+wide.z*x*w+out.z*far
    const l=1/Math.hypot(nx,ny);normal[k]=(wide.x*nx+out.x*ny)*l;normal[k+1]=(wide.y*nx+out.y*ny)*l;normal[k+2]=(wide.z*nx+out.z*ny)*l
   }
  }
  g.attributes.position.needsUpdate=true;g.attributes.normal.needsUpdate=true
 }}
}
