// The seat of a rider at a gallop. A horse at eleven metres a second hears a turn late: most of it
// comes after the hand has given, and one who is born crooked leaves a straight line by himself.
// Whoever sits on him rides that away without a thought, with the outer rein and leg. A finger on
// a key can't, and then he weaves from side to side after his own horse. So this carries the way
// the player has asked for so far, and rides the horse on it: into a turn sooner, out of it when he
// lets go, and straight on afterwards. It never turns where nobody asks, and it gives way before a
// fence, where the horse finds the line himself. What is written down is what came out.
const clip=(x:number,a=-1,b=1)=>Math.min(b,Math.max(a,x))
const angle=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a))
export const seat={soft:9,holds:8,damps:3,most:.09,near:26,far:40}
export class Straight{
 private to?:number;private rate=0
 clear(){this.to=undefined}
 // One step on the ground. `asks` is where he is steered, from -1 to 1. `share` is how much of
 // this the rider has, and `before` the metres to the next fence.
 hand(asks:number,heading:number,turn:number,speed:number,share=1,before=99,dt=1/120):number{
  if(this.to===undefined){this.to=heading;this.rate=turn}
  this.rate+=(asks*Math.min(1.21,5.95/Math.max(1,speed))-this.rate)*seat.soft*dt
  // What he has not turned by now is only owed to him up to a point.
  const off=clip(angle(this.to+this.rate*dt-heading),-seat.most,seat.most);this.to=heading+off
  const much=share*clip((before-seat.near)/(seat.far-seat.near),0,1)
  return clip(asks+much*(seat.holds*off+seat.damps*(this.rate-turn)))
 }
}
