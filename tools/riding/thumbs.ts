// The same aids through a controller. A thumb is late, never quite where it wants to be, the
// less so the further it goes, and pushes a little to the side of where it is sent. What it
// does goes through the stick, its dead zone and its curve as in the game (web/ride/stick.ts).
import type {Assists} from '../../content/ride-events'
import {Heading,apart,push,stick,usual} from '../../web/ride/stick'
import {Body} from '../../web/ride/body'
import type {Controls} from '../../web/sim'
const clip=(x:number,a=0,b=1)=>Math.min(b,Math.max(a,x))
// Seconds a thumb and a finger need, the share they miss by and how fast that error wanders.
export const thumb={lag:.07,miss:.10,rest:.015,wander:3,trigger:.10}
export class Thumbs{
 private body=new Body();private heading=new Heading();private at=[0,0,0,0];private err=[0,0,0,0];private held=new Map<string,number>()
 constructor(private help:Assists,private bell:()=>number){}
 through(s:Float32Array,m:Controls,country:boolean){
  const dt=1/120,t=s[0],own=!this.help.balance,both=m[3]!
  const lean=own||s[19]!>=0?m[4]!:this.help.takeOff?m[1]!:0,want=[push(m[0]!,usual),push(lean,usual),own?clip(both-m[2]!/2):both,own?clip(both+m[2]!/2):both]
  want.forEach((w,i)=>{
   this.at[i]!+=(w-this.at[i]!)*dt/thumb.lag
   this.err[i]!+=-this.err[i]!*thumb.wander*dt+Math.sqrt(2*thumb.wander*dt)*this.bell()
  })
  const off=(i:number,part:number)=>this.at[i]!+(Math.abs(this.at[i]!)*part+(Math.abs(this.at[i]!)>.01?thumb.rest:0))*this.err[i]!
  const [x,y]=apart(...stick(clip(off(0,thumb.miss)+.08*this.at[1]!*this.err[1]!,-1,1),clip(off(1,thumb.miss)+.08*this.at[0]!*this.err[0]!,-1,1),usual))
  const squeeze=(v:number)=>clip((v-.06)/.9),legs=m.length>8
  if(legs)for(const [k,i] of [['latL',8],['latR',9]] as const)if(m[i]!>0){if(!this.held.has(k))this.held.set(k,t)}else this.held.delete(k)
  const pad={x,y,left:squeeze(clip(off(2,thumb.trigger))*.9+(want[2]!>.02?.06:0)),right:squeeze(clip(off(3,thumb.trigger))*.9+(want[3]!>.02?.06:0))}
  const c=this.body.read({help:this.help,target:s[5]!,air:s[19]!>=0,country,own:legs},k=>this.held.has(k)?(t-this.held.get(k)!)/.12:undefined,Math.round(this.heading.at(x)*64)/64,pad)
  for(const k of legs?[0,1,2,3,4,8,9]:[0,1,2,3,4])m[k]=c[k]!
  m[5]|=c[5]!
 }
}
