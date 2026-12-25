// The horse farm of Kentucky (web/nature/paddocks.ts): no board, wall or pier stands where a horse goes, in the water, in
// a house or before a fence, and there is enough of it that one rides between boards for most of the way.
import assert from 'node:assert/strict'
import * as T from 'three'
import {trails,riverOf} from '../../content/country'
import {suggested} from '../../content/courses'
import {relief} from '../../web/wild-relief'
import {wayOf} from '../../web/nature/progress'
import {gates,lineAt,planFarm} from '../../web/nature/paddocks'
import {settle} from '../../web/wild-homes'
const c=trails.find(c=>c.land==='bluegrass')!,r=relief(c)!,way=wayOf(r),{f,r:river}=riverOf(c)!,root=new T.Group(),homes=settle(root,r,new T.Vector3(.3,.8,.4).normalize(),false),plan=planFarm(r,[]),both=[...c.route,...suggested(c,true)]
const clear=(x:number,v:number)=>both.reduce((m,p)=>Math.min(m,(p[0]-x)**2+(p[1]-v)**2),1e9)**.5
let least=1e9,long=0;const kinds:Record<string,number>={}
for(const o of plan)for(const u of [0,.5]){
 const x=o.x+o.dx*u,v=o.v+o.dv*u,d=clear(x,v),m=way.nearest(x,v),[s,t]=f.local(x,v);least=Math.min(least,d)
 assert.ok(d>=4.5,`metre ${m.toFixed(0)}: ${o.kind} ${d.toFixed(1)} m from the way`)
 assert.ok(Math.abs(t-river.centre(s))>river.wide(s)+3,`metre ${m.toFixed(0)}: ${o.kind} in the river`)
 for(const h of homes.solid)assert.ok(Math.hypot(h.x-x,-h.z-v)>h.w*.72,`metre ${m.toFixed(0)}: ${o.kind} in a house`)
 if(!u){long+=Math.hypot(o.dx,o.dv);kinds[o.kind]=(kinds[o.kind]??0)+Math.hypot(o.dx,o.dv)}
}
const p:[number,number,number]=[0,0,0]
// From forty-five metres on he sees the whole fence that he has to jump: no panel crosses the line from him to either flag.
const cross=(a:number[],b:number[],c:number[],d:number[])=>{const s=(p:number[],q:number[],r:number[])=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return s(a,b,c)*s(a,b,d)<0&&s(c,d,a)*s(c,d,b)<0}
for(const g of c.g)if(g.k&&!g.alt){const at=way.nearest(g.p[0],g.p[1]);for(let b=45;b>=5;b-=5){way.point(at-b,0,p);for(const e of [-1,1]){const flag=[g.p[0]+e*g.d[1]*(g.w/2+.5),g.p[1]-e*g.d[0]*(g.w/2+.5)];for(const o of plan)assert.ok(!cross([p[0],p[1]],flag,[o.x,o.v],[o.x+o.dx,o.v+o.dv]),`fence ${g.num}, metre ${at.toFixed(0)}: ${o.kind} at metre ${way.nearest(o.x,o.v).toFixed(0)} before it`)}}
 for(const o of plan){const a=o.x-g.p[0],b=o.v-g.p[1],on=a*g.d[0]+b*g.d[1],off=Math.abs(a*g.d[1]-b*g.d[0]);assert.ok(!(on>-9&&on<14&&off<g.w/2+1.2),`${o.kind} ${off.toFixed(1)} m beside fence ${g.num}, metre ${at.toFixed(0)}`)}}
for(const m of gates)for(const side of [-1,1]){way.point(m,(lineAt(side,m)-.05)*side,p);assert.ok(clear(p[0],p[1])>=5.1,`a pier at metre ${m}, ${clear(p[0],p[1]).toFixed(1)} m from the way`)}
let beside=0,whole=way.metres[way.metres.length-1];for(let m=0;m<whole;m+=5)if(plan.some(o=>{way.point(m,0,p);return Math.hypot(o.x-p[0],o.v-p[1])<10}))beside+=5
assert.ok(beside>whole*.42,`boards or stones within ten metres for ${beside} of ${whole.toFixed(0)} m`);assert.ok(long>3500,'miles of fences: '+long)
console.log('paddocks:',Object.entries(kinds).map(([k,l])=>`${l.toFixed(0)} m ${k}`).join(', '),`${beside} of ${whole.toFixed(0)} m beside him, the nearest ${least.toFixed(1)} m from the way`)
