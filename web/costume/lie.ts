// Which way a coat runs at each of its places: down the arm on a sleeve, down to the hem on the trunk. The folds of falls.ts are
// pictures of cloth laid flat, and to turn the light with them one has to know the way on the coat as it is worn. Asked of every triangle for itself the answer
// changed from one to the next, most of all in how far it is, for some are pressed and some are drawn long, and hard sun
// showed them one by one. So the way is found once for every corner of the cloth, as the mean of all triangles around it, and
// goes with the bones as the normal does. How far it is says the coat as it was sewn.
import * as T from 'three'
import {ways} from './falls'
import type {Suit} from '../people/suit'
export function lies(suit:Suit){
 const {_rest:r,color:c,position:p}=suit.buffers,n=p.count,list=suit.lists.full.get('wool'),out=new Int8Array(4*n)
 suit.buffers._lie=new T.BufferAttribute(out,4,true);if(!list)return
 const way=ways(suit),sum=new Float64Array(3*n),home=new Int32Array(n).fill(-1),places=new Map<string,number>(),mine=(i:number)=>c.getW(i)<.75
 // Corners of one place count as one, or a seam shows.
 for(const i of list)if(home[i]<0){const key=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*5e3)).join();let h=places.get(key);if(h===undefined)places.set(key,h=i);home[i]=h}
 const down=new T.Vector3(0,-1,0),d=[0,1].map(k=>way[7*k+1]),s=(i:number,arm:boolean)=>{const q=arm?d[r.getZ(i)>0?1:0]:down;return 2*(r.getX(i)*q.x+r.getY(i)*q.y+r.getZ(i)*q.z)}
 const [A,B,C,u,v,N,g]=Array.from({length:7},()=>new T.Vector3())
 for(let k=0;k<list.length;k+=3){
  const [a,b,e]=[list[k],list[k+1],list[k+2]];if(!mine(a)||!mine(b)||!mine(e))continue
  A.fromBufferAttribute(p,a);u.fromBufferAttribute(p,b).sub(A);v.fromBufferAttribute(p,e).sub(A);N.crossVectors(u,v);const area=N.length();if(area<1e-12)continue
  // Uphill on this triangle, if height is the way along the arm.
  const arm=[a,b,e].every(i=>(c.getY(i)-.2)*.8>.035),su=s(b,arm)-s(a,arm),sv=s(e,arm)-s(a,arm);g.crossVectors(v,N).multiplyScalar(su).add(C.crossVectors(N,u).multiplyScalar(sv));if(g.lengthSq()<1e-24)continue
  g.normalize().multiplyScalar(area);for(const i of [a,b,e]){const h=3*home[i];sum[h]+=g.x;sum[h+1]+=g.y;sum[h+2]+=g.z}
 }
 // And a corner listens to its neighbours, where the sleeve is sewn in and the cloth runs together.
 for(let r=0;r<3;r++){
  const was=sum.slice(),unit=(h:number,to:T.Vector3)=>to.fromArray(was,3*h).normalize()
  for(let k=0;k<list.length;k++){const i=list[k],e=list[k-k%3+(k+1)%3];if(!mine(i)||!mine(e)||home[i]===home[e])continue
   const a=home[i],b=home[e];unit(a,A);unit(b,B);for(const [h,of] of [[a,B],[b,A]] as const){const w=.12*u.fromArray(was,3*h).length();sum[3*h]+=w*of.x;sum[3*h+1]+=w*of.y;sum[3*h+2]+=w*of.z}}
 }
 for(const i of new Set(list)){B.fromArray(sum,3*home[i]);if(B.lengthSq()<1e-20)continue;B.normalize();out[4*i]=Math.round(127*B.x);out[4*i+1]=Math.round(127*B.y);out[4*i+2]=Math.round(127*B.z);out[4*i+3]=127}
}
