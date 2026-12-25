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
 lens:66,          // degrees, as much as he takes in without turning his eyes. With 76 one looked down on a model. With 60 the gloves ended without a cuff over a fence. The next fence is a twenty-fifth smaller than with 64
 // Metres from the middle of the horse with the face at rest. It sits a finger above his eyes and a
 // forearm behind them, so that the withers and the front arch of the saddle cloth stand at the lower edge of the picture:
 // the neck grows out of a horse, and one sits on somebody. With -.12 it was a column that began at the edge, with -.36
 // half of the saddle was in the picture and the fists were at the edge. For this picture his hands come up into it
 // (web/people/ride-fists.ts, which reads its place here, as web/costume/beside.ts does). Head and trunk are left out of
 // the picture by name (web/saddle-view.ts), so nothing else has to be cut off.
 // In motion the withers rock: at -.26 the white fleece under the saddle came up over the edge for a third of all pictures and
 // went again, a flash in each stride. Here it is half of that, and the cloth still stands in the picture nearly all the time.
 forward:-.225,up:2.45,near:.2,
 rest:[.10,2.431], // where his face is then, forward and up
 back:.2,ahead:.32,follow:1, // metres it ever goes back when the forehand comes up and forward when he folds, and how much of the way of his face it makes
 rides:1,          // how much of the way of his face up and down a stride. He stands in the irons and takes most of it up in hip and knee himself
 sinks:.35,        // and how much of it when he folds down onto the neck at the take-off
 down:.35,         // radians it looks down, so that hands and withers are in the picture and the horizon stands at a quarter of its height
 lift:.042,        // and so much less over a fence, where he looks up and on
 land:.014,        // and more on the way down, where he sees his hands and the neck before the ground
 lids:12,          // how quickly his eyes go up to a fence and come back when there is none any more, as at a halt
 into:.23,         // radians he looks into a turn at most,
 round:.26,        // and further into one that is ridden short, where the next fence lies beside him
 neck:.74,         // metres it keeps from the poll of the horse, whatever the horse does with his head
 // His hands stay in the picture: where the horse sinks away under him the lens stays behind
 // them, `most` metres at the most. `at` is their place, 0 the middle and 1 the lower edge, and
 // `from` the metres before that in which it begins.
 hands:{at:.86,from:.08,most:.46,rate:30},
 // The eye for which web/people/ride-fists.ts lays out his fists on the neck, a hand's breadth higher in the picture than it
 // asks for. It looks for the place on the crest that stands at a height of the picture, and from the real eye, which looks
 // down further, there are two or three such places as soon as the neck comes up: the fists leapt from one to the other,
 // 6 % of the picture in one tick. From here there is only one, and they lie before the withers.
 fists:{forward:-.24,up:2.45,down:.28,lens:66},
 // What his eyes are set to: 1 through the metres to his hands, the metres to the next fence at the
 // least and at the most, and the pace, metres a second, between which they go from one to the other.
 eyes:{hands:1.18,far:[4,24],pace:[1.8,3.6],rate:3.5},
 // In a turn the horse leans, and his head goes half a metre to the inside with it. The lens goes along all of
 // the way, or it hangs beside the horse and his arms lie across the neck. This heavily, and with reduced motion.
 leans:{rate:16,calm:7},
 meets:9,          // how quickly his eyes find the height again that is counted anew when the horse lands
 steady:.10,       // how much of the nod of the horse the eyes let through
 // With reduced motion it is the same picture, but nothing of the stride is in it. Before a fence he
 // rises by `stands` metres, slowly, because the neck comes up at the take-off and would hide everything.
 calm:{up:2.47,soft:22,stands:.12,slow:5}
}
// Metres and radians at the setting as it comes, for a canter of six metres a second.
export const ride={
 hang:.0065,       // he stays up through the moment in the air and comes down quicker than he went up
 seat:.0045,back:.006,fore:.004, // the seat gives at each of the three beats: outside hind foot, the diagonal pair, the leading foreleg
 nod:.0024,push:.0016, // the leading foreleg stops the forehand and the eyes drop, the hind foot pushes them up
 sway:.008,roll:.0042, // over to the leading foreleg and back again, half a degree from one side to the other
 fold:.10,lean:.07,drop:.05, // his weight before the movement and behind it
 heavy:.017,dull:.9,   // on the forehand: a degree down, and how much harder the beats become
 pull:.05,arms:.4,     // he pulls: the arms draw the lens forward, so much of it all the time and the rest in the stride
 bank:.27,             // how much of the lean of the horse the horizon takes. A third is the most
 heave:.016,           // seconds more that the eyes come up late at the take-off: together a hand's breadth
 spine:60,             // his spine gives: a third of a tenth of a second passes from the saddle to the eyes. Higher is stiffer
 knees:.105,bow:.012,  // the landing: down through the knees, and the head with it
 stop:.17,dive:.10,    // the horse brakes and his rider doesn't: forward over the neck, and the eyes go down with it, then he sits back
 knock:.011,jar:.010,  // a rail: metres and radians
 wide:5                // degrees the lens opens at a gallop
}
const smooth=(t:number)=>{t=clip(t);return t*t*(3-2*t)}
export type Said={s:Float32Array,turn:number,gaze:number,near:number,down:number,arc:number,shake:number,speed:number,comfort:boolean,cut:boolean,knocks?:readonly Blow[]}
export type Eyes={forward:number,side:number,up:number,down:number,look:number,near:number,roll:number,wide:number}
export function saddle(){
 let last=-1,tall=0,falls=0,gap=0
 const high_=new Spring(),side_=new Spring(),far_=new Spring(),near_=new Spring(),round_=new Spring(),beat=strides(),rise=lateRise(),brakes=runsOn(),soft=smoothly(['ground','pace','lean','weight','heavy','pull','flow'] as const)
 return (eye:Vector3,o:Said):Eyes=>{
  const {s,turn,gaze,comfort,cut}=o
  const t=s[0]/120,step=t-last,dt=cut||last<0||step<0||step>.6?0:step;last=t
  // As he lands the height of the horse is counted anew and leaps by six centimetres in one tick, up or down, while
  // his body, his neck and the hands go on as before. The eyes would hang still for a picture in the middle of coming down.
  // So they keep the height at which he was coming down, and what is missing is made up within a stride's beat.
  if(dt<=0)gap=falls=0;else{gap*=Math.exp(-dt*seat.meets);const leap=s[17]+gap-tall-falls*dt;if(o.down<.05&&Math.abs(leap)>.03)gap=clip(gap-leap,-.12,.12);falls=(s[17]+gap-tall)/dt}
  const h=s[17]+gap;tall=h
  if(comfort){const body=high_.track(h,dt,seat.calm.soft);return {forward:seat.forward,side:side_.track(eye.z,dt,seat.leans.calm),up:seat.calm.up+.85*body+seat.calm.stands*near_.track(o.near,dt,seat.calm.slow),down:seat.down,look:0,near:seat.near,roll:0,wide:0}}
  const k=strength(o.shake),much=Math.min(1,k)
  const g=soft(t,cut,{ground:[s[19]<0?1:0,11],pace:[fast(s[4]),2.6],lean:[balance(s[4],s[32],0,s[19]<0?0:1,s[13]).roll,6],
   weight:[s[told.weight]??0,9],heavy:[s[told.forehand]??0,3],pull:[s[told.against]??0,5],flow:[s[told.flow]??0,1]})
  const b=beat(s,cut,g.flow,g.heavy*ride.dull),hard=k*g.ground
  // The pose carries the face through every stride and every jump. The setting takes the stride
  // out of it. What keeps the lens out of the neck when he folds stays.
  const own=g.ground*(.25+.75*much)+(1-g.ground)*(.6+.4*much)
  // Going down he comes along, or his hands would drop out of the picture.
  const goes=.16*Math.tanh(own*1.05*(eye.y-h-seat.rest[1])/.16),sunk=.5*(goes-Math.hypot(goes,.01))
  const body=high_.track(.97*h+g.ground*seat.rides*goes+(1-g.ground)*(goes-(1-seat.sinks)*sunk),dt,ride.spine)+(.25+.5*(high_.v-Math.hypot(high_.v,.5)))*1.3/ride.spine
  const on=far_.track(own*seat.follow*(eye.x-seat.rest[0]),dt,ride.spine),far=on<0?seat.back:seat.ahead
  const land=k*landing(o.down)*clip(s[4]/5)*clip(.45+beat.top()),hit=k*knock(o.knocks,s[0])
  const thrown=much*g.ground*brakes(t,s[4],cut)
  const tug=g.pull*(ride.arms+(1-ride.arms)*b.pull),before=Math.max(0,g.weight),behind=Math.max(0,-g.weight),flat=.5+.5*g.ground
  const forward=seat.forward+far*Math.tanh(on/far)+much*(flat*(ride.fold*before-ride.lean*behind)+ride.pull*tug)+ride.stop*thrown
  const up=seat.up+body-much*rise(t,body,ride.heave,cut)+much*flat*(-ride.drop*before+.3*ride.drop*behind)-ride.knees*land+hard*(ride.hang*b.hang-ride.seat*b.sit-ride.back*b.pair-ride.fore*b.fore)-ride.knock*hit
  const meet=o.arc>=0?smooth((o.arc-.55)/.4):1-smooth((o.down-.12)/.6)
  const down=seat.down+near_.track(seat.land*(.4+.6*much)*meet-seat.lift*o.near-seat.steady*much*s[18]*(.35+.65*g.ground),dt,seat.lids)
   +much*ride.heavy*g.heavy+hard*(ride.nod*b.fore-ride.push*b.sit)+ride.bow*land+ride.dive*thrown+ride.jar*hit
  return {forward,up,down,near:seat.near,
   side:side_.track(eye.z,dt,seat.leans.rate)+hard*ride.sway*b.sway,
   // Look a few degrees into the curve, not all the way to a fence behind the horse on a rollback.
   look:seat.into*Math.tanh(.65*turn+1.09*gaze)+seat.round*round_.track(Math.sign(s[32])*smooth((Math.abs(s[32])-follow.tight[0])/(follow.tight[1]-follow.tight[0])),dt,follow.ahead),
   roll:-much*ride.bank*g.lean+hard*ride.roll*b.sway*(1+.4*g.flow)+.5*ride.jar*hit*knock.side(o.knocks,s[0]),
   wide:ride.wide*g.pace*Math.min(1,2*k)*o.speed+1.6*clip(h/1.2)*much
  }
 }
}
