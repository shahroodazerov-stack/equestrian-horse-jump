// How the trunk, the neck and the head of a horse travel through one stride.
// docs/gaits.md holds the measurements and their sources; in short:
//  walk    the trunk tips up over each forefoot and the head sinks there, twice a
//          stride. The croup travels farther than the withers.
//  trot    head and withers go up and down twice, alike on both diagonals. One nod
//          for a whole stride is the sign by which a vet finds a lame forelimb. The trunk
//          tips up in front in the first half of each contact and down after it.
//  canter  the trunk is highest in front over the first hind foot and lowest over
//          the leading forefoot, about 8 degrees. The neck turns half as far and
//          stands highest in the moment in the air, so that the head rises and
//          falls by more than the withers without pumping.
// Angles are in radians, positive lifts the nose. Nothing here goes back to the
// riding core: the heights and angles that it still counts are taken out again.
import {clip} from '../mesh'
import {heldBack} from './pace-change'

const cos=Math.cos,smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// Weights of the gaits, by speed. The core walks up to 2.24 m/s, trots up to 4.32
// and starts the canter with a jump in the phase, so that everything that follows
// the phase stands still at that speed: the trot has faded and the canter begins.
export type Gaits={walk:number,trot:number,canter:number,gallop:number}
export const gaits=(speed:number):Gaits=>({
 walk:1-smooth((speed-1.7)/.54),trot:smooth((speed-1.55)/1.29)*(1-smooth((speed-3.5)/.8)),
 canter:smooth((speed-4.32)/.7),gallop:smooth((speed-6.55)/2.72)
})
// From version 23 on the core counts whole strides: he strikes off with a hind foot, at the
// beginning of a stride, however fast the trot has become, and a canter that is held back
// stays one down to 2 m/s. There the gait says which waves run and the speed only how large
// they are. Each has gone where the gait changes. The first stride of a canter shows in its
// slow beat, the last ones in the speed and in what the rider wants (s[5]). asked says how
// far his last wish has arrived, 0 to 1 (life.ts): a walk or a trot that is on its way to a
// halt has no swing left. stop is how far a refusal has come, where no stride is finished,
// and ran says that he came to it in the canter: the core calls the rest of that a trot.
// A canter comes over a third of its first stride, and all that belongs to it comes with it.
// At 5.6 m/s and faster nobody strikes off: there a slow tick at the end of a stride is only the core counting
// his strides anew.
const striking=(s:Float32Array)=>s[5]>=3&&s[19]<0?smooth((1.39-s[10])/.14)*(1-smooth((s[4]-5.1)/.5)):0
export const begun=(s:Float32Array,revision:number)=>revision<23||s[6]<3?1:1-striking(s)*(1-smooth(s[7]/.36))
// Too slow for a canter he falls into a trot at the end of the stride, asked or not. Where the leg is the
// rider's own, from 25 on, that happens to everybody. Whatever he has only at the canter has to be gone by
// then: what he gets ready for a fence went in one tick, and the neck jumped up by 7 degrees.
// A slow beat is not only the first stride of a canter: held back by three long half-halts he has it too.
// Only a wish of the last two seconds (fresh) tells the two apart.
const side=(turn:number)=>1-smooth(Math.min(turn,1-turn)/.3)
export const falling=(s:Float32Array,revision:number,fresh=0)=>revision<25||s[6]<3||s[5]<3?0:smooth((4.36-s[4])/.19)*(1-striking(s)*fresh)*side(s[7])
export function gaitsOf(s:Float32Array,revision:number,asked=0,stop=0,ran=false,fresh=0):Gaits{
 const v=s[4],by=gaits(v),turn=s[7]
 if(revision<23)return by
 const near=side(turn),slow=revision<25?0:smooth((4.36-v)/.19)
 if(stop&&ran)return {walk:0,trot:0,canter:(1-stop)*(1-slow*near),gallop:0}
 if(s[6]<3){const loose=(1-asked*heldBack(v,s[5]))*(1-stop);return {walk:by.walk*loose,trot:by.trot*loose*(1-(revision>=25&&s[5]>=3?1:fresh)*smooth((v-3.35)/.45)),canter:0,gallop:0}}
 const last=s[5]>=3?falling(s,revision,fresh):asked*smooth((4.6-v)/.43)*near
 return {walk:0,trot:0,canter:(1-stop)*begun(s,revision)*(1-last),gallop:by.gallop}
}
// Share of the stride for which a foot stands at the canter, as the core has it.
export function contactOf(speed:number,revision:number){
 if(revision<23)return .295-.075*smooth((speed-7.1)/.76)
 const at=[4.4,5.8,7,10,13],duty=[.47,.40,.31,.265,.235];let k=1;while(k<4&&speed>at[k])k++
 return duty[k-1]+(duty[k]-duty[k-1])*clip((speed-at[k-1])/(at[k]-at[k-1]))
}

// Phase of the stride at which each wave stands highest. Phase nought is the
// left hind at walk and trot and the first hind foot at the canter.
const FORE=.82,TIP=.754,AIR=-.754

export type Trunk={pitch:number,height:number,neck:number,face:number,beat:number}
// loaded and astride run to nought in the air, where the phase of the stride is
// held, and back over the landing. The canter takes longer to come back.
export function trunkWave(phase:number,gaits:Gaits,loaded:number,astride:number):Trunk{
 const walk=loaded*gaits.walk,trot=loaded*gaits.trot,canter=astride*gaits.canter,{gallop}=gaits
 const two=2*phase,tip=TIP-.45*gallop,air=AIR-.25*gallop,rock=.070+.045*gallop,nod=.070-.025*gallop
 // .044 sin and .024 sin are the rocking and the rise of the riding core.
 return {
  pitch:walk*.062*cos(two-FORE)+trot*.015*cos(two-2.76)+canter*(rock*cos(phase-tip)-.044*Math.sin(phase-1.2)),
  height:-walk*.024*Math.sin(two),
  neck:-walk*.182*cos(two-FORE)+trot*.050*cos(two-.45)+canter*nod*cos(phase-air),
  // The poll opens a little after the neck has gone down.
  face:walk*.060*cos(two-FORE-1.05)+trot*.004*cos(two-.75)-canter*.082*(1-.35*gallop)*cos(phase-.70),
  beat:cos(phase-air)
 }
}
// What one horse adds to that by its own way of going (style-table.ts). high is how far the
// core has the trunk above its middle height just now. A horse that jigs lands on every
// single foot of the walk, four times a stride, and its head answers late.
export function ownWave(phase:number,gaits:Gaits,on:number,high:number,{bounce,jig,tilt}:{bounce:number,jig:number,tilt:number}){
 const quick=on*gaits.walk*jig,four=4*phase
 return {height:on*(bounce-1)*(gaits.trot+gaits.canter)*high+quick*.011*cos(four-1.1),pitch:on*tilt+quick*.009*cos(four-2.2),neck:quick*.034*cos(four-.4)}
}
