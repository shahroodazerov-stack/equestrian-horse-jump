// Where the time went between two rounds that were equal at the fences. Two films of one course
// are laid beside each other from fence to fence, and of the stretch on which the quicker one
// won the most a picture of ten seconds is planned: both take off together, both are seen on the way,
// and then the one is over the next fence before the other. No page here, the tests read it.
import type {Course} from '../../../content/courses'
import {label} from '../../../content/courses'
import {tr} from '../../../content/text'
import {beside} from '../../view/beside'
import {speedAt,type Mark} from '../replay/pace'
import type {At,Effort,Stock} from '../replay/stock'
// A round as it is laid down here. `stretch` is what its clock is taken times to end on the sheet,
// see career/watch/find.ts.
export type Round={film:Stock,stretch:number}
// A picture is counted in ticks from the take-off that the two have in common.
export type Part={what:'off'|'way'|'over',from:number,to:number,marks:Mark[]}
export type Why='stride'|'short'|'quick'
// `by` are the seconds that the one before was quicker from the one take-off to the next, and then what
// each of the two needed for it, the quicker one first: metres, metres a minute and strides.
export type Both={gates:[number,number],mine:[Effort,Effort],his:[Effort,Effort],stretch:number,won:boolean,by:number,metres:[number,number],pace:[number,number],strides:[number,number],why:Why,parts:Part[],seconds:number}
const rate=120
// Less than that nobody sees, and with more than that they are not in one picture any more.
const least=.22,most=2.6
// Before the first take-off and after its landing, and before and after the second.
const before=48,after=64,lead=30,rest=22
// The way between is shown whole up to so many ticks. Of a longer one comes the part that counts.
const whole=600,piece=500
const {hypot,abs,min,max,round}=Math
export const ofMine=(b:Both,k:number)=>b.mine[0].lift+k
export const ofHis=(b:Both,k:number)=>b.his[0].lift+k/b.stretch
const metres=(f:Stock,a:number,b:number)=>{let s=0,p=f.body(a);for(let t=a+4;t<b+4;t+=4){const q=f.body(min(t,b));s+=hypot(q[0]-p[0],q[2]-p[2]);p=q}return s}

export function both(course:Course,you:Round,rival:Round,won:boolean):Both|undefined{
 const a=you.film.efforts,b=rival.film.efforts,way=won?1:-1
 // Whoever stopped or took another way has lost his time there, and that is another picture.
 if(a.length<2||a.length!==b.length||a.some((e,i)=>e.stop||b[i].stop||e.gate!==b[i].gate))return
 let best:Both|undefined,top=0
 for(let i=1;i<a.length;i++){
  const g=course.g[a[i].gate],p=course.g[a[i-1].gate];if(g.num===p.num)continue
  const mine=(a[i].lift-a[i-1].lift)/rate,his=(b[i].lift-b[i-1].lift)*rival.stretch/rate,by=(his-mine)*way
  // What was won in a short time can be seen. In a gallop across the ring one counts nothing.
  const worth=by/(1+min(mine,his)/8);if(by<least||by>most||worth<=top)continue
  top=worth
  const far:[number,number]=[metres(you.film,a[i-1].lift,a[i].lift),metres(rival.film,b[i-1].lift,b[i].lift)],steps:[number,number]=[a[i].jump!.strides,b[i].jump!.strides]
  const pace:[number,number]=[60*far[0]/mine,60*far[1]/his];if(!won)for(const q of [far,steps,pace])q.reverse()
  best={gates:[a[i-1].gate,a[i].gate],mine:[a[i-1],a[i]],his:[b[i-1],b[i]],stretch:rival.stretch,won,by,metres:far,pace,strides:steps,why:reason(far,steps,min(mine,his),max(mine,his)),parts:[],seconds:0}
 }
 if(!best)return
 best.parts=parts(course,you.film,rival.film,best);best.seconds=best.parts.reduce((s,p)=>s+lasts(p),0);return best
}
// The one who won it needed a stride less: in the sport that says all, as long as one can count
// along. Or the way was shorter, and half of the time or more came from there. Or it was the
// same way at another pace.
function reason(far:[number,number],steps:[number,number],quick:number,slow:number):Why{
 if(steps[0]<steps[1]&&steps[1]<=12)return 'stride'
 return (far[1]-far[0])*slow/far[1]>=.5*(slow-quick)?'short':'quick'
}
export const lasts=(p:Part,from=p.from)=>{let s=0;for(let t=from;t<p.to;t++)s+=1/rate/speedAt(p.marks,t);return s}

// How far each of them has come along the track, from 0 to 1. Both ride from the same fence to
// the same fence, so they are at the same place at both ends whatever way they take.
function along(course:Course,f:Stock,from:number,to:number,gates:[number,number]){
 const r=course.route,n=max(1,round((to-from)/8)),step=hypot(r[1][0]-r[0][0],r[1][1]-r[0][1])||.6,wide=Math.ceil(6/step)
 const near=(p:readonly number[],lo:number,hi:number)=>{let best=max(0,lo),d=1e9;for(let i=best;i<min(r.length,hi);i++){const q=hypot(r[i][0]-p[0],r[i][1]-p[1]);if(q<d){d=q;best=i}}return best}
 // The track may come by a fence twice, so the second one is looked for behind the first.
 const a=near(course.g[gates[0]].p,0,r.length),b=near(course.g[gates[1]].p,a+wide,r.length),out:number[]=[];let at=a-wide
 for(let i=0;i<=n;i++){
  const p=f.body(from+(to-from)*i/n),k=at=near([p[0],-p[2]],at,i?min(b+1,at+wide):a+1),u=r[max(0,k-1)],v=r[min(r.length-1,k+1)],l=hypot(v[0]-u[0],v[1]-u[1])||1
  // Between two points of the track, and never back.
  out.push(max(out.at(-1)??-9,k*step+((p[0]-r[k][0])*(v[0]-u[0])+(-p[2]-r[k][1])*(v[1]-u[1]))/l))
 }
 // Both ends are take-offs, and what was counted between them is brought to one length.
 const first=out[0],last=max(first+1,out[n]);return (u:number)=>{const x=max(0,min(1,u))*n,i=min(n-1,Math.floor(x));return (out[i]+(out[i+1]-out[i])*(x-i)-first)/(last-first)}
}
// Seconds that the slower one is behind at that tick, measured where the slower one is.
export function behind(course:Course,you:Stock,rival:Stock,b:Both){
 const mine=along(course,you,b.mine[0].lift,b.mine[1].lift,b.gates),his=along(course,rival,b.his[0].lift,b.his[1].lift,b.gates)
 const m=b.mine[1].lift-b.mine[0].lift,h=(b.his[1].lift-b.his[0].lift)*b.stretch,[front,back,f,s]=b.won?[mine,his,m,h]:[his,mine,h,m]
 return (k:number)=>{
  if(k<=0)return 0
  if(k>=s)return (s-f)/rate
  // The moment at which the quicker one was there.
  const at=back(k/s);let lo=0,hi=f;for(let i=0;i<24;i++){const t=(lo+hi)/2;if(front(t/f)<at)lo=t;else hi=t}
  return max(0,min((s-f)/rate*1.15,(k-(lo+hi)/2)/rate))
 }
}
function parts(course:Course,you:Stock,rival:Stock,b:Both):Part[]{
 const m=b.mine[1].lift-b.mine[0].lift,h=(b.his[1].lift-b.his[0].lift)*b.stretch,first=round(min(m,h)),second=round(max(m,h)),land=round(max(b.mine[0].down-b.mine[0].lift,(b.his[0].down-b.his[0].lift)*b.stretch))
 const start=-min(before,b.mine[0].lift,Math.floor(b.his[0].lift*b.stretch)),off:Part={what:'off',from:start,to:min(land+after-40,first-lead-20),marks:[[-20,.9],[0,.62],[land,.62],[land+24,1]]}
 const over=last(first,second,land),gap=behind(course,you,rival,b),out=[off];let from=off.to,to=over.from
 if(to-from>whole){
  // The half of four seconds in which the most was won, and the end of a turn rather than its beginning.
  let best=-1,at=from;for(let t=from;t<=to-piece;t+=10){const won=gap(t+piece)-gap(t)+t*1e-5;if(won>best){best=won;at=t}}
  from=at;to=at+piece
 }
 if(to-from>90)out.push({what:'way',from,to,marks:[[from,1]]})
 else over.from=off.to
 out.push(over);return out
}
// The next fence. The picture is slow while one of them is in the air, and runs as it was where one waits
// for the other.
function last(first:number,second:number,land:number):Part{
 const marks:Mark[]=[[first-lead,.85],[first,.42]]
 if(second-first>land+30)marks.push([first+land,.5],[first+land+14,.9],[second-14,.9],[second,.42])
 marks.push([second+land-20,.42],[second+land+10,.6])
 return {what:'over',from:first-lead,to:second+land+rest,marks}
}

// What the plate says. The words are the same for both sides of it.
export const span=(c:Course,b:Both)=>plain(c,b.gates[0])+'–'+plain(c,b.gates[1])
export const head=(c:Course,b:Both)=>tr`Fence ${plain(c,b.gates[0])} to ${plain(c,b.gates[1])}`
const plain=(c:Course,i:number)=>label(c.g[i]).replace(' • wide','')
export function words(b:Both,name:string):string{
 const [p,q]=b.strides,[x,y]=b.metres.map(n=>Math.round(n))
 if(b.why==='stride')return b.won?tr`You need ${p} strides, ${name} ${q}.`:tr`${name} needs ${p} strides, you ${q}.`
 if(b.why==='short')return b.won?tr`You ride ${x} m here, ${name} ${y} m.`:tr`${name} rides ${x} m here, you ${y} m.`
 const [u,v]=b.pace.map(n=>Math.round(n));return b.won?tr`You ride it at ${u} m/min, ${name} at ${v}.`:tr`${name} rides it at ${u} m/min, you at ${v}.`
}
// Where the two of them are drawn, `you` as you rode. Who is at one place with you at one moment rides beside you,
// as in the ring at home. How far his way is moved for that is worked out once, so that the lines on
// the sand are the ones that he leaves, and he rides on that side of you on which there is more room at the fence.
const elbow=.82
export function places(c:Course,b:Both,you:Stock,rival:Stock){
 const from=b.parts[0].from,to=b.parts.at(-1)!.to+4,pose=(f:Stock,t:number,k:number)=>{const p=f.body(t);return [k,p[0],-p[2],f.yaw(t)]}
 let by:number[]=[],room=-1,over=1
 for(const hand of [0,1,-1]){
  const aside=beside(hand),list:number[]=[];let least=9,to_=1
  for(let k=from;k<=to;k+=2){
   const s=pose(rival,ofHis(b,k),k),p=pose(you,ofMine(b,k),k),q=aside(c,s,p).by,x=Math.sin(s[3]),y=Math.cos(s[3]),dx=s[1]-p[1],dy=s[2]-p[2];list.push(q)
   const side=dx*y-dy*x+q;if(abs(dx*x+dy*y)<2.4&&abs(side)<least){least=abs(side);to_=side<0?-1:1}
  }
  if(least>room+.05){room=least;by=list;over=to_}
 }
 // Where a stirrup would touch the other one's in the closest place, he rides that hand's breadth farther out all the way.
 if(room<elbow)by=by.map(q=>q+over*(elbow-room))
 const shift=(k:number)=>{const x=max(0,min(by.length-1.001,(k-from)/2)),i=Math.floor(x);return by[i]+(by[i+1]-by[i])*(x-i)}
 return {shift,mine:(k:number)=>you.body(ofMine(b,k)),his:(k:number):At=>{const t=ofHis(b,k),[x,y,z]=rival.body(t),yaw=rival.yaw(t),s=shift(k);return [x+s*Math.cos(yaw),y,z+s*Math.sin(yaw)]}}
}
// The ticks between two take-offs at which a stride began: the hind foot that comes down first after
// it was in the air.
export function beats(f:Stock,from:number,to:number){
 const out:number[]=[];let up=false
 for(let t=Math.ceil(from);t<=to;t++){const y=f.hoof(t,0)[1];if(y>.07)up=true;else if(up&&y<.02){up=false;out.push(t)}}
 return out
}
