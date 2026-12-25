// How far a tail may fly. When he comes down behind a fence the air comes from below, and the hair streams up behind
// him: that is right. But then the quarters drop, the hair does not know it yet, and for a quarter of a second it stood over
// the croup like a hook, in the picture nearest to the player. The ropes of sim/world/tail.h stay as they are. Here the
// finished lines are laid once more from the dock down: no piece points up by more than a little, and at speed the
// tail stays over the width of the quarters. A piece keeps its length, and what hangs is not touched at all.
import {clip} from '../mesh'

const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// The rise of a piece as a share of its length, and metres to either side of the dock: free up to here, and never past there.
// In a turn the tail leans out by up to a hand, and that stays as it is. Over a fence and just behind it there is no turn
// that could carry it out: what goes to the side there is the throw of the landing, and it stays behind him.
export const most={up:[.05,.15],side:[.19,.27],fence:[.06,.13]} as const
// How much of a fence there is in this moment: from the way down until he canters on. touch: seconds since the forefeet
// touched, below nought in the air. flight: the seconds of the whole jump. prepare: how near he is to the next take-off.
// Between two fences of a combination the one clock ends where the other begins, and at that tick it is nought in both.
export const fenceIn=(touch:number,flight:number,prepare:number)=>touch<0?smooth((touch+.35)/.3)*smooth((touch+flight)/.2)
 :touch<1.1?(1-smooth((touch-.5)/.6))*(1-smooth((prepare-.2)/.65)):0
export const soft=(x:number,[free,limit]:readonly [number,number])=>{const a=Math.abs(x),h=limit-free;return a<=free?x:Math.sign(x)*(free+h*(1-Math.exp(-(a-free)/h)))}
// lines: ropes of points, x ahead, y up, z to his right, in his own frame. first is the last point that the dock carries.
export function calm(lines:Float32Array,ropes:number,points:number,speed:number,fence=0,first=1){
 const on=smooth((speed-2.5)/2);if(!on)return lines
 const middle=lines[2],side=most.side.map((x,i)=>x+(most.fence[i]-x)*fence) as [number,number]
 for(let r=0;r<ropes;r++){
  let i=3*(r*points+first),x=lines[i],y=lines[i+1],z=lines[i+2],ax=x,ay=y,az=z
  for(let j=first+1;j<points;j++){
   i+=3;const bx=lines[i],by=lines[i+1],bz=lines[i+2],dx=bx-ax,dy=by-ay,dz=bz-az,l=Math.hypot(dx,dy,dz);ax=bx;ay=by;az=bz
   if(l<1e-6)continue
   const up=dy>0?dy+(soft(dy/l,most.up)*l-dy)*on:dy,to=z+dz,out=to+(middle+soft(to-middle,side)-to)*on-z
   // What it may not go up it goes on behind him, and what it may not go to the side it hangs. Every piece turns evenly this
   // way. It once kept its side of the plumb line instead, and 25 cm of hair leapt over in one tick.
   const vx=dx-(dy-up),vy=up-Math.abs(dz-out),k=l/Math.max(1e-6,Math.hypot(vx,vy,out))
   x+=vx*k;y+=vy*k;z+=out*k
   lines[i]=x;lines[i+1]=y;lines[i+2]=z
  }
 }
 return lines
}
