// The line on the sand for whoever has lost his way. After three clear courses at a show it is
// gone for good, and somebody who gets lost was then told to turn, but not where to. So it lies
// there again from the moment he is sent back until the end of the round: who has got lost once
// gets lost again. And after a first stop, when one more would send him out, the horse of a Novice
// keeps to the line until he has landed behind the fence that stopped him. Then the reins are his
// again. Whoever takes them back before keeps them. Pure state, so that a test can ride it.
export class LostLine{
 on=false
 lent=false // the horse keeps to the line for him
 since=0    // the tick at which that began, for the words on the page
 private own=false
 begin(){this.on=this.lent=this.own=false}
 // `asks`: what the page tells him about the way. `round`: he is on his way back to a fence.
 // `novice`: he may be led. True once, when the horse shall take the line.
 look(asks:{turn:number,back:boolean}|undefined,round:boolean,o:{tick:number,stops:number,follows:boolean,novice:boolean}){
  if(asks?.turn||asks?.back||round)this.on=true
  if(this.lent&&!o.follows){this.lent=false;this.own=true}
  if(!round||!o.novice||o.stops<1||o.follows||this.own)return false
  this.lent=true;this.since=o.tick
  return true
 }
 // True when the horse shall give him the reins back.
 landed(round:boolean){
  if(round)return false
  const was=this.lent;this.lent=this.own=false
  return was
 }
}
