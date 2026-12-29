// What a horse shows from behind: how the pelvis rolls, turns and tips, how the
// back bends to the side and how the quarters swing across, over one stride.
// The curves are those of two studies with cameras (docs/gaits.md, G and N), read
// off their pictures as sums of a few waves and enlarged from the mean curve of
// all horses to the range of a single one. In short:
//  walk    as a hind foot leaves the ground its side of the croup drops, quickly,
//          and comes up again under load. That side of the pelvis goes forward with
//          the leg and the ribs swing away from it.
//  trot    the same, once for each diagonal, half as wide, with a small dip as the
//          hind foot takes the weight.
//  canter  the quarters swing across once in a stride and the back bends over the
//          leading hind foot. The roll follows the feet, because it is widest where
//          a flying change swaps the legs.
// Angles are in radians. roll above nought lowers the right side, yaw turns the nose
// to the left, bend is hollow on the right. Phase nought is the left hind at walk and
// trot and the first hind foot at the canter, left and right swap with the lead.
import {clip} from '../mesh'
import {hindsAhead,hindsOf} from './gait-change'
import type {Gaits} from './gait-trunk'

const deg=Math.PI/180
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// [harmonic, cosine, sine] in degrees.
type Wave=[number,number,number][]
const at=(w:Wave,p:number)=>w.reduce((a,[n,c,s])=>a+c*Math.cos(n*p)+s*Math.sin(n*p),0)*deg
const WALK={
 roll:[[1,-.68,3.65],[3,-1.33,-.56],[5,.12,-.37]] as Wave,
 yaw:[[1,-4.70,-.19],[3,0,-.24]] as Wave,
 bend:[[1,-5.4,1.44],[3,-.35,-.28]] as Wave,
 dock:[[2,-1.4,2.6]] as Wave,
 swing:[[1,.55,-.28],[3,-.75,1.12]] as Wave
}
const TROT={
 roll:[[1,-.33,3.5],[3,1.42,-.33],[5,.36,.05]] as Wave,
 yaw:[[1,-1.62,-1.32]] as Wave,
 bend:[[1,-3.1,-1.15],[3,-.17,-.46]] as Wave,
 dock:[[2,-3.2,-.27]] as Wave
}
// For the right lead.
const CANTER={
 yaw:[[1,-.24,.70],[2,1.38,-.46],[3,-1.08,-.12]] as Wave,
 bend:[[1,.45,1.64],[2,1.56,-.47],[3,-1.25,-.03]] as Wave,
 swing:[[1,-.53,-1.83],[2,-.53,-.51]] as Wave
}
export type Rear={lift:number,roll:number,yaw:number,tip:number,bend:number,swing:number,sway:number,ribs:number,load:number}
export function rearWave(phase:number,lead:number,gaits:Gaits,loaded:number,astride:number,rate=0):Rear{
 const walk=loaded*gaits.walk,trot=loaded*gaits.trot*(1-gaits.walk),canter=astride*gaits.canter
 // The lead changes where the phase wraps. The waves of the canter are small there
 // and are taken to nothing, so that nothing jumps when the sign does. In a short stride of four a second that share of it is
 // three ticks long, and his quarters were thrown over by it: there it takes a longer share.
 const turn=phase/(2*Math.PI),side=(lead||1)*smooth(Math.min(turn,1-turn)/Math.min(.24,.10*Math.max(1,rate/1.9)))*canter,quick=1-.35*gaits.gallop
 const bend=walk*at(WALK.bend,phase)+trot*at(TROT.bend,phase)+side*quick*at(CANTER.bend,phase)
 return {
  // Over each hind foot that carries the croup stands higher than the back alone would have it.
  lift:walk*.015*Math.cos(2*phase-3.9),
  // A little wider than the mean horse of G and N: from the saddle and from behind this is what
  // tells that there is an animal under it, and R has 13 degrees at the points of the hips at the walk.
  roll:1.07*walk*at(WALK.roll,phase)+1.22*trot*at(TROT.roll,phase),
  yaw:walk*at(WALK.yaw,phase)+trot*at(TROT.yaw,phase)+.85*side*quick*at(CANTER.yaw,phase)
   // The inside hip is carried forward for the whole of the stride.
   +side*.038*(.5-.5*Math.cos(phase)),
  // The studies count the dock upwards, we count the nose.
  tip:-walk*at(WALK.dock,phase)-trot*at(TROT.dock,phase),
  bend,
  // The whole body turns a little about its middle, quarters one way and shoulders
  // the other. Printed with the quarters to the left above nought.
  swing:-walk*at(WALK.swing,phase)-side*quick*at(CANTER.swing,phase),
  // The weight goes over to the side whose two feet carry it at the walk.
  sway:walk*.016*Math.cos(phase-5.78)+trot*.007*Math.cos(phase-.2),
  // The middle of the back stands out where the bend is round: half the angle over
  // the two halves of the back, .31 and .37 m long, and what the skin in front and behind gives.
  ribs:-(.28-.02*trot+.03*canter)*bend,load:canter
 }
}
// At the canter roll and tip of the hips hang on the hind feet (pelvis.ts), and there every horse was the same: from
// behind six of them could not be told apart. This is what each one adds by his own way of going, roll and back of
// style-table.ts: a cob falls from one hip onto the other, a dressage mare sits down in it, a thoroughbred stays level.
export function ownHips(s:Float32Array,canter:number,{roll,back}:{roll:number,back:number},version:number){
 const [left,right]=hindsAhead(s,version),height=Math.tanh(9*hindsOf(s,version)),split=Math.tanh(1.84*(right-left)),gather=Math.tanh(1.83*(right+left+1.42))
 return {roll:-canter*.78*(roll-1)*(.079*height+.012*split),tip:canter*.60*(back-1)*.068*gather}
}
// The place under the saddle, against the trunk as a whole. A back is no board: the ribs roll
// over with every hind foot, first the pelvis and a moment later the saddle, and half of it
// still arrives at the withers. The range grows from the withers to the hips (docs/gaits.md R):
// 4 to 13 degrees at the walk, so 8 under the saddle; 3 to 6 at the trot; 8 at the canter.
//  walk    the belly swings away from the hind leg that comes forward, and that side of the
//          saddle sinks and is carried on with it. This is what takes the rider's hips along.
//  trot    the saddle tips up in front while the diagonal takes the weight and down again as
//          it leaves the ground, and goes over to the other side from one contact to the next [S].
//  canter  the inside goes down and forward once in every stride, and the back lifts as both
//          hind feet reach under and falls away behind the push.
// rise and side in metres, side to the right. Nought in the air and at the halt.
export type Ribs={rise:number,side:number,roll:number,yaw:number,tilt:number}
export function ribWave(phase:number,lead:number,gaits:Gaits,loaded:number,astride:number):Ribs{
 const walk=loaded*gaits.walk,trot=loaded*gaits.trot*(1-gaits.walk),canter=astride*gaits.canter,two=2*phase
 const turn=phase/(2*Math.PI),in_=(lead||1)*smooth(Math.min(turn,1-turn)/.16)*canter,quick=1-.30*gaits.gallop
 return {
  rise:walk*.005*Math.cos(two-.6)+trot*.005*Math.cos(two-.4)+canter*quick*.011*Math.cos(phase+.35),
  side:walk*.004*Math.cos(phase+.26)+trot*.006*Math.cos(phase-.35)-in_*quick*.012*Math.sin(phase-.35),
  roll:deg*(walk*(3.7*Math.sin(phase-.30)+.55*Math.sin(3*phase-2.1))+trot*1.9*Math.cos(phase-2.55)+in_*quick*(5.4*(.5-.5*Math.cos(phase-.25))-1.6*Math.sin(phase+.5))),
  yaw:deg*(walk*2.4*Math.cos(phase-3.35)+trot*1.2*Math.cos(phase-3.9)+in_*quick*(1.6*Math.sin(phase-.5)+.9*Math.sin(two))),
  tilt:deg*(walk*.5*Math.cos(two-2.6)+canter*(1-.8*gaits.gallop)*.6*Math.cos(phase-.3))
 }
}

// How hard each side of the quarters pushes, 0 to 1: the foot is down and has
// passed under the hip. In the air and in the swing the muscle hangs loose.
export function pushing(x:number,y:number,speed:number){
 const down=1-smooth((y-.004)/.05),behind=smooth((.10-(x+.71))/.42)
 return down*(.25+.75*behind)*smooth(speed/1.2)
}
