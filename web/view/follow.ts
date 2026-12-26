// Where the Follow camera stands. It rides low and close behind the horse with a
// wide lens, a little to the right, so that the ground rushes by under it, the
// places beside the ring rise above the horizon and the fence with its take-off
// stands free beside the horse.
import {clip} from '../mesh'
import {pursuit,Spring} from '../pursuit'
import {angle} from '../sim'
import type {Course} from '../../content/courses'
import {entryOf} from '../arena/entry'
import {calm,told,type Moods} from './states'
export type Stand={back:number,high:number,side:number,wide:number,sky:number}
export const stands={
 // metres behind the middle of the horse, above his ground and to the right,
 // degrees more than the setting, and where the horizon lies, from the top.
 // Before it stood 4.9 back, 2.04 high and .5 to the side. The pair took 60% of the height
 // of the picture and now takes 70%. Further to the side, so that it still covers no more
 // of the fence although it is larger.
 free:{back:4.25,high:1.82,side:.76,wide:7,sky:.319} as Stand,
 middle:{back:4.25,high:1.82,side:0,wide:7,sky:.319} as Stand,
 // The stand up to 0.12. The far end of the setting Camera distance leads to it.
 high:{back:5.75,high:2.68,side:0,wide:0,sky:.28} as Stand
}
export const follow={
 stand:'free' as keyof typeof stands,
 near:6.1,far:7.2, // of the setting Camera distance: here it stands low, and here as high as before
 pan:.5,           // how much of the turn of the rider's head the lens makes with him
 most:.42,         // radians it ever looks into a turn
 lean:.07,        // radians it leans with the horse in a full turn, at full strength of the setting
 swing:.17,        // how far it swings out behind him in a turn
 slow:[1.4,4.8],   // metres a second between which the lens of a walk becomes the one of a canter
 heavy:10,          // how fast it answers when he changes his turn. Lower is heavier. Above 14 each small correction of the rider shakes the stands
 zoom:2.5,         // the same for the length of the lens, when he goes from a walk to a canter
 // It stands to his right, so in a turn to the right he goes to the edge of the picture and
 // his tail out of it. There the lens gives up so much of its place beside him (1 is all
 // of it), and this heavily.
 give:1,inner:4.5,
 // Turned back short he goes round faster than the lens, which then looks out of the turn while
 // the next fence lies inside it. In the saddle he looks ahead between so many radians a second, and this quickly.
 tight:[.38,.9],ahead:3.4,
 // In a turn it comes round after him and sees him from the inside: his shoulder, the bend of his neck and the face of
 // the rider, who looks for the next fence. So many radians and no more, or one would look at him from the side. Beyond
 // that it goes round with him, this quickly. And it looks into the turn by so much, so that he stands in the outer third.
 inside:.32,soft:.1,comes:5,into:.2
}
// The lens has weight: it goes round with him a moment late, and a correction of the
// rider that is over in a quarter of a second never reaches it.
export function weight(){
 let last=-1,yaw=0,turn=0,look=0,change=0,gaze=0,shift=0,walk=0,rate=0,inner=0,drift=0,lead=0,swift=0
 return (f:ReturnType<ReturnType<typeof pursuit>>,head:number,speed:number,time:number,cut:boolean,heading=f.yaw)=>{
  const [from,to]=follow.slow,slow=1-smooth((speed-from)/(to-from))
  const dt=time-last,w=follow.heavy,right=Math.tanh(Math.max(0,f.look)),late=angle(heading-yaw)+follow.swing*look*f.inset/.27,far=Math.abs(late)-follow.inside,on=Math.sign(late)*(far<-follow.soft?0:far>follow.soft?far:(far+follow.soft)**2/4/follow.soft);last=time
  if(cut||dt<0||dt>.55){yaw=f.yaw;look=f.look;gaze=head;walk=slow;inner=right;lead=0;turn=change=shift=rate=drift=swift=0}
  else{
   const go=(x:number,v:number,goal:number,w:number)=>{const e=Math.exp(-w*dt),d=x-goal,m=(v+w*d)*dt;return [goal+(d+m)*e,(v-w*m)*e]}
   ;[yaw,turn]=go(yaw,turn,f.yaw,w);[look,change]=go(look,change,f.look,w);[gaze,shift]=go(gaze,shift,head,w);[walk,rate]=go(walk,rate,slow,follow.zoom);[inner,drift]=go(inner,drift,right,follow.inner);[lead,swift]=go(lead,swift,on,follow.comes)
  }
  return {f:{...f,yaw,look},head:gaze,walk,inner,lead}
 }
}
const smooth=(t:number)=>{t=clip(t);return t*t*(3-2*t)}
const mix=(a:number,b:number,t:number)=>a+(b-a)*t
// On the way to a fence the pair must not cover its middle. Out of a turn the lens comes
// round late and would hang straight behind him just when he looks for his distance.
export const approach={
 beside:.98,    // metres that the lens stands to the right of the line from the horse to the take-off
 left:-.3,      // and to the left of it, if that is where it already is by so much. He comes out of a left turn like that, and on its way over to the right it would hang behind him just when he looks for his distance
 from:[4.6,3],  // seconds before the take-off between which it goes there
 until:.7,      // and in which it lets go again, because over the fence it belongs in the middle
 swift:3.4,     // how quickly it answers. Lower is heavier
 turn:.4        // the less of it the point goes along that it looks at, the more it turns to the pair, which would come near the edge of the picture
}
export function aside(){
 const way=new Spring();let last=-1,hand=1
 // over: how far the lens has gone to the middle of a fence it crosses. Answers in metres to the right of him.
 return (course:Course,s:Float32Array,at:{x:number,z:number},over:number,cut:boolean)=>{
  const g=s[24]<0?undefined:course.g[s[24]],time=s[0]/120,dt=time-last;last=time;let goal=0
  if(g?.k&&s[19]<0){
   const x=g.p[0]-1.9*g.d[0]-s[1],z=-g.p[1]+1.9*g.d[1]+s[2],far=Math.hypot(x,z)||1,on=(x*Math.sin(s[3])-z*Math.cos(s[3]))/far,left=on*far/Math.max(4.5,s[4]),[a,b]=approach.from
   const place=((at.x-s[1])*-z+(at.z+s[2])*x)/far,share=smooth((a-left)/(a-b))*smooth(left/approach.until)*smooth((on-.95)/.04)*(1-over)
   // Once it goes to a side it stays there until the fence. After a cut it looks anew, or a replay would stand on the side of the ride before.
   if(share<.1||cut||dt<0||dt>.55)hand=place<approach.left?-1:1
   const lack=approach.beside-hand*place
   goal=hand*share*.5*(lack+Math.hypot(lack,.12))
  }
  return way.track(goal,cut||dt<0||dt>.55?0:dt,approach.swift)
 }
}
// One leaf of the gate stands open into the ring beside him when he comes in (web/venue/ring.ts), and the lens stood on its side: the leaf lay
// between them. There it goes to his other side, and comes back when he has left it behind.
export const gate={leaf:-2.71,reach:3.4,from:[37,49]} // metres from the middle of the gate to the leaf, how far from him it still counts, and how far up the ring the lens has changed over, and begins to. The lens is five metres behind him: it goes over when the leaf, 54.6 to 60, is behind it too
// Answers in metres to add to `side`, which it has now.
export function pastLeaf(course:Course,s:Float32Array,side:number){
 if(course.mode!==0&&course.mode!==3||!course.circuit)return 0
 const [a,b]=gate.from,z=-s[2];if(z<=a)return 0
 const off=(entryOf(course)+gate.leaf-s[1])*Math.cos(s[3])
 // A leaf nearly two metres off leaves room: there the lens goes only straight behind him, a tree of the gate stands on the other side.
 return -(2-smooth((Math.abs(off)-1.2)/.6))*side*smooth((off*Math.sign(side)+.3)/.5)*smooth((z-a)/(b-a))*smooth((gate.reach-Math.abs(off))/.8)*smooth((Math.cos(s[3])-.7)/.2)
}
// mood says what is going on, see states.ts. The far end of the setting and the old stand have less of it.
export function standing(f:ReturnType<ReturnType<typeof pursuit>>,dist:number,fov:number,speed:number,gaze:number,walk=0,inner=0,lead=0,mood:Moods={...calm,walk}){
 const own=stands[follow.stand],t=clip((dist-follow.near)/(follow.far-follow.near)),beyond=Math.max(0,dist-follow.far),pace=f.inset/.27
 const of=(k:keyof Stand)=>mix(own[k],stands.high[k],t)
 const much=follow.stand==='high'?0:1-.6*t,more=(k:'high'|'back'|'wide'|'sky')=>much*told(mood,k)
 const back=of('back')+more('back')+beyond+.75*Math.min(0,dist-follow.near)
 // Actual steering and the way the rider looks to the next fence, never more than most.
 const look=Math.atan(f.look/8.3)*pace+follow.pan*gaze*pace+much*follow.into*mood.side,pan=follow.most*Math.tanh(look/follow.most)
 return {
  back,high:of('high')+more('high')+.22*beyond+.2*Math.min(0,dist-follow.near)*.5,side:of('side')*(1-follow.give*(1-(1-inner)*(1-much*mood.turn))),fov:fov+of('wide')+more('wide'),sky:of('sky')+more('sky'),
  yaw:f.yaw-follow.swing*f.look*pace+lead*pace,pan,
  lean:-follow.lean*mood.side*clip(speed/6.5)
 }
}
// The angle below the horizon at which it stands so far from the top of the picture.
export const downFor=(sky:number,fov:number)=>Math.atan((1-2*sky)*Math.tan(fov*Math.PI/360))
