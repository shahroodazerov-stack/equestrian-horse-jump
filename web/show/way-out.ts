// Where a horse goes when the round is over: out of the last line in a wide
// bend, past the fences and away from the boards, long enough to come back to
// a walk. Pure geometry, so that it can be tried on every course.
import type {Course,P} from '../../content/courses'
import {floorOf,inside} from '../../content/small'
import {mostHelp,packAssists,unpackAssists} from '../../content/ride-events'
import {coreVersion} from '../ride/core'
import {newest} from '../riding-core'
import type {Run} from '../run'
import {empty,type RideEvent} from '../sim'
import {around,longLens,type Long} from './finish/rider'
import {free,open} from './ground'
import {about} from './honour/round'
import {beside} from './opening/sights'
import {after,step,type Way} from './plan'
import {posted,sight,winged} from './replay/shots'
import type {At} from './replay/stock'
import {aids,along as ridden,even,search,type Asked} from './ride-ahead'
const {sin,cos,hypot,min,max,abs,floor,PI}=Math
export {step} from './plan'
// `tight` where he has to come back at once.
type Out=Way&{shot?:Tripod,long?:Long,tight?:boolean}
// Looking for it takes longer than one picture may, and he comes through the finish where
// it stands. So it is looked for while the ring is loaded, and only once.
let ready:{c:Course,at:readonly [number,number,number],out:Out}|undefined
export function lookAhead(c:Course){
 const f=c.g.at(-1);if(!f||f.k||ready?.c===c)return
 const at=[f.p[0],f.p[1],Math.atan2(f.d[0],f.d[1])] as const;ready={c,at,out:look(c,...at,strays(newest(c.mode)),turned(newest(c.mode)))}
 // And the way round for the lap of honour, wherever there is a prize to win.
 if(c.entry||c.circuit)for(const side of [1,-1] as const)about(c,side)
}
// How far he may leave the line that is drawn for him, in metres: from version 26 on the bend is
// not held to the hand's breadth.
const strays=(version:number)=>version<26?0:version<30?1.8:.9
// And whether he turns as wide as a horse that carries a body, see plan.ts.
const turned=(version:number)=>version>=30
// Of the good ways the first one that a camera on the ground can see. Whoever comes through the finish in a bend needs one of
// his own, `bent` is one over its radius.
export function wayOut(c:Course,u:number,v:number,yaw:number,wide=0,body=false,bent=0):Out{
 const a=ready?.c===c?ready.at:undefined
 return a&&hypot(a[0]-u,a[1]-v)<2.5&&cos(a[2]-yaw)>.97&&abs(bent)<.05?ready!.out:look(c,u,v,yaw,wide,body,bent)
}
function look(c:Course,u:number,v:number,yaw:number,wide:number,body:boolean,bent=0):Out{
 // Beyond the boards it gets worse with every metre, or a way that has once gone out would not look for its way back.
 const f=floorOf(c),{list,tight}=after((x,y)=>{const q=free(c,x,y);return body&&q<=-.99?min(q,inside(f,x,-y)-1):q},u,v,yaw,8,wide,body,bent),best=list[0]
 for(const w of list){if(w.cost>best.cost+9)break;const shot=tripod(c,w.path);if(shot)return {...w,shot,long:longLens(c,w.path),tight}}
 return {...best,long:longLens(c,best.path),tight}
}

// --- The camera on the ground ------------------------------------------------------
// It stands on the sand, also close to the boards, where he comes towards it and then goes by,
// never so near that the picture loses his head, and nothing is in front of it. From high above
// one sees only sand, so that is for courses on which nothing else is free.
export type Tripod={at:At,near:number}
export function tripod(c:Course,path:readonly P[]):Tripod|undefined{
 const last=min(1,(path.length-2)/60),way=[32,38,44,50,56,60].map(i=>path[floor(i*last)]),mid=way[2],by=path.slice(24),rides=around(path.slice(28,62).filter((_,i)=>i%4===0))
 const f=floorOf(c)
 let best:Tripod|undefined,cost=1e9
 for(const up of [1.55,2,2.7,4.2,6])for(const far of [11,13,9.5,15.5,18,21])for(let k=0;k<40;k++){
  const a=k*PI/20,x=mid[0]+far*sin(a),v=mid[1]+far*cos(a);if(abs(x)>f.half-1.4||v<2-f.south||v>f.north-2)continue
  const near=min(...by.map(p=>hypot(p[0]-x,p[1]-v)));if(near<6.5||free(c,x,v)<.7)continue
  const at:At=[x,up,-v];if(way.some(p=>{const to:At=[p[0],1.3,-p[1]];return sight(c,at,to)<.1||open(c,at,to)<.5}))continue
  // From the front at first, and with what the place is known for behind him: the way he goes against the way to the lens.
  const seen=(i:number)=>{const p=way[i],q=way[i+1],d=hypot(x-p[0],v-p[1]);return ((q[0]-p[0])*(x-p[0])+(q[1]-p[1])*(v-p[1]))/3/d}
  const price=.75*(up-1.55)+abs(far-12)*.12+2.4*abs(seen(0)-.86)+1.3*abs(seen(3)-.45)+1.4*beside(c,at,[mid[0],1.4,-mid[1]])+.9*max(0,7.6-near) // Nearer than that an upright screen loses his nose or his tail.
  if(price>=cost)continue
  const flags=price+3*rides.filter(p=>posted(c,at,p[0],-p[1])||winged(c,at,p[0],-p[1])).length/rides.length;if(flags<cost){cost=flags;best={at,near}}
 }
 return best
}

// --- The ride goes on -----------------------------------------------------------
// The stored ride has ended and stays as it is. The horse does not know that: he
// canters round the bend, comes back to a trot and walks on a long rein.
export const seconds=8.4
// Seconds after the finish, and what the rider does from then on.
// He and the knees of his rider are .9 m wide.
const clear=.9
const plan=[{from:0,pace:-.4,collect:.35,down:0},{from:2.1,pace:0,collect:.2,down:1},{from:4.9,pace:0,collect:0,down:2}]
// Where the boards are near he is taken back with both hands and walks after a second, though it takes him two more to come down to it.
const back=[{from:0,pace:-1,collect:1,down:0},{from:.3,pace:-1,collect:1,down:1},{from:1,pace:-1,collect:1,down:2},{from:2,pace:0,collect:.3,down:2}]
// Nobody sits on him with hands and legs of their own any more, so from here on he is
// ridden for the rider. With what an expert has switched off he would trot on for ever.
export const led=(version:number,help:number)=>version>=coreVersion?mostHelp(version):help
// The sheet of a round is closed with the finish, and nothing more is written into it. But he changes the lead in the bend
// behind it all the same, and horse and rider have to know since when, or they go over to the other side in one picture.
export const told=(run:Run,e:RideEvent)=>{const {events}=run.rec;if(e.type!==1&&events.at(-1)!==e)events.push(e)}
// The way of the last horse that went out of the ring, for the groom who meets it. He looks a picture later than the
// horse did, and in a slow picture it has gone two metres by then.
type Went={path:P[],shot?:Tripod,long?:Long,tight?:boolean}
let gone:{c:Course,at:readonly [number,number],out:Went}|undefined
export const wayGone=(c:Course,u:number,v:number,yaw:number):Went=>gone?.c===c&&hypot(gone.at[0]-u,gone.at[1]-v)<2.5?gone.out:wayOut(c,u,v,yaw)
export class RideOut{
 readonly path:P[]
 readonly shot?:Tripod
 readonly long?:Long
 private readonly time:number
 private readonly faults:number
 private readonly first:number
 private readonly tight:boolean
 private readonly hands?:Float32Array
 // From the gallop he comes down by a way of his own, so only who canters in the ring is asked again.
 private readonly again:boolean
 private readonly was:Asked={downs:0,asked:0}
 // `along` is a way somebody else has looked for, and `halts` the second from which he stands.
 constructor(private readonly run:Run,course:Course,along?:P[],private readonly halts=Infinity){
  const s=run.s,r=run.rec
  this.time=s[26];this.faults=s[27];this.first=s[0]
  const body=turned(r.version);this.again=body&&!along;let way:Went=along?{path:along}:wayOut(course,s[1],s[2],s[3],strays(r.version),body,body?s[32]/max(3,s[4]):0)
  // From here on nothing is written into the ride that was scored.
  run.rec={...r,steps:[],marks:[],events:r.events.slice(),result:{...r.result}}
  run.replaying=false
  if(body&&!along&&!run.judge){
   const seen=this.ahead(course,way,led(run.version,r.help));if(seen){way=seen.way;this.hands=seen.hands;run.gives=run.steadies=run.starts=false}
  }
  gone={c:course,at:[s[1],s[2]],out:way};this.path=way.path;this.shot=way.shot;this.long=way.long;this.tight=!!way.tight
  run.line=this.path;run.j=0;run.follow=!this.hands
 }
 // He is ridden along the line before anybody sees it. Where that ends too near to something, a better way is looked for.
 private ahead(c:Course,way:Went,help:number):{way:Went,hands:Float32Array}|undefined{
  const {run}=this,f=floorOf(c),room=(x:number,y:number)=>{const q=free(c,x,y);return q<=-.99?min(q,inside(f,x,-y)-1):q}
  // With two metres more than he needs on both sides nobody has to look.
  if(way.path.every(p=>room(p[0],p[1])>clear+1.7)||ridden(run,way.path,way.tight?back:plan,help,room,seconds).room>=clear)return
  const found=search(run,back,help,room,seconds+.6),path=even(found.path,step)
  return {way:{path,shot:tripod(c,path),long:longLens(c,path),tight:true},hands:found.hands}
 }
 get at(){return (this.run.s[0]-this.first)/120}
 tick(heard:(e:RideEvent)=>void){
  const {run,hands}=this,s=run.s,c=empty(),body=turned(run.version),n=s[0]-this.first
  aids(c,this.tight&&body?back:plan,this.at,s,this.was,this.again,this.tight&&!body)
  c[6]=led(run.version,run.rec.help)
  if(this.at>=this.halts&&this.was.downs<3&&!c[5]){c[5]=2;this.was.downs++}
  if(hands&&n<hands.length){c[0]=hands[n];c[6]=packAssists({...unpackAssists(c[6]),turn:true},run.version)}else run.follow=true
  // The finish has stopped the clock of the simulation. It runs on for the legs.
  s[29]=0;run.step(c,e=>{told(run,e);heard(e)});s[29]=1;s[26]=this.time;s[27]=this.faults
 }
}
