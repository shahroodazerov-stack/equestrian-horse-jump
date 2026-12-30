// THE GROUND COMES LAST. Three.js draws what is solid in the order in which its materials were made, and the ground was made
// first. So the dearest surface of the whole picture was worked out for every point, and then stand, fences, horse and grass were
// drawn over it. Now all of them come before it, and the card leaves out each point of the ground that something hides already.
// In front of the horse in Paris that is a quarter of the work for the whole scene.
//
// Within each renderOrder group, truly opaque surfaces draw before alpha-tested cutouts (maximizing hardware Early-Z),
// grouped by WebGL program -> material.id -> front-to-back depth to minimize both program switches and fragment overdraw.
import type * as T from 'three'
type CachedObj=T.Object3D&{_eqTurn?:number,_eqTurnMat?:T.Material,_eqTurnOrd?:number}
type CachedMat=T.Material&{id?:number,_eqProg?:number,_eqProgVer?:number,_eqProgKey?:string}
type Item={id:number,object:CachedObj,material:CachedMat,groupOrder:number,renderOrder:number,z:number}
const ground=/^(Competition surface|Countryside)$/
// The sky has 20 in the arenas and comes after the ground.
const last=19
// The land around the ring runs on beneath the ring's own surface, so that surface has to be there first.
const beneath=last+.02
// What leaves no depth behind lies flat on the ground, or shines in front of it, and would vanish under it.
// Alpha-tested cutouts disable Early-Z writes, so solid opaques (alphaTest===0) precede cutouts (+0.25) in the same renderOrder.
export const turnOf=(o:T.Object3D,m:T.Material,order:number)=>
 order<0||order>=last?order
 :ground.test(o.name)&&o.userData.groundGrid&&m.depthWrite?last
 :o.name==='Surrounding ground'&&m.depthWrite?beneath
 :m.depthWrite&&m.depthTest?(m.alphaTest>0?order+.25:order)
 :last+(order+1)/(last+2)

const turn=(i:Item)=>{
 const o=i.object
 if(o._eqTurnMat===i.material&&o._eqTurnOrd===i.renderOrder)return o._eqTurn!
 const n=turnOf(o,i.material,i.renderOrder)
 o._eqTurnMat=i.material;o._eqTurnOrd=i.renderOrder;o._eqTurn=n
 return n
}

// Fast integer program-group ID: reads Three.js's compiled WebGLProgram.id when a renderer is watched,
// falling back to a cached numeric key by material shader class + cache key so identical programs stay contiguous.
let activeProps:T.WebGLRenderer['properties']|undefined
const keyIds=new Map<string,number>()
let nextKeyId=1

export function watchOrder(r:T.WebGLRenderer){
 activeProps=r.properties
}

function progId(m:CachedMat){
 if(activeProps){
  const p=(activeProps.get(m) as {currentProgram?:{id?:number}}|undefined)?.currentProgram
  if(p&&p.id!==undefined)return p.id
 }
 const ver=m.version
 if(m._eqProgVer===ver&&m._eqProg!==undefined)return m._eqProg
 const custom=typeof m.customProgramCacheKey==='function'?m.customProgramCacheKey():''
 const tag=`${m.type}|${m.alphaTest>0?1:0}|${m.side}|${custom}`
 let id=keyIds.get(tag)
 if(id===undefined){id=nextKeyId++;keyIds.set(tag,id)}
 m._eqProgVer=ver;m._eqProg=id
 return id
}

export const inOrder=(a:Item,b:Item)=>
 a.groupOrder-b.groupOrder
 ||(a.renderOrder===b.renderOrder&&a.material===b.material?0:turn(a)-turn(b))
 ||(a.material===b.material?0:progId(a.material)-progId(b.material)||a.material.id!-b.material.id!)
 ||a.z-b.z
 ||a.id-b.id
