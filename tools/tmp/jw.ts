import {courseAt} from '../../content/circuit'
import {groups,build,once,ways} from '../../content/jumpoff'
import {floorAt,roomAt,inside} from '../../content/small'
const q:any=courseAt(13,'masters313'),c={...q,circuit:{site:13,mount:1,sand:true}} as any,all=groups(c);console.log(all.map(g=>g.g.map(x=>x.num+'/'+x.part)+':'+g.from+'-'+g.to).join(' '))
const f=floorAt(13);let m=99,e=99;for(const [x,y] of c.route){if(y<-56)continue;m=Math.min(m,roomAt(f,x,-y));e=Math.min(e,inside(f,x,-y))}console.log(m,e,Math.max(...c.route.map((p:any)=>p[1])),f.half,f.north,Math.min(...c.route.map((p:any)=>p[1])))
for(let i=0;i<13;i++){console.log(i,[1,2,3].map(k=>i+k<14?ways(c,all,i,i+k).length:'-').join(' '))}
console.log(!!build(c,[0,1,2,3,4],all),!!build(c,[0,1,2],all))
import {len} from '../../content/courses'
const g=[c.g[0],...c.g.filter((x:any)=>x.k).slice(0,3)]
for(const room of [3.6,2.7,2])for(const x of g){let n=0,ins=false,mn:number[]=[];c.route.forEach((p:any,i:number)=>{const near=len(p,x.p)<x.w/2+room;if(near&&!ins){n++;mn.push(i)}ins=near});if(n!==1)console.log(room,x.num,x.w,n,mn)}
console.log(c.g[0])
import {length,gate,type P} from '../../content/courses'
import {straight,ahead} from '../../content/jumpoff'
const keep=[0,1,2],gates=keep.flatMap(i=>all[i].g),route=c.route.slice(0,all[0].to+1)
for(let k=1;k<keep.length;k++){const j=keep[k],i=keep[k-1];const w=ways(c,all,i,j);console.log('w',w.length,w[0]?.length);for(const x of gates)if(x!==all[i].g.at(-1)&&x!==all[j].g[0])console.log(' near',Math.min(...w[0].map(p=>len(p,x.p)))-x.w/2);const a=all[i].g.at(-1)!,b=all[j].g[0];console.log(' self',Math.min(...w[0].filter(p=>len(p,a.p)>12&&len(p,b.p)>12).flatMap(p=>[len(p,a.p)-a.w/2,len(p,b.p)-b.w/2])));route.push(...w[0],...c.route.slice(all[j].from,all[j].to+1))}
const end=gates.at(-1)!;const tail=[...straight(end.p,ahead(end.p,end.d,16),end.d),ahead(end.p,end.d,16)];console.log('tail',tail.map(p=>roomAt(f,p[0],-p[1]).toFixed(1)).join(' '))
route.push(...tail)
{let bad=route.filter(([x,y]:P)=>!(Math.abs(x)<f.half-3.2&&y<f.north-3.2&&y>-57&&inside(f,x,-y)>3.2&&roomAt(f,x,-y)>2.4));console.log('bad',bad.length,bad.slice(0,3))
const last=route.at(-1)!,p2=route.at(-2)!,mm=len(p2,last),G=[c.g[0],...gates,gate(last,[(last[0]-p2[0])/mm,(last[1]-p2[1])/mm],9)]
for(const x of G){let n=0,ins=false,mn:number[]=[];route.forEach((p:any,i:number)=>{const near=len(p,x.p)<x.w/2+3.6;if(near&&!ins){n++;mn.push(i)}ins=near});console.log(x.num,x.w,n,mn)}}
{const s=c.g[0];console.log('post',s.p,s.d,[-1,1].map(k=>{const q=[s.p[0]-k*s.d[1]*s.w/2,s.p[1]+k*s.d[0]*s.w/2] as P;let b=99,at=0;c.route.forEach((p:P,i:number)=>{const d=len(p,q);if(d<b){b=d;at=i}});return [b.toFixed(2),at]}))}
