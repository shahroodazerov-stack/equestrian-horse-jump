import {fordsOf,Course,Gate,xc,sector,lazyList,len,gate,length,P} from './courses'

// One ground plan, reused in connected schools and the full event. Callsigns
// and question groupings are original to this route.
export const sectors=[
 {a:1,b:3,name:'Opening gallop'},
 {a:4,b:6,name:'Ditch and fork'},
 {a:7,b:9,name:'Ridge path'},
 {a:10,b:12,name:'Water complex'},
 {a:13,b:16,name:'Upper meadow'},
 {a:17,b:21,name:'Western banks'},
 {a:22,b:24,name:'Narrow or wide'},
 {a:25,b:28,name:'Second crossing'},
 {a:29,b:32,name:'Olive turn'},
 {a:33,b:35,name:'Home stretch'}
]
export const profile=(g:Gate,c:Course=xc)=>fordsOf(c).includes(g.num)?'Water entry':g.k===4?'Table':g.k===5?'Brush':g.k===6?'Ditch':g.k===7?(g.h>0?'Step up':'Drop'):g.w<4?'Narrow timber':'Timber'
export const segment=(n:number)=>sectors.find(k=>k.a<=n&&n<=k.b)!
export const fieldIndex=(n:number)=>xc.g.find(g=>g.num===n&&!g.alt)!

// Short schools include a straight approach. Neighbouring questions are
// excluded on purpose, including the ditch before the narrow fifth.
function one(g:Gate):Course{
 const point=(l:number):P=>[g.p[0]+l*g.d[0],g.p[1]+l*g.d[1]]
 const route=Array.from({length:171},(_,i)=>point(i*.5-46)),fences=xc.g.filter(q=>q.num===g.num&&q.k)
 const l=length(route,true)
 return {...xc,id:'field'+g.num,name:'Fence '+g.num+' · '+profile(g),route,g:[gate(route[0],g.d),...fences,gate(route.at(-1)!,g.d,36)],spawn:point(-61),yaw:Math.atan2(...g.d),len:l,limit:Math.ceil(l/8),question:fences.length>1?'One pair of flags is enough.':''}
}
export const singles:Course[]=lazyList(35,i=>one(fieldIndex(i+1)))
export const linked:Course[]=lazyList(sectors.length,i=>{
 const {a,b,name}=sectors[i],c=sector(a,b,name)
 // Preserve the existing practice recordings. For the new loops, put
 // timing flags across the local trail tangent, including at sharp turns.
 if(a!==10&&a!==22){
  const path=c.route
  function tangent(p:P,q:P):P{return [(q[0]-p[0])/len(p,q),(q[1]-p[1])/len(p,q)]}
  const d=tangent(path[0],path[1])
  c.g[0]=gate(path[0],d)
  c.g[c.g.length-1]=gate(path.at(-1)!,tangent(path.at(-2)!,path.at(-1)!),36)
  c.spawn=[path[0][0]-14*d[0],path[0][1]-14*d[1]]
  c.yaw=Math.atan2(...d)
 }
 return c
})
// First and last gates are timing lines. Stations stay in course space
// across alternatives so pace and inspection use the same numbered questions.
const cache=new WeakMap<Course,Map<number,number>>()
export function stationIndex(c:Course,g:Gate){
 let found=cache.get(c)
 if(!found){
  found=new Map()
  for(const q of c.g.filter(v=>v.k&&!v.alt)){
   let near=0
   for(let k=1;k<c.route.length;k++)if(len(c.route[k],q.p)<len(c.route[near],q.p))near=k
   found.set(q.num,near)
  }
  cache.set(c,found)
 }
 return found.get(g.num)??(g.num?c.route.length-1:0)
}
