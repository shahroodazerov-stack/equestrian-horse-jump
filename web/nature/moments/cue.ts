// What a course is remembered for: one event at one place of the ride, that nobody has to look for.
// It follows from the ride. A cue is given when he has come to a certain metre of the course, and from then on it
// runs in seconds, so that a train goes on when the horse stops. A replay that jumps into the middle of it works
// out from the metres when the cue was given.
import type * as T from 'three'
import type {Relief} from '../../wild-relief'
import type {Way} from '../progress'

export type Keep={x:number,v:number,r:number}
export type Tree={kind:'olive'|'pine'|'cypress'|'palm'|'scrub',x:number,v:number,h:number,name?:string,near?:boolean}
export type Stage={root:T.Object3D,r:Relief,way:Way,sun:T.Vector3,key:T.Vector3,sky:number,clock:T.IUniform<number>,low:boolean}
// What the sound, the commentator and the cameras may ask for.
export type Moment={
 name:string
 from:number,to:number          // metres along the course between which it is to be seen
 at:T.Vector3                   // where the middle of it is now
 level:number                   // 0 nothing to be seen or heard, 1 all of it
 pulse?:number                  // a balloon: how hard its burner blows just now, from 0 to 1
 step:(t:number,s:Float32Array)=>void
 roam?:(eye:T.Vector3)=>void
}
export type Plan={
 // Before the woods are planted: ground that has to stay free, and trees that belong to it.
 claim?:(r:Relief,keep:Keep[],trees:Tree[],low:boolean)=>void
 raise:(stage:Stage)=>Moment|undefined
}

// Seconds since he came to this metre, below nought before that. t is the time of the ride in seconds.
export function cue(from:number,pace=10.5){
 let start:number|undefined,last=Infinity
 return (t:number,way:Way)=>{
  const cut=!(t>=last&&t-last<=1);last=t
  if(way.at<from){start=undefined;return (way.at-from)/pace}
  if(start===undefined||cut)start=t-(way.at-from)/pace
  return t-start
 }
}
