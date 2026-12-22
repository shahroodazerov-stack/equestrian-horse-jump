import {clip} from './mesh'

export function ramp(t:number,a:number,b:number){
 const u=clip((t-a)/(b-a))
 return u*u*(3-2*u)
}
// A finished test has no future simulation samples. The live closing bow
// runs after the result is saved. Seeking to a final mark shows its held pose.
export function saluteAt(tick:number,accepted:number,finished=false){
 if(accepted<0||tick<accepted)return 0
 if(finished&&tick===accepted)return 1
 const elapsed=tick-accepted
 return ramp(elapsed,0,77)*(1-ramp(elapsed,114,192))
}
