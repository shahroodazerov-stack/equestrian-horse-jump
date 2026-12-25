// The music of the freestyle: it is cut where the parts of the test begin, every note of it is
// heard at its place, and it stays with the horse on a slow machine, in a replay and after a pause.
import assert from 'node:assert/strict'
import {readdirSync,statSync} from 'node:fs'
import times from '../../web/music/times.json'
import {Freestyle,begins,ends,partAt} from '../../web/music/freestyle'
import {phrase} from '../../web/score'

const files=readdirSync('public/sound/freestyle');assert.equal(files.length,begins.length)
const bytes=files.reduce((n,f)=>n+statSync('public/sound/freestyle/'+f).size,0);assert.ok(bytes<5.2e6,bytes+' bytes')
// Where the page says that another part begins, the music does so too.
for(let bar=1,n=0;bar<137;bar++)if(phrase(bar*4).part!==phrase(bar*4-1).part){n++;assert.equal(begins[n],bar*2.5)}
assert.equal(partAt(0),0);assert.equal(partAt(400),9);assert.equal(partAt(begins[3]-.2),2);assert.equal(partAt(begins[3]),3)

let clock=0
type Node={start_?:number,from?:number,stop_?:number,buffer?:{part:number},playbackRate:any,onended?:()=>void,gain?:any,[k:string]:any}
let made:Node[]=[]
const desk:any={state:'running',sampleRate:48000,get currentTime(){return clock},createGain:()=>({gain:{value:1,list:[] as any[],setValueAtTime(){},linearRampToValueAtTime(){},setTargetAtTime(){},cancelScheduledValues(){}},connect:(o:any)=>o,disconnect(){}}),
 createBufferSource(){const n:Node={playbackRate:{value:1,setTargetAtTime(v:number){n.playbackRate.value=v}},connect:(o:any)=>o,disconnect(){},start(t:number,from:number){n.start_=t;n.from=from;made.push(n)},stop(t:number){n.stop_=t}};return n},
 decodeAudioData:async(b:any)=>b}
const wall=globalThis.setTimeout;(globalThis as any).setTimeout=()=>0
let asked=0;(globalThis as any).fetch=async(u:string)=>{asked++;return {ok:!u.includes('none'),arrayBuffer:async()=>({part:+u.match(/(\d+)\.mp3/)![1]})}}
const settle=()=>new Promise(r=>setImmediate(r))
// `pace` is how fast the ride goes for the clock on the wall.
async function ride(m:Freestyle,from:number,to:number,pace:number,look?:(t:number)=>void){
 for(let t=from;t<to;t+=pace/60){clock+=1/60;m.ride(t);for(const n of made)if(n.stop_!==undefined&&n.stop_<clock){n.onended?.();n.stop_=undefined}await settle();look?.(t)}
}
const where=(m:any)=>m.place+(clock-m.at)*m.rate
{
 // The whole test at its own pace: ten stretches, each once, each on its bar.
 const m=new Freestyle(desk,desk.createGain()),t0=clock;await ride(m,0,begins[2]+1,1);await ride(m,begins[2]+1,begins[2]+2,1)
 assert.deepEqual(made.map(n=>n.buffer!.part),[0,1,2])
 for(const n of made.slice(1)){const heard=n.from!-times.freestyle.margin+begins[n.buffer!.part];assert.ok(Math.abs(n.start_!-t0-heard)<.06,`part ${n.buffer!.part} is ${(n.start_!-t0-heard).toFixed(3)} s away`)}
 // Halt the pictures: a page over the ride.
 m.clear();assert.equal(m.playing,undefined);clock+=9;made=[];await ride(m,begins[2]+2,begins[2]+4,1);assert.deepEqual(made.map(n=>n.buffer!.part),[2])
 // A machine that is four in a hundred too slow keeps its music, a little lower.
 made=[];await ride(m,begins[2]+4,begins[2]+24,.96,t=>assert.ok(t<begins[2]+6||Math.abs(where(m)-t)<.25,`${(where(m)-t).toFixed(2)} s`));assert.equal(made.length,0,'It began again')
 // Winding is silent, and behind it the music is at the new place.
 await ride(m,begins[2]+24,begins[7],6);made=[];await ride(m,begins[7],begins[7]+2,3);assert.equal(made.length,0);await ride(m,begins[7]+3,begins[7]+5,1);assert.deepEqual(made.map(n=>n.buffer!.part),[7])
 assert.ok((m as any).data.size<=2,'Too much is unpacked')
 // To the salute, and away.
 made=[];await ride(m,begins[9]-3,ends+2,1);assert.deepEqual(made.map(n=>n.buffer!.part),[8,9]);assert.equal(m.playing,undefined);m.leave()
}
{const none=new Freestyle(desk,desk.createGain(),'none/');none.ride(0);await settle();await settle();await settle();assert.equal(none.ride(.02),false,'Without files the computed notes play')}
globalThis.setTimeout=wall
{const {default:credit}=await import('../../tools/music/credits.mjs' as string);for(const f of files)assert.ok(credit('sound/freestyle/'+f),f)}
console.log(`Freestyle ok, ${begins.length} parts, ${(bytes/1e6).toFixed(2)} MB, ${asked} times asked for`)
