// The rides behind the numbers of the final on four horses: who is looked for first, that a ride is on
// the horse and has the faults and the time of the board, and what is counted in it.
import assert from 'node:assert/strict'
import {find} from '../../web/career/watch/find'
import {wasm} from '../../tools/riding/round'
import {finalOf,fresh,restored,type Kept} from '../../web/four/final'
import {board,horseIn,next,rides,you} from '../../web/four/rules'
import {advice,filmOf,foundOf,seek,stridesIn,wanted} from '../../web/four/seen'

const q:Kept={...fresh(7,0),tall:130,site:5},mine=[{faults:0,time:52,status:1}],f=finalOf({...q,mine}),me=you(f),all=wanted(f)
assert(all.length&&all.every(s=>s.k!==me),'Your own rounds have a replay already')
assert.equal(horseIn(all[0].round,all[0].k),next(f)!.horse,'First whoever has ridden the horse that comes next')
assert.equal(new Set(all.map(s=>s.k+'/'+s.round)).size,all.length)
for(const s of all)assert(board(f)[s.k][s.round],'Only what has been ridden')

const film=filmOf(q,f,all[0]),h=f.four[next(f)!.horse].horse
assert.deepEqual(film.job.mount,h.mount);assert.equal(film.horse,h.name);assert.equal(film.dress!.horse.name,h.name);assert(!film.job.course.lent)
const got=find(film.job.course,film.job.want,film.job.mount,undefined,film.job.seed,film.job.tries,{core:wasm(),version:film.job.version,ground:film.job.ground})!
assert(got,'Somebody rides it like that');assert.equal(got.ride.result.score,film.job.want.faults);assert(Math.abs(got.ride.result.time*got.stretch-film.job.want.time)<.01)

const t0=performance.now(),his=stridesIn(got.ride,()=>wasm());assert(performance.now()-t0<2000);assert.equal(his.length,film.job.course.g.length);assert(his.filter(Boolean).length>=4,his.join());assert(his.every(n=>!n||n>2&&n<9))
film.job.course.g.forEach((g,i)=>{if(i&&g.num===film.job.course.g[i-1].num)assert.equal(his[i],0,'Not inside a combination')})

// What it says: nothing before it has been found, and then only where you had another number.
const say=(strides:number[])=>{const k={...q,mine:[{...mine[0],strides}]};return advice(k,finalOf(k),()=>wasm())}
assert.equal(say(his),'');await new Promise<void>(done=>seek({...q,mine},f,s=>{if(s.k===all[0].k&&s.round===all[0].round)done()},()=>wasm()))
assert(foundOf({...q,mine},all[0]));const i=his.findIndex(Boolean),other=his.map((n,k)=>k===i?n+(n>7?-1:1):n)
assert.match(say(his),/same strides/);assert.match(say(other),new RegExp(`${his[i]} strides from .* you had ${other[i]}\\.$`))
// The save keeps them, and one that has been tampered with is not read.
const kept=(strides:unknown)=>restored(JSON.stringify({...q,mine:[{...mine[0],strides}]}),fresh(1)).seed
assert.deepEqual(restored(JSON.stringify({...q,mine:[{...mine[0],strides:his}]}),fresh(1)).mine[0].strides,his);assert.equal(kept(his),7);assert.equal(kept([99]),1);assert.equal(kept('x'),1);assert.equal(rides,4)
process.exit(0)
