// The view from the saddle. The lens sits in the face of the rider and goes up,
// down and forward with him as he sits the stride. His eyes hold the horizon, so
// it is the horse that works in front of them: neck, ears and hands.
import type {Vector3} from 'three'
import {clip} from '../mesh'
export const seat={
 lens:76,          // degrees
 // Metres from the middle of the horse with the face at rest. It sits behind the
 // face, or the hands would be below the picture. Head and trunk are left out of
 // the picture by name (web/saddle-view.ts), so nothing else has to be cut off.
 forward:-.13,up:2.55,near:.2,
 ride:1.15,        // how much of the way of his face the lens makes
 down:.315,        // radians it looks down, so that the hands are in the picture
 lift:.085,        // and so much less over a fence, where he looks up and on
 reach:.8,         // radians he looks further down for each metre that a landing lifts him over his hands, or they would leave the picture
 steady:.12,       // how much of the nod of the horse the eyes let through
 calm:{forward:.26,up:2.29,near:.27} // with reduced motion, where the lens keeps its old place in front of the face
}
export function fromSaddle(eye:Vector3,s:Float32Array,turn:number,gaze:number,comfort:boolean,near:number){
 const h=s[17]
 if(comfort)return {forward:seat.calm.forward,side:0,up:seat.calm.up+.85*h,down:Math.atan(1.02/11.74+.25*h/11.74),look:0,near:seat.calm.near}
 // The face as the rider's pose has it, without the lift of a jump. Never further
 // than a hand's breadth or two, so that a fold over a fence keeps out of the neck.
 const forward=seat.forward+.22*Math.tanh(seat.ride*(eye.x-.222)/.22),rise=.16*Math.tanh(seat.ride*(eye.y-h-2.431)/.16)
 const high=rise-.05,up=seat.up+.9*h+rise,down=seat.down+seat.reach*.5*(high+Math.hypot(high,.02))-seat.lift*clip(near)-seat.steady*s[18]*(s[19]<0?1:.35)
 return {forward,side:.1*Math.tanh(eye.z/.2)*.5,up,down,
  near:seat.near,
  // Look a few degrees into the curve, not all the way to a fence behind the horse on a rollback.
  look:.092*Math.tanh(.65*turn+1.09*gaze)*1.25}
}
