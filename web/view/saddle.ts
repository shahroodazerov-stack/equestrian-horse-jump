// The view from the saddle. The lens sits in the face of the rider and goes where his
// body takes it. His eyes hold the horizon, so it is the horse that works in front of
// them: neck, ears and hands. What the horse does to him is written down here beat by
// beat. All of it follows from the state of the ride, so a replay repeats it.
import type {Vector3} from 'three'
import {balance} from '../equitation'
import {type Blow,comesDown,doubts,fast,halted,knock,lateRise,presses,pushes,runsOn,smoothly,strength,strides,stumble,told,type Weight} from '../feel'
import {clip} from '../mesh'
import {Spring} from '../pursuit'
import {follow} from './follow'
export const seat={
 lens:62,          // degrees, as much as he takes in without turning his eyes. With 76 one looked down on a model
 // Metres from the middle of the horse with the face at rest: over the withers, as he sits in a light seat. In the films that riders
 // make with a camera on the helmet the neck is a wall in the middle of the picture, a quarter of its width at the hands and an
 // eighth behind the ears, it grows out of the lower edge, and one sees the fence past the ears. From two hands behind his eyes, where the lens
 // sat before, there was a saddle cloth below and a horse far away, which is to watch and not to ride. For this picture his
 // hands lie low in it (web/people/ride-fists.ts, which reads its place here, as web/costume/beside.ts does). Head and trunk are
 // left out of the picture by name (web/saddle-view.ts), and so is the fleece under the saddle, whose edge came and went.
 forward:.10,up:2.255,near:.12,
 rest:[.10,2.431], // where his face is then, forward and up
 back:.2,ahead:.16,follow:1, // metres it ever goes back when the forehand comes up and forward when he folds, and how much of the way of his face it makes
 surge:-.4,       // how much of its way forward and back in a stride it makes on the ground. The withers go the other way: they come back as they come up, and with him
 rides:1.35,       // how much of the way of his face up and down a stride. With 1 he hung above a horse that worked under him, with more he is carried by it: half a foot in a canter. Not where a canter dies before a fence: there the horse throws himself up under him, and more of that was a blow
 doubts:.5,        // and so much less where the horse doubts the fence: every stride goes up more than on then, and he takes that up in hip and knee
 sinks:.35,        // and how much of it when he folds down onto the neck at the take-off
 rears:[.13,.07],  // as he goes up the neck comes into his face: so many metres higher and further back until the top
 folds:[.19,.08],over:[.3,.62],after:[0,.26], // and metres more that he comes down to it, and forward along it, from the top of the jump on, until so many seconds after the landing: the neck stretches away from him there, and from up high it was small
 down:.46,         // radians it looks down, as the camera on a helmet does: the horizon stands at a tenth of its height, the ears at a third
 lift:.07,        // and so much less over a fence, where he looks up and on
 stands:.08,sits:0,slow:8,tall:[13,6.5], // metres he grows tall and sits back on his way to a fence, between so many metres before it, and until he is over the top: he sees the fence over the ears, the neck comes up beneath him and not into the lens, and his shoulders stay below it. This quickly
 land:.014,        // and more on the way down, where he sees his hands and the neck before the ground
 lids:12,          // how quickly his eyes go up to a fence and come back when there is none any more, as at a halt
 into:.23,         // radians he looks into a turn at most,
 round:.26,        // and further into one that is ridden short, where the next fence lies beside him
 neck:.6,          // metres it keeps from the poll of the horse, whatever the horse does with his head
 // His hands stay in the picture: where the horse sinks away under him the lens stays behind
 // them, `most` metres at the most. `at` is their place, 0 the middle and 1 the lower edge, `calm` the same with reduced motion, and
 // `from` the metres before that in which it begins. `room` are the metres that it keeps from a glove.
 hands:{at:.98,calm:.86,from:.08,most:.46,rate:30,room:.36},
 // And neither his shoulders nor his belt, `belt` metres ahead of the hip and above it, ever come into it: `below` is their place,
 // 1 the lower edge, `soft` the metres before that in which it begins, `far` the metres that the lens goes forward for it at the most.
 own:{below:1.08,soft:.04,far:.8,rate:28,belt:[.04,.15]},
 // Over a fence the hands are never higher in the picture than `row`, 0 the upper edge and 1 the lower: the lens goes up for it, `most` metres.
 above:{row:.60,most:.36,soft:.06,rate:55},
 // What his eyes are set to: 1 through the metres to his hands, the metres to the next fence at the
 // least and at the most, and the pace, metres a second, between which they go from one to the other.
 eyes:{hands:1.18,far:[4,24],pace:[1.8,3.6],rate:3.5},
 // In a turn the horse leans, and his head goes half a metre to the inside with it. The lens goes along all of
 // the way, or it hangs beside the horse and his arms lie across the neck. This heavily, and with reduced motion.
 leans:{rate:20.5,calm:14},
 meets:9,          // how quickly his eyes find the height again that is counted anew when the horse lands
 steady:.20,       // how much of the nod of the horse the eyes let through
 // With reduced motion it is the same picture, but nothing of the stride is in it. Before a fence he
 // rises by `stands` metres, slowly, because the neck comes up at the take-off and would hide everything, and
 // goes forward by `goes`, as he folds. `wide` degrees more would keep both hands in the picture.
 calm:{up:2.35,soft:22,stands:.10,goes:.02,slow:5,wide:0}
}
// Metres and radians at the setting as it comes, for a canter of six metres a second.
export const ride={
 hang:.010,        // he stays up through the moment in the air and comes down quicker than he went up
 seat:.010,back:.012,fore:.010, // the seat gives at each of the three beats: outside hind foot, the diagonal pair, the leading foreleg
 nod:.0030,push:.0020, // the leading foreleg stops the forehand and the eyes drop, the hind foot pushes them up
 sway:.008,roll:.0043, // over to the leading foreleg and back again, a degree from one side to the other with that of his body
 long:.35,short:.25,   // a stride of the gallop goes so much further forward and back, and one of a collected horse so much less,
 flat:.12,high:.15,    // and so much less up and down, and so much more
 paces:3.6,hammer:1.6, // a walk rocks him from side to side, a trot knocks from below: so many times what a canter would do
 learns:1.3,           // how much of it within one stride the lens learns of what his head makes from side to side with every stride, to leave it out
 knows:.08,            // metres of that at the most. Where he changes from one bend to the other all of him goes over, and that is no stride
 fold:.10,lean:.07,drop:.05, // his weight before the movement and behind it
 light:.05,sits:.035,tall:.02, // with nothing before him he is up in the irons and nearer to the ears, in the last three strides he sits back and grows tall
 heavy:.017,dull:.9,   // on the forehand: a degree down, and how much harder the beats become
 pull:.075,arms:.4,    // he pulls: the arms draw the lens forward, so much of it all the time and the rest in the stride
 bank:.285,             // how much of the lean of the horse the horizon takes. A third is the most
 leaves:.055,lifts:.012, // he answers and goes forward: metres that the rider is left behind, radians that his chin comes up
 press:.016,          // his hind legs push off: metres that the eyes go down into the seat for each time his weight that it takes
 surge:.0022,         // in every stride his hind legs push the saddle ahead under the rider and his forelegs hold it back: metres of the face for each m/s2 of that
 heave:.016,           // seconds more that the eyes come up late at the take-off: together a hand's breadth
 spine:60,             // his spine gives: a third of a tenth of a second passes from the saddle to the eyes. Higher is stiffer
 knees:.115,bow:.018,on:.07, // the landing: down through the knees, the head with it, and on over the hands
 thud:.016,for:.10,hits:.55,    // and before the knees give the ground itself: a short knock in the picture in which the first foot lands, metres and seconds
 stop:.22,dive:.12,    // the horse brakes and his rider doesn't: forward over the neck, and the eyes go down with it, then he sits back
 knock:.017,jar:.013,  // a rail: metres and radians
 trip:.20,falls:-.035,late:6,aside:.07,tips:.05, // a stumble: metres that the horse is gone from under him, radians that he looks up from it, for his eyes hold the way, ticks that he is later than the horse, and metres and radians to the side of the leg that gave way
 wavers:.05,rocks:.014,shy:.05, // he doubts the fence: metres from side to side, radians, and metres that the rider sits further back
 breath:.006,shifts:.013,leans:.009, // at a halt: the horse breathes, metres, and shifts his weight every six or seven seconds, metres and radians to one side
 wide:5                // degrees the lens opens at a gallop
}
// In a turn his face goes to the inside by more than the neck before him does, and comes back later. From this near he would look
// past the horse. So it is never further beside the neck than so many metres.
const off=.12
export const beside=(face:number,neck:number,most=off)=>neck+most*Math.tanh((face-neck)/most)
const smooth=(t:number)=>{t=clip(t);return t*t*(3-2*t)}
export type Said={time?:number,aids?:{room:number,waits:number},s:Float32Array,turn:number,gaze:number,near:number,rises?:number,down:number,arc:number,shake:number,speed:number,comfort:boolean,cut:boolean,knocks?:readonly Blow[],weight?:Weight,surge?:number,push?:number}
export type Eyes={forward:number,side:number,up:number,down:number,look:number,near:number,roll:number,wide:number,knock?:number}
export function saddle(){
 let last=-1,tall=0,falls=0,gap=0
 const high_=new Spring(),side_=new Spring(),mid_=new Spring(),grows=new Spring(),leans=new Spring(),far_=new Spring(),near_=new Spring(),back_=new Spring(),round_=new Spring(),beat=strides(),rise=lateRise(),brakes=runsOn(),gains=pushes(),pressed=presses(),gives_=comesDown(),soft=smoothly(['ground','pace','lean','weight','heavy','pull','flow','walk','trot','short','room','waits','canters','folds','rears','halts','doubt','dies'] as const);let cos_=0,sin_=0,phase=0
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
   walk:[s[6]===1?1:0,6],trot:[s[6]===2?1:0,6],short:[clip((s[13]-.35)/.5),4],canters:[s[19]<0&&o.down>.45?1:0,s[19]<0?3:20],room:[o.aids?.room??0,8],waits:[o.aids?.waits??0,8],halts:[s[19]<0?1-clip(s[4]/.6):0,3],doubt:[doubts(s),5],dies:[s[6]>=3&&s[19]<0?1-smooth((s[4]-1.2)/1.6):0,8],rears:[s[19]>=0?smooth(s[19]/.22)*(1-smooth((s[19]-.26)/.24)):0,20],folds:[s[19]>=0?smooth((s[19]-seat.over[0])/(seat.over[1]-seat.over[0])):1-smooth((o.down-seat.after[0])/(seat.after[1]-seat.after[0])),14]})
  // His head goes from side to side by four centimetres with every stride, and nobody looks through that for ninety seconds. The lens
  // goes with it into a turn, but what comes again with each stride it learns and leaves out. How he sways is written in the table.
  const a=2*Math.PI*s[7],swings=eye.z-mid_.track(eye.z,dt,4)-cos_*Math.cos(a)-sin_*Math.sin(a)
  const on_=s[7]-phase;phase=s[7]
  if(cut||dt<=0&&step!==0)cos_=sin_=0;else if(s[19]<0&&s[6]){const m=2*ride.learns*Math.max(0,on_-Math.round(on_))*swings;cos_+=m*Math.cos(a);sin_+=m*Math.sin(a)}
  const learned=cos_*Math.cos(a)+sin_*Math.sin(a),aside=eye.z-g.ground*ride.knows*Math.tanh(learned/ride.knows)
  const comes=gives_(t,o.down,o.weight,cut),b=beat(s,cut,g.flow,g.heavy*ride.dull),hard=k*g.ground*(1-.85*comes.own),flat_=1+ride.long*g.pace-ride.short*g.short,high=1-ride.flat*g.pace+ride.high*g.short,knocks=1+(ride.hammer-1)*g.trot,sways=1+(ride.paces-1)*g.walk
  // The pose carries the face through every stride and every jump. The setting takes the stride
  // out of it. What keeps the lens out of the neck when he folds stays.
  const own=g.ground*(.25+.75*much)+(1-g.ground)*(.6+.4*much)
  // Going down he comes along, or his hands would drop out of the picture.
  const goes=.16*Math.tanh(own*1.05*(eye.y-h-seat.rest[1])/.16),sunk=.5*(goes-Math.hypot(goes,.01))
  const body=high_.track(.97*h+g.ground*(1+(high*seat.rides*beat.wide()-1)*(1-g.dies))*(1-seat.doubts*g.doubt)*goes+(1-g.ground)*(goes-(1-seat.sinks)*sunk),dt,ride.spine)+(.25+.5*(high_.v-Math.hypot(high_.v,.5)))*1.3/ride.spine
  const lies=leans.track(eye.x-seat.rest[0],dt,5+30*(1-g.canters)),on=far_.track(own*seat.follow*(lies+(1-g.canters*(1-seat.surge*flat_))*(eye.x-seat.rest[0]-lies)),dt,ride.spine),far=on<0?seat.back:seat.ahead
  const land=k*comes.land*(comes.own+(1-comes.own)*clip(s[4]/5)*clip(.45+beat.top())),hit=k*knock(o.knocks,s[0]),fell=much*stumble(o.knocks,s[0]-ride.late,o.down-ride.late/120),gives=fell*stumble.side(o.knocks,s[0]-ride.late),rests=halted(o.time??t),halts=much*g.halts,thud=k*comes.blow*ride.hits+(1-comes.own)*k*clip(s[4]/5)*(o.down>=0&&o.down<ride.for?Math.sin(Math.PI*o.down/ride.for)**2:0),wavers=much*g.doubt*g.ground*Math.sin(a)
  const left=much*g.ground*gains(t,s[4],cut)
  const swing=ride.surge*back_.track(Math.max(-9,Math.min(9,o.surge??0)),dt,24)
  const thrown=much*g.ground*brakes(t,s[4],cut)
  const tug=g.pull*(ride.arms+(1-ride.arms)*b.pull),before=Math.max(0,g.weight),behind=Math.max(0,-g.weight),flat=.5+.5*g.ground
  const tall_=grows.track(o.rises??o.near,dt,seat.slow),forward=seat.forward-seat.sits*tall_-seat.rears[1]*g.rears+seat.folds[1]*g.folds+far*Math.tanh(on/far)+much*(flat*(ride.fold*before-ride.lean*behind)+ride.pull*tug+ride.light*g.room-ride.sits*g.waits-ride.shy*g.doubt)-ride.leaves*left-swing*much*g.ground+ride.stop*thrown+ride.on*land+.5*ride.trip*fell
  const up=seat.up+seat.stands*tall_-seat.folds[0]*g.folds+seat.rears[0]*g.rears+body-much*rise(t,body,ride.heave,cut)+much*flat*(-ride.drop*before+.3*ride.drop*behind)-ride.knees*land-k*ride.press*pressed(t,o.push??0,cut)+hard*knocks*(ride.hang*b.hang-ride.seat*b.sit-ride.back*b.pair-ride.fore*b.fore)-ride.knock*hit-ride.thud*thud-ride.trip*fell+halts*ride.breath*rests.breath+much*ride.tall*g.waits
  const meet=o.arc>=0?smooth((o.arc-.55)/.4):1-smooth((o.down-.12)/.6)
  const down=seat.down+near_.track(seat.land*(.4+.6*much)*meet-seat.lift*o.near-seat.steady*much*s[18]*(.35+.65*g.ground),dt,seat.lids)
   +much*ride.heavy*g.heavy+hard*(ride.nod*b.fore-ride.push*b.sit)+ride.bow*land-ride.lifts*left+ride.dive*thrown+ride.jar*hit+ride.falls*fell
  return {forward,up,down,near:seat.near,knock:hit,
   side:side_.track(aside,dt,seat.leans.rate)+hard*sways*ride.sway*b.sway+ride.wavers*wavers+ride.aside*gives+halts*ride.shifts*rests.weight,
   // Look a few degrees into the curve, not all the way to a fence behind the horse on a rollback.
   look:seat.into*Math.tanh(.65*turn+1.09*gaze)+seat.round*round_.track(Math.sign(s[32])*smooth((Math.abs(s[32])-follow.tight[0])/(follow.tight[1]-follow.tight[0])),dt,follow.ahead),
   roll:-much*ride.bank*g.lean+hard*ride.roll*b.sway*(1+.4*g.flow)+.5*ride.jar*hit*knock.side(o.knocks,s[0])-ride.rocks*wavers-ride.tips*gives-halts*ride.leans*rests.weight,
   wide:ride.wide*g.pace*Math.min(1,2*k)*o.speed+1.6*clip(h/1.2)*much
  }
 }
}
