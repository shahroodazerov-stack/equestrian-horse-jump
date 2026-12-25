// The player's hands on keys or a controller, as the aids of a rider: from
// version 25 on. Leg, left rein, right rein, weight. What the game rides for him
// (content/ride-events.ts, Assists) is asked for more simply, with the same keys.
// From version 26 on each leg is on its own, and as strong as its press is long. From version 30 on
// (`power`) the rider keeps his leg in the ring when the canter is ridden for him: a big fence needs it.
import type {Assists} from '../../content/ride-events'
import {empty,type Controls} from '../sim'
export type Saddle={help:Assists,target:number,air:boolean,country:boolean,own?:boolean,test?:boolean,power?:boolean}
// What a controller gives beside its buttons: the sticks from -1 to 1 and how far
// both triggers are pulled.
export type Pad={x:number,y:number,left:number,right:number,legs?:[number,number]}
export const noPad=():Pad=>({x:0,y:0,left:0,right:0})
const clip=(x:number,a=0,b=1)=>Math.min(b,Math.max(a,x)),fine=(x:number)=>Math.round(x*32)/32
// A key knows only on and off. The hand behind it closes: at first a light feel,
// and a firm one for who keeps holding.
// A leg closes quicker than a hand. After a sixth of a second it has given all it has.
export const squeezes=(ms:number)=>Math.ceil(8*(.35+.65*clip(ms/150)))/8
const closes=(ms:number)=>.45+.5*clip(ms/420),leans=(ms:number)=>.5+.5*clip(ms/260)
export class Body{
 private sits=0;private holds:[number,number]=[0,0]
 // `since` says how long an aid has been held, in milliseconds, or nothing.
 read(at:Saddle,since:(k:string)=>number|undefined,steer:number,pad:Pad,dt=1/120):Controls{
  const c=empty(),{help}=at,on=(k:string,f:(ms:number)=>number)=>{const t=since(k);return t===undefined?0:f(t)}
  const both=on('collect',closes);let left=Math.max(both,on('short',closes),pad.left),right=Math.max(both,on('long',closes),pad.right)
  if(at.own){
   // In a turn the hands are a pair. The one on the outside holds against his shoulder and does
   // not pull him out of the turn, and the inner one stays with it. Both together are still the
   // whole hand, and the inner one alone still pulls. A hand that has been the outer one goes on
   // holding until it lets go, wherever he looks: to pull with it he takes the rein up again.
   const pair=(rein:number,other:number,i:0|1,look:number):[number,number]=>{
    if(rein<.05)this.holds[i]=0;else this.holds[i]=Math.max(this.holds[i],clip(look))
    const by=this.holds[i];if(!by||rein<=other)return [rein,other]
    const held=rein-(rein-other)*.55*by;return [held,Math.max(other,.7*by*held)]
   }
   if(left>=right){[left,right]=pair(left,right,0,steer);if(right<.05)this.holds[1]=0}else{[right,left]=pair(right,left,1,-steer);if(left<.05)this.holds[0]=0}
  }
  const weight=clip(on('up',leans)-on('down',leans)+pad.y,-1,1)
  c[0]=steer
  if(help.takeOff)c[1]=fine(.75*weight)
  if(help.balance){
   // His hands ride by themselves. One rein alone still asks for another stride.
   c[2]=fine(clip(right-left+(help.takeOff?0:weight),-1,1));c[3]=fine(Math.min(left,right))
  }else{c[2]=fine(right-left);c[3]=fine((left+right)/2)}
  c[4]=help.balance&&!at.air?0:fine(weight)
  if(at.own){
   const legs=on('jump',squeezes),press=pad.legs??[0,0],leg=(k:string,i:number)=>help.takeOff&&!at.power?0:Math.max(legs,on(k,squeezes),Math.ceil(8*press[i])/8)
   c.push(leg('latL',0),leg('latR',1))
   return c
  }
  // Deep in the saddle with both reins held he comes back to the trot.
  this.sits=at.target===3&&!at.air&&weight<-.6&&Math.min(left,right)>.6?this.sits+dt:0
  if(this.sits>1.1){c[5]|=2;this.sits=0}
  return c
 }
}
// The steps up a press of the leg or of the forward key means. Out of a halt the leg
// says canter. In the country a leg in the light seat says gallop.
export function goes(k:'leg'|'up'|'down',at:Saddle,ups:number,forward:boolean):number[]{
 if(k==='down')return at.target===3?[]:[2]
 // On a horse that his legs push on nobody asks for a gait. A nudge makes him walk on.
 if(at.own&&!at.help.takeOff)return k==='up'&&at.target<1?[1]:[]
 if(at.target<3)return Array(ups).fill(1)
 // With the help of the leg a second push forward in the country is enough: the horse with a body gallops where there is room.
 if(at.own&&at.country&&at.target===3)return k==='up'?[1]:[]
 return k==='leg'&&at.country&&at.target===3&&forward?[1]:[]
}
