// The boards of a stable front are planed round at every edge, for the hand that lies on them.
// Of the boxes across the aisle and further down nobody sees that. This draws them with fewer
// triangles over the same points: all points of a little cube that face the same way become one,
// and what has no area left is not drawn.
import * as T from 'three'
import {coat} from '../../../content/coats'

const {round,abs}=Math,known=new WeakMap<T.BufferGeometry,T.BufferGeometry>()
// `cell` is the edge of the cube in metres.
export function coarse(g:T.BufferGeometry,cell:number){
 const old=known.get(g);if(old)return old
 const p=g.attributes.position,n=g.attributes.normal,first=new Map<string,number>(),to=new Uint32Array(p.count)
 for(let i=0;i<p.count;i++){
  const a=[n.getX(i),n.getY(i),n.getZ(i)],k=abs(a[0])>=abs(a[1])&&abs(a[0])>=abs(a[2])?0:abs(a[1])>=abs(a[2])?1:2,key=[round(p.getX(i)/cell),round(p.getY(i)/cell),round(p.getZ(i)/cell),k,a[k]>0?1:0].join()
  const f=first.get(key);if(f===undefined){first.set(key,i);to[i]=i}else to[i]=f
 }
 const all:number[]=[],m=g.index?.count??p.count,at=(k:number)=>to[g.index?g.index.getX(k):k]
 for(let k=0;k<m;k+=3){const a=at(k),b=at(k+1),c=at(k+2);if(a!==b&&b!==c&&a!==c)all.push(a,b,c)}
 const out=new T.BufferGeometry();for(const [name,a] of Object.entries(g.attributes))out.setAttribute(name,a)
 out.setIndex(all);out.boundingSphere=g.boundingSphere;out.boundingBox=g.boundingBox;known.set(g,out);return out
}
// Everything under it that is made of wood or iron.
export function plainer(root:T.Object3D){root.traverse(o=>{if(o instanceof T.Mesh&&/^(front|door)-(wood|iron)$/.test(o.name))o.geometry=coarse(o.geometry,o.name.endsWith('iron')?.007:.016)})}
// The single hairs of a tail lie over a tail of locks that is whole without them. Five thousand of them are for whoever
// stands right behind it. `share` says how many of those that the tail would draw are enough, by how far off it is in metres.
const at=new T.Vector3(),eye=new T.Vector3()
export function thinner(root:T.Object3D,share:(far:number)=>number){
 const o=root.getObjectByName('Tail strands') as T.Mesh|undefined;if(!o)return
 const own=o.onBeforeRender;o.onBeforeRender=function(...all){
  own.apply(this,all);const g=o.geometry as T.InstancedBufferGeometry,c=all[2] as T.PerspectiveCamera
  at.setFromMatrixPosition(o.matrixWorld);g.instanceCount=round(g.instanceCount*share(at.distanceTo(eye.setFromMatrixPosition(c.matrixWorld))*2.4/c.projectionMatrix.elements[5]))
 }
}

// --- Out in the field, where one stands five metres away and four horses are about ---
// Metres to the eye, as if everybody looked through the lens of the game. A longer lens brings a horse nearer.
const metres=(o:T.Object3D,c:T.Camera)=>at.setFromMatrixPosition(o.matrixWorld).distanceTo(eye.setFromMatrixPosition(c.matrixWorld))*2.4/c.projectionMatrix.elements[5]
// The single hairs of tail and coat thin out with every metre and get wider by as much, so that a tail stays as dense
// as it was. They only began to do it too late for a page with a whole herd. They are told that the eye is `more`
// times as far away as it is.
const lens={matrixWorld:new T.Matrix4(),projectionMatrix:new T.Matrix4()}
// The mane of single hairs does the same. It was as dear as the whole rest of him.
export function sooner(root:T.Object3D,tail:(far:number)=>number,coat:(far:number)=>number){
 for(const [name,more] of [['Tail strands',tail],['Mane strands',tail],['Short hair',coat]] as const){
  const o=root.getObjectByName(name);if(!o)continue
  const own=o.onBeforeRender;o.onBeforeRender=function(r,s,c,...all){
   lens.matrixWorld.copy(c.matrixWorld);lens.projectionMatrix.copy(c.projectionMatrix);lens.projectionMatrix.elements[5]/=more(metres(o,c));own.call(this,r,s,lens as unknown as T.Camera,...all)
  }
 }
}
// Where a wisp leaves the dock it bends, and all its hairs mirror the sky at the same place: from five metres away that was
// one white blot on a black tail, on every horse of the herd. Near the root they shine a quarter as much out here.
export const CALM='mix(.25,1.,smoothstep(.10,.50,along))'
export function calm(m:T.Material|undefined){
 if(!m||m.userData.calm)return
 m.userData.calm=true;const own=m.onBeforeCompile,key=m.customProgramCacheKey
 m.onBeforeCompile=(shader,renderer)=>{own.call(m,shader,renderer);shader.fragmentShader=shader.fragmentShader.replace('float gleam=mix(',(shader.fragmentShader.includes('float roll_=')?`roll_*=${CALM};`:'')+`float gleam=${CALM}*mix(`)}
 m.customProgramCacheKey=()=>key.call(m)+'calm'
}
// The short hairs that he has rubbed off on a fence are as pale as straw in the sun, and in the evening they stood on
// his dock like a white feather. Out here they keep the colour that they have at the root.
// A black tail gives the sun back as white cords from here, so `dark` takes most of the shine off it.
export function tidy(root:T.Object3D,dark=false){
 if(dark)for(const name of ['Tail','Tail strands']){const shine=((root.getObjectByName(name) as T.Mesh|undefined)?.material as T.Material|undefined)?.userData?.shine;if(shine)shine.value*=.30}
 for(const name of ['Tail','Tail strands'])calm((root.getObjectByName(name) as T.Mesh|undefined)?.material as T.Material|undefined)
 const o=root.getObjectByName('Tail strands') as T.Mesh|undefined;if(!o)return
 const {shape,place,rootDye:a,tipDye:b}=o.geometry.attributes
 for(let i=0;i<shape.count;i++){if(shape.getX(i)>.25)continue
  // The fourth number of its place says how brightly a hair shines, by what is left over of 13.7 times it. One in five
  // shines ten times as much as the rest, and on the bend of the dock those few made the white feather.
  const w=place.getW(i);place.setW(i,w-.62*((w*13.7)%1)/13.7)
  for(let k=0;k<3;k++)b.setComponent(i,k,.75*a.getComponent(i,k)+.25*Math.min(b.getComponent(i,k),2*a.getComponent(i,k)));shape.setY(i,Math.max(-.7,Math.min(.7,shape.getY(i))));shape.setW(i,.30)}
}
// In the evening the blue of the sky lies in whatever is turned away from the sun. On skin and grass one does not notice it, but the tail
// of a palomino was as blue as slate. Pale hair lets the warm light through from behind, and that is what one sees.
export function warms(root:T.Object3D,mane:T.Object3D,id:string){
 const c=new T.Color(coat(id).hair.mane),pale=Math.max(0,Math.min(1,(c.r*.3+c.g*.6+c.b*.1-.08)/.25)),hue=(c.r-c.b)/Math.max(.004,c.r),much=pale*(.45+.55*Math.min(1,hue/.35));if(much<=0)return
 const hair=['Tail','Tail strands'].map(name=>root.getObjectByName(name));mane.traverse(o=>{if((o as T.Mesh).geometry?.userData.part!=='fur')hair.push(o)})
 for(const o of hair){const m=(o as T.Mesh|undefined)?.material as T.MeshStandardMaterial|undefined;if(!m?.color||m.userData.warm)continue;m.userData.warm=true;if(m.userData.shine)m.userData.shine.value*=1-.40*much
  const own=m.onBeforeCompile,key=m.customProgramCacheKey;m.onBeforeCompile=(s,r)=>{own.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`{float grey_cw=dot(outgoingLight,vec3(.3,.6,.1)),blue_cw=smoothstep(-.35,.10,(outgoingLight.b-outgoingLight.r)/max(.002,grey_cw));outgoingLight=mix(outgoingLight,grey_cw*vec3(1.32,1.,.54),${(.92*much).toFixed(2)}*blue_cw);}\n#include <opaque_fragment>`)};m.customProgramCacheKey=()=>key.call(m)+'warm'+much.toFixed(2);m.needsUpdate=true}
}
// The locks under the single hairs have a long and a short list. The long one is for whoever could count them, and the
// tail took it up again as soon as the single hairs were gone. `far` says whether this one is that far away.
export function plainTail(root:T.Object3D,far:()=>boolean){
 const o=root.getObjectByName('Tail') as T.Mesh|undefined;if(!o)return
 const g=o.geometry,long=g.drawRange.count,all=g.index!.count,own=o.onBeforeRender;if(long>=all)return
 o.onBeforeRender=function(...a){own.apply(this,a);if(g.drawRange.start===0&&far())g.setDrawRange(long,all-long)}
}
// A whisker thinner than a third of a point is not painted at all (single() in web/hair.ts), so it need not be sent either.
export function unseen(root:T.Object3D){
 root.traverse(o=>{
  if(!(o instanceof T.Mesh)||o.name!=='whiskers')return
  const own=o.onBeforeRender,after=o.onAfterRender,g=o.geometry as T.BufferGeometry;let count=0
  o.onBeforeRender=function(...all){own.apply(this,all);count=g.drawRange.count;const c=all[2];if(metres(o,c)/2.4/900>.0021)g.drawRange.count=0}
  o.onAfterRender=function(...all){after.apply(this,all);g.drawRange.count=count}
 })
}
// The shade of a horse on grass has no muscles. All points within a cube of the size of one point of the shade become
// one, whichever way they face, and the list is the same for every horse, because all of them have the points of one body.
const lists=new WeakMap<object,Map<number,T.BufferAttribute>>()
function lumps(g:T.BufferGeometry,cell:number,skin:boolean){
 const full=g.index!,lite=(g.userData.lite as T.BufferAttribute|undefined)??full,all=(lite===full?g.drawRange.count:g.userData.liteBase as number|undefined)??Infinity,had=lists.get(lite)??new Map<number,T.BufferAttribute>();lists.set(lite,had)
 let list=had.get(cell);if(list)return list
 // Where the coat is to be seen on it, only points become one that lie side by side in the picture of the coat too.
 const p=(g.attributes.rest??g.attributes.position) as T.BufferAttribute,uv=g.attributes.uv as T.BufferAttribute,first=new Map<string,number>(),out:number[]=[],to=(i:number)=>{const k=[p.getX(i),p.getY(i),p.getZ(i)].map(x=>round(x/cell)).join()+(skin?[uv.getX(i),uv.getY(i)].map(x=>','+round(x*40)).join(''):''),f=first.get(k);if(f!==undefined)return f;first.set(k,i);return i}
 const own=new Map<number,number>(),at_=(k:number)=>{const i=lite.getX(k);let f=own.get(i);if(f===undefined)own.set(i,f=to(i));return f}
 for(let k=0,n=Math.min(lite.count,all);k<n;k+=3){const a=at_(k),b=at_(k+1),c=at_(k+2);if(a!==b&&b!==c&&a!==c)out.push(a,b,c)}
 list=new T.BufferAttribute(new Uint32Array(out),1);had.set(cell,list);return list
}
const bodyOf=(root:T.Object3D)=>root.getObjectByName('Thalia') as T.Mesh|undefined
export function shadier(root:T.Object3D,cell=.026){
 const o=bodyOf(root);if(!o)return
 const g=o.geometry as T.BufferGeometry,full=g.index!,list=lumps(g,cell,false),before=o.onBeforeShadow,after=o.onAfterShadow;let count=0
 o.onBeforeShadow=function(...a){before.apply(this,a);count=g.drawRange.count;g.index=list;g.drawRange.count=Infinity}
 o.onAfterShadow=function(...a){g.index=full;g.drawRange.count=count;after.apply(this,a)}
}
// And one who stands at the other end of the field is as tall as a finger. Three points of the picture are two centimetres of him.
export function small(root:T.Object3D,far:()=>boolean,cell=.018){
 const o=bodyOf(root);if(!o)return
 const g=o.geometry as T.BufferGeometry,full=g.index!,list=lumps(g,cell,true),before=o.onBeforeRender,after=o.onAfterRender;let count=0
 o.onBeforeRender=function(...a){before.apply(this,a);if(o.geometry!==g||!far())return;count=count||g.drawRange.count;g.index=list;g.drawRange.count=Infinity}
 o.onAfterRender=function(...a){after.apply(this,a);if(count){g.index=full;g.drawRange.count=count;count=0}}
}
