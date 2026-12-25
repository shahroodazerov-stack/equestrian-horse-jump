// The view from the saddle. The lens sits in the face of the rider and goes where his
// body takes it. His eyes hold the horizon, so it is the horse that works in front of
// them: neck, ears and hands. What the horse does to him is written down here beat by
// beat. All of it follows from the state of the ride, so a replay repeats it.
import type {Vector3} from 'three'
import {balance} from '../equitation'
import {type Blow,fast,knock,landing,lateRise,runsOn,smoothly,strength,strides,stumble,told} from '../feel'
import {clip} from '../mesh'
import {Spring} from '../pursuit'
import {follow} from './follow'
export const seat={
 lens:61,          // degrees, as much as he takes in without turning his eyes. With 76 one looked down on a model, with 66 on a small horse
 // Metres from the middle of the horse with the face at rest. It sits a finger above his eyes and two hands behind them,
 // so that the front arch of the saddle cloth closes the picture below: the neck grows out of a pair of shoulders, and one
 // sits on somebody. With -.12 it was a column that began at the edge. The withers rock in every stride: at -.225 the front
 // edge of the cloth was in the picture for a fifth of a round, at -.40 nearly always, and the horse was small. From lower down and
 // nearer he fills the picture, and the cloth stays in it because the eyes go with the withers more than they did. For this picture his
 // hands come up into it (web/people/ride-fists.ts, which reads its place here, as web/costume/beside.ts does). Head and trunk are
 // left out of the picture by name (web/saddle-view.ts), and so is the fleece under the saddle, whose edge came and went.
 forward:-.30,up:2.30,near:.2,
 rest:[.10,2.431], // where his face is then, forward and up
 back:.2,ahead:.28,follow:1, // metres it ever goes back when the forehand comes up and forward when he folds, and how much of the way of his face it makes
 surge:-.4,       // how much of its way forward and back in a stride it makes on the ground. The withers go the other way: they come back as they come up, and with him
 rides:1.35,       // how much of the way of his face up and down a stride. With 1 he hung above a horse that worked under him, with more he is carried by it: half a foot in a canter
 sinks:.35,        // and how much of it when he folds down onto the neck at the take-off
 down:.355,        // radians it looks down, so that hands and withers are in the picture and the horizon stands at a fifth of its height
 lift:.042,        // and so much less over a fence, where he looks up and on
 stands:.15,sits:.14,slow:8,tall:[25,13], // metres he grows tall and sits back on his way to a fence, between so many metres before it, and until he is over the top: he sees the fence over the ears, the neck comes up beneath him and not into the lens, and his shoulders stay below it. This quickly
 land:.014,        // and more on the way down, where he sees his hands and the neck before the ground
 lids:12,          // how quickly his eyes go up to a fence and come back when there is none any more, as at a halt
 into:.23,         // radians he looks into a turn at most,
 round:.26,        // and further into one that is ridden short, where the next fence lies beside him
 neck:.74,         // metres it keeps from the poll of the horse, whatever the horse does with his head
 // His hands stay in the picture: where the horse sinks away under him the lens stays behind
 // them, `most` metres at the most. `at` is their place, 0 the middle and 1 the lower edge, `calm` the same with reduced motion, and
 // `from` the metres before that in which it begins.
 hands:{at:.77,calm:.86,from:.08,most:.46,rate:30},
 // And neither his shoulders nor his belt, `belt` metres ahead of the hip and above it, ever come into it: `below` is their place,
 // 1 the lower edge, `soft` the metres before that in which it begins, `far` the metres that the lens goes forward for it at the most.
 own:{below:1.08,soft:.04,far:.8,rate:28,belt:[.04,.15]},
 // What his eyes are set to: 1 through the metres to his hands, the metres to the next fence at the
 // least and at the most, and the pace, metres a second, between which they go from one to the other.
 eyes:{hands:1.18,far:[4,24],pace:[1.8,3.6],rate:3.5},
 // In a turn the horse leans, and his head goes half a metre to the inside with it. The lens goes along all of
 // the way, or it hangs beside the horse and his arms lie across the neck. This heavily, and with reduced motion.
 leans:{rate:16,calm:7},
 meets:9,          // how quickly his eyes find the height again that is counted anew when the horse lands
 steady:.20,       // how much of the nod of the horse the eyes let through
 // With reduced motion it is the same picture, but nothing of the stride is in it. Before a fence he
 // rises by `stands` metres, slowly, because the neck comes up at the take-off and would hide everything, and
 // goes forward by `goes`, as he folds: from behind his shoulders one saw both sleeves end. With .19 they still did for more than a
 // hundredth of the round, and with .21 the cloth is gone for more than a tenth of it. `wide` degrees more keep both hands in the picture.
 calm:{up:2.36,soft:22,stands:.14,goes:.2035,slow:5,wide:3.7}
}
// Metres and radians at the setting as it comes, for a canter of six metres a second.
export const ride={
 hang:.010,        // he stays up through the moment in the air and comes down quicker than he went up
 seat:.007,back:.009,fore:.006, // the seat gives at each of the three beats: outside hind foot, the diagonal pair, the leading foreleg
 nod:.0030,push:.0020, // the leading foreleg stops the forehand and the eyes drop, the hind foot pushes them up
 sway:.008,roll:.0042, // over to the leading foreleg and back again, half a degree from one side to the other
 long:.35,short:.25,   // a stride of the gallop goes so much further forward and back, and one of a collected horse so much less,
 flat:.12,high:.15,    // and so much less up and down, and so much more
 paces:3.6,hammer:1.6, // a walk rocks him from side to side, a trot knocks from below: so many times what a canter would do
 learns:1.3,           // how much of it within one stride the lens learns of what his head makes from side to side with every stride, to leave it out
 fold:.10,lean:.07,drop:.05, // his weight before the movement and behind it
 light:.05,sits:.035,tall:.02, // with nothing before him he is up in the irons and nearer to the ears, in the last three strides he sits back and grows tall
 heavy:.017,dull:.9,   // on the forehand: a degree down, and how much harder the beats become
 pull:.075,arms:.4,    // he pulls: the arms draw the lens forward, so much of it all the time and the rest in the stride
 bank:.27,             // how much of the lean of the horse the horizon takes. A third is the most
 heave:.016,           // seconds more that the eyes come up late at the take-off: together a hand's breadth
 spine:60,             // his spine gives: a third of a tenth of a second passes from the saddle to the eyes. Higher is stiffer
 knees:.115,bow:.018,on:.07, // the landing: down through the knees, the head with it, and on over the hands
 stop:.22,dive:.12,    // the horse brakes and his rider doesn't: forward over the neck, and the eyes go down with it, then he sits back
 knock:.017,jar:.013,  // a rail: metres and radians
 trip:.13,falls:.035,late:12, // a stumble: metres that the horse is gone from under him, radians that the eyes go down after him, and ticks that he is later than the horse
 wide:5                // degrees the lens opens at a gallop
}
const smooth=(t:number)=>{t=clip(t);return t*t*(3-2*t)}
export type Said={aids?:{room:number,waits:number},s:Float32Array,turn:number,gaze:number,near:number,rises?:number,down:number,arc:number,shake:number,speed:number,comfort:boolean,cut:boolean,knocks?:readonly Blow[]}
export type Eyes={forward:number,side:number,up:number,down:number,look:number,near:number,roll:number,wide:number}
export function saddle(){
 let last=-1,tall=0,falls=0,gap=0
 const high_=new Spring(),side_=new Spring(),mid_=new Spring(),grows=new Spring(),leans=new Spring(),far_=new Spring(),near_=new Spring(),round_=new Spring(),beat=strides(),rise=lateRise(),brakes=runsOn(),soft=smoothly(['ground','pace','lean','weight','heavy','pull','flow','walk','trot','short','room','waits','canters'] as const);let cos_=0,sin_=0,phase=0
 return (eye:Vector3,o:Said):Eyes=>{
  const {s,turn,gaze,comfort,cut}=o
  const t=s[0]/120,step=t-last,dt=cut||last<0||step<0||step>.6?0:step;last=t
  // As he lands the height of the horse is counted anew and leaps by six centimetres in one tick, up or down, while
  // his body, his neck and the hands go on as before. The eyes would hang still for a picture in the middle of coming down.
  // So they keep the height at which he was coming down, and what is missing is made up within a stride's beat.
  if(dt<=0)gap=falls=0;else{gap*=Math.exp(-dt*seat.meets);const leap=s[17]+gap-tall-falls*dt;if(o.down<.05&&Math.abs(leap)>.03)gap=clip(gap-leap,-.12,.12);falls=(s[17]+gap-tall)/dt}
  const h=s[17]+gap;tall=h
  if(comfort){const body=high_.track(h,dt,seat.calm.soft),up=near_.track(o.near,dt,seat.calm.slow);return {forward:seat.forward+seat.calm.goes*up,side:side_.track(eye.z,dt,seat.leans.calm),up:seat.calm.up+.85*body+seat.calm.stands*up,down:seat.down,look:0,near:seat.near,roll:0,wide:seat.calm.wide}}
  const k=strength(o.shake),much=Math.min(1,k)
  const g=soft(t,cut,{ground:[s[19]<0?1:0,11],pace:[fast(s[4]),2.6],lean:[balance(s[4],s[32],0,s[19]<0?0:1,s[13]).roll,6],
   weight:[s[told.weight]??0,9],heavy:[s[told.forehand]??0,3],pull:[s[told.against]??0,5],flow:[s[told.flow]??0,1],
   walk:[s[6]===1?1:0,6],trot:[s[6]===2?1:0,6],short:[clip((s[13]-.35)/.5),4],canters:[s[19]<0&&o.down>.45?1:0,s[19]<0?3:20],room:[o.aids?.room??0,8],waits:[o.aids?.waits??0,8]})
  // His head goes from side to side by four centimetres with every stride, and nobody looks through that for ninety seconds. The lens
  // goes with it into a turn, but what comes again with each stride it learns and leaves out. How he sways is written in the table.
  const a=2*Math.PI*s[7],swings=eye.z-mid_.track(eye.z,dt,4)-cos_*Math.cos(a)-sin_*Math.sin(a)
  const on_=s[7]-phase;phase=s[7]
  if(cut||dt<=0&&step!==0)cos_=sin_=0;else if(s[19]<0&&s[6]){const m=2*ride.learns*Math.max(0,on_-Math.round(on_))*swings;cos_+=m*Math.cos(a);sin_+=m*Math.sin(a)}
  const aside=eye.z-g.ground*(cos_*Math.cos(a)+sin_*Math.sin(a))
  const b=beat(s,cut,g.flow,g.heavy*ride.dull),hard=k*g.ground,flat_=1+ride.long*g.pace-ride.short*g.short,high=1-ride.flat*g.pace+ride.high*g.short,knocks=1+(ride.hammer-1)*g.trot,sways=1+(ride.paces-1)*g.walk
  // The pose carries the face through every stride and every jump. The setting takes the stride
  // out of it. What keeps the lens out of the neck when he folds stays.
  const own=g.ground*(.25+.75*much)+(1-g.ground)*(.6+.4*much)
  // Going down he comes along, or his hands would drop out of the picture.
  const goes=.16*Math.tanh(own*1.05*(eye.y-h-seat.rest[1])/.16),sunk=.5*(goes-Math.hypot(goes,.01))
  const body=high_.track(.97*h+g.ground*high*seat.rides*goes+(1-g.ground)*(goes-(1-seat.sinks)*sunk),dt,ride.spine)+(.25+.5*(high_.v-Math.hypot(high_.v,.5)))*1.3/ride.spine
  const lies=leans.track(eye.x-seat.rest[0],dt,5+30*(1-g.canters)),on=far_.track(own*seat.follow*(lies+(1-g.canters*(1-seat.surge*flat_))*(eye.x-seat.rest[0]-lies)),dt,ride.spine),far=on<0?seat.back:seat.ahead
  const land=k*landing(o.down)*clip(s[4]/5)*clip(.45+beat.top()),hit=k*knock(o.knocks,s[0]),fell=much*stumble(o.knocks,s[0]-ride.late)
  const thrown=much*g.ground*brakes(t,s[4],cut)
  const tug=g.pull*(ride.arms+(1-ride.arms)*b.pull),before=Math.max(0,g.weight),behind=Math.max(0,-g.weight),flat=.5+.5*g.ground
  const tall_=grows.track(o.rises??o.near,dt,seat.slow),forward=seat.forward-seat.sits*tall_+far*Math.tanh(on/far)+much*(flat*(ride.fold*before-ride.lean*behind)+ride.pull*tug+ride.light*g.room-ride.sits*g.waits)+ride.stop*thrown+ride.on*land+.4*ride.trip*fell
  const up=seat.up+seat.stands*tall_+body-much*rise(t,body,ride.heave,cut)+much*flat*(-ride.drop*before+.3*ride.drop*behind)-ride.knees*land+hard*knocks*(ride.hang*b.hang-ride.seat*b.sit-ride.back*b.pair-ride.fore*b.fore)-ride.knock*hit-ride.trip*fell+much*ride.tall*g.waits
  const meet=o.arc>=0?smooth((o.arc-.55)/.4):1-smooth((o.down-.12)/.6)
  const down=seat.down+near_.track(seat.land*(.4+.6*much)*meet-seat.lift*o.near-seat.steady*much*s[18]*(.35+.65*g.ground),dt,seat.lids)
   +much*ride.heavy*g.heavy+hard*(ride.nod*b.fore-ride.push*b.sit)+ride.bow*land+ride.dive*thrown+ride.jar*hit+ride.falls*fell
  return {forward,up,down,near:seat.near,
   side:side_.track(aside,dt,seat.leans.rate)+hard*sways*ride.sway*b.sway,
   // Look a few degrees into the curve, not all the way to a fence behind the horse on a rollback.
   look:seat.into*Math.tanh(.65*turn+1.09*gaze)+seat.round*round_.track(Math.sign(s[32])*smooth((Math.abs(s[32])-follow.tight[0])/(follow.tight[1]-follow.tight[0])),dt,follow.ahead),
   roll:-much*ride.bank*g.lean+hard*ride.roll*b.sway*(1+.4*g.flow)+.5*ride.jar*hit*knock.side(o.knocks,s[0]),
   wide:ride.wide*g.pace*Math.min(1,2*k)*o.speed+1.6*clip(h/1.2)*much
  }
 }
}
