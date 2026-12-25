// What the rider does when he is not jumping: on the way in, at the salute, before the bell, after the last
// fence, and when somebody comes to shake his hand. For the thread that films the broadcast.
//
//   moment(actor,name,seconds,{at,to})   before each actor.pose(...) or view.draw(...)
//   moment(actor)                        back to riding
//
// Everything is a function of `seconds` alone, so a film can be cut, played slowly or run backwards. Each one
// begins and ends in the plain seat. `who` is taken from the actor: the six do not cheer alike.
//
//   moment(actor,'lane',t)               0 to 7 s, at the walk or standing. Long reins, a breath (1.0), the eyes up to the
//                                        light at the end of the lane (2.4), one stroke on the neck (3.4 to 5.2). The lens: in
//                                        front, eye=[5,1.9,.7] looking at [.3,1.9,0], fov 24, or behind him, eye=[-5,2.4,.5].
//   moment(actor,'greet',t)              0 to 2.6 s, standing or at the walk. Reins in the left hand, the right goes down (or to
//                                        the peak), a nod at .9 to 1.5, back to the reins. The lens where the jury sits:
//                                        eye=[4.5,2.1,2.2], fov 22.
//   moment(actor,'ready',t,{at})         0 to 2.6 s. Takes the reins up in two hand's breadths (.2 and .9), sits up, looks for
//                                        fence one, the leg closes at 2.0: strike off there. at is the fence, metres in the
//                                        world. The lens: eye=[2.6,2.0,2.4], fov 26, from the side of the fence.
//   moment(actor,'taken',t,{to})         0 to 3.2 s, standing. He leans down on the left and takes the hand that is held up to
//                                        him from .75 to 2.35, shakes it twice, says thank you at 1.3. to is the palm of the other,
//                                        metres in the world: best .48 in front of the middle of the horse, 1.71 high, .42 to
//                                        its left, as high as somebody on foot holds a hand up. Lower than 1.60 he cannot reach. The lens: eye=[2.6,1.7,-2.4], fov 24, over the shoulder of the one on foot.
//   moment(actor,'clear',t)              after the last landing, 0 to 6 s, at the canter: an arm goes up (.35 to 1.4), both hands
//   moment(actor,'rail',t)               clap the neck (1.7 to 2.9), he looks for the board and laughs (3.2). rail: he looks back at the
//   moment(actor,'beaten',t)             fence (.5 to 1.5), the head sinks, then he strokes her all the same (2.3). beaten: long rein,
//                                        eyes down, one breath. The lens for clear: in front, eye=[6,1.8,1.6], fov 24, from 0 on;
//                                        for rail: eye=[3.5,1.9,2.6]; for beaten: the long lens from behind.
//
// After a round of the player the last three come by themselves, from the events of the ride (version 26 on).
// tools/shoot/rider-clay.ts draws them: '{"moment":"clear"}'.
import type {Object3D,Vector3} from 'three'
import {clip,mix} from '../mesh'
import {blank,joy,type Face} from './ride-face'
import {Happens as H} from '../../content/ride-events'
import type {Course} from '../../content/courses'
const {sin,abs,max,min,PI}=Math
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// Up from a in so many seconds, down again from b in so many.
const span=(t:number,a:number,up:number,b=Infinity,down=.4)=>smooth((t-a)/up)*(1-smooth((t-b)/down))
const hit=(t:number,at:number,up=.10,down=.22)=>smooth((t-at+up)/up)*(1-smooth((t-at)/down))

export const moments=['lane','greet','ready','clear','rail','beaten','taken'] as const
export type Name=typeof moments[number]
export const lasts:Record<Name,number>={lane:7,greet:2.6,ready:2.6,clear:6,rail:5.4,beaten:5,taken:3.2}
export type Told={at?:Vector3,to?:Vector3}
export type Asked=Told&{name:Name,t:number}
export function moment(actor:{root:Object3D},name?:Name,seconds=0,told:Told={}){
 actor.root.userData.moment=name?{...told,name,t:seconds} satisfies Asked:undefined
}

// ---- What the body has to do -------------------------------------------------------------
// Where a hand goes that has left its rein. air: metres from its shoulder, forward, up and out. neck: on the side of the neck,
// along it, up and off the skin, as in ride-pat.ts. thigh: hanging down behind it. held: the hand of somebody else.
export type Hand={off:number,air:number,to:[number,number,number],neck:number,on:[number,number,number],held:number,flat:number,shut:number}
export type Act={
 up:number                                 // stands in the irons, 0 to 1
 pelvis:number,chest:number,lift:number    // on top of his seat
 lean:number,turn:number                   // over to the right, shoulders to the right
 nod:number,look:number,raise:number,gaze:number // the head down, to the right, and the eyes
 long:number,short:number                  // the reins: let out, 0 to 1, or taken up, metres
 crawl:[number,number]                     // how far each hand has gone up the rein, metres
 shoulders:number,leg:number,breath:number
 hands:[Hand,Hand],face:Face
}
const still=():Hand=>({off:0,air:0,to:[0,0,0],neck:0,on:[0,0,0],held:0,flat:0,shut:.62})
const nothing=():Act=>({up:0,pelvis:0,chest:0,lift:0,lean:0,turn:0,nod:0,look:0,raise:0,gaze:0,long:0,short:0,crawl:[0,0],shoulders:0,leg:0,breath:0,hands:[still(),still()],face:blank()})

// ---- Six people are glad ------------------------------------------------------------------
// arm: which one goes up, 0 left, 1 right, 2 both. high and wide: where the fist ends, metres from the shoulder. shut: 1 a fist,
// 0 an open hand. pumps: how often. much: how far he stands up for it and how the trunk goes along. late: seconds.
type Joy={arm:0|1|2,high:number,wide:number,fore:number,shut:number,pumps:number,much:number,late:number,claps:number}
const glad:readonly Joy[]=[
 {arm:1,high:.40,wide:.15,fore:.14,shut:1,pumps:2,much:.75,late:.10,claps:4},    // Elena: a small fist beside the ear, and at once back to the mare
 {arm:0,high:.52,wide:.20,fore:.04,shut:1,pumps:1,much:1.10,late:0,claps:3},     // Marcus throws the left arm up
 {arm:1,high:.24,wide:.12,fore:.32,shut:1,pumps:3,much:.55,late:.06,claps:3},    // Marta: three short ones in front of her, elbow in
 {arm:1,high:.40,wide:.20,fore:.14,shut:0,pumps:0,much:.40,late:.30,claps:2},    // Halvard lifts an open hand, as if to thank the house
 {arm:2,high:.50,wide:.26,fore:.02,shut:1,pumps:1,much:1.20,late:-.05,claps:5},  // Luana: both
 {arm:1,high:.46,wide:.13,fore:.10,shut:1,pumps:0,much:.85,late:.16,claps:3}     // Valentin: one finger's breadth above the peak, and he holds it there
]
const peak=[false,false,false,true,false,true] // who touches the peak at the salute

const scores:Record<Name,(a:Act,t:number,who:number,asked?:Asked)=>void>={
 lane(a,t){
  const long=span(t,-1,.5,6.1,.8),breath=span(t,.7,.55,1.35,.9),up=span(t,2.1,.7,3.3,.6),stroke=span(t,3.2,.5,5.0,.5),go=smooth((t-3.75)/1.2),again=span(t,5.4,.6,6.4,.6)
  a.long=1.15*long;a.pelvis=-.06*long+.16*stroke;a.chest=.13*(1-breath)*span(t,-1,.5,6.2,.7)*(1-up)-.09*breath+.34*stroke-.07*up
  a.breath=breath;a.shoulders=.034*breath-.020*span(t,1.5,.4,3,.6)
  // First on the neck in front of him, then up to the light, then the mare, then up again.
  a.nod=-.50*(1-smooth((t-2.0)/.8))*span(t,-1,.5,9)+.13*up-.34*stroke+.08*again;a.raise=-.16*(1-smooth((t-1.9)/.5))+.12*up-.20*stroke+.08*again
  a.look=.22*stroke-.06*up;a.gaze=.12*stroke
  a.hands[1]={off:stroke,air:0,to:[0,0,0],neck:stroke,on:[mix(.10,-.13,go),mix(.02,-.03,go),.05*(1-smooth((t-3.3)/.4))+.05*smooth((t-4.9)/.4)],held:0,flat:span(t,3.25,.25,5.05,.3),shut:.5}
  const f=a.face;f.blow=.5*span(t,1.35,.25,1.75,.4);f.jaw=.10*f.blow;f.browIn=.10*long;f.press=.12*span(t,2.4,.6,6,.8);f.smileL=f.smileR=.10*stroke;f.cheekL=f.cheekR=.18*up;f.close=.55*span(t,.95,.14,1.2,.22)
 },
 greet(a,t,who){
  const hat=peak[who],off=span(t,.10,.22,2.0,.34),there=span(t,.22,.40,1.62,.44),nod=span(t,.75,.34,1.22,.42)
  a.chest=-.05*span(t,0,.3,.7,.3)+.14*nod;a.pelvis=-.03*there;a.nod=-.62*nod+.05*span(t,0,.3,.7,.3);a.raise=.10*(1-nod)*there;a.shoulders=.010*there
  a.hands[1]=hat?{off,air:there,to:[.150,.265,-.075],neck:0,on:[0,0,0],held:0,flat:.9*there,shut:0}
   // Down beside the leg and a little back, the palm to the horse.
   :{off,air:there,to:[-.05,-.575,.105],neck:0,on:[0,0,0],held:0,flat:.75*there,shut:0}
  const f=a.face;f.smileL=.20*span(t,1.0,.4,2.1,.4);f.smileR=.16*span(t,1.1,.4,2.1,.4);f.cheekL=f.cheekR=.18*span(t,1.0,.4,2.1,.4);f.close=.45*nod
 },
 ready(a,t){
  // The left hand holds, the right one goes up the rein, then the other way round.
  const one=smooth((t-.15)/.16)*(1-smooth((t-.42)/.20)),two=smooth((t-.85)/.16)*(1-smooth((t-1.12)/.20))
  a.short=.075*smooth((t-.42)/.20)+.075*smooth((t-1.12)/.20);a.long=1-smooth((t-.30)/.95)
  a.short*=1-smooth((t-2.35)/.25);a.crawl=[.17*two,.17*one]
  const tall=span(t,.9,.5,2.3,.3),seek=span(t,1.15,.35,2.35,.25),leg=span(t,1.95,.12,2.25,.3)
  a.pelvis=-.08*tall-.05*(1-smooth((t-.7)/.5));a.chest=-.10*tall+.13*(1-smooth((t-.7)/.5));a.shoulders=-.012*tall;a.leg=leg
  a.nod=-.46*span(t,-1,.5,1.05,.35)+.05*tall;a.look=.56*seek;a.gaze=.30*span(t,1.0,.2,1.5,.3);a.raise=-.12*span(t,-1,.5,1.0,.3)+.06*seek
  const f=a.face;f.browDownL=.30*seek;f.browDownR=.26*seek;f.cheekL=f.cheekR=.22*seek;f.press=.42*span(t,1.7,.3,2.4,.3);f.blow=.25*span(t,.55,.2,.8,.3)
 },
 clear(a,t,who){
  const g=glad[who]??glad[0],q=t-g.late,arm=span(q,.32,.30,1.30,.36),claps=.34*g.claps,down=span(t,1.62,.36,2.02+claps,.6),board=span(t,2.5+claps,.5,4.0+claps,.7),again=span(t,4.0+claps,.4,4.9+claps,.5)
  a.up=max(span(t,.22,.30,1.55,.5)*g.much,.85*down,.35*board);a.lift=.035*g.much*span(q,.40,.25,1.2,.4)
  a.pelvis=.10*down;a.chest=-.20*g.much*arm+.34*down-.06*board+.12*again
  a.nod=.16*g.much*arm-.20*down+.05*board;a.raise=.14*arm-.22*down+.18*board;a.look=.62*board;a.gaze=.25*span(t,2.35+claps,.25,3.0+claps,.4)
  a.shoulders=.030*arm
  // Each pump drops half a hand's breadth and is up again at once.
  let pump=0;for(let i=1;i<=g.pumps;i++)pump+=hit(q,.62+.27*i,.16,.16)
  const side=(j:0|1)=>g.arm===2||g.arm===j,k=(j:number)=>j?1:-1
  a.lean=g.arm===2?0:-.05*k(g.arm)*arm;a.turn=g.arm===2?0:-.13*k(g.arm)*g.much*arm
  for(const j of [0,1] as const){
   const h=a.hands[j],up=side(j)?arm:0,beat=(t-1.98)/.34-(j?0:.16),n=Math.floor(beat),x=beat-n,over=beat<0?.09*(1-smooth((t-1.70)/.28)):n<g.claps-1?.070*sin(PI*x)**1.4:.05*smooth((t-1.95-claps)/.3)
   const once=j===1?again:0
   h.off=max(span(q,.20,.18,1.42,.26)*(side(j)?1:0),span(t,1.60,.20,2.10+claps,.34),once);h.air=up;h.to=[g.fore-.02*pump,g.high-.13*pump,g.wide]
   h.neck=max(span(t,1.62,.34,1.98+claps,.44),once);h.on=[.05*j+.02*sin(2.1*t+j),.10*over-.01+.035*(1-j),over+.03*(once&&t>4+claps?abs(sin(PI*(t-4.4-claps)/.36)):0)]
   h.flat=max(span(t,1.66,.22,2.04+claps,.3),once,(1-g.shut)*up);h.shut=mix(.62,1,g.shut*up)
  }
  const f=joy(t+.35,who);for(const n in f){const v=f[n as 'jaw'];if(typeof v==='number')a.face[n as 'jaw']=v}
  // The shout that goes with the arm.
  a.face.jaw=max(a.face.jaw,.34*g.much*arm);a.face.browDownL+=.18*arm;a.face.browDownR+=.18*arm
 },
 rail(a,t,who){
  const l=who===1||who===4?-1:1,back_=span(t,.42,.34,1.25,.42),sink=span(t,1.45,.55,3.6,.9),off=span(t,2.2,.25,4.3,.35),there=span(t,2.3,.42,4.1,.5),go=smooth((t-2.75)/1.2)
  a.look=1.30*l*back_;a.turn=.24*l*back_;a.gaze=.42*l*span(t,.34,.18,1.2,.3);a.raise=-.06*back_-.26*sink;a.nod=-.05*back_-.58*sink
  a.lean=.04*l*back_;a.up=.30*span(t,.1,.3,1.4,.6);a.pelvis=-.05*sink+.10*there;a.chest=.12*sink+.22*there;a.shoulders=-.026*sink+.014*back_;a.breath=span(t,1.5,.3,1.9,.8);a.long=.55*sink
  const j=l>0?1:0,h=a.hands[j];h.off=off;h.neck=there;h.on=[mix(.10,-.12,go),mix(.02,-.02,go),.05*(1-smooth((t-2.35)/.4))+.05*smooth((t-4.0)/.4)];h.flat=span(t,2.3,.22,4.15,.3)
  const f=a.face;f.browIn=.55*sink+.3*back_;f.cheekL=.35*back_;f.cheekR=.25*back_;f.press=.35*sink*(1-there);f.blow=.45*span(t,1.75,.2,2.1,.4);f.close=.22*sink+.5*span(t,1.35,.12,1.55,.2);f.smileL=.12*there;f.smileR=.08*there
 },
 beaten(a,t){
  const long=span(t,.5,.8,4.4,.6),sink=span(t,.45,.8,4.2,.8),breath=span(t,1.6,.6,2.3,1.0),shake=span(t,2.9,.3,3.5,.4)
  a.long=long;a.pelvis=-.13*sink;a.chest=.27*sink-.12*breath;a.shoulders=-.034*sink+.030*breath;a.breath=breath;a.nod=-.66*sink+.10*breath;a.raise=-.26*sink;a.look=.11*shake*sin(2*PI*(t-2.9)/.55);a.lift=-.012*sink
  const f=a.face;f.browIn=.40*sink;f.press=.45*sink*(1-breath);f.down=.20*sink;f.blow=.60*span(t,2.3,.25,2.8,.5);f.jaw=.09*f.blow;f.close=.30*sink+.55*span(t,1.3,.2,1.7,.3)
 },
 taken(a,t){
  const off=span(t,.12,.22,2.55,.34),there=span(t,.22,.52,2.32,.50),lean=span(t,.10,.62,2.30,.72),shake=span(t,.85,.15,1.7,.25),thanks=span(t,1.20,.18,1.95,.3)
  a.lean=-.54*lean;a.turn=-.50*lean;a.pelvis=.44*lean;a.chest=.86*lean;a.shoulders=-.020*lean;a.look=-.62*span(t,0,.35,2.6,.5);a.gaze=-.30*span(t,0,.2,2.5,.4);a.nod=-.10*lean-.13*hit(t,1.35,.25,.35);a.raise=-.20*lean
  a.hands[1]={off,air:0,to:[0,.024*shake*sin(2*PI*(t-.85)/.40),0],neck:0,on:[0,0,0],held:there,flat:.55*span(t,.3,.3,.72,.2)+.55*span(t,2.35,.15,2.6,.2),shut:mix(.45,.85,span(t,.75,.12,2.28,.12))}
  const smile=span(t,.35,.5,2.7,.7),f=a.face;f.smileL=.55*smile;f.smileR=.52*smile;f.grin=.55*smile;f.cheekL=f.cheekR=.62*smile;f.browOut=.16*thanks;f.jaw=.12*thanks*(.5+.5*sin(2*PI*(t-1.2)/.32))
 }
}
// Which of the three comes by itself after the last landing: none over the small fences, where a hand on the neck will do.
export function earned({events,c}:{events:readonly {type:number,tick:number}[],c:Course},tick:number,{last,clean}:{last:number,clean:boolean}):Asked|undefined{
 if(!(last<9)||max(...c.g.map(g=>g.h??0))<1.3)return
 const wrong=events.filter(e=>e.tick<=tick&&(e.type===H.Rail||e.type===H.Refusal||e.type===H.Water)).length
 return {name:clean?'clear':wrong===1?'rail':'beaten',t:last-.15}
}
export function actOf(asked:Asked,who:number):Act|undefined{
 const {name,t}=asked;if(!(t>=0)||t>lasts[name]+.8)return
 const a=nothing();scores[name](a,t,who,asked);return a
}
