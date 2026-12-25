// Somebody who has not touched the reins at all doesn't know that they are his. He canters
// away from the line, the page names the key, and he goes on straight, until the judge rings
// him out. So after some seconds without an answer the horse finds the line by himself, and
// the page says so. Whoever takes the reins back keeps them.
// Whoever has steered beside the horse for as long as `learned` rides the next round himself.
const patience=2.5,steers=.3,learned=8
export class IdleHand{
 led=false // the horse keeps to the line for him, in this round and in the next
 since=0   // the tick at which that began, for the words on the page
 private waited=0;private own=false;private steered=0
 begin(){if(this.steered>learned)this.led=false;this.waited=this.steered=0;this.own=false}
 // `told`: the page asks him to turn. `steered`: seconds that he has steered in this round.
 // True once, when the horse shall take the line.
 look(tick:number,told:boolean,steered:number,follows:boolean,dt:number){
  this.steered=steered
  if(this.led&&!follows){this.led=false;this.own=true}
  if(this.own||this.led||follows||steered>=steers)return false
  if(told)this.waited+=dt
  if(this.waited<patience)return false
  this.led=true;this.since=tick
  return true
 }
}
