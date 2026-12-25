// Things that stand all over a landscape are drawn in squares, so that the
// squares behind the lens and those too far off to matter cost nothing.
import * as T from 'three'
const middle=new T.Vector3()
export function inCells(at:readonly T.Matrix4[],size:number):number[][]{
 const cells=new Map<string,number[]>()
 at.forEach((m,i)=>{const k=Math.floor(m.elements[12]/size)+' '+Math.floor(m.elements[14]/size),l=cells.get(k);if(l)l.push(i);else cells.set(k,[i])})
 return [...cells.values()]
}
export function scatter(root:T.Object3D,g:T.BufferGeometry,m:T.Material,at:readonly T.Matrix4[],name:string,size:number,far=Infinity,tones?:readonly T.Color[]){
 for(const cell of inCells(at,size)){
  const o=new T.InstancedMesh(g,m,cell.length);cell.forEach((i,j)=>{o.setMatrixAt(j,at[i]);if(tones)o.setColorAt(j,tones[i])})
  o.name=name;o.castShadow=o.receiveShadow=true;o.computeBoundingSphere();if(far<Infinity)o.userData.far=far;root.add(o)
 }
}
// Hide what is farther than its own limit. Returns the test for one place of the lens.
// `userData.select` is for things that choose their own form by the place of the lens (web/nature/props.ts).
// A long lens brings things closer: `focal` is element 5 of its projection, `wide` that of the camera that rides along.
// `instead` names a finer mesh of the same thing, added before this one: only one of the two is drawn.
const wide=2.36
export function sight(root:T.Object3D){
 const list:T.Mesh[]=[],own:((from:T.Vector3)=>void)[]=[];root.traverse(o=>{if(o.userData.far)list.push(o as T.Mesh);if(o.userData.select)own.push(o.userData.select)})
 return (from:T.Vector3,focal=wide)=>{const near=Math.max(.35,Math.min(1,wide/focal));for(const f of own)f(from);for(const o of list){const b=(o as T.InstancedMesh).boundingSphere??o.geometry.boundingSphere!;o.visible=(middle.copy(b.center).distanceTo(from)-b.radius)*near<o.userData.far*(o.visible?1.04:1)&&!(o.userData.instead as T.Object3D|undefined)?.visible}}
}
