// The public hears the ride. It asks which ride a state belongs to and reads the
// events that ride has kept, so live, in a replay, in slow motion and after a step
// back the stand knows the same things at the same tick.
import type {RideEvent} from '../sim'
import type {Run} from '../run'
import {prizes,told,type Told} from './crowd-mood'
import {near} from './crowd-near'
import {ranked} from './ride-home'
import {scene} from '../show/scene'
import {presetOf} from '../view/presets'
import './cast-lane' // Tomek and Hanneke before the ride and after it
import './cast-passers' // The people of the show in the lane, who make room

// The test pictures (tools/shoot) load this file without the menus of the game,
// where the state of the app would not load. A study answers for itself.
let game:typeof import('../app/state')|undefined
let honour:typeof import('../show/honour/stage')|undefined
if(typeof document!=='undefined'&&document.getElementById('arena')){void import('../app/state').then(m=>{game=m});void import('../show/honour/stage').then(m=>{honour=m})}
function rideOf(s:Float32Array):Run|undefined{
 if(!game)return
 const {app,motion}=game
 if(app.reel?.run.s===s)return app.reel.run
 return app.run&&(app.run.s===s||motion.display===s&&app.screen!=='boot')?app.run:undefined
}
// An event on the flat does not say where. The nearest hoof mark before it does.
const places=new WeakMap<RideEvent,readonly [number,number]>()
const placeIn=(run:Run)=>(e:RideEvent)=>{
 let at=places.get(e);if(at)return at
 let last=-1;run.restoreFooting(m=>{if(m.tick<=e.tick&&m.tick>=last){last=m.tick;at=[m.x,m.v]}})
 if(at)places.set(e,at)
 return at
}
export const tellOf=(run:Run):Told=>({events:run.rec.events,version:run.version,saluted:scene.saluted&&run===game?.app.run,at:placeIn(run)})
// Whoever was clear and too slow knows it on the way home, once the class is decided.
ranked.of=()=>{const {screen,outcome}=game?.app??{};return screen==='results'&&outcome&&!outcome.waiting?outcome.place:undefined}
told.of=s=>{const run=rideOf(s);return run&&tellOf(run)}
// The pair on its way in is a ride of its own, which has trotted for 420 ticks before it is
// seen (web/show/ride-in.ts). What the picture is about just then the show writes down in
// web/show/scene.ts: in the lane nobody sees him yet, and at the hymn nobody claps.
const trotted=420
told.scene=s=>{
 if(!game)return
 const {app,motion}=game,{part,age,seen,greeted}=scene
 if(app.screen==='honour'){const now=honour?.trial.state;return now&&{what:'prizes',age:now.at,wins:now.wins,quiet:part==='hymn',lap:part==='lap'?age:-1,claps:part==='lap'?inTime(app.audio,age):undefined,greeted:part==='lap'?greeted:undefined}}
 if(app.screen==='riding'&&app.opening&&app.run&&!app.run.s[0]&&app.run.s!==s&&motion.display!==s&&s[0]>=trotted){const since=Math.min(seen,(s[0]-trotted)/120);return {what:'arrives',age:since,sees:since,named:part==='named'?age:part==='enters'?0:undefined,bows:part==='bows'?age:undefined}}
}
// The claps of the lap by the clock of the sound. Before the music has begun nobody claps in time yet, and if it
// never comes they begin by themselves.
const alone=9,inTime=(audio:{a?:{state:string},claps?:number},age:number)=>audio.a?.state==='running'?audio.claps??(age-alone)/prizes.beat:undefined
// How many of the public the present setting wants as figures. It may change while a venue stands.
const crews={performance:0,balanced:200,cinematic:500}
const preset=()=>game?.app.view?presetOf(game.app.cfg.quality,!!game.app.view.software).name:''
near.wanted=()=>crews[preset() as keyof typeof crews]??500
near.finest=()=>['','cinematic'].includes(preset())?20:0
