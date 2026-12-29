// What stands in a ring but can be moved, a palm in a box or a stand of flowers, is put where the course of the day
// leaves room for it. The place gives the spots in the order in which it likes them.
import {cut,shortened} from '../../../content/jumpoff'
import {wayIn,type Course} from '../../../content/courses'

export function roomFor<S extends readonly [x:number,z:number,...rest:number[]]>(c:Course,spots:readonly S[],n:number,clear=3.6):S[]{
 // The way of the round and that of the jump-off, and the wings of every fence.
 const way=[...c.route,...wayIn(c),...(shortened(c)?cut(c).route:[])],wings=c.g.flatMap(g=>[-1,0,1].map(e=>[g.p[0]+e*2.8*g.d[1],g.p[1]-e*2.8*g.d[0]]))
 const free=([x,z]:readonly number[],r:number)=>way.every(p=>Math.hypot(p[0]-x,p[1]+z)>r)&&wings.every(p=>Math.hypot(p[0]-x,p[1]+z)>r),out:S[]=[]
 for(const s of spots)if(out.length<n&&free(s,clear)&&out.every(o=>Math.hypot(o[0]-s[0],o[1]-s[1])>9))out.push(s)
 return out
}
