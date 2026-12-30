// The landing after a fence, by his own weight. While he is in the air a body of engine/horse jumps such a fence beside the ride, waits
// just before the ground and comes down with him: engine/horse/landing.h. The ride does not hang on it. It is asked for in every tick of the
// ride and lies in its checkpoints, so a landing looked at again is the same one.
import {St} from '../../content/ride-events'
import type {Engine,Exports} from '../engine/engine'
import {soilOf} from '../engine/horse'
import {stateWords,type Footed,type Footing} from '../ride/footing'
declare module '../engine/engine'{interface Exports{
 eq_landing_make():number
 eq_landing_free(at:number):void
 eq_landing_at():number
 eq_landing_size():number
 eq_landing_jumps(at:number):void
 eq_landing_nears(at:number,ticks:number):void
 eq_landing_lands(at:number):void
 eq_landing_leaves(at:number):void
 eq_landing_clear(at:number):void
}}
const asks=['speed','sinks','along','across','lead','soil','wet','studs','turn','phase','rate','soon','heavy','knock','deep','left'] as const,says=asks.length,state=says+10
const No=0,Jumps=1,Waits=2,Falls=3
// Seconds before he touches from which on both go in step: kMeets in the engine. And how many ticks the jump takes that
// nobody sees, most of them fewer. They are spread over all the time in the air, so that no picture has more to do than another.
const meets=.24,whole=150,canters=3
// m/s down as he touches, for each second in the air on level ground: the ride brings him up more quickly than down.
const falls=3.92
// Metres up or down a metre: from there on it is a bank and no slope.
const steep=.3
// Metres of water: over his knees he has not learned it.
const wades=.36
// What a body has learned to land with. Above that the picture of the ride stays. m/s.
export const lands={fast:10.1,slow:4.6,least:1.9,most:4.9}
// What a pole takes from the leg that it is struck with: N s. A rail of twelve kilos goes with the hoof, one that stays in its cups only turns.
const knocks={5:35,6:80} as Record<number,number>
export type LandedKept={
 flew:boolean,left:number,gone:number,yaw:number,now:Footed|undefined,rises:[number,number,number],bytes:Uint8Array|undefined,
 _bytes?:Uint8Array,_now?:Footed,_was?:Footing
}
function copyFooting(src:Footing,dst:Footing){
 dst.seen=src.seen;dst.fell=src.fell;dst.yaw=src.yaw;dst.floor=src.floor;dst.state.set(src.state)
}
export class Landed{
 private left=0
 private gone=0
 private events:readonly {type:number,tick:number}[]=[]
 // Across country: how high the ground is there, and how much water stands on it.
 ground:((x:number,v:number)=>number)|undefined
 water:((x:number,v:number)=>number)|undefined
 private readonly at:number
 private readonly from:number
 private readonly size:number
 private flew=false
 private yaw=0
 private turns=0
 private now:Footed|undefined
 private buf?:ArrayBuffer
 private view?:Float32Array
 private u8View?:Uint8Array
 private nearTicks=0
 private readonly runJumps:(x:Exports)=>void
 private readonly runLeaves:(x:Exports)=>void
 private readonly runNears:(x:Exports)=>void
 private readonly runLands:(x:Exports)=>void
 private readonly runClear:(x:Exports)=>void
 private readonly runFree:(x:Exports)=>void
 private riseAlong=0
 private riseAcross=0
 private readonly footingA:Footing={seen:0,fell:false,yaw:0,floor:0,state:new Float32Array(stateWords)}
 private readonly footingB:Footing={seen:0,fell:false,yaw:0,floor:0,state:new Float32Array(stateWords)}
 private readonly footedA:Footed={tick:-1,now:this.footingA,was:undefined,x:0,y:0,v:0,yaw:0}
 private readonly footedB:Footed={tick:-1,now:this.footingB,was:undefined,x:0,y:0,v:0,yaw:0}
 private slotFlip=0
 private readonly feltLegs:[number,number,number,number]=[0,0,0,0]
 private readonly feltOut={seen:0,high:0,fore:0,hind:0,legs:this.feltLegs as number[]}
 constructor(private readonly e:Engine){
  this.at=e.run(x=>x.eq_landing_make())
  this.from=this.at+e.run(x=>x.eq_landing_at())
  this.size=e.run(x=>x.eq_landing_size())
  const at=this.at
  this.runJumps=x=>x.eq_landing_jumps(at)
  this.runLeaves=x=>x.eq_landing_leaves(at)
  this.runNears=x=>x.eq_landing_nears(at,this.nearTicks)
  this.runLands=x=>x.eq_landing_lands(at)
  this.runClear=x=>x.eq_landing_clear(at)
  this.runFree=x=>x.eq_landing_free(at)
 }
 private get f():Float32Array{
  const b=this.e.x.memory.buffer
  if(this.buf!==b){
   this.buf=b
   this.view=new Float32Array(b,this.at,state+stateWords)
   this.u8View=new Uint8Array(b,this.from,this.size)
  }
  return this.view!
 }
 private get rawBytes():Uint8Array{void this.f;return this.u8View!}
 private get part(){return this.f[says]}
 // After each tick of the ride, with everything that has happened in it, and in a saved one with what is still to come.
 step(s:Float32Array,events:readonly {type:number,tick:number}[]=[]){
  this.events=events
  const turned=s[3]-this.yaw;this.turns=Math.abs(turned)<.05?turned*120:0;this.yaw=s[3]
  const air=s[19]>=0,off=air&&!this.flew,part=this.part;this.flew=air
  if(off){
   this.left=s[0];this.gone=0
   const sinks=this.sinks(s)
   if(s[4]>lands.slow&&s[4]<lands.fast&&sinks>lands.least&&sinks<lands.most){
    this.ask(s);this.f[1]=sinks;this.e.run(this.runJumps)
   }else if(part)this.e.run(this.runLeaves)
   this.now=undefined;return
  }
  if(part===No){this.now=undefined;return}
  if(s[29]||s[St.Down]>0||!air&&s[6]<canters)this.e.run(this.runLeaves)
  if(part===Jumps){
   const still=((1-s[19])*s[43]-meets)*120,n=still>1?Math.min(6,Math.max(1,Math.ceil((whole-this.gone)/still))):6
   this.gone+=n;this.nearTicks=n;this.e.run(this.runNears)
  }
  else if(part>Waits||air&&(1-s[19])*s[43]<=meets){this.ask(s);this.e.run(this.runLands)}
  this.now=this.read(s)
 }
 // How hard he comes down: with a drop harder, where the ground falls away before him softer. Nothing if he had better not.
 private sinks(s:Float32Array){
  const t=s[43],g=this.ground;if(!g)return falls*t
  const x=s[1]+Math.sin(s[3])*s[4]*t,v=s[2]+Math.cos(s[3])*s[4]*t,from=g(s[1],s[2]),to=g(x,v);if((this.water?.(x,v)??0)>wades)return 0
  this.rises(g,x,v,s[3]);return Math.abs(this.riseAlong)>steep||Math.abs(this.riseAcross)>steep?0:falls*t+(from-to)/t+s[4]*this.riseAlong
 }
 // Metres up a metre, ahead and to the right.
 private rises(g:NonNullable<Landed['ground']>,x:number,v:number,yaw:number){
  const sy=Math.sin(yaw),cy=Math.cos(yaw)
  this.riseAlong=(g(x+sy,v+cy)-g(x-sy,v-cy))/2
  this.riseAcross=g(x+.5*cy,v-.5*sy)-g(x-.5*cy,v+.5*sy)
 }
 private ask(s:Float32Array){
  const f=this.f,g=this.ground;let along=0,across=0
  if(g){this.rises(g,s[1],s[2],s[3]);along=this.riseAlong;across=this.riseAcross;if(Math.abs(along)>steep||Math.abs(across)>steep)along=across=0}
  // Under him it changes little by little, however rough it is.
  const by=this.flew?1:.12
  f[0]=s[4];f[2]+=(along-f[2])*by;f[3]+=(across-f[3])*by;f[4]=s[8];f[5]=soilOf(s[152]<0&&!g?3:s[152]);f[6]=Math.min(1,.2+1.4*Math.max(0,s[153]));f[7]=0;f[8]=this.turns;f[9]=s[7];f[10]=s[10];f[11]=s[St.Left]>=0&&s[St.Left]<1.3?1:0
  // Heavy is who lies on his forehand, who is out of balance and who is tired.
  f[12]=Math.min(1,Math.max(0,1.1*s[St.Forehand]+.5*(1-s[13])+.35*(1-s[St.Tank])-.35))
  f[14]+=(Math.min(wades,this.water?.(s[1],s[2])??0)-f[14])*(this.flew?1:.12)
  f[13]=0;f[15]=this.flew?(1-s[19])*s[43]:0
  if(this.flew)for(let i=this.events.length;i--&&this.events[i].tick>=this.left;)if(this.events[i].tick<=s[0])f[13]+=knocks[this.events[i].type]??0
  f[13]=Math.min(f[13],160)
 }
 private read(s:Float32Array):Footed|undefined{
  const f=this.f,part=f[says],seen=f[says+1];if(part<Falls||!seen)return
  const x=f[says+3],z=f[says+4],yaw=s[3],before=this.now
  this.slotFlip^=1
  const slot=this.slotFlip?this.footedA:this.footedB,cur=slot.now,dst=cur.state
  cur.seen=seen;cur.fell=false;cur.yaw=f[says+2];cur.floor=0
  for(let k=0;k<stateWords;k++)dst[k]=f[state+k]
  slot.tick=s[0];slot.was=before?.tick===s[0]-1?before.now:undefined
  slot.x=s[1]+x*Math.cos(yaw)-z*Math.sin(yaw);slot.y=s[33];slot.v=s[2]-x*Math.sin(yaw)-z*Math.cos(yaw);slot.yaw=yaw
  return slot
 }
 // How he comes down, as long as anything of it is to be seen.
 get footing(){return this.now}
 // What of it is felt, in this tick: the middle of his trunk to that of a horse who stands (1), and how hard his forefeet and his hind
 // feet push, as a share of his weight. `seen` is how much of this body the picture shows. `legs` is each of them, left
 // and right, hind and fore. Nothing while the picture is that of the ride: felt.ts has every moment.
 get felt(){
  const f=this.f
  if(f[says]<Falls||!f[says+1])return undefined
  const l=this.feltLegs,o=this.feltOut
  l[0]=f[says+6];l[1]=f[says+7];l[2]=f[says+8];l[3]=f[says+9]
  o.seen=f[says+1];o.high=f[says+5];o.fore=l[1]+l[3];o.hind=l[0]+l[2]
  return o
 }
 keepInto(dst?:LandedKept):LandedKept{
  const f=this.f
  if(!dst)dst={flew:false,left:0,gone:0,yaw:0,now:undefined,rises:[0,0,0],bytes:undefined}
  dst.flew=this.flew;dst.left=this.left;dst.gone=this.gone;dst.yaw=this.yaw
  dst.rises[0]=f[2];dst.rises[1]=f[3];dst.rises[2]=f[14]
  if(this.now){
   const src=this.now
   if(!dst._now)dst._now={tick:0,now:{seen:0,fell:false,yaw:0,floor:0,state:new Float32Array(stateWords)},was:undefined,x:0,y:0,v:0,yaw:0}
   const n=dst._now
   n.tick=src.tick;n.x=src.x;n.y=src.y;n.v=src.v;n.yaw=src.yaw
   copyFooting(src.now,n.now)
   if(src.was){
    if(!dst._was)dst._was={seen:0,fell:false,yaw:0,floor:0,state:new Float32Array(stateWords)}
    copyFooting(src.was,dst._was);n.was=dst._was
   }else n.was=undefined
   dst.now=n
  }else dst.now=undefined
  if(this.part){
   if(!dst._bytes||dst._bytes.length!==this.size)dst._bytes=new Uint8Array(this.size)
   dst._bytes.set(this.rawBytes);dst.bytes=dst._bytes
  }else dst.bytes=undefined
  return dst
 }
 keep(){return this.keepInto()}
 back(kept?:LandedKept){
  this.flew=!!kept?.flew;this.left=kept?.left??0;this.gone=kept?.gone??0;this.yaw=kept?.yaw??0
  if(kept?.now){
   const src=kept.now
   this.slotFlip=0
   const slot=this.footedB,other=this.footingA
   slot.tick=src.tick;slot.x=src.x;slot.y=src.y;slot.v=src.v;slot.yaw=src.yaw
   copyFooting(src.now,slot.now)
   if(src.was){copyFooting(src.was,other);slot.was=other}else slot.was=undefined
   this.now=slot
  }else this.now=undefined
  if(kept){const f=this.f;f[2]=kept.rises[0];f[3]=kept.rises[1];f[14]=kept.rises[2]}
  if(!kept?.bytes){this.e.run(this.runClear);return}
  // Its part is read from what it says, which follows from the bytes.
  this.rawBytes.set(kept.bytes);this.nearTicks=0;this.e.run(this.runNears)
 }
 free(){this.e.run(this.runFree)}
}
