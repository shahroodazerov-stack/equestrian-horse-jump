// How high the water stands in the picture. The ride knows a level of its own (content/country.ts) that is
// a hand's breadth over the bed where the course goes through: enough to slow him and to wet his feet, but
// on a picture a horse of 1.68 m that stands in 15 cm of water stands ON it. So the sheet that is drawn, and
// all that lies, floats or flies on it, stands a little higher at each ford and falls back to the river's own
// level up- and downstream, too gently for any eye. The ground, his feet and his time know nothing of it.
import type {Course} from '../../content/courses'
import {groundAt} from '../../content/courses'
import {inWater,riverOf,waterAt} from '../../content/country'

// Metres over the ride's own level in the middle of a ford, and how far along the river it goes.
export const over=.12,reach:readonly [number,number]=[13,46]
const smooth=(a:number,b:number,x:number)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
// Where the ridden way lies in the river: pieces of the river's own length. The sea has its tide and no ford.
const fords=new Map<string,[number,number][]>()
function fordsOf(c:Course){
 const id=c.land!;let all=fords.get(id);if(all)return all
 all=[];const w=riverOf(c);if(w&&!w.l.strand)for(const p of c.route){
  if(!inWater(c,p[0],p[1]))continue
  const s=w.f.local(p[0],p[1])[0],k=all.find(q=>s>q[0]-20&&s<q[1]+20);if(k){k[0]=Math.min(k[0],s);k[1]=Math.max(k[1],s)}else all.push([s,s])
 }
 fords.set(id,all);return all
}
// How much higher the sheet is drawn at this length of the river.
export function swell(c:Course,s:number){let k=0;for(const [a,b] of fordsOf(c))k=Math.max(k,1-smooth(...reach,Math.max(a-s,s-b,0)));return over*k}
export function waterLine(c:Course,x:number,v:number){
 const y=waterAt(c,x,v);if(y===undefined)return
 const w=riverOf(c)!;return w.l.strand?y:y+swell(c,w.f.local(x,v)[0])
}
export const underWater=(c:Course,x:number,v:number)=>{const y=waterLine(c,x,v);return y!==undefined&&groundAt(c,x,v)<y-.015}
