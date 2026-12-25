// The line on the sand for whoever has lost his way. After three clear courses at a show it is
// gone for good, and somebody who gets lost was then told to turn, but not where to. So it lies
// there again from the moment he is sent back until he has landed behind the fence that he was
// looking for. Pure state, so that a test can ride it.
export class LostLine{
 on=false
 // `asks`: what the page tells him about the way. `round`: he is on his way back to a fence.
 look(asks:{turn:number,back:boolean}|undefined,round:boolean){if(asks?.turn||asks?.back||round)this.on=true}
 landed(round:boolean){if(!round)this.on=false}
}
