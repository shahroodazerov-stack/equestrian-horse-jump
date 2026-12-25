// Two bodies of a country fence that are all wood and all hand work: the pile of firewood and the wattle of a shepherd.
import * as T from 'three'
import {clip} from '../mesh'
import type {C} from '../wild-houses'
import {bump,soiled,type Bench,type Sheet} from './fence-bench'
import type {Body} from './fence-bodies'
const {sin,cos,PI,abs,sqrt,hypot}=Math,V=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)

// `arc`: how much of the round a piece still is, 2 PI for one that nobody split. `R` is the radius of a disc as large as it.
type Piece={x:number,y:number,R:number,arc:number,turn:number}
// Logs of many sizes that have come to rest against each other between two posts. They start anywhere and push each other
// out of the way until nobody overlaps much, so there is no grid to be seen and the gaps are where they are in a real pile.
export function stack(r:()=>number,x0:number,x1:number,y0:number,y1:number,thin=.044,more=.052){
 const list:Piece[]=[];let left=(x1-x0)*(y1-y0)*.845
 while(left>0){const R=thin+more*r()**1.4,q=r();left-=PI*R*R;list.push({x:x0+R+(x1-x0-2*R)*r(),y:y0+R+(y1-y0-2*R)*r(),R,arc:q<.42?2*PI:q<.62?PI*(.92+.12*r()):PI*(.42+.24*r()),turn:6.28*r()})}
 for(let step=0;step<90;step++){
  list.sort((a,b)=>a.x-b.x)
  for(let i=0;i<list.length;i++){
   const a=list[i];if(step<50)a.y-=.0012
   for(let j=i+1;j<list.length&&list[j].x-a.x<2*(thin+more)+.01;j++){
    const b=list[j],dx=b.x-a.x,dy=b.y-a.y,d=hypot(dx,dy)||1e-4,over=(a.R+b.R-d)*.48;if(over<=0)continue
    a.x-=dx/d*over;a.y-=dy/d*over;b.x+=dx/d*over;b.y+=dy/d*over}
   a.x=Math.min(x1-a.R,Math.max(x0+a.R,a.x));a.y=Math.min(y1-a.R,Math.max(y0+a.R,a.y))}}
 return list
}
// The outline of a piece about its own middle. A split one is a wedge of the round: first the heart, then the arc in its bark.
const wedge=(p:Piece)=>{const rho=p.R*sqrt(2*PI/p.arc)*.97;return {rho,off:2/3*rho*sin(p.arc/2)/(p.arc/2)}}
function settle(list:readonly Piece[],x0:number,x1:number,y0:number,y1:number){
 // Each split piece lies the way round in which its corners find most room.
 for(const p of list){
  if(p.arc>6)continue
  const near=list.filter(q=>q!==p&&abs(q.x-p.x)<.24&&abs(q.y-p.y)<.24),{rho,off}=wedge(p);let best=Infinity,turn=p.turn
  for(let k=0;k<16;k++){
   const t=p.turn+k/16*2*PI;let bad=0
   for(const [a,R] of [[0,0],[-p.arc/2,rho],[p.arc/2,rho],[0,rho]]){
    const X=p.x+R*cos(t+a)-off*cos(t),Y=p.y+R*sin(t+a)-off*sin(t);bad+=(Math.max(0,x0-X,X-x1)+Math.max(0,y0-Y,Y-y1))*3
    for(const q of near)bad+=Math.max(0,q.R*(q.arc>6?1:.86)-hypot(q.x-X,q.y-Y))}
   if(bad<best){best=bad;turn=t}}
  p.turn=turn}
}
// Whole rounds, halves and quarters, as they come from the axe, their sawn ends at z0 and the last of them at `end`.
export function firewood(b:Bench,x0:number,x1:number,y0:number,y1:number,z0:number,end:number,bark:C,heart:C){
 const {r,low,parts}=b,pile=stack(r,x0,x1,y0,y1);settle(pile,x0,x1,y0,y1)
 b.stained(parts.bark,bark,()=>b.stained(parts.ends,heart,()=>{for(const p of pile){
  const whole=p.arc>6,{rho,off}=wedge(p),R=whole?p.R*1.015:rho,s1=40*r(),pick=Math.floor(4*r()),cu=.25+.5*(pick%2),cv=.25+.5*(pick>>1),spin=6.28*r(),light=.74+.40*r(),z=z0-.062*r()**1.6,lean=.10*(r()-.5),rise=.10*(r()-.5)
  // Rings and cracks of the photograph lie with their heart where the heart of the piece is.
  const rim=(a:number,k=1)=>{const q=R*(1+(whole?.050:.030)*sin(2*a+s1)+.022*sin(3*a+2.3*s1)+.012*sin(7*a+s1))*k,c=whole?0:-off;return [p.x+q*cos(p.turn+a)+c*cos(p.turn),p.y+q*sin(p.turn+a)+c*sin(p.turn),cu+.229*k*cos(spin+a),cv+.229*k*sin(spin+a)] as const}
  const m=low?whole?7:3:whole?13:Math.max(3,Math.round(p.arc*2.1)),arc=Array.from({length:m+1},(_,i)=>rim(whole?i/m*2*PI:-p.arc/2+p.arc*i/m)),face=(x:number,y:number)=>z+lean*(x-p.x)+rise*(y-p.y)
  const o=parts.ends,mid=rim(0,0),n0=o.point(mid[0],mid[1],face(mid[0],mid[1]),mid[2],mid[3],light)
  for(const [x,y,u,v] of arc)o.point(x,y,face(x,y)-.002,u,v,light*.94)
  for(let q=0;q<m;q++)o.index.push(n0,n0+1+q,n0+2+q)
  // The bark goes back into the dark between the others. Only at the two ends of the pile does one see how long they are.
  const deep=p.x>x1-.10||p.x<x0+.10?end:Math.max(end,z0-.158),U=r(),V_=r(),dark=.30
  parts.bark.grid(1,m,(q,c)=>{const [x,y]=arc[c];return [x,y,q?deep:face(x,y)-.002,U+c/m*p.arc*R/.62,V_+q*.17,light*(q?dark:.86)]})
  if(!whole)b.stained(parts.timber,[1.55*heart[0],1.24*heart[1],.88*heart[2]],()=>{for(const [x,y] of [arc[0],arc[m]])parts.timber.grid(1,1,(q,c)=>{const X=c?x:mid[0],Y=c?y:mid[1];return [X,Y,q?deep:face(X,Y)-.002,U+c*.10,V_+q*.17,light*(q?dark:.86)]})})
 }}))
}
// Firewood, sawn ends to the rider, between posts.
export const cordwood=(bark:C=[1,1,1],heart:C=[1,1,1]):Body=>b=>{
 const {w,l,r,low,parts,low0}=b,H=b.top-b.lid(),x1=w-.075
 firewood(b,-x1,x1,low0+.01,H,.028,-l+.05,bark,heart);b.inside(low0,H,-.13)
 // What holds it: two stakes at each end, and boards behind.
 for(const x of [-w+.03,w-.03])for(const z of [.10,-l-.03])b.log(parts.bark,V(x*1.01,low0-.1,z),V(x*1.02,b.top-.03-.05*r(),z),.050,.06,.6,1.05,.005)
 if(!low)for(let i=0,n=Math.max(2,Math.round((H-low0)/.24)),s=(H-low0)/n;i<n;i++)b.beam(-w+.02,w-.02,low0+i*s,low0+(i+1)*s-.012,-l+.01,-l+.05,.8+.3*r())
}

// One rod of a wattle, from x0 to x1 at the height y, in front of one stake and behind the next. Of the half that a rider
// sees a round one shows its bark, and a split one the pale wood where the billhook went through it.
type Weave={z:number,out:number,gap:number,first:number,sway:number}
function rod(b:Bench,s:Sheet,o:Weave,row:number,x0:number,x1:number,y:number,R0:number,R1:number,flat:boolean,light:number,fine:boolean){
 const {r}=b,n=Math.max(2,Math.round((x1-x0)/o.gap*(fine?2:1))),seed=40*r(),U=r(),V_=r(),sides=flat?[[-1.45,1],[-.62,.52],[.62,.52],[1.45,1]]:fine?[[-1.5,1],[-.55,1],[.55,1],[1.5,1]]:[[-1.35,1],[0,1],[1.35,1]],long=x1-x0
 s.grid(n,sides.length-1,(i,j)=>{
  const q=i/n,x=x0+long*q,R=R0+(R1-R0)*q,way=cos(PI*((x-o.first)/o.gap+row)),[a,k]=sides[j],lift=.0016*sin(x*5.1+seed)+.0010*sin(x*13+2*seed)
  // Where it goes behind a stake it lies in the shadow of its neighbours, which come forward there.
  return [x,y+lift+R*k*(k<1?1.5:1)*sin(a),o.z+o.out*(o.sway*way+R*k*cos(a)),U+j*.021+(flat?.0:.3),V_+x/.62,light*(.80+.20*way)*(.93+.10*bump(seed,x*2.1,j))*soiled(y-b.low0),1.02]
 })
}
// Hazel woven round stakes, as shepherds make their hurdles: six feet long each, every rod in front of one stake and behind
// the next, one row the other way round than the last. Some rods are left round in their bark, the thick ones are split.
export const hurdle=(tint:C=[.30,.205,.115]):Body=>b=>{
 const {w,l,r,low,parts,low0,top}=b,y1=top-(b.brush?.05:.15),hue:C=[tint[0]/.30,tint[1]/.205,tint[2]/.115]
 for(const [z,out] of [[-.058,1],[-l+.058,-1]] as const){
  const panels=Math.max(1,Math.round(2*w/1.83)),wide=2*w/panels,stakes=Math.round(wide/(low?.31:.235)),gap=wide/stakes,front=out>0
  for(let p=0;p<panels;p++){
   const x0=-w+p*wide,first=x0+gap/2,o:Weave={z,out,gap,first,sway:.017}
   for(let i=0;i<stakes;i++){const x=first+i*gap,h=y1+.035+.045*r();b.stained(parts.birch,[.60*hue[0],.49*hue[1],.385*hue[2]],()=>b.log(parts.birch,V(x,low0-.1,z),V(x+.012*(r()-.5),h,z),.0135,.12,.34,.95,.003))}
   for(let y=low0+.012,row=p%2;y<y1;row++){
    // They grow thicker towards the foot, where the weaver begins with the heaviest.
    const R=(low?1.55:1)*(.0085+.0075*r()+.003*clip(1-(y-low0)/.3)),split=r()<.44,turned=row%2?1:-1,thin=.74,a=-.03-.05*r(),e=.03+.05*r(),light=.66+.52*r()
    y+=R*(split?.80:.86);const put=(s:Sheet)=>rod(b,s,o,row,Math.max(-w-.03,x0+a),Math.min(w+.03,x0+wide+e),y,R*(turned>0?1:thin),R*(turned>0?thin:1),split,light,!low&&front)
    if(split)b.stained(parts.timber,[1.75*hue[0],1.44*hue[1],1.05*hue[2]],()=>put(parts.timber));else b.stained(parts.birch,[.62*hue[0],.505*hue[1],.39*hue[2]],()=>put(parts.birch))
    y+=R*(split?.76:.82)}
  }
  // Between the two lies the foot of the green, stuffed in tight: no daylight.
  if(front)b.inside(low0,y1,-.105,w-.02)
  // A post where two hurdles meet, and one at each end.
  for(let p=0;p<=panels;p++){const x=-w+p*wide;b.log(parts.bark,V(x,low0-.12,z+out*.040),V(x+.02*(r()-.5),Math.min(top-.02,y1+.06),z+out*.036),.031,.12,.5,1.0,.005)}
 }
 if(b.brush)return
 for(const z of b.deep?[-.12,-l*.5,-l+.12]:[-l/2])b.log(parts.bark,V(-w-.12,top-.09,z),V(w+.15,top-.09,z),.088,.06,.98,1.08,.006)
}
