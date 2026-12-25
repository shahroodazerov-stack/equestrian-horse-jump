// The body of a scripted rider from version 25 on. What he wants (so much leg, so
// much hand, a longer or a shorter stride) becomes what a player has to do for it:
// taps in the beat of the canter, squeezes that are let go again, weight before and
// behind the horse, and the fold over the fence. Where the game rides an aid for
// him he asks for it as before.
import {St,type Assists} from '../../content/ride-events'
import {Body,noPad} from '../../web/ride/body'
import type {Controls} from '../../web/sim'
export type Timing={moment?:number,beat:number,fold:number,keys?:boolean,stick?:boolean} // spread of a tap and of the fold, in seconds, and whether he has only keys, or a controller
const clip=(x:number,a=0,b=1)=>Math.min(b,Math.max(a,x))
export const early=.17 // seconds before the hind feet land: legEarly in the simulation
export class Hands{
 private drive=0;private miss=0;private aimed=false;private squeeze=0;private on=false;private let=0;private err=0;private landed=9;private folds=0
 constructor(private help:Assists,private t:Timing,private bell:()=>number){}
 // `want`: leg -1 to 1, stride -1 to 1, hand 0 to 1. `waits`: he keeps his leg still, because
 // the next tap would send the horse off the ground.
 ride(s:Float32Array,m:Controls,want:readonly [number,number,number],waits=false){
  // In the last stride he gives, so that the horse has his neck for the jump.
  const gives=s[St.Left]>=0&&s[St.Left]<.75
  const {help,t,bell}=this,[leg,open,hand]=want,dt=1/120,air=s[19]>=0
  m[1]=help.takeOff?leg:0;m[2]=help.balance?open:0;m[3]=help.balance?hand:0;m[4]=0
  if(!help.takeOff){
   this.drive*=1-.42*1.05*dt
   const half=s[6]===2?.5:1,to=(half-s[7]%half)/Math.max(.6,s[10])
   if(to>.4)this.aimed=false
   if(!this.aimed&&to<early+this.miss){
    this.aimed=true
    if(!air&&s[5]>2&&!waits&&this.drive<leg+.02&&!(m[5]&8)){m[5]|=8}
    this.miss=t.beat*bell()
   }
   if(m[5]&8)this.drive+=(1-this.drive)*.6
  }
  if(!help.balance){
   const turn=Math.abs(m[0]),need=Math.max(hand,leg<0?-.5*leg:0,turn>.45?.42*turn:0)
   if(this.on){this.squeeze+=dt;if(this.squeeze>.6||need<.08){this.on=false;this.let=0}}
   else{this.let+=dt;if(need>.12&&this.let>(need>.6?.32:.45)){this.on=true;this.squeeze=0}}
   m[3]=air||gives?0:this.on?Math.round(clip(need*1.5,.4)*32)/32:0
   // Through a turn the outside rein stays on, and holds his shoulder.
   const bent=air||gives?0:-Math.sign(m[0])*clip(2.2*(turn-.12),0,.8)
   if(bent)m[3]=Math.max(m[3],Math.abs(bent)/2)
   m[2]=Math.round(bent*32)/32
   m[4]=clip(gives?Math.min(0,open):open+(leg<0?leg:0),-1,1)
  }
  if(!help.seat){
   if(air){
    if(this.landed>0){this.err=t.fold*bell();this.folds=0}
    this.landed=0;this.folds+=dt
    // Up with the horse, and back as soon as he feels the forehand go down.
    m[4]=this.folds<.03+Math.abs(this.err)?0:s[19]<.62+this.err?.85:-.25
   }else{this.landed+=dt;if(this.landed<.4)m[4]=-.7}
  }
  m[4]=Math.round(m[4]*32)/32
 }
}
// The same aids through a keyboard, which knows only on and off. He gives in pulses what
// the moment asks for, and web/ride/body.ts makes of them what it makes of a player's.
export class Keys{
 private held=new Map<string,number>();private owed=new Map<string,number>();private body=new Body()
 constructor(private help:Assists){}
 private moved=new Map<string,number>()
 // The turn. He sees at once how far it has come, so he lets it grow and lets it go around the
 // one he wants, and no finger is quicker than sixty milliseconds.
 private turn(want:number,t:number){
  const now=this.body.fingers.of('right')-this.body.fingers.of('left'),{held,moved}=this
  for(const [k,f] of [['right',1],['left',-1]] as const){
   if(t-(moved.get(k)??-99)<8)continue
   const more=(want-now)*f,on=held.has(k)
   if(!on&&more>.08&&want*f>.02)held.set(k,t);else if(on&&(more<-.08||want*f<=0))held.delete(k);else continue
   moved.set(k,t)
  }
 }
 private give(plus:string,minus:string|undefined,want:number,now:(k:string)=>number,t:number,slack:number){
  const name=plus+minus,{held}=this
  let owed=Math.abs(want)<.05?0:clip((this.owed.get(name)??0)+(want-now(plus)+(minus?now(minus):0))/120,-.25,.25)
  if(Math.abs(want)<.05){held.delete(plus);if(minus)held.delete(minus)}
  for(const [k,f] of [[plus,1],[minus,-1]] as const)if(k){
   if(!held.has(k)&&owed*f>slack&&want*f>0)held.set(k,t)
   else if(held.has(k)&&owed*f<0&&t-held.get(k)!>7)held.delete(k)
  }
  this.owed.set(name,owed)
 }
 through(s:Float32Array,m:Controls,country:boolean){
  // What his fingers do is what a player's do: web/ride/body.ts says how far each key is.
  const t=s[0],{held}=this,ms=(k:string)=>held.has(k)?(t-held.get(k)!)/.12:undefined,is=this.body.fingers.of
  this.turn(m[0],t)
  const both=clip(m[3]-Math.abs(m[2])/2),own=!this.help.balance
  this.give('collect',undefined,own?both:m[3],is,t,.015)
  this.give('long','short',own?m[2]:0,is,t,.03)
  this.give('up','down',own||s[19]>=0?m[4]:this.help.takeOff?m[1]:0,is,t,.02)
  const steer=Math.round(this.body.look(ms)*64)/64
  // From 26 on each leg has a key of its own, and he holds it as long as it shall press.
  const legs=m.length>8
  if(legs)for(const [k,i] of [['latL',8],['latR',9]] as const)if(m[i]!>0){if(!held.has(k))held.set(k,t)}else held.delete(k)
  const c=this.body.read({help:this.help,target:s[5],air:s[19]>=0,country,own:legs},ms,steer,noPad())
  for(const k of legs?[0,1,2,3,4,8,9]:[0,1,2,3,4])m[k]=c[k]!
  m[5]|=c[5]
 }
}
