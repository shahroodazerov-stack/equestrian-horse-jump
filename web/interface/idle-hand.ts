import type {P} from '../../content/courses'
// Somebody who has not touched the reins at all doesn't know that they are his. He canters
// away from the line, the page names the key, and he goes on straight, until the judge rings
// him out. So after some seconds without an answer the horse finds the line by himself, and
// the page says so. Whoever takes the reins back keeps them.
// Whoever has steered beside the horse for as long as `learned` rides the next round himself.
// Closer to the fence he is at than he can take off, or beside it, and going nowhere.
export const stuckAt=(s:Float32Array,g:{readonly p:P,readonly d:P}|undefined)=>{
 if(!g||s[25]<0||s[29]||s[19]>=0||s[4]>.4)return false
 const x=s[1]-g.p[0],y=s[2]-g.p[1],along=x*g.d[0]+y*g.d[1]
 return along>-4&&along<1&&Math.abs(x*g.d[1]-y*g.d[0])<4&&Math.cos(s[3])*g.d[1]+Math.sin(s[3])*g.d[0]>.5
}
const patience=2.5,ponders=6,steers=.3,learned=8
export class IdleHand{
 led=false // the horse keeps to the line for him, in this round and in the next
 since=0   // the tick at which that began, for the words on the page
 private waited=0;private stood=0;private own=false;private steered=0
 begin(){if(this.steered>learned)this.led=false;this.waited=this.stood=this.steered=0;this.own=false}
 // `told`: the page asks him to turn. `steered`: seconds that he has steered in this round.
 // `stuck`: he stands with his nose at a fence (below), and nobody turns him. There the line is no help until he goes back.
 // True once, when the horse shall take the line.
 look(tick:number,told:boolean,steered:number,follows:boolean,dt:number,stuck=false){
  this.steered=steered
  if(this.led&&!follows){this.led=false;this.own=true}
  if(this.own||this.led||follows||steered>=steers)return false
  if(told)this.waited+=dt
  this.stood=stuck?this.stood+dt:0
  if(this.waited<patience&&this.stood<ponders)return false
  this.led=true;this.since=tick
  return true
 }
}
