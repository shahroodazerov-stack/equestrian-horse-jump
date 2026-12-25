// Every bird that can fly up beside the way has wings and, if it calls, a voice that is in the packs. It is heard on
// the side where it sits, softer from farther away, and only once for each time it leaves.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {flights,rising,type Flock} from '../../web/sound/flight'
import {bedsOf} from '../../web/sound/air'
import {closeOf,free} from '../../web/sound/rooms'
import {roomsOf} from '../../web/nature/rooms'
import {trails} from '../../content/country'
import {dry,weather,weatherAt} from '../../web/light/conditions'

const takes=new Set(['flight','nature'].flatMap(p=>Object.keys((JSON.parse(readFileSync(`public/sound/${p}.json`,'utf8')) as {takes:object}).takes)).map(k=>k.replace(/-\d+$/,'')))
const source=readFileSync('web/flush.ts','utf8'),kinds=[...new Set([...source.matchAll(/kind:'(\w+)'/g)].map(m=>m[1]))]
assert.ok(kinds.length>=9)
for(const k of kinds){
 const v=flights[k];assert.ok(v,`a ${k} flies up without a sound`)
 for(const g of [v.wings[0],...v.calls.map(c=>c[1])])assert.ok(takes.has(g),`${k}: no recording ${g}`)
}
// Riding north, the flock to the right and then farther off to the left.
const s=new Float32Array(64);s[4]=11
const flock=(x:number,v:number,n=9,kind='goose'):Flock=>({x,v,n,left:0,mesh:{name:'Resting '+kind}})
const near=rising(flock(9,18),0,s),far=rising(flock(-40,60),0,s)
assert.ok(near[0].pan>.2&&far[0].pan<-.2&&near[0].db>far[0].db+6);assert.ok(rising(flock(9,18,2),0,s)[0].db<near[0].db-1,'two wings are softer than nine')
for(const r of near)assert.ok(r.db<-24&&r.db>-50&&r.at>=0&&r.at<8)
// A mountain stream beside the way is louder there than on the open way, and on its own side.
let beside=0
for(const c of trails)for(const p of roomsOf(c).filter(p=>p.creek?.steps)){
 const q=closeOf(roomsOf(c),(p.from+p.to)/2),R=c.route,at=[0,R[300][0],R[300][1],0,11],w=weatherAt(dry,0,weather())
 const db=(n:typeof q)=>bedsOf(c,at,w,n).find(b=>b.bed==='stream')?.db??-99
 assert.equal(q.bank,p.creek!.side);assert.ok(db({...free,water:q.water,bank:q.bank})>db(free)+1,`${c.id} ${p.name}`);beside++
}
assert.ok(beside>=2)
console.log(`flight ok, ${kinds.length} kinds of birds, ${beside} streams`)
