// A quiet hand beside the player's own, as a part of the help for the turn. Who has never ridden
// steers late and weaves, and every weave costs the horse balance and pace. As long as he looks
// roughly where the way goes, this takes half of what he is beside it, and across the country,
// where there is more time and half of it would leave nothing to learn, a third. It never turns for him,
// it lets go of who rides a way of his own, and no recorded ride needs it: what is written down
// is what came out.
const clip=(x:number,a=0,b=1)=>Math.min(b,Math.max(a,x))
export const steady={share:.5,land:.35,wide:.8,near:2.5,far:6,patience:.5,frees:1.5}
export class Steady{
 private against=0;private free=0
 clear(){this.against=this.free=0}
 // One step on the ground. `look` is where he steers and `way` where the line goes, both from -1
 // to 1, `beside` how many metres he is off the line.
 hand(look:number,way:number,beside:number,share=steady.share,dt=1/120):number{
  const by=way-look,much=Math.abs(by)
  // Steering plainly elsewhere for half a second is a decision.
  this.against=much>.6?this.against+dt:Math.max(0,this.against-2*dt)
  if(this.against>steady.patience)this.free=steady.frees
  this.free=Math.max(0,this.free-dt)
  // A turn he does not ask for is not ridden for him.
  const asks=Math.abs(way)<.3||look*way>.05*Math.abs(way)
  if(this.free||!asks)return look
  return look+share*by*clip(2-much/steady.wide)*clip((steady.far-beside)/(steady.far-steady.near))
 }
}
