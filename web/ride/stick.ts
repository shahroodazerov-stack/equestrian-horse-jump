// What the way of a thumb is worth. Without anything of the page, so that the test riders
// go through the same stick.
const clip=(x:number,a=0,b=1)=>Math.min(b,Math.max(a,x))
export type Way={curve:number,deadzone:number}
// How a controller comes. A stronger curve is finer near the middle and jumpier further out:
// ridden with the errors of a thumb it cost rails (tools/riding/proof.ts).
export const usual:Way={curve:.2,deadzone:.12}
const RIM=.96,power=(w:Way)=>1+w.curve*1.4
// Past the dead zone the stick starts from nothing. The curve gives fine
// turns near the middle and still reaches full bend at the rim.
export function stick(x:number,y:number,w:Way):[number,number]{
 const r=Math.hypot(x,y),d=w.deadzone
 if(r<=d)return [0,0]
 const bend=clip((r-d)/(RIM-d))**power(w)
 return [x/r*bend,y/r*bend]
}
// And back: how far the stick has to go for so much of an aid.
export const push=(v:number,w:Way)=>Math.abs(v)<.02?0:Math.sign(v)*(w.deadzone+(RIM-w.deadzone)*Math.abs(v)**(1/power(w)))
// One thumb turns and moves the weight. A thumb pushed to the side is never quite level, and
// that little is no wish to lean, as a little to the side is none to turn when he folds.
export function apart(x:number,y:number):[number,number]{
 const only=(a:number,b:number)=>Math.sign(a)*Math.max(0,Math.abs(a)-.3*Math.abs(b))/(1-.3*Math.min(1,Math.abs(b)))
 return Math.abs(x)>=Math.abs(y)?[x,only(y,x)]:[only(x,y),y]
}
// Where the thumb is going. From one side to the other it needs a tenth of a second, a key none,
// and half a ton waits as long for its turn. So the horse hears the way of the thumb as well as
// the place it has reached: `ahead` seconds of it. A thumb that lies still is what it was, and one
// that lets go straightens him and never turns him to the other side. With every help off a
// practised thumb at 1.30 m did not get home in 11 rounds of 120 with it and in 27 without
// (tools/riding/proof.ts).
export const heard={ahead:.12,soft:.03,still:.015}
export class Heading{
 private slow=0
 // Once in a step of the ride.
 at(x:number,dt=1/120){
  this.slow+=(x-this.slow)*Math.min(1,dt/heard.soft)
  const by=x-this.slow,way=Math.sign(by)*Math.max(0,Math.abs(by)-heard.still),to=clip(x+way*heard.ahead/heard.soft,-1,1)
  return to*x>0?to:0
 }
 clear(){this.slow=0}
}
