// The cities round the ring in New York and in Shanghai. Every building stands on land and clear of its
// neighbours, nothing of it is in the ring or in the harbour, it costs what it may cost,
// and it is the same city each time. The smaller towns are in towns.test.ts.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {settings} from '../../web/arena/places'
import {part} from '../../web/skyline/kit'
import {ways} from '../../web/skyline/facade'
import {bridgeLine,dry,plan} from '../../web/skyline/newyork'
import {avenue} from '../../web/skyline/newyork-south'
import {built,plan as raise} from '../../web/skyline/shanghai'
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

// --- Behind the gate -------------------------------------------------------------
// Seen from the ring the town is a wall there: a roof in every degree, three depths, most of the front no
// lower than the trees before it. Only one street is open to the sky, and it is the avenue.
{const from=138,to=226,high=Array(to-from).fill(0),near_=Array(to-from).fill(0),depths=Array.from({length:to-from},()=>new Set<number>())
 for(const s of k.solids){const A=s.c.map(p=>(Math.atan2(p[0],-p[2])*180/PI+360)%360),d=hypot(s.c[0][0],s.c[0][2]),e=Math.atan2(s.y1,d)*180/PI;if(s.c[0][2]<0||s.name==='bridge')continue;for(let i=0;i<high.length;i++)if(from+i+.5>min(...A)&&from+i+.5<max(...A)){high[i]=max(high[i],e);if(d<760)near_[i]=max(near_[i],e);depths[i].add(d<700?0:d<950?1:2)}}
 const open=high.flatMap((v,i)=>v<3?[from+i]:[]);assert(open.length<=3&&open.every(v=>Math.abs(v+.5-avenue)<2.1),`the sky comes down to the street at ${open}`)
 assert(max(...high)>14&&max(...high)<19,`the highest roof behind the gate stands ${max(...high).toFixed(1)} degrees over the horizon`)
 assert(depths.filter(v=>v.size>1).length>high.length*.8&&depths.filter(v=>v.size===3).length>high.length*.45,'three depths behind each other');assert(near_.filter(v=>v>4.5).length>high.length*.6,'a front as high as the trees')}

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
const south=raise(false),smallSouth=raise(true)
for(const c of [k,small,south,smallSouth]){
 // On dry land in Shanghai there is no boat.
 assert((c.movers.length>0||c===south||c===smallSouth)&&c.movers.length<=ways,`${c.movers.length} things move`)
 assert.equal(c.kind.reduce((m,v,i)=>i%2?max(m,Math.floor(v/16)):m,0),c.movers.length,'each mover has its own shape')
 assert(c.movers.flat().every(Number.isFinite)&&c.steam.flat().every(Number.isFinite))
}
for(const [x,y,z,,dx,,dz] of k.movers)if(y<20)for(let u=0;u<=1;u+=.02){const p=[x+dx*u,z+dz*u];assert(!dry(p[0],p[1]),`a boat runs ashore at ${p[0].toFixed()}, ${p[1].toFixed()}`);assert(hypot(p[0],p[1])>230,'a boat in the ring')}

// --- What stands round the centre in Shanghai --------------------------------------
// The flats, the offices and the white tower that photographs of the ring show, where the map has them.
{const t=south.i.length/3;assert(t<60000,`${t} triangles in Shanghai`);assert(smallSouth.i.length/3<12000,`${smallSouth.i.length/3} in Shanghai on Performance`);assert(south.rows.length<=1024&&south.p.every(Number.isFinite)&&south.at.every(Number.isFinite)&&south.rows.flat().every(Number.isFinite))
 assert(south.feet.length>=16,`${south.feet.length} buildings`)
 for(const f of south.feet)for(const [x,z] of f.c)assert(hypot(x,z-15)>130,`${f.name} is ${hypot(x,z-15).toFixed()} m from the ring`)
 for(const [i,f] of south.feet.entries())for(const g of south.feet.slice(0,i))assert(apart(f.c,g.c,3),`${f.name} stands in ${g.name}`)
 // Seen from the seats at the gate end the round office is as high as in the photograph, the white tower twice as high as that.
 const top=(name:string)=>{const f=south.feet.find(q=>q.name===name)!,x=f.c.reduce((a,q)=>a+q[0],0)/f.c.length,z=f.c.reduce((a,q)=>a+q[1],0)/f.c.length;let y=0;for(let i=0;i<south.p.length;i+=3)if(hypot(south.p[i]-x,south.p[i+2]-z)<34)y=max(y,south.p[i+1]);return y}
 assert(Math.abs(top('round office')-131)<3&&Math.abs(top('white tower')-276)<3&&Math.abs(top('grey stone')-101)<4)
 for(const [x,z] of built)assert(south.feet.some(f=>hypot(f.c[0][0]-x,f.c[0][1]-z)<60),'the survey leaves a hole')
 let far=0;for(let i=0;i<south.p.length;i+=3)far=max(far,hypot(south.p[i],south.p[i+2]));assert(far<1440,`${far.toFixed()} m`)
 const same=raise(false);for(const n of ['p','kind','i'] as const)assert.deepEqual(same[n],south[n],n)}

// --- The same each time, and only here ----------------------------------------------
const again=plan(false);for(const n of ['p','n','at','tint','kind','i'] as const)assert.deepEqual(again[n],k[n],n)
assert.deepEqual(again.lamps,k.lamps);assert.deepEqual(again.movers,k.movers);assert.deepEqual(again.steam,k.steam)
assert.deepEqual(Object.keys(settings).filter(n=>settings[n].land?.city).sort(),['calgary','doha','miami','newyork','shanghai','sydney'])
const far=(JSON.parse(readFileSync('public/places/newyork.json','utf8')) as {far:never[]}).far
assert(far.every(b=>settings.newyork.land!.town!(b,true)===undefined),'the surveyed boxes are gone')
console.log(`skyline ok: ${k.feet.length} buildings, ${Math.round(tris/1000)} k triangles, ${Math.round(small.i.length/3000)} k on Performance, ${k.lamps.length} lamps, ${peaks} peaks. Shanghai: ${south.feet.length}, ${Math.round(south.i.length/3000)} k and ${Math.round(smallSouth.i.length/3000)} k`)
