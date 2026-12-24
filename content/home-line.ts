// The line that waits at the next show, built in the ring at home. The fences, the
// distances and the turn between them are those of the course there: the same drawing is
// laid down four times, on two sides of the ring from the left and on two from the right,
// turned and never mirrored. The fences carry the numbers they have at the show.
//
//   hardest(course)        the related line of a course that asks most, or nothing
//   lineRide(site,…)       four times over it, as a course
//   lineCourse(id)         the same out of a saved ride
//
// The id holds everything, so a ride out of a save finds its fences again:
// way-3-gp3mh125x-6-9-115 is the line from gate 6 to gate 9 of that course of the
// venue 3, at 1.15 m.
import {tr} from './text'
import {homeRing} from './home-ring'
import {courseAt} from './circuit'
import {gate,len,length,line,type Course,type Gate,type P} from './courses'

export const lineTries=4
export type Line={from:number,to:number}
export const isLine=(c:Pick<Course,'id'>)=>c.id.startsWith('way-')

// --- Where the fences lie on the course --------------------------------------------------
type Lie={i:number,g:Gate,j:number,at:number}
const angle=(x:number)=>Math.atan2(Math.sin(x),Math.cos(x))
const laid=new WeakMap<Course,Lie[]>()
export function lies(c:Course):Lie[]{
 const had=laid.get(c);if(had)return had
 const at=[0];for(let j=1;j<c.route.length;j++)at.push(at[j-1]+len(c.route[j-1],c.route[j]))
 const out:Lie[]=[];let from=0
 c.g.forEach((g,i)=>{
  if(!g.k||g.alt)return
  let j=from,best=Infinity
  for(let k=from;k<c.route.length;k++){const d=len(c.route[k],g.p);if(d<best){best=d;j=k}else if(best<1.5&&d>best+6)break}
  // The points of the way are up to a metre apart, so the fence lies between two of them.
  const next=c.route[Math.min(j+1,c.route.length-1)],prev=c.route[Math.max(0,j-1)],l=len(prev,next)||1,on=((g.p[0]-c.route[j][0])*(next[0]-prev[0])+(g.p[1]-c.route[j][1])*(next[1]-prev[1]))/l
  from=j;out.push({i,g,j,at:at[j]+on})
 })
 laid.set(c,out);return out
}
const heading=(g:Gate)=>Math.atan2(g.d[0],g.d[1])
// Metres of ground between two fences, and what the line turns on the way.
export const ground=(a:Lie,b:Lie)=>b.at-a.at-a.g.l
const bend=(a:Lie,b:Lie)=>Math.abs(angle(heading(b.g)-heading(a.g)))
const related=(a:Lie,b:Lie)=>ground(a,b)<30&&bend(a,b)<.6&&len(a.g.p,b.g.p)>.97*(b.at-a.at)

// --- Which line ---------------------------------------------------------------------------
// Longer than this and the turn before it gets too tight in our ring.
const longest=42
// What a fence of a line costs: combinations and spreads, a short way from the one before,
// and a way that is neither one number of strides nor the next.
function hard(a:Lie,b:Lie){
 const way=ground(a,b),n=(way-3.6)/3.45,half=Math.min(1,2*Math.abs(n-Math.round(n)))
 return (b.g.part>1?1.5:1)*(b.g.l&&b.g.k===1?1.3:1)*(way<=18&&b.g.part<2?1.3:1)*(1+.5*half)
}
export function hardest(c:Course):Line|undefined{
 const all=lies(c);let best:Line|undefined,most=0
 for(let a=0;a<all.length;a++){
  if(all[a].g.k!==1||all[a].g.part>1)continue
  let sum=0
  for(let b=a+1;b<Math.min(all.length,a+4);b++){
   const p=all[b-1],q=all[b];if(q.g.k!==1||!related(p,q)||q.at-all[a].at>longest)break
   sum+=hard(p,q)
   // A combination is ridden to its end, and one alone is no line.
   if(all[b+1]?.g.num===q.g.num||q.g.num===all[a].g.num)continue
   if(sum>most){most=sum;best={from:all[a].i,to:q.i}}
  }
 }
 return best
}

// --- In the ring at home ------------------------------------------------------------------
const sides=[-27,-9,9,27],turn=9,before=17,behind=10
// A soft way from one point to another that leaves and arrives in the direction it should.
function soft(p:P[],a:P,da:P,b:P,db:P){
 const l=len(a,b),n=Math.max(2,Math.ceil(l/.6));if(l<.01)return
 for(let i=1;i<=n;i++){const t=i/n,q=t*t,r=q*t,h=[2*r-3*q+1,r-2*q+t,3*q-2*r,r-q];p.push([0,1].map(k=>h[0]*a[k]+h[1]*l*da[k]+h[2]*b[k]+h[3]*l*db[k]) as P)}
}
const built=new Map<string,Course|undefined>()
export const lineId=(site:number,course:string,q:Line,tall:number)=>`way-${site}-${course}-${q.from}-${q.to}-${tall}`
export const lineRide=(site:number,course:string,q:Line,tall:number)=>lineCourse(lineId(site,course,q,tall))
export function lineCourse(id:string):Course|undefined{
 if(built.has(id))return built.get(id)
 const m=/^way-(\d{1,2})-([a-z0-9]{2,30})-(\d{1,2})-(\d{1,2})-(\d{2,3})$/.exec(id);let c:Course|undefined
 if(m)try{c=make(id,+m[1],m[2],+m[3],+m[4],+m[5])}catch{}
 built.set(id,c);return c
}
function make(id:string,site:number,name:string,from:number,to:number,tall:number):Course|undefined{
 const show=courseAt(site,name);if(!show||tall<80||tall>165)return
 const all=lies(show),a=all.findIndex(q=>q.i===from),b=all.findIndex(q=>q.i===to);if(a<0||b<=a||b-a>3)return
 const part=all.slice(a,b+1),first=part[0],last=part.at(-1)!,chord=len(first.g.p,last.g.p),t:P=[(last.g.p[0]-first.g.p[0])/chord,(last.g.p[1]-first.g.p[1])/chord];if(chord>longest+2)return
 const top=Math.max(...part.map(q=>q.g.h)),half=(before+chord+behind)/2,mid:P=[(first.g.p[0]+last.g.p[0])/2,(first.g.p[1]+last.g.p[1])/2]
 // The way from the last strides before the first fence to the first ones after the last.
 const way=show.route.slice(first.j,last.j+1),cm=(h:number)=>Math.max(60,Math.round(tall-(top-h)*100))/100
 const route:P[]=[[sides[0],-half-2]],g:Gate[]=[gate([sides[0],-half-2],[0,1])];let num=1
 sides.forEach((x,k)=>{
  const up=k%2?-1:1,put=(p:P):P=>{const u=p[0]-mid[0],v=p[1]-mid[1];return [x+up*(u*t[1]-v*t[0]),up*(u*t[0]+v*t[1]+(before-behind)/2)]},face=(d:P):P=>[up*(d[0]*t[1]-d[1]*t[0]),up*(d[0]*t[0]+d[1]*t[1])],on:P=[0,up]
  const pts=way.map(put),end:P=[x,up*half]
  soft(route,route.at(-1)!,on,pts[0],face(first.g.d));route.push(...pts.slice(1));soft(route,pts.at(-1)!,face(last.g.d),end,on)
  for(const q of part)g.push({...q.g,p:put(q.g.p),d:face(q.g.d),h:cm(q.g.h),l:q.g.l?Math.round(q.g.l/q.g.h*cm(q.g.h)*100)/100:0});num=Math.max(num,last.g.num)
  if(k===sides.length-1){line(route,[x,up*(half+2)]);return}
  const n=Math.ceil(Math.PI*turn/.45);for(let i=1;i<=n;i++){const w=Math.PI*i/n;route.push([x+turn-turn*Math.cos(w),up*(half+turn*Math.sin(w))])}
 })
 g.push(gate(route.at(-1)!,[0,-1],num+1))
 const l=length(route)
 return {id,name:tr`Line from ${titled(first.g)} to ${titled(last.g)}`,question:'',mode:0,...homeRing,route,g,spawn:[sides[0],-half-9],yaw:0,len:l,limit:Math.ceil(l/3.6)}
}
const titled=(g:Gate)=>String(g.num)
// The same fence in each of the four tries: which one of the line it is, and which try.
export const partsOf=(c:Course)=>(c.g.length-2)/lineTries
export const tryOf=(c:Course,i:number)=>Math.floor((i-1)/partsOf(c))+1

// --- How it reads --------------------------------------------------------------------------
const words=[tr`no stride`,tr`one stride`,tr`two strides`,tr`three strides`,tr`four strides`,tr`five strides`,tr`six strides`,tr`seven strides`,tr`eight strides`]
// The strides that the ground between two fences is built for, for an even canter.
export const stridesOf=(way:number)=>Math.max(1,Math.round((way-3.6)/3.45))
// "6 to 8", and "five strides, then a double".
export function told(c:Course,q:Line):{from:string,to:string,name:string,strides:string}{
 const part=lies(c).filter(l=>l.i>=q.from&&l.i<=q.to),say:string[]=[],nums=[...new Set(part.map(l=>l.g.num))]
 nums.forEach((n,k)=>{
  const own=part.filter(l=>l.g.num===n),shape=own.length>2?tr`a treble`:own.length>1?tr`a double`:''
  if(k){const prev=part[part.indexOf(own[0])-1];say.push(words[Math.min(8,stridesOf(ground(prev,own[0])))])}
  if(shape)say.push(shape)
 })
 const from=String(nums[0]),to=String(nums.at(-1))
 return {from,to,name:tr`${from} to ${to}`,strides:say.flatMap((w,k)=>w===say[k-1]?[]:[w===say[k+1]?tr`${w} twice`:w]).reduce((s,w,k)=>k?tr`${s}, then ${w}`:w,'')}
}
// Ground from fence to fence, for whoever compares two places.
export const measuresOf=(c:Course,from:number,to:number)=>{const part=lies(c).filter(l=>l.i>=from&&l.i<=to);return part.slice(1).map((q,k)=>({way:ground(part[k],q),bend:angle(heading(q.g)-heading(part[k].g)),aside:(q.g.p[0]-part[k].g.p[0])*part[k].g.d[1]-(q.g.p[1]-part[k].g.p[1])*part[k].g.d[0]}))}
