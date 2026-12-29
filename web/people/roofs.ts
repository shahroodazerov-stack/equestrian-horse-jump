// Under the roof of a tent no sun arrives, so whoever sits deep in there throws no shadow that anybody could see. The roofs of a
// ring say here where they are, and the crowd leaves these people out of the picture that the sun has of the ring.
import type * as T from 'three'

// The middle, the turn, half the length, half the depth and how high the edge of the cloth is.
export type Roof=readonly [x:number,z:number,yaw:number,long:number,wide:number,y:number]
export const roofOver=(sc:T.Object3D,...roof:Roof)=>{((sc.userData.roofs??=[]) as Roof[]).push(roof)}
// Shoes and hat both have to be in the shade, a hand inside its edge.
export function sunless(roofs:readonly Roof[],p:{x:number,y:number,z:number},sun:readonly [number,number,number]){
 if(sun[1]<.12)return false
 for(const [x,z,yaw,L,W,y] of roofs){
  const c=Math.cos(yaw),s=Math.sin(yaw);let both=true
  for(const h of [.05,1.95]){const t=(y-p.y-h)/sun[1],dx=p.x+sun[0]*t-x,dz=p.z+sun[2]*t-z;if(t<0||Math.abs(c*dx-s*dz)>L-.15||Math.abs(s*dx+c*dz)>W-.15){both=false;break}}
  if(both)return true}
 return false
}
// Found once, and again when the sun has gone on.
export function shaded<G extends {x:number,y:number,z:number}>(who:readonly G[]){
 const set=new Set<G>(),ray:[number,number,number]=[0,0,0]
 return {has:(g:G)=>set.has(g),look(sc:T.Object3D,sun:T.Camera){
  const e=sun.matrixWorld.elements,roofs=(sc.userData.roofs??[]) as Roof[]
  if(!roofs.length||Math.abs(e[8]-ray[0])+Math.abs(e[9]-ray[1])+Math.abs(e[10]-ray[2])<.004)return
  ray[0]=e[8];ray[1]=e[9];ray[2]=e[10];set.clear();for(const g of who)if(sunless(roofs,g,ray))set.add(g)}}
}
