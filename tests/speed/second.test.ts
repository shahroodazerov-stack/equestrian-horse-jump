// The second core: what it gives back is what the page would have made itself, and a place gets
// built whether it answers, answers late, fails or isn't there.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {setImmediate as turn} from 'node:timers/promises'
type Message={data:unknown}
const inside:{onmessage?:(e:Message)=>void,postMessage?:(m:unknown,give:Transferable[])=>void}={}
let mode:'works'|'fails'|'silent'='works',made=0
// Everything passes through a copy, as between two cores, and the answer comes later.
class Fake{
 onmessage?:(e:Message)=>void;onerror?:(e:{preventDefault():void})=>void
 constructor(){made++}
 postMessage(m:unknown){const copy=structuredClone(m);if(mode!=='silent')setImmediate(()=>{if(mode==='fails')return this.onerror?.({preventDefault(){}});inside.postMessage=(a,give)=>{const data=structuredClone(a,{transfer:give});setImmediate(()=>this.onmessage?.({data}))};inside.onmessage!({data:copy})})}
 terminate(){}
}
Object.assign(globalThis,{self:inside,Worker:Fake})
await import('../../web/view/second-core')
const {later,aside,second,firstOf:first}=await import('../../web/view/second'),{whole}=await import('../../web/view/parts')
const {groundOf,paintGround}=await import('../../web/soil-paint'),{castLight,castsLight}=await import('../../web/mast'),{weather}=await import('../../web/home/sand')
const {coursesAt,visit}=await import('../../content/circuit'),{illumination}=await import('../../web/venue/illumination')
async function patient<T>(work:Generator<undefined,T,undefined>){for(let n=0;;n++){const q=work.next();if(q.done)return {value:q.value,n};assert.ok(n<1e5);await turn()}}
let own=0
for(const [site,sand,cast] of [[5,true,true],[0,false,false],[4,true,false]] as const){
 const c=visit(coursesAt(site)[1],site,0,sand);castLight(cast);weather.wet=.2
 const ask=groundOf(c,true,illumination(c).sun),here=whole(paintGround(ask)),first=later('ground',ask)
 // The page goes on meanwhile and builds something else in another light: the answer is for what was asked.
 castLight(!cast);weather.wet=.9
 const got=await patient(first.or(function*(){own++;return yield* paintGround(ask)}))
 assert.deepEqual(got.value.data,here.data,'the ground of ring '+site);assert.deepEqual(got.value.prior,here.prior)
 castLight(cast);weather.wet=.2
 assert.equal(castsLight(),cast)
}
assert.equal(own,0,'the second core did it');assert.equal(made,Math.max(1,Math.min(3,navigator.hardwareConcurrency>>1)),'they are called once')
// The hair of the people of the prize-giving, also after their clothes have been hemmed.
{
 const {unpackCast}=await import('../../web/people/cast-pack'),{combed,grown,manes,scalp}=await import('../../web/people/cast-strands'),{hems}=await import('../../web/people/cast-hem')
 const open=async()=>{const b=readFileSync(new URL('../../public/crowd/cast.bin',import.meta.url));return unpackCast(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength) as ArrayBuffer)}
 let n=0
 for(const [i,p] of (await open()).entries()){
  if(!manes[p.who])continue
  const {who,points,position,normal,uv,skin,full}=p;let got:ReturnType<typeof combed>|undefined
  aside('hair',{who,points,position,normal,uv,skin,full},a=>{got=a});for(let k=0;k<99&&!got;k++)await turn()
  const q=(await open())[i];hems(q);scalp(q,manes[who]);const want=grown(q,manes[who])
  assert.deepEqual(new Uint8Array(got!.file),new Uint8Array(want.file),who);assert.deepEqual([got!.head,got!.neck],[want.head,want.neck])
  for(let k=0;k<points;k++)if(q.skin[k*8+3]===1)assert.equal(got!.under[k],q.normal[k*4+3])
  n++
 }
 assert.ok(n>1)
}
const c=visit(coursesAt(5)[0],5,0,true),ask=groundOf(c,true,illumination(c).sun)
const alone=()=>{own=0;return function*(){own++;return yield* paintGround(ask)}}
// Somebody presses start: nobody waits.
mode='silent';let mine=alone();assert.ok(whole(later('ground',ask).or(mine)).data.length);assert.equal(own,1)
// It breaks, and stays away.
mode='fails';mine=alone();const q=later('ground',ask);assert.ok((await patient(q.or(mine))).value.data.length);assert.equal(own,1)
assert.equal(second(),undefined);mine=alone();assert.equal((await patient(later('ground',ask).or(mine))).n>0,true);assert.equal(own,1)
console.log('second core: ok')

// A picture waits for what the builder stands and waits for.
const firstOf=(...j:string[])=>first(j.map(job=>({job})))
assert.equal(firstOf('squeeze','squeeze','ground','hair'),2);assert.equal(firstOf('hair','squeeze','ground'),0);assert.equal(firstOf('squeeze','squeeze'),0)
