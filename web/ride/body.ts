// The player's hands on keys or a controller, as the aids of a rider: from
// version 25 on. Leg, left rein, right rein, weight. What the game rides for him
// (content/ride-events.ts, Assists) is asked for more simply, with the same keys.
import type {Assists} from '../../content/ride-events'
import {empty,type Controls} from '../sim'
export type Saddle={help:Assists,target:number,air:boolean,country:boolean}
// What a controller gives beside its buttons: the sticks from -1 to 1 and how far
// both triggers are pulled.
export type Pad={x:number,y:number,left:number,right:number}
export const noPad=():Pad=>({x:0,y:0,left:0,right:0})
const clip=(x:number,a=0,b=1)=>Math.min(b,Math.max(a,x)),fine=(x:number)=>Math.round(x*32)/32
// A key knows only on and off. The hand behind it closes: at first a light feel,
// and a firm one for who keeps holding.
const closes=(ms:number)=>.45+.5*clip(ms/420),leans=(ms:number)=>.5+.5*clip(ms/260)
export class Body{
 private sits=0
 // `since` says how long an aid has been held, in milliseconds, or nothing.
 read(at:Saddle,since:(k:string)=>number|undefined,steer:number,pad:Pad,dt=1/120):Controls{
  const c=empty(),{help}=at,on=(k:string,f:(ms:number)=>number)=>{const t=since(k);return t===undefined?0:f(t)}
  const both=on('collect',closes),left=Math.max(both,on('short',closes),pad.left),right=Math.max(both,on('long',closes),pad.right)
  const weight=clip(on('up',leans)-on('down',leans)+pad.y,-1,1)
  c[0]=steer
  if(help.takeOff)c[1]=fine(.75*weight)
  if(help.balance){
   // His hands ride by themselves. One rein alone still asks for another stride.
   c[2]=fine(clip(right-left+(help.takeOff?0:weight),-1,1));c[3]=fine(Math.min(left,right))
  }else{c[2]=fine(right-left);c[3]=fine((left+right)/2)}
  c[4]=help.balance&&!at.air?0:fine(weight)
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
 if(at.target<3)return Array(ups).fill(1)
 return k==='leg'&&at.country&&at.target===3&&forward?[1]:[]
}
