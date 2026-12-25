// What a round has taught the horse, read from the aids of the rider and from nothing
// else. It goes along with a finished ride that is run once more without a picture, see
// web/interface/trace.ts. The four numbers are those of habit.ts.
//
// Where the middle lies and how far it is to the end was measured with
// tools/career/hands.ts: one rider who rides quickly, slowly, off the beat or with a
// heavy hand, over the same courses. From one round to the next each of these differs
// far less than from one way of riding to another.
import {St,unpackAssists} from '../../../content/ride-events'
import type {Felt} from './habit'

const clip=(x:number)=>Math.min(1,Math.max(-1,x))
class Mean{private sum=0;n=0;add(x:number){this.sum+=x;this.n++};get at(){return this.sum/this.n}}
// Metres a second through a turn, how many of a hundred moments have a leg, how well a
// leg meets the stride, the weight in the hand, and the outside rein against the inside one.
export const middles={speed:[6.02,.5],legs:[.28,.09],beat:[.64,.16],weight:[.51,.11],rein:[-.09,.11]} as const
const guided=5.78
export type Raw={[k in keyof typeof middles]?:number}
export class Feel{
 private speed=new Mean();private legs=new Mean();private beat=new Mean();private weight=new Mean();private rein=new Mean();private on=false
 private readonly own
 constructor(help:number){this.own=unpackAssists(help)}
 // `input` are the controls of this tick.
 step(s:Float32Array,input:readonly number[]){
  if(s[5]<3||s[19]>=0||s[St.Down])return
  const {own}=this,leg=(input[8]??0)>.05||(input[9]??0)>.05,turn=s[32]
  if(Math.abs(turn)>.2){
   this.speed.add(s[4])
   if(!own.balance&&!own.turn&&own.eye<2)this.rein.add((s[St.ReinL]-s[St.ReinR])*(turn>0?1:-1))
  }
  if(!own.balance)this.weight.add(s[St.Hand])
  if(own.takeOff)return
  this.legs.add(+leg);const aid=s[St.Leg]>.98;if(aid&&!this.on)this.beat.add(s[St.Beat]);this.on=aid
 }
 get raw():Raw{
  const of=(m:Mean,n:number)=>m.n>=n?m.at:undefined
  return {speed:of(this.speed,240),legs:of(this.legs,1200),beat:of(this.beat,12),weight:of(this.weight,1200),rein:of(this.rein,240)}
 }
 get felt():Felt{
  const q=this.raw,at=(k:keyof Raw)=>q[k]===undefined?undefined:clip((q[k]!-middles[k][0])/middles[k][1])
  // Whoever only steers is taken through the turns a little slower, and that is not his doing.
  const speed=this.own.takeOff&&q.speed!==undefined?clip((q.speed-guided)/middles.speed[1]):at('speed'),legs=at('legs'),leg=at('beat'),weight=at('weight'),turn=at('rein')
  return {...(speed===undefined?{}:{pace:legs===undefined?speed:clip(.6*speed+.6*legs)}),...(leg===undefined?{}:{leg}),...(weight===undefined?{}:{hand:weight?-weight:0}),...(turn===undefined?{}:{turn})}
 }
}
