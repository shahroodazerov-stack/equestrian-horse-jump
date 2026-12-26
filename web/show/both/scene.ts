// After a jump-off that only the clock has decided: you and the one you rode against, in one
// picture. Both take off at the same fence at the same moment, and one sees where the one gets
// away from the other. `where.ts` says which stretch that is and `lens.ts` where the cameras stand. The
// rides are the real ones, tick by tick, and the other pair stands in the ring for these ten seconds
// only (view/ghost.ts).
import {Color,PerspectiveCamera} from 'three'
import {tr} from '../../../content/text'
import {mountOf} from '../../app/format'
import {canDraw,discardDraw} from '../../app/preview'
import {app,canvas} from '../../app/state'
import {short} from '../../career/watch/watch'
import {bright,colourOf} from '../../interface/team'
import {shows} from '../../nature/run-of'
import {PoseBuffer} from '../../pose'
import {coreOf} from '../../riding-core'
import {Run} from '../../run'
import {empty} from '../../sim'
import {announce,el} from '../../ui'
import type {Ride} from '../../vault'
import {lookOf} from '../../wardrobe'
import type {Again} from '../commentary'
import {leave as gone,stand} from '../foreground'
import {fetching,looksOf} from '../honour/company'
import type {Placed} from '../honour/when'
import {through} from '../replay/film'
import * as hear from '../replay/hear'
import {speedAt} from '../replay/pace'
import type {At,Stock} from '../replay/stock'
import {close,closed,closing,open} from '../replay/wipe'
import {rival,tells,type Rival} from './lead'
import {lensOf,pairAt,type Lens} from './lens'
import {Names} from './names'
import {trail} from './trail'
import {beats,behind,both,head,span,lasts,ofHis,ofMine,places,words,type Both,type Part} from './where'
const {sin,cos,max,min,floor,hypot}=Math
// A ride that is shown from one take-off on, wherever the picture jumps to.
class Shown{
 readonly motion=new PoseBuffer()
 pose!:Float32Array
 // Your own horse is heard, the other one only stands beside him.
 constructor(readonly run:Run,private readonly aloud=false){shows(run,run.s,this.motion.display)}
 to(tick:number){
  const {run,motion}=this,whole=min(run.rec.ticks,floor(tick)+1);if(run.s[0]>whole||run.s[0]<whole-240){run.seek(max(0,whole-1));if(this.aloud)hear.hush()}
  while(run.s[0]<whole&&!run.finished){motion.previous.set(run.s);if(this.aloud)hear.step(run);else run.step(empty())}
  return this.pose=motion.sample(run.s,min(1,tick+1-whole))
 }
}
// The colour of the other one's coat, or white when it is too near to yours.
function colourFor(look:ReturnType<typeof looksOf>,mine:string){
 const c=[look.rider.jacket,look.horse.pad,look.rider.silk].map(bright).find(q=>q)??pale,far=new Color(c).sub(new Color(mine))
 return hypot(far.r,far.g,far.b)<.45?'#ffffff':c
}
const pale='#c9ced8'
// On the ground a colour has to be deeper than on a plate, or the light of the ring washes it out.
const painted=(c:string,white:number)=>new Color(c).multiplyScalar(c==='#ffffff'?1.7*white:.8*white)
type Lent={who:Placed,coats:string[],rider?:number}
export type Duel=ReturnType<typeof make>
// Asked at the finish, with the film of your own round.
export function duel(r:Ride,own:Run,film:Stock){
 if(r.result.score||app.ghost)return
 const him=rival(r.c);if(!him)return
 const you={film,stretch:1},won=r.result.time<him.who.time,b=both(r.c,you,him,won);if(!b)return
 const {name,team,horse}=him.who,lent:Lent={who:{place:1,name,team,horse},coats:[lookOf(mountOf(r.c,app.horse)).horse.coat],...(r.c.entry?{rider:r.c.entry.rider}:{})}
 if(!won)tells(r,{to:r.c.g[b.gates[1]].num,seconds:b.by})
 // Somebody with a body of their own is fetched while the pair canters out.
 fetching(lent.who,r.c.entry?.rider)
 return make(r,own,film,him,b,lent)
}
function make(r:Ride,own:Run,film:Stock,him:Rival,b:Both,lent:Lent){
 const c=r.c,name=short(him.who.name),start=b.parts[0].from,end=b.parts.at(-1)!.to,eye=new PerspectiveCamera(30,1,.04,1800),names=new Names()
 let plan:ReturnType<typeof planned>|undefined,you:Shown|undefined,other:Shown|undefined,his=new Float32Array(0),lines:ReturnType<typeof trail>[]=[],at=0,k=start,cut=-1,drawn=0,state:'wait'|'made'|'runs'='wait'
 // Where they are, how far behind the one is, and where the cameras stand: a tenth of a second of work, so
 // it is not done on the finish line but behind the bars.
 const planned=()=>({...places(c,b,film,him.film),gap:behind(c,film,him.film,b),lenses:b.parts.map((p):Lens=>lensOf(c,b,{film,stretch:1},him,p))})
 function build(){
  plan=planned()
  // What was kept of your round while it was ridden: a state every two seconds, and every pole.
  const run=new Run(coreOf(r.version),c,r.horse,r.help,r.fatigue,r.start,r);run.snaps=own.snaps.slice(0,floor(r.ticks/240)+1);(run as {rails:Run['rails']}).rails=own.rails
  const q=him.run.rec,ride=new Run(coreOf(q.version),q.c,q.horse,q.help,q.fatigue,q.start,q);ride.snaps=him.run.snaps.slice()
  you=new Shown(run,true);other=new Shown(ride);his=new Float32Array(ride.s.length);shows(ride,his)
  app.view.prepareGhost(lent.who,lent.coats)
  const sc=app.view.scene!,white=(sc.userData.white as number|undefined)??1,from=min(b.mine[0].down-b.mine[0].lift,(b.his[0].down-b.his[0].lift)*b.stretch)
  const mine=colourOf(mountOf(c,app.horse)),colour=colourFor(looksOf(lent.who,lent.coats,lent.rider),mine)
  lines=[trail(plan.mine,from,end,beats(film,b.mine[0].down,ofMine(b,end)).map(t=>t-b.mine[0].lift),painted(mine,white)),trail(plan.his,from,end,beats(him.film,b.his[0].down,ofHis(b,end)).map(t=>(t-b.his[0].lift)*b.stretch),painted(colour,white))]
  for(const l of lines)sc.add(...l.parts)
  names.begin(el('hud'),{tag:tr`Replay`,no:span(c,b),head:tr`You and ${name}`,mine:tr`You`,his:name,colour});announce(head(c,b)+'. '+words(b,name))
 }
 // The crane shot from beginning to end, for the two of the course crew at its lower edge.
 const framed=(p:Part,lens:Lens)=>Array.from({length:9},(_,i)=>{
  const [m,h]=pairAt(b,{film,stretch:1},him,p.from+(p.to-p.from)*i/8)
  return {eye:lens.eye(p.from+(p.to-p.from)*i/8,m,h,innerWidth/innerHeight),keep:[m,h].flatMap((q):At[]=>[[q[0],.05,q[2]],[q[0],1.3,q[2]],[q[0],2.5,q[2]]])}
 })
 function picture(now:number,dt:number){
  const {lenses,shift,gap}=plan!,p=b.parts[at],lens=lenses[at],m=you!.to(ofMine(b,k)),h=other!.to(ofHis(b,k)),s=shift(k)
  if(cut!==at){cut=at;app.view.reset();if(p.what==='way'&&innerWidth>innerHeight)stand(c,framed(p,lens));else gone()}
  his.set(h);his[1]+=s*cos(h[3]);his[2]-=s*sin(h[3])
  const a:At=[m[1],m[33]+1.24+m[17],-m[2]],o:At=[his[1],his[33]+1.24+his[17],-his[2]],e=lens.eye(k,a,o,innerWidth/innerHeight)
  through(eye,e,0)
  app.view.lend(eye,{focus:hypot(...e.to.map((v,i)=>v-e.at[i])),aperture:e.open*Number(app.cfg.depth),travel:undefined})
  // Behind the hind feet, so that no strip lies under a belly before the horse was there.
  for(const l of lines)l.show(k-420,k-12)
  const x=other!.run,y=you!.run
  app.view.showGhost(his,m,x.leanAt(h),{touchdown:x.sinceTouchdown(h),prepared:x.prepared,look:x.lookAt(h),version:x.rec.version,shoes:x.shoesAt(h)})
  app.view.draw(m,dt,m[0]/120,3,false,app.cfg.dist,app.cfg.fov,0,0,y.sinceTouchdown(m),false,false,y.prepared,y.leanAt(m),y.lookAt(m),y.rec.version,y.travelAt(m),y.shoesAt(m),y.rails)
  app.lastView=now
  const late=gap(k),done=k>=b.parts.at(-1)!.to-1||late>=b.by-.004
  names.draw(eye,a,o,b.won,p.what==='off'?undefined:done?b.by:late,done,p.what==='off'?'':words(b,name))
 }
 return {
  seconds:b.parts.reduce((n,q)=>n+lasts(q),0),
  say:{kind:b.why==='short'?'short' as const:'quick' as const,gate:b.gates[1]} satisfies Omit<Again,'from'|'to'>,
  // The bars close with the two names on them, and stay as long as it takes to bring the other pair.
  enter(){close(canvas,{no:span(c,b),word:tr`Replay`})},
  // One picture. What comes back are the seconds that are left, and nothing before it runs.
  frame(now:number,dt:number):number|undefined{
   if(state==='wait'){if(!closed()||fetching(lent.who,c.entry?.rider))return;build();state='made'}
   if(state==='made'){
    // The first pictures make what the card does not know yet. They are not seen.
    discardDraw();picture(now,1/60);if(++drawn<3)return
    if(closing())open()
    state='runs';return
   }
   let p=b.parts[at];const pace=speedAt(p.marks,k);k+=min(dt,.1)*120*pace
   if(k>=p.to){if(at<b.parts.length-1){p=b.parts[++at];if(k<p.from||k>p.from+30)k=p.from}else k=p.to-.001}
   if(canDraw()){discardDraw();picture(now,dt);hear.sound(you!.run,pace)}
   return lasts(p,floor(k))+b.parts.slice(at+1).reduce((n,q)=>n+lasts(q),0)
  },
  leave(){gone();names.end();for(const l of lines)l.drop();lines=[];if(you){hear.hush();app.view.dropGhost()}}
 }
}
