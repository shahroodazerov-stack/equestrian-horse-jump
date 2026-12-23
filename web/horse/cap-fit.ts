// The ear bonnet turns with the skin under it. It came with joints of its own, a little
// different from those of the head, so when a horse pricked its ears the skin at their
// roots rose through the yarn. Here every corner of the cap takes the joints of the skin
// right below it. The files on the disk stay as they are.
import * as T from 'three'

const cell=.016,done=new WeakMap<object,WeakMap<T.BufferGeometry,T.BufferGeometry>>()
export function capOn(cap:T.BufferGeometry,body:T.BufferGeometry){
 const skin=body.attributes.skinWeight,known=done.get(skin)?.get(cap);if(known)return known
 const p=body.attributes.rest??body.attributes.position,j=body.attributes.skinIndex,q=cap.attributes.position,grid=new Map<number,number[]>()
 const key=(x:number,y:number,z:number)=>(Math.floor(x/cell)+512)*1048576+(Math.floor(y/cell)+512)*1024+Math.floor(z/cell)+512
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i);if(x<.9||y<1.8)continue
  const k=key(x,y,p.getZ(i)),list=grid.get(k);if(list)list.push(i);else grid.set(k,[i])
 }
 const index=new Uint16Array(4*q.count),weight=new Float32Array(4*q.count),sum=new Map<number,number>()
 for(let i=0;i<q.count;i++){
  const x=q.getX(i),y=q.getY(i),z=q.getZ(i);sum.clear()
  // All the skin within a finger's breadth has a say, the nearest the most.
  for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let c=-1;c<2;c++)for(const n of grid.get(key(x+a*cell,y+b*cell,z+c*cell))??[]){
   const d=(p.getX(n)-x)**2+(p.getY(n)-y)**2+(p.getZ(n)-z)**2,near=1/(d+9e-6)**2
   for(let k=0;k<4;k++){const w=skin.getComponent(n,k);if(w>0)sum.set(j.getComponent(n,k),(sum.get(j.getComponent(n,k))??0)+w*near)}
  }
  const best=[...sum].sort((a,b)=>b[1]-a[1]).slice(0,4),all=best.reduce((n,[,w])=>n+w,0)
  for(let k=0;k<4;k++){
   index[4*i+k]=all?best[k]?.[0]??0:cap.attributes.skinIndex.getComponent(i,k)
   weight[4*i+k]=all?(best[k]?.[1]??0)/all:cap.attributes.skinWeight.getComponent(i,k)
  }
 }
 const g=new T.BufferGeometry();for(const [name,a] of Object.entries(cap.attributes))g.setAttribute(name,a)
 g.setAttribute('skinIndex',new T.BufferAttribute(index,4));g.setAttribute('skinWeight',new T.BufferAttribute(weight,4));g.setIndex(cap.index);g.setDrawRange(cap.drawRange.start,cap.drawRange.count);g.userData=cap.userData
 const of=done.get(skin)??new WeakMap<T.BufferGeometry,T.BufferGeometry>();of.set(cap,g);done.set(skin,of);return g
}
