// Script's side of engine/anim/coat.h: the skirts, the shoulders and the elbows of one rider's coat. What belongs to them is measured
// by web/costume/skirts.ts, raised.ts and elbow.ts there, once for every coat, and handed over the first time it is needed.
import type * as T from 'three'
import type {Suit} from '../people/suit'
import type {Skirts} from '../costume/skirts'
import type {Side} from '../costume/raised'
import {ending,engine,type Exports} from './engine'
import {canonicalSkeleton,type EngineSkeleton} from './skeleton'
type Bones=readonly {matrix:T.Matrix4}[]
interface Coats{
 eq_coat_make(count:number,bones:number):number
 eq_coat_part(c:number,part:number):number
 eq_coat_bind?(c:number,skel:number):void
 eq_coat_bones(c:number):void
 eq_coat_free(c:number):void
 eq_skirts_make(c:number,coat:number,legs:number,cloth:number,leg:number):number
 eq_skirts_part(s:number,part:number):number
 eq_coat_lay(c:number,s:number,pelvis:number,had:number,errand:number):void
 eq_sleeve_make(c:number,places:number,free:number,corners:number,faces:number,parts:number):number
 eq_sleeve_part(s:number,part:number):number
 eq_sleeve_lay(c:number,s:number,much:number):void
 eq_crook_make(c:number,corners:number,bends:number):number
 eq_crook_part(k:number,part:number):number
 eq_crook_lay(c:number,k:number,from:number,share:number):void
}
// How the corners of an elbow lie at each of a few bends.
export type Crook={side:Pick<Side,'corners'>,places:readonly Float32Array[],normals:readonly Int8Array[]}
const CORNER=24,MOST=128
// moved: the memory has grown, and the arrays are new ones.
export function coatEngine({buffers:{position:p,normal:q,skinIndex:j,skinWeight:w}}:Suit,moved:()=>void){
 const e=engine();if(!e)return
 const x=e.x as Exports&Coats,coat=e.run(()=>x.eq_coat_make(p.count,MOST)),sleeves=new Map<Side,number>(),crooks=new Map<Crook,number>(),errand=e.errand();let hips=0,joints=0,frames!:Float32Array,boundSkel:EngineSkeleton|undefined,boundBones:Bones|undefined
 const floats=(at:number,n:number)=>new Float32Array(x.memory.buffer as ArrayBuffer,at,n),ints=(at:number,n:number)=>new Int32Array(x.memory.buffer,at,n),signed=(at:number,n:number)=>new Int8Array(x.memory.buffer as ArrayBuffer,at,n)
 // Place, slope, bones and pull of these corners, 24 bytes each.
 const corners=(to:number,list:ArrayLike<number>,from=0)=>{
  const n=list.length,f=floats(to+CORNER*from,6*n),b=e.u8(to+CORNER*from,CORNER*n),P=p.array,Q=q.array,J=j.array,W=w.array
  for(let k=0;k<n;k++){const i=list[k];for(let e=0;e<3;e++)f[6*k+e]=P[3*i+e];for(let e=0;e<4;e++){b[CORNER*k+12+e]=Q[4*i+e];b[CORNER*k+16+e]=J[4*i+e];b[CORNER*k+20+e]=W[4*i+e]}}
 }
 // Shoulders and skirts are laid while script goes on, in one go, when all bones are where this picture has them.
 const begin=(bones:Bones,skirts:number,had:boolean)=>{
  errand.end()
  if(bones!==boundBones&&typeof x.eq_coat_bind==='function'){
   boundBones=bones;boundSkel=canonicalSkeleton(e,bones)
   if(boundSkel){x.eq_coat_bind(coat,boundSkel.ptr);boundSkel.addReader(errand)}
  }
  if(!boundSkel){for(let i=0;i<bones.length&&i<MOST;i++)frames.set(bones[i].matrix.elements,16*i)}
  x.eq_coat_bones(coat);x.eq_coat_lay(coat,skirts,0,+had,errand.at);errand.begun();joints=0
 }
 const own={
  at:p.array as Float32Array<ArrayBuffer>,up:q.array as Int8Array<ArrayBuffer>,
  look(){this.at=floats(x.eq_coat_part(coat,0),3*p.count);this.up=signed(x.eq_coat_part(coat,1),4*p.count);frames=floats(x.eq_coat_part(coat,2),16*MOST);moved()},
  errand,
  // had: whether they have hung since script last put them back.
  skirts(s:Skirts,bones:Bones,had:boolean){
   if(!hips){
    const {coat:own,legs,faces:[cloth,twill],free}=s;hips=e.run(()=>x.eq_skirts_make(coat,own.length,legs.length,cloth.length/3,twill.length/3));const of=(i:number)=>x.eq_skirts_part(hips,i)
    ints(of(0),own.length).set(own);floats(of(1),own.length).set(free);ints(of(2),cloth.length).set(cloth);ints(of(3),twill.length).set(twill);corners(of(4),own);corners(of(4),legs,own.length)
   }
   begin(bones,hips,had)
  },
  // Asks for a shoulder. rest() lays it, if the skirts have not taken it along.
  rest(bones:Bones){if(joints)begin(bones,0,true)},
  sleeve(s:Side,much:number){
   let l=sleeves.get(s)
   if(!l){
    const n=s.corners.length;l=e.run(()=>x.eq_sleeve_make(coat,s.at.length,s.free,n,s.faces.length/3,s.bone.length));sleeves.set(s,l);const of=(i:number)=>x.eq_sleeve_part(l!,i)
    corners(of(0),s.at);floats(of(1),s.free).set(s.much);ints(of(2),s.free+1).set(s.first);ints(of(3),s.bone.length).set(s.bone);floats(of(4),s.part.length).set(s.part);floats(of(5),s.away.length).set(s.away);ints(of(6),s.faces.length).set(s.faces);ints(of(7),n).set(s.corners);ints(of(8),n).set(s.to);signed(of(9),n).set(s.sign)
    const look=signed(of(10),4*n);for(let k=0;k<n;k++)for(let e=0;e<4;e++)look[4*k+e]=q.array[4*s.corners[k]+e]
   }
   errand.end();x.eq_sleeve_lay(coat,l,much);joints++
  },
  // Between the bend `from` and the next one.
  crook(s:Crook,from:number,share:number){
   let l=crooks.get(s)
   if(!l){
    const n=s.side.corners.length;l=e.run(()=>x.eq_crook_make(coat,n,s.places.length));crooks.set(s,l);ints(x.eq_crook_part(l,0),n).set(s.side.corners)
    s.places.forEach((a,i)=>floats(x.eq_crook_part(l!,1)+12*n*i,3*n).set(a));s.normals.forEach((a,i)=>signed(x.eq_crook_part(l!,2)+3*n*i,3*n).set(a))
   }
   errand.end();x.eq_crook_lay(coat,l,from,share);joints++
  }
 }
 e.keep(own,ending('eq_coat_free',coat),errand);own.at.set(p.array);own.up.set(q.array);return own
}
export type CoatEngine=NonNullable<ReturnType<typeof coatEngine>>
