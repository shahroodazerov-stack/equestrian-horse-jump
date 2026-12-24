// Distances between two fences on one line that no rider can meet well. Each
// pair is ridden on a straight track by a plain horse who met the first fence
// exactly: once without help, and if that misses, with every length of stride
// and three paces from a fifth of a second after the landing on. What counts is
// the best of them, without the short stride that a horse puts in to save it.
// npx tsx tools/riding/unfair.ts [heights=110,140,160] [part/of]
import {Core,Happens,module,quiet,straight,St} from './physics/lib'
import {coursesAt,stops,tracks} from '../../content/circuit'
import {raised} from '../../content/classes'
import type {Course,Gate} from '../../content/courses'
import {named,title,walk} from './walk'
const wasm=await module(),[tall='110,140,160',share='0/1']=process.argv.slice(2),[part,of]=share.split('/').map(Number)
type Fence=[number,number,number,number?] // where, how high, how wide, kind
const track=(...f:Fence[])=>{const c=straight(f.map(([at,h,l])=>[at,h,l]) as never);f.forEach(([,,,k],i)=>{if(k===2)Object.assign(c.g[i+1],{k:2,w:4.8})});return c}
const go=(f:Fence[],stride:number,pace:number)=>{
 const core=new Core(wasm,track(...f)),s=core.state,off:[number,number][]=[];core.tune({canter:5.9,boldBase:6,eyeOff:0,shyOften:0,buckOften:0})
 let asked=0,down=0,chip=false
 while(!s[29]&&s[0]<1700&&off.length<f.length){
  const k=quiet();k[1]=.5;k[3]=.55
  if(s[19]>=0)down=s[0]
  if(off.length&&s[19]<0&&s[0]-down>24){k[2]=stride;k[1]=.5+pace;k[3]=.55-pace}
  if(s[19]<0&&s[20]>=0&&s[St.Left]>=0&&s[St.Left]*s[9]/s[4]<.2&&asked!==s[20]){k[5]=8;asked=s[20]}
  core.step(k,e=>{if(e.type===Happens.Chip&&off.length>1)chip=true;if(e.type===Happens.TakeOff)off.push([e.jump!.off,e.jump!.strides-1])})
 }
 return chip&&off.length>1?[off[0],[Math.sign(off[1][0]||1)*Math.max(1.5,Math.abs(off[1][0])),off[1][1]]] as typeof off:off
}
const starts=new Map<string,number>()
const start=(h:number,l:number,k:number)=>{ // where the first fence has to stand to be met exactly
 const key=[h,l,k].join();let at=starts.get(key);if(at!==undefined)return at
 at=34;for(let i=0;i<9;i++){const o=go([[at,h,l,k]],0,0)[0]?.[0]??.7;if(Math.abs(o)<.01)break;at-=o}
 starts.set(key,at);return at
}
export type Asked={miss:number,strides:number,best:number,aid:number} // aid: how much of Q or E it takes, 2 and more: and another pace too, 9: no way
const known=new Map<string,Asked>()
export function asks(a:Gate,b:Gate,gap:number):Asked{
 const key=[a.h,a.l,a.k,b.h,b.l,b.k,gap.toFixed(1)].join(),old=known.get(key);if(old)return old
 const at=start(a.h,a.l,a.k),two:Fence[]=[[at,a.h,a.l,a.k],[at+a.l+gap,b.h,b.l,b.k]],free=go(two,0,0)[1]??[9,0]
 let best=free[0],aid=Math.abs(best)<=.35?0:9
 if(aid)for(const pace of [0,-.45,.45])for(const stride of [-1,-.5,0,.5,1]){
  const o=go(two,stride,pace)[1];if(!o)continue
  if(Math.abs(o[0])<Math.abs(best))best=o[0]
  if(Math.abs(o[0])<=.35)aid=Math.min(aid,Math.abs(stride)+(pace?2:0))
 }
 const out={miss:free[0],strides:free[1],best,aid};known.set(key,out);return out
}
// The smallest change of the distance after which he meets it without help.
const mend=(a:Gate,b:Gate,gap:number)=>{
 const at=start(a.h,a.l,a.k),free=(g:number)=>Math.abs((go([[at,a.h,a.l,a.k],[at+a.l+g,b.h,b.l,b.k]],0,0)[1]??[9])[0])<=.2
 for(let d=.1;d<2.4;d+=.1)for(const f of [d,-d])if(free(gap+f))return +f.toFixed(1)
 return 0
}
const seen=new Set<string>(),all:Course[]=[...stops.flatMap((_,i)=>coursesAt(i)),...tracks].filter(c=>c.mode!==1&&c.mode!==2&&!seen.has(c.id)&&seen.add(c.id))
all.forEach((c,n)=>{if(n%of!==part)return
 const w=walk(c),at=tall.split(',').map(t=>raised(c,+t))
 for(let i=2;i<w.stops.length-1;i++){
  const b=w.stops[i],a=w.stops[i-1];if(b.bend>25||b.gap>31||a.g.alt||b.g.alt)continue
  const r=at.map(q=>asks(q.g[a.i],q.g[b.i],b.gap))
  console.log(JSON.stringify({id:c.id,name:c.name,from:title(a.g)+' '+named(a.g),to:title(b.g)+' '+named(b.g),gap:+b.gap.toFixed(2),r:r.map(x=>[+x.miss.toFixed(2),x.strides,+x.best.toFixed(2),x.aid]),mend:Math.max(...r.map(x=>x.aid))>=1?at.map(q=>mend(q.g[a.i],q.g[b.i],b.gap)):0}))
 }
})
