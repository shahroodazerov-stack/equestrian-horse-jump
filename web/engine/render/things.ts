// What stands in the way of light in a place: the triangles of everything that is large, still and solid, as
// nine numbers each, for the rays of engine/render/rays.h. A railing or a chair does not matter to a lamp, and leaves
// and people are left out because the light goes through between them.
import * as T from 'three'
const least=.08 // square metres
export const thingsOf=(root:T.Object3D,most=600000)=>gathered(root,most).corners
// The same with what each triangle gives back of the light: red, green and blue, and what it sends out by itself (engine/render/bounced.h).
export function surfacesOf(root:T.Object3D,most=600000){return gathered(root,most,true) as {corners:Float32Array,surfaces:Float32Array}}
// Paint as a share of the light. Most of a place has it in its corners. Of a picture the mean counts. A material whose shader mixes the paint
// says it in `userData.gives`, as red, green and blue. Where nobody says anything and all is pure white, it is taken for grey: a bank of
// grass that counted as snow lit the roof of the stand beside it.
const unsaid=.35
const means=new WeakMap<T.Texture,readonly [number,number,number]>()
let pad:CanvasRenderingContext2D|null|undefined
const linear=(v:number)=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4
function meanOf(t:T.Texture|null|undefined):readonly [number,number,number]{
 if(!t)return [1,1,1]
 let c=means.get(t);if(c)return c
 c=[.45,.45,.45] // a packed picture, which only the card can read
 const image=t.image as {data?:ArrayLike<number>,width:number,height:number}|undefined,sum=[0,0,0];let n=0
 const add=(d:ArrayLike<number>,k:number,one:number)=>{for(let q=0;q<3;q++)sum[q]+=t.colorSpace===T.SRGBColorSpace?linear(d[k+q]/one):d[k+q]/one;n++}
 try{
  if(image?.data){const d=image.data,size=d.length/(image.width*image.height);if((d instanceof Uint8Array||d instanceof Uint8ClampedArray)&&size===4)for(let k=0;k<d.length;k+=4*Math.max(1,d.length/4096|0))add(d,k,255)}
  else if(image&&!(t as T.CompressedTexture).isCompressedTexture&&typeof document!=='undefined'){
   pad??=Object.assign(document.createElement('canvas'),{width:16,height:16}).getContext('2d',{willReadFrequently:true})
   if(pad){pad.clearRect(0,0,16,16);pad.drawImage(t.image as CanvasImageSource,0,0,16,16);const d=pad.getImageData(0,0,16,16).data;for(let k=0;k<d.length;k+=4)if(d[k+3]>8)add(d,k,255)}
  }
 }catch{n=0}
 if(n)c=sum.map(v=>v/n) as [number,number,number]
 means.set(t,c);return c
}
function gathered(root:T.Object3D,most:number,paint=false){
 let out=new Float32Array(9*4096),n=0,dye=new Float32Array(paint?4*4096:0)
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3(),m=new T.Matrix4()
 root.updateMatrixWorld()
 const add=(g:T.BufferGeometry,world:T.Matrix4,own:readonly number[],glow:number)=>{
  const tone=(g.attributes.color??g.attributes.ink) as T.BufferAttribute|undefined
  const p=g.attributes.position,index=g.index,all=index?.count??p.count,to=Math.min(all,g.drawRange.start+g.drawRange.count),flat=(p as T.BufferAttribute).isBufferAttribute&&p.itemSize>=3&&!p.normalized,array=(p as T.BufferAttribute).array,step=p.itemSize,e=world.elements
  const read=(at:T.Vector3,i:number)=>{
   const k=index?index.array[i]:i;let x,y,z;if(flat){x=array[k*step];y=array[k*step+1];z=array[k*step+2]}else{x=p.getX(k);y=p.getY(k);z=p.getZ(k)}
   at.set(e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14])
  }
  for(let i=g.drawRange.start;i+2<to&&n<most;i+=3){
   read(a,i);read(b,i+1);read(c,i+2)
   if(u.subVectors(b,a).cross(v.subVectors(c,a)).lengthSq()<4*least*least)continue
   if(9*n+9>out.length){const more=new Float32Array(out.length*2);more.set(out);out=more}
   a.toArray(out,9*n);b.toArray(out,9*n+3);c.toArray(out,9*n+6)
   if(paint){
    if(4*n+4>dye.length){const more=new Float32Array(dye.length*2);more.set(dye);dye=more}
    const k=index?index.array[i]:i,l=index?index.array[i+2]:i+2
    dye[4*n]=own[0]*(tone?.5*(tone.getX(k)+tone.getX(l)):1);dye[4*n+1]=own[1]*(tone?.5*(tone.getY(k)+tone.getY(l)):1);dye[4*n+2]=own[2]*(tone?.5*(tone.getZ(k)+tone.getZ(l)):1);dye[4*n+3]=glow
   }
   n++
  }
 }
 root.traverseVisible(o=>{
  const q=o as T.Mesh&{isBatchedMesh?:boolean,isSkinnedMesh?:boolean,isInstancedMesh?:boolean};if(!q.isMesh||q.isBatchedMesh||q.isSkinnedMesh||q.userData.horizon||q.userData.groundGrid)return
  const g=q.geometry as T.BufferGeometry,l=[q.material].flat() as T.Material[],size=g.attributes.position?.itemSize
  if(!(size>=3)||(g as T.InstancedBufferGeometry).isInstancedBufferGeometry||'leaf' in g.attributes||l.some(m=>m.transparent||m.alphaTest>0||m.alphaHash||!m.depthWrite||m.side===T.BackSide))return
  let own:number[]=[1,1,1],glow=0
  if(paint){
   const m=l[0] as T.MeshStandardMaterial,mean=meanOf(m.map);own=m.color?[m.color.r*mean[0],m.color.g*mean[1],m.color.b*mean[2]]:[unsaid,unsaid,unsaid]
   if(m.userData.gives)own=m.userData.gives as number[];else if(!m.map&&!g.attributes.color&&!g.attributes.ink&&Math.min(...own)>=.999)own=[unsaid,unsaid,unsaid]
   // Paint that is never lit is as bright as it looks.
   if((m as unknown as T.MeshBasicMaterial).isMeshBasicMaterial)glow=-1
   else{
    own=own.map(v=>Math.min(.9,v))
    if(m.emissive&&m.emissiveIntensity){const e=meanOf(m.emissiveMap),k=m.emissiveIntensity*(.2126*m.emissive.r*e[0]+.7152*m.emissive.g*e[1]+.0722*m.emissive.b*e[2]);if(k>0)glow=k/Math.max(.02,.2126*own[0]+.7152*own[1]+.0722*own[2])}
   }
  }
  if(!q.isInstancedMesh){add(g,q.matrixWorld,own,glow);return}
  const row=q as unknown as T.InstancedMesh;if(row.count>3000)return
  for(let i=0;i<row.count;i++){row.getMatrixAt(i,m);add(g,m.premultiply(row.matrixWorld),own,glow)}
 })
 return {corners:out.slice(0,9*n),surfaces:paint?dye.slice(0,4*n):undefined}
}
