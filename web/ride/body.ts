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
// The other aids have a way to go. A key that goes down begins with a touch and grows, and one
// that comes up softens on its way out. So a tap is a small aid, taps one after the other hold
// one in between, and whoever holds the key gets all of it. `first` is there in the very step
// of the press, `up` and `down` are what comes and goes in a second.
export type Touch={first:number,up:number,most:number,down:number}
export const touch={rein:{first:.4,up:1.3,most:.95,down:12},weight:{first:.5,up:2,most:1,down:12},look:{first:.1,up:4,most:1,down:6}} satisfies Record<string,Touch>
const touches:Record<string,Touch>={collect:touch.rein,short:touch.rein,long:touch.rein,up:touch.weight,down:touch.weight,left:touch.look,right:touch.look}
export class Fingers{
 private at:Record<string,number>={};private was:Record<string,number>={}
 // How far the finger is with this key now. `ms` is how long it has been down, or nothing.
 // Call it once in a step for each key.
 step(k:string,ms:number|undefined,dt:number){
  const t=touches[k],now=this.at[k]??0
  if(ms===undefined){delete this.was[k];return this.at[k]=Math.max(0,now-t.down*dt)}
  // A press that is heard late is as far as if it had been heard at once.
  const fresh=!(ms>=this.was[k]);this.was[k]=ms
  return this.at[k]=Math.min(t.most,fresh?Math.max(now,t.first)+t.up*ms/1000:now+t.up*dt)
 }
 of=(k:string)=>this.at[k]??0
 clear(){this.at={};this.was={}}
}
export class Body{
 readonly fingers=new Fingers();private sits=0;private holds:[number,number]=[0,0]
 // Where the keys for the turn are: -1 left, 1 right. Once in a step, before `read`.
 look(since:(k:string)=>number|undefined,dt=1/120){return this.fingers.step('right',since('right'),dt)-this.fingers.step('left',since('left'),dt)}
 // `since` says how long an aid has been held, in milliseconds, or nothing.
 read(at:Saddle,since:(k:string)=>number|undefined,steer:number,pad:Pad,dt=1/120):Controls{
  const c=empty(),{help}=at,on=(k:string,f:(ms:number)=>number)=>{const t=since(k);return t===undefined?0:f(t)}
  const is=(k:string)=>this.fingers.step(k,since(k),dt),both=is('collect');let left=Math.max(both,is('short'),pad.left),right=Math.max(both,is('long'),pad.right)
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
  const weight=clip(is('up')-is('down')+pad.y,-1,1)
  c[0]=steer
  if(help.takeOff)c[1]=fine(.75*weight)
  if(help.balance){
   // His hands ride by themselves. One rein alone still asks for another stride. In a dressage
   // test the two are always reins, so there the weight would pull at one of them.
   c[2]=fine(clip(right-left+(help.takeOff||at.test?0:weight),-1,1));c[3]=fine(Math.min(left,right))
  }else{c[2]=fine(right-left);c[3]=fine((left+right)/2)}
  // In a dressage test there is no other word for a slower gait than to sit back.
  c[4]=help.balance&&!at.air?at.test?fine(Math.min(0,weight)):0:fine(weight)
  if(at.own){
   // A nudge that he does not hear, because the hand is still closing or opening, is asked again.
   if(at.test&&!help.takeOff&&at.target<1&&weight>.5)c[5]|=1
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
