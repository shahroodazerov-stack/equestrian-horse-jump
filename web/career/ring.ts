// What a course asks at each fence, read off its plan: how close the fence
// before it is, whether it is a spread, the last one home. The others have the
// rails down where it is hard, so the list of fallen fences tells something that
// is true for your own round as well.
//
// The weights are those of 21,000 fences of the riding of revision 22, ridden by
// the riders of tools/riding at 1.20, 1.40 and 1.60 m: a fence 13 to 18 metres
// after the one before came down 1.5 to 1.8 times as often as the average one,
// the last one 1.8 to 2.4 times, the first one .4 to .9 times. A turn in front of
// it made no difference to them, so it has no weight here.
import type {Course} from '../../content/courses'

export type Reason='last'|'line'|'combination'|'spread'|'turn'|'plain'
// `turn` in radians over the last strides, `since` metres from the fence before.
// `last` is true for each part of the last number, `end` for the last of all.
export type Ask={i:number,num:number,part:number,turn:number,since:number,spread:boolean,first:boolean,last:boolean,end:boolean}
const step=(a:readonly number[],b:readonly number[])=>Math.hypot(a[0]-b[0],a[1]-b[1])
const kept=new WeakMap<Course,Ask[]>()
export function asks(c:Course):Ask[]{
 const had=kept.get(c);if(had)return had
 const at:number[]=[0];for(let k=1;k<c.route.length;k++)at.push(at[k-1]+step(c.route[k-1],c.route[k]))
 const head=(m:number)=>{let k=1;while(k<at.length-1&&at[k]<m)k++;return Math.atan2(c.route[k][0]-c.route[k-1][0],c.route[k][1]-c.route[k-1][1])}
 const fences=c.g.map((g,i)=>({g,i})).filter(q=>q.g.k&&!q.g.alt),end=fences.at(-1)?.g.num,out:Ask[]=[];let from=1,last=0
 for(const {g,i} of fences){
  let near=from,best=Infinity
  for(let k=from;k<c.route.length;k++){const d=step(c.route[k],g.p),p=c.route[k-1],q=c.route[k];if(d<best-.01&&(q[0]-p[0])*g.d[0]+(q[1]-p[1])*g.d[1]>0){best=d;near=k}else if(best<3&&d>best+9)break}
  from=near;const m=at[near];let turn=0
  for(let d=17;d>4;d-=1.5){let x=head(Math.max(.1,m-d+1.5))-head(Math.max(.1,m-d));while(x>Math.PI)x-=2*Math.PI;while(x<-Math.PI)x+=2*Math.PI;turn+=Math.abs(x)}
  out.push({i,num:g.num,part:g.part,turn,since:out.length?m-last:99,spread:!!g.l&&g.k===1,first:!out.length,last:g.num===end,end:i===fences.at(-1)!.i});last=m
 }
 kept.set(c,out);return out
}
export const reasonOf=(q:Ask):Reason=>q.end?'last':q.part>1?'combination':q.since<=22?'line':q.spread?'spread':q.turn>.35?'turn':'plain'
const hard=(q:Ask)=>(q.first?.65:1)*(q.last?1.7:1)*(q.since<=13?1:q.since<=18?1.55:q.since<=28?.8:.85)*(q.spread?1.3:1)
// What the field was measured with before: the sum stays, so a round costs as
// much as it did and only the place of the rails is another.
const even=(q:Ask)=>(q.spread?1.14:1)*(q.part>1?1.3:1)*(q.first?.7:q.last?1.25:1)
const weights=new WeakMap<Course,Map<number,number>>()
export function loads(c:Course):Map<number,number>{
 const had=weights.get(c);if(had)return had
 const list=asks(c),k=list.reduce((n,q)=>n+even(q),0)/Math.max(1e-9,list.reduce((n,q)=>n+hard(q),0)),m=new Map(list.map(q=>[q.i,hard(q)*k]))
 weights.set(c,m);return m
}
