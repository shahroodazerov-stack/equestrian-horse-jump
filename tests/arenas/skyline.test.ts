// The city behind the ring in New York. Every building stands on land and clear of its
// neighbours, nothing of it is in the ring or in the harbour, it costs what it may cost,
// and it is the same city each time. The other places keep the old way of building.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {settings} from '../../web/arena/places'
import {part} from '../../web/skyline/kit'
import {ways} from '../../web/skyline/facade'
import {bridgeLine,dry,plan} from '../../web/skyline/newyork'
type XZ=[number,number]
const {hypot,max,min,PI}=Math
const k=plan(false),small=plan(true),tris=k.i.length/3

// --- What it costs ---------------------------------------------------------------
assert(tris<300000,`${tris} triangles on Cinematic`)
assert(small.i.length/3<60000,`${small.i.length/3} triangles on Performance`)
assert(small.i.length<k.i.length*.75,'Performance has less to draw')
assert(k.rows.length<=1024,'the table of walls fits a small picture')
assert(k.i.every(i=>i<k.p.length/3)&&k.p.every(Number.isFinite)&&k.at.every(Number.isFinite)&&k.rows.flat().every(Number.isFinite),'every corner is a number')
assert.equal(k.kind.length/2,k.p.length/3)

// --- Where it stands -------------------------------------------------------------
assert(k.feet.length>90,'a city has more than a few houses')
const apart=(a:XZ[],b:XZ[],by:number)=>[a,b].some(q=>q.some((p,i)=>{const t=q[(i+1)%q.length],nx=t[1]-p[1],nz=p[0]-t[0],l=hypot(nx,nz),on=(o:XZ[])=>o.map(v=>(v[0]*nx+v[1]*nz)/l),[u,v]=[on(a),on(b)];return max(...u)<min(...v)+by||max(...v)<min(...u)+by}))
for(const f of k.feet)for(const [x,z] of f.c){assert(dry(x,z),`${f.name} stands in the water at ${x.toFixed()}, ${z.toFixed()}`);assert(hypot(x,z)>560,`${f.name} is ${hypot(x,z).toFixed()} m from the ring`)}
for(const [i,f] of k.feet.entries())for(const g of k.feet.slice(0,i))assert(apart(f.c,g.c,.5),`${f.name} stands in ${g.name}`)
// The boats are the nearest. Nothing is so far off that the sky would be drawn over it.
let nearest=1e9,farthest=0;for(let i=0;i<k.p.length;i+=3){const d=hypot(k.p[i],k.p[i+2]);nearest=min(nearest,d);farthest=max(farthest,d)}
assert(nearest>250&&farthest<1440,`from ${nearest.toFixed()} to ${farthest.toFixed()} m`)
// The road of the bridge is free: what is under it stays under it.
const {a,to,wide}=bridgeLine,l=hypot(to[0]-a[0],to[1]-a[1]),ux=(to[0]-a[0])/l,uz=(to[1]-a[1])/l,road:XZ[]=[[a[0]-uz*wide,a[1]+ux*wide],[a[0]+uz*wide,a[1]-ux*wide],[to[0]+uz*wide,to[1]-ux*wide],[to[0]-uz*wide,to[1]+ux*wide]]
for(const s of k.solids)if(s.name!=='bridge'&&!apart(s.c.map(p=>[p[0],p[2]]),road,.5))assert(s.y1<38,`a house of ${s.y1.toFixed()} m stands in the way of the bridge`)

// --- How it is composed ----------------------------------------------------------
// The highest roof in each degree of the view from the ring: towers and gaps, no wall and no pyramid.
const top=Array(60).fill(0);for(const s of k.solids)for(const p of s.c){const d=Math.round(Math.atan2(p[0],-p[2])*180/PI)+22;if(d>=0&&d<60)top[d]=max(top[d],Math.atan2(s.y1,hypot(p[0],p[2]))*180/PI)}
const ahead=top.slice(0,58),peaks=ahead.filter((v,i)=>i&&i<57&&v>=ahead[i-1]&&v>=ahead[i+1]&&v>8).length
assert(max(...ahead)>11&&max(...ahead)<18,`the highest roof stands ${max(...ahead).toFixed(1)} degrees over the horizon`)
assert(peaks>=4,`${peaks} high towers stand apart`)
assert(ahead.slice(2,48).filter(v=>v<7).length>=8,'the sky comes down between them')
for(const [i,s] of k.rows.entries())if(k.kind.some((v,j)=>j%2===0&&v===i&&k.kind[j+1]===part.face)&&s[7]<4)assert(s[12]>=2.4&&s[12]<=16&&s[14]<=s[13]*1.01,`wall ${i} has storeys of ${s[12].toFixed(1)} m`)

// --- What moves ------------------------------------------------------------------
// The graphics card knows eight ways, a boat that goes keeps to the water for the whole of its way,
// and nothing that goes comes near the ring.
for(const c of [k,small]){
 assert(c.movers.length>0&&c.movers.length<=ways,`${c.movers.length} things move`)
 assert.equal(max(...c.kind.filter((_,i)=>i%2).map(v=>Math.floor(v/16))),c.movers.length,'each mover has its own shape')
 assert(c.movers.flat().every(Number.isFinite)&&c.steam.flat().every(Number.isFinite))
}
for(const [x,y,z,,dx,,dz] of k.movers)if(y<20)for(let u=0;u<=1;u+=.02){const p=[x+dx*u,z+dz*u];assert(!dry(p[0],p[1]),`a boat runs ashore at ${p[0].toFixed()}, ${p[1].toFixed()}`);assert(hypot(p[0],p[1])>230,'a boat in the ring')}

// --- The same each time, and only here ----------------------------------------------
const again=plan(false);for(const n of ['p','n','at','tint','kind','i'] as const)assert.deepEqual(again[n],k[n],n)
assert.deepEqual(again.lamps,k.lamps);assert.deepEqual(again.movers,k.movers);assert.deepEqual(again.steam,k.steam)
assert.deepEqual(Object.keys(settings).filter(n=>settings[n].land?.city),['newyork'])
const far=(JSON.parse(readFileSync('public/places/newyork.json','utf8')) as {far:never[]}).far
assert(far.every(b=>settings.newyork.land!.town!(b,true)===undefined),'the surveyed boxes are gone')
console.log(`skyline ok: ${k.feet.length} buildings, ${Math.round(tris/1000)} k triangles, ${Math.round(small.i.length/3000)} k on Performance, ${k.lamps.length} lamps, ${peaks} peaks`)
