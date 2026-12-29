// Off the marked way in the country a rider goes between trees, and the lens, four metres behind him and to his right, went through
// the trunks that he had passed. Now it goes past them on the side on which he did. Where he went there is always room, so it
// never has to look for a way: it is drawn towards his own line as a trunk comes up, and falls back when that is behind it.
import type {Course} from '../../content/courses'
import type {Things} from '../ride/core'
import {Spring} from '../pursuit'
const {abs,floor,hypot,max,min}=Math
export const clear={
 room:.35,   // metres that it keeps from whatever stands there,
 more:.45,   // and over how many more it begins to give way
 early:3.2,  // metres before and behind that in which it goes over, softly
 wrong:1.8,  // metres on the wrong side of a trunk from which it still comes back round it,
 over:.9,    // and over how many of them that begins
 most:2.4,   // metres to a side at most
 weight:12,  // how heavily
 trail:.35,  // metres between two places of his that it remembers,
 kept:26     // and how many of them
}
const cell=6
let stood:{of:Course|undefined,cells:Map<number,Things>}={of:undefined,cells:new Map()}
const key=(i:number,j:number)=>i*65536+j
// What stands in a country, once it has been built.
export function standsIn(c:Course,list:Things){
 const cells=new Map<number,Things>()
 for(const q of list){const k=key(floor(q[0]/cell),floor(q[1]/cell)),l=cells.get(k);l?l.push(q):cells.set(k,[q])}
 stood={of:c,cells}
}
const soft=(x:number)=>{const k=max(0,min(1,x));return k*k*(3-2*k)}
// Metres that the lens at x, v has to go to the right of the way he goes.
export function cleared(){
 const over=new Spring(),trail=new Float32Array(2*clear.kept);let n=0,last=-1
 return (c:Course,s:Float32Array,x:number,v:number,cut:boolean)=>{
  const dt=s[0]/120-last,fresh=cut||last<0||dt<0||dt>.55;last=s[0]/120;if(fresh)n=0
  const k=2*((n-1)%clear.kept);if(!n||hypot(s[1]-trail[k],s[2]-trail[k+1])>clear.trail){const o=2*(n++%clear.kept);trail[o]=s[1];trail[o+1]=s[2]}
  let much=0,aside=0
  if(stood.of===c||stood.of?.id===c.id){
   const dx=Math.sin(s[3]),dv=Math.cos(s[3]),i0=floor(x/cell),j0=floor(v/cell),from=max(0,n-clear.kept)
   for(let i=i0-1;i<=i0+1;i++)for(let j=j0-1;j<=j0+1;j++)for(const q of stood.cells.get(key(i,j))??[]){
    const a=(x-q[0])*dx+(v-q[1])*dv,b=(x-q[0])*dv-(v-q[1])*dx,R=q[2]+clear.room;if(abs(b)>=clear.wrong||abs(a)>=R+clear.early)continue
    // He was nearest to it here, and on that side it follows.
    let near=1e9,side=1;for(let m=from;m<n;m++){const o=2*(m%clear.kept),u=trail[o]-q[0],w=trail[o+1]-q[1],d=u*u+w*w;if(d<near){near=d;side=u*dv-w*dx<0?-1:1}}
    much=max(much,soft((R+clear.more-side*b)/clear.more)*soft((clear.wrong+side*b)/clear.over)*soft((R+clear.early-abs(a))/clear.early))
   }
   // Where his own line is, beside it.
   if(much>0)for(let m=n-1,A=1e9,B=0;m>=from;m--){
    const o=2*(m%clear.kept),a=(trail[o]-x)*dx+(trail[o+1]-v)*dv,b=(trail[o]-x)*dv-(trail[o+1]-v)*dx
    if(a<=0){aside=A>1e8?b:B+(b-B)*A/(A-a);break}
    A=a;B=aside=b
   }
  }
  return over.track(max(-clear.most,min(clear.most,much*aside)),fresh?0:dt,clear.weight)
 }
}
