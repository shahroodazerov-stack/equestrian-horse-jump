// What a turn of his own has won. Beside another rider one sees him stay behind; alone in the ring
// nobody noticed. So the way he has ridden from one fence to the next is held against the marked
// line, and what it was shorter is told once, as he lands, in seconds of his own pace. Only for whoever
// steers by himself, and only when it is worth something. Pure state, so that a test can ride it.
import type {P} from '../../content/courses'
export const worth=.35 // seconds
export class InsideLine{
 private j=-1;private way=0;private line=0;private steps=0
 private x=0;private y=0
 private won=0
 begin(){this.j=-1;this.won=0}
 // Every few steps of the ride. `sure`: his own hands, on the ground, and the line is the one of the course.
 look(x:number,y:number,j:number,path:readonly P[],sure:boolean){
  if(!sure){this.j=-1;return}
  if(this.j<0){this.j=j;this.way=this.line=this.steps=0;this.x=x;this.y=y;return}
  this.way+=Math.hypot(x-this.x,y-this.y);this.x=x;this.y=y;this.steps++
  for(;this.j<j;this.j++)this.line+=Math.hypot(path[this.j+1][0]-path[this.j][0],path[this.j+1][1]-path[this.j][1])
 }
 // He leaves the ground: seconds that the shorter way has won, `dt` seconds between two looks.
 off(dt:number){
  const by=this.j<0||!this.steps||this.way<8?0:(this.line-this.way)/(this.way/(this.steps*dt))
  this.j=-1;this.won=by>=worth?by:0;return by
 }
 // He lands with the fence still up: now it is said, once.
 landed(){const by=this.won;this.won=0;return by}
}
