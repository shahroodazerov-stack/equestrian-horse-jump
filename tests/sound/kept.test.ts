import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Kept,lasts,play} from '../../web/sound/pack'
import {packThere} from '../../web/sound/packing'
import {Engine,setEngine} from '../../web/engine/engine'
const core=new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm')))
const back=(p:Float32Array)=>{const k=new Kept(p,32000,-20),o=new Float32Array(p.length);k.read(o);return o}
for(const [e,how] of [[undefined,'script'],[core,'engine']] as const){
test('What sixteen bits say comes back bit for bit, loud and quiet: '+how,()=>{
 setEngine(e)
 for(const top of [32767,20000,900,3]){
  const p=Float32Array.from({length:5000},(_,i)=>(Math.round(top*Math.sin(i*.37))+0)/32768);p[7]=top/32768
  assert.deepEqual(back(p),p)
 }
 const low=new Float32Array([-1,0,.5]);assert.deepEqual(back(low),low)
})
test('Finer numbers lose less than a 32,000th of the loudest, and nothing is cut off: '+how,()=>{
 setEngine(e)
 for(const top of [1.31,1,.02,.0004]){
  const p=Float32Array.from({length:5000},(_,i)=>top*Math.sin(i*.011)),q=back(p)
  let worst=0;for(let i=0;i<p.length;i++)worst=Math.max(worst,Math.abs(p[i]-q[i]))
  assert.ok(worst<=top/32000,top+': '+worst)
 }
 assert.deepEqual(back(new Float32Array(9)),new Float32Array(9))
})
}
test('With a loss the noise stays far below the sound, and a long take in several pieces is whole',()=>{
 setEngine(core)
 const p=Float32Array.from({length:150123},(_,i)=>(.3*Math.sin(i*.04)+.1*Math.sin(i*1.7+Math.sin(i*.3)))*(.3+.3*Math.sin(i*.0004)))
 const k=new Kept(p,32000,-20,54),q=new Float32Array(p.length);k.read(q)
 for(let b=0;b+512<=p.length;b+=512){let s=0,n=0;for(let i=b;i<b+512;i++){s+=p[i]**2;n+=(p[i]-q[i])**2}assert.ok(n<=s*10**-5.2+512*4e-10,b+': '+10*Math.log10(n/s))}
 assert.notEqual(q[p.length-1],0)
 setEngine(undefined)
})
test('A source waits for a long take, begins where it would be by then, and may be told to stop before',async()=>{
 const own=globalThis as Record<string,unknown>,before=own.AudioBuffer;let made=0
 own.AudioBuffer=class{data:Float32Array;duration:number;constructor(o:{length:number,sampleRate:number}){made++;this.data=new Float32Array(o.length);this.duration=o.length/o.sampleRate}getChannelData(){return this.data}}
 class Source{
  buffer?:{data:Float32Array};said:string[]=[];loop=false;onended:unknown;playbackRate={value:2};constructor(readonly context:{currentTime:number}){}
  start(...a:number[]){assert.ok(this.buffer);this.said.push('start '+a.join())}
  stop(t=0){assert.ok(this.said.length,'told to stop before it began');this.said.push('stop '+t)}
 }
 const put=(k:Kept,s:Source,...a:number[])=>play(k,s as unknown as AudioBufferSourceNode,...a)
 try{
  setEngine(core)
  const wave=(n:number)=>Float32Array.from({length:n},(_,i)=>.4*Math.sin(i*.03)*Math.sin(i*.0007)),p=wave(480_000),k=new Kept(p,24000,-20,54),whole=new Float32Array(p.length);k.read(whole)
  const clock={currentTime:5},n=()=>new Source(clock),soon=n(),late=n(),part=n(),loop=n(),gone=n(),over=n(),short=n(),file=new Source({currentTime:0,startRendering(){}} as {currentTime:number});loop.loop=true
  assert.equal(lasts(k),20);put(k,soon,9,1);put(k,late,5,1);put(k,part,5,1,3);put(k,loop,5,19.5);put(k,gone,5);gone.stop(5.1);soon.stop(12);let ended=0;for(const s of [gone,over])s.onended=()=>ended++;put(k,over,5,0,.4)
  assert.equal(late.said.length,0);k.read(new Float32Array(p.length))
  // Another take is unpacked in between, piece by piece as well.
  const other=new Kept(wave(100_000).map(v=>-v),24000,-20),c=n();put(other,c,6);const straight=new Float32Array(100_000);other.read(straight);clock.currentTime=5.25
  for(let i=0;i<400&&!(late.buffer&&c.buffer);i++)await new Promise(ok=>setTimeout(ok,2))
  assert.deepEqual(late.buffer!.data,whole);assert.equal(soon.buffer,late.buffer);assert.deepEqual(c.buffer!.data,straight);assert.equal(made,2)
  assert.deepEqual([soon,late,part,loop,gone,over,c].map(s=>s.said),[['start 9,1','stop 12'],['start 5.25,1.5'],['start 5.25,1.5,2.5'],['start 5.25,20'],[],[],['start 6,0']]);assert.equal(ended,2)
  put(new Kept(wave(60_000),24000,-20),file,1);assert.deepEqual(file.said,['start 1,0'])
  put(new Kept(wave(9000),24000,-20),short,6);assert.deepEqual(short.said,['start 6,0'])
  // A footfall that was due half a second before the sound card began: a time below nought would be an error.
  const early=new Source({currentTime:0,startRendering(){}} as {currentTime:number});put(new Kept(wave(9000),24000,-20),early,-.495);assert.deepEqual(early.said,['start 0,0'])
 }finally{own.AudioBuffer=before;setEngine(undefined)}
})
test('What another core has packed is the same to the bit',()=>{
 setEngine(core)
 const pcm=Float32Array.from({length:120_000},(_,i)=>.7*Math.sin(i*.021)*Math.sin(i*.0003)),takes=[[0,40_000],[40_000,900],[50_000,70_000]] as const
 for(const quiet of [0,54])for(const [i,packed] of packThere({pcm,takes,quiet}).entries()){
  const [from,n]=takes[i],a=new Float32Array(n),b=new Float32Array(n);new Kept(pcm.subarray(from,from+n),32000,-20,quiet).read(a);new Kept(packed,32000,-20,quiet).read(b)
  assert.deepEqual(b,a)
 }
 setEngine(undefined)
})
