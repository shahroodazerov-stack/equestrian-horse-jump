// The first seconds of a class: the gate swings open and the pair trots in, while the
// card with the name stands there and the voices introduce them. Any aid of the rider
// ends it at once, for then the ride has begun. The loop of the ride asks here for
// the picture, see web/app/loop.ts.
//
// The great classes begin a few seconds earlier, in the lane behind the gate. Somebody with a
// camera walks backwards in front of the two of them. Then it is seen from behind: the hall is
// a light at the end and a hum behind a wall, it grows with every stride, and it opens round
// them as they go through the gate. Then the long lens in the ring has them: he trots out of what
// the place is known for, halts and greets the jury, see opening/greet.ts. In a jump-off he has
// done that already. There it begins with the face of whoever leads, see opening/rival.ts, and
// the lens beside the gate sees them come. Whenever the same course is
// ridden again it begins nearer to the gate.
import {PerspectiveCamera} from 'three'
import {app} from '../app/state'
import {coreOf} from '../riding-core'
import type {Run} from '../run'
import {depart,flightFrame,flying,landed} from '../interface/before-scene'
import {through} from './replay/film'
import type {At} from './replay/stock'
import {ticket} from '../career'
import {twoRounds} from '../show'
import {placeOf,smooth} from '../sound/place'
import {stand} from './away'
import {Greet} from './opening/greet'
import {Soft} from './soft'
import {leader} from './opening/leader'
import {mark} from './opening/mark'
import {RivalShot,invite,lasts as looks,waits} from './opening/rival'
import {RideIn,lasts,meets,porch} from './ride-in'
import {lookOf} from '../wardrobe'
import {mountOf} from '../app/format'
import {moment} from '../people/ride-moments'
import {word as hers} from '../people/cast-lane'
import {atWork} from '../people/crowd-jobs'
import {entryOf} from '../arena/entry'
import {fetchGivers} from '../people/givers'
import {goes} from './scene'
import {gathers} from './opening/ready'
import {air} from './shot'
const eye=new PerspectiveCamera(30,1,.04,1800)
let way:RideIn|undefined,greet:Greet|undefined,lens:At,carry=0
// Whether this class deserves it, and the tick at which the picture went inside.
const great=()=>{const c=app.course;return c.entry?['grandprix','jumpoff','final','championship','nations'].includes(app.disk.career?.state&&ticket(app.disk.career)?.cls.kind||''):!!app.round||!!app.grandPrix||twoRounds(c)}
export const walksOut=()=>great()&&!!app.course.circuit&&(app.course.mode===0||app.course.mode===3)&&!placeOf(app.course).alone
// The second round of the same evening.
const back=()=>!!app.grandPrix||!!app.course.entry&&!!app.disk.career?.state&&!!ticket(app.disk.career)?.stage
// He looks down at the horse, breathes and lifts his eyes to the light while his face is seen,
// and the hand on the neck is seen from behind: the seconds by which that begins earlier.
const looksUp=1.35
let lane=false,hurry=false,still=false,inside=0,greeted=false,far=0,seen=''
// The groom has the bridle on one side of him, so the lens comes from the other one: there the trainer has her last
// word for him, and one sees who says it. 1 is his right.
let by=1
const facing=(c:typeof app.course)=>{const p=atWork(c).find(q=>q.job==='tomek');return p&&p.x>entryOf(c)?-1:1}
// Along the lane, metres of the ring: where he comes into the picture, where the hall is all
// round the lens, and where the lens inside takes over.
const from=-73.5,mouth=-61,cut=-58.2
// Metres more for the long way, and those of them that he is seen from in front. The lens
// before him stays between the drapes: a step further on, Paris shows the bare wall over them.
const longer=16,faces=6.5
// Somebody is called in with the first picture of it, see web/show/feature.ts. On the long way
// the trainer has a word for him before that. `word` begins it and says how many seconds it
// takes, and `waits` is true until he has been called.
// `bell` rings when he has saluted, for a picture that shows it. Without it the bell comes
// with the start line.
export const gate:{call?:()=>void,bell?:()=>void,word?:()=>number|undefined,waits:boolean}={waits:false}
let calls=0,foe:RivalShot|undefined,soft:Soft|undefined
// Whoever leads the jump-off is asked for as soon as the page before the ride is there, and
// made while the ring is loaded. If the body has not come by then, the lane is as always.
// The people of the prize-giving are fetched here as well, a round before anybody needs them.
export const ask=()=>{if(walksOut()&&(!app.view.software||trial.always))void fetchGivers();if(!app.view.software&&walksOut()&&back()&&waits(app.course))invite(leader())}
export function muster(){
 leave();const c=app.course,q=app.opening&&(!app.view.software||trial.always)&&!flying()&&walksOut()&&back()&&seen!==c.id&&waits(c)?leader():undefined
 if(q&&!invite(q))foe=new RivalShot(c,q,lookOf(c.entry?c.entry.mount:mountOf(c,app.horse)).horse.coat,app.run.rec.version)
}
function leave(){if(!foe)return;foe.drop();foe=undefined;app.view.actor.root.visible=true}
const callIn=()=>{gate.waits=false;gate.call?.();gate.call=undefined}
// How long the opening of this ride lasts, in milliseconds. A slow machine keeps the
// still picture that it had: a trot at one picture a second is none.
export function welcome(){
 // From the page before the ride the crane comes down behind him instead. His name is
 // called all the same.
 if(flying()){callIn();return depart()}
 const c=app.course,r=app.run.rec
 way=undefined;greet=undefined;carry=0
 if(app.view.software&&!trial.always||c.mode!==0&&c.mode!==3||!c.circuit){app.view.lend();air('');callIn();return 3600}
 hurry=still=false;lane=walksOut();far=lane&&seen!==c.id&&!foe?longer:0;seen=c.id
 way=new RideIn(coreOf(r.version),c,app.horse,r.version,r.mount,far);lens=lane?meets(c):porch(c);inside=0;greeted=false
 moment(app.view.actor)
 const word=far||foe?gate.word?.():undefined;gate.word=undefined;gate.waits=true;calls=word?(word+.8-(foe?looks:0))*120:0;if(!word)callIn()
 // Her lips move with it, and she stands where the pair is by then.
 hers.at=word?foe?-looks:0:undefined;hers.long=word
 const spot=lane&&!back()?mark(c):undefined;if(spot)greet=new Greet(c,app.horse,r.version,spot,r.mount)
 if(lane){air('alone');by=facing(c)}foe?.plate(true)
 return ((foe?looks:0)+(greet?4.6+greet.lasts:lasts+(lane?1.3:0))+far/3.1)*1000
}
// One picture of it. Nothing for a course on which nobody rides in.
export function entrance(dt:number):{s:Float32Array,run:Run,salute?:number}|undefined{
 if(flying())return flightFrame(dt)
 if(!way)return
 if(greet&&!lane)return bow(greet,dt)
 const w=way;soft??=new Soft(app.view.scene);soft.off()
 if(foe&&foe.time<looks){goes('lane',0);app.view.actor.root.visible=false;return {s:foe.close(Math.min(dt,.1)+trial.skip/120,soft),run:w.run}}
 if(foe){app.view.actor.root.visible=true;foe.plate(false)}
 carry+=Math.min(dt,.1)*120+trial.skip
 for(;carry>=1;carry--)w.tick(e=>{
  if(e.type!==1)return
  const s=w.sample(1),tick=app.run.s[0]
  if(e.v>-58)app.view.land.step(e.u,e.v,s[3],tick,e.limb,e.value,e.impression)
  app.audio.play({...e,tick},app.course,s,app.horse)
 })
 if(gate.waits&&w.ticks>=calls)callIn()
 if(lane)moment(app.view.actor,'lane',w.ticks/120+looksUp)
 const s=w.sample(carry);foe?.stand(Math.min(dt,.1)+trial.skip/120,s)
 const open=smooth(from-far*.6,mouth,s[2])
 if(lane)app.audio.door(open)
 if(!greeted&&s[2]>mouth-1.5){greeted=true;app.audio.greet(app.course,stand.home,Math.round(app.course.limit*7)+app.horse)}
 goes(greeted?greet?'enters':'named':'lane',w.ticks/120)
 if(lane&&s[2]<cut&&!hurry){if(far&&s[2]<from-far+faces)before(s);else behind(s,open);return {s,run:w.run}}
 if(lane){leave();moment(app.view.actor);lane=false;inside=w.ticks;app.audio.door(1);app.view.reset();if(greet){if(gate.waits)callIn();return bow(greet,dt)}air('name')}
 const to:At=[s[1]+.35*Math.sin(s[3]),1.38,-s[2]-.35*Math.cos(s[3])],away=Math.hypot(to[0]-lens[0],to[1]-lens[1],to[2]-lens[2])
 // Wide while the gate opens, and never so near that the picture loses his head.
 const t=Math.min(1,(w.ticks-inside)/120/(inside?3.6:lasts)),half=2.35-.55*t*t*(3-2*t),slim=innerWidth<innerHeight?.8:1
 // The card stands at the lower left, so he is a little to the right of the middle.
 if(slim===1){const x=(to[0]-lens[0])/away,z=(to[2]-lens[2])/away;to[0]+=.4*half*z;to[2]-=.4*half*x}
 through(eye,{at:lens,to,fov:Math.min(40,2*Math.atan(half/slim/away)*180/Math.PI),open:.02},0)
 app.view.lend(eye,{focus:away,aperture:.02*Number(app.cfg.depth),travel:undefined})
 return {s,run:w.run}
}
// The take in the ring. His name comes once one has seen him.
function bow(g:Greet,dt:number){
 const s=g.frame(dt,(e,s)=>{app.view.land.step(e.u,e.v,s[3],app.run.s[0],e.limb,e.value,e.impression);app.audio.play({...e,tick:app.run.s[0]},app.course,s,app.horse)},trial.skip)
 goes(g.stands?'bows':g.time>.6?'named':'enters',(way?.ticks??0)/120+g.time)
 if(g.time>.6)air('name')
 // Nearer to his face the lamp beside the lens opens what the helmet hides.
 soft?.beside(g.mark.lens,[s[1],2.3,-s[2]],.6+1.6*g.near)
 if(g.stands&&!still){still=true;app.audio.bow(Math.round(app.course.limit*7)+app.horse+1)}
 if(g.salute>=0)moment(app.view.actor,'greet',g.salute)
 if(g.over)app.openUntil=1
 return {s,run:g.run}
}
// Their two faces, the horse a little nearer, and the dark that they come from.
function before(s:Float32Array){
 const gone=(s[2]-from+far)/faces,a=s[3],x=Math.sin(a),z=-Math.cos(a),ahead=5.2-.7*gone,side=by*(.75-.3*gone),slim=innerWidth<innerHeight?1.35:1
 const at:At=[s[1]+x*ahead-z*side,1.62,-s[2]+z*ahead+x*side],to:At=[s[1]+x*.7,1.92,-s[2]+z*.7]
 soft?.beside(at,to,1.1,-.7);through(eye,{at,to,fov:30*slim,open:.02},0)
 app.view.lend(eye,{focus:ahead-1.1,aperture:.02*Number(app.cfg.depth),travel:undefined})
}
// Low and close at first, so that he is large against the light, and higher as the hall opens.
function behind(s:Float32Array,open:number){
 const back=3.7+1.5*open,up=1.62+.95*open,a=s[3],x=Math.sin(a),z=-Math.cos(a),ahead=10+8*open,slim=innerWidth<innerHeight?1.25:1
 const at:At=[s[1]-x*back-z*.42*(1-open),up,-s[2]-z*back+x*.42*(1-open)],to:At=[s[1]+x*ahead,2.02+.7*open,-s[2]+z*ahead]
 through(eye,{at,to,fov:(44+8*open)*slim,open:.012},0)
 app.view.lend(eye,{focus:back,aperture:.012*(1-open)*Number(app.cfg.depth),travel:undefined})
}
// Whoever has seen it before goes on with the key that began it: out of the lane into the
// ring, and out of the ring into the saddle.
const skip=()=>{
 if(foe&&foe.time<looks){if(foe.time>.25)foe.time=looks;return}
 if(!way||!app.opening||way.ticks<30)return
 if(greet&&lane)hurry=true;else app.openUntil=1
}
addEventListener('keydown',e=>{if(!e.repeat&&(e.code==='Enter'||e.code==='Space'))skip()})
addEventListener('pointerdown',skip)
export function entered(){
 leave();soft?.off();soft=undefined;app.audio.door(1);air('');goes(undefined);if(gate.waits)callIn()
 // Not when somebody leaves for another page: then it comes with the start line.
 if(!app.opening)gate.bell?.();gate.bell=undefined
 if(landed())return
 // Also when it never came to that: then the page before the ride has lent its own view.
 const rode=!!way;way=greet=undefined;app.view.lend()
 if(rode){moment(app.view.actor);if(!app.opening)gathers()}
}
// For the pictures of a test, on a machine without a graphics card.
// `skip` ticks more go by from one picture to the next.
export const trial={always:false,skip:0}
