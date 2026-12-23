// The other pairs of the prize-giving. They are built like the pair of the player,
// each with a coat, a kit and a body of its own, from the light models. They are
// there for one ceremony and gone after it.
import * as T from 'three'
import {coats} from '../../../content/coats'
import {dice,pickOf} from '../../../content/people'
import {stock,turnouts,type Horse,type Rider} from '../../../content/wardrobe'
import {subject} from '../../broadcast'
import {builds} from '../../horse/build'
import {soakPair} from '../../light/soak'
import {separate,withDetail} from '../../mesh'
import {pair} from '../../pair'
import {receiveLight} from '../../riding-light'
import {pronounOf} from '../pronouns'
import type {Course} from '../../../content/courses'
import type {Placed} from './when'
export type Actor=ReturnType<typeof pair>
// Colours that a field really has: mostly bays, some chestnuts, a grey or two.
const usual=['bright','bright','darkbay','darkbay','seal','chestnut','chestnut','liver','dapple','fleabitten','black','dappledbay','flaxen','steel'].filter(k=>k in coats)
// What a rider and a horse whom nobody has drawn look like. The name decides, so they
// look the same whenever they come. `taken` are the coats that stand beside it.
export function looksOf(who:Placed,taken:readonly string[]=[]){
 const r=dice('honour',who.name,who.horse),free=usual.filter(k=>!taken.includes(k)),coat=pickOf(r,free.length?free:usual),shape=Math.floor(r()*6),set=pickOf(r,turnouts),sex=pronounOf(who.name)
 // Two of the three figures are women and one is a man.
 const body=sex==='he'?1:sex==='she'?(r()<.5?0:2):Math.floor(r()*3)
 const white=['none','none','sock','pastern'],horse:Horse={...stock.horses[shape],...set.horse,name:who.horse,coat,face:pickOf(r,['none','star','stripe','star','snip']),legs:[0,1,2,3].map(()=>pickOf(r,white)) as Horse['legs'],mane:'plaited',bonnet:r()<.5?'plain':'none',boots:'open',breast:'plate',rider:body}
 const rider:Rider={...stock.riders[body],...set.rider,name:who.name,team:who.team,number:100+Math.floor(r()*250),hair:pickOf(r,['brown','dark','blonde','chestnut','black'])}
 return {mount:shape,horse,rider,who:body,build:builds[shape]}
}
// The short lists of triangles, for good: these pairs are never seen as close as yours.
const short=(root:T.Object3D)=>{
 root.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  const g=o.geometry as T.BufferGeometry,{lite,liteBase=0,base=0}=g.userData as {lite?:T.BufferAttribute,liteBase?:number,base?:number}
  if(!lite?.isBufferAttribute||!g.index||g.index===lite)return
  const own=new T.BufferGeometry();for(const [k,a] of Object.entries(g.attributes))own.setAttribute(k,a)
  own.setIndex(lite);if(g.drawRange.count===base&&base<g.index.count)own.drawRange.count=liteBase
  own.boundingSphere=g.boundingSphere;own.boundingBox=g.boundingBox;own.userData={part:g.userData.part};o.geometry=own
 })
}
export type Friend={actor:Actor,drop:()=>void}
export function friend(sc:T.Scene,model:T.Object3D,course:Course,who:Placed,taken:readonly string[],light:T.Data3DTexture|undefined):Friend{
 const look=looksOf(who,taken)
 // Drawn over a course of nobody, or it would wear the coat of the player's career.
 const actor=withDetail(true,()=>pair(model,look.mount,course.mode,true,{...course,entry:undefined},false,look)),root=actor.root
 separate(root);short(root);subject(root);soakPair(root);const undo=light&&receiveLight(root,light)
 root.name='Placed '+who.place;sc.add(root)
 return {actor,drop(){
  sc.remove(root);undo?.()
  // Fitted parts share their vertices with your own pair and stay on the card. What
  // was made for this one goes.
  const mats=new Set<T.Material>();root.traverse(o=>{
   if(!(o instanceof T.Mesh))return
   mats.add(o.material as T.Material);if(o instanceof T.SkinnedMesh)o.skeleton.dispose();else if(!o.geometry.userData.part)o.geometry.dispose()
  })
  mats.forEach(m=>{if(!m.userData.kept)m.dispose()})
 }}
}
export const coatOf=(who:Placed,taken:readonly string[])=>looksOf(who,taken).horse.coat
