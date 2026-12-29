// Twenty thousand seats. The rows in front are the shells of parts.ts, whatever lies further up is the
// same shell with the faces a rider can see. A block that is far from the ring takes one call.
import * as T from 'three'
import {structure} from '../surfaces'
import type {Seat} from '../parts'
let far:T.BufferGeometry|undefined
function plain(){
 if(far)return far
 const p:number[]=[],n:number[]=[],i:number[]=[],w=.222,put=(a:number[][],m:number[])=>{const o=p.length/3;for(const v of a){p.push(...v);n.push(...m)}i.push(o,o+1,o+2,o,o+2,o+3)}
 put([[-w,.415,.20],[w,.415,.20],[w,.425,-.19],[-w,.425,-.19]],[0,1,.1]);put([[-w,.425,-.19],[w,.425,-.19],[w,.80,-.26],[-w,.80,-.26]],[0,.2,.98])
 put([[w,.385,-.21],[-w,.385,-.21],[-w,.79,-.28],[w,.79,-.28]],[0,-.1,-.99]);put([[-w,.36,.20],[w,.36,.20],[w,.415,.20],[-w,.415,.20]],[0,0,1])
 const g=new T.BufferGeometry(),k=p.length/3,ink=new Uint8Array(4*k),lay=new Int8Array(4*k);for(let j=0;j<k;j++){const v=p[3*j+1]<.4?200:255;ink.set([v,v,v,10],4*j);lay.set([127,0,0,p[3*j+1]<.45?100:127],4*j)}
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('ink',new T.BufferAttribute(ink,4,true));g.setAttribute('lay',new T.BufferAttribute(lay,4,true));g.setIndex(i);g.computeBoundingSphere();return far=g
}
// Puts the list into `root` and empties it. Blocks of `span` metres along x and z.
export function shells(root:T.Object3D,list:Seat[],low:boolean,span=48){
 const cells=new Map<string,Seat[]>();for(const s of list){const k=Math.floor(s[0]/span+.5)+','+Math.floor(s[2]/span+.5),l=cells.get(k);l?l.push(s):cells.set(k,[s])}
 const c=new T.Color(),to=new T.Matrix4()
 for(const part of cells.values()){
  const g=plain().clone(),m=new T.InstancedMesh(g,structure(low),part.length),dim=new Float32Array(part.length)
  part.forEach(([x,y,z,turn,colour,open],i)=>{m.setMatrixAt(i,to.makeRotationY(turn).setPosition(x,y,z));m.setColorAt(i,c.set(colour));dim[i]=1-open})
  g.setAttribute('dim',new T.InstancedBufferAttribute(dim,1));m.name='Seats';m.castShadow=false;m.receiveShadow=true;m.computeBoundingSphere();root.add(m)
 }
 list.length=0
}
