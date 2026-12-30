// Where music is heard, and in which rides the third beat stands out. Music: the menus (asked for by audio.ts), the way into the ring, the
// prize-giving and the change to the decisive fence. During a round there is none.
import {unpackAssists} from '../../content/ride-events'
import {onRide} from '../app/ride/listen'
import {app,canvas} from '../app/state'
import {showing} from '../show/again'
import {score} from '../show/arrival/play'
import {pieces,setAnthem,trial} from '../show/honour/stage'
import {helpNow} from '../interface/aids'
import {ownBody} from '../ride/core'
import {placeOf} from '../sound/place'
import {onLoad} from '../view/load'
import {figure} from './figures'
import {arrival,hymn as whole,opening,prize,round,rounds} from './pieces'

const inClass=()=>(app.course.mode===0||app.course.mode===3)&&!!(app.course.entry||app.course.circuit||app.round)&&app.lessonAt<0&&!app.rehearsal
// A small show has a clarinet and plucked strings, a big one the horns.
const wanted=()=>placeOf(app.course).size<.62?'opening-small':'opening'
app.audio.figure=()=>figure(app.run?.judge,app.run?.s)
let watching=false,started=false
// From the first picture of the opening to its last. A rider who does not want to wait
// takes the reins, and the music is gone in half a second.
function watch(){
 const songs=app.audio.songs,on=app.screen==='riding'&&app.opening&&(!app.openUntil||performance.now()<app.openUntil)
 if(!on||!songs){watching=false;if(started)songs?.end(.45);started=false;return}
 // In the lane behind the gate it is still. The piece begins seven seconds before the
 // pictures end: the hall opens then, and the last chord leads to the bell.
 if(!started&&app.openUntil&&app.openUntil-performance.now()<7100){
  started=true;const name=wanted(),until=app.openUntil
  void songs.play(name,[opening((until-performance.now())/1000,name)],Infinity,()=>app.opening&&app.screen==='riding'&&performance.now()<until-2500)
 }
 requestAnimationFrame(watch)
}
onRide({
 begin(run){
  if(run.course.id==='music')app.audio.free?.load(0)
  // Only his own legs, and never in a replay. Whoever has the beat hears an even canter.
  app.audio.impacts.teaches=()=>app.run===run&&!run.replaying&&run.version>=ownBody&&!run.judge&&!unpackAssists(helpNow(run)).takeOff
  if(app.lessonAt>=0)setTimeout(()=>{if(app.lessonAt>=0&&app.screen==='riding')void app.audio.songs?.load('opening-small')},2500)
  if(inClass()&&!watching){watching=true;requestAnimationFrame(()=>{if(app.opening)void app.audio.songs?.load(wanted());watch()})}
 },
 // Somebody of this class may be called back in for the prizes in a moment.
 end(ride,run){
  // Nobody claps in the ring at home. A lesson without a fault has the last bars of the clarinet, and
  // they are over before the trainer speaks.
  if(app.lessonAt>=0&&!run.replaying&&ride.result.status===1&&!run.s[27])void app.audio.songs?.play('opening-small',[opening(3,'opening-small')],Infinity,()=>app.lastResult===ride&&app.screen==='away')
  void app.audio.songs?.load('sting');if(inClass())void app.audio.songs?.load('prize')
 }
})
// The pictures of the ceremony begin when all three horses are there, and the music
// with them. Whoever goes on early takes it along, but its last chord may ring.
const ceremony=(seconds:number)=>{
 const {parts,last}=prize(seconds);let over=false
 const begin=()=>{
  if(over)return
  if(trial.state?.at){void app.audio.songs?.play('prize',parts,last,()=>!over);void app.audio.songs?.load('hymn');void app.audio.songs?.load('lap');return}
  requestAnimationFrame(begin)
 }
 requestAnimationFrame(begin)
 return ()=>{over=true;app.audio.songs?.end(.9,true)}
}
// Two pieces for whoever films the end of a class. The hymn honours the winner, and the
// stand keeps quiet for it. It gives back how many seconds it takes.
export function hymn():number{
 const long=whole[0].long
 app.audio.dismiss(.8);app.audio.still(long-2);void app.audio.songs?.play('hymn',whole,long-3.5);void app.audio.songs?.load('lap')
 return long
}
// The lap goes round for as long as somebody rides it, and the stand claps with it for
// the first minute. What comes back ends it with the next bar and its last chord.
export function lapMusic():()=>void{
 const songs=app.audio.songs,course=app.course;let over=false,hands:(()=>void)|undefined
 void songs?.play('lap',rounds(360),Infinity,()=>!over).then(()=>{
  if(over||songs.playing!=='lap')return
  hands=app.audio.inTime(course,round.bar/4,Math.round(60/round.bar)*4,Math.round(course.limit),songs.began!+round.lead+round.bar)
 })
 // They clap for him once more as he leaves, all at once and not in time.
 return ()=>{if(over)return;over=true;hands?.();songs?.close();setTimeout(()=>{if(songs?.playing==='lap')app.audio.greet(course,true,Math.round(course.limit)+1)},1300)}
}
// Somebody opens a show for the first time and the arena has the picture to itself. The
// last of the marks is the second at which the letters come, and the last chord with them.
// What comes back stops it, for whoever presses a key.
export function arrivalMusic(marks:readonly number[]):()=>void{
 const songs=app.audio.songs;let over=false
 void songs?.play('arrival',arrival(marks.at(-1)),marks.at(-1),()=>!over);void songs?.load('menu')
 return ()=>{if(over)return;over=true;if(songs?.playing==='arrival')songs.end(.8,true)}
}
// A plate comes before a replay (web/show/replay/wipe.ts), and three notes of the harp go
// with it. The third falls where it gets small.
const crossing=(list:MutationRecord[])=>{
 if((app.screen==='replay'||app.screen==='away'&&!showing())&&list.some(m=>[...m.addedNodes].some(n=>(n as HTMLElement).id==='wipe')))void app.audio.songs?.play('sting',[{at:0,from:0,long:1.5}],0)
}
// While the files load only the lists of the game may be filled, see docs/threads.md.
onLoad(async()=>{setAnthem(ceremony);pieces.hymn=hymn;pieces.lap=lapMusic;score.play=arrivalMusic;score.place=c=>app.audio.arrive(c);new MutationObserver(crossing).observe(canvas.parentElement!,{childList:true})})
