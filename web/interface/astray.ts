// Whether the horse has left his line, and which way back. Somebody new doesn't know that
// he steers: the horse canters straight on into the flowers, and nothing on the page says
// why. So after some seconds beside the line it names the key and the fence, and goes on
// until he comes round. After a run-out it says that this fence is still to be jumped.
// Pure geometry on the state of the ride, so that a test can ride it.
import type {P} from '../../content/courses'
import {ahead,angle,nearest} from '../sim'
type Fence={readonly p:P,readonly d:P}
export type Way=-1|1 // to the left, to the right
export type Asks={turn:0|Way,back:boolean} // back: he ran past it, and 0 is straight on
const {abs,hypot,atan2}=Math
// How far beside the line counts, in the ring and in the country, and for how long. Whoever
// steers for the first time, or has not touched the reins yet, is told sooner.
const far=[4.5,10],patience=4.5,near=[2.5,4],soon=.8
// The sand on which he can turn, from the middle, and the most and the least room before a fence.
// How far beside its line he goes back, for half a circle on to it. A gallop needs more.
const sand=[37,51],most=13,least=6,wide=[13,24]
export class Astray{
 steered=0 // seconds that he has steered with his own hand
 off=0     // seconds beside the line
 // `fresh`: he has never steered a whole round.
 constructor(private readonly fresh=false){}
 private lost=0;private tick=-1;private past:0|Way=0;private turn:Way=1;private told=false;private far=false
 private of?:Fence;private at=0 // the fence that comes next, and where the line goes over it
 // He got past the fence, on its left or on its right side seen from the saddle.
 ranOut(side:number){this.far=false;this.past=side<0?-1:1;this.turn=side<0?1:-1}
 jumped(){this.past=0}
 // So much room there is before it, inside the boards.
 private room(g:Fence){let r=most;while(r>least&&(abs(g.p[0]-(r+4)*g.d[0])>sand[0]||abs(g.p[1]-(r+4)*g.d[1])>sand[1]))r--;return r}
 // With the goal behind him one way is as good as the other: he keeps the one he has, unless
 // the boards are on that side.
 private side(s:Float32Array,to:P,ring=false){
  const e=angle(atan2(to[0]-s[1],to[1]-s[2])-s[3])
  if(ring&&abs(e)>2&&(abs(s[1])>30||abs(s[2])>45))this.turn=angle(atan2(-s[1],-s[2])-s[3])<0?-1:1
  else if(abs(e)<2.6)this.turn=e<0?-1:1
  return abs(e)
 }
 // `hand` is his own steering, `path` the line and `j` the point of it that is next to him.
 look(s:Float32Array,hand:number,path:readonly P[],j:number,g:Fence|undefined,country:boolean):Asks|undefined{
  const dt=this.tick<0?0:Math.min(.2,Math.max(0,(s[0]-this.tick)/120));this.tick=s[0]
  if(abs(hand)>.05)this.steered+=dt
  if(!g||s[29]||s[19]>=0||path.length<2)return
  const x=s[1]-g.p[0],y=s[2]-g.p[1],along=x*g.d[0]+y*g.d[1]
  if(this.of!==g){this.of=g;this.past=0;this.at=nearest(path as P[],g.p[0],g.p[1],0,path.length)}
  const across=x*g.d[1]-y*g.d[0]
  // Beside it and gone, without a word from the judge.
  if(!this.past&&s[25]>=0&&along>5&&along<14&&abs(across)<16&&j>this.at&&Math.cos(s[3])*g.d[1]+Math.sin(s[3])*g.d[0]>.5)this.ranOut(across)
  if(this.past){
   // First back to where there is room for some strides before it, beside its line, and then
   // round to it. As soon as he looks at it from there it is a fence like any other.
   const beside=(across<0?-1:1)*wide[+country],room=country?26:this.room(g)
   if(along<-room)this.far=true
   // Too close to it, and not before it: once more.
   else if(along>-5)this.far=false
   const e=this.side(s,this.far?[g.p[0]+along*.45*g.d[0],g.p[1]+along*.45*g.d[1]]:[g.p[0]-(room+4)*g.d[0]+beside*g.d[1],g.p[1]-(room+4)*g.d[1]-beside*g.d[0]],!country)
   if(!this.far||e>.35||abs(across)>-along*.5)return {turn:e>.25?this.turn:0,back:true}
   this.past=0
  }
  // A shorter way of his own is no mistake, as long as it leads to the fence.
  const own=along<-6&&abs(angle(atan2(-x,-y)-s[3]))<.5&&abs(x*g.d[1]-y*g.d[0])<-along
  const [u,v]=path[Math.min(j,path.length-1)],d=hypot(u-s[1],v-s[2]),e=this.side(s,ahead(path as P[],j,Math.max(8,s[4]*1.4)))
  const early=this.fresh||this.steered<.3,astray=!own&&e>(this.told?.2:.35)&&d>(this.told?1.5:(early?near:far)[+country])
  if(astray)this.off+=dt
  this.lost=astray?this.lost+dt:Math.max(0,this.lost-(this.told?8:1.5)*dt)
  this.told=this.lost>(this.told?.01:early?soon:patience)
  return this.told?{turn:this.turn,back:false}:undefined
 }
}
