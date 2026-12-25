// The tail over a fence. What the body feels: the croup is pressed down while he pushes off, then it shoots up and
// weighs nothing, so the dock goes up in an arch, the hair floats and the air draws it out behind him. On the way down he
// leaves it above him. The landing takes the croup away under it, and it comes down in pieces over half a second.
// The nine ropes know the ground and the wind of the canter, but of this only that the dock goes up and down: on their
// own they hang like a broom at the highest point. So here the line is worked out, link by link, as angles against the ground
// (0 level, above nought up). web/tail.ts draws the ropes towards it, and the ropes go on under it for the canter behind.
// All of it follows from the clock of the jump, so a replay may run backwards.
import {clip} from '../mesh'
import {hanks} from './tail-shape'

const ease=(x:number)=>{const u=clip(x);return u*u*(3-2*u)}
// When: shares of the flight up to the landing, then seconds behind it.
const air=[1,.78,.52,.25,0],ground=[.13,.27,.42,.60,.85],AT=[0,.30,.62,1]
// How the end of the dock, the first third, the middle and the ends point at each of these moments with a big jumper over a big fence.
// The player rides a horse's length behind and a little lower than a croup that flies: a dock at 35 degrees with hair that fans
// out over it stood on his screen like a plume, higher than the helmet, over every fence. It goes up to a little over level, and the hair bends down from there.
const big=[
 [-.70,-1.10,-1.30,-1.30],[-.02,-.44,-1.00,-1.30],[.17,-.30,-.84,-1.22],[.18,-.26,-.74,-1.12],[.09,-.32,-.72,-1.02],
 [.02,-.14,-.44,-.78],[-.34,-.44,-.56,-.74],[-.50,-.92,-.98,-.72],[-.55,-1.14,-1.30,-1.02],[-.55,-1.12,-1.32,-1.34]
]
const quiet=[-.50,-1.05,-1.25,-1.32]
// Each hank has the air under it in its own way: how high, how late in seconds and how far out it flies.
const air_=[[0,0,0],[.20,.020,-.8],[.46,.034,-.45],[.34,.010,.75],[-.36,.040,1],[-1.05,.016,.35],[-.62,.046,-.95]] as const

export type Over={on:number,open:number,press:number,size:number,at(f:number,late?:number):number,t:number,landed:number,middle?:number[]}
type Him={drive:number,carriage:number,flag:number,wet:number}
// touch: seconds since the forefeet came down, below nought in the air. flight: how long the whole jump takes.
export function flight(touch:number,flight:number,prepare:number,t:number,{drive,carriage,flag,wet}:Him):Over|undefined{
 const flying=touch<0&&flight>0,press=drive*ease((prepare-.35)/.6)
 if(!drive||!flying&&!(touch<.85))return press?{on:0,open:0,press,size:0,at:()=>0,t,landed:0}:undefined
 // It is nought on both sides of the tick in which the next jump begins, in the shortest double as well.
 const go=flying?ease((touch+flight)/Math.min(.20,.4*flight)):(1-ease((touch-.40)/.42))*(1-ease((prepare-.15)/.7)),on=go*drive
 // A metre takes him .7 s, a metre and a half .87. One that carries his tail does it here as well.
 const size=clip((.28+.72*ease((flight-.60)/.22))*(1+.55*(carriage-.94)+.22*Math.max(-1,Math.min(1,flag)))*(1-.45*wet),0,1.12)
 const when=[...air.map(x=>-x*flight),...ground],keys=big.map(row=>row.map((x,i)=>quiet[i]+(x-quiet[i])*size))
 const slope=keys.map((row,k)=>row.map((_,i)=>k&&k<keys.length-1?(keys[k+1][i]-keys[k-1][i])/(when[k+1]-when[k-1]):0))
 const at=(f:number,late=0)=>{
  // What a link does the next one does a little later.
  const x=touch-(.015+.085*f)-late*f;let k=0;while(k<when.length-2&&x>when[k+1])k++
  const h=when[k+1]-when[k],u=clip((x-when[k])/h),g=u*u,c=g*u;let i=0;while(i<2&&f>AT[i+1])i++
  const v=(i:number)=>keys[k][i]*(2*c-3*g+1)+slope[k][i]*h*(c-2*g+u)+keys[k+1][i]*(3*g-2*c)+slope[k+1][i]*h*(c-g),w=ease((f-AT[i])/(AT[i+1]-AT[i]))
  return v(i)+(v(i+1)-v(i))*w
 }
 const open=on*size*(1-.7*wet)*(flying?ease((touch+flight)/(.55*flight))*(1-.42*ease((touch+.24)/.24)):.58*(1-.45*ease((touch-.06)/.40))*(1-ease((touch-.34)/.44))) // the wisps come together one after the other: shut as soon as the hind feet stood it was a brush
 return {on,open,press:press*(1-on),size,at,t,landed:t-touch}
}
// No two jumps throw it alike. The second in which he lands belongs to this one fence and is the same before and after it, so it is
// asked: how each wisp flies this time, up and to the side. What all of them have in common is taken out again, or the fan leans.
const lot=(landed:number,hank:number)=>[Math.sin(1.31*landed+2.4*hank),Math.sin(1.93*landed+3.1*hank+.7)] as const
export function thrown(landed:number,hank:number):[number,number]{
 let u=0,s=0;for(let i=0;i<air_.length;i++){const [a,b]=lot(landed,i);u+=a/air_.length;s+=(b*.50+air_[i][2])/air_.length}
 const [a,b]=lot(landed,hank);return [air_[hank][0]+.42*(a-u),air_[hank][2]+.50*b-s+.22*Math.sin(.83*landed)]
}
// Where a wisp is, seen from the middle of the tail, at each point of its rope: up and down with the air under it, out to the
// side, and a slow wave runs down it, or it flies like a board. pitch turns it from the ground into the frame of his back.
export function fanned(o:Over,hank:number,own:number,pitch:number,long:number,points:number,to:Float32Array,at:number){
 const late=air_[hank][1],[up,side]=thrown(o.landed,hank),beat=hanks[hank].beat,step=long/(points-1);let x=0,y=0
 to[at]=to[at+1]=to[at+2]=0
 const middle=o.middle??=Array.from({length:points-1},(_,i)=>o.at(.185+.815*(i+.5)/(points-1)))
 for(let j=1;j<points;j++){
  const u=(j-.5)/(points-1),f=.185+.815*u,mid=middle[j-1]+pitch,wave=o.on*u*(.15*Math.sin(12*o.t-5.2*u+2.3*beat)+.10*Math.sin(19*o.t-8*u+5*own))
  // It leaves the others soon, and then its own weight bends it down like them: a fan of bows and not of rays.
  const parts=ease(u/.32)*(1-.62*u),g=mid+(o.at(f,.6*late+.02*own)-middle[j-1])*o.on+o.open*parts*(.46*up+.22*own*(.6+.8*u)+.09*Math.sin(4.3*u+7*own+beat*2))+wave
  x+=step*(Math.cos(mid)-Math.cos(g));y+=step*(Math.sin(g)-Math.sin(mid))
  // Broader than the horse it hid from behind what his hind legs do over the fence. A hand's breadth to each side, and one sees both of them.
  const v=j/(points-1);to[at+3*j]=x;to[at+3*j+1]=y
  to[at+3*j+2]=o.open*v**1.5*(.075*side+.035*own)+.018*o.on*v*Math.sin(11*o.t-3.6*v+beat*3+2*own)
 }
}
