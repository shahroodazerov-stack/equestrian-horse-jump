// What the straight way across the country is worth: the seconds that the longer way round a
// question costs, at the pace that the time of the course allows.
import {len,suggested,type Course} from '../../content/courses'

const known=new WeakMap<Course,Map<number,number>>()
function worths(c:Course){
 let out=known.get(c);if(out)return out
 known.set(c,out=new Map())
 const a=c.route,b=suggested(c,true),easy=c.g.filter(g=>g.alt);if(!easy.length||b.length!==a.length)return out
 for(let i=1,more=0,on=0;i<a.length;i++){
  if(len(a[i],b[i])>.05){more+=len(b[i-1],b[i])-len(a[i-1],a[i]);for(const g of easy)if(len(g.p,b[i])<1.2)on=g.num}
  // Back on the straight one. Two questions in one loop share what it costs under the later number.
  else if(on){out.set(on,Math.max(0,more)*c.limit/c.len);more=on=0}
 }
 return out
}
// Seconds won by whoever has just jumped the last straight fence of a question. Nothing at any other fence.
export function won(c:Course,index:number){
 const g=c.g[index];if(!g||g.alt||c.g.some((o,i)=>i>index+1&&o.alt&&o.num===g.num))return 0
 return Math.round(worths(c).get(g.num)??0)
}
// Seconds that the longer way costs from start to finish.
export const longer=(c:Course)=>Math.round([...worths(c).values()].reduce((a,b)=>a+b,0))
