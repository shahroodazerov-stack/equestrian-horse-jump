// The picture behind the page after a ride: the arena goes on, and the pair
// comes back to a walk on a long rein. The pictures keep them in the part that
// the letters leave free, and change every ten seconds or when a fence or a tree
// would come between: web/show/finish/walk.ts. The ride itself is over, counted
// and saved: nothing of this is written into it.
import {PerspectiveCamera} from 'three'
import type {P} from '../../content/courses'
import {canDraw,discardDraw} from '../app/preview'
import {onRide} from '../app/ride/listen'
import {app,motion} from '../app/state'
import {firstView} from '../present'
import type {Run} from '../run'
import {besides,gone,shownBeside} from '../show/duel/play'
import {next,seat,type Place,type Shown} from '../show/finish/walk'
import {free} from '../show/ground'
import {ways} from '../show/plan'
import {moment} from '../people/ride-moments'
import {through} from '../show/replay/film'
import {Soft} from '../show/soft'
import {sight} from '../show/replay/shots'
import type {At} from '../show/replay/stock'
import {told,led} from '../show/way-out'
import {empty} from '../sim'
import {ui} from '../ui'
const {sin,cos,hypot,atan,exp,PI}=Math
// So many points of his way are known, for a picture that he does not walk out of.
const sees=34
// He goes on at the pace of a walk, however he came.
const calm={long:16,tight:()=>1/7.4,like:2.2,least:.9}
type Walk={run:Run,at:number,down:number,carry:number,yaw:number,shown?:Shown,since:number,drawn:number,looking:boolean,soft:Soft}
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
 // The way out of the finish is there already (web/show/away.ts). Everybody else begins one.
 if(!run.line||run.line.length-run.j<8){run.line=[];run.j=0}
 if(run.rec===r)run.rec={...r,steps:[],marks:[],events:r.events.slice(),result:{...r.result}}
 run.replaying=false;run.follow=true
 w={run,at:0,down:run.s[5]>=3?1.4:3.2,carry:0,yaw:run.s[3],since:0,drawn:0,looking:false,soft:new Soft(app.view.scene)}
 motion.reset()
 return true
}
export function stop(){
 if(!w)return
 w.soft.off();moment(app.view.actor);w=undefined;app.view.lend();gone()
}
// The next few metres are looked for before the last ones are ridden.
function further(q:Walk){
 const {run}=q,line=run.line as P[],s=run.s,n=line.length
 q.looking=false;if(w!==q)return
 const a=line[n-3],b=line[n-1],from:[number,number,number]=a&&b?[b[0],b[1],Math.atan2(b[0]-a[0],b[1]-a[1])]:[s[1],s[2],s[3]]
 const [way]=ways((x,y)=>free(app.course,x,y),...from,calm)
 line.push(...way.path.slice(1))
}
function tick(q:Walk){
 const {run}=q,s=run.s,c=empty(),t=q.at
 if((run.line!.length-run.j)<sees&&!q.looking){q.looking=true;if(run.line!.length)setTimeout(()=>further(q));else further(q)}
 c[6]=led(run.version,run.rec.help)
 // Down through the gaits, one aid at a time, or off at a walk from the halt.
 if(s[5]>1&&t>=q.down){c[5]=2;q.down=t+2.6}
 else if(!s[5]&&t>2.6&&Math.floor(s[0])%60===0)c[5]=1
 const time=s[26],faults=s[27]
 s[29]=0;run.step(c,e=>{told(run,e);if(e.type===1)app.view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)})
 s[29]=1;s[26]=time;s[27]=faults;besides(run)
}
// Where the pair stands: beside the letters, or above them in a tall window.
const place=()=>innerWidth/innerHeight<1.1?{x:.5,y:.26,much:1.87}:{x:.745,y:.5,much:1}
export function walkFrame(now:number,dt:number){
 const q=w;if(!q||document.hidden)return
 const {run}=q,s=run.s
 // The processor alone would have no time for the page. It shows the first pictures.
 if(app.view.software&&q.drawn>3||app.cfg.reduced&&q.drawn)return
 const step=Math.min(dt,.1);q.at+=step;q.carry+=app.cfg.reduced?0:step*120
 for(;q.carry>=1;q.carry--){if(q.carry<2)motion.previous.set(s);tick(q)}
 if(!canDraw())return
 discardDraw()
 const at=motion.sample(s,q.carry,run.rec.version),turn=Math.atan2(sin(at[3]-q.yaw),cos(at[3]-q.yaw)),c=app.course
 q.yaw+=turn*(q.drawn?1-exp(-step*1.1):1);q.since+=step
 const here:Place=[at[1],at[2],q.yaw],lens=(n:Shown)=>n.at??seat(here,n.seat!,at[33]),cut=next(c,q.shown,q.since,here,q.shown&&lens(q.shown),()=>run.line!.slice(run.j))
 if(cut){q.shown=cut;q.since=0;q.soft.off();app.view.reset()}
 const n=q.shown!,{view}=n,room=place(),from=lens(n),to=seat(here,view.to,at[33]),away=hypot(from[0]-to[0],from[1]-to[1],from[2]-to[2])
 // He greets the stand when the round was good, and in his face there is a little light.
 const {does}=view,glad=run.rec.result.status===1&&!run.rec.result.score;moment(app.view.actor,does==='stand'&&!glad?undefined:does,q.since-.8,{nth:n.n,side:1})
 if(view.name==='face')q.soft.beside(from,to,2.4)
 through(eye,{at:from,to,fov:2*atan(view.span*room.much/2/away)*180/PI,open:view.open},0)
 eye.setViewOffset(innerWidth,innerHeight,(.5-room.x)*innerWidth,(.5-room.y)*innerHeight,innerWidth,innerHeight);eye.updateProjectionMatrix()
 app.view.lend(eye,{focus:away,aperture:view.open*Number(app.cfg.depth),travel:undefined})
 shownBeside(at)
 app.view.draw(at,dt,at[0]/120,3,app.cfg.reduced,app.cfg.dist,app.cfg.fov,0,0,run.sinceTouchdown(at),false,false,run.prepared,run.leanAt(at),run.lookAt(at),run.rec.version,run.travelAt(at),run.shoesAt(at),run.rails)
 q.drawn++;app.lastView=now
 if(app.view.software)app.pendingDraw=firstView(app.view.r)
}
// The camera is given back as soon as another page or a new ride stands there.
onRide({begin:stop})
new MutationObserver(()=>{if(app.screen!=='results')stop()}).observe(ui,{childList:true})
