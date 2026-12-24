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
import {soakPair} from '../../light/soak'
import {separate,withDetail} from '../../mesh'
import {pair} from '../../pair'
import {receiveLight} from '../../riding-light'
import {riderOf} from '../../people/ride-rivals'
import {loadRider,riderReady} from '../../rider'
import {pronounOf} from '../pronouns'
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
// The three riders whom everybody knows wear what is written about them in the notes of the
// career: she a grey jacket bought second-hand, he a plain old navy one, he a black one
// with thin silver piping.
const own:Record<string,Partial<Rider>>={
 'Luana Prates':{jacket:'#8b9097',collar:'#3f434a',buttons:'dark',skin:'4',hair:'black',silk:'#c39a3d',vest:'#3f434a'},
 'Halvard Nesset':{jacket:'#101f3d',collar:'#101f3d',buttons:'dark',piping:'none',skin:'1',hair:'grey',silk:'#101f3d',vest:'#0f1a30'},
 'Valentin Thorau':{jacket:'#151313',collar:'#151313',piping:'piped',pipe:'#8b9097',buttons:'silver',skin:'1',hair:'brown',gloves:'#f4f3ee',silk:'#151313',vest:'#151313'}
}
// Cloth that is really seen in a ring, and how far two colours are from each other.
const cloth=['#1d3f86','#6e1019','#8b9097','#10382f','#a01c22','#1c4f5c','#101f3d','#4c1f3a']
const parts=(c:string)=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),apart=(a:string,b:string)=>Math.hypot(...parts(a).map((v,i)=>v-parts(b)[i]))
export function looksOf(who:Placed,taken:readonly string[]=[]){
 const r=dice('honour',who.name,who.horse),family=(k:string)=>coats[k as keyof typeof coats]?.group,near=taken.map(family),free=usual.filter(k=>!near.includes(family(k))),coat=pickOf(r,free.length?free:usual),shape=Math.floor(r()*6),set=pickOf(r,turnouts),sex=pronounOf(who.name)
 // Two of the three figures are women and one is a man.
 const body=sex==='he'?1:sex==='she'?(r()<.5?0:2):Math.floor(r()*3)
 const white=['none','none','sock','pastern'],horse:Horse={...stock.horses[shape],...set.horse,name:who.horse,coat,face:pickOf(r,['none','star','stripe','star','snip']),legs:[0,1,2,3].map(()=>pickOf(r,white)) as Horse['legs'],mane:'plaited',bonnet:r()<.5?'plain':'none',boots:'open',breast:'plate',rider:body}
 const rider:Rider={...stock.riders[body],...set.rider,name:who.name,team:who.team,number:100+Math.floor(r()*250),hair:pickOf(r,['brown','dark','blonde','chestnut','black']),...own[who.name]}
 // Side by side with somebody the two have to be told apart at a glance.
 const seen=taken.filter(c=>c[0]==='#'),clear=(c:string)=>seen.every(q=>apart(q,c)>72)
 if(seen.length){
  const free=cloth.filter(clear)
  if(!own[who.name]&&!clear(rider.jacket)&&free.length){rider.jacket=pickOf(r,free);rider.collar=rider.vest='#151313';rider.silk=rider.jacket}
  if(!clear(horse.pad)){horse.pad=clear(rider.jacket)?rider.jacket:'#f4f3ee';horse.cap=horse.pad}
 }
 // Halvard, Luana and Valentin come as themselves.
 const rival=riderOf(who.name);if(rival)return {mount:shape,horse,rider:rival.kit,who:rival.who,build:builds[shape]}
 return {mount:shape,horse,rider,who:body,build:builds[shape]}
}
// These pairs are never seen as close as yours. Hairs, stitches and buttons stay away,
// and everything else is drawn with a fraction of its triangles over the same vertices.
// The list is worked out once for each part and kept.
const unseen=/^(whiskers|thread|wisps|Rider (strand|locks|badge|hard)|Rein bight)$/
const share:[RegExp,number][]=[[/Thalia/,.42],[/leather|metal|boot|plaits/,.2],[/Rider (hide|linen|skin)/,.3],[/^(Tack|Rider|Tail)/,.35]]
const lean=new WeakMap<T.BufferGeometry,T.BufferGeometry>()
function leaner(g:T.BufferGeometry,part:number){
 const known=lean.get(g);if(known)return known
 const p=g.getAttribute('position'),{lite,liteBase=0,base=0}=g.userData as {lite?:T.BufferAttribute,liteBase?:number,base?:number},from=lite?.isBufferAttribute?lite:g.index!
 const count=g.drawRange.count,n=Math.min(from.count,from===lite&&count===base&&base<g.index!.count?liteBase:count),list=new Uint32Array(n),at=new Float32Array(3*p.count)
 for(let i=0;i<n;i++)list[i]=from.getX(i)
 for(let i=0;i<p.count;i++){at[3*i]=p.getX(i);at[3*i+1]=p.getY(i);at[3*i+2]=p.getZ(i)}
 // No surface moves by more than about six millimetres.
 const [few]=MeshoptSimplifier.simplify(list,at,3,3*Math.floor(n*part/3),.006/MeshoptSimplifier.getScale(at,3))
 const own=new T.BufferGeometry();for(const [k,a] of Object.entries(g.attributes))own.setAttribute(k,a)
 own.setIndex(new T.BufferAttribute(few,1));own.boundingSphere=g.boundingSphere;own.boundingBox=g.boundingBox;own.userData={part:g.userData.part};lean.set(g,own)
 return own
}
function short(root:T.Object3D){
 const gone:T.Object3D[]=[]
 root.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  if(unseen.test(o.name)){gone.push(o);return}
  const part=share.find(([r])=>r.test(o.name))?.[1];if(part&&o instanceof T.SkinnedMesh&&o.geometry.index)o.geometry=leaner(o.geometry,part)
  // The eyes are balls of four thousand triangles.
  else if(o.geometry instanceof T.SphereGeometry)o.geometry=leaner(o.geometry,.25)
  // The shadow on the ground is made by what is large.
  if(!/Thalia|cloth|wool|twill|Rider boot|shell|Tail/.test(o.name))o.castShadow=false
 })
 for(const o of gone)o.visible=false
}
export const ready=()=>MeshoptSimplifier.ready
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
// The bodies of Halvard, Luana and Valentin are not there from the start. True as long as the one
// of this name is on its way: whoever draws him waits. If it can't be had, somebody else sits
// there in his clothes, as rider() does it.
const asked=new Map<number,boolean>()
export function fetching(name:string):boolean{
 const n=riderOf(name)?.who;if(n===undefined||riderReady(n))return false
 if(!asked.has(n)){asked.set(n,true);loadRider(n).catch(()=>{}).then(()=>asked.set(n,false))}
 return asked.get(n)!
}
export const coatOf=(who:Placed,taken:readonly string[])=>looksOf(who,taken).horse.coat
