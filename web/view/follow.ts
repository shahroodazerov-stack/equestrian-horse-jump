// Where the Follow camera stands. It rides low and close behind the horse with a
// wide lens, a little to the right, so that the ground rushes by under it, the
// places beside the ring rise above the horizon and the fence with its take-off
// stands free beside the horse.
import {clip} from '../mesh'
import {pursuit} from '../pursuit'
export type Stand={back:number,high:number,side:number,wide:number,sky:number}
export const stands={
 // metres behind the middle of the horse, above his ground and to the right,
 // degrees more than the setting, and where the horizon lies, from the top.
 free:{back:4.9,high:2.04,side:.5,wide:7,sky:.34} as Stand,
 middle:{back:4.9,high:2.04,side:0,wide:7,sky:.34} as Stand,
 // The stand up to 0.12. The far end of the setting Camera distance leads to it.
 high:{back:5.75,high:2.68,side:0,wide:0,sky:.28} as Stand
}
export const follow={
 stand:'free' as keyof typeof stands,
 near:6.1,far:7.2, // of the setting Camera distance: here it stands low, and here as high as before
 pan:.5,           // how much of the turn of the rider's head the lens makes with him
 most:.33,         // radians it ever looks into a turn
 lean:.052,        // radians it leans with the horse in a full turn, at full strength of the setting
 swing:.17         // how far it swings out behind him in a turn
}
const mix=(a:number,b:number,t:number)=>a+(b-a)*t
export function standing(f:ReturnType<ReturnType<typeof pursuit>>,dist:number,fov:number,speed:number,gaze:number){
 const own=stands[follow.stand],t=clip((dist-follow.near)/(follow.far-follow.near)),beyond=Math.max(0,dist-follow.far),pace=f.inset/.27
 const of=(k:keyof Stand)=>mix(own[k],stands.high[k],t)
 const back=of('back')+beyond+.75*Math.min(0,dist-follow.near)
 // Actual steering and the way the rider looks to the next fence, never more than most.
 const look=Math.atan(f.look/8.3)*pace+follow.pan*gaze*pace,pan=follow.most*Math.tanh(look/follow.most)
 return {
  back,high:of('high')+.22*beyond+.2*Math.min(0,dist-follow.near)*.5,side:of('side'),fov:fov+of('wide'),sky:of('sky'),
  yaw:f.yaw-follow.swing*f.look*pace,pan,
  lean:-follow.lean*Math.tanh(f.look)*clip(speed/6.5)
 }
}
// The angle below the horizon at which it stands so far from the top of the picture.
export const downFor=(sky:number,fov:number)=>Math.atan((1-2*sky)*Math.tan(fov*Math.PI/360))
