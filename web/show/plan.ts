// Ways through a ring, as a rider would look for them: gentle bends first, room on
// both sides, and no bend that a horse at his pace could not take. Pure geometry,
// without a picture: the planting asks here too what it has to leave free.
import type {Course,P} from '../../content/courses'
import {floorAt,floorOf,inside} from '../../content/small'
import {borderSpots} from '../arena/border-spots'
const {sin,cos,min,max,abs,hypot,round,floor,ceil,PI}=Math

// --- How much room there is ----------------------------------------------------
// A map of the free metres round every point, up to four of them: the fences with
// their wings, the boards, and whatever else stands there.
export type Free=(x:number,y:number)=>number
const most=4
export function chart(c:Course,things:readonly {x:number,z:number,r:number}[]=[]):Free{
 // It is as large as the ring, and never less than a field. Where the rail is no rectangle it says itself how near it is.
 const f=floorOf(c),X=max(44.5,ceil(f.half+1)+.5),S=max(59.5,ceil(f.south)+.5),W=round(X*4)+1,H=round((S+max(59.5,ceil(f.north+1)+.5))*2)+1,m=new Float32Array(W*H)
 for(let j=0;j<H;j++)for(let i=0;i<W;i++)m[j*W+i]=f.outline?min(most,inside(f,i/2-X,S-j/2)-1.3):min(most,f.half-.3-abs(i/2-X),j/2-S+f.south-.4,f.north-.4-(j/2-S))
 const put=(x:number,y:number,reach:number,from:(x:number,y:number)=>number)=>{
  for(let j=max(0,ceil((y-reach+S)*2));j<H&&j/2-S<=y+reach;j++)for(let i=max(0,ceil((x-reach+X)*2));i<W&&i/2-X<=x+reach;i++){const d=from(i/2-X,j/2-S);if(d<m[j*W+i])m[j*W+i]=d}
 }
 for(const t of things)put(t.x,-t.z,t.r+most,(x,y)=>hypot(x-t.x,y+t.z)-t.r)
 for(const g of c.g)if(g.k){
  const half=g.w/2+1.05,x0=g.p[0]+g.d[0]*g.l/2,y0=g.p[1]+g.d[1]*g.l/2
  put(x0,y0,hypot(g.l/2,half)+most,(x,y)=>{const a=abs((x-x0)*g.d[0]+(y-y0)*g.d[1])-g.l/2,s=abs((x-x0)*g.d[1]-(y-y0)*g.d[0])-half;return a>0&&s>0?hypot(a,s):max(a,s)})
 }
 return (x,y)=>{
  const u=(x+X)*2,v=(y+S)*2;if(!(u>=0&&v>=0&&u<W-1&&v<H-1))return -1
  const i=u|0,j=v|0,a=u-i,b=v-j,k=j*W+i
  return (m[k]*(1-a)+m[k+1]*a)*(1-b)+(m[k+W]*(1-a)+m[k+W+1]*a)*b
 }
}

// --- The way --------------------------------------------------------------------
// It grows from where he is, a few feet at a time, and of all ways that come to the
// same place in the same bend only the best one goes on.
export const step=.5
// Bends as one over their radius in metres, from the left to the right.
const bends=[-1/7.4,-1/10,-1/15,-1/28,0,1/28,1/15,1/10,1/7.4],piece=3
type State={x:number,y:number,a:number,k:number,cost:number,from?:State}
export type Way={path:P[],room:number,cost:number}
export type Wish={
 // How far, and how tight he can turn after so many metres.
 long:number,tight:(d:number)=>number,
 // Metres to each side that he would like to have, and those below which nobody rides.
 like:number,least:number,
 // How much tighter than the bends above all of them are.
 sharp?:number,
 // How much worse than the best a way may be and still be followed: less is quicker.
 within?:number,
 // In how many headings a full turn is divided. Of two ways in one place, one heading and one bend the cheaper stays, and that is
 // always the one that has turned less: with too few headings a wide circle is never found.
 headings?:number,
 // How many of the bends he may change by in a metre and a half: a body does not go from one circle to the other at once.
 change?:number}
// The best ways, of which no two end near each other. `bent` is one over the radius of the circle he is on as he comes.
export function ways(free:Free,x:number,y:number,a:number,w:Wish,many=1,bent=0):Way[]{
 const much=w.sharp??1,all=w.headings??16,change=w.change??2
 let list:State[]=[{x,y,a,k:bends.reduce((best,b,k)=>abs(b*much-bent)<abs(bends[best]*much-bent)?k:best,4),cost:0}]
 const layers=round(w.long/step/piece)
 for(let n=0;n<layers;n++){
  const next=new Map<number,State>(),sharp=w.tight(n*piece*step)*1.001
  for(const s of list)for(let k=max(0,s.k-change);k<=min(8,s.k+change);k++){
   const bend=bends[k]*much;if(abs(bend)>sharp&&abs(k-4)>=abs(s.k-4))continue
   let {x,y,a,cost}=s
   cost+=.05*abs(k-s.k)+26*bend*bend
   for(let i=0;i<piece;i++){
    a+=bend*step;x+=sin(a)*step;y+=cos(a)*step
    const space=free(x,y)
    cost+=space<w.least?40*(w.least-space)+4:space<w.like?2*(w.like-space)**2:0
   }
   const turn=((round(a*all/2/PI)%all)+all)%all,key=(((floor(x)+64)*128+floor(y)+64)*all+turn)*9+k,was=next.get(key)
   if(!was||was.cost>cost)next.set(key,{x,y,a,k,cost,from:s})
  }
  list=[...next.values()]
  // Whoever has run into something is not followed any further, as long as others go on.
  const best=list.reduce((m,s)=>min(m,s.cost),Infinity);list=list.filter(s=>s.cost<best+(w.within??60))
 }
 list.sort((p,q)=>p.cost-q.cost)
 const out:Way[]=[],ends:State[]=[]
 for(const s of list){
  if(out.length>=many)break
  if(ends.some(e=>(e.x-s.x)**2+(e.y-s.y)**2<36))continue
  ends.push(s)
  const chain:State[]=[];for(let q:State|undefined=s;q;q=q.from)chain.unshift(q)
  const path:P[]=[[x,y]];let room=99
  for(let i=1;i<chain.length;i++){let {x,y,a}=chain[i-1];for(let j=0;j<piece;j++){a+=bends[chain[i].k]*much*step;x+=sin(a)*step;y+=cos(a)*step;path.push([x,y]);room=min(room,free(x,y))}}
  out.push({path,room,cost:s.cost})
 }
 return out
}
// After the finish. The boards are fourteen metres behind it, so he turns at once.
export const home:Wish={long:42,tight:d=>d<1?1/15:d<2.5?1/10:1/7.4,like:2.4,least:.9}
// In a narrow hall a finish may lie eleven metres before the boards. There he is taken back at
// once and comes round in less than six metres.
const short:Wish={...home,tight:d=>d<1?1/12:d<2?1/8:1/5.8,like:2,sharp:7.4/5.8}
// Where even that ends at the boards, as on the quay at Monaco, he turns once more as soon as he trots, after ten metres.
const snug:Wish={...short,tight:d=>d<1?1/12:d<2?1/8:d<10?1/5.8:1/4.4,like:1.8,sharp:7.4/4.4}
// From version 30 on he has a body that has to be turned: at the canter and the trot his smallest circle has a radius of eight and a half
// metres, whatever the rein asks for, and at the walk one of six and a half. Taken back at once he walks after twelve metres
// and comes round in six. `sharp` puts one of the bends on the eight and a half.
const heavy:Wish={...home,long:36,tight:()=>1/8.5,sharp:10/8.5,headings:48,change:1}
const taken:Wish={...home,long:27,tight:d=>d<11?1/8.5:1/6.2,like:2,sharp:10/8.5,headings:48,change:1}
// `wide` is what he may leave the way by, and `tight` says that it is the short one.
export function after(free:Free,x:number,y:number,a:number,many=1,wide=0,body=false,bent=0):{list:Way[],tight:boolean}{
 const near=(x:number,y:number)=>free(x,y)-wide,list=ways(near,x,y,a,body?heavy:home,many,bent);if(list[0].room+wide>(body?home.least+wide:home.least))return {list,tight:false}
 const other=ways(near,x,y,a,body?taken:short,many,bent),tight=other[0].room>list[0].room+(body&&list[0].room>.6?1:0),best=tight?other:list;if(body||best[0].room+wide>1.4)return {list:best,tight}
 const last=ways(near,x,y,a,snug,many,bent);return last[0].room>best[0].room?{list:last,tight:true}:{list:best,tight}
}

// --- The lane --------------------------------------------------------------------
// Along a long side with the middle of the ring on the left hand, for the lap of
// honour. Of all ways through the strip beside the boards it is the one with the most
// room that hardly swings. 1 is the side where x is above zero.
export type Side=1|-1
export type Lane={way:P[],room:number,side:Side}
const inner=8,fine=.2,turn=9,begins=9
// A real ring has a bow for its short side, or corners cut away. There the lane may begin later and turn in earlier, by as
// much as `late` metres. A metre of lane is worth a metre: three horses at the canter need a hundred and twenty of them.
const late=44
export function lane(free:Free,side:Side,f=floorAt()):Lane{
 const outer=f.half-2.6,like=f.half-5,off=f.outline?11:13,first=side>0?off-f.south:f.north-off,n=round((outer-inner)/fine)+1,m=floor(f.north+f.south-2*off+1),cost=new Float64Array(n*m),from=new Int8Array(n*m)
 const x=(i:number)=>side*(inner+i*fine),v=(j:number)=>first+side*j,want=(space:number)=>5*max(0,2.6-space)**2+60*max(0,1.7-space)**2
 const real=!!f.outline,ends=real?turn:0,room=new Float32Array(n*(m+2*ends));for(let j=-ends;j<m+ends;j++)for(let i=0;i<n;i++)room[(j+ends)*n+i]=min(3,free(x(i),v(j)))
 // What the corner costs that leads into the lane at this place, or out of it.
 const corner=(i:number,j:number,end:1|-1)=>{let sum=0;for(let a=.1;a<PI/2;a+=.1)sum+=want(room[(j+ends+round(end*turn*sin(a)))*n+max(0,i-round((turn-turn*cos(a))/fine))]);return sum*.1*turn}
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){
  const own=want(room[(j+ends)*n+i])+.006*(inner+i*fine-like)**2
  let best=j?Infinity:0
  if(j)for(let k=-3;k<=3;k++){const q=i+k;if(q<0||q>=n)continue;const w=cost[(j-1)*n+q]+.5*k*k;if(w<best){best=w;from[j*n+i]=k}}
  if(real&&j<late){const w=corner(i,j,-1)+j;if(!j||w<best){best=w;from[j*n+i]=begins}}
  cost[j*n+i]=best+own
 }
 let i=0,to=m-1,begin=0;for(let q=1;q<n;q++)if(cost[(m-1)*n+q]<cost[(m-1)*n+i])i=q
 if(real){let low=Infinity;for(let j=m-late;j<m;j++)for(let q=0;q<n;q++){const w=cost[j*n+q]+(m-1-j);if(w>=low)continue;const all=w+corner(q,j,1);if(all<low){low=all;i=q;to=j}}}
 const raw:number[]=[];for(let j=to;j>=0;j--){raw[j]=inner+i*fine;const k=from[j*n+i];if(k===begins){begin=j;break}i+=k}
 // Steps of twenty centimetres become a curve.
 const soft=(list:number[],r:number)=>list.map((_,j)=>{let s=0,w=0;for(let k=-r;k<=r;k++){const q=list[min(list.length-1,max(0,j+k))],f=r+1-abs(k);s+=q*f;w+=f}return s/w})
 let line=soft(soft(raw.slice(begin),3),3)
 // What the smoothing took from the room is given back, a hand's breadth at a time.
 for(let k=0;k<40;k++){
  let near=false
  const moved=line.map((q,j)=>{const at=(w:number)=>free(side*w,v(begin+j)),here=at(q);if(here>=1.7)return q;near=true;const o=at(min(outer,q+.3)),i=at(q-.3);return min(outer,max(inner,q+(o===i?0:o>i?.12:-.12)))})
  if(!near)break
  line=soft(moved,1)
 }
 const mid:P[]=[]
 const last=line.length-1
 for(let j=0;j<last;j++)for(const f of [0,step])mid.push([side*(line[j]+(line[j+1]-line[j])*f),v(begin+j+f)])
 mid.push([side*line[last],v(to)])
 // In and out through a wide corner at each end.
 const bend=(end:number,at:number):P[]=>Array.from({length:floor(turn*PI/2/step)},(_,k)=>{const a=(k+1)*step/turn;return [side*(at-turn+turn*cos(a)),v(end<0?begin:to)+side*end*turn*sin(a)]})
 const way=[...bend(-1,line[0]).reverse(),...mid,...bend(1,line[last])],least=min(...way.map(p=>free(p[0],p[1])))
 // Round the corner they go on along the short side for as long as it is as free as the lane was.
 if(real)for(let k=0;k<16;k++){const [a,b]=way[way.length-1],p:P=[a-side*step,b];if(free(...p)<min(least,2))break;way.push(p)}
 return {way,side,room:least}
}

// --- What the planting leaves free ------------------------------------------------
// Two metres on each side of the way out of the finish and of the lap of honour.
export function tracks(c:Course):{at:P,half:number}[]{
 const f=c.g.at(-1);if(!f||f.k)return []
 const boxes=borderSpots(c).map(({g,side,x,v})=>({x:x+.2*side*g.d[1],z:-v+.2*side*g.d[0],r:.65})),plain=chart(c,boxes),[out]=after(plain,f.p[0],f.p[1],Math.atan2(f.d[0],f.d[1])).list
 const every=(way:readonly P[],half:number)=>way.filter((_,i)=>i%2===0).map(at=>({at,half}))
 return [...every(out.path,2.3),...([1,-1] as const).flatMap(s=>every(lane(plain,s,floorOf(c)).way,1.9))]
}
