// A horse that is losing the canter on his way to a fence says so three seconds before he would stop.
// There a leg still saves everything: of 16 scripted beginners without help none came home as before,
// and 5 with a leg from these words on. Whoever keeps the leg on him sees them at one fence in 250.
import {St} from '../../content/ride-events'
const far=24,hold=120 // metres before the fence, and ticks that it stands at least, so that it can be read
export class DyingCanter{
 private seen=0;private until=0
 begin(){this.seen=this.until=0}
 // Asked eight times a second.
 look(s:Float32Array){
  const dies=s[6]===3&&s[19]<0&&s[20]>=0&&s[21]<far&&s[St.Fades]>(this.until?.2:.6)
  this.seen=dies?this.seen+1:0
  if(this.seen>1)this.until=s[0]+hold
  if(s[19]>=0||s[0]>this.until)this.until=0
  return this.until>0
 }
}
