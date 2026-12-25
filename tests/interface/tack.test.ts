// The tack stays with the horse in the save, goes into the ride, and a replay takes it from there.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {plainTack,type Tack} from '../../web/ride/core'
import {checked,fresh,type Disk} from '../../web/vault'
import {schooling} from '../../content/courses'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
import {packAssists,presets} from '../../content/ride-events'
// A save from before has none, and gets none.
assert.equal('tack' in checked(fresh()),false)
const sharp:Tack={bit:1,leathers:-1,spurs:2,studs:0},disk=(tack:unknown)=>({...fresh(),tack}) as Disk
assert.deepEqual(checked(JSON.parse(JSON.stringify(disk({4:sharp})))).tack,{4:sharp})
// A horse of a career has his own, beside the one of the same number in the barn.
assert.deepEqual(checked(disk({1:sharp,'2041-1':plainTack})).tack,{1:sharp,'2041-1':plainTack})
// What cannot be true is left out, and the rest of the save stays.
assert.deepEqual(checked(disk({4:sharp,5:{...sharp,spurs:9},he:sharp,6:null})).tack,{4:sharp})
for(const bad of ['bit',7,null,[],{1:{bit:1}}])assert.equal(checked(disk(bad)).tack,undefined)
// The words: what it gives and what it costs, six words at most, for each of three steps.
const source=readFileSync('web/interface/tack.ts','utf8'),told=[...source.matchAll(/(?:gives|costs):tr`([^`]+)`/g)].map(m=>m[1])
assert.equal(told.length,24);for(const t of told)assert.ok(t.replace(/[\d%.,]/g,'').trim().split(/\s+/).length<=6,t)
// A ride keeps what it was ridden in, and it can be felt: the same aids, another horse.
const wasm=new WebAssembly.Module(readFileSync('public/ride26.wasm')),help=packAssists(presets.guided,26)
const ride=(tack?:Tack)=>{const r=new Run(wasm,schooling,0,help,0,0,undefined,{version:26,tack});r.follow=r.rec.follow=true;for(let i=0;i<1500&&!r.finished;i++){const c=empty();c[6]=help;if(r.s[0]<4)c[5]=1;c[1]=.2;r.step(c)}return r}
const plain=ride(),own=ride(sharp)
assert.deepEqual(plain.rec.tack,plainTack);assert.deepEqual(own.rec.tack,sharp);assert.notDeepEqual([...plain.s.slice(0,20)],[...own.s.slice(0,20)])
own.finish();const again=new Run(wasm,schooling,0,own.rec.help,0,0,structuredClone(own.rec),{version:26});again.seek(own.rec.ticks);assert.deepEqual([...again.s],[...own.s])
console.log('The tack stays with the horse, goes into the ride and comes back in the replay')
