// How the wings of a fence lean after a blow (sim/world/fence.h says how far): the
// corners of a wing turn about the edge of its foot. A blow comes in the one picture
// that nobody may lose, so the engine does it where there is one.
import * as T from 'three'
import {engine} from '../engine/engine'
import {findWings,turnWings} from '../engine/stage'
const {abs,cos,sin}=Math
// Metres from the middle of the foot to the edge it tips over, as in fence.h.
const edge=.30,turn=new T.Matrix4(),p=new T.Vector3()
export const still=255
// 0 and 1 the front left and right, 2 and 3 the back.
export type Moves=Float32Array&{length:64}
export const moves=()=>new Float32Array(64) as Moves
export const leans=(a:number)=>abs(a)>2e-5
// The way of wing `which` from where it was built, in the shape it is part of: `to` leads
// from there to the middle of the fence, and `back` again. The page draws the way of the horse as minus z.
export function lean(into:Float32Array,slot:number,to:T.Matrix4,back:T.Matrix4,which:number,a:number,spread:number){
 const c=cos(a),s=sin(a),foot=(which>1?spread:0)+(a<0?-edge:edge)
 turn.set(1,0,0,0, 0,c,s,s*foot, 0,-s,c,foot*(c-1), 0,0,0,1).premultiply(back).multiply(to).toArray(into,16*slot)
}
// Of which wing every corner is, or `still`. One bit for each wing that has any.
export function wingsOf(positions:Float32Array,to:T.Matrix4,width:number,spread:number,top:number,which:Uint8Array){
 const e=engine();if(e)return findWings(e,positions,to.elements,width,spread,top,which)
 let found=0
 for(let k=0;k<which.length;k++){
  p.fromArray(positions,3*k).applyMatrix4(to);const out=abs(p.x)-width/2;which[k]=still
  if(out>-.012&&out<1.25&&p.y>.004&&p.y<top+.08)found|=1<<(which[k]=(p.x>0?1:0)+(spread>0&&-p.z>spread/2?2:0))
 }
 return found
}
// The corners as they were built, turned by the matrix of their wing if its bit is in `moving`.
// Without `which` all are of wing 0.
export function turned(built:Float32Array,which:Uint8Array|undefined,m:Float32Array,moving:number,out:Float32Array,from=0){
 const e=engine();if(e)return turnWings(e,built,which,m,moving,out,from)
 for(let i=0,k=0;i<built.length;i+=3,k++){
  const w=which?which[k]:0,x=built[i],y=built[i+1],z=built[i+2],o=from+i,n=16*w
  if(w===still||!(moving>>w&1)){out[o]=x;out[o+1]=y;out[o+2]=z;continue}
  out[o]=m[n]*x+m[n+4]*y+m[n+8]*z+m[n+12];out[o+1]=m[n+1]*x+m[n+5]*y+m[n+9]*z+m[n+13];out[o+2]=m[n+2]*x+m[n+6]*y+m[n+10]*z+m[n+14]
 }
}
