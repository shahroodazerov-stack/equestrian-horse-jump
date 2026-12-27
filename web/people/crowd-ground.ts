// Where a person can stand on a cross-country course, whoever wanted to put them
// there: on dry ground as it is drawn and not as the horse feels it, no steeper than
// a slope one waits on, and not inside a hedge, a stone or a house.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {inWater,riverOf,waterAt} from '../../content/country'
import {claimed} from '../nature/claimed'
import {heightOn} from '../wild-relief'

const {abs,ceil,cos,floor,hypot,max,min,sin}=Math
// On a strand every wave sends a sheet of water up the sand, most of them to half a metre above the sea.
export const washed=.45
// The bed of a river lies deeper than the ground of the simulation says.
export const dry=(c:Course,x:number,v:number,over=riverOf(c)?.l.strand?washed:.10)=>heightOn(c,x,v)>=(waterAt(c,x,v)??-99)+over
export const steep=(c:Course,x:number,v:number)=>max(abs(heightOn(c,x+.5,v)-heightOn(c,x-.5,v)),abs(heightOn(c,x,v+.5)-heightOn(c,x,v-.5)))
// Shoes are a hand's breadth away from the place itself, and one steps back from the edge.
export const firm=(c:Course,x:number,v:number)=>!inWater(c,x,v)&&!claimed(c,x,v)&&dry(c,x,v)&&dry(c,x+.35,v)&&dry(c,x-.35,v)&&dry(c,x,v+.35)&&dry(c,x,v-.35)&&steep(c,x,v)<.45

export type Solid=(x:number,z:number,r?:number)=>boolean
const cell=.3
// Everything between the knee and the hat that is built, planted as a hedge or lies there as
// a stone, on a grid of 30 cm. Anything whose top is over the head counts as a roof only when
// there is a wall below, so a gate one walks through stays open.
export function solids(c:Course,root:T.Object3D):Solid{
 const full=new Set<number>(),key=(i:number,j:number)=>(i+32768)*65536+j+32768,A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),m=new T.Matrix4()
 const face=()=>{
  const low=min(A.y,B.y,C.y),high=max(A.y,B.y,C.y),X=(A.x+B.x+C.x)/3,Z=(A.z+B.z+C.z)/3,y=heightOn(c,X,-Z);if(high<y+.25||low>y+1.75)return
  const n=min(60,max(1,ceil(max(hypot(A.x-B.x,A.z-B.z),hypot(B.x-C.x,B.z-C.z),hypot(C.x-A.x,C.z-A.z))/(cell*.7))))
  for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){const a=i/n,b=j/n,d=1-a-b,h=A.y*a+B.y*b+C.y*d;if(h>y+.25&&h<y+1.75)full.add(key(floor((A.x*a+B.x*b+C.x*d)/cell),floor((A.z*a+B.z*b+C.z*d)/cell)))}
 }
 root.updateWorldMatrix(true,true)
 root.traverse(o=>{
  if(!(o instanceof T.Mesh)||!/^(Landmark|Fence dressing|Park ·|Stones )/.test(o.name)||/afar/.test(o.name))return
  const p=o.geometry.getAttribute('position'),index=o.geometry.index,n=index?.count??p.count
  if(o instanceof T.InstancedMesh){
   // A stone is as good as its box.
   o.geometry.computeBoundingSphere();const b=o.geometry.boundingSphere!
   for(let k=0;k<o.count;k++){o.getMatrixAt(k,m);m.premultiply(o.matrixWorld);A.copy(b.center).applyMatrix4(m);const r=b.radius*m.getMaxScaleOnAxis()*.8,y=heightOn(c,A.x,-A.z);if(A.y+r*.7<y+.25||r>14)continue;for(let i=floor((A.x-r)/cell);i<=floor((A.x+r)/cell);i++)for(let j=floor((A.z-r)/cell);j<=floor((A.z+r)/cell);j++)if(hypot((i+.5)*cell-A.x,(j+.5)*cell-A.z)<r)full.add(key(i,j))}
   return
  }
  for(let i=0;i<n;i+=3){const at=(k:number)=>index?index.getX(i+k):i+k;A.fromBufferAttribute(p,at(0)).applyMatrix4(o.matrixWorld);B.fromBufferAttribute(p,at(1)).applyMatrix4(o.matrixWorld);C.fromBufferAttribute(p,at(2)).applyMatrix4(o.matrixWorld);face()}
 })
 return (x,z,r=.28)=>{const a=ceil(r/cell),i0=floor(x/cell),j0=floor(z/cell);for(let i=i0-a;i<=i0+a;i++)for(let j=j0-a;j<=j0+a;j++)if(full.has(key(i,j))&&hypot((i+.5)*cell-x,(j+.5)*cell-z)<r+.1)return true;return false}
}
// Everybody whom somebody else has placed, without those who would stand where nobody can. Whoever has the waves of the
// sea at his feet steps back up the beach, away from what he looks at, to where nobody stands already and no horse comes (`open`).
export function onTheirFeet<P extends {x:number,z:number,y:number,yaw?:number,stand?:boolean}>(c:Course,people:P[],solid?:Solid,open=(_x:number,_z:number)=>true):P[]{
 const shore=!!riverOf(c)?.l.strand,left:P[]=[]
 const free=(x:number,z:number)=>!left.some(q=>abs(q.x-x)<.5&&abs(q.z-z)<.5&&hypot(q.x-x,q.z-z)<.5)&&!solid?.(x,z,.28)
 const goes=(p:P)=>firm(c,p.x,-p.z)&&(p.stand===false||p.stand===undefined||abs(p.y-heightOn(c,p.x,-p.z))>.6||!solid?.(p.x,p.z,.16))
 for(const p of people)if(goes(p))left.push(p)
 if(shore)for(const p of people)if(p.stand&&p.yaw!==undefined&&!dry(c,p.x,-p.z)&&dry(c,p.x,-p.z,.10)){
  for(let k=.5;k<16;k+=.5){const x=p.x-sin(p.yaw)*k,z=p.z-cos(p.yaw)*k;if(firm(c,x,-z)&&open(x,z)&&free(x,z)){left.push({...p,x,z,y:p.y-heightOn(c,p.x,-p.z)+heightOn(c,x,-z)});break}}
 }
 return left
}
