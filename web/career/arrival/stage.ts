// An arrival as a picture: which shot is on, where the horse is in it and what it shows.
// It knows the view of the game and nothing of its pages, so the tool that takes the
// pictures (tools/career/arrival-page.ts) plays the same one as the game.
import {PerspectiveCamera,type Mesh,type Object3D} from 'three'
import type {Course} from '../../../content/courses'
import type {Mood,Way as Mind} from '../../horse/reactions'
import type {Run} from '../../run'
import {moment} from '../../people/ride-moments'
import type {gameView} from '../../scene'
import type {RideEvent} from '../../sim'
import type {Eye} from '../../show/replay/shots'
import type {At} from '../../show/replay/stock'
import {moodOf,type Does} from './look'
import {boardLens,boardOf,standOf,type Board,type Slat,type Stand} from './board'
import {headLens,placeLens,ringLens,wayIn,wayTo,pace,type Kind,type Lens} from './shots'
import {Walk,type Way} from './walk'
export type Cut={kind:Kind,seconds:number}
// `board` are the slats of the board of winners. With `yours` the show is over: the pair
// stands beside the board that has its name now.
export type Scene={does:Does,fence?:number,side:1|-1,turn:number,cuts:readonly Cut[],board?:{rows:readonly Slat[],yours?:boolean}}
type View=Awaited<ReturnType<typeof gameView>>
export type Pair={wasm:WebAssembly.Module,horse:number,version:number,mount?:Run['rec']['mount']}
// What belongs to a full house. Whoever sits there is a card, and these come with them.
const public_=new Set(['Hand flags','Painted signs','Public shadows','Public footing','Prams','Small lights'])
// Close to the lens the cards become figures, those in the seats and those with a job in
// one mesh. The builders in the ring and those at the gate are wanted, a stand close behind
// the fence is not.
const near_=new Set(['Near public','Near public in motion'])
// The camera of the replay does the same, see web/show/replay/film.ts. That file brings
// the pages of the game with it, and here there are none.
function through(c:PerspectiveCamera,e:Eye,aspect:number){
 c.aspect=aspect;c.fov=e.fov;c.position.set(...e.at);c.up.set(0,1,0);c.lookAt(...e.to);c.updateProjectionMatrix();c.updateMatrixWorld()
}
// In open country he is in the first picture as well. There he comes to where the next one
// finds him.
const before=({from,yaw}:Way,d:number):Way=>({from:[from[0]-d*Math.sin(yaw),from[1]-d*Math.cos(yaw)],yaw})
// The last two steps to the place beside the board.
const beside=({pair:{x,z,yaw}}:Stand):Way=>({from:[x-1.5*Math.sin(yaw),-z-1.5*Math.cos(yaw)],yaw,halt:1.5})
export class Stage{
 // Seconds since the first picture.
 at=0
 readonly seconds:number
 private readonly eye=new PerspectiveCamera(40,1,.04,1800)
 private readonly parts:{kind:Kind,from:number,to:number,lens:Lens,walk:Walk}[]=[]
 private carry=0
 private on=-1
 private readonly mind:Mind
 private readonly does:Does
 private readonly before:Mind['follow']
 private readonly away:Object3D[]
 private readonly close:Object3D[]
 private readonly stand?:Stand
 private readonly board?:Board
 constructor(private readonly view:View,course:Course,pair:Pair,readonly scene:Scene){
  // Where there is no room for the board, or no ring, he comes in as he did before.
  const stand=this.stand=scene.board&&scene.cuts.some(q=>q.kind==='wall')?standOf(course):undefined,cuts=stand?scene.cuts:scene.cuts.map((q):Cut=>q.kind==='wall'?{...q,kind:'ring'}:q),yours=!!stand&&!!scene.board!.yours
  if(stand){this.board=boardOf(course,stand,scene.board!.rows);view.scene.add(this.board.root)}
  const {fence,side,turn}=scene,up=fence===undefined?undefined:wayTo(course,fence)
  // Hedges and tables are known only once the ring stands. If something is in the way to
  // the fence, the horse stops at the gate.
  const does=this.does=scene.does==='fence'&&!up?'blows':scene.does,make=(way:ReturnType<typeof wayIn>)=>new Walk(pair.wasm,course,pair.horse,pair.version,pair.mount,way)
  const ring=cuts.find(q=>q.kind==='ring'||q.kind==='wall')?.seconds??0,way=yours?beside(stand!):wayIn(course,does,ring),walk=make(way);let from=0
  for(const {kind,seconds} of cuts){
   // A fence that it remembers has a walk of its own. The lens is square to that.
   const own=kind==='head'&&does==='fence'?up:undefined,end=way.halt??pace*(ring+seconds)
   const lens=kind==='place'?placeLens(course,turn):kind==='wall'?boardLens(stand!,yours):kind==='ring'?ringLens(course,way,side,pace*ring):own?headLens(course,own,side,0,own.halt!,fence):headLens(course,way,side,pace*ring,end)
   this.parts.push({kind,from,to:from+=seconds,lens,walk:own?make(own):kind==='place'?make(before(way,pace*seconds)):walk})
  }
  this.seconds=from
  // On the first morning the seats are empty. Those who work at the gate are there.
  this.away=view.scene.children.filter(o=>o.visible&&(public_.has(o.name)||(o as Mesh).geometry?.attributes?.cloth&&(o as Mesh).geometry.attributes.lit))
  for(const o of this.away)o.visible=false
  this.close=view.scene.children.filter(o=>near_.has(o.name))
  // While he walks here his mind is ours. Afterwards the ride has it again.
  this.mind=view.actor.way as Mind;this.before=this.mind.follow
  this.mind.follow=(s,revision,clock)=>{
   this.before?.(s,revision,clock);const {walk,kind}=this.part;this.mind.mood=this.shows(walk,this.mind.mood,kind==='place')
  }
 }
 // It looks to the side of the lens first: a lens on its right is right of nought there.
 private shows(w:Walk,on:Readonly<Mood>,far:boolean){
  // A walk that leads to a fence begins with the head on its way up.
  const {does}=this,{halt}=w.way
  // The head comes up in the last seconds before he stands. On his way in, a horse that
  // minds a fence goes like any other.
  return moodOf(far||does==='fence'&&!halt?'walks':does,w.ticks/120-Math.max(-1.2,halt?halt/pace-2.6:0),w.still,-this.scene.side,on)
 }
 get part(){return this.parts.find(p=>this.at<p.to)??this.parts.at(-1)!}
 // How hard he blows in the picture that was drawn last, and the state he was drawn in.
 get puff(){return this.mind.mood.puff}
 get horse(){return this.part.walk.sample()}
 get index(){return this.parts.indexOf(this.part)}
 get last(){return this.parts.length-1}
 // For the ear: ticks of the walk that is seen, with the part of one that is still to come.
 get ticks(){return this.part.walk.run.s[0]+this.carry}
 // Goes on by so many seconds.
 step(dt:number,heard:(e:RideEvent,s:Float32Array)=>void=()=>{}){
  const was=this.part;this.at=Math.min(this.seconds,this.at+dt);
  this.carry+=dt*120
  for(;this.carry>=1;this.carry--)was.walk.tick(e=>heard(e,was.walk.sample()))
 }
 draw(dt:number,o:{calm:boolean,depth:number,aspect:number}){
  const {view}=this,p=this.part,i=this.parts.indexOf(p),s=p.walk.sample(Math.min(1,this.carry)),{run}=p.walk
  if(i!==this.on){
   this.on=i;view.reset();const gate=p.kind!=='head'||p.walk===this.parts.find(q=>q.kind==='ring'||q.kind==='wall')?.walk
   for(const o of this.close)o.layers.mask=gate?1:0
  }
  const horse:At=[s[1],s[33],-s[2]],e=p.lens(o.calm?.5:Math.min(1,(this.at-p.from)/(p.to-p.from)),horse,o.aspect),away=Math.hypot(e.to[0]-e.at[0],e.to[1]-e.at[1],e.to[2]-e.at[2])
  through(this.eye,e,o.aspect)
  view.lend(this.eye,{focus:p.kind==='wall'?Math.hypot(this.stand!.x-e.at[0],this.stand!.z-e.at[2]):p.kind==='head'?Math.hypot(horse[0]-e.at[0],horse[2]-e.at[2]):away,aperture:o.calm?0:e.open*o.depth,travel:undefined})
  // The rider sees the place as well: up into the roof, a breath, a hand on the neck, and then ahead.
  const close=this.parts.find(q=>q.kind==='head');moment(view.actor,close?'arrive':undefined,close?this.at-close.from:0,{side:this.scene.side})
  view.draw(s,dt,s[0]/120,0,o.calm,6.1,47,0,0,Infinity,false,false,1,run.leanAt(s),{head:0,eye:0},run.rec.version,run.travelAt(s),run.shoesAt(s))
 }
 end(){moment(this.view.actor);this.board?.drop();for(const o of this.away)o.visible=true;for(const o of this.close)o.layers.mask=1;this.mind.follow=this.before;this.view.lend();this.view.reset()}
}
