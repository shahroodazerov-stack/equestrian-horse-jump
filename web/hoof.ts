import * as T from 'three'

// The forward bearing edge is 3 mm inside the toe wall on both meshes.
// The simulation retains its flat support anchor. Roll the distal chain
// around the same point in the terrain plane, then give way to free flexion.
export const bearingToe=.078
export function heelRoll(x:number,flex:number,speed:number){
 if(x>=.56||speed<=6.6||flex>=.79)return 0
 const smooth=(n:number)=>{const u=Math.min(1,Math.max(0,n));return u*u*(3-2*u)}
 return .57*smooth((speed-6.6)/2.2)*smooth((.56-x)/.64)*smooth((.79-flex)/.76)
}
export function breakover(sole:T.Matrix4,x:number,flex:number,speed:number){
 const angle=heelRoll(x,flex,speed)
 if(!angle)return
 const c=Math.cos(angle),s=Math.sin(angle)
 const m=new T.Matrix4().makeRotationZ(-angle)
 m.setPosition(bearingToe*(1-c),bearingToe*s,0)
 sole.multiply(m)
}
