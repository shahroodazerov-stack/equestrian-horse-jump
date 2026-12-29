// The way out of the ring, ridden before it is ridden. A line that is drawn on the ground says nothing about whether this
// horse at this pace can follow it: he comes through the finish in a bend, with one lead or the other, and takes a
// second and a half to turn the other way. The riding itself knows it, and a second of it costs half a millisecond. So it goes on
// from here without a picture, is looked at and is put back. What comes out are the hands of the rider for every
// tick, and the way the hoofs will take, to the millimetre.
import type {P} from '../../content/courses'
import {packAssists,unpackAssists} from '../../content/ride-events'
import type {Run} from '../run'
import {angle,empty,followLine,nearest,type Controls} from '../sim'
import type {Free} from './plan'
const {abs,max,min,round,floor,ceil,sin,cos,hypot}=Math
export type Order={from:number,pace:number,collect:number,down:number}
// How often he has been asked to come down, and when for the last time.
export type Asked={downs:number,asked:number}
export type Ahead={path:P[],hands:Float32Array,room:number}
// The gait he is asked for: canter is 3, trot 2, walk 1.
const asked=5
export function aids(c:Controls,plan:readonly Order[],at:number,s:Float32Array,was:Asked,again:boolean,hard=false){
 const now=plan.filter(p=>at>=p.from).at(-1)!
 c[1]=hard?-1:now.pace;c[4]=now.collect
 if(was.downs<now.down){c[5]=2;was.downs++;was.asked=at}
 // In a tight bend the help may send him on into a trot again. Then he is asked once more.
 else if(again&&s[asked]>3-was.downs&&at-was.asked>.5){c[5]=2;was.asked=at}
}
type Ride={run:Run,plan:readonly Order[],help:number,free:Free,first:number,time:number,faults:number}
const on=(run:Run,plan:readonly Order[],help:number,free:Free):Ride=>({run,plan,help:packAssists({...unpackAssists(help),turn:true},run.version),free,first:run.s[0],time:run.s[26],faults:run.s[27]})
// One tick without a picture, as RideOut and Run have it.
function tick(r:Ride,hand:number,was:Asked){
 const {run}=r,s=run.s,c=empty();aids(c,r.plan,(s[0]-r.first)/120,s,was,true)
 c[0]=hand;c[6]=r.help;s[29]=0;run.sim.step(c,()=>{});s[29]=1;s[26]=r.time;s[27]=r.faults
}
const back=(r:Ride,at:Uint8Array)=>{const {run}=r;run.sim.restore(at);run.s[29]=1;run.s[26]=r.time;run.s[27]=r.faults}
// Along a line, the way Run follows it.
export function along(run:Run,line:P[],plan:readonly Order[],help:number,free:Free,seconds:number):Ahead{
 const r=on(run,plan,help,free),from=run.sim.snapshot(),was={downs:0,asked:0},n=round(seconds*120),hands=new Float32Array(n),path:P[]=[[run.s[1],run.s[2]]];let room=9,j=0
 for(let i=0;i<n;i++){
  const s=run.s;j=nearest(line,s[1],s[2],j);const hand=round(followLine(s,line,j)*1000)/1000;hands[i]=hand;tick(r,hand,was)
  if(i%6===5){room=min(room,free(s[1],s[2]));path.push([s[1],s[2]])}
 }
 back(r,from);return {path,hands,room}
}
// Of all the ways this horse can go from here the one with the most room. The riding is too dear to try thousands of them, so
// they are tried on what it does in a bend, as measured on version 34: the turn follows the hand half a second late, and no hand
// turns him faster than `most`. How fast he is after so many seconds it says itself, on one ride straight ahead. The best
// of them are ridden in earnest, held to their line by the hand, and the freest is his.
const most=(v:number)=>v>5.2?.82:v>3?.5+.145*(v-3):.16+.113*v,late=.5
const levels=[-1,-.5,0,.5,1],piece=.35,parts=7,wide=260,tries=3
type Node={x:number,y:number,a:number,turn:number,k:number,cost:number,from?:Node}
// A horse that comes slowly towards a fence stops in front of it, so three metres ahead there has to be room as well.
export function search(run:Run,plan:readonly Order[],help:number,free:Free,seconds:number):Ahead{
 const r=on(run,plan,help,free),from=run.sim.snapshot(),n=ceil(seconds/piece),dt=piece/parts,speed:number[]=[],s=run.s
 {const was={downs:0,asked:0};for(let i=0;i<n*parts;i++){speed.push(s[4]);for(let t=0;t<round(120*dt);t++)tick(r,0,was)}back(r,from)}
 const go=(q:Node,k:number,at:number,seen?:(x:number,y:number,a:number,turn:number)=>void):Node=>{
  let {x,y,a,turn}=q,cost=q.cost+.1*abs(levels[k]-levels[q.k])+.04*abs(levels[k])
  for(let i=0;i<parts;i++){
   const v=speed[at*parts+i];turn+=(most(v)*levels[k]-turn)*dt/late;a+=turn*dt;x+=sin(a)*v*dt;y+=cos(a)*v*dt
   if(seen)seen(x,y,a,turn);else{const f=free(x,y);cost+=v*dt*((f<1.2?8*(1.2-f)+.5:f<2.2?.25*(2.2-f)**2:0)+(v<4&&free(x+3*sin(a),y+3*cos(a))<.3?1.5:0))}
  }
  return {x,y,a,turn,k,cost,from:q}
 }
 let list:Node[]=[{x:s[1],y:s[2],a:s[3],turn:s[32],k:2,cost:0}]
 for(let i=0;i<n;i++){
  const next=new Map<number,Node>()
  for(const q of list)for(let k=0;k<levels.length;k++){
   const p=go(q,k,i),key=((floor(p.x/.8)+128)*256+floor(p.y/.8)+128)*512+(round(p.a*6)&63)*8+round(p.turn*3)+3,had=next.get(key)
   if(!had||had.cost>p.cost)next.set(key,p)
  }
  list=[...next.values()].sort((p,q)=>p.cost-q.cost).slice(0,wide)
 }
 // No two of them that end in the same corner.
 const ends:Node[]=[];for(const q of list)if(ends.length<tries&&!ends.some(e=>hypot(e.x-q.x,e.y-q.y)<5))ends.push(q)
 let best:Ahead|undefined
 for(const end of ends){
  const chain:Node[]=[];for(let q:Node|undefined=end;q?.from;q=q.from)chain.unshift(q)
  const line:number[][]=[];chain.forEach((q,i)=>go(q.from!,q.k,i,(...p)=>line.push([...p,levels[q.k]])))
  const each=round(120*dt),hands=new Float32Array(line.length*each),was={downs:0,asked:0},path:P[]=[[s[1],s[2]]];let room=9
  for(let i=0;i<hands.length;i++){
   // How far he is beside his line and how much he looks away from it, a third of a second ahead of the hand.
   const [x,y,a,turn,want]=line[min(line.length-1,floor(i/each))],off=(s[1]-x)*cos(a)-(s[2]-y)*sin(a),askew=angle(s[3]-a)
   const hand=max(-1,min(1,round((want-.35*off-1.6*askew-.5*(s[32]-turn))*100)/100));hands[i]=hand;tick(r,hand,was)
   if(i%6===5){room=min(room,free(s[1],s[2]));path.push([s[1],s[2]])}
  }
  // Face to face with a fence he stops. That is no way out either.
  if(s[4]<.3)room-=.7
  back(r,from);if(!best||room>best.room)best={path,hands,room};if(room>=1)break
 }
 return best!
}
// The way in even steps, as a drawn one has it. Where he stands it is not drawn any further.
export function even(path:readonly P[],step:number):P[]{
 const out:P[]=[path[0]];let left=step
 for(let i=1;i<path.length;i++){let [x,y]=path[i-1];const [u,v]=path[i];let d=Math.hypot(u-x,v-y);while(d>=left){x+=(u-x)*left/d;y+=(v-y)*left/d;d-=left;out.push([x,y]);left=step}left-=d}
 return out
}
