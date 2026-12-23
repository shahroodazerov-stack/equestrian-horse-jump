// How the trunk, the neck and the head of a horse travel through one stride.
// docs/gaits.md holds the measurements and their sources; in short:
//  walk    the trunk tips up over each forefoot and the head sinks there, twice a
//          stride. The croup travels farther than the withers.
//  trot    head and withers go up and down twice, alike on both diagonals. One nod
//          for a whole stride is the sign by which a vet finds a lame forelimb.
//  canter  the trunk is highest in front over the first hind foot and lowest over
//          the leading forefoot, about 8 degrees. The neck turns half as far and
//          stands highest in the moment in the air, so that the head rises and
//          falls by more than the withers without pumping.
// Angles are in radians, positive lifts the nose. Nothing here goes back to the
// riding core: the heights and angles that it still counts are taken out again.
import {clip} from '../mesh'

const cos=Math.cos,smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// Weights of the gaits, by speed. The core walks up to 2.24 m/s, trots up to 4.32
// and starts the canter with a jump in the phase, so that everything that follows
// the phase stands still at that speed: the trot has faded and the canter begins.
export type Gaits={walk:number,trot:number,canter:number,gallop:number}
export const gaits=(speed:number):Gaits=>({
 walk:1-smooth((speed-1.7)/.54),trot:smooth((speed-1.55)/1.29)*(1-smooth((speed-3.5)/.8)),
 canter:smooth((speed-4.32)/.7),gallop:smooth((speed-6.55)/2.72)
})

// Phase of the stride at which each wave stands highest. Phase nought is the
// left hind at walk and trot and the first hind foot at the canter.
const FORE=.82,TIP=.754,AIR=-.754

export type Trunk={pitch:number,height:number,neck:number,face:number,beat:number}
// loaded and astride run to nought in the air, where the phase of the stride is
// held, and back over the landing. The canter takes longer to come back.
export function trunkWave(phase:number,gaits:Gaits,loaded:number,astride:number):Trunk{
 const walk=loaded*gaits.walk,trot=loaded*gaits.trot,canter=astride*gaits.canter,{gallop}=gaits
 const two=2*phase,tip=TIP-.45*gallop,air=AIR-.25*gallop,rock=.070+.022*gallop,nod=.070+.018*gallop
 // .044 sin and .024 sin are the rocking and the rise of the riding core.
 return {
  pitch:walk*.044*cos(two-FORE)+canter*(rock*cos(phase-tip)-.044*Math.sin(phase-1.2)),
  height:-walk*(.007*cos(two-FORE)+.024*Math.sin(two)),
  neck:-walk*.131*cos(two-FORE)+trot*.035*cos(two-.75)+canter*nod*cos(phase-air),
  // The poll opens a little after the neck has gone down.
  face:walk*.044*cos(two-FORE-1.05)+trot*.004*cos(two-.75)-canter*.082*(1-.35*gallop)*cos(phase-.70),
  beat:cos(phase-air)
 }
}
