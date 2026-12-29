// Cars on the field behind a show, as they are left there: three bodies (a small one, an estate or off-roader, a van),
// parked in rows by hand, none of them quite square to its neighbour. All of them together are one mesh.
import * as T from 'three'
import {lot} from '../lived'
import type {Stage} from './stage'
import {aside} from './yard'
import {vehicles,type Body} from './vehicles'

const {sin,cos,PI,floor}=Math
export type Parked={x:number,z:number,yaw:number,kind?:number,y?:number,tone?:number}
// Along the car from its tail to its nose, in metres: foot, belt, roof, half the width at the belt and at the roof.
type Rib=[x:number,foot:number,belt:number,top:number,wide:number,roof:number]
const shapes:readonly Rib[][]=[
 [[-1.98,.38,.80,.80,.74,.74],[-1.88,.28,.96,1.02,.84,.72],[-1.45,.22,.98,1.44,.87,.60],[-.35,.20,.96,1.50,.88,.62],[.42,.20,.93,1.38,.88,.61],[1.02,.20,.90,.95,.87,.72],[1.78,.24,.78,.80,.82,.74],[1.98,.36,.58,.60,.70,.64]],
 [[-2.30,.44,.92,.92,.82,.82],[-2.22,.32,1.08,1.16,.92,.80],[-1.85,.26,1.10,1.66,.95,.70],[-.40,.26,1.07,1.72,.96,.71],[.55,.26,1.04,1.60,.96,.70],[1.20,.26,1.02,1.08,.95,.80],[2.10,.30,.92,.94,.90,.82],[2.32,.42,.70,.72,.78,.72]],
 [[-2.55,.40,1.05,1.92,.92,.88],[-2.50,.30,1.10,2.02,.97,.90],[-1.0,.26,1.10,2.06,.98,.90],[.95,.26,1.10,2.02,.98,.88],[1.50,.26,1.12,1.86,.97,.84],[2.05,.28,1.08,1.14,.94,.80],[2.50,.34,.86,.88,.86,.78],[2.58,.42,.66,.68,.76,.70]]
]
// What stands on a field in the south of France, by share: white, black, the greys, then blue, red, green and sand.
const coats=[0xd9dad8,0x14161a,0x4b5055,0x8b9092,0xb9bcba,0x1c2b45,0x6e1a1c,0x23352b,0xa99a80,0x2f3338]
const share=[.20,.38,.55,.68,.78,.86,.90,.93,.96,1]
// Where a bonnet runs out into nothing or a hub is a point, a panel has a corner twice: such a triangle is left out.
const area=(a:readonly number[],b:readonly number[],c:readonly number[])=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];return (u[1]*v[2]-u[2]*v[1])**2+(u[2]*v[0]-u[0]*v[2])**2+(u[0]*v[1]-u[1]*v[0])**2}
// `real`: how many metres from the middle of the ring they are modelled ones (vehicles.ts). Farther out nobody sees more than a roof and glass.
const models:readonly (readonly Body[])[]=[['Hatchback','Sedan','Hatchback'],['SUV','Wagon','Offroad','SUV','Wagon'],['minivan']]
export function cars(s:Stage,all:readonly Parked[],y=0,real=130){
 const pick=(q:Parked,i:number)=>q.kind??[0,1,1,0,1,2,0,1][floor(lot([i,q.x,3])*8)],own=(q:Parked,i:number,kind:number)=>{const k=lot([i,q.z,5]);return q.tone??(kind===2&&k<.7?0xd9dad8:coats[share.findIndex(v=>k<v)])}
 const near=(q:Parked)=>!s.low&&Math.hypot(q.x,q.z)<real
 const made=vehicles(aside(s),all.flatMap((q,i)=>near(q)?[{kind:models[pick(q,i)][floor(lot([i,q.x,q.z])*models[pick(q,i)].length)],x:q.x,y:q.y??y,z:q.z,yaw:q.yaw+.05*(lot([i,1,1])-.5),paint:own(q,i,pick(q,i)),dust:.2+.5*lot([i,4,4]),far:true}]:[]),{low:s.low})
 const list=made?all.filter(q=>!near(q)):all;if(!list.length)return made
 const P:number[]=[],C:number[]=[],R:number[]=[],I:number[]=[],hue=new T.Color()
 for(const [i,q] of list.entries()){
  const kind=q.kind??[0,1,1,0,1,2,0,1][floor(lot([i,q.x,3])*8)],ribs=shapes[kind],a=q.yaw+.05*(lot([i,1,1])-.5),sa=sin(a),ca=cos(a),long=.94+.12*lot([i,2,2]),pick=lot([i,q.z,5]),ink=q.tone??(kind===2&&pick<.7?0xd9dad8:coats[share.findIndex(v=>pick<v)]),Y=q.y??y
  const at=(x:number,h:number,w:number):[number,number,number]=>[q.x+x*long*sa+w*ca,Y+h,q.z+x*long*ca-w*sa]
  const quad=(p:[number,number,number][],colour:number,rough:number,t=1)=>{const n=P.length/3;hue.set(colour);for(const v of p){P.push(...v);C.push(hue.r*t,hue.g*t,hue.b*t);R.push(rough)}for(const [a,b,c] of [[0,2,1],[0,3,2]])if(area(p[a],p[b],p[c])>1e-9)I.push(n+a,n+b,n+c)}
  const glass=0x10161a,rubber=0x0e0f10
  for(let j=0;j+1<ribs.length;j++){const [x0,f0,b0,t0,w0,r0]=ribs[j],[x1,f1,b1,t1,w1,r1]=ribs[j+1],roofed=t0-b0>.25&&t1-b1>.25,pane=t0-b0>.25||t1-b1>.25
   for(const e of [-1,1] as const){const side=(A:[number,number,number][],m:number,rough:number,t=1)=>quad(e>0?A:[...A].reverse(),m,rough,t)
    side([at(x0,f0,e*w0*.94),at(x1,f1,e*w1*.94),at(x1,(f1+b1)/2,e*w1*1.02),at(x0,(f0+b0)/2,e*w0*1.02)],ink,.32,.82);side([at(x0,(f0+b0)/2,e*w0*1.02),at(x1,(f1+b1)/2,e*w1*1.02),at(x1,b1,e*w1),at(x0,b0,e*w0)],ink,.30)
    side([at(x0,b0,e*w0),at(x1,b1,e*w1),at(x1,t1,e*r1),at(x0,t0,e*r0)],kind===2&&x1<.9?ink:pane?glass:ink,pane?.12:.3)}
   // The roof is painted, the panes at both ends are glass.
   quad([at(x0,t0,-r0),at(x0,t0,r0),at(x1,t1,r1),at(x1,t1,-r1)],roofed||!pane?ink:glass,roofed||!pane?.28:.10)
   quad([at(x0,f0,w0*.9),at(x0,f0,-w0*.9),at(x1,f1,-w1*.9),at(x1,f1,w1*.9)],rubber,.9)}
  const tail=ribs[0],nose=ribs[ribs.length-1]
  quad([at(tail[0],tail[1],tail[4]),at(tail[0],tail[1],-tail[4]),at(tail[0],tail[3],-tail[5]),at(tail[0],tail[3],tail[5])].reverse() as [number,number,number][],ink,.35);quad([at(nose[0],nose[1],-nose[4]),at(nose[0],nose[1],nose[4]),at(nose[0],nose[3],nose[5]),at(nose[0],nose[3],-nose[5])].reverse() as [number,number,number][],0x1b1d1f,.5)
  // Lamps and the plate at both ends.
  for(const e of [-1,1] as const){const w=nose[4],n=nose[0]+.012,t=tail[0]-.012;quad([at(n-.10,nose[3]-.02,e*w*1.08+.14),at(n-.10,nose[3]-.02,e*w*1.08-.14),at(n-.02,nose[3]-.14,e*w*1.02-.14),at(n-.02,nose[3]-.14,e*w*1.02+.14)].reverse() as [number,number,number][],0xc9ced0,.15);quad([at(t,tail[2]-.26,e*tail[4]*.86-.12),at(t,tail[2]-.26,e*tail[4]*.86+.12),at(t,tail[2]-.04,e*tail[4]*.86+.12),at(t,tail[2]-.04,e*tail[4]*.86-.12)],0x6c0f12,.2)}
  quad([at(tail[0]-.014,.52,-.26),at(tail[0]-.014,.52,.26),at(tail[0]-.014,.63,.26),at(tail[0]-.014,.63,-.26)],0xd6d6d0,.5)
  const n=s.low?6:10,r=kind?.36:.31
  for(const x of [ribs[1][0]+.62,ribs[ribs.length-2][0]-.52])for(const e of [-1,1] as const){const w=ribs[3][4]*1.035
   for(let k=0;k<n;k++){const a0=k*2*PI/n,a1=(k+1)*2*PI/n,v=(t:number,k_:number,o:number)=>at(x+k_*sin(t),r+k_*cos(t),e*o);const f=[v(a0,r,w),v(a1,r,w),v(a1,r*.62,w+.004),v(a0,r*.62,w+.004)],h=[v(a0,r*.62,w+.002),v(a1,r*.62,w+.002),at(x,r,e*(w-.03)),at(x,r,e*(w-.03))];quad(e>0?f.reverse():f,rubber,.9);quad(e>0?h.reverse():h,0x7c8184,.4);const g=[v(a0,r,w),v(a0,r,w-.2),v(a1,r,w-.2),v(a1,r,w)];if(!s.low)quad(e>0?g.reverse():g,rubber,.95)}}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('shine',new T.Float32BufferAttribute(R,1));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere()
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0,envMapIntensity:1.1})
 m.onBeforeCompile=q=>{q.vertexShader='attribute float shine;varying float gloss;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ngloss=shine;');q.fragmentShader='varying float gloss;\n'+q.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=gloss;')}
 m.customProgramCacheKey=()=>'parked cars';const e=new T.Mesh(g,m);e.name='Parked cars';e.castShadow=!s.low;e.receiveShadow=true;aside(s).add(e);return e
}
// Two rows nose to nose along a lane: from a to c, `full` of them taken.
export function lane(a:readonly [number,number],c:readonly [number,number],seed:number,full=.86,pitch=2.62):Parked[]{
 const l=Math.hypot(c[0]-a[0],c[1]-a[1]),yaw=Math.atan2(c[0]-a[0],c[1]-a[1])+PI/2,n=floor(l/pitch),out:Parked[]=[]
 for(let i=0;i<n;i++){if(lot([seed,i,7])>full)continue;const t=(i+.5)/n;out.push({x:a[0]+(c[0]-a[0])*t+.35*(lot([seed,i,1])-.5),z:a[1]+(c[1]-a[1])*t+.35*(lot([seed,i,2])-.5),yaw:yaw+(lot([seed,i,3])<.55?0:PI)})}
 return out
}
