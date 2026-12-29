// Pieces that stand all along a ride and are met from a horse: walls, stones, banks. All of one material are ONE call to
// the card, however many shapes they have. Every piece has a few forms, from arm's length to the far side of the valley,
// and takes the one that fits its distance; what the lens does not see is not drawn. The sun gets boxes instead.
import * as T from 'three'
import {due} from '../cells'
import {shadowOnly} from '../view/shadow-only'
export type Form={g:T.BufferGeometry,to:number}
type Shape={ids:number[],to:number[],r:number,boxes:readonly T.Matrix4[]}
export class Pieces{
 private shapes:{forms:Form[],boxes:readonly T.Matrix4[]}[]=[]
 private list:{shape:number,m:T.Matrix4,tone:T.Color}[]=[]
 constructor(readonly name:string,readonly mat:T.Material){}
 // The forms from near to far, and the boxes that throw its shadow.
 shape(forms:Form[],boxes:readonly T.Matrix4[]=[]){return this.shapes.push({forms,boxes})-1}
 put(shape:number,m:T.Matrix4,tone=new T.Color(1,1,1)){this.list.push({shape,m,tone})}
 get size(){return this.list.length}
 // Once only: the shapes are in the batch then, and what chooses among them would keep the forms they were copied from.
 raise(root:T.Object3D,low:boolean){
  const {list,shapes}=this;if(!list.length)return undefined
  const used=[...new Set(list.map(p=>p.shape))],all=used.flatMap(i=>shapes[i].forms),o=new T.BatchedMesh(list.length,all.reduce((n,f)=>n+f.g.getAttribute('position').count,0),all.reduce((n,f)=>n+f.g.index!.count,0),this.mat)
  const made=new Map<number,Shape>(used.map(i=>{const {forms,boxes}=shapes[i],near=forms[0].g;near.computeBoundingSphere();const b=near.boundingSphere!;return [i,{ids:forms.map(f=>o.addGeometry(f.g)),to:forms.map(f=>f.to),r:b.radius+b.center.length(),boxes}]}))
  for(const i of used)for(const f of shapes[i].forms)f.g.dispose()
  const rows=list.map(p=>{const s=made.get(p.shape)!,k=s.ids.length-1,id=o.addInstance(s.ids[k]);o.setMatrixAt(id,p.m);o.setColorAt(id,p.tone);const e=p.m.elements;return {id,s,k,on:true,x:e[12],y:e[13],z:e[14],r:s.r*p.m.getMaxScaleOnAxis()}})
  o.name=this.name;o.sortObjects=false;o.receiveShadow=true;o.castShadow=false;o.userData.noShadow=true;o.frustumCulled=false
  const last=new T.Vector3(1e9,0,0)
  o.userData.select=(from:T.Vector3,busy=false)=>{
   if(!due(last,from,.6,busy))return false
   last.copy(from)
   for(const p of rows){const d=Math.max(0,Math.sqrt((p.x-from.x)**2+(p.y-from.y)**2+(p.z-from.z)**2)-p.r*.5),{to,ids}=p.s;let k=0;while(k<to.length&&d>=to[k]*(p.on&&p.k===k?1.06:1))k++
    const on=k<ids.length;if(on!==p.on)o.setVisibleAt(p.id,p.on=on);if(on&&k!==p.k)o.setGeometryIdAt(p.id,ids[p.k=k])}
   return true
  }
  root.add(o)
  const shade=list.flatMap(p=>made.get(p.shape)!.boxes.map(b=>p.m.clone().multiply(b)));list.length=shapes.length=all.length=0;if(!shade.length||low)return o
  const c=new T.InstancedMesh(new T.BoxGeometry(1,1,1),this.mat,shade.length),n=shade.length;shade.forEach((m,i)=>c.setMatrixAt(i,m));c.name=this.name+' · shade';c.castShadow=true;c.frustumCulled=false;c.userData.castFar=true;c.onBeforeRender=()=>{c.count=0};shadowOnly(c);c.onBeforeShadow=()=>{c.count=n};root.add(c);return o
 }
}
export const boxAt=(x:number,y:number,z:number,w:number,h:number,d:number)=>new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z)
