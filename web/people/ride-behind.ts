// The seat as it looks from behind, where the player is for nine tenths of the game: which hip is
// lower and which one is in front, what the loin makes of it, how elbows and calves go
// along, and how a landing runs through the body. ride-seat.ts has what shows from the side.
// Everything is a function of one moment. Right is above nought: roll lowers the right
// side, turn looks to the right. Radians and metres.
//
// Measured on riders (Münz, Eckardt, Witte and others, small groups with sensors on the
// pelvis): in the sitting canter it rolls through 5.9 degrees, turns through 7.9 where the
// saddle turns through 5.7, and tips through 18; the trunk turns 4 to 6. In the walk and the
// trot it is less. Ours go a third further, because he is 130 pixels high. By eye: where in the
// stride each part is widest, what the shoulders do with it, and the habits of the three.
import {clip} from '../mesh'
import type {Gaits} from '../horse/gait-trunk'
const {sin,cos,PI,exp,tanh}=Math
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
const ramp=(x:number,a:number,b:number)=>smooth((x-a)/(b-a))
const bell=(t:number,up:number,down:number)=>t<=0?0:t<up?smooth(t/up):1-smooth((t-up)/down)

// ---- Six people ----------------------------------------------------------------
// hips: how far they go. loin: how much of it the loin takes, the rest arrives in the shoulders.
// crooked: everybody sits a little to one side and knows it. left: the left hip is not the right.
// elbow: how far off the body, and how busy. tips: how much he folds before a fence.
// boot: nearer to the horse by this at the gallop, where long legs press harder.
// still: what is left of width and life of the elbow since the player carries the hands himself.
// lead: how far in front of the stride his body is, in radians of it; the first three go with it.
// stoop: how much rounder he carries his shoulders. neck: how much of a look or a nod the neck gives. chin: how high he carries it.
// apart: how much further from the horse the irons hang, for a leg that is long below the knee. long: how much longer his leathers are.
// back: his foot stands further back by this, where short legs would close the hip too much. snug: his knee holds on closer by this.
// toe: how far the toe looks out, radians.
// fist: he carries his hands further forward, higher and wider by this, where long arms would fold too much.
export type Habit={hips:number,loin:number,crooked:number,left:number,elbow:number,busy:number,tips:number,deep:number,calf:number,boot:number,still:number,lead:number,stoop:number,neck:number,chin:number,apart:number,long:number,back?:number,snug?:number,toe:number,fist:readonly [number,number,number]}
export const habits:readonly Habit[]=[
 {hips:.94,loin:1.06,crooked:.010,left:1.10,elbow:.018,busy:.8,tips:0,deep:0,calf:.8,boot:0,still:.55,lead:0,stoop:0,neck:1,chin:0,apart:0,long:0,toe:.10,fist:[0,0,0]},   // Elena sits deep and is quiet
 {hips:.90,loin:1.14,crooked:-.014,left:.96,elbow:.040,busy:1.6,tips:.01,deep:.0003,calf:1.05,boot:-.015,still:.66,lead:0,stoop:0,neck:1,chin:0,apart:0,long:0,toe:.38,fist:[0,0,0]}, // Marcus is lively, his elbows most of all
 {hips:.90,loin:.66,crooked:.016,left:1.14,elbow:.028,busy:1,tips:.065,deep:0,calf:1,boot:0,still:.8,lead:0,stoop:0,neck:1,chin:0,apart:0,long:0,toe:.16,fist:[0,0,0]},     // Marta is stiff in the loin and goes too early
 // The rivals of the career, see ride-rivals.ts.
 {hips:.84,loin:1.12,crooked:.011,left:.98,elbow:.010,busy:.45,tips:-.022,deep:.0002,calf:.62,boot:-.012,still:.5,lead:-.24,stoop:.010,neck:1,chin:-.03,apart:.014,long:.025,toe:.24,fist:[0,-.022,-.0015]}, // Halvard waits for the horse, a tall man who stoops
 {hips:.94,loin:1.02,crooked:-.004,left:1.06,elbow:.030,busy:1.35,tips:.050,deep:-.005,calf:1.1,boot:.003,still:.75,lead:.34,stoop:-.030,neck:1.12,chin:.01,apart:.002,long:-.035,back:.032,snug:.0015,toe:.30,fist:[.002,0,0]}, // Luana is always half a movement ahead
 {hips:.80,loin:.90,crooked:.003,left:1,elbow:.014,busy:.55,tips:.008,deep:0,calf:.7,boot:-.004,still:.55,lead:0,stoop:-.022,neck:.74,chin:.05,apart:.002,long:.003,toe:.08,fist:[0,-.014,-.003]}  // Valentin sits as in the book, and his neck knows it
]
// No two strides are alike. From the clock of the ride, so a replay has the same ones.
export const alive=(t:number,who:number,k=0)=>1+.10*sin(5.93*t+1.9*who+2.1*k)+.07*sin(3.41*t+.7+who-1.3*k)
// Which lead he sits on, -1 to 1. A change goes through the body in one stride: the hips
// change over first, and nothing leaps when the number does, also not when he changes again (earlier) before they have.
export const leadOf=(lead:number,changed=9,late=0,earlier=9)=>(lead<0?-1:1)*(1+2*smooth((changed-late)/.46)-2*smooth((earlier-late)/.46))

export type Riding={t:number,who:number,phase:number,gaits:Gaits,active:number,loaded:number,carriage:number,lead:number,changed?:number,earlier?:number,field:boolean,own?:boolean}
export type Behind={
 roll:number,turn:number,across:number           // the pelvis on top of what the saddle does
 chestRoll:number,chestTurn:number               // against the way
 ribs:number                                     // the rib cage goes across over the hips
 elbow:[number,number],calf:[number,number]      // left and right: outwards, forward
 hem:number                                      // the skirts of the coat come up, 0 to 1
 vents:[number,number]                           // how wide the two vents stand open, left and right, 0 to 1
 flutter:number                                  // where the skirts are in their own beat
}
const WIDE=2*PI
export function fromBehind({t,who,phase,gaits,active,loaded,carriage,lead,changed,earlier,field,own:his}:Riding):Behind{
 const h=habits[who]??habits[0];phase+=h.lead
 const {walk,trot,canter,gallop}=gaits,a=alive(t,who),b=alive(t,who,1)
 const hop=carriage*canter,light=gallop*(field?.72:.42),L=leadOf(lead,changed,0,earlier),late=leadOf(lead,changed,.12,earlier)
 const uneven=(l:number)=>l<0?h.left:1
 // Canter. The leading forefoot carries at .60 of the stride: that hip is lowest there, and
 // most in front a little sooner. The second wave makes the flat figure of eight.
 const hip=(p:number,l:number)=>l*uneven(l)*(.069*cos(p-WIDE*.60)+.011*cos(2*p-WIDE*.35))
 const swing=(p:number,l:number)=>l*uneven(l)*(.022+.066*cos(p-WIDE*.49)+.012*cos(2*p-WIDE*.1))
 const side=(p:number,l:number)=>l*.011*cos(p-WIDE*.72)+.0045*sin(2*p-1.1)
 // Walk: each hip in turn as the horse's own drops. Trot: hardly.
 const stepping=active*walk*loaded,posting=active*trot*loaded
 // The horse's back swings under the saddle and rolls and carries the pelvis already (web/pair.ts,
 // way.back), so in the canter two fifths of what he did on a stiff back are left for him.
 const own=h.hips*(1-light),roll=.42*own*a*hop*hip(phase,L)+h.hips*b*(stepping*.047*sin(phase-.35)+posting*.012*sin(phase-.2)),turn=-(own*b*hop*swing(phase,L)+h.hips*a*(stepping*.050*cos(phase+.45)+posting*.014*cos(phase+.3)))
 // The shoulders answer later and the other way. What the loin doesn't take arrives there.
 const after=phase-.95,stiff=1-h.loin
 const chestRoll=hop*(1-.75*light)*a*(-.60*h.loin*hip(after,late)+.75*stiff*hip(phase-.3,L))-.018*h.loin*stepping*sin(phase-1.0)
 const chestTurn=hop*(1-.6*light)*b*(.50*h.loin*swing(after,late)-.7*stiff*swing(phase-.3,L))+.028*h.loin*stepping*cos(phase-.35)
 // The elbows breathe with the neck, the inner one more. Calves swing a finger's width, the
 // outer one lies further back, and as he changes the lead they pass each other: both used to leap there, by a centimetre.
 const calm=his?h.still:1,neck=(p:number)=>hop*cos(p+.75)+.7*stepping*cos(2*p-.8)+.35*posting*cos(2*p)
 const elbow=[-1,1].map((k,i)=>calm*(h.elbow+(.006+.006*k*L)*hop)+.013*calm*h.busy*alive(t,who,2+i)*neck(phase-.35-.30*i-.12*k*L)+.006*calm*h.busy*hop*sin(2*phase+1.7*i+who)) as [number,number]
 const calf=[-1,1].map((k,i)=>h.calf*(1-.4*light)*(alive(t,who,4+i)*(hop*.0085*cos(phase-3.5-.38*i)+.007*stepping*sin(phase+PI*i)+.004*posting*sin(phase+PI*i))-(.0065-.0065*k*L)*hop-.003*i)) as [number,number]
 return {roll:roll+h.crooked*active,turn,across:hop*own*.3*side(phase,L)-.035*h.crooked,chestRoll:chestRoll-.5*h.crooked*active,chestTurn,elbow,calf,ribs:-h.loin*a*hop*(1-.6*light)*.013*late*cos(phase-WIDE*.72-.5)-.010*h.loin*stepping*sin(phase-.6),
  // Over the hip that is up the vent opens, over the other one it shuts.
  vents:[-1,1].map((k,i)=>clip(.13+hop*(.28+.30*cos(phase-.55-.4*i)*alive(t,who,6+i))-k*4.2*roll+.10*posting)) as [number,number],flutter:9.7*t+1.2*sin(phase),
  hem:hop*(.36*(.5+.5*cos(phase-.55))*a+.14*light)+.10*posting*(.5+.5*sin(2*phase))}
}
// ---- The landing -------------------------------------------------------------------
// One wave from the feet up: ankle, knee, hip, chest, shoulders, elbows, head. since counts from
// the first forefoot, size is 0 to 1. lean is where the horse goes on landing, -1 to 1.
export type Wave={drop:number,pelvis:number,chest:number,shoulders:number,elbow:number,nod:number,roll:number,chestRoll:number,heel:number,hem:number}
// `light` is how far he stands in the irons: then he swings back by half as much and stays in front of the upright.
export function landingWave(since:number,size:number,lean:number,who:number,light=0):Wave{
 const none={drop:0,pelvis:0,chest:0,shoulders:0,elbow:0,nod:0,roll:0,chestRoll:0,heel:0,hem:0}
 if(!(since>=0)||since>1.3)return none
 const h=habits[who]??habits[0],w=.55+.75*size,side=tanh(1.6*lean),crook=h.crooked>0?1:-1
 const down=bell(since-.02,.15,.26),body=bell(since-.07,.17,.30),arms=bell(since-.05,.16,.34),head=bell(since-.13,.15,.25)
 // It rings once more, weaker, in the first stride away.
 const again=bell(since-.52,.16,.30)*.32,back=bell(since-.36,.20,.36)*(1-.5*clip(light))
 const sway=exp(-since/.34)*sin(2*PI*since/.62)*smooth(since/.06)
 return {
  drop:-w*(.020*down+.010*again),pelvis:w*(.05*down-.07*back),chest:w*(.150*body-.055*back+.05*again),
  shoulders:-w*(.026*body-.006*back+.010*again),elbow:w*(.055*arms+.016*again),nod:-w*(.13*head-.03*back),
  roll:w*(side*(.060*body+.02)+.040*sway*(side+.35*crook))*smooth((1.3-since)/.5),chestRoll:-w*(.040*sway*(side+.35*crook)*.8-.030*side*body)*smooth((1.3-since)/.5),
  heel:w*.10*bell(since,.09,.24),hem:w*(.9*bell(since+.02,.05,.34)+.3*again)
 }
}
// How big the last flight was, 0 to 1. The state already holds the next one at the push, so the
// events tell. Without them it was one of the usual sort.
export function flightBefore(events:readonly {type:number,tick:number}[]|undefined,tick:number){
 let down=0
 for(let i=(events?.length??0)-1;i>=0;i--){const e=events![i];if(!down){if(e.type===12&&e.tick<=tick)down=e.tick}else if(e.type===3)return clip(((down-e.tick)/120-.5)/.4)}
 return .5
}
// He folds before he is asked to, most of all in the last stride. Take-off is at nought.
export const early=(ready:number,who:number)=>(habits[who]??habits[0]).tips*ramp(ready,.15,.85)
