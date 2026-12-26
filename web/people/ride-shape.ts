// The big shapes. Whoever plays looks at his back for ninety seconds, from four metres behind and at the height of his
// hips, and there a lean of ten degrees is nothing. Measured through that lens his helmet stood at the same height in the
// gallop, in the turn and in the last stride, to within four hundredths. From one still picture one has to know where in the
// round he is, as one does with anybody who can ride:
//   room    nothing in front of him for three strides: up in the irons, daylight under the seat, the hands up the neck
//   waits   the last three strides: he sits down, grows tall, shoulders open, elbows at the ribs, and does nothing
//   into    a turn: hip and shoulder of the inside go down and in, and the trunk opens to where he looks
//   folds   over the fence the back is flat and the helmet sinks between the shoulders
//   lands   both hands on the neck, elbows out, the helmet sinks between the shoulders and comes up in the first stride
// Whoever leans away from the lens shows it little of that: 35 degrees take a fifth off his height. So each of them is made
// of what one sees from there as well, of the light under the seat, the white of the breeches, the elbows and the helmet.
// The first two are what he would do with an aid of his own (ride-aids.ts), so each of the six does it in his way, and
// whoever plays always has the last word: what he asks for goes before what the body does by itself.
//
// Only for a lens that looks at him from outside. Through his own eyes the horizon would go up and down with it.
import {clip} from '../mesh'
import {St} from '../../content/ride-events'
import type {Aids} from './ride-aids'
const {abs,cos,hypot,max,min,sin,tanh}=Math
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// Nobody stays in one picture for six seconds. Every three seconds or so he takes his horse together for two strides: the
// shoulders come up, the hips to the saddle, the hands back by a little, and then he lets him go again. From the clock of the
// ride, never quite as long after the last one. Before, a long turn was one and the same picture from its first stride to its last.
const gathers=(t:number)=>smooth((sin(2.03*t+.9*sin(.71*t))-.42)/.45)
export type Shape={room:number,leans:number,waits:number,grows:number,into:number}
// Metres to the fence between which he comes down, and in which he lets go of waiting because the horse is about to leave
// the ground. A stride has 3.6 metres, and the horse takes off about 1.9 in front of the poles.
export const strides={down:[15.5,11],until:[6.2,3.4]} as const
// Where each of the three wants to go at this tick. The distance to the fence leaps when the next one is called, so
// ride-aids.ts brings him there on springs. since: seconds from the last landing. leans: how far he is in the turn already.
export function shapeAt(s:Float32Array,since:number,leans:number):Shape{
 const v=s[4],air=s[19]>=0,d=s[21],pace=smooth((v-3.6)/1.5),[far,near]=strides.down,[from,to]=strides.until
 // After the finish there are moments of his own (ride-moments.ts), and they want him as he is.
 if(air||s[29])return {room:0,leans:0,waits:0,grows:0,into:0}
 const open=smooth((since-.34)/.42),comes=1-smooth((d-near)/(far-near)),turn=smooth((abs(leans)-.30)/.45)
 // Nobody goes forward on a horse that pulls, or on one that he holds together.
 const holds=.52*gathers(s[0]/120)*smooth((since-1.3)/.5)*(1-comes)
 const room=pace*open*(1-comes)*(1-.50*turn)*(1-.7*holds)*smooth((v-4.6)/1.2)*(1-smooth(1.2*s[St.Against]))*(1-.6*smooth((s[St.Frame]-.66)/.34)),waits=pace*open*max(holds,comes*smooth((d-to)/(from-to))*(1-.5*turn))
 // Hips and shoulders want the same, and get there one after the other: each has a spring of its own in ride-aids.ts.
 // The last is how far a body of flesh would have to lean at this pace and in this turn, as a part of twenty degrees.
 return {room,leans:room,waits,grows:waits,into:pace*clip(v*s[32]/9.81/.36,-1,1)}
}
// What he does by himself, written as aids: with room he goes up to here, and to wait he goes down to there. Whoever plays has
// the last word: somebody who sits up in earnest is not taken forward, and nobody who stays forward is set down. Two hands that take
// are a half-halt, and nobody rides one with his weight over the neck: it brings him up as well.
export const goal={room:{hips:1.05,chest:.85},waits:{hips:-.72,chest:-.42}}
// Who leans by nature (ride-light.ts) has less of the way to go: Marcus half, and Luana is nearly there already.
export const goes=[1,.52,.86,.80,.42,.94]
// How far his elbows come to the ribs while he waits, in metres. Marcus carries them widest and has the longest way.
export const tucks=[.050,.095,.055,.050,.070,.045]
export function byHimself(a:Aids,who:number):Aids{
 const g=goes[who]??1,own=1-smooth((max(-a.hips,.62*clip(a.both))-.35)/.40),asks=1-smooth((a.hips-.35)/.40)
 const go=(k:'hips'|'chest',room:number,waits:number)=>{const x=a[k]+max(0,goal.room[k]*g-a[k])*room*own;return x+min(0,goal.waits[k]-x)*waits*asks}
 return {...a,hips:go('hips',a.room,a.waits),chest:go('chest',a.leans,a.grows)}
}
// Where he looks, for a lens that stands behind him. A glance of ten degrees turns nothing there. Half as much again and one sees
// a cheek and the peak, a second before the horse is in the turn: he is the first to know where it goes.
// turns: the hand that steers. Nobody steers to where he does not look.
export const seen=<T extends {head:number,chest:number,hips:number}>(q:T,turns:number):T=>({...q,head:tanh(1.75*q.head+.30*turns),chest:1.2*q.chest})
// And the shoulders go after the eyes. Before the horse has begun to turn, and in the air already, he leans in by this much.
export const tips=(into:number,head:number,much:number)=>into+.42*much*Math.sign(head)*smooth((abs(head)-.22)/.45)*(1-min(1,abs(into)))

// How far the landing has him down, 0 to 1. since: seconds from the first forefoot.
export const down=(since:number)=>since<=0||since>.54?0:since<.145?smooth(since/.145):1-smooth((since-.145)/.395)

// He does not sit up at once. The fold of the landing goes out of him over two or three strides, a bit less with each: the
// hands stay on the crest, the elbows bent, and he comes up from the hips. Measured before, he stood at twelve degrees half a
// second after the hooves had come down, straighter than ever between two fences, with his arms out before him.
export const stays=(since:number)=>smooth((since-.20)/.20)*(1-smooth((since-.50)/.58))
// That much he is folded then, in radians from the upright, and who is down there already does not go any deeper. The hips take
// the smaller part. Added to what he does anyway it laid some of them on the neck after every fence.
const FOLDS=.43
export const foldsBy=(pelvis:number,chest:number,more=0)=>{const x=FOLDS+more-.42*pelvis-.58*chest;return .5*(x+hypot(x,.10))}
// He waits for the ground with the hip closed. The fold over the fence was gone before the first hoof was down, and for two tenths of a
// second he stood there on straight arms like somebody on a ladder. arc: over the fence, undefined on the ground. Together with stays:
// from the way down to the third stride there is no gap in it.
// In a double the next jump comes before he has let go of the last one.
const goes_=(since:number)=>since<0||since>1.1?0:1-smooth((since-.50)/.58),dives=(since:number)=>1-smooth(since/.30)
export const closes=(since:number,arc?:number)=>arc===undefined?goes_(since):max(goes_(since)*(1-smooth(arc/.2)),smooth((arc-.52)/.30))
// How much deeper than after the landing, in radians: the horse goes downhill under him.
export const waitsBy=(since:number,arc?:number)=>.36*(arc===undefined?dives(since):max(dives(since),smooth(arc/.4)))
// His weight goes down into the heel as the horse comes down, and the lower leg stays in front of it. arc: over the fence.
const down_=(since:number)=>(.90+.10*smooth(since/.12))*(1-smooth((since-.26)/.55))
export const heels=(since:number,arc?:number)=>arc===undefined?down_(since):down_(since)*(1-smooth(arc/.3))+.90*smooth((arc-.62)/.33)

// ---- What the stride does to him -----------------------------------------------------
// A body is not a stick on a saddle. The saddle pushes the hips, the hips push the back and the back pushes the head, and each
// of them is late: out of the saddle the hips are at the top a tenth of a stride after the leather, the shoulders after them,
// and the head comes last and least. Whoever sits goes with the leather, and only loin, neck and chin are late.
// Measured before: hips, shoulders and helmet all at the top within eight thousandths of a second. phase: the stride in
// radians, and the saddle is highest at 5.08 (web/horse/gait-trunk.ts). stands: how far he is out of the saddle, 0 to 1.
const supple=[1,.55,.55,.82,1.03,1]
export function waveOf(phase:number,stands:number,room:number,waits:number,who:number){
 const top=cos(phase-5.08),late=sin(phase-5.08),k=supple[who]??1,u=stands*(1-waits),r=u*(.45+.55*room),w=waits
 return {
  lift:r*(.034*k*late-.009*top),
  // He folds as the back of the horse comes up, and so the shoulders stay where the hips do not. The hips fold first and the
  // chest a tenth of a second later: between them the back bends at the belt, and it is that what one sees from the side.
  chest:r*.190*k*(cos(phase-5.70)-.50)+w*.055*k*cos(phase-6.0),pelvis:r*.060*k*cos(phase-5.35)+w*.085*k*top,
  // The back gives a little and the neck too, and the helmet comes last. While the shoulders go forward the neck stays behind,
  // and the helmet goes to and fro by less than they do.
  fore:-(r*.050*k+w*.018*k+(who===1?.012*r:0))*cos(phase-5.75),
  // From behind none of this is to be seen, there he was one navy board that went up and down. What one sees there is the shoulder
  // that goes on with the leading leg while the hips stay with the saddle, the blades that rise as the seat comes up, and the
  // elbows: they leave the ribs with the hands as the neck stretches, light falls through between arm and waist, and it shuts again.
  turn:(r+.25*w)*.100*k*cos(phase-4.75),elbow:(r+.20*w)*k*(.044*cos(phase-4.05)+.010),
  // To wait is to be still. Hips and thighs go on with the horse, and above the belt nothing moves: the shoulders come down and
  // back and the neck comes out of the collar, so that from behind he is taller and narrower than the rider of the stride before.
  back:r*.021*k*late-.026*w,neck:r*.005*(.4+.6*k)*late+.010*w,
  // The chin goes on when the shoulders have stopped.
  head:-(.020*r+.034*w)*k*cos(phase-6.2)
 }
}
