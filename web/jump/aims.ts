// Over the top he already goes where he is sent. The core cannot turn him in the air and does it after the landing, and
// that is right: nothing up there gives him a hold. But a horse that knows the way, or feels one rein open and the shoulders
// above him turn, bends to that side while he is still up: first the head and the neck, then the shoulders come round
// in front of the quarters, and he lands bent the way he goes on. He stayed as straight as a plank until his feet were on
// the ground, and so the player's hand had no answer for most of a second. Pure functions, like all of this.
import {clip} from '../mesh'
import type {Mood} from '../horse/reactions'
type Steps=readonly {tick:number,input:readonly number[]}[]
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// Where he is sent, -1 to the left to 1. The hands count, each of them as much as two springs in a row have taken it in by now
// (aids.ts has more of that). A light hand only keeps him straight. A little of it is where his rider looks: that is the weight
// of his shoulders, but the way may go straight on first. Where the game rides the hands, or nobody kept them, the look
// alone says it. looks: radians, to the right.
export function sent(steps:Steps|undefined,tick:number,looks:number){
 const seen=clip(looks/.80,-1,1);let i=(steps?.length??0)-1;while(i>=0&&steps![i].tick>tick)i--
 if(i<0||Math.floor(steps![i].input[6]/6)%2)return .7*seen
 const tau=10,taken=(age:number)=>1-(1+age/tau)*Math.exp(-age/tau);let hand=0,had=0
 for(;i>=0&&had<1;i--){const age=tick-steps![i].tick,now=i&&age<110?taken(age):1,q=steps![i].input;hand+=(now-had)*clip(q[0]+.6*q[2],-1,1);had=now}
 return clip(.95*hand*smooth(Math.abs(hand)/.5)+.25*seen,-1,1)
}
// free: how much of his body the ground has, nought over a fence. air: seconds since he went off, below nought on the ground.
// landed: seconds since the forefeet touched. Returned is how far his rider opens the hand on that side, -1 to the left to 1.
export function aims(m:Mood,to:number,free:number,air:number,landed:number):number{
 const neck=1-free,trunk=air>=0?smooth((air-.16)/.42):1-smooth(landed/.50);if(!to||neck<=0&&trunk<=0)return 0
 m.bend-=.34*to*neck;m.face-=.18*to*neck;m.tilt+=.06*to*neck
 m.swing-=.13*to*trunk;m.roll+=.07*to*trunk
 return to*neck
}
