// The towns behind the rings of Calgary, Miami, Sydney and Doha: numbers, places, prices. A tower
// stands on land and in nobody else's, a ferry keeps to the water, and it is the same town each time.
import assert from 'node:assert/strict'
import {settings} from '../../web/arena/places'
import {ways} from '../../web/skyline/facade'
import type {Kit} from '../../web/skyline/kit'
import {plan as calgary} from '../../web/skyline/calgary'
import {plan as doha} from '../../web/skyline/doha'
import {plan as miami} from '../../web/skyline/miami'
import * as sydney from '../../web/skyline/sydney'
type XZ=[number,number]
const {hypot,max,min,atan2,PI}=Math
const apart=(a:XZ[],b:XZ[],by:number)=>[a,b].some(q=>q.some((p,i)=>{const t=q[(i+1)%q.length],nx=t[1]-p[1],nz=p[0]-t[0],l=hypot(nx,nz),on=(o:XZ[])=>o.map(v=>(v[0]*nx+v[1]*nz)/l),[u,v]=[on(a),on(b)];return max(...u)<min(...v)+by||max(...v)<min(...u)+by}))
// The most triangles on Cinematic and on Performance, the fewest houses, how near the first may stand.
const towns:[string,(low:boolean)=>Kit,number,number,number,number][]=[['calgary',calgary,40000,9000,60,840],['miami',miami,90000,8000,45,300],['sydney',sydney.plan,40000,9000,45,280],['doha',doha,30000,8000,35,700]]
for(const [name,plan,most,least,houses,near] of towns){
 assert.equal(settings[name].land?.city,plan,`${name} has its town`)
 for(const low of [false,true]){
  const k=plan(low),n=k.i.length/3;assert(n>1000&&n<(low?least:most),`${n} triangles in ${name}, Performance: ${low}`)
  assert(k.rows.length<=1024&&k.p.every(Number.isFinite)&&k.at.every(Number.isFinite)&&k.rows.flat().every(Number.isFinite)&&k.lamps.flat().every(Number.isFinite),`every corner in ${name} is a number`)
  assert(k.i.every(i=>i<k.p.length/3)&&k.movers.length<=ways)
  let far=0;for(let i=0;i<k.p.length;i+=3)far=max(far,hypot(k.p[i],k.p[i+2]));assert(far<1440,`${name} reaches ${far.toFixed()} m`)
 }
 const k=plan(false),same=plan(false);assert(k.feet.length>=houses,`${k.feet.length} houses in ${name}`)
 for(const n of ['p','kind','tint','i','lamps','movers'] as const)assert.deepEqual(same[n],k[n],`${name} twice: ${n}`)
 for(const f of k.feet)for(const [x,z] of f.c)assert(hypot(x,z)>near,`${f.name} in ${name} is ${hypot(x,z).toFixed()} m from the ring`)
 for(const [i,f] of k.feet.entries())for(const g of k.feet.slice(0,i))assert(apart(f.c,g.c,.3),`${f.name} stands in ${g.name} in ${name}`)
}
// The harbour: only the sheds on their piles stand in the water, and no boat leaves it.
{const k=sydney.plan(false)
 for(const f of k.feet)if(!f.name.startsWith('wharf'))for(const [x,z] of f.c)assert(sydney.dry(x,z),`${f.name} stands in the harbour at ${x.toFixed()}, ${z.toFixed()}`)
 for(const [x,y,z,,dx,,dz] of k.movers)if(y<20)for(let u=0;u<=1;u+=.02){const p=[x+dx*u,z+dz*u];assert(!sydney.dry(p[0],p[1]),`a boat runs ashore at ${p[0].toFixed()}, ${p[1].toFixed()}`);assert(hypot(p[0],p[1])>230,'a boat in the ring')}}
// On dry land the hills of the place stay. No two of the tall ones in Doha stand next to each other in one height.
assert(calgary(true).plain&&doha(true).plain&&!sydney.plan(true).plain)
{const top=Array(70).fill(0);for(const s of doha(false).solids)for(const p of s.c){const d=Math.round(atan2(p[0],-p[2])*180/PI)+25;if(d>=0&&d<70)top[d]=max(top[d],atan2(s.y1,hypot(p[0],p[2]))*180/PI)}
 const peaks=top.filter((v,i)=>i&&i<69&&v>=top[i-1]&&v>=top[i+1]&&v>9).length;assert(peaks>=5,`${peaks} peaks over the roof in Doha`)}
console.log('towns ok: '+towns.map(([n,p])=>`${n} ${Math.round(p(false).i.length/3000)} k and ${Math.round(p(true).i.length/3000)} k`).join(', '))
