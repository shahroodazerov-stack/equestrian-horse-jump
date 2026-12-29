// Where a ring has room between its lines, for any course. All in ring metres:
// x across, z towards the gate. Nothing here knows what will stand there.
import {entryOf} from './entry'
import {wayIn,type Course} from '../../content/courses'
import {floorOf,inside,open,sheet} from '../../content/small'
import {tracks} from '../show/plan'
import {postPlace} from '../venue/line-place'
const {abs,min,max,atan2,round,sqrt,PI}=Math
// Math.hypot guards against overflow and takes ten times as long.
const hypot=(a:number,b:number)=>sqrt(a*a+b*b)
// A horse on its line keeps this much of the ground for itself.
export const berth=2.8
// `foot`: plants at a wing. They are carried by themselves, the wing beside them stays.
export type Disc={x:number,z:number,r:number,h:number,foot?:boolean}
const near=(x:number,z:number,a:number[],b:number[])=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=max(0,min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return hypot(x-a[0]-t*dx,z-a[1]-t*dz)}
const W=91,H=121
// Where the fixed pictures of every ring are taken from, see the notes of the department.
const stations=[[-14,34],[6,-20],[24,6]]
// Two maps of the ring: how far a thing may reach at a place, and the same for
// a thing that is taller than a pole and could hide the next fence.
export function room(c:Course){
 const low=new Float32Array(W*H).fill(99),tall=new Float32Array(W*H),way=[...c.route.filter((_,i)=>i%2===0||i===c.route.length-1),...wayIn(c)].map(p=>[p[0],-p[1]]),gx=entryOf(c),floor=floorOf(c),cx=floor.half-2,cz=floor.south-2,cn=2-floor.north
 const boxes:{x:number,z:number,dx:number,dz:number,l:number,w:number}[]=[],lines:[number[],number[],number][]=[]
 for(const g of c.g){
  const [x,z]=[g.p[0],-g.p[1]],[dx,dz]=[g.d[0],-g.d[1]],mid=(s:number)=>({x:x+dx*s,z:z+dz*s,dx,dz})
  // Start and finish have a sign on either side.
  if(!g.k){boxes.push({...mid(0),l:3.5,w:Math.max(...[-1,1].map(s=>postPlace(c,g,s)?.at??0),g.w/2+.14)+2.46});continue}
  // The fence with its wings and beds, and the ground of take-off and landing.
  boxes.push({...mid(-g.l/2+g.l),l:g.l/2+1.5,w:g.w/2+4.5},{...mid(g.l/2),l:g.l/2+11,w:g.w/2+1.2})
 }
 const jumps=c.g.filter(g=>g.k)
 jumps.forEach((g,i)=>{
  const to=[g.p[0],-g.p[1]],before=jumps[i-1]
  if(before)lines.push([[before.p[0]+before.d[0]*4,-before.p[1]-before.d[1]*4],to,g.w/2+.6])
  // What the rider sees on the way out of the turn.
  let j=0,best=1e9;c.route.forEach((p,k)=>{const d=hypot(p[0]-g.p[0],p[1]-g.p[1]);if(d<best-1e-6){best=d;j=k}})
  let run=0;for(let k=j,next=10;k>0&&next<=30;k--){run+=hypot(c.route[k][0]-c.route[k-1][0],c.route[k][1]-c.route[k-1][1]);if(run>=next){lines.push([[c.route[k-1][0],-c.route[k-1][1]],to,1.7]);next+=7}}
 })
 // The way from the gate to the start line, and from there nothing stands before
 // the first question of the course.
 const from=[c.g[0].p[0],54],lead=jumps[0]?[jumps[0].p[0],-jumps[0].p[1]]:[gx,20]
 const corner=floor.half-abs(gx)<11?-Math.sign(gx):0
 // Where he goes after the finish, and the lap of honour.
 // A little more than he needs, or what stands there pushes him against the boards.
 const rest=Float64Array.from(tracks(c).flatMap(t=>[t.at[0],-t.at[1],t.half+1.2]))
 const px=Float64Array.from(way,p=>p[0]),pz=Float64Array.from(way,p=>p[1])
 // The sight lines as plain numbers. There are dozens for each of eleven thousand places, and most lie far off.
 const sights=Float64Array.from(lines.flatMap(([a,b,w])=>{const dx=b[0]-a[0],dz=b[1]-a[1];return [a[0],a[1],dx,dz,dx*dx+dz*dz||1,w]}))
 // The widest step along the line: from a point far off, that many steps cannot come near.
 let wide=1e-6;for(let k=1;k<px.length;k++)wide=max(wide,hypot(px[k]-px[k-1],pz[k]-pz[k-1]))
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const x=i-sheet.x,z=j-sheet.z;let d=floor.outline?open(floor,x,z)-1.4:min(floor.half-.3-abs(x),floor.south-.4-z,z+(floor.north-.4))
  // The corners have their own gardens, the gate its swing and its way in.
  d=min(d,hypot(cx-abs(x),(z>0?cz:cn)-z)-2.7,near(x,z,[gx,60],[gx,50])-3.4,hypot(x-gx+1,z-58)-5,near(x,z,from,lead)-5.5,near(x,z,[gx,54.5],from)-2.8)
  // In a hall with the gate near its corner the board of winners (web/career/arrival/board.ts) has room on one side only.
  if(corner)d=min(d,near(x,z,[gx+corner*5,55.2],[gx+corner*12,55.2])-1.9)
  for(const [a,b] of stations)d=min(d,hypot(x-a,z-b)-4.6)
  for(const b of boxes){const u=abs((x-b.x)*b.dx+(z-b.z)*b.dz)-b.l,v=abs((x-b.x)*b.dz-(z-b.z)*b.dx)-b.w,q=u>0&&v>0?hypot(u,v):max(u,v);if(q<d)d=q}
  // What is farther off than the nearest thing so far changes nothing, and that is seen without a root.
  for(let k=0;k<rest.length;k+=3){const u=x-rest[k],v=z-rest[k+1],w=rest[k+2],q=u*u+v*v,reach=d+w+1e-6;if(reach>0&&q<reach*reach)d=min(d,sqrt(q)-w)}
  let q1=max(0,d+berth+1e-6),q2=q1*q1
  const reach=q1
  for(let k=0;k<px.length&&q2;){const u=x-px[k],v=z-pz[k],q=u*u+v*v;if(q<q2){q2=q;q1=sqrt(q);k++}else k+=max(1,(sqrt(q)-q1)/wide*.999|0)}
  if(reach)d=min(d,sqrt(q2)-berth)
  low[j*W+i]=d
  for(let k=0;k<sights.length;k+=6){
   const ax=x-sights[k],az=z-sights[k+1],dx=sights[k+2],dz=sights[k+3],w=sights[k+5],t=max(0,min(1,(ax*dx+az*dz)/sights[k+4])),u=ax-t*dx,v=az-t*dz,q=u*u+v*v,reach=d+w+1e-6
   if(reach<=0||q>reach*reach)continue
   d=min(d,sqrt(q)-w)
  }
  tall[j*W+i]=d
 }
 const at=(m:Float32Array,x:number,z:number)=>{const u=max(0,min(W-1.001,x+sheet.x)),v=max(0,min(H-1.001,z+sheet.z)),i=u|0,j=v|0,a=u-i,b=v-j,k=j*W+i;return (m[k]*(1-a)+m[k+1]*a)*(1-b)+(m[k+W]*(1-a)+m[k+W+1]*a)*b}
 return {gx,deep:floor.north+67,free:(d:Disc)=>at(d.h>.95?tall:low,d.x,d.z)-d.r}
}
export type Room=ReturnType<typeof room>
export const turned=(items:readonly Disc[],x:number,z:number,ry:number)=>{const c=Math.cos(ry),s=Math.sin(ry);return items.map(d=>({...d,x:x+d.x*c+d.z*s,z:z-d.x*s+d.z*c}))}
// How far a place lies beside the line from the gate to the landmark at the far
// end, in radians: left is negative. `deep` is how far off that end lies.
export const beside=(at:Room,x:number,z:number)=>{const far=atan2(-at.gx,at.deep);return atan2(x-at.gx,64-z)-far}
// The best ground for a group of things. It turns to the gate, fills the view
// from there first and keeps away from the groups that stand already. What is
// tall frames the view: it goes to the sides and never before the landmark.
// `hand` asks for one side, `air` is the empty ground round a group.
export function settle(at:Room,items:readonly Disc[],stood:readonly {x:number,z:number,R:number,kind?:number}[],bias=0,kind=-1,hand=0,air=2.6){
 let best=-1e9,out:{x:number,z:number,ry:number}|undefined
 const R=max(...items.map(d=>hypot(d.x,d.z)+d.r)),tall=max(...items.map(d=>d.h))
 for(let z=-55;z<=55;z+=2)for(let x=-41;x<=41;x+=2){
  if(at.free({x,z,r:0,h:0})<.8)continue
  let gap=1e3,twin=0,same=1e3;for(const o of stood){const d=hypot(o.x-x,o.z-z);gap=min(gap,d-o.R-R);if(o.kind===kind){twin=max(twin,Math.exp(-((d/34)**2)));same=min(same,d)}};if(gap<air||air>1&&same<27)continue
  const dx=at.gx-x,dz=64-z,far=hypot(dx,dz),off=beside(at,x,z),side=abs(off)
  if(tall>1.5&&far<at.deep-38&&side*far<3.5+R+far*.05)continue
  // Near the gate the low things, further off the tall ones.
  const score=min(gap,11)*.55+7*Math.exp(-(((far-26-tall*2-bias)/22)**2))-6*max(0,side-.66)-.02*far-9*twin+(tall>1.5?5:2)*min(1,side/.34)+(hand&&off*hand>0?5:0)
  if(score<=best)continue
  const face=atan2(dx,dz)
  for(const turn of [0,.45,-.45,.9,-.9,PI/2]){const ry=round((face+turn)*100)/100;if(turned(items,x,z,ry).every(d=>at.free(d)>.1)){best=score;out={x,z,ry};break}}
 }
 return out&&{...out,R}
}
// The plan of a course's ring, made once.
const plans=new WeakMap<Course,Room>()
export const planOf=(c:Course)=>{let r=plans.get(c);if(!r)plans.set(c,r=room(c));return r}
