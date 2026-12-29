// The leather that holds the iron: two layers with a row of stitches at each edge. It lies flat on
// the flap at the top, makes a quarter turn on the way down and goes round the bar of the iron.
import * as T from 'three'
import {hides} from '../keeper'
import {sewn} from './leather'
import {engineLeather} from '../engine/stirrup-leather'
const {max,min,cos,sin}=Math,ramp=(x:number,a:number,b:number)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)},clamp=(x:number)=>min(1,max(0,x))
const HALF=.0125,THICK=.0021
// The engine lays it (engine/anim/stirrup_leather.cpp, with the same table and rows), and without that this file does.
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
// The same curve as T.CatmullRomCurve3 draws, centripetal. That one works out its whole piece again for every place asked for, and
// here fifty-seven are asked for between the same few points.
function through(points:readonly T.Vector3[]){
 const pieces=points.length-1,c=new Float64Array(12*pieces),before=new T.Vector3(),after=new T.Vector3(),last=points.length-1
 return {
  fit(){
   before.subVectors(points[0],points[1]).add(points[0]);after.subVectors(points[last],points[last-1]).add(points[last])
   for(let i=0;i<pieces;i++){
    const a=i?points[i-1]:before,b=points[i],d=points[i+1],e=i+2<=last?points[i+2]:after
    let t0=Math.pow(a.distanceToSquared(b),.25),t1=Math.pow(b.distanceToSquared(d),.25),t2=Math.pow(d.distanceToSquared(e),.25)
    if(t1<1e-4)t1=1;if(t0<1e-4)t0=t1;if(t2<1e-4)t2=t1
    for(let k=0;k<3;k++){
     const w=a.getComponent(k),x=b.getComponent(k),y=d.getComponent(k),z=e.getComponent(k),o=12*i+4*k
     const m=((x-w)/t0-(y-w)/(t0+t1)+(y-x)/t1)*t1,n=((y-x)/t1-(z-x)/(t1+t2)+(z-y)/t2)*t1
     c[o]=x;c[o+1]=m;c[o+2]=-3*x+3*y-2*m-n;c[o+3]=2*x-2*y+m+n
    }
   }
  },
  at(u:number,to:T.Vector3){
   const p=pieces*u,i=min(pieces-1,Math.floor(p)),t=p-i,t2=t*t,t3=t2*t,o=12*i
   return to.set(c[o]+c[o+1]*t+c[o+2]*t2+c[o+3]*t3,c[o+4]+c[o+5]*t+c[o+6]*t2+c[o+7]*t3,c[o+8]+c[o+9]*t+c[o+10]*t2+c[o+11]*t3)
  }
 }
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
 const at=Array.from({length:links},()=>new T.Vector3()),line=through(at),p=new T.Vector3(),along=new T.Vector3(),out=new T.Vector3(),wide=new T.Vector3(),ahead=new T.Vector3(),before=new T.Vector3(),q=new T.Vector3()
 const own=engineLeather(links,g)
 // side: which way is away from the horse. iron: how the iron is turned, if the strap hangs in it.
 return {mesh,at,lay(side:number,iron?:T.Quaternion){
  if(own){own.lay(at,side,iron);return}
  line.fit();if(iron)ahead.set(1,0,0).applyQuaternion(iron)
  for(let i=0;i<m;i++){
   const u=rows[i];line.at(u,p);line.at(max(0,min(u,.985)-.0001),before);line.at(min(1,min(u,.985)+.0001),along).sub(before).normalize()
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
