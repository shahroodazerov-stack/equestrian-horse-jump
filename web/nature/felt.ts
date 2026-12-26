// What a rider feels go by, counted on the things as they were built and not on the table that asked for them: every corner
// of every mesh that is at least as high as his boot and comes within three metres of his side, or hangs over him no higher
// than six and a half metres. Asked for every way that a horse can take (company.test.ts). Meadow grass, flowers and what
// grows round the lens by chance (`ground` in wild.ts) are not built here and are not counted.
import * as T from 'three'
import type {Relief} from '../wild-relief'
import {arm,pathsOf} from './company'
import {clearOf} from './rooms'
import {skirts} from './skirts'
import {twigs,type Bough} from './boughs'

export const boot=.5,roof=6.5
export type Felt={ways:{main:boolean,near:Uint8Array}[],scan:(root:T.Object3D)=>void,tree:(p:Bough)=>void,crown:(name:string,x:number,v:number,h:number,wide:number,yaw:number)=>void,gaps:(least:number)=>{way:number,from:number,to:number}[]}
export function felt(r:Relief):Felt{
 const paths=pathsOf(r),clear=clearOf(r),p:[number,number,number]=[0,0,0],ways=paths.map(w=>({main:w.main,near:new Uint8Array(Math.floor(w.whole)+1)}))
 const cells=new Map<number,[number,number,number,number][]>(),key=(x:number,v:number)=>Math.floor(x/4)*8192+Math.floor(v/4)
 for(const [i,w] of paths.entries())for(let m=0;m<=w.whole;m++){w.point(m,0,p);const k=key(p[0],p[1]);(cells.get(k)??cells.set(k,[]).get(k)!).push([i,m,p[0],p[1]])}
 const mark=(x:number,v:number)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const [w,m,a,b] of cells.get(key(x+4*i,v+4*j))??[])if((a-x)**2+(b-v)**2<=arm*arm)ways[w].near[m]=1}
 const at=new T.Vector3(),M=new T.Matrix4(),e=new T.Matrix4(),done=new Map<T.Object3D,Set<number|string>>()
 const corners=(pos:T.BufferAttribute|T.InterleavedBufferAttribute,m:T.Matrix4,from=0,n=pos.count,step=1)=>{for(let i=from;i<from+n;i+=step){at.fromBufferAttribute(pos,i).applyMatrix4(m);const x=at.x,v=-at.z;if(clear(x,v)>arm+.1)continue;const y=at.y-r.height(x,v);if(y>=boot&&y<=roof)mark(x,v)}}
 return {ways,
  scan(root){root.updateMatrixWorld(true);const choosy:T.Object3D[]=[]
   root.traverse(o=>{if(!(o instanceof T.Mesh)||o.userData.horizon||/shade/.test(o.name))return;if(o instanceof T.BatchedMesh||o instanceof T.InstancedMesh&&/^(?!.*(Trees|Forest))/.test(o.name)){choosy.push(o);return}const pos=o.geometry.getAttribute('position') as T.BufferAttribute|undefined;if(pos&&!(o.geometry as T.InstancedBufferGeometry).isInstancedBufferGeometry)corners(pos,o.matrixWorld)})
   // What is many things in one takes the form that fits the place of the lens: so the lens goes along, and each thing is asked once, as he meets it.
   const own:((from:T.Vector3)=>void)[]=[];root.traverse(o=>{if(o.userData.select)own.push(o.userData.select)});const eye=new T.Vector3()
   for(const w of paths)for(let m=0;m<=w.whole;m+=9){w.point(m,0,p);eye.set(p[0],r.height(p[0],p[1])+2.2,-p[1]);for(const f of own)f(eye)
    for(const o of choosy){const seen=done.get(o)??done.set(o,new Set()).get(o)!
     if(o instanceof T.BatchedMesh){const n=(o as unknown as {instanceCount:number}).instanceCount;for(let i=0;i<n;i++){if(seen.has(i))continue;o.getMatrixAt(i,e);const q=e.elements;if(Math.hypot(q[12]-eye.x,q[14]-eye.z)>8.5)continue;seen.add(i);if(!o.getVisibleAt(i))continue;const g=o.getGeometryRangeAt(o.getGeometryIdAt(i))!;corners(o.geometry.getAttribute('position'),M.multiplyMatrices(o.matrixWorld,e),g.vertexStart,g.vertexCount)}}
     else if(o instanceof T.InstancedMesh)for(let i=0;i<o.count;i++){o.getMatrixAt(i,e);const q=e.elements;M.multiplyMatrices(o.matrixWorld,e);if(Math.hypot(M.elements[12]-eye.x,M.elements[14]-eye.z)>8.5)continue;const k=`${q[12].toFixed(2)},${q[14].toFixed(2)},${q[13].toFixed(2)}`;if(seen.has(k))continue;seen.add(k);corners(o.geometry.getAttribute('position') as T.BufferAttribute,M)}}}},
  // A tree that leans over the way tells its own twigs.
  tree(p){twigs(r,p,(x,v,up)=>{if(up<=roof&&up>=2.5&&clear(x,v)<=arm)mark(x,v)})},
 // The twigs of a tree, sector by sector, as low as they hang (skirts.ts is measured on the trees that are drawn).
  crown(name,x,v,h,wide,yaw){const s=skirts[name.replace('!','')];if(!s)return;const k=h/s[0];if(clear(x,v)>12*k*wide+arm)return;const y=r.height(x,v)
   for(let i=0;i<12;i++)for(let j=1;j<12;j++){const low=parseInt(s[2][12*i+j],36)*.25*k;if(low>=8.7*k)continue;const a=(i+.5)/12*6.283185-yaw,d=(j+.5)*k*wide,X=x+d*Math.cos(a),V=v-d*Math.sin(a),up=y+low-r.height(X,V);if(up<=roof&&up>=2.5)mark(X,V)}},
  gaps(least){const out:{way:number,from:number,to:number}[]=[];for(const [i,w] of ways.entries()){let a=0;for(let m=0;m<=w.near.length;m++)if(m===w.near.length||w.near[m]){if(m-a>=least)out.push({way:i,from:a,to:m});a=m+1}}return out.sort((p,q)=>q.to-q.from-p.to+p.from)}}
}
