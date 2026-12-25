// The picture behind the page after a ride: the arena goes on, and the pair
// comes back to a walk on a long rein. The camera walks beside them and keeps
// them in the part of the picture that the letters leave free. When a fence or a
// tree would come between, it is cut to another place. The ride itself is over,
// counted and saved: nothing of this is written into it.
import {PerspectiveCamera} from 'three'
import type {P} from '../../content/courses'
import {canDraw,discardDraw} from '../app/preview'
import {onRide} from '../app/ride/listen'
import {app,motion} from '../app/state'
import {firstView} from '../present'
import type {Run} from '../run'
import {besides,gone,shownBeside} from '../show/duel/play'
import {free,open} from '../show/ground'
import {ways} from '../show/plan'
import {through} from '../show/replay/film'
import {sight} from '../show/replay/shots'
import type {At} from '../show/replay/stock'
import {told,led} from '../show/way-out'
import {empty} from '../sim'
import {ui} from '../ui'
const {sin,cos,hypot,atan,exp,PI}=Math
// Metres before the horse, up, and to its right. The first ones are the best.
type Seat=[ahead:number,up:number,side:number]
const seats:Seat[]=[[6,1,-3.6],[6,1,3.6],[4.4,1.1,-5],[4.4,1.1,5],[7.4,1.3,-2],[7.4,1.3,2],[1.2,1.2,-7],[1.2,1.2,7],[5.6,2.7,-4],[5.6,2.7,4],[7,4.4,0]]
// He goes on at the pace of a walk, however he came.
const calm={long:16,tight:()=>1/7.4,like:2.2,least:.9}
type Walk={run:Run,at:number,down:number,carry:number,yaw:number,seat:Seat,since:number,drawn:number,looking:boolean}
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
 w={run,at:0,down:run.s[5]>=3?1.4:3.2,carry:0,yaw:run.s[3],seat:seats[0],since:9,drawn:0,looking:false}
 motion.reset()
 return true
}
export function stop(){
 if(!w)return
 w=undefined;app.view.lend();gone()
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
 if((run.line!.length-run.j)<14&&!q.looking){q.looking=true;if(run.line!.length)setTimeout(()=>further(q));else further(q)}
 c[6]=led(run.version,run.rec.help)
 // Down through the gaits, one aid at a time, or off at a walk from the halt.
 if(s[5]>1&&t>=q.down){c[5]=2;q.down=t+2.6}
 else if(!s[5]&&t>2.6&&Math.floor(s[0])%60===0)c[5]=1
 const time=s[26],faults=s[27]
 s[29]=0;run.step(c,e=>{told(run,e);if(e.type===1)app.view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)})
 s[29]=1;s[26]=time;s[27]=faults;besides(run)
}
const right=(yaw:number,[ahead,up,side]:Seat,s:Float32Array):At=>[s[1]+sin(yaw)*ahead+cos(yaw)*side,s[33]+up,-s[2]-cos(yaw)*ahead+sin(yaw)*side]
// Whether the camera has room there and sees both of them.
function clear(p:At,s:Float32Array){
 const c=app.course,to:At=[s[1],1.5,-s[2]]
 return free(c,p[0],-p[2])>.35&&sight(c,p,to)>.1&&open(c,p,to)>.15
}
// Where the pair stands: beside the letters, or above them in a tall window.
const place=()=>innerWidth/innerHeight<1.1?{x:.5,y:.26,span:6.4}:{x:.745,y:.5,span:3.42}
export function walkFrame(now:number,dt:number){
 const q=w;if(!q||document.hidden)return
 const {run}=q,s=run.s
 // The processor alone would have no time for the page. It shows the first pictures.
 if(app.view.software&&q.drawn>3||app.cfg.reduced&&q.drawn)return
 const step=Math.min(dt,.1);q.at+=step;q.carry+=app.cfg.reduced?0:step*120
 for(;q.carry>=1;q.carry--){if(q.carry<2)motion.previous.set(s);tick(q)}
 if(!canDraw())return
 discardDraw()
 const at=motion.sample(s,q.carry),turn=Math.atan2(sin(at[3]-q.yaw),cos(at[3]-q.yaw))
 q.yaw+=turn*(q.drawn?1-exp(-step*1.1):1);q.since+=step
 if(q.since>.4&&!clear(right(q.yaw,q.seat,at),at)||!q.drawn){
  const seat=seats.find(k=>clear(right(q.yaw,k,at),at))??seats[seats.length-1]
  if(seat!==q.seat){q.seat=seat;q.since=0;app.view.reset()}
 }
 const room=place(),from=right(q.yaw,q.seat,at),to=right(q.yaw,[.3,1.62,0],at),away=hypot(from[0]-to[0],from[1]-to[1],from[2]-to[2])
 through(eye,{at:from,to,fov:2*atan(room.span/2/away)*180/PI,open:.03},0)
 eye.setViewOffset(innerWidth,innerHeight,(.5-room.x)*innerWidth,(.5-room.y)*innerHeight,innerWidth,innerHeight);eye.updateProjectionMatrix()
 app.view.lend(eye,{focus:away,aperture:.03*Number(app.cfg.depth),travel:undefined})
 shownBeside(at)
 app.view.draw(at,dt,at[0]/120,3,app.cfg.reduced,app.cfg.dist,app.cfg.fov,0,0,run.sinceTouchdown(at),false,false,run.prepared,run.leanAt(at),run.lookAt(at),run.rec.version,run.travelAt(at),run.shoesAt(at),run.rails)
 q.drawn++;app.lastView=now
 if(app.view.software)app.pendingDraw=firstView(app.view.r)
}
// The camera is given back as soon as another page or a new ride stands there.
onRide({begin:stop})
new MutationObserver(()=>{if(app.screen!=='results')stop()}).observe(ui,{childList:true})
