// Finds the plan of a short course: first the lines, then the safe way round each turn,
// so that the turns inside save as much as they can.
//   npx tsx tools/courses/dash.mts 1-7
import {search,judge} from './draw'
import {designs} from '../../content/designs'
import {draw,type Drawn} from '../../content/drawn'
import {shortWays} from '../../content/jumpoff'
const d=designs[5].find(q=>q.id==='dash105')!,hard=['rail','wing','blocked','twice','close','pull up','stair','sharp','straight']
const value=(p:Drawn)=>{const c=draw(d,p);if(!c)return;const j=judge(c,d,p,5,210),bad=hard.reduce((a,k)=>a+(j.why[k]??0),0);const w=shortWays(c,c);return {c,w,why:j.why,v:w.reduce((a,x)=>a+Math.min(14,x.metres),0)-bad*3-Math.max(0,c.len-228)*.6}}
const [lo,hi]=process.argv[2].split('-').map(Number),seen=new Set<string>()
for(let s=lo;s<=hi;s++)for(const q of search(d,5,205,s,300,12000).slice(0,4)){
 let p=q.plan,b=value(p);if(!b)continue;const key=p.at.flat().map(x=>Math.round(x/3)).join();if(seen.has(key))continue;seen.add(key)
 for(let n=0;n<2;n++)for(let i=1;i<p.turns.length;i++)for(const r of [10,12,14,16])for(const x of [1,-1] as const)for(const y of [1,-1] as const){const t:Drawn={at:p.at,turns:p.turns.map((u,k)=>k===i?[r,x,y]:u)},w=value(t);if(w&&w.v>b.v+.1){b=w;p=t}}
 console.log(JSON.stringify({s,v:+b.v.toFixed(1),len:+b.c.len.toFixed(0),w:b.w.map(x=>x.from+'>'+x.to+' '+x.metres.toFixed(1)).join(),why:Object.fromEntries(Object.entries(b.why).map(([k,v])=>[k,+v.toFixed(0)])),plan:p}))}
