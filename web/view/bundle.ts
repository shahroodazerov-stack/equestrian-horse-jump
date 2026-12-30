// Pieces of a horse and his rider in one call, for a pass that asks nothing of them but where
// they are (the movement of the limbs in broadcast.ts). What bends with the same bones goes
// together, and so does what is stiff. The light list of triangles is taken where a piece has one,
// as economy() does for that pass. A piece that is hidden is left out of the list.
import * as T from 'three'
import {shadowOnly} from './shadow-only'
type Attribute=T.BufferAttribute|T.InterleavedBufferAttribute
const listOf=(g:T.BufferGeometry,out:{list:T.BufferAttribute|undefined,from:number,to:number})=>{
 const {lite,liteBase=0,base=0}=g.userData as {lite?:T.BufferAttribute,liteBase?:number,base?:number},full=g.index,{start,count}=g.drawRange
 if(!full){out.list=undefined;out.from=start;out.to=Math.min(g.attributes.position.count,start+count);return out}
 if(lite?.isBufferAttribute&&lite!==full){const n=count===base&&base<full.count?liteBase:count;out.list=lite;out.from=start;out.to=Math.min(lite.count,start+n);return out}
 out.list=full;out.from=start;out.to=Math.min(full.count,start+count);return out
}
// Where the numbers of an attribute lie.
const plain=(a:Attribute)=>a instanceof T.InterleavedBufferAttribute?{data:a.data.array,step:a.data.stride,first:a.offset}:{data:a.array,step:a.itemSize,first:0}
const versionOf=(a:Attribute)=>a instanceof T.InterleavedBufferAttribute?a.data.version:a.version
const whole=(g:T.BufferGeometry)=>{const {lite}=g.userData as {lite?:T.BufferAttribute},list=g.index&&lite?.isBufferAttribute?lite:g.index;return {list,corners:list?.count??g.attributes.position.count}}
// The shapes one behind the other, each with only the points that its list asks for. `piece` is the
// number of each, for those that are stiff.
function join(shapes:readonly T.BufferGeometry[],bends:boolean){
 let points=0,corners=0
 // Of each shape: which of its points came along, and where every one of them lies now.
 const maps=shapes.map(s=>{
  const {list,corners:n}=whole(s),at=new Int32Array(s.attributes.position.count).fill(-1),from:number[]=[];corners+=n
  for(let i=0;i<n;i++){const p=list?list.getX(i):i;if(at[p]<0){at[p]=points+from.length;from.push(p)}}
  const start=points;points+=from.length;return {at,from,start}
 })
 const g=new T.BufferGeometry(),position=new T.BufferAttribute(new Float32Array(points*3),3),index=new T.BufferAttribute(new Uint32Array(corners),1)
 const bone=bends?new T.BufferAttribute(new Uint16Array(points*4),4):undefined,weight=bends?new T.BufferAttribute(new Uint16Array(points*4),4,true):undefined,piece=bends?undefined:new T.BufferAttribute(new Uint8Array(points),1)
 const seen=new Int32Array(shapes.length).fill(-1)
 const copy=(k:number)=>{
  const {position:p,skinIndex:b,skinWeight:w}=shapes[k].attributes,{from,start}=maps[k],n=from.length;seen[k]=versionOf(p)
  const P=plain(p),out=position.array as Float32Array
  for(let i=0,t=start*3;i<n;i++){const f=from[i]*P.step+P.first;out[t++]=P.data[f];out[t++]=P.data[f+1];out[t++]=P.data[f+2]}
  if(piece)(piece.array as Uint8Array).fill(k,start,start+n)
  if(!bone)return
  const B=plain(b),V=plain(w),bones=bone.array as Uint16Array,weights=weight!.array as Uint16Array
  // One in a byte, in two or as a number: the same share of 65535.
  const much=!w.normalized?65535:V.data instanceof Uint8Array?257:1
  for(let i=0,t=start*4;i<n;i++)for(let c=0;c<4;c++,t++){bones[t]=B.data[from[i]*B.step+B.first+c];weights[t]=Math.round(V.data[from[i]*V.step+V.first+c]*much)}
 }
 for(let k=0;k<shapes.length;k++)copy(k)
 g.setAttribute('position',position);if(bone){g.setAttribute('skinIndex',bone);g.setAttribute('skinWeight',weight!)}else g.setAttribute('piece',piece!)
 g.setIndex(index)
 const prevOn=new Uint8Array(shapes.length),prevFrom=new Int32Array(shapes.length).fill(-1),prevTo=new Int32Array(shapes.length).fill(-1)
 const ranges=shapes.map(()=>({list:undefined as T.BufferAttribute|undefined,from:0,to:0}))
 let laid=false
 return {geometry:g,
  // Which of them are in the picture now. The list is only written again when that, or how much of one is drawn, has changed.
  show(on:(k:number)=>boolean){
   let dirtyPos=false
   for(let k=0;k<shapes.length;k++){
    if(versionOf(shapes[k].attributes.position)!==seen[k]){copy(k);dirtyPos=true}
   }
   if(dirtyPos){position.needsUpdate=true;if(bone){bone.needsUpdate=true;weight!.needsUpdate=true}else piece!.needsUpdate=true}
   let changed=!laid
   for(let k=0;k<shapes.length;k++){
    const active=on(k)?1:0
    if(active){
     const r=listOf(shapes[k],ranges[k])
     if(prevOn[k]!==1||prevFrom[k]!==r.from||prevTo[k]!==r.to){changed=true;prevOn[k]=1;prevFrom[k]=r.from;prevTo[k]=r.to}
    }else if(prevOn[k]!==0){
     changed=true;prevOn[k]=0;prevFrom[k]=-1;prevTo[k]=-1
    }
   }
   if(changed){
    laid=true;let n=0;const out=index.array as Uint32Array
    for(let k=0;k<shapes.length;k++){
     if(!prevOn[k])continue
     const r=ranges[k],map=maps[k].at,list=r.list
     for(let i=r.from;i<r.to;i++)out[n++]=map[list?list.getX(i):i]
    }
    g.setDrawRange(0,n);index.needsUpdate=true
   }
   return g.drawRange.count>0
  }}
}
// Whoever asks for the same pieces again gets the same shape, as long as they live: when somebody
// else comes into the picture, or for the other half of the screen.
const known=new WeakMap<T.Mesh,{owns:readonly T.Mesh[],of:readonly T.BufferGeometry[],shape:ReturnType<typeof join>}>()
export function together(owns:readonly T.Mesh[],bends:boolean){
 const had=known.get(owns[0]);if(had&&had.owns.length===owns.length&&owns.every((o,k)=>o===had.owns[k]&&o.geometry===had.of[k]))return had.shape
 const of=owns.map(o=>o.geometry),shape=join(of,bends);known.set(owns[0],{owns:[...owns],of,shape});return shape
}

const shownUnder=(o:T.Object3D,stop:T.Object3D)=>{for(let q:T.Object3D|null=o;q&&q!==stop;q=q.parent)if(!q.visible)return false;return true}
const followMat=(o:T.Mesh,rep:T.Mesh)=>Object.defineProperty(o,'material',{get:()=>rep.material,set(){},configurable:true,enumerable:true})
const isF16=(a:unknown):boolean=>a instanceof T.Float16BufferAttribute||!!(a as {isFloat16BufferAttribute?:boolean}).isFloat16BufferAttribute
const attrKey=(g:T.BufferGeometry)=>Object.entries(g.attributes).map(([k,a])=>k+':'+a.itemSize+':'+(a instanceof T.BufferAttribute?a.array.constructor.name:'I')+':'+(+a.normalized)+':'+(+isF16(a))).sort().join(',')+'|'+(g.index?1:0)

// Merge identical-material dynamic strap meshes (L+R Reins, L+R Stirrup leathers) into 1 draw call.
function mergeDynamicStraps(root:T.Object3D,owns:T.Mesh[],name:string){
 const first=owns[0],g0=first.geometry,attrNames=Object.keys(g0.attributes)
 let totalVerts=0,totalIdx=0
 const vOffs:number[]=[]
 for(const o of owns){vOffs.push(totalVerts);totalVerts+=o.geometry.attributes.position.count;totalIdx+=o.geometry.index!.count}
 const g=new T.BufferGeometry()
 const dstAttrs:Record<string,T.BufferAttribute>={}
 const versions:Int32Array[]=[]
 for(let ai=0;ai<attrNames.length;ai++){
  const k=attrNames[ai],a0=g0.attributes[k] as T.BufferAttribute,sz=a0.itemSize
  const Ctor=a0.array.constructor as new(n:number)=>T.TypedArray
  const buf=new Ctor(totalVerts*sz)
  const attr=(isF16(a0)?new T.Float16BufferAttribute(buf as Uint16Array,sz):new T.BufferAttribute(buf,sz,a0.normalized)).setUsage(a0.usage)
  for(let j=0;j<owns.length;j++){
   const src=owns[j].geometry.attributes[k] as T.BufferAttribute
   buf.set(src.array as never,vOffs[j]*sz)
  }
  g.setAttribute(k,attr);dstAttrs[k]=attr
  const vs=new Int32Array(owns.length)
  for(let j=0;j<owns.length;j++)vs[j]=(owns[j].geometry.attributes[k] as T.BufferAttribute).version
  versions.push(vs)
 }
 const idxArr=totalVerts>65535?new Uint32Array(totalIdx):new Uint16Array(totalIdx)
 let ix=0
 for(let j=0;j<owns.length;j++){
  const src=owns[j].geometry.index!.array,off=vOffs[j]
  for(let i=0;i<src.length;i++)idxArr[ix++]=src[i]+off
 }
 g.setIndex(new T.BufferAttribute(idxArr,1))
 const merged=new T.Mesh(g,first.material)
 merged.name=name;merged.frustumCulled=false;merged.castShadow=false;merged.receiveShadow=first.receiveShadow
 followMat(merged,first)
 const origRender=first.onBeforeRender
 merged.onBeforeRender=(r,s,c,geo,mat,grp)=>{
  if(origRender&&origRender!==T.Object3D.prototype.onBeforeRender)origRender.call(first,r,s,c,geo,mat,grp)
  let anyVis=false
  for(let j=0;j<owns.length;j++)if(owns[j].visible)anyVis=true
  if(!anyVis){g.setDrawRange(0,0);return}
  g.setDrawRange(0,totalIdx)
  for(let ai=0;ai<attrNames.length;ai++){
   const k=attrNames[ai],dst=dstAttrs[k],sz=dst.itemSize,vs=versions[ai]
   let dirty=false
   for(let j=0;j<owns.length;j++){
    const src=owns[j].geometry.attributes[k] as T.BufferAttribute
    if(src.version!==vs[j]){
     vs[j]=src.version
     ;(dst.array as Float32Array).set(src.array as Float32Array,vOffs[j]*sz)
     dirty=true
    }
   }
   if(dirty)dst.needsUpdate=true
  }
 }
 for(const o of owns){o.layers.mask=0;o.castShadow=false}
 root.add(merged)
 return merged
}

// Merge L+R Rein billet meshes (rigid holders directly under root) into 1 BatchedMesh.
function mergeBillets(root:T.Object3D,holders:T.Object3D[],meshes:T.Mesh[]){
 const rep=meshes[0]
 let verts=0,idx=0
 for(const m of meshes){verts+=m.geometry.attributes.position.count;idx+=m.geometry.index?.count??0}
 const b=new T.BatchedMesh(meshes.length,verts,idx,rep.material as T.Material)
 b.sortObjects=false;b.perObjectFrustumCulled=false;b.frustumCulled=false
 b.name='Rein billets';b.castShadow=false;b.receiveShadow=rep.receiveShadow
 followMat(b,rep)
 const ids:number[]=[]
 for(let i=0;i<meshes.length;i++){
  const id=b.addInstance(b.addGeometry(meshes[i].geometry))
  holders[i].updateMatrix();b.setMatrixAt(id,holders[i].matrix)
  ids.push(id);meshes[i].layers.mask=0;meshes[i].castShadow=false
 }
 const orig=b.onBeforeRender.bind(b) as (...a:unknown[])=>void
 b.onBeforeRender=(r,s,c,g,m,...rest)=>{
  for(let i=0;i<holders.length;i++){
   const on=holders[i].visible&&meshes[i].visible
   b.setVisibleAt(ids[i],on)
   if(on){holders[i].updateMatrix();b.setMatrixAt(ids[i],holders[i].matrix)}
  }
  orig(r,s,c,g,m,...rest)
 }
 root.add(b)
 return b
}

// Consolidate horse + tack + strap draw calls on an actor root:
// 1. All opaque skinned horse+tack+plait shadow casters sharing a skeleton -> 1 shadow-only SkinnedMesh.
// 2. Matching L+R dynamic straps (Reins, Stirrup leathers) -> 1 dynamic Mesh per kind.
// 3. Matching L+R Rein billets -> 1 BatchedMesh.
// 4. All non-skinned strap/billet/tail shadow casters -> 1 shadow-only Mesh.
// Preserves all original scene nodes, names, materials, motion vectors, and close-up fidelity.
export function bundlePair(root:T.Object3D){
 if(root.userData.bundledPair)return
 root.userData.bundledPair=true
 const skinnedGroups:T.SkinnedMesh[][]=[]
 const dynamicByKind=new Map<string,T.Mesh[]>()
 const billetHolders:T.Object3D[]=[],billetMeshes:T.Mesh[]=[]
 const strapShadows:{mesh:T.Mesh,holder?:T.Object3D}[]=[]
 root.traverse(o=>{
  if(!(o instanceof T.Mesh)||o instanceof T.InstancedMesh||o instanceof T.BatchedMesh||Array.isArray(o.material))return
  const m=o.material as T.Material
  if(o instanceof T.SkinnedMesh){
   if(!o.castShadow||m.transparent||o.customDepthMaterial||o.name==='Rider suit')return
   const g=skinnedGroups.find(l=>l[0].skeleton===o.skeleton&&l[0].bindMatrix.equals(o.bindMatrix))
   if(g)g.push(o);else skinnedGroups.push([o])
   return
  }
  if(!m.transparent&&!o.customDepthMaterial){
   const parent=o.parent
   if(parent&&parent.name==='Rein billet'&&parent.parent===root&&o.geometry.attributes.position instanceof T.BufferAttribute){
    billetHolders.push(parent);billetMeshes.push(o)
    if(o.castShadow)strapShadows.push({mesh:o,holder:parent})
    return
   }
   if(parent===root&&(o.name==='Rein'||o.name==='Leather')&&o.geometry.index&&o.geometry.attributes.position instanceof T.BufferAttribute){
    const key=o.name+'|'+m.uuid+'|'+attrKey(o.geometry)
    let list=dynamicByKind.get(key);if(!list)dynamicByKind.set(key,list=[]);list.push(o)
    if(o.castShadow)strapShadows.push({mesh:o})
    return
   }
   if(parent===root&&o.castShadow&&(o.name==='Rein bight'||o.name==='Tail')&&o.geometry.attributes.position instanceof T.BufferAttribute){
    strapShadows.push({mesh:o})
   }
  }
 })
 // 1. Unified skinned horse + tack shadow caster (uses dedicated geometry independent of broadcast motion cache).
 for(const owns of skinnedGroups){
  if(owns.length<2)continue
  const shape=join(owns.map(o=>o.geometry),true)
  const mat=new T.MeshBasicMaterial({colorWrite:false})
  const shade=new T.SkinnedMesh(shape.geometry,mat)
  shade.skeleton=owns[0].skeleton;shade.bindMatrix.copy(owns[0].bindMatrix);shade.bindMatrixInverse.copy(owns[0].bindMatrixInverse);shade.bindMode=owns[0].bindMode
  shade.name='Horse shadow';shade.frustumCulled=false;shade.castShadow=true;shade.receiveShadow=false;shade.userData.shadowOnly=true;shade.userData.whole=shape.geometry
  shadowOnly(shade)
  shade.onBeforeShadow=()=>{shade.visible=shape.show(k=>owns[k].visible&&shownUnder(owns[k],root))}
  for(const o of owns)o.castShadow=false
  ;(owns[0].parent??root).add(shade)
 }
 // 2. Merge L+R dynamic Reins and Stirrup leathers in scene pass.
 for(const list of dynamicByKind.values()){
  if(list.length>=2)mergeDynamicStraps(root,list,list[0].name==='Rein'?'Reins':'Stirrup leathers')
 }
 // 3. Merge L+R Rein billets in scene pass.
 if(billetMeshes.length>=2){
  const m0=billetMeshes[0].material,k0=attrKey(billetMeshes[0].geometry)
  if(billetMeshes.every(m=>m.material===m0&&attrKey(m.geometry)===k0))mergeBillets(root,billetHolders,billetMeshes)
 }
 // 4. Unify all non-skinned strap/billet/tail shadows into 1 shadow-only Mesh.
 if(strapShadows.length>=2){
  let totalVerts=0,totalIdx=0
  const entries=strapShadows.map(({mesh,holder})=>{
   const g=mesh.geometry,pos=g.attributes.position as T.BufferAttribute,idx=g.index
   const vStart=totalVerts,vCount=pos.count,iCount=idx?idx.count:vCount
   totalVerts+=vCount;totalIdx+=iCount
   return {mesh,holder,pos,idx,vStart,vCount,iCount,ver:-1}
  })
  const outPos=new Float32Array(totalVerts*3),outIdx=new Uint32Array(totalIdx)
  const posAttr=new T.BufferAttribute(outPos,3).setUsage(T.DynamicDrawUsage)
  const idxAttr=new T.BufferAttribute(outIdx,1).setUsage(T.DynamicDrawUsage)
  const g=new T.BufferGeometry();g.setAttribute('position',posAttr);g.setIndex(idxAttr)
  const mat=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide})
  const shade=new T.Mesh(g,mat)
  shade.name='Strap shadow';shade.frustumCulled=false;shade.castShadow=true;shade.receiveShadow=false;shade.userData.shadowOnly=true;shade.userData.whole=g
  shadowOnly(shade)
  const prevVis=new Uint8Array(entries.length),prevCount=new Int32Array(entries.length).fill(-1)
  let laid=false
  shade.onBeforeShadow=()=>{
   let posDirty=false,idxDirty=!laid
   for(let e=0;e<entries.length;e++){
    const it=entries[e],vis=it.mesh.visible&&shownUnder(it.mesh,root)?1:0
    const g_=it.mesh.geometry,maxI=it.idx?it.idx.count:it.vCount
    const drawN=vis?Math.min(maxI,Math.max(0,g_.drawRange.count===Infinity?maxI:g_.drawRange.count)):0
    if(vis!==prevVis[e]||drawN!==prevCount[e]){prevVis[e]=vis;prevCount[e]=drawN;idxDirty=true}
    if(!vis||drawN<=0)continue
    if(it.holder){
     it.holder.updateMatrix()
     const me=it.holder.matrix.elements,src=it.pos.array as Float32Array
     const m0=me[0],m1=me[1],m2=me[2],m4=me[4],m5=me[5],m6=me[6],m8=me[8],m9=me[9],m10=me[10],m12=me[12],m13=me[13],m14=me[14]
     let dst=it.vStart*3
     for(let i=0,n=it.vCount*3;i<n;i+=3){
      const x=src[i],y=src[i+1],z=src[i+2]
      outPos[dst++]=m0*x+m4*y+m8*z+m12;outPos[dst++]=m1*x+m5*y+m9*z+m13;outPos[dst++]=m2*x+m6*y+m10*z+m14
     }
     posDirty=true
    }else if(it.pos.version!==it.ver){
     it.ver=it.pos.version
     outPos.set(it.pos.array as Float32Array,it.vStart*3)
     posDirty=true
    }
   }
   if(posDirty)posAttr.needsUpdate=true
   if(idxDirty){
    laid=true;let n=0
    for(let e=0;e<entries.length;e++){
     const cnt=prevCount[e];if(!prevVis[e]||cnt<=0)continue
     const it=entries[e],off=it.vStart,start=it.mesh.geometry.drawRange.start
     if(it.idx){const arr=it.idx.array;for(let i=start,end=Math.min(arr.length,start+cnt);i<end;i++)outIdx[n++]=arr[i]+off}
     else{for(let i=start,end=Math.min(it.vCount,start+cnt);i<end;i++)outIdx[n++]=i+off}
    }
    g.setDrawRange(0,n);idxAttr.needsUpdate=true
   }
   shade.visible=g.drawRange.count>0
  }
  for(const {mesh} of strapShadows)mesh.castShadow=false
  root.add(shade)
 }
}
