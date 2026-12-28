// Lays a course as it stood in a real ring. Where every fence was and which way it was ridden is measured
// in photos or read off the plan of the builder, and written below. What a photo cannot give is the last
// half metre. A course without measured places is laid from nothing, and then what counts besides is that
// the ring is used evenly. This moves the lines a little until every distance has its strides, every turn has room and
// the way stays clear of what stands beside it, and says how far each fence ended from its place.
//   npx tsx tools/courses/lay.ts masters332 [seeds] > plan.json
import {len,length,type Course,type P} from '../../content/courses'
import {designs} from '../../content/designs'
import {draw,stations,type Design,type Drawn} from '../../content/drawn'
import {drawnFor,inside} from '../../content/small'
import plans from '../../content/drawn-plans.json'
import {measured} from './measured'

const {abs,max,min,hypot,PI,exp,round}=Math
// How short one may turn and how many metres one has to see a fence, before it costs. A horse goes clear out of
// eight metres. Out of six he does as well, with a rider who has done it before.
const turn=10,see=10
const indexOf=(c:Course)=>{let k=0;return c.g.map((g,i)=>{if(!i)return 0;let best=k,least=Infinity;for(let j=k;j<c.route.length;j++){const d=len(c.route[j],g.p);if(d<least-1e-9){least=d;best=j}if(least<.01&&d>3)break}return k=best})}
export function judge(c:Course,d:Design,p:Drawn){
 const m=measured[d.id]??free,ring=drawnFor(d.id)!,why:Record<string,number>={},add=(k:string,v:number)=>{if(v>0)why[k]=(why[k]??0)+v},wide=(d.wide??3.6)/2,foot=wide+.8,apart=ring.isles?4.6:3.1
 // How far each fence stands from where it stood, and how much it is turned.
 const jumps=c.g.slice(1,-1);if(m.at.length)jumps.forEach((g,i)=>{const at=m.at[i],q:P=[g.p[0]+g.d[0]*g.l/2,g.p[1]+g.d[1]*g.l/2],off=len(q,[at[0],-at[1]]);add('place',.4*max(0,off-.5)**2+.4*off);const a=Math.atan2(g.d[0],g.d[1])*180/PI,t=abs(((a-at[2])%360+540)%360-180);add('angle',.02*max(0,t-4)**2)})
 const route=c.route,step=.45,at=indexOf(c)
 for(const [x,y] of route){const free=inside(ring,x,-y);add('rail',40*step*max(0,m.rail-free))}
 // Ponds, banks and old trees. Open water that is jumped where it lies is none of them.
 const wet=jumps.filter(g=>g.k===2),isles=(ring.isles??[]).filter(([x,z])=>!wet.some(g=>hypot(g.p[0]+g.d[0]*g.l/2-x,-g.p[1]-g.d[1]*g.l/2-z)<6))
 for(const [x,y] of route)for(const [a,b,r] of isles)add('isle',40*step*max(0,r+.6-hypot(x-a,-y-b)))
 jumps.forEach((g,i)=>{
  const own=at[i+1],reach=5.5/step
  for(const s of [-1,1]){const e:P=[g.p[0]+s*(foot-.05)*g.d[1],g.p[1]-s*(foot-.05)*g.d[0]];add('wing',60*max(0,.12-inside(ring,e[0],-e[1])))}
  for(let k=0;k<route.length;k++){
   if(abs(k-own)<reach)continue
   const x=route[k][0]-g.p[0],y=route[k][1]-g.p[1],u=max(0,abs(x*g.d[1]-y*g.d[0])-foot),w=x*g.d[0]+y*g.d[1],v=max(0,-w,w-g.l);add('blocked',22*step*max(0,1.45-hypot(u,v),apart-hypot(x,y)))
  }
 })
 d.lines.forEach((row,i)=>{if(!i)return;const [r]=p.turns[i];if(row[0].bend)add('sharp',6*max(0,12-r));else{add('tight',14*max(0,turn-r)**1.4);const [a,b]=p.room![i];add('late',4*max(0,(row[0].part?see+1.5:see)-b)+3*max(0,4.4-a))}})
 // Straight on is straight on, and not once round first.
 if(m.hands){let k=0;const told=m.hands.split(' ');d.lines.forEach((row,i)=>{if(i&&told[i-1]==='-'){const a=at[k],b=at[k+1];add('detour',max(0,length(route.slice(a,b+1))-1.12*len(route[a],route[b])))}k+=row.length})}
 if(!m.at.length){
  jumps.forEach((g,i)=>{for(let j=i+1;j<jumps.length;j++)if(!(jumps[j].part>1&&jumps[j].num===g.num))add('close',9*max(0,6.2-len(g.p,jumps[j].p)))})
  const o=ring.outline!,z=o.map(p=>-p[1]),low=min(...z),tall=max(...z)-low,cells=Array(6).fill(0);for(const g of jumps)cells[(g.p[0]>0?3:0)+min(2,max(0,Math.floor((g.p[1]-low)/tall*3)))]++;for(const n of cells)add('empty',5*max(0,2-n)+3*max(0,n-jumps.length/6-1.5))
  let right=0,left=0;for(let i=2;i<route.length;i++){const [a,b,q]=[route[i-2],route[i-1],route[i]],t=(b[0]-a[0])*(q[1]-b[1])-(b[1]-a[1])*(q[0]-b[0]),v=t/max(1e-9,len(a,b)*len(b,q));if(v>0)left+=v;else right-=v}add('hand',4*max(0,abs(right-left)-2*PI))
  add('first',3*max(0,len(c.g[0].p,jumps[0].p)-24))
 }
 for(const [x,y] of [c.spawn])add('halt',30*max(0,2.2-inside(ring,x,-y)))
 add('long',.05*c.len)
 return {cost:Object.values(why).reduce((a,b)=>a+b,0),why}
}
const pick=(id:string)=>designs[Number(/\d+/.exec(id)![0])%100].find(q=>q.id===id)!
const free={at:[] as [number,number,number][],rail:3,begin:[12,7] as [number,number]}
// With a plan to begin from it only tidies up: small moves, and nothing changes places.
export function solve(id:string,seed:number,tries=30000,from?:Drawn){
 // Round a hedge or a pond the last turn may lie far in front of the fence.
 const d=pick(id),m=measured[id]??free,ring=drawnFor(id)!,far=ring.isles?34:14,wild=!m.at.length;let s=seed*7919+17;const r=()=>{s=Math.imul(s^s>>>15,1|s);s^=s+Math.imul(s^s>>>7,61|s);return ((s^s>>>14)>>>0)/4294967296},n=()=>r()+r()+r()-1.5
 // Begin on the measured places. A line of several fences lies through all of them.
 let k=0;const first:Drawn={at:[],turns:[],room:[],begin:m.begin}
 if(wild)for(const row of d.lines){
  // Anywhere, up or down the ring more often than across it, and long lines always so.
  const long=stations(row).at(-1)!;let x=0,z=0;do{x=(r()*2-1)*ring.half;z=-ring.north+r()*(ring.north+ring.south)}while(inside(ring,x,z)<3)
  const up=z>(ring.south-ring.north)/2?0:180,deg=up+n()*(long>8?14:70),a=deg*PI/180;first.at.push([x-Math.sin(a)*long*.3,-z-Math.cos(a)*long*.3,(deg+360)%360]);first.turns.push([9,1,1]);first.room!.push([4.5,9.5])
 }
 else for(const row of d.lines){const q=m.at.slice(k,k+row.length),s0=stations(row);let deg=q[0][2];if(q.length>1){const a=q[0],b=q.at(-1)!;deg=Math.atan2(b[0]-a[0],-(b[1]-a[1]))*180/PI}
  const u=[Math.sin(deg*PI/180),Math.cos(deg*PI/180)],mid=q.reduce((t,a,i)=>[t[0]+(a[0]-u[0]*(s0[i]+(row[i].l??0)/2))/q.length,t[1]+(-a[1]-u[1]*(s0[i]+(row[i].l??0)/2))/q.length],[0,0])
  first.at.push([mid[0],mid[1],(deg+360)%360]);first.turns.push([9,1,1]);first.room!.push([4.5,9]);k+=row.length}
 const score=(p:Drawn)=>{const c=draw(d,p,.9);return c?judge(c,d,p).cost:1e9}
 // Which hands: line by line the pair that costs least, then everything at once.
 const known=m.hands?.split(' ').map(q=>q==='-'?undefined:[...q].map(s=>s==='L'?1:-1) as [1|-1,1|-1])
 const hands=()=>{for(let i=1;i<d.lines.length;i++){const told=known?.[i-1];if(told){first.turns[i]=[8,...told];continue}
  if(d.lines[i][0].bend){let b=1e12,h:1|-1=1;for(const s of [1,-1] as const){first.turns[i]=[25,s,s];const v=score(first);if(v<b){b=v;h=s}}first.turns[i]=[25,h,h];continue}
  let b=1e12,h:[1|-1,1|-1]=[1,1];for(const s of [1,-1] as const)for(const e of [1,-1] as const){first.turns[i]=[8,s,e];const v=score(first);if(v<b){b=v;h=[s,e]}}first.turns[i]=[8,...h]}};if(!from){hands();hands()}
 let best=structuredClone(from??first),low=score(best),now=structuredClone(best),cost=low
 for(let t=0;t<tries;t++){
  const heat=(from?.6:wild?40:6)*(1-t/tries)**2+.02,q=structuredClone(now),i=Math.floor(r()*d.lines.length),a=r(),z=(from?.3:wild?3:1)*(.05+.95*(1-t/tries)**1.5)
  if(a<.5)q.at[i]=[q.at[i][0]+n()*z,q.at[i][1]+n()*z,q.at[i][2]+n()*6*z]
  else if(a<.72&&i)q.turns[i]=[min(80,max(5.5,q.turns[i][0]*exp(n()*.5*z))),q.turns[i][1],q.turns[i][2]]
  else if(a<.92&&i)q.room![i]=[min(ring.isles?20:9,max(3.2,q.room![i][0]+n()*(ring.isles?3:1.5)*z)),min(far,max(7,q.room![i][1]+n()*(ring.isles?5:2)*z))]
  else if(i&&!from&&!known?.[i-1])q.turns[i]=[q.turns[i][0],r()<.5?1:-1,r()<.5?1:-1]
  const v=score(q);if(v<cost||r()<exp((cost-v)/heat)){now=q;cost=v;if(v<low){low=v;best=structuredClone(q)}}
 }
 const f=(x:number,m=100)=>round(x*m)/m,plan:Drawn={at:best.at.map(([x,y,a])=>[f(x),f(y),f(((a%360)+360)%360,1000)]),turns:best.turns.map(([q,s,e])=>[f(q),s,e]),begin:m.begin,room:best.room!.map(([a,b])=>[f(a),f(b)])}
 const c=draw(d,plan);return c&&{plan,c,...judge(c,d,plan)}
}
if(process.argv[1]?.endsWith('lay.ts')){
 const [,,id,seeds='1',again]=process.argv,d=pick(id),from=again?(plans as unknown as Record<string,Drawn>)[id]:undefined
 for(const x of seeds.split(',')){const t=Date.now(),q=solve(id,+x,from?9000:30000,from);if(!q)continue;console.log(JSON.stringify({id,seed:+x,cost:q.cost,len:q.c.len,plan:q.plan}));console.error(id,x,q.cost.toFixed(1),q.c.len.toFixed(0)+' m',(Date.now()-t)/1000+' s',JSON.stringify(q.why,(k,v)=>typeof v==='number'?+v.toFixed(1):v))
  if(measured[id])console.error(q.c.g.slice(1,-1).map((g,i)=>{const a=measured[id].at[i];return g.num+(g.part?'ABC'[g.part-1]:'')+' '+hypot(g.p[0]+g.d[0]*g.l/2-a[0],-g.p[1]-g.d[1]*g.l/2-a[1]).toFixed(1)}).join('  '),'turns',q.plan.turns.map(t=>t[0]).join(' '))}
}
import {whole} from '../../content/distances'

const turn=+(process.env.TURN??10),see=+(process.env.SEE??10)
 const m=measured[d.id]??free,ring=drawnFor(d.id)!,why:Record<string,number>={},add=(k:string,v:number)=>{if(v>0)why[k]=(why[k]??0)+v},wide=(d.wide??3.6)/2,foot=wide+.8
 for(const [x,y] of route){const free=inside(ring,x,-y);add('rail',40*step*max(0,m.rail-free));for(const [a,b,r] of ring.stands??[])add('stands',40*step*max(0,1.5+r-hypot(x-a,-y-b)))}
 jumps.forEach((g,i)=>{
   if(abs(k-own)<reach)continue
   const x=route[k][0]-g.p[0],y=route[k][1]-g.p[1],u=max(0,abs(x*g.d[1]-y*g.d[0])-foot),w=x*g.d[0]+y*g.d[1],v=max(0,-w,w-g.l);add('blocked',22*step*max(0,1.45-hypot(u,v),3.1-hypot(x,y)))
  }
 })
 if(!m.at.length){
 }
 // Nobody rides a whole circle to come to the next fence. Two turns that no longer fit side by side would.
 at.forEach((k,i)=>{if(i)add('round',1.5*max(0,length(route.slice(at[i-1],k+1))-82))})
 add('long',.05*c.len)
}
 const d=pick(id),m=measured[id]??free,ring=drawnFor(id)!,wild=!m.at.length;let s=seed*7919+17;const r=()=>{s=Math.imul(s^s>>>15,1|s);s^=s+Math.imul(s^s>>>7,61|s);return ((s^s>>>14)>>>0)/4294967296},n=()=>r()+r()+r()-1.5
 }
 const hands=()=>{for(let i=1;i<d.lines.length;i++){if(d.lines[i][0].bend){let b=1e12,h:1|-1=1;for(const s of [1,-1] as const){first.turns[i]=[25,s,s];const v=score(first);if(v<b){b=v;h=s}}first.turns[i]=[25,h,h];continue}
  let b=1e12,h:[1|-1,1|-1]=[1,1];for(const s of [1,-1] as const)for(const e of [1,-1] as const){first.turns[i]=[8,s,e];const v=score(first);if(v<b){b=v;h=[s,e]}}first.turns[i]=[8,...h]}};if(m.hands)[...m.hands].forEach((q,i)=>{const h=q==='L'?1:-1,n=d.lines[i+1][0].bend,by=abs((first.at[i+1][2]-first.at[i][2]+540)%360-180)*PI/180;first.turns[i+1]=[n?min(78,max(10,(whole[n-1]-10.5)/max(.05,by))):11,h,h]});else if(!from){hands();hands()}
 for(let t=0;t<tries;t++){
  else if(a<.92&&i)q.room![i]=[min(9,max(3.2,q.room![i][0]+n()*1.5*z)),min(14,max(7,q.room![i][1]+n()*2*z))]
  else if(i&&!from&&!m.hands)q.turns[i]=[q.turns[i][0],r()<.5?1:-1,r()<.5?1:-1]
 }
}
}
