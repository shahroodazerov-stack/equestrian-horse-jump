// The landing after a fence, by his own weight. While he is in the air a body of engine/horse jumps such a fence beside the ride, waits
// just before the ground and comes down with him: engine/horse/landing.h. The ride does not hang on it. It is asked for in every tick of the
// ride and lies in its checkpoints, so a landing looked at again is the same one.
import {St} from '../../content/ride-events'
import type {Engine} from '../engine/engine'
import {soilOf} from '../engine/horse'
import {stateWords,type Footed} from '../ride/footing'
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
 constructor(private readonly e:Engine){this.at=e.run(x=>x.eq_landing_make());this.from=this.at+e.run(x=>x.eq_landing_at());this.size=e.run(x=>x.eq_landing_size())}
 private get f(){return this.e.f32(this.at,state+stateWords)}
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
    this.ask(s);this.f[1]=sinks;this.e.run(x=>x.eq_landing_jumps(this.at))
   }else if(part)this.e.run(x=>x.eq_landing_leaves(this.at))
   this.now=undefined;return
  }
  if(part===No){this.now=undefined;return}
  if(s[29]||s[St.Down]>0||!air&&s[6]<canters)this.e.run(x=>x.eq_landing_leaves(this.at))
  if(part===Jumps){
   const still=((1-s[19])*s[43]-meets)*120,n=still>1?Math.min(6,Math.max(1,Math.ceil((whole-this.gone)/still))):6
   this.gone+=n;this.e.run(x=>x.eq_landing_nears(this.at,n))
  }
  else if(part>Waits||air&&(1-s[19])*s[43]<=meets){this.ask(s);this.e.run(x=>x.eq_landing_lands(this.at))}
  this.now=this.read(s)
 }
 // How hard he comes down: with a drop harder, where the ground falls away before him softer. Nothing if he had better not.
 private sinks(s:Float32Array){
  const t=s[43],g=this.ground;if(!g)return falls*t
  const x=s[1]+Math.sin(s[3])*s[4]*t,v=s[2]+Math.cos(s[3])*s[4]*t,from=g(s[1],s[2]),to=g(x,v);if((this.water?.(x,v)??0)>wades)return 0
  const rises=this.rises(g,x,v,s[3]);return Math.abs(rises[0])>steep||Math.abs(rises[1])>steep?0:falls*t+(from-to)/t+s[4]*rises[0]
 }
 // Metres up a metre, ahead and to the right.
 private rises(g:NonNullable<Landed['ground']>,x:number,v:number,yaw:number){
  const at=(a:number,b:number)=>g(x+a*Math.sin(yaw)+b*Math.cos(yaw),v+a*Math.cos(yaw)-b*Math.sin(yaw))
  const along=(at(1,0)-at(-1,0))/2,across=(at(0,.5)-at(0,-.5));return [along,across]
 }
 private ask(s:Float32Array){
  const f=this.f,g=this.ground;let along=0,across=0
  if(g){[along,across]=this.rises(g,s[1],s[2],s[3]);if(Math.abs(along)>steep||Math.abs(across)>steep)along=across=0}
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
  return {tick:s[0],now:{seen,fell:false,yaw:f[says+2],floor:0,state:f.slice(state,state+stateWords)},was:before?.tick===s[0]-1?before.now:undefined,
   x:s[1]+x*Math.cos(yaw)-z*Math.sin(yaw),y:s[33],v:s[2]-x*Math.sin(yaw)-z*Math.cos(yaw),yaw}
 }
 // How he comes down, as long as anything of it is to be seen.
 get footing(){return this.now}
 // What of it is felt, in this tick: the middle of his trunk to that of a horse who stands (1), and how hard his forefeet and his hind
 // feet push, as a share of his weight. `seen` is how much of this body the picture shows. `legs` is each of them, left
 // and right, hind and fore. Nothing while the picture is that of the ride: felt.ts has every moment.
 get felt(){const f=this.f,l=[0,1,2,3].map(k=>f[says+6+k]);return f[says]>=Falls&&f[says+1]?{seen:f[says+1],high:f[says+5],fore:l[1]+l[3],hind:l[0]+l[2],legs:l}:undefined}
 keep(){return {flew:this.flew,left:this.left,gone:this.gone,yaw:this.yaw,now:this.now,rises:[this.f[2],this.f[3],this.f[14]],bytes:this.part?this.e.u8(this.from,this.size).slice():undefined}}
 back(kept?:ReturnType<Landed['keep']>){
  this.flew=!!kept?.flew;this.left=kept?.left??0;this.gone=kept?.gone??0;this.yaw=kept?.yaw??0;this.now=kept?.now
  if(kept)[this.f[2],this.f[3],this.f[14]]=kept.rises
  if(!kept?.bytes){this.e.run(x=>x.eq_landing_clear(this.at));return}
  // Its part is read from what it says, which follows from the bytes.
  this.e.u8(this.from,this.size).set(kept.bytes);this.e.run(x=>x.eq_landing_nears(this.at,0))
 }
 free(){this.e.run(x=>x.eq_landing_free(this.at))}
}
