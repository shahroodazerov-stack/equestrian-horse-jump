// How long he rides without anything beside him. Speed is only felt by what goes past at arm's length: a trunk, a wall, a
// rail, a bough over his head, people at a rope. For every metre of the course this says whether something taller than a
// knee stands within seven and a half metres of the line, and which stretches have nothing (tests/nature/close.test.ts).
import * as T from 'three'
import {smooth,type Relief} from '../wild-relief'
import {wayOf} from './progress'
import {bankAt,clearOf,hides,roomsOf,sightsOf,sown} from './rooms'

export const arm=7.5,knee=.7
// What a course is remembered for (metres from web/nature/moments): no room begins in it, and nothing is set before it.
export const views:Record<string,readonly (readonly [number,number])[]>={jungle:[[750,936]],heather:[[985,1120],[1206,1400]],bluegrass:[[1700,1954],[2112,2420]],autumn:[[1980,2096]],shore:[[700,1000]],lavender:[[1172,1392],[1500,1650]],blossom:[[2064,2310]],alps:[[0,90]]}
export type Seen={mark:(x:number,v:number,wide?:number)=>void,scan:(root:T.Object3D)=>void,gaps:(least:number)=>[from:number,to:number][],near:Uint8Array}
export function closeBy(r:Relief):Seen{
 const way=wayOf(r),whole=Math.floor(way.metres[way.metres.length-1]),near=new Uint8Array(whole+1),clear=clearOf(r)
 // The line in squares of eight metres, so that every corner of every mesh can be asked.
 const cells=new Map<number,number[]>(),p:[number,number,number]=[0,0,0],xs=new Float32Array(whole+1),vs=new Float32Array(whole+1),key=(x:number,v:number)=>Math.floor(x/8)*8192+Math.floor(v/8)
 for(let m=0;m<=whole;m++){way.point(m,0,p);xs[m]=p[0];vs[m]=p[1];const k=key(p[0],p[1]);if(!cells.has(k))cells.set(k,[]);cells.get(k)!.push(m)}
 const mark=(x:number,v:number,wide=0)=>{const R=arm+wide,n=Math.ceil(R/8);for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)for(const m of cells.get(key(x+8*i,v+8*j))??[])if((xs[m]-x)**2+(vs[m]-v)**2<R*R)near[m]=1}
 for(const o of roomsOf(r.c))if(o.bank)for(let m=Math.ceil(o.from);m<o.to;m++)if(Math.max(bankAt(o,m,-1),bankAt(o,m,1))*smooth(4.4,8,arm)>knee)near[m]=1
 // Lavender in flower on both hands is as high as a knee and as near as a wall.
 for(const [a,b] of sown[r.c.land!]??[])for(let m=Math.ceil(a);m<b;m++)near[m]=1
 // Dry walls are drawn in rows of their own, which a scan of meshes does not see.
 const sights=sightsOf(r.c);for(const o of roomsOf(r.c))for(const [what,hand,off,a=o.from,b=o.to] of o.line??[])if(what==='dry')for(const e of hand?[hand]:[-1,1])for(let m=Math.ceil(a);m<b;m++){way.point(m,e*off,p);if(clear(p[0],p[1])>5&&sights.every(q=>!hides(q,p[0],p[1],.3)))near[m]=1}
 const at=new T.Vector3(),M=new T.Matrix4(),e=new T.Matrix4()
 return {mark,near,
  scan(root){root.updateMatrixWorld(true);root.traverse(o=>{
   if(!(o instanceof T.Mesh)||o.userData.horizon)return;const pos=o.geometry.getAttribute('position') as T.BufferAttribute|undefined;if(!pos||(o.geometry as T.InstancedBufferGeometry).isInstancedBufferGeometry&&!(o instanceof T.InstancedMesh))return
   const many=o instanceof T.InstancedMesh?o.count:1,step=Math.max(1,Math.floor(pos.count/6000));for(let i=0;i<many;i++){M.copy(o.matrixWorld);if(o instanceof T.InstancedMesh){o.getMatrixAt(i,e);M.multiply(e)}
    for(let j=0;j<pos.count;j+=step){at.fromBufferAttribute(pos,j).applyMatrix4(M);const v=-at.z,d=clear(at.x,v);if(d>arm||d<2.6)continue;const y=at.y-r.height(at.x,v);if(y>knee&&y<9)mark(at.x,v,Math.hypot(d,.9)-arm)}}})},
  gaps(least){const out:[number,number][]=[];let a=0;for(let m=0;m<=whole+1;m++)if(m>whole||near[m]){if(m-a>=least)out.push([a,m]);a=m+1}return out.sort((p,q)=>(q[1]-q[0])-(p[1]-p[0]))}}
}
