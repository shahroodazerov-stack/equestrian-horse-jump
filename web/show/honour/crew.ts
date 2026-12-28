// After the class the crew opens the track beside the boards for the lap of honour: whatever
// stands in it is carried away. In a hall whose ring is 44 m wide the fences reach up to the
// boards, and nobody gets round it otherwise. Which of them go is pure geometry.
import type {Course,Gate,P} from '../../../content/courses'
import type {Disc} from '../../arena/ring-plan'
import {borderSpots} from '../../arena/border-spots'
import {free,things,without} from '../ground'
import type {Lane,Side} from '../plan'
import type {Stand} from './place'
import {circle,narrow,rail} from './round'
const {hypot,max,abs}=Math
// Metres from the way to the wings of a fence and to flowers that may stay, and how round the
// corners are: a wider one passes a garden that the first one meets. Six fences may go, or half
// of a long course: with fewer left it is no course any more. The garden in a corner of the ring
// is planted and stays, whatever is smaller than it can go.
const wings=2.1,pots=1.7,corners=[12,17],few=6,garden=2.8
export type Emptied={course:Course,lane:Lane,gone:Gate[],stuff:Disc[]}
const from=(g:Gate,p:P)=>{const x=p[0]-g.p[0]-g.d[0]*g.l/2,y=p[1]-g.p[1]-g.d[1]*g.l/2;return hypot(max(0,abs(x*g.d[0]+y*g.d[1])-g.l/2),max(0,abs(x*g.d[1]-y*g.d[0])-g.w/2-1.05))}
const gap=(a:Disc,b:Disc)=>hypot(a.x-b.x,a.z-b.z)-a.r-b.r
let kept:{c:Course,of:Map<Side,Emptied|undefined>}|undefined
function open(c:Course,side:Side,corner:number):Emptied|undefined{
 const most=max(few,c.g.filter(g=>g.k).length/2),base=rail(c,(x,y)=>free(c,x,y),side,corner),spots=borderSpots(c),loose=things(c).filter(t=>t.r<garden)
 let way=Array.from({length:Math.ceil(base.whole)},(_,d)=>base.at(d).p),gone:Gate[]=[],stuff:Disc[]=[]
 // Whatever still pushes three horses off this track goes as well.
 for(let n=0;n<4;n++){
  gone=c.g.filter(g=>g.k&&(gone.includes(g)||way.some(p=>from(g,p)<wings)));if(gone.length>most)return
  stuff=loose.filter(t=>stuff.includes(t)||spots.some(b=>gone.includes(b.g)&&hypot(t.x-b.x,t.z+b.v)<1.6)||way.some(p=>hypot(p[0]-t.x,p[1]+t.z)-t.r<pots))
  // What stands together was set down together.
  for(let k=0;k<stuff.length;k++)for(const t of loose)if(!stuff.includes(t)&&gap(t,stuff[k])<.3)stuff.push(t)
  const course=without(c,gone,stuff),lane=circle(course,(x,y)=>free(course,x,y),side,corner);way=narrow(course,lane.way)
  if(!way.length)return {course,lane,gone,stuff}
 }
}
// The ground on which the three stand, with the lenses before them and what one sees behind
// them: metres ahead of the winner, behind him and to each side. Nothing stands in it.
const stage={ahead:10.5,behind:9,beside:5.2}
export function cleared(c:Course,e:Emptied,{at,yaw}:Stand):Emptied{
 const x=Math.sin(yaw),y=Math.cos(yaw),on=(p:P,r=0)=>{const u=p[0]-at[0],v=p[1]-at[1],a=u*x+v*y;return a>-stage.behind-r&&a<stage.ahead+r&&abs(u*y-v*x)<stage.beside+r}
 const gone=c.g.filter(g=>g.k&&(e.gone.includes(g)||[-1,-.5,0,.5,1].some(s=>[0,g.l].some(l=>on([g.p[0]+g.d[0]*l+g.d[1]*s*(g.w/2+1.6),g.p[1]+g.d[1]*l-g.d[0]*s*(g.w/2+1.6)]))))),spots=borderSpots(c).filter(b=>gone.includes(b.g))
 const stuff=things(c).filter(t=>e.stuff.includes(t)||t.r<garden&&(on([t.x,-t.z],t.r)||spots.some(b=>hypot(t.x-b.x,t.z+b.v)<1.6)))
 return {...e,gone,stuff,course:without(c,gone,stuff)}
}
// And these as well: what stands before the lens on its tripod when the lap begins.
export function also(c:Course,e:Emptied,more:readonly Gate[]):Emptied{
 if(!more.length)return e
 const gone=c.g.filter(g=>e.gone.includes(g)||more.includes(g)),spots=borderSpots(c).filter(b=>more.includes(b.g)),stuff=things(c).filter(t=>e.stuff.includes(t)||t.r<garden&&spots.some(b=>hypot(t.x-b.x,t.z+b.v)<1.6))
 return {...e,gone,stuff,course:without(c,gone,stuff)}
}
// Asked for while the ring is loaded, and kept, as the way round between the fences is.
// For the last picture the crew carries away what stands on the straight piece of the lap that needs the least of it: at most
// four fences more, with their pots. `straight` are the places on the way where two or three can canter side by side, each
// with all the points they and the lens pass, and `fits` says whether that is enough.
export function straightened<S>(c:Course,e:Emptied,straight:readonly {at:number,all:readonly P[]}[],fits:(c:Course,at:number)=>S|undefined):{crew:Emptied,spot:S}|undefined{
 const loose=things(c).filter(t=>t.r<garden),spots=borderSpots(c)
 const tries=straight.map(q=>({...q,gone:c.g.filter(g=>e.gone.includes(g)||g.k&&q.all.some(p=>from(g,p)<wings))})).filter(q=>q.gone.length<=e.gone.length+4).sort((a,b)=>a.gone.length-b.gone.length||a.at-b.at)
 for(const q of tries.slice(0,10)){
  const stuff=loose.filter(t=>e.stuff.includes(t)||q.all.some(p=>hypot(p[0]-t.x,p[1]+t.z)-t.r<pots)||spots.some(b=>q.gone.includes(b.g)&&hypot(t.x-b.x,t.z+b.v)<1.6)),course=without(c,q.gone,stuff),spot=fits(course,q.at);if(spot)return {crew:{...e,gone:q.gone,stuff,course},spot}
 }
}
export function emptied(c:Course,side:Side):Emptied|undefined{
 if(kept?.c!==c)kept={c,of:new Map()}
 if(!kept.of.has(side))kept.of.set(side,corners.reduce<Emptied|undefined>((had,r)=>had??open(c,side,r),undefined))
 return kept.of.get(side)
}
