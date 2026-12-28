// What is planned of a landscape ahead of time is what the place would plan itself, down to the ground it takes, and a
// course that differs in one point finds nothing of it.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {trails} from '../../content/country'
import type {Course} from '../../content/courses'
import {Engine,setEngine} from '../../web/engine/engine'
import {closeShelf,packed,put,unpacked} from '../../web/engine/kept'
import {setWind} from '../../web/nature/wind'
import {planOf} from '../../web/nature/moments/index'
import {laidMap} from '../../web/nature/treads'
import {growRooms} from '../../web/nature/rooms'
import {deadwood} from '../../web/nature/deadwood'
import {pastures} from '../../web/wild-life'
import {relief} from '../../web/wild-relief'
import {woods} from '../../web/wild'
import {banksThere} from '../../web/nature/bank'
import {fencesThere} from '../../web/nature/landmarks'
import {read,written} from '../../web/engine/kept'
const e=new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))),here=globalThis as {keeping?:unknown}
function plan(from:Course){
 const c={...from,id:from.id+' again'},r=relief(c)!,keep=[{x:c.route[90][0]+30,v:c.route[90][1],r:9}],rooms=growRooms(r,[...keep],keep,false),herds=pastures(r,keep),trees=woods(r,keep,[],false)
 return {ground:[r.h,r.level,r.route,r.inside,r.ground.image.data],lift:r.lift!(c.route[40][0]+80,c.route[40][1]),laid:laidMap(r).image.data,rooms,herds,trees,dead:deadwood.get(r),keep}
}
// JSON knows no -0 and no undefined, and no plan depends on either.
const same=(x:unknown)=>JSON.stringify(x,(_,v)=>ArrayBuffer.isView(v)?Array.from(v as Float32Array):v)
for(const land of ['autumn','jungle'])test(land+': planned ahead is planned the same',()=>{
 const c=trails.find(t=>t.land===land)!,taken=new Map<string,Uint8Array>();setEngine(e)
 here.keeping=(n:string,b:Uint8Array)=>taken.set(n,b);const made=plan(c);delete here.keeping
 assert.deepEqual([...taken.keys()].map(n=>n.replace(/ \w+$/,'')).sort(),['pastures','relief','rooms','trodden','woods'].map(n=>n+' '+land))
 const file=packed(e,taken);put('land',unpacked(e,file));let worked=0;here.keeping=()=>{worked++}
 const from=performance.now(),found=plan(c),ms=performance.now()-from;assert.equal(worked,0)
 assert.equal(same(found),same(made))
 // Herds of one kind are drawn together, and are told apart by the kind itself.
 for(const [i,h] of found.herds.entries())assert.equal(h.kind,made.herds[i].kind)
 for(const [i,g] of found.rooms.great.entries())assert.equal(g.room,made.rooms.great[i].room)
 console.log(`  ${land}: ${(file.length/1e6).toFixed(2)} MB, read in ${ms|0} ms`)
 const other={...c,route:c.route.map((p,i)=>i===500?[p[0]+.01,p[1]] as typeof p:p)};relief({...other,id:'other'});assert.equal(worked,1)
 delete here.keeping;closeShelf('land');setEngine(undefined)
})
test('what another core shapes beside the ride comes over whole',()=>{
 const c=trails.find(t=>t.land==='jungle')!,with_={c:structuredClone(c),low:true}
 for(const job of [fencesThere,banksThere]){const made=job(with_);assert.equal(same(read(written(made))),same(made));assert.equal(same(job({c,low:true})),same(made))}
 const banks=banksThere(with_).filter(Boolean),fences=fencesThere(with_)
 assert.ok(banks.length&&banks.every(b=>b.faces.length&&b.roots));assert.ok(fences.bodies.length>20&&fences.people.length>10)
})
test('what the balloons keep clear in Kentucky is the same after any other place',()=>{
 const c=trails.find(t=>t.land==='bluegrass')!,r=relief(c)!,clear=()=>{setWind(c.land);const keep:{x:number,v:number,r:number}[]=[];planOf(c.land)!.claim!(r,keep,[],false);return keep}
 const first=clear();setWind('shore');assert.deepEqual(clear(),first)
 // And the builder really turns the wind before anybody claims anything.
 const own=readFileSync('web/wild.ts','utf8');assert.ok(own.indexOf('setWind(c.land)')>0&&own.indexOf('setWind(c.land)')<own.indexOf('?.claim?.('))
})
