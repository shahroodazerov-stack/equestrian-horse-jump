// The picture behind the page after a ride: the arena goes on, and the pair
// comes back to a walk on a long rein. The pictures keep them in the part that
// the letters leave free, and change every ten seconds or when a fence or a tree
// would come between: web/show/finish/walk.ts. Where he goes: web/show/finish/stroll.ts.
import {PerspectiveCamera} from 'three'
import {Happens} from '../../content/ride-events'
import {canDraw,discardDraw} from '../app/preview'
import {onRide} from '../app/ride/listen'
import {app,motion} from '../app/state'
import {heaveOf,palmOf,puffOf} from '../horse/reactions'
import {firstView} from '../present'
import type {Run} from '../run'
import {besides,gone,shownBeside} from '../show/duel/play'
import {Stroll} from '../show/finish/stroll'
import {next,seat,type Place,type Shown} from '../show/finish/walk'
import {meets,parted} from '../people/cast-lane'
import {moment} from '../people/ride-moments'
import {through} from '../show/replay/film'
import {Soft} from '../show/soft'
import {sight} from '../show/replay/shots'
import type {At} from '../show/replay/stock'
import {ui} from '../ui'
import {numeral} from './numeral'
const {sin,cos,hypot,atan,exp,PI}=Math
type Walk={run:Run,goes:Stroll,carry:number,yaw:number,shown?:Shown,since:number,drawn:number,soft:Soft,rank?:ReturnType<typeof numeral>}
let w:Walk|undefined
const eye=new PerspectiveCamera(27,1,.04,1800)
const inRing=()=>(app.course.mode===0||app.course.mode===3)&&!app.course.land
export const walking=()=>!!w
// False where there is no ring to walk in, or no rider on the horse.
export function walkOn():boolean{
 const run=app.run,r=app.lastResult
 if(w&&w.run===run)return true
 stop()
 if(!run||run.rec.id!==r.id||!run.finished||!inRing()||r.result.status===8||run.version<5)return false
 if(run.rec===r)run.rec={...r,steps:[],marks:[],events:r.events.slice(),result:{...r.result}}
 run.replaying=false;run.follow=true
 w={run,goes:new Stroll(run),carry:0,yaw:run.s[3],since:0,drawn:0,soft:new Soft(app.view.scene)}
 motion.reset()
 // The groom sets out for where the pair would have gone. Whoever turns to the page before he is there goes
 // another way, and he would end up on one knee under the horse: so he stays at the gate, from this cut on.
 const end=run.rec.events.find(e=>e.type===Happens.Finish)
 parted.on=!!end&&run.s[0]-end.tick<meets*120
 return true
}
export function stop(){
 if(!w)return
 parted.on=false;w.goes.over=true;w.soft.off();w.rank?.off();moment(app.view.actor);w=undefined;app.view.lend();gone()
}
// The place he has ridden to stands behind him, taller than horse and rider: numeral.ts.
export function towers(rank:string){
 if(!w||w.rank?.text===rank)return
 w.rank?.off();w.rank=rank&&!app.view.software?numeral(app.view.scene,rank):undefined
}
// One hears him, too: his feet, the leather, and how his breath gets longer.
function tick(q:Walk){
 const {run}=q,{s}=run,c=app.course
 q.goes.tick(e=>{if(e.type!==1)return;app.view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression);app.audio.play(e,c,s,app.horse)},setTimeout);besides(run)
 app.audio.impacts.step(c,s,run.rails)
}
// Where the pair stands: beside the letters, or above them in a tall window.
const place=()=>innerWidth/innerHeight<1.1?{x:.5,y:.26,much:1.87}:{x:.745,y:.5,much:1}
export function walkFrame(now:number,dt:number){
 const q=w;if(!q||document.hidden)return
 const {run}=q,s=run.s
 // The processor alone would have no time for the page. It shows the first pictures.
 if(app.view.software&&q.drawn>3||app.cfg.reduced&&q.drawn)return
 app.audio.impacts.listen(app.view.listener())
 const step=Math.min(dt,.1);q.carry+=app.cfg.reduced?0:step*120
 for(;q.carry>=1;q.carry--){if(q.carry<2)motion.previous.set(s);tick(q)}
 app.audio.impacts.blows(s,puffOf(app.view.actor),heaveOf(app.view.actor));app.audio.impacts.pats(s,palmOf(app.view.actor));app.audio.flush(s[0],app.course)
 if(!canDraw())return
 discardDraw()
 const at=motion.sample(s,q.carry,run.rec.version),turn=Math.atan2(sin(at[3]-q.yaw),cos(at[3]-q.yaw)),c=app.course
 q.yaw+=turn*(q.drawn?1-exp(-step*1.1):1);q.since+=step
 const here:Place=[at[1],at[2],q.yaw],lens=(n:Shown)=>n.at??seat(here,n.seat!,at[33]),cut=next(c,q.shown,q.since,here,q.shown&&lens(q.shown),()=>q.goes.path)
 if(cut){q.shown=cut;q.since=0;q.soft.off();app.view.reset()}
 const n=q.shown!,{view}=n,room=place(),from=lens(n),to=seat(here,view.to,at[33]),away=hypot(from[0]-to[0],from[1]-to[1],from[2]-to[2])
 // He greets the stand when the round was good, and in his face there is a little light.
 const {does}=view,glad=run.rec.result.status===1&&!run.rec.result.score;moment(app.view.actor,does==='stand'&&!glad?undefined:does,q.since-.8,{nth:n.n,side:1})
 if(view.name==='face')q.soft.beside(from,to,2.4)
 through(eye,{at:from,to,fov:2*atan(view.span*room.much/2/away)*180/PI,open:view.open},0)
 eye.setViewOffset(innerWidth,innerHeight,(.5-room.x)*innerWidth,(.5-room.y)*innerHeight,innerWidth,innerHeight);eye.updateProjectionMatrix()
 app.view.lend(eye,{focus:away,aperture:view.open*Number(app.cfg.depth),travel:undefined})
 shownBeside(at)
 if(q.rank){q.rank.stand(eye,away,innerWidth/innerHeight<1.1?{x:.5,y:.2,high:.3,wide:.8}:{x:.75,y:.345,high:.55,wide:.4});if(q.drawn>1)ui.querySelector('.after.rank')?.classList.add('towers')}
 app.view.draw(at,dt,at[0]/120,3,app.cfg.reduced,app.cfg.dist,app.cfg.fov,0,0,run.sinceTouchdown(at),false,false,run.prepared,run.leanAt(at),run.lookAt(at),run.rec.version,run.travelAt(at),run.shoesAt(at),run.rails)
 q.drawn++;app.lastView=now
 if(app.view.software)app.pendingDraw=firstView(app.view.r)
}
// The camera is given back as soon as another page or a new ride stands there.
onRide({begin:stop})
new MutationObserver(()=>{if(app.screen!=='results')stop()}).observe(ui,{childList:true})
