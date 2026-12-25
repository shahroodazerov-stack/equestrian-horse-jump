// The first turns without the help for them. Until then the rider's legs and reins came with the
// steering, and on the reins alone the horse goes round in a circle of thirty metres. So the page
// says which leg turns him, in the turn itself, for as long as that leg stays away, and is silent
// once three turns have been ridden with it. Pure state, so that a test can ride it.
export class OwnTurn{
 private known=0 // turns ridden with the inside leg
 private side=0;private bend=0;private quiet=0;private legs=0;private silent=0
 begin(){this.side=this.bend=this.quiet=this.legs=this.silent=0}
 get learned(){return this.known>=3}
 // `way`: how much the line turns here, from -1 to 1, right is positive. `left` and `right`: his legs.
 // Tells which way the turn goes as long as he has to be told, otherwise 0.
 look(way:number,left:number,right:number,dt:number):-1|0|1{
  const turns=Math.abs(way)>(this.side?.12:.28)?Math.sign(way):0
  if(turns&&turns!==this.side){this.end();this.side=turns}
  else if(!turns&&this.side&&(this.quiet+=dt)>.3)this.end()
  else if(turns)this.quiet=0
  if(!this.side)return 0
  this.bend+=dt;this.silent+=dt
  const inner=this.side>0?right:left,outer=this.side>0?left:right
  if(inner>.1&&inner>outer+.12){this.legs+=dt;this.silent=0}
  return !this.learned&&this.bend>.2&&(this.legs<.1||this.silent>1)?this.side as -1|1:0
 }
 private end(){if(this.side&&this.bend>.6&&this.legs>=.2)this.known++;this.begin()}
}
