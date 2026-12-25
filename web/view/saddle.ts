// The view from the saddle. The lens sits in the face of the rider and goes where his
// body takes it. His eyes hold the horizon, so it is the horse that works in front of
// them: neck, ears and hands. What the horse does to him is written down here beat by
// beat. All of it follows from the state of the ride, so a replay repeats it.
import type {Vector3} from 'three'
import {balance} from '../equitation'
import {type Blow,fast,knock,landing,lateRise,runsOn,smoothly,strength,strides,told} from '../feel'
import {clip} from '../mesh'
import {Spring} from '../pursuit'
import {follow} from './follow'
export const seat={
 lens:60,          // degrees, as much as he takes in without turning his eyes. With 76 one looked down on a model
 // Metres from the middle of the horse with the face at rest. It sits at the height of
 // his eyes and a hand's breadth behind them. For this picture his hands come up into it
 // (`seen` in web/people/ride-pose.ts). Head and trunk are left out of
 // the picture by name (web/saddle-view.ts), so nothing else has to be cut off.
 forward:.02,up:2.41,near:.2,
 back:.2,ahead:.45,follow:1.15, // metres it ever goes back when the forehand comes up and forward when he folds, and how much of the way of his face it makes
 down:.262,        // radians it looks down, so that the hands are in the picture
 lift:.035,        // and so much less over a fence, where he looks up and on
 land:.082,        // and more on the way down, where he sees his hands and the neck before the ground
 reach:.8,         // radians he looks further down for each metre that he is lifted over his hands, or they would leave the picture
 lids:12,          // how quickly his eyes go up to a fence and come back when there is none any more, as at a halt
 after:18,         // how quickly that follows, in parts of the rest a second
 round:.26,        // radians he looks further into a turn that is ridden short, where the next fence lies beside him
 neck:.74,         // metres it keeps from the poll of the horse, whatever the horse does with his head
 steady:.12,       // how much of the nod of the horse the eyes let through
 calm:{forward:.26,up:2.29,near:.27,neck:.74,soft:22} // with reduced motion, where the lens keeps its old place in front of the face
}
// Metres and radians at the setting as it comes, for a canter of six metres a second.
export const ride={
 hang:.0065,       // he stays up through the moment in the air and comes down quicker than he went up
 seat:.0045,back:.006,fore:.004, // the seat gives at each of the three beats: outside hind foot, the diagonal pair, the leading foreleg
 nod:.0024,push:.0016, // the leading foreleg stops the forehand and the eyes drop, the hind foot pushes them up
 sway:.009,roll:.0062, // over to the leading foreleg and back again, .7 degrees from one side to the other
 fold:.10,lean:.07,drop:.05, // his weight before the movement and behind it
 heavy:.017,dull:.9,   // on the forehand: a degree down, and how much harder the beats become
 pull:.05,arms:.4,     // he pulls: the arms draw the lens forward, so much of it all the time and the rest in the stride
 bank:.27,             // how much of the lean of the horse the horizon takes. A third is the most
 heave:.016,           // seconds more that the eyes come up late at the take-off: together a hand's breadth
 spine:60,             // his spine gives: a third of a tenth of a second passes from the saddle to the eyes. Higher is stiffer
 knees:.105,bow:.012,  // the landing: down through the knees, and the head with it
 stop:.17,dive:.10,    // the horse brakes and his rider doesn't: forward over the neck, and the eyes go down with it, then he sits back
 knock:.011,jar:.010,  // a rail: metres and radians
 wide:3                // degrees the lens opens at a gallop
}
const smooth=(t:number)=>{t=clip(t);return t*t*(3-2*t)}
export type Said={s:Float32Array,turn:number,gaze:number,near:number,down:number,arc:number,shake:number,speed:number,comfort:boolean,cut:boolean,knocks?:readonly Blow[]}
export type Eyes={forward:number,side:number,up:number,down:number,look:number,near:number,roll:number,wide:number}
export function saddle(){
 let last=-1
 const high_=new Spring(),far_=new Spring(),near_=new Spring(),round_=new Spring(),beat=strides(),rise=lateRise(),brakes=runsOn(),gaze_=smoothly(['over'] as const),soft=smoothly(['ground','pace','lean','weight','heavy','pull','flow'] as const)
 return (eye:Vector3,o:Said):Eyes=>{
  const {s,turn,gaze,comfort,cut}=o,h=s[17]
  const t=s[0]/120,step=t-last,dt=cut||last<0||step<0||step>.6?0:step;last=t
  // Where he lands the height of the horse falls by six centimetres in one tick.
  if(comfort){const body=high_.track(h,dt,seat.calm.soft);return {forward:seat.calm.forward,side:0,up:seat.calm.up+.85*body,down:Math.atan(1.02/11.74+.25*body/11.74),look:0,near:seat.calm.near,roll:0,wide:0}}
  const k=strength(o.shake),much=Math.min(1,k)
  const g=soft(t,cut,{ground:[s[19]<0?1:0,11],pace:[fast(s[4]),2.6],lean:[balance(s[4],s[32],0,s[19]<0?0:1,s[13]).roll,6],
   weight:[s[told.weight]??0,9],heavy:[s[told.forehand]??0,3],pull:[s[told.against]??0,5],flow:[s[told.flow]??0,1]})
  const b=beat(s,cut,g.flow,g.heavy*ride.dull),hard=k*g.ground
  // The pose carries the face through every stride and every jump. The setting takes the stride
  // out of it. What keeps the lens out of the neck when he folds stays.
  const own=g.ground*(.25+.75*much)+(1-g.ground)*(.6+.4*much)
  // Going down he comes along, or his hands would drop out of the picture.
  const body=high_.track(.97*h+.16*Math.tanh(own*1.05*(eye.y-h-2.431)/.16),dt,ride.spine)+(.25+.5*(high_.v-Math.hypot(high_.v,.5)))*1.3/ride.spine
  const on=far_.track(own*seat.follow*(eye.x-.222),dt,ride.spine),far=on<0?seat.back:seat.ahead
  const land=k*landing(o.down)*clip(s[4]/5)*clip(.45+beat.top()),hit=k*knock(o.knocks,s[0])
  const thrown=much*g.ground*brakes(t,s[4],cut)
  const tug=g.pull*(ride.arms+(1-ride.arms)*b.pull),before=Math.max(0,g.weight),behind=Math.max(0,-g.weight),flat=.5+.5*g.ground
  const forward=seat.forward+far*Math.tanh(on/far)+much*(flat*(ride.fold*before-ride.lean*behind)+ride.pull*tug)+ride.stop*thrown
  const up=seat.up+body-much*rise(t,body,ride.heave,cut)+much*flat*(-ride.drop*before+.3*ride.drop*behind)-ride.knees*land+hard*(ride.hang*b.hang-ride.seat*b.sit-ride.back*b.pair-ride.fore*b.fore)-ride.knock*hit
  // Lifted over his hands he looks a little further down, or they would leave the picture.
  // Not at once: on the way down his face stays up while the horse sinks away, and the
  // horizon fell by three quarters of a percent of the picture in a hundredth of a second.
  const high=gaze_(t,cut,{over:[body-.97*h-.05,seat.after]}).over,meet=o.arc>=0?smooth((o.arc-.55)/.4):1-smooth((o.down-.12)/.4)
  const down=seat.down+seat.reach*.5*(high+Math.hypot(high,.02))-seat.lift*near_.track(o.near,dt,seat.lids)+seat.land*(.4+.6*much)*meet-seat.steady*much*s[18]*(.35+.65*g.ground)
   +much*ride.heavy*g.heavy+hard*(ride.nod*b.fore-ride.push*b.sit)+ride.bow*land+ride.dive*thrown+ride.jar*hit
  return {forward,up,down,near:seat.near,
   side:.05*Math.tanh(eye.z/.2)*own+hard*ride.sway*b.sway,
   // Look a few degrees into the curve, not all the way to a fence behind the horse on a rollback.
   look:.115*Math.tanh(.65*turn+1.09*gaze)+seat.round*round_.track(Math.sign(s[32])*smooth((Math.abs(s[32])-follow.tight[0])/(follow.tight[1]-follow.tight[0])),dt,follow.ahead),
   roll:-much*ride.bank*g.lean+hard*ride.roll*b.sway*(1+.4*g.flow)+.5*ride.jar*hit*knock.side(o.knocks,s[0]),
   wide:ride.wide*g.pace*Math.min(1,2*k)*o.speed+1.6*clip(h/1.2)*much
  }
 }
}
