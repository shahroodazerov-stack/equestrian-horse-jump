// Parts of the courses across the country, ridden by themselves: the school in the open and
// the two questions of Practice. A part keeps its place, its ground and the numbers of its
// fences, and all around it stands the course that it belongs to.
import {gate,late,lazyList,length,len,suggested,ways,type Course,type P} from './courses'
import {lands,trails} from './country'

const within=new Map<string,Course>()
// The course that a part was taken from. Every other course is its own.
export const wholeOf=(c:Course):Course=>{
 let w=within.get(c.id)
 if(!w&&c.id.startsWith('stretch-')){
  const i=stretches.findIndex(q=>`stretch-${q.land}-${q.from}-${q.to}`===c.id)
  if(i>=0){void parts[i];w=within.get(c.id)}
  else{const li=lands.findIndex(l=>l.id===(c.land??c.id.split('-')[1]));if(li>=0)w=trails[li]}
 }
 return w??c
}

// How far before its first fence a part begins and behind its last one it ends, in metres. It
// never reaches the next fence of the whole course.
const run=48,out=40,clear=9
// Seconds for getting into a gallop, which the whole course spreads over five minutes.
const getting=6
export function stretch(land:string,from:number,to:number,name:string):Course{
 const whole=trails[lands.findIndex(l=>l.id===land)]!,R=whole.route,W=suggested(whole,true),at=[0];for(let i=1;i<R.length;i++)at.push(at[i-1]+len(R[i-1],R[i]))
 const station=(p:P)=>{let k=0;for(let i=1;i<R.length;i++)if(len(R[i],p)<len(R[k],p))k=i;return k}
 const mine=whole.g.filter(g=>g.k&&g.num>=from&&g.num<=to),line=mine.filter(g=>!g.alt),i0=whole.g.indexOf(mine[0]),i1=whole.g.indexOf(mine.at(-1)!)
 const first=station(line[0].p),last=station(line.at(-1)!.p),before=whole.g.slice(0,i0).filter(g=>!g.alt).at(-1)!,after=whole.g[i1+1]
 // A longer way that belongs to it is there from where it leaves the straight one until it is back.
 const apart=(i:number)=>len(R[i],W[i])>.05
 let a=first,b=last;while(a>0&&(at[first]-at[a]<run||apart(a)))a--;while(b<R.length-1&&(at[b]-at[last]<out||apart(b)))b++
 // Where the neighbours stand is looked up once: this runs ten times while the game starts.
 const from_=before.k?at[station(before.p)]+clear:0,to_=after.k?at[station(after.p)]-clear:Infinity
 a=Math.max(a,before.k?at.findIndex(m=>m>=from_):0);b=Math.min(b,after.k?at.findIndex(m=>m>=to_):R.length-1)
 const route=R.slice(a,b+1),way=(p:P,q:P):P=>[(q[0]-p[0])/len(p,q),(q[1]-p[1])/len(p,q)],start=way(route[0],route[4]),end=way(route.at(-5)!,route.at(-1)!)
 const metres=length(route,true),c:Course={...whole,id:`stretch-${land}-${from}-${to}`,name,route,g:[gate(route[0],start),...mine,gate(route.at(-1)!,end,to+1)],
  spawn:[route[0][0]-14*start[0],route[0][1]-14*start[1]],yaw:Math.atan2(...start),len:metres,limit:getting+Math.ceil(metres*whole.limit/whole.len),question:''}
 within.set(c.id,whole);if(W!==R)ways.set(c.id,W.slice(a,b+1));return c
}
// Ten questions from the eight landscapes, the kindest first.
export const stretches:readonly {land:string,from:number,to:number,name:string}[]=[
 {land:'bluegrass',from:1,to:3,name:'Opening gallop'},
 {land:'lavender',from:4,to:6,name:'Ditch and fork'},
 {land:'blossom',from:14,to:16,name:'Upper meadow'},
 {land:'alps',from:7,to:9,name:'Water complex'},
 {land:'heather',from:5,to:6,name:'Ridge path'},
 {land:'alps',from:3,to:5,name:'Western banks'},
 {land:'autumn',from:10,to:12,name:'Narrow or wide'},
 {land:'jungle',from:19,to:22,name:'Second crossing'},
 {land:'lavender',from:16,to:18,name:'Olive turn'},
 {land:'shore',from:14,to:16,name:'Home stretch'}]
export const parts:readonly Course[]=lazyList(stretches.length,i=>{const q=stretches[i];return stretch(q.land,q.from,q.to,q.name)})
const prevWay=late.way
late.way=id=>{
 if(id.startsWith('stretch-')){const i=stretches.findIndex(q=>`stretch-${q.land}-${q.from}-${q.to}`===id);if(i>=0){void parts[i];return}}
 prevWay?.(id)
}
export const cityOf=(n:number)=>lands.find(l=>l.id===stretches[n].land)!.city
export const partOf=(name:string)=>parts[stretches.findIndex(q=>q.name===name)]
