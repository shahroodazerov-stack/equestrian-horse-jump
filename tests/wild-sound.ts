import assert from 'node:assert/strict'
import {bed,song,voices,hear,type Bed} from '../web/wild-sound'
import {trails,lands,riverOf} from '../content/country'
import {biomes} from '../web/wild-lands'
// The landscapes make their own sound. Check that it is finite, neither
// clipped nor silent, loops without a jump and follows the horse.
const rate=16000,energy=(x:Float32Array)=>Math.sqrt(x.reduce((e,v)=>e+v*v,0)/x.length)
for(const kind of ['stream','falls','surf','leaves','cicadas','insects'] as Bed[]){
 const x=bed(kind,rate,3),top=x.reduce((m,v)=>Math.max(m,Math.abs(v)),0),e=energy(x)
 assert.ok(x.every(Number.isFinite)&&top<=.98&&e>.02&&e<.2,kind+': '+e+' '+top)
 let step=0;for(let i=1;i<x.length;i++)step=Math.max(step,Math.abs(x[i]-x[i-1]))
 assert.ok(Math.abs(x[0]-x[x.length-1])<=step,kind+' has a seam')
}
let seed=5;const r=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296,birds=new Set(Object.values(voices).flatMap(v=>v.birds))
for(const b of birds)for(let i=0;i<5;i++){const x=song(b,rate,r),top=x.reduce((m,v)=>Math.max(m,Math.abs(v)),0);assert.ok(x.every(Number.isFinite)&&top>.15&&top<=1&&x.length<rate*9&&Math.abs(x[x.length-1])<.02,b+': '+top)}
for(const l of lands){
 const c=trails.find(t=>t.land===l.id)!,v=voices[l.id];assert.ok(v&&v.birds.length&&v.every[1]>v.every[0],l.id)
 const {f,r:river}=riverOf(c)!,at=(x:number,z:number)=>hear(c,[0,x,z,0,8]),far=at(...c.spawn.slice(0,2) as [number,number])
 for(const w of [far.water,far.falls])assert.ok(w>=0&&w<=1);assert.ok(Math.abs(far.waterPan)<=1&&Math.abs(far.fallsPan)<=1)
 if(!l.strand){const p=f.at(0,river.centre(0));assert.ok(at(p[0],p[1]).water>.95,l.id+' is silent in the river')}
 else assert.ok(at(l.a[0],l.strand).water>.9)
 const drop=biomes[l.id].falls
 if(drop){const s=-f.half-drop.back,near=f.at(s+12,river.centre(s));assert.ok(at(near[0],near[1]).falls>.9)}else assert.equal(far.falls,0)
}
console.log('landscape sound: '+birds.size+' birds, 6 beds')
