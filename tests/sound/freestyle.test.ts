// The music of the freestyle: twelve files that are as long as the player thinks, music that
// changes with the horse in a whole ridden test, only from bar line to bar line, and stays with
// him on a slow machine, in a replay and after a pause.
import assert from 'node:assert/strict'
import {readdirSync,statSync} from 'node:fs'
import times from '../../web/music/times.json'
import {Freestyle,bar,bars,then,type Figure} from '../../web/music/freestyle'
import {figure} from '../../web/music/figures'
import {parts,partOf} from '../../web/score'
import {asks,keyed,module31} from '../../tools/riding/dressage'
import {Core} from '../../web/ride/core'
import {court} from '../../web/ride/court'
import {Judge,judgingOf} from '../../web/dressage'
import {dressage} from '../../content/courses'
import {empty} from '../../web/sim'

const files=readdirSync('public/sound/freestyle');assert.equal(files.length,bars.length);assert.equal(parts.length,bars.length)
const bytes=files.reduce((n,f)=>n+statSync('public/sound/freestyle/'+f).size,0);assert.ok(bytes<5.8e6,bytes+' bytes')
const mid=(part:number,left=Infinity):Figure=>({part,left})
// Goes on, goes round, keeps the bar that leads on for the end, and leaves for the next part.
assert.deepEqual(then(1,3,mid(1)),[1,3]);assert.deepEqual(then(1,bars[1]-1,mid(1)),[1,0]);assert.deepEqual(then(1,3,mid(1,3)),[1,bars[1]-1])
assert.deepEqual(then(1,3,mid(1,1)),[2,0]);assert.deepEqual(then(1,3,mid(2)),[2,0]);assert.deepEqual(then(2,1,mid(1,.4)),[2,1]);assert.deepEqual(then(5,2,mid(9)),[9,0])
assert.equal(then(11,bars[11],mid(11)),undefined)

let clock=0
type Node={start_?:number,from?:number,stop_?:number,buffer?:{part:number},playbackRate:any,onended?:()=>void,gain?:any,[k:string]:any}
let made:Node[]=[]
const desk:any={state:'running',sampleRate:48000,get currentTime(){return clock},createGain:()=>({gain:{value:1,list:[] as any[],setValueAtTime(){},linearRampToValueAtTime(){},setTargetAtTime(){},cancelScheduledValues(){}},connect:(o:any)=>o,disconnect(){}}),
 createBufferSource(){const n:Node={playbackRate:{value:1,setTargetAtTime(v:number){n.playbackRate.value=v}},connect:(o:any)=>o,disconnect(){},start(t:number,from:number){n.start_=t;n.from=from;made.push(n)},stop(t:number){n.stop_=t}};return n},
 decodeAudioData:async(b:any)=>b}
const wall=globalThis.setTimeout;(globalThis as any).setTimeout=()=>0
let asked=0;(globalThis as any).fetch=async(u:string)=>{asked++;return {ok:!u.includes('none'),arrayBuffer:async()=>({part:+u.match(/(\d+)\.mp3/)![1]})}}
const settle=()=>new Promise(r=>setImmediate(r))
async function ride(m:Freestyle,from:number,to:number,pace:number,at:Figure,look?:(t:number)=>void){
 for(let t=from;t<to;t+=pace/60){tick(1/60);m.ride(t,at);if(Math.floor(t*60)%30===0)await settle();look?.(t)}
}
// The sound card ends what is to end.
function tick(s:number){clock+=s;for(const n of made)if(n.stop_!==undefined&&n.stop_<clock){n.onended?.();n.stop_=undefined}}
const where=(m:any)=>m.place+(clock-m.at)*m.rate
// Whole tests, ridden with help and with the keys. What does the horse do, and what plays?
for(const [name,hand] of [['asks',asks()],['keys',keyed()]] as const){
 made=[];const core=new Core(module31(),dressage('music','music'),{start:2}),s=core.state,j=new Judge('music',judgingOf(court)),m=new Freestyle(desk,desk.createGain())
 m.load(0);await settle();let right=0,all=0,worst=0,wrong=0,silent=0
 while(!j.done&&!s[29]&&s[0]<120*700){
  const x=empty();hand(s,j,j.m,x,core);core.step(x,e=>{if(e.type===1)j.onStep(e.limb,e.tick,s[10]);if(e.type===13)j.onChange(e.value)});j.update(s,!!(x[5]&8),false,x[6])
  if(s[0]%2||s[25]<0)continue
  tick(1/60);m.ride(s[26],figure(j,s));if(s[0]%60===0)await settle()
  if(j.done)break
  all++;if(m.playing===undefined)silent++;else if(m.playing===partOf(j.index)){right++;wrong=0}else worst=Math.max(worst,++wrong/60)
 }
 const starts=made.map(n=>n.buffer!.part),seen=[...new Set(starts)]
 console.log(`${name}: ${(s[26]).toFixed(0)} s, done ${j.done}, the right part ${(right/all*100).toFixed(1)} % of the time, at most ${worst.toFixed(1)} s away, silent ${(silent/60).toFixed(1)} s, played ${starts.join(' ')}`)
 if(j.done){assert.deepEqual(seen,bars.map((_,i)=>i),'A part was never heard');assert.ok(right/all>.93&&worst<bar+.2&&silent<60)}
 // Every change on a bar line of the test, and so on the beat that the judge hears.
 const t0=clock-s[26];for(const n of made.slice(1)){const b=(n.start_!-t0+.1)/bar;assert.ok(Math.abs(b-Math.round(b))<.02,`A change at bar ${b.toFixed(3)}`)}
 for(const n of made){const b=(n.from!-times.freestyle.margin+.1)/bar;assert.ok(n===made[0]||Math.abs(b-Math.round(b))<1e-6)}
 assert.ok((m as any).data.size<=3,'Too much is unpacked')
 // The chord of the salute rings over the page behind the ride, and an unfinished one goes.
 m.leave();if(j.done)assert.equal(m.playing,11);m.clear();assert.equal(m.playing,undefined);tick(3)
}
{
 // A page over the ride: silent, and then on in the same part where it was.
 made=[];const m=new Freestyle(desk,desk.createGain());await ride(m,40,60,1,mid(1));assert.equal(made.length,1);const from=made[0].from!
 m.clear();assert.equal(m.playing,undefined);tick(9);await ride(m,60,62,1,mid(1));assert.equal(made.length,2);assert.ok(Math.abs(made[1].from!-from-20)<.6,'It began the part again')
 // A machine that is four in a hundred too slow keeps its music, a little lower.
 made=[];await ride(m,62,82,.96,mid(1),t=>assert.ok(t<64||Math.abs(where(m)-t)<.25,`${(where(m)-t).toFixed(2)} s`));assert.equal(made.length,0,'It began again')
 // Winding is silent, and behind it the music is at the new place. So is standing still before the start.
 await ride(m,82,180,6,mid(4));made=[];await ride(m,180,190,3,mid(4));assert.equal(made.length,0);await ride(m,190,192,1,mid(4));assert.deepEqual(made.map(n=>n.buffer!.part),[4])
 m.clear();made=[];for(let i=0;i<90;i++){tick(1/60);m.ride(0,mid(0));await settle()}assert.equal(made.length,0)
}
{const none=new Freestyle(desk,desk.createGain(),'none/');none.ride(0,mid(0));await settle();await settle();await settle();assert.equal(none.ride(.02,mid(0)),false,'Without files the computed notes play')}
globalThis.setTimeout=wall
{const {default:credit}=await import('../../tools/music/credits.mjs' as string);for(const f of files)assert.ok(credit('sound/freestyle/'+f),f)}
console.log(`Freestyle ok, ${bars.length} parts, ${(bytes/1e6).toFixed(2)} MB, ${asked} times asked for`)
