// Things that stand all over a landscape are drawn in squares, so that the
// squares behind the lens and those too far off to matter cost nothing.
import * as T from 'three'
import {shadowOnly} from './view/shadow-only'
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
// The wide shadow map covers some 85 m to each side of a point that lies up to 26 m from him. What is no taller than a cow and
// farther from the lens than this throws a shadow of a pixel or two at most, or none at all into the map.
export const shadowReach=125
// Rows of a mesh that change from picture to picture. They are written as they come: those that throw a shadow (`near`)
// stand in front, so that the maps draw only these, and a ball goes round all of them, so that nobody behind the lens is drawn.
export function ranked(m:T.InstancedMesh,lists:readonly T.InstancedBufferAttribute[],room:number){
 const ball=m.boundingSphere=new T.Sphere(),lo=new T.Vector3(),hi=new T.Vector3(),all=[m.instanceMatrix,...lists];let n=0,front=0,full=0
 m.frustumCulled=true;m.onBeforeShadow=()=>{full=m.count;m.count=front};m.onAfterShadow=()=>{m.count=full}
 return {begin(){n=front=0;lo.setScalar(Infinity);hi.setScalar(-Infinity)},
  // Where the next one goes.
  row(x:number,y:number,z:number,near:boolean){
   middle.set(x,y,z);lo.min(middle);hi.max(middle);if(!near||front===n){if(near)front++;return n++}
   for(const l of all){const a=l.array,k=l.itemSize;for(let j=0;j<k;j++)a[n*k+j]=a[front*k+j]}n++;return front++
  },
  end(){m.count=n;m.visible=n>0||!!m.userData.fresh;if(n){ball.center.addVectors(lo,hi).multiplyScalar(.5);ball.radius=lo.distanceTo(hi)/2+room}for(const l of all)if(n){l.clearUpdateRanges();l.addUpdateRange(0,n*l.itemSize);l.needsUpdate=true}}}
}
// Whatever has a shader of its own for its shadow is drawn into the first map wherever it is. That one is filled behind
// the loading screen. Later the shader would be compiled in the middle of the ride, when the first of them comes near.
export function shadeFirst(m:T.Mesh){
 if(!m.castShadow)return
 const was=m.onBeforeShadow;m.frustumCulled=false;m.visible=m.userData.fresh=true
 m.onBeforeShadow=(...q)=>{m.frustumCulled=true;m.userData.fresh=false;m.onBeforeShadow=was;was.apply(m,q)}
}
// The shadow of a body is drawn from a plainer one with the same corners.
export function plainShade(m:T.InstancedMesh,plain:T.BufferAttribute){
 const g=m.geometry,a=g.index!.array as Uint16Array,b=plain.array as Uint16Array,both=new Uint16Array(a.length+b.length),{onBeforeShadow:first,onAfterShadow:last}=m;both.set(a);both.set(b,a.length)
 g.setIndex(new T.BufferAttribute(both,1));g.setDrawRange(0,a.length);m.userData.own=a.length/3
 m.onBeforeShadow=(...q)=>{first.apply(m,q);g.setDrawRange(a.length,b.length)};m.onAfterShadow=(...q)=>{last.apply(m,q);g.setDrawRange(0,a.length)}
}
// What stands along the whole ride in one shape: walls, rails, houses. Each form is one draw with the rows that lie between
// `from` and `to` metres from the lens, and web/in-sight.ts leaves out those that he does not see. The maps of the sun get
// a twin of their own, as plain as may be, with the rows that can throw a shadow into them: the near map the first of these.
// `plain`: rows that never take the first form.
type Form={g:T.BufferGeometry,from?:number,to:number}
// All of them would choose anew in the same picture, because he passes all of them at the same speed. So one does it at a time,
// and the others wait for the pictures after it, by two metres at most. Asked by whoever chooses by the place of the lens, each
// with the metres after which it is his turn; `busy` when somebody has chosen in this picture already.
export function due(last:T.Vector3,eye:T.Vector3,every:number,busy=false){
 const far=(eye.x-last.x)**2+(eye.y-last.y)**2+(eye.z-last.z)**2,wait=busy?every+Math.min(2,.2+.6*every):every
 return far>=wait*wait
}
const stride_=8,edge=stride_+2
export function nearRows(root:T.Object3D,mat:T.Material,at:readonly T.Matrix4[],name:string,forms:readonly Form[],shade?:{g:T.BufferGeometry,to:number,near:number},tones?:readonly T.Color[],plain?:readonly boolean[]){
 if(!at.length)return
 const all=new Float32Array(16*at.length),last=new T.Vector3(Infinity,0,0);at.forEach((q,i)=>q.toArray(all,16*i))
 const make=(g:T.BufferGeometry,most:number)=>{const o=new T.InstancedMesh(g,mat,most);o.name=name;o.boundingSphere=new T.Sphere();o.instanceMatrix.setUsage(T.DynamicDrawUsage);if(tones)o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(3*most),3);g.computeBoundingSphere();root.add(o);return o}
 const away=new Float32Array(at.length)
 const fill=(o:T.InstancedMesh,from:number,to:number,n:number,own?:readonly boolean[])=>{
  const a=o.instanceMatrix.array,c=o.instanceColor?.array
  for(let i=0;i<at.length;i++){const e=away[i],d=own?.[i]?Math.max(e,forms[0].to):e;if(d<from||d>=to)continue
   for(let j=0;j<16;j++)a[16*n+j]=all[16*i+j];if(c&&tones){c[3*n]=tones[i].r;c[3*n+1]=tones[i].g;c[3*n+2]=tones[i].b}n++}
  return n}
 const sent=(o:T.InstancedMesh,n:number,eye:T.Vector3,to:number)=>{o.count=n;o.visible=n>0;o.boundingSphere!.set(eye,to+20);for(const l of [o.instanceMatrix,o.instanceColor])if(l&&n){l.clearUpdateRanges();l.addUpdateRange(0,n*l.itemSize);l.needsUpdate=true}}
 const shown=forms.map(f=>{const o=make(f.g,at.length);o.receiveShadow=true;o.userData.cell=o.userData.noShadow=true;return {o,f}}),cast=shade&&make(shade.g,at.length)
 let near=0,wide=0
 if(cast){cast.name+=' · shade';cast.castShadow=true;cast.userData.castFar=true;cast.onBeforeRender=()=>{cast.count=0};shadowOnly(cast);cast.onBeforeShadow=(_r,_o,_eye,map)=>{const box=map as T.OrthographicCamera;cast.count=box.right-box.left<40?near:wide}}
 const select=(eye:T.Vector3,busy=false)=>{
  if(!due(last,eye,stride_,busy))return false
  last.copy(eye);for(let i=0;i<away.length;i++)away[i]=Math.sqrt((all[16*i+12]-eye.x)**2+(all[16*i+14]-eye.z)**2)
  for(const {o,f} of shown)sent(o,fill(o,f.from??-1,f.to+(f.to>200?edge:0),0,plain),eye,f.to)
  if(cast&&shade){near=fill(cast,-1,shade.near+edge,0);wide=fill(cast,shade.near+edge,shade.to+edge,near);sent(cast,wide,eye,shade.to)}
  return true
 }
 ;(shown[0].o.userData as {select?:typeof select}).select=select
}
// Hide what is farther than its own limit. Returns the test for one place of the lens.
// `userData.select` is for things that choose their own form by the place of the lens (web/nature/props.ts). It says when it did.
// A long lens brings things closer: `focal` is element 5 of its projection, `wide` that of the camera that rides along.
// `instead` names a finer mesh of the same thing, added before this one: only one of the two is drawn.
const wide=2.36
export function sight(root:T.Object3D){
 const list:T.Mesh[]=[],own:((from:T.Vector3,busy:boolean)=>boolean|void)[]=[];root.traverse(o=>{if(o.userData.far)list.push(o as T.Mesh);if(o.userData.select)own.push(o.userData.select)})
 return (from:T.Vector3,focal=wide)=>{const near=Math.max(.35,Math.min(1,wide/focal));let busy=false;for(const f of own)if(f(from,busy))busy=true
  for(const o of list){const b=(o as T.InstancedMesh).boundingSphere??o.geometry.boundingSphere!;o.visible=!!o.userData.fresh||(middle.copy(b.center).distanceTo(from)-b.radius)*near<o.userData.far*(o.visible?1.04:1)&&!(o.userData.instead as T.Object3D|undefined)?.visible}}
}
