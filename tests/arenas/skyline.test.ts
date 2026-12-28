// The cities round the ring in New York and in Shanghai. New York is the town of the map, Shanghai is built after it. Every building stands on land and in Shanghai clear of its
// neighbours, nothing of it is in the ring or in the harbour, it costs what it may cost,
// and it is the same city each time. The smaller towns are in towns.test.ts.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {settings} from '../../web/arena/places'
import {part} from '../../web/skyline/kit'
import {ways} from '../../web/skyline/facade'
import {buildings,plan,share,shores} from '../../web/skyline/manhattan'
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
const within=(p:readonly XZ[],x:number,z:number)=>{let o=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])o=!o}return o}
// A few straight lines draw the shore, so a pier or a house at the water may stand over the edge.
let wet=0;for(const f of k.feet){const x=f.c.reduce((a,c)=>a+c[0],0)/f.c.length/share,z=f.c.reduce((a,c)=>a+c[1],0)/f.c.length/share;if(!Object.values(shores).some(p=>within(p,x,z)))wet++;assert(hypot(x,z)>1200,`${f.name} is ${hypot(x,z).toFixed()} m from the ring`)}
assert(wet<k.feet.length*.09,`${wet} of ${k.feet.length} houses stand in the water`)
// Nothing is so far off that the sky would be drawn over it.
let nearest=1e9,farthest=0;for(let i=0;i<k.p.length;i+=3){const d=hypot(k.p[i],k.p[i+2]);nearest=min(nearest,d);farthest=max(farthest,d)}
assert(nearest>250&&farthest<1440,`from ${nearest.toFixed()} to ${farthest.toFixed()} m`)

// --- It is the town of the map ---------------------------------------------------
// What one sees from the lawn of Governors Island has a direction and a height that anybody can look up. In degrees to
// the right of the way the course looks, and over the horizon: of a man there, who stands five metres over the harbour.
{const seen=(name:string)=>{let to=-1e9;const all=k.solids.filter(s=>s.name===name);assert(all.length,`${name} is not there`);let x=0,z=0,n=0;for(const s of all){for(const p of s.c){x+=p[0];z+=p[2];n++}to=max(to,s.y1)}x/=n;z/=n;return {turn:Math.atan2(x,-z)*180/PI,up:Math.atan2(to-1.7,hypot(x,z))*180/PI,far:hypot(x,z)/share}}
 const one=seen('One World Trade Center');assert(Math.abs(one.turn+36.3)<1&&one.up>8&&one.up<11.5&&Math.abs(one.far-2869)<40,`One World Trade Center: ${JSON.stringify(one)}`)
 // The bridges have no walls to ask for: their towers are the highest corners in that gap of the town.
 let up=0;for(let i=0;i<k.p.length;i+=3){const t=Math.atan2(k.p[i],-k.p[i+2])*180/PI;if(t>-10&&t<2.5)up=max(up,Math.atan2(k.p[i+1]-1.7,hypot(k.p[i],k.p[i+2]))*180/PI)}assert(up>1.2&&up<4.6,`${up.toFixed(1)} degrees of bridge`)}
assert(buildings>400,`${buildings} buildings of the map`)
// No window is a slab: a storey has its own height after the shrinking too.
for(const [i,r] of k.rows.entries())if(k.kind.some((v,j)=>j%2===0&&v===i&&k.kind[j+1]===part.face))assert(r[12]/share>=2.4&&r[12]/share<=16&&r[14]<=r[13]*1.01,`wall ${i} has storeys of ${(r[12]/share).toFixed(1)} m`)

// --- What moves ------------------------------------------------------------------
// The graphics card knows eight ways, a boat that goes keeps to the water for the whole of its way,
// and nothing that goes comes near the ring.
const south=raise(false),smallSouth=raise(true)
for(const c of [k,small,south,smallSouth]){
 // On dry land in Shanghai there is no boat.
 assert(c.movers.length<=ways,`${c.movers.length} things move`)
 assert.equal(c.kind.reduce((m,v,i)=>i%2?max(m,Math.floor(v/16)):m,0),c.movers.length,'each mover has its own shape')
 assert(c.movers.flat().every(Number.isFinite)&&c.steam.flat().every(Number.isFinite))
}
const dry=(x:number,z:number)=>Object.values(shores).some(p=>within(p,x/share,z/share))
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
assert.deepEqual(Object.keys(settings).filter(n=>settings[n].land?.city).sort(),['mexico','miami','newyork','shanghai','tokyo'])
const far=(JSON.parse(readFileSync('public/places/newyork.json','utf8')) as {far:never[]}).far
assert(far.every(b=>settings.newyork.land!.town!(b,true)===undefined),'the surveyed boxes are gone')
console.log(`skyline ok: ${k.feet.length} buildings, ${Math.round(tris/1000)} k triangles, ${Math.round(small.i.length/3000)} k on Performance, ${k.lamps.length} lamps. Shanghai: ${south.feet.length}, ${Math.round(south.i.length/3000)} k and ${Math.round(smallSouth.i.length/3000)} k`)
