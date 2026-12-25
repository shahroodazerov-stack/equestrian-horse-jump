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
import {changeOf,heldTo} from './gait-change'

const cos=Math.cos,smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// Weights of the gaits, by speed. The core walks up to 2.24 m/s, trots up to 4.32
// and starts the canter with a jump in the phase, so that everything that follows
// the phase stands still at that speed: the trot has faded and the canter begins.
export type Gaits={walk:number,trot:number,canter:number,gallop:number}
export const gaits=(speed:number):Gaits=>({
 walk:1-smooth((speed-1.7)/.54),trot:smooth((speed-1.55)/1.29)*(1-smooth((speed-3.5)/.8)),
 canter:smooth((speed-4.32)/.7),gallop:smooth((speed-6.55)/2.72)
})
// From version 23 on the gait says which waves run and the speed only how large they are. When it changes the
// old ones run out over the first steps of the new gait and the new ones come in, by the seconds since then and not by
// the speed: a canter ends at 2 m/s or at 5.2 (gait-change.ts). asked says how far his last wish has arrived, 0 to 1
// (life.ts): a walk or a trot that is on its way to a halt has no swing left. From 26 on he trots on for two seconds after
// the hand has closed, and a back that does nothing for so long is a board: it keeps half. stop is how far a refusal has come, where no
// stride is finished, and ran says that he came to it in the canter: the core calls the rest of that a trot.
// After a leap into the first stride of a canter nobody saw it begin: there its slow beat says so.
const striking=(s:Float32Array)=>s[5]>=3&&s[19]<0?smooth((1.39-s[10])/.14)*(1-smooth((s[4]-5.1)/.5)):0
// How much of the canter is in him, and of all that belongs to it: 1 until it ends, and nought half a stride later.
export function begun(s:Float32Array,revision:number){
 if(revision<23)return 1
 const c=changeOf(s,revision);return c.sure||s[6]<3?c.share[3]:1-striking(s)*(1-smooth(s[7]/.36))
}
export function gaitsOf(s:Float32Array,revision:number,asked=0,stop=0,ran=false):Gaits{
 const v=s[4],by=gaits(v);if(revision<23)return by
 if(stop&&ran)return {walk:0,trot:0,canter:(1-stop)*begun(s,revision),gallop:0}
 const {share}=changeOf(s,revision),{goal,wish}=heldTo(s,revision,asked),loose=(s[6]<3?1-(revision<26?1:.55)*wish*heldBack(v,goal):1)*(1-stop)
 return {walk:share[1]*loose,trot:share[2]*loose*(.40+.60*smooth((v-1.55)/1.29)),canter:(1-stop)*begun(s,revision),gallop:by.gallop}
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
// From 25 on the hand, the leg and the weight add their share to the canter (aids.ts), so the wave itself is smaller there.
export function trunkWave(phase:number,gaits:Gaits,loaded:number,astride:number,revision=25):Trunk{
 const walk=loaded*gaits.walk,trot=loaded*gaits.trot,canter=astride*gaits.canter,{gallop}=gaits
 // From 26 on the neck is .07 of a stride earlier. It had stood under its ceiling for half of every stride (stands in pair.ts), and once it was free
 // to move, neck and trunk went up together and it tilted by 14 degrees against the ground.
 const early=revision<26?0:.45,two=2*phase,tip=TIP-.45*gallop,air=AIR-.25*gallop,ridden=revision>=25,far=revision<26?0:canter*gallop*cos(phase+.35),rock=ridden?.060+.050*gallop:.070+.045*gallop,nod=ridden?.062-.020*gallop:.070-.025*gallop
 // far: at a gallop neck and head swing together, lowest over the forelegs, and the face opens as the neck goes down.
 // The poll of Muybridge's racehorse goes up and down by 18 cm, his nose by 28.
 // .044 sin and .024 sin are the rocking and the rise of the riding core.
 return {
  pitch:walk*.062*cos(two-FORE)+trot*.015*cos(two-2.76)+canter*(rock*cos(phase-tip)-.044*Math.sin(phase-1.2)),
  height:-walk*.024*Math.sin(two),
  neck:-walk*(revision<26?.182:.172)*cos(two-FORE)+trot*(revision<26?.050:.040)*cos(two-.45)+canter*nod*cos(phase-air+early)-.090*far,
  // The poll opens a little after the neck has gone down.
  face:walk*(revision<26?.060:.045)*cos(two-FORE-1.05)+trot*.004*cos(two-.75)-canter*.082*(1-.35*gallop)*cos(phase-.70)+.120*far,
  beat:cos(phase-air)
 }
}
// What one horse adds to that by its own way of going (style-table.ts). high is how far the
// core has the trunk above its middle height just now. A horse that jigs lands on every
// single foot of the walk, four times a stride, and its head answers late.
export function ownWave(phase:number,gaits:Gaits,on:number,high:number,{bounce,jig,tilt,rock=1}:{bounce:number,jig:number,tilt:number,rock?:number}){
 const quick=on*gaits.walk*jig,four=4*phase
 return {height:on*(bounce-1)*(gaits.trot+gaits.canter)*high+quick*.011*cos(four-1.1),pitch:on*tilt+quick*.009*cos(four-2.2)+on*gaits.canter*(rock-1)*.078*cos(phase-TIP+.45*gaits.gallop),neck:quick*.034*cos(four-.4)}
}
