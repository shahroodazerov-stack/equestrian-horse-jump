// The jump-off is ridden over fences of the round before it. The builder takes
// some of them away and leaves the others where they stand, with the numbers
// they had, so that a rider who was awake in the first round knows every one.
// What is new are the turns between them.
//
// Which fences stay is worked out once by tools/courses/jumpoffs.ts, which rides
// every jump-off before it accepts it, and is kept in jumpoffs.json.
import {plainId} from './opening'
import {gate,length,len,type Course,type Gate,type P} from './courses'
import {asLaid,drawnFor,inside,open,roomAt} from './small'
import plans from './jumpoffs.json'

const pi=Math.PI,round2=2*pi,turnIn=(a:number)=>(a%round2+round2)%round2
type Pose={p:P,a:number}
const step=.45
export const ahead=(p:P,d:P,n:number):P=>[p[0]+d[0]*n,p[1]+d[1]*n]
// The shortest way from one line to the next with turns of one radius: a turn,
// a straight, a turn (Dubins 1957). `s` and `e` are the hands of the two turns.
export function between(from:Pose,to:Pose,r:number,s:1|-1,e:1|-1,every=step):P[]|undefined{
 const c1:P=[from.p[0]-s*r*Math.sin(from.a),from.p[1]+s*r*Math.cos(from.a)],c2:P=[to.p[0]-e*r*Math.sin(to.a),to.p[1]+e*r*Math.cos(to.a)]
 const d=len(c1,c2),bear=Math.atan2(c2[1]-c1[1],c2[0]-c1[0]);let a=bear,run=d
 if(s!==e){if(d<2*r)return;run=Math.sqrt(d*d-4*r*r);a=bear+s*Math.asin(2*r/d)}
 const first=turnIn(s*(a-from.a)),last=turnIn(e*(to.a-a));if(first>1.75*pi||last>1.75*pi)return
 const out:P[]=[],arc=(c:P,hand:number,at:number,sweep:number)=>{const n=Math.ceil(sweep*r/every),t0=at-hand*pi/2;for(let i=1;i<=n;i++){const t=t0+hand*sweep*i/n;out.push([c[0]+r*Math.cos(t),c[1]+r*Math.sin(t)])}}
 arc(c1,s,from.a,first)
 const at=out.at(-1)??from.p,n=Math.ceil(run/every);for(let i=1;i<=n;i++)out.push([at[0]+Math.cos(a)*run*i/n,at[1]+Math.sin(a)*run*i/n])
 arc(c2,e,a,last);return out
}
// A combination is one question and stays whole.
export type Group={g:Gate[],from:number,to:number}
export function groups(c:Course):Group[]{
 const out:Group[]=[];let k=0
 for(const g of c.g){
  if(!g.k)continue
  let best=k,near=Infinity;for(let i=k;i<c.route.length-1;i++){const p=c.route[i],q=c.route[i+1],d=len(p,g.p);if(d<near-.01&&(q[0]-p[0])*g.d[0]+(q[1]-p[1])*g.d[1]>.7*len(p,q)){near=d;best=i}}
  k=best;const last=out.at(-1);if(g.part>1&&last){last.g.push(g);last.to=k}else out.push({g:[g],from:k,to:k})
 }
 return out
}
const leave=8.5,wing=3.7
// In a ring that has a size of its own the turns are shorter and the fences narrower. A flower bed may be passed closer than the rail.
const floorIn=(c:Pick<Course,'id'>)=>drawnFor(c.id),narrow=(c:Pick<Course,'id'>)=>{const f=floorIn(c);return !!f&&(f.half<36||!!f.tight||!!f.brisk||!!f.keep||f.half<44&&f.north<60)}
const tightIn=(c:Pick<Course,'id'>)=>!!drawnFor(c.id)?.tight
const fits=(way:readonly P[],c:Course)=>{const f=floorIn(c),m=f?.brisk?2.6:3.2;return f&&asLaid(c.id)?way.every(([x,y])=>inside(f,x,-y)>1.8):f?.tight?way.every(([x,y])=>inside(f,x,-y)>3.1&&y>-56)
 :f?way.every(([x,y])=>Math.abs(x)<f.half-m&&y<f.north-m&&y>-57&&(!f.outline||inside(f,x,-y)>m&&roomAt(f,x,-y)>m-.8)&&(!f.keep||open(f,x,-y)>2.6)):way.every(([x,y])=>Math.abs(x)<41&&Math.abs(y)<54)}
// Nothing that still stands is ridden into on the way.
const free=(way:readonly P[],gates:readonly Gate[],small:boolean|'laid'=false,room=1.7)=>gates.every(g=>way.every(p=>small?beside(p,g,small==='laid'?.8:room<1.5?.9:1.3)>(small==='laid'?1.35:room):len(p,g.p)>g.w/2+wing))
const kind=(c:Pick<Course,'id'>)=>asLaid(c.id)?'laid' as const:narrow(c)
// Metres from the uprights of a fence, or from its poles.
function beside(p:P,g:Gate,foot=1.3){const x=p[0]-g.p[0],y=p[1]-g.p[1];return Math.hypot(Math.max(0,Math.abs(x*g.d[1]-y*g.d[0])-g.w/2-foot),x*g.d[0]+y*g.d[1])}
export const straight=(from:P,to:P,d:P,every=step):P[]=>{const m=len(from,to),k=Math.ceil(m/every);return Array.from({length:Math.max(0,k-1)},(_,i)=>ahead(from,d,m*(i+1)/k))}
// All ways from one group to another. Next to each other in the first round, it
// is the way they know.
const known=new WeakMap<readonly Group[],Map<number,P[][]>>()
export function ways(c:Course,all:readonly Group[],i:number,j:number):P[][]{
 let m=known.get(all);if(!m)known.set(all,m=new Map())
 let w=m.get(i*99+j);if(!w)m.set(i*99+j,w=find(c,all,i,j));return w
}
function find(c:Course,all:readonly Group[],i:number,j:number):P[][]{
 if(j===i+1)return [c.route.slice(all[i].to+1,all[j].from)]
 const double=all[j].g.length>1
 // A combination wants a longer straight in front of it than a single fence.
 // In a hall as it really was, the way of the plan leaves a horse the room of the first round wherever it can.
 if(asLaid(c.id))return turnsBetween(c,all,i,j,[10.5,10,9.2,8.5],double?[12,10.5]:[11.5,10,9,7.5],(r,meet)=>16*Math.max(0,10-r)+7*Math.max(0,10-meet))
 if(tightIn(c))return turnsBetween(c,all,i,j,[10.8,9.8,9.0],double?[13,11.2,9.6]:[11.2,9.4,8.2])
 // A ring of forty metres leaves no room for wide turns, and nobody rides them there.
 const f=floorIn(c);if(f&&f.half<20)return turnsBetween(c,all,i,j,[11.5,10.3,9.3],double?[14,11.5]:[12.5,10])
 return narrow(c)?turnsBetween(c,all,i,j,[13,11.5,10.5],double?[16,13.5]:[14,11]):turnsBetween(c,all,i,j,[16,13,11.5,10],double?[21,17]:[17,13])
}
function turnsBetween(c:Course,all:readonly Group[],i:number,j:number,radii:readonly number[],meets:readonly number[],price?:(r:number,meet:number)=>number):P[][]{
 const a=all[i].g.at(-1)!,b=all[j].g[0],from:Pose={p:ahead(a.p,a.d,asLaid(c.id)?4.2+a.l:tightIn(c)?4.4+a.l:narrow(c)?7+a.l:leave),a:Math.atan2(a.d[1],a.d[0])},list:{w:P[],dear:number}[]=[]
 for(const meet of meets){
  const to:Pose={p:ahead(b.p,b.d,-meet),a:Math.atan2(b.d[1],b.d[0])}
  for(const r of radii)for(const s of [1,-1] as const)for(const e of [1,-1] as const){const w=between(from,to,r,s,e);if(w&&fits(w,c)){const q=[...straight(a.p,from.p,a.d),from.p,...w,...straight(to.p,b.p,b.d)];list.push({w:q,dear:length(q)+(price?.(r,meet)??0)})}}
 }
 return list.sort((p,q)=>p.dear-q.dear).map(q=>q.w)
}
// Every fence is passed once, by its middle, and so are the start and the finish.
export const once=(route:readonly P[],gates:readonly Gate[],room=3.6)=>gates.every(g=>{let n=0,inside=false;for(const p of route){const near=len(p,g.p)<g.w/2+room;if(near&&!inside)n++;inside=near}return n===1})
// The course with these groups left, or nothing if there is no way round it.
export function build(c:Course,keep:readonly number[],all=groups(c)):Course|undefined{
 const small=kind(c),tight=tightIn(c),room=tight?1.2:1.7,gates=keep.flatMap(i=>all[i].g),route=c.route.slice(0,all[keep[0]].to+1)
 for(let k=1;k<keep.length;k++){
  const i=keep[k-1],j=keep[k],a=all[i].g.at(-1)!,b=all[j].g[0]
  const w=ways(c,all,i,j).find(w=>free(w,gates.filter(g=>g!==a&&g!==b),small,room)&&(tight?free(w.filter(p=>len(p,a.p)>7.6&&len(p,b.p)>7.6),[a,b],true,room):free(w.filter(p=>len(p,a.p)>(small==='laid'?8:12)&&len(p,b.p)>(small==='laid'?8:12)),[a,b])));if(!w)return
  route.push(...w,...c.route.slice(all[j].from,all[j].to+1))
 }
 // Sixteen metres to the finish, a little less where the boards at the gate come too near.
 const at=keep.at(-1)!,end=gates.at(-1)!,way=ahead(end.p,end.d,16)[1]>-56?16:14.4,out=at===all.length-1?[]:[...straight(end.p,ahead(end.p,end.d,way),end.d),ahead(end.p,end.d,way)];route.push(...out.length?out:c.route.slice(all[at].to+1))
 // Where two pieces meet at a fence, no step may go back.
 for(let i=2;i<route.length;i++){const [p,q,r]=[route[i-2],route[i-1],route[i]];if((q[0]-p[0])*(r[0]-q[0])+(q[1]-p[1])*(r[1]-q[1])<=0)route.splice(--i,1)}
 const last=route.at(-1)!,[x,y]=route.at(-2)!,m=len([x,y],last),g=[c.g[0],...gates,gate(last,[(last[0]-x)/m,(last[1]-y)/m],end.num+1)]
 // The line of the start may be crossed again, as on many a real course. Its two posts step aside (web/venue/line-place.ts).
 // In a ring drawn after a real one the first round passes hedges and fences as close as the plan says. Those pieces are
 // good as they are, and what is new was looked at on its own.
 // In forty metres the way has to come past the start and the finish again. They count only when it is their turn.
 const held=!!floorIn(c)?.outline&&!floorIn(c)?.keep&&!tight,hall=(floorIn(c)?.half??99)<20
 if(!fits(held?out:route,c)||!(small==='laid'?once(route,gates,1.4):once(route,hall&&!tight?gates:tight?g.filter(q=>q.k):floorIn(c)?g.slice(1):g,tight?.8:small||held?2.7:3.6)))return
 const metres=length(route)
 return {...c,id:c.id+'j',mode:3,g,route,len:metres,limit:Math.ceil(metres*c.limit/c.len),question:small?choice(c,{g,route}):tip(c,gates,route)}
}
// Turns that are shorter than the way of the plan: tighter, or with fewer metres to see
// the fence. Whoever wants to win has to know them. At least three metres count.
export type Short={from:number,to:number,metres:number,way:P[]}
export function shortWays(c:Course,j:Pick<Course,'g'|'route'>):Short[]{
 const all=groups(c),left=j.g.filter(g=>g.k),kept=all.map((q,i)=>[q,i] as const).filter(([q])=>left.some(g=>g.num===q.g[0].num)),out:Short[]=[],tight=tightIn(c),room=tight?1.2:1.7,past=tight?6.4:9
 let at=0,before=0;const near=(q:Gate)=>{let b=at,m=Infinity;for(let i=at;i<j.route.length;i++){const d=len(j.route[i],q.p);if(d<m-1e-9){m=d;b=i}if(m<.3&&d>4)break}return at=b}
 for(const [k,[b,to]] of kept.entries()){
  const first=near(b.g[0]);if(!k){near(b.g.at(-1)!);before=at;continue}
  const [a,from]=kept[k-1],begin=before,now=length(j.route.slice(begin,first+1)),others=left.filter(g=>!a.g.includes(g)&&!b.g.includes(g))
  const laid=asLaid(c.id),w=turnsBetween(c,all,from,to,laid?[8.5,7.8]:tight?[8.6,7.8]:[11.5,10,9],laid?[8,7]:b.g.length>1?[13.5,11]:tight?[9.4,7.8,6.6]:[11,8.5,7]).find(w=>free(w,others,kind(c)||true,room)&&free(w.filter(p=>len(p,a.g.at(-1)!.p)>(laid?7:past)&&len(p,b.g[0].p)>(laid?7:past)),[a.g.at(-1)!,b.g[0]],kind(c)||true,room))
  if(w){const metres=now-length([a.g.at(-1)!.p,...w,b.g[0].p]);if(metres>=3)out.push({from:a.g[0].num,to:b.g[0].num,metres,way:w})}
  near(b.g.at(-1)!);before=at
 }
 return out
}
const made=new Map<string,Course>()
export const shortened=(c:Course)=>c.id in plans||plainId(c.id) in plans
const lay=(c:Course,keep:readonly number[]|undefined)=>{const out=keep&&build(c,keep);if(!out)throw Error('No jump-off for '+c.id);return out}
export function cut(c:Course):Course{
 const had=made.get(c.id);if(had)return had
 const out=lay(c,(plans as Record<string,number[]>)[c.id]??(plans as Record<string,number[]>)[plainId(c.id)]);made.set(c.id,out);return out
}
// Before their plan was changed some jump-offs kept other fences of them.
const drawn:Record<string,number[]>={gp108m:[0,1,3,4,5],masters0:[0,1,5,8,12,15],gp17m:[0,1,4,6,8],masters21:[0,2,6,10,12],gp23m:[0,1,4,8,11,12],masters27:[0,1,4,6,7,9],gp28m:[0,1,3,5,7],masters6s:[0,2,5,8,9],
 masters100:[0,1,5,6,8],masters101:[0,1,3,4,6,7],masters102:[0,1,8,9,11],masters103:[0,1,3,4,9],masters104:[0,2,4,6,7],masters106:[0,4,5,6,8],masters107:[0,1,2,6,8],masters109:[0,1,3,4,10],masters119:[0,1,4,5,9],masters120:[0,1,3,9,11],masters122:[0,1,3,6,7],masters129:[0,2,3,4,11],masters130:[0,1,4,10,11],masters131:[0,1,3,9,11],
 gp100m:[0,1,3,5,6],gp101m:[0,2,3,6,7,8],gp102m:[0,1,4,6,7],gp103m:[0,1,3,9,10],gp104m:[0,1,3,5,6],gp106m:[0,2,5,6,7],gp107m:[0,1,3,5,6],gp109m:[0,1,2,4,5],gp119m:[0,1,3,4,8],gp120m:[0,1,3,4,9],gp122m:[0,1,2,3,6],gp129m:[0,2,3,7,8],gp130m:[0,4,5,6,8],gp131m:[0,1,2,3,9]}
export const cutBefore=(c:Course)=>lay(c,drawn[c.id]??(plans as Record<string,number[]>)[c.id])
// The turn that saves the most ground against the round before.
export function shortcut(c:Course,j:Pick<Course,'g'|'route'>):{from:number,to:number,metres:number}|undefined{
 const near=(r:readonly P[],q:Gate)=>r.reduce((b,p,i)=>len(p,q.p)<len(r[b],q.p)?i:b,0),way=(r:readonly P[],a:Gate,b:Gate)=>length(r.slice(near(r,a),near(r,b)+1)),g=j.g.filter(q=>q.k)
 return g.slice(1).flatMap((b,i)=>b.num>g[i].num+1?[{from:g[i].num,to:b.num,metres:way(c.route,g[i],b)-way(j.route,g[i],b)}]:[]).sort((p,q)=>q.metres-p.metres)[0]
}
// In a ring of its own size: the short turns that the plan does not take.
function choice(c:Course,j:Pick<Course,'g'|'route'>):string{
 const nums=[...new Set(j.g.filter(g=>g.k).map(g=>g.num))],best=shortWays(c,j).sort((p,q)=>q.metres-p.metres)[0]
 return `Fences ${nums.slice(0,-1).join(', ')} and ${nums.at(-1)} are left.`+(best?` A tighter turn from ${best.from} to ${best.to} saves ${Math.round(best.metres)} metres, and leaves you little time to see the fence.`:'')
}
// What is worth knowing on the way in: which fences are left, and that turn.
function tip(c:Course,g:Gate[],route:P[]):string{
 const nums=[...new Set(g.map(q=>q.num))],turn=shortcut(c,{g,route})
 return `Fences ${nums.slice(0,-1).join(', ')} and ${nums.at(-1)} are left.`+(turn?` The time is won between ${turn.from} and ${turn.to}.`:'')
}
