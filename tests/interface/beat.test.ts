// The two bars beside the horse: whoever presses when they meet is right, whoever presses
// before or after it sees which of the two it was, and they go once he has it.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {packAssists,presets} from '../../content/ride-events'
import {neutral} from '../../content/horse'
import {Beat,of,type Hit} from '../../web/interface/beat'
import {firstNight,nightAids} from '../../web/interface/first-class'
import {coreFile,newest} from '../../web/riding-core'
import {Run} from '../../web/run'
import {sampleGround} from '../../tools/riding/sample'
const c=firstNight(),version=newest(0),wasm=new WebAssembly.Module(readFileSync(new URL('../../public/'+coreFile(version),import.meta.url))),help=packAssists({...presets[0],...nightAids} as typeof presets[0])
// `off`: how many seconds beside the moment in which the bars meet he presses.  An eighth of a second is still at the edge of together.
function ride(off:number,known=false,seconds=26){
 const run=new Run(wasm,c,0,help,0,0,undefined,{version,mount:neutral,ground:sampleGround(c)}),beat=new Beat(run.version,known),hits:Record<Hit,number>={met:0,soon:0,late:0}
 run.follow=true;let from=-9,due=Infinity,was=1,shown:unknown,seen=0,frames=0,change=-1,own=0
 while(run.s[0]<120*seconds&&!run.finished){
  const t=run.s[0]/120,canters=run.s[5]>=3,bars=run.s[0]%2?undefined:beat.look(run.s)
  if(!(run.s[0]%2)){
   if(bars){seen++;if(bars.own)own++;assert.ok(bars.apart<=1&&bars.apart>=-1)}
   // After a stop there are no bars: then the way back to the fence comes first.
   if(canters&&run.s[6]>=3&&run.s[19]<0&&!run.s[28]&&!run.s[29])frames++
   if(bars?.still&&!shown)hits[bars.hit!]++
   shown=bars?.still
   // He sees them come and is ahead of it, as one is with any beat.
   if(bars&&!bars.still&&was>.5&&bars.apart<=.5)due=t+Math.max(0,bars.apart)*.68/run.s[10]+off
   if(bars&&!bars.still)was=bars.apart
   if(beat.known!==known&&change<0)change=t
  }
  if(!canters&&t-from>.6||t>=due){from=t;due=Infinity}
  const leg=t-from<.1?1:0
  run.step([0,0,0,0,0,0,help,0,leg,leg] as unknown as Parameters<Run['step']>[0])
 }
 return {hits,change,seen,frames,own}
}
const right=ride(0),soon=ride(-.17),late=ride(.16),lost=ride(-.17,true)
console.log('Beat:',JSON.stringify({right,soon,late,lost}))
const all=(h:Record<Hit,number>)=>h.met+h.soon+h.late
assert.ok(right.hits.met>=of&&right.hits.met/all(right.hits)>.85,'Together is right')
assert.ok(right.own>.4*right.frames&&soon.own<.15*soon.frames&&late.own<.15*late.frames,'After three good ones the horse gives the beat, and never to who is off it')
assert.ok(right.change>0,'Eight of ten, and he has it')
assert.ok(soon.hits.soon>soon.hits.met&&soon.hits.soon>3*soon.hits.late,'Apart is too soon');assert.equal(soon.change,-1)
assert.ok(late.hits.late>late.hits.met&&late.hits.late>2*late.hits.soon,'Past each other is too late');assert.equal(late.change,-1)
assert.ok(lost.change>0,'Who has lost it gets them back')
assert.ok(right.seen>=.95*right.frames,'In every stride of the canter')
{// He has the beat, the bars are gone, and he stops: before the canter has died away they are there again.
 const run=new Run(wasm,c,0,help,0,0,undefined,{version,mount:neutral}),beat=new Beat(run.version,true);run.follow=true;let stops=-1,back=-1,was=0,rode=0
 while(run.s[0]<120*40&&!run.finished&&back<0){
  const s=run.s,t=s[0]/120,q=s[7]%1;beat.look(s)
  if(s[6]>=3&&s[4]>5.5&&s[19]<0&&stops<0&&++rode>120*6)stops=t
  if(stops<0)assert(beat.known,'Gone from him while he rides on the beat at '+t.toFixed(1))
  else if(!beat.known)back=t
  const leg=stops<0&&(s[6]<3?s[0]%60<30:q>.45&&q<.62)?1:0
  run.step([0,0,0,0,0,0,help,0,leg,leg] as unknown as Parameters<Run['step']>[0]);was=s[4]
 }
 console.log('Without a leg from',stops.toFixed(1),'bars again at',back.toFixed(1),'at',was.toFixed(1),'m/s')
 // This horse goes on by himself for a good while, and as long as he does nobody says anything.
 assert(back>stops+1&&was>4,'Nobody helps him')
}
