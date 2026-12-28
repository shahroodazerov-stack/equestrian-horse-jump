// The page's side of engine/anim/cloth/coat.h: the skirts and the shoulders of one rider's coat. What belongs to them is measured
// by web/costume/skirts.ts and web/costume/raised.ts, once for every coat, and handed over the first time it is needed.
import type * as T from 'three'
import type {Suit} from '../people/suit'
import type {Skirts} from '../costume/skirts'
import type {Side} from '../costume/raised'
import {Anim,animModule} from './anim'
type Bones=readonly {matrix:T.Matrix4}[]
const CORNER=24,MOST=128
// moved: the memory has grown, and the arrays are new ones.
export function coatEngine({buffers:{position:p,normal:q,skinIndex:j,skinWeight:w}}:Suit,moved:()=>void){
 const module=animModule();if(!module)return
 const a=new Anim(module,true),coat=a.call.coat_make(p.count,MOST),part=(i:number)=>a.call.coat_part(coat,i),sleeves=new Map<Side,number>();let hips=0,at!:Float32Array<ArrayBuffer>,up!:Int8Array<ArrayBuffer>,frames!:Float32Array
 const look=()=>{at=a.floats(part(0),3*p.count) as typeof at;up=a.signed(part(1),4*p.count) as typeof up;frames=a.floats(part(2),16*MOST);moved()}
 at=a.floats(part(0),3*p.count) as typeof at;up=a.signed(part(1),4*p.count) as typeof up;frames=a.floats(part(2),16*MOST);at.set(p.array);up.set(q.array)
 // Place, slope, bones and pull of these corners, 24 bytes each.
 const corners=(to:number,list:ArrayLike<number>,from=0)=>{
  const n=list.length,f=a.floats(to+CORNER*from,6*n),b=a.bytes(to+CORNER*from,CORNER*n),P=p.array,Q=q.array,J=j.array,W=w.array
  for(let k=0;k<n;k++){const i=list[k];for(let e=0;e<3;e++)f[6*k+e]=P[3*i+e];for(let e=0;e<4;e++){b[CORNER*k+12+e]=Q[4*i+e];b[CORNER*k+16+e]=J[4*i+e];b[CORNER*k+20+e]=W[4*i+e]}}
 }
 const pose=(bones:Bones)=>{for(let i=0;i<bones.length&&i<MOST;i++)frames.set(bones[i].matrix.elements,16*i);a.call.coat_bones(coat)}
 return {
  get at(){return at},get up(){return up},
  // How high they are lifted at most, in metres. Below nothing: they lie as they were made and nothing was written.
  skirts(s:Skirts,bones:Bones,had:boolean){
   if(!hips){
    const {coat:own,legs,faces:[cloth,twill],free}=s;hips=a.call.skirts_make(own.length,legs.length,cloth.length/3,twill.length/3);const of=(i:number)=>a.call.skirts_part(hips,i)
    a.ints(of(0),own.length).set(own);a.floats(of(1),own.length).set(free);a.ints(of(2),cloth.length).set(cloth);a.ints(of(3),twill.length).set(twill);corners(of(4),own);corners(of(4),legs,own.length);look()
   }
   pose(bones);return a.call.skirts_lay(coat,hips,0,+had)
  },
  sleeve(s:Side,bones:Bones,much:number){
   let l=sleeves.get(s)
   if(!l){
    const n=s.corners.length;l=a.call.sleeve_make(s.at.length,s.free,n,s.faces.length/3,s.bone.length);sleeves.set(s,l);const of=(i:number)=>a.call.sleeve_part(l!,i)
    corners(of(0),s.at);a.floats(of(1),s.free).set(s.much);a.ints(of(2),s.free+1).set(s.first);a.ints(of(3),s.bone.length).set(s.bone);a.floats(of(4),s.part.length).set(s.part);a.floats(of(5),s.away.length).set(s.away);a.ints(of(6),s.faces.length).set(s.faces);a.ints(of(7),n).set(s.corners);a.ints(of(8),n).set(s.to);a.signed(of(9),n).set(s.sign)
    const own=a.signed(of(10),4*n);for(let k=0;k<n;k++)for(let e=0;e<4;e++)own[4*k+e]=q.array[4*s.corners[k]+e];look()
   }
   pose(bones);a.call.sleeve_lay(coat,l,much)
  }
 }
}
export type CoatEngine=NonNullable<ReturnType<typeof coatEngine>>
