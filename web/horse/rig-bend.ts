// A back that bends. In body.glb everything from the withers to the last rib hangs
// on one joint, and the loin turns within a hand's breadth. Here the skin gets a
// longer way to do it in: behind the saddle the weight goes over to the loin little
// by little, and in front of it to a joint of its own, Chest, that carries withers,
// breast, shoulders and the root of the neck. Only what lies right under the rider stays on
// Spine: pommel and cantle give a little with the back below them, or the back would be a
// board as long as the saddle and bend at its two ends only.
// It works on whatever is skinned to the horse, by place alone, so that skin, cloth,
// strap and hair at one spot move as one. The files on the disk stay as they are.
import * as T from 'three'
import {clip} from '../mesh'

export const CHEST='Chest'
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// Shares of the weight of Spine that go to the front and to the back at this place.
export const share=(x:number)=>[.92*smooth((x-.06)/.32),.92*smooth((-.05-x)/.38)] as const
const done=new WeakSet<object>()

// Adds the joint to a skeleton. It rests where all joints rest.
export function limber(skeleton:T.Skeleton){
 const at=skeleton.bones.findIndex(b=>b.name==='Spine')
 if(skeleton.bones.some(b=>b.name===CHEST)||at<0)return skeleton
 const chest=new T.Bone();chest.name=CHEST;skeleton.bones[at].parent?.add(chest)
 // A copied skeleton shares its list of inverses with the model it came from, so the list
 // is made anew. The list of bones is its own.
 skeleton.bones.push(chest);skeleton.boneInverses=[...skeleton.boneInverses,skeleton.boneInverses[at].clone()];skeleton.init()
 return skeleton
}
// Once for each list of weights: horses share geometries, and the bodies of build.ts
// are new geometries over the old lists.
export function supple(mesh:T.SkinnedMesh){
 const g=mesh.geometry,bones=mesh.skeleton.bones,id=(n:string)=>bones.findIndex(b=>b.name===n)
 const spine=id('Spine'),loin=id('Loin'),chest=id(CHEST)
 const weights=g.attributes.skinWeight
 if(chest<0||!g.attributes.skinIndex||done.has(weights))return
 done.add(weights)
 // The place in the standing horse before any body bent it, or two bodies would disagree.
 const {skinIndex:j,skinWeight:w}=g.attributes,p=g.attributes.rest??g.attributes.position
 for(let i=0;i<p.count;i++){
  let from=-1;for(let k=0;k<4;k++)if(j.getComponent(i,k)===spine&&w.getComponent(i,k)>0)from=k
  if(from<0)continue
  const [front,rear]=share(p.getX(i)),part=front||rear,to=front?chest:loin
  if(part<.002)continue
  const have=w.getComponent(i,from),give=have*part
  let slot=-1;for(let k=0;k<4;k++)if(j.getComponent(i,k)===to&&w.getComponent(i,k)>0)slot=k
  if(slot<0)for(let k=0;k<4;k++)if(!(w.getComponent(i,k)>0))slot=k
  if(slot<0){
   // All four places are taken. The lightest hands over, or the spine itself.
   let least=from;for(let k=0;k<4;k++)if(w.getComponent(i,k)<w.getComponent(i,least))least=k
   if(least===from||give<=w.getComponent(i,least)){if(part>.5)j.setComponent(i,from,to);continue}
   const lost=w.getComponent(i,least);j.setComponent(i,least,to);w.setComponent(i,least,give+lost);w.setComponent(i,from,have-give);continue
  }
  const old=j.getComponent(i,slot)===to?w.getComponent(i,slot):0
  j.setComponent(i,slot,to);w.setComponent(i,slot,old+give);w.setComponent(i,from,have-give)
 }
 j.needsUpdate=w.needsUpdate=true
}
