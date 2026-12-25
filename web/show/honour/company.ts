// The other pairs of the prize-giving. They are built like the pair of the player,
// each with a coat, a kit and a body of its own, from the light models. They are
// there for one ceremony and gone after it.
import * as T from 'three'
import {MeshoptSimplifier} from 'meshoptimizer'
import {coats} from '../../../content/coats'
import {dice,pickOf} from '../../../content/people'
import {stock,turnouts,type Horse,type Rider} from '../../../content/wardrobe'
import {subject} from '../../broadcast'
import {builds} from '../../horse/build'
import {lookOf} from '../../wardrobe'
import {soakPair} from '../../light/soak'
import {separate,withDetail} from '../../mesh'
import {pair} from '../../pair'
import {receiveLight} from '../../riding-light'
import {bright} from '../../interface/team'
import {riderOf} from '../../people/ride-rivals'
import {loadRider,riderReady} from '../../rider'
import {farTack} from '../../costume/far-tack'
import {castFor,whoOf} from '../../faces/rival'
import {faceComes} from '../../faces/kin'
import type {Course} from '../../../content/courses'
import type {Placed} from './when'
export type Actor=ReturnType<typeof pair>
// Colours that a field really has: mostly bays, some chestnuts, a grey or two.
const usual=['bright','bright','darkbay','darkbay','seal','chestnut','chestnut','liver','dapple','fleabitten','black','dappledbay','flaxen','steel'].filter(k=>k in coats)
// What a rider and a horse whom nobody has drawn look like. The name decides, so they
// look the same whenever they come. `taken` are the coats that stand beside it: three
// bays in a row are true to life, but nobody could tell them apart from the stand. A colour
// in it, #rrggbb, is a jacket or a saddle cloth beside them, and theirs is another one.
// Every mane is plaited, as it is for a day on which one may win.
// Cloth that is really seen in a ring, and how far two colours are from each other.
const cloth=['#1d3f86','#6e1019','#8b9097','#10382f','#a01c22','#1c4f5c','#101f3d','#4c1f3a']
const parts=(c:string)=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),apart=(a:string,b:string)=>Math.hypot(...parts(a).map((v,i)=>v-parts(b)[i]))
// player: which rider the player rides, so that nobody here is that rider's twin.
export function looksOf(who:Placed,taken:readonly string[]=[],player=-1){
 const r=dice('honour',who.name,who.horse),family=(k:string)=>coats[k as keyof typeof coats]?.group,near=taken.map(family),free=usual.filter(k=>!near.includes(family(k))),coat=pickOf(r,free.length?free:usual),shape=Math.floor(r()*6),set=pickOf(r,turnouts)
 // Body, skin, hair and jacket are the person's, whatever horse comes with them.
 const cast=castFor(who.name,player,who.team),body=cast.who
 const white=['none','none','sock','pastern'],horse:Horse={...stock.horses[shape],...set.horse,name:who.horse,coat,face:pickOf(r,['none','star','stripe','star','snip']),legs:[0,1,2,3].map(()=>pickOf(r,white)) as Horse['legs'],mane:'plaited',bonnet:r()<.5?'plain':'none',boots:'open',breast:'plate',rider:body}
 // Halvard, Luana and Valentin come as themselves.
 const rival=riderOf(who.name),{jacket,collar,vest,silk,skin,hair,number}=cast.kit,like=who.like??cast.kit.like,rider:Rider=rival?.kit??{...stock.riders[body],...set.rider,name:who.name,team:who.team,number,skin,hair,jacket,collar,vest,silk,like}
 // Side by side with somebody the two have to be told apart at a glance.
 const seen=taken.filter(c=>c[0]==='#'),clear=(c:string)=>seen.every(q=>apart(q,c)>72)
 if(seen.length){
  const free=cloth.filter(clear)
  if(!rival&&!clear(rider.jacket)&&free.length){rider.jacket=pickOf(r,free);rider.collar=rider.vest='#151313';rider.silk=rider.jacket}
  if(!clear(horse.pad)){horse.pad=clear(rider.jacket)?rider.jacket:'#f4f3ee';horse.cap=horse.pad}
 }
 return {mount:shape,horse,rider,who:body,build:builds[shape]}
}
// These pairs are never seen as close as yours. Hairs, stitches and buttons stay away,
// and everything else is drawn with a fraction of its triangles over the same vertices.
// The list is worked out once for each part and kept.
const unseen=/^(whiskers|thread|wisps|Rider (locks|badge|hard)|Rein bight)$/
const share:[RegExp,number][]=[[/Thalia/,.42],[/boot|plaits/,.2],[/Rider (hide|linen)/,.3],[/^(Rider|Tail)/,.35]]
const lean=new WeakMap<T.BufferGeometry,T.BufferGeometry>()
function leaner(g:T.BufferGeometry,part:number,off=.006){
 const known=lean.get(g);if(known)return known
 const p=g.getAttribute('position'),{lite}=g.userData as {lite?:T.BufferAttribute},from=g.index!
 // What is worn is the first part of the full list. The short list is only the measure of how few it may be: a plait of the forelock came out of the ear bonnet by it.
 const n=Math.min(from.count,g.drawRange.count),few_=lite?.isBufferAttribute?Math.min(1,lite.count/from.count):1,list=new Uint32Array(n),at=new Float32Array(3*p.count)
 for(let i=0;i<n;i++)list[i]=from.getX(i)
 for(let i=0;i<p.count;i++){at[3*i]=p.getX(i);at[3*i+1]=p.getY(i);at[3*i+2]=p.getZ(i)}
 // No surface moves by more than about six millimetres.
 const [few]=MeshoptSimplifier.simplify(list,at,3,3*Math.floor(n*few_*part/3),.006/MeshoptSimplifier.getScale(at,3))
 const own=new T.BufferGeometry();for(const [k,a] of Object.entries(g.attributes))own.setAttribute(k,a)
 own.setIndex(new T.BufferAttribute(few,1));own.boundingSphere=g.boundingSphere;own.boundingBox=g.boundingBox;own.userData={part:g.userData.part};lean.set(g,own)
 return own
}
// A face is what everybody looks at. Six millimetres off, an eye shuts and a smile tears. It has all its triangles while the head
// is as high as a finger in the picture, the fifth part of them further off, and brows and lashes only as long as one can see them.
const FINGER=.07,GONE=.02
function facing(o:T.SkinnedMesh){
 const g=o.geometry,{lite,liteBase,base}=g.userData as {lite?:T.BufferAttribute,liteBase?:number,base?:number},full=g.index,count=g.drawRange.count,head=o.skeleton.bones.find(b=>b.name==='Head'),hairs=o.name==='Rider strand'
 if(!lite?.isBufferAttribute||!full||!head)return
 o.userData.ownLists=true // see web/lite.ts
 const him=new T.Vector3(),eye=new T.Vector3(),few=count===base?liteBase??lite.count:Math.min(count,lite.count),own=o.onBeforeRender,after=o.onAfterRender
 o.onBeforeRender=function(...all){
  own.apply(this,all);const camera=all[2] as T.PerspectiveCamera,high=.26*camera.projectionMatrix.elements[5]/(2*Math.max(.1,him.setFromMatrixPosition(head.matrixWorld).distanceTo(eye.setFromMatrixPosition(camera.matrixWorld))))
  if(high<FINGER){g.index=lite;g.drawRange.count=hairs&&high<GONE?0:few}
 }
 o.onAfterRender=function(...all){after.apply(this,all);g.index=full;g.drawRange.count=count}
}
// Of somebody who is seen close up the whole person stays as it is.
function short(root:T.Object3D,close:boolean,near:boolean){
 const gone:T.Object3D[]=[]
 root.traverse(o=>{
  if(!(o instanceof T.Mesh)||close&&o.name.startsWith('Rider ')||near&&/^Rider (eye|hair)$/.test(o.name))return
  if(unseen.test(o.name)){gone.push(o);return}
  if(o instanceof T.SkinnedMesh&&/^Rider (skin|strand)$/.test(o.name)){facing(o);o.castShadow=false;return}
  const part=share.find(([r])=>r.test(o.name))?.[1];if(o instanceof T.SkinnedMesh&&o.name.startsWith('Tack '))o.geometry=farTack(o.geometry)
  else if(part&&o instanceof T.SkinnedMesh&&o.geometry.index)o.geometry=leaner(o.geometry,part)
  // The eyes are balls of four thousand triangles.
  else if(o.geometry instanceof T.SphereGeometry)o.geometry=leaner(o.geometry,.25)
  // The shadow on the ground is made by what is large.
  if(!/Thalia|cloth|wool|twill|Rider boot|shell|Tail/.test(o.name))o.castShadow=false
 })
 for(const o of gone)o.visible=false
}
// Those who stand side by side, each with a face that none of the others has.
export function apartAll(all:readonly Placed[],player=-1):Placed[]{
 const seen:string[]=[]
 return all.map(q=>{if(q.you||q.pair!==undefined||riderOf(q.name))return q;const c=castFor(q.name,player,q.team,seen);seen.push(whoOf(c));return {...q,like:c.kit.like}})
}
export const ready=()=>MeshoptSimplifier.ready
// `drop` may be told what to do with the materials, for whoever still wants their shaders.
export type Friend={actor:Actor,drop:(material?:(m:T.Material)=>void)=>void}
// Is the player's own rider drawn with single hairs? Then nobody beside him does without.
export const fine=(own:Actor)=>!!own.root.getObjectByName('Rider single hairs')
// close: every triangle of the person. near: the head of a rider whom one looks in the face, with hairs, brows and lashes.
export function friend(sc:T.Scene,model:T.Object3D,course:Course,who:Placed,taken:readonly string[],light:T.Data3DTexture|undefined,close=false,near=close):Friend{
 const drawn=who.pair===undefined?looksOf(who,taken,course.entry?.rider):{...lookOf(who.pair),build:builds[who.pair]}
 const look=near?{...drawn,rider:{...drawn.rider,near:true}}:drawn
 // Drawn over a course of nobody, or it would wear the coat of the player's career.
 const actor=withDetail(true,()=>pair(model,look.mount,course.mode,true,{...course,entry:undefined},false,look)),root=actor.root
 separate(root);short(root,close,near);subject(root);soakPair(root);const undo=light&&receiveLight(root,light)
 root.name='Placed '+who.place;sc.add(root)
 return {actor,drop(let_=m=>m.dispose()){
  sc.remove(root);undo?.()
  // Fitted parts share their vertices with your own pair and stay on the card. What
  // was made for this one goes.
  const mats=new Set<T.Material>();root.traverse(o=>{
   if(!(o instanceof T.Mesh))return
   mats.add(o.material as T.Material);if(o instanceof T.SkinnedMesh)o.skeleton.dispose();else if(!o.geometry.userData.part)o.geometry.dispose()
  })
  mats.forEach(m=>{if(!m.userData.kept)let_(m)})
 }}
}
// The bodies of Halvard, Luana and Valentin are not there from the start. True as long as the one
// of this name is on its way: whoever draws him waits. If it can't be had, somebody else sits
// there in his clothes, as rider() does it. Everybody else needs the face alone.
const asked=new Map<number,boolean>()
export function fetching(who:Placed,player=-1):boolean{
 const n=riderOf(who.name)?.who;if(n===undefined){const {who:body,kit}=castFor(who.name,player,who.team);return faceComes(body,who.like??kit.like)}
 if(riderReady(n))return false
 if(!asked.has(n)){asked.set(n,true);loadRider(n).catch(()=>{}).then(()=>asked.set(n,false))}
 return asked.get(n)!
}
export const coatOf=(who:Placed,taken:readonly string[])=>looksOf(who,taken).horse.coat
// The colour of their coat for the plates, or of the horse's things where the coat is black.
export function wornBy(who:Placed){
 const {rider,horse}=who.pair===undefined?looksOf(who,[]):lookOf(who.pair)
 return [rider.jacket,horse.pad,rider.silk].map(bright).find(c=>c)
}
