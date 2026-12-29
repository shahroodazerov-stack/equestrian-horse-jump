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
// Four more joints between cannon and hoof: fetlock.ts turns them, Foot stays the hoof alone.
export const legs=['LH','LF','RH','RF'],PASTERN='Pastern'
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// Shares of the weight of Spine that go to the front and to the back at this place.
// The breast and the neck in front of the saddle hang on the front one alone: there up to six joints pull where a point has
// room for four, and a last crumb of Spine pushed the lightest of them out, from one point to the next. The breast cracked.
export const share=(x:number)=>[.92*smooth((x-.06)/.32)+.08*smooth((x-.38)/.14),.92*smooth((-.02-x)/.40)] as const
// How much of the weight of Foot goes to the Pastern here: nothing on the horn, all of it four
// centimetres above the hairline, which falls away towards the heel (coronet in hide.ts).
export const abovehoof=(x:number,y:number)=>smooth((y-.0725-.40*(x-(x>0?.699:-.710)))/.040)
const done=new WeakSet<object>()

// Adds the joints to a skeleton. They rest where all joints rest.
export function limber(skeleton:T.Skeleton){
 const at=skeleton.bones.findIndex(b=>b.name==='Spine')
 if(skeleton.bones.some(b=>b.name===CHEST)||at<0)return skeleton
 // A copied skeleton shares its list of inverses with the model it came from, so the list
 // is made anew. The list of bones is its own.
 skeleton.boneInverses=[...skeleton.boneInverses]
 for(const [name,like] of [[CHEST,'Spine'],...legs.map(l=>[l+PASTERN,l+'Foot'])]){
  const k=skeleton.bones.findIndex(b=>b.name===like);if(k<0)continue
  const b=new T.Bone();b.name=name;skeleton.bones[k].parent?.add(b);skeleton.bones.push(b);skeleton.boneInverses.push(skeleton.boneInverses[k].clone())
 }
 skeleton.init()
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
 // Hands a part of what joint one holds here over to joint two.
 const give=(i:number,one:number,two:number,part:number)=>{
  let from=-1;for(let k=0;k<4;k++)if(j.getComponent(i,k)===one&&w.getComponent(i,k)>0)from=k
  if(from<0||part<.002)return
  const have=w.getComponent(i,from),gives=have*part
  let slot=-1;for(let k=0;k<4;k++)if(j.getComponent(i,k)===two&&w.getComponent(i,k)>0)slot=k
  if(slot<0)for(let k=0;k<4;k++)if(!(w.getComponent(i,k)>0))slot=k
  if(slot<0){
   // All four places are taken. The lightest hands over, or the joint itself.
   if(part>.96){j.setComponent(i,from,two);return}
   let least=from;for(let k=0;k<4;k++)if(w.getComponent(i,k)<w.getComponent(i,least))least=k
   if(least===from||gives<=w.getComponent(i,least)){if(part>.5)j.setComponent(i,from,two);return}
   const lost=w.getComponent(i,least);j.setComponent(i,least,two);w.setComponent(i,least,gives+lost);w.setComponent(i,from,have-gives);return
  }
  const old=j.getComponent(i,slot)===two?w.getComponent(i,slot):0
  j.setComponent(i,slot,two);w.setComponent(i,slot,old+gives);w.setComponent(i,from,have-gives)
 }
 const hooves=legs.map(l=>['Foot',PASTERN,'Fetlock','Cannon'].map(j=>id(l+j)))
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),[front,rear]=share(x)
  give(i,spine,front?chest:loin,front||rear)
  if(y<.26)for(const [hoof,pastern,fetlock,cannon] of hooves)if(pastern>=0){
   give(i,hoof,pastern,abovehoof(x,y))
   // The skin of the fetlock was made for a joint that hardly moved, and a hand's breadth folded into lumps in front.
   // Now it gives from the middle of the pastern to the end of the cannon.
   give(i,pastern,fetlock,.42*smooth((y-.098)/.055));give(i,cannon,fetlock,.40*smooth((.238-y)/.050))
  }
 }
 j.needsUpdate=w.needsUpdate=true
}
