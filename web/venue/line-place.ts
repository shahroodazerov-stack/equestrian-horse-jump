import type {Course,Gate} from '../../content/courses'
// Where the pair of posts of the start and the finish stands, measured from the middle of
// the line. On a course that comes past its own line again, a post at the end of the line
// would stand in the way: it steps aside, first towards the middle, so that whoever rides
// between the posts always rides over the line, and only without room there outwards.
export const clearPost=1.6,clearBoard=1.2
// The board beside the post, from its near edge to its far one.
const sign=[.22,.62,1.02] as const
const cache=new WeakMap<Course,Map<string,Place|undefined>>()
// Metres to the nearest point of the track.
export function toTrack(c:Course,g:Gate,s:number){
 const x=g.p[0]+s*g.d[1],v=g.p[1]-s*g.d[0];let best=99
 for(let i=0;i<c.route.length;i++){
  const a=c.route[i],b=c.route[Math.min(i+1,c.route.length-1)],dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(v-a[1])*dy)/(dx*dx+dy*dy||1)))
  best=Math.min(best,Math.hypot(a[0]+dx*t-x,a[1]+dy*t-v))
 }
 return best
}
// The wings of a fence are solid too.
const byFence=(c:Course,g:Gate,s:number)=>{
 const x=g.p[0]+s*g.d[1],v=g.p[1]-s*g.d[0]
 return c.g.some(q=>{if(!q.k)return false;const a=x-q.p[0],b=v-q.p[1],on=a*q.d[0]+b*q.d[1],off=Math.abs(a*q.d[1]-b*q.d[0]);return on>-.7&&on<q.l+.7&&off<q.w/2+1.1})
}
export type Place={at:number,board:boolean}
export function postPlace(c:Course,g:Gate,side:number):Place|undefined{
 let own=cache.get(c);if(!own)cache.set(c,own=new Map())
 const key=c.g.indexOf(g)+'/'+side;if(own.has(key))return own.get(key)
 const w=g.w/2+.14,post=(x:number)=>toTrack(c,g,side*x)>=clearPost,board=(x:number)=>sign.every(e=>toTrack(c,g,side*(x+e))>=clearBoard)
 const open=(x:number,wide:readonly number[])=>[0,...wide].every(e=>!byFence(c,g,side*(x+e)))
 const list=[...Array.from({length:18},(_,i)=>w-.1*(i+1)),...Array.from({length:40},(_,i)=>w+.1*(i+1))]
 // A pair that is clear of the track stays where it always stood.
 let place:Place|undefined={at:w,board:true}
 if(!post(w)||!board(w)){
  const both=list.find(x=>post(x)&&board(x)&&open(x,sign))
  // Too little room for the board: the post stands there alone. And where the track runs
  // along the line itself there is no room at all: only a mark on the ground lies there.
  const lone=post(w)?w:list.find(x=>post(x)&&open(x,[]))
  place=both!==undefined?{at:both,board:true}:lone!==undefined?{at:lone,board:false}:undefined
 }
 own.set(key,place);return place
}
