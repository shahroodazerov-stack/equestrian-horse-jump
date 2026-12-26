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
//   moment(actor,'arrive',t,{side})      The first time that he rides into the place, before the show. -5 to 0 s from afar, 0 to 4.6 s from close by, at
//                                        the walk or standing. He has it all to himself: up into the roof, a breath that comes back out,
//                                        a stroke on the neck, and then ahead, and one sees that he means it. side: where the lens is, 1 on his right.
//   moment(actor,'greet',t)              0 to 2.6 s, standing or at the walk. Reins in the left hand, the right goes down (or to
//                                        the peak), a nod at .9 to 1.5, back to the reins. The lens where the jury sits:
//                                        eye=[4.5,2.1,2.2], fov 22.
//   moment(actor,'ready',t,{at})         0 to 2.6 s. Takes the reins up in two hand's breadths (.2 and .9), sits up, looks for
//                                        fence one, the leg closes at 2.0: strike off there. at is the fence, metres in the
//                                        world. The lens: eye=[2.6,2.0,2.4], fov 26, from the side of the fence.
//   moment(actor,'taken',t,{to,along})   0 to 3.2 s, standing. The reins go into the left hand, he turns his chest, leans down on
//                                        the left and gives the right hand across the pommel: palm in palm from .75 to 2.35, two shakes (shakes(t) says how
//                                        high, for the other one as well), says thank you at 1.3. to is where the palms meet, metres in the
//                                        world, along the way his fingers point there: best .32 in front of the middle of the horse, 1.66 high, .48 to
//                                        its left. Lower than 1.58 he cannot reach. The lens: eye=[2.6,1.7,-2.4], fov 24.
//   moment(actor,'prize',t,{to,along,at,place,hand})  the whole prize-giving, from the first picture of it. He is glad, by the
//                                        place that he has, looks once at the winner (at), pats the neck, and gives his hand at second `hand` (taken).
//                                        `sees` are the seconds at which he turns to the winner instead: when the name falls, and when the cup goes up.
//   moment(actor,'clear',t)              after the last landing, 0 to 6 s, at the canter: an arm goes up (.35 to 1.4), both hands
//   moment(actor,'rail',t)               clap the neck (1.7 to 2.9), he looks for the board and laughs (3.2). rail: he looks back at the
//   moment(actor,'beaten',t)             fence (.5 to 1.5), the head sinks, then he strokes her all the same (2.3). beaten: long rein,
//                                        eyes down, one breath. The lens for clear: in front, eye=[6,1.8,1.6], fov 24, from 0 on;
//                                        for rail: eye=[3.5,1.9,2.6]; for beaten: the long lens from behind.
//   moment(actor,'stand',t,{nth,side})   0 to 3.7 s, on the lap of honour at the canter. He greets the stand on his `side` (1 right,
//                                        -1 left), and with each `nth` in another way: a fist thrown up out of the irons, a wave to
//                                        the last row, both arms, three claps for the mare and then the open hand (it was her), the
//                                        fist on the heart and then out to them. Which comes first is his own. Big enough for behind.
//                                        Or `way`, one of the five for certain: 0 fist, 1 wave, 2 both arms, 3 the mare, 4 the heart.
//   moment(actor,'cup',t,{hand})         for as long as it takes. The cup stands before him on the saddle, web/show/honour/cup.ts, and
//                                        at the second `hand` he lifts it over his head with both hands. The lens: low in front of him.
//   moment(actor,'given',t,{ears})       0 to 9 s, standing, before the hymn. He has not understood it yet: a hand on her neck, a
//                                        breath, then he sees it come. Both hands go down to the ears of the cup (ears, metres in the
//                                        world, web/people/handing.ts), it is heavy, and he draws it up before him on the saddle.
//                                        `given` has the seconds. The lens: in front of him on his left, eye=[3.5,1.6,-1.9].
//   moment(actor,'home',t,{how})         after all of these, for as long as the page with the result stands: long reins, and small
//                                        scenes with a breath between them. how: 'glad', 'so' or 'low'. See ride-home.ts.
//
// After a round of the player clear, rail or beaten and then home come by themselves, from the events of the ride (version 26 on).
// tools/shoot/rider-clay.ts draws them: '{"moment":"clear"}'.
import {Matrix4,Quaternion,Vector3,type Object3D} from 'three'
import {clip,mix} from '../mesh'
import {blank,followed,joy,type Face} from './ride-face'
import {home,ranked,went,type Went} from './ride-home'
import {Happens as H} from '../../content/ride-events'
import type {Course} from '../../content/courses'
const {sin,abs,max,min,PI}=Math
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// Up from a in so many seconds, down again from b in so many.
const span=(t:number,a:number,up:number,b=Infinity,down=.4)=>smooth((t-a)/up)*(1-smooth((t-b)/down))
const hit=(t:number,at:number,up=.10,down=.22)=>smooth((t-at+up)/up)*(1-smooth((t-at)/down))

export const moments=['arrive','lane','greet','ready','clear','rail','beaten','taken','prize','stand','cup','given','home','pat'] as const
export type Name=typeof moments[number]
// The second at which one begins that is under way before the lens is close.
export const begins:Partial<Record<Name,number>>={arrive:-5.7}
export const lasts:Record<Name,number>={arrive:4.6,lane:7,greet:2.6,ready:2.6,clear:6,rail:5.4,beaten:5,taken:3.2,prize:40,stand:3.7,cup:30,given:14,home:60,pat:1.6}
// When the palm of 'pat' meets the neck, in seconds.
export const claps=[.34,.70] as const
export type Told={at?:Vector3,to?:Vector3,along?:Vector3,place?:number,hand?:number,ears?:readonly [Vector3,Vector3],nth?:number,way?:number,side?:1|-1,how?:Went,sees?:readonly number[],roar?:number}
export type Asked=Told&{name:Name,t:number}
export function moment(actor:{root:Object3D},name?:Name,seconds=0,told:Told={}){
 actor.root.userData.moment=name?{...told,name,t:seconds} satisfies Asked:undefined
}

// ---- Two hands that meet ------------------------------------------------------------------
// Palm lies on palm at `to`, his fingers point along `along` and the thumb is up. Both sides take the place from here: the
// one on foot holds his own hand there (givers.ts). PALM is the middle of the palm in the frame of the model of the hand.
const PALM=[-.012,.026,-.014] as const
export const shakes=(t:number)=>-.026*span(t,.90,.10,1.72,.24)*sin(2*PI*(t-.90)/.42)
const X=new Vector3(),Y=new Vector3(),Z=new Vector3(),back=new Quaternion(),turned=new Matrix4()
// Where the hand is put and how it is turned, in the frame of the rider. Without `along` the hand goes to the place and follows its arm.
export function clasp({to,along,t,name,hand=0}:Asked,root:Object3D):{at:Vector3,turn?:Quaternion}{
 back.copy(root.quaternion).invert();const at=to!.clone();at.y+=shakes(name==='prize'?t-hand+.75:t);at.sub(root.position).applyQuaternion(back)
 if(!along)return {at}
 X.copy(along).applyQuaternion(back).normalize();Y.set(0,1,0).addScaledVector(X,-X.y).normalize();Z.crossVectors(X,Y)
 return {at:at.addScaledVector(X,-PALM[0]).addScaledVector(Y,-PALM[1]).addScaledVector(Z,-PALM[2]),turn:new Quaternion().setFromRotationMatrix(turned.makeBasis(X,Y,Z))}
}
// ---- What the body has to do -------------------------------------------------------------
// Where a hand goes that has left its rein. air: metres from its shoulder, forward, up and out. neck: on the side of the neck,
// along it, up and off the skin, as in ride-pat.ts. thigh: hanging down behind it. held: the hand of somebody else.
// far: how much of the last bend goes out of the elbow, 0 to 1.
export type Hand={off:number,air:number,to:[number,number,number],neck:number,on:[number,number,number],held:number,flat:number,shut:number,far?:number,
 // Where two hands have one thing between them: metres of each from the middle of him, and where its thumb and its elbow point, forward, up and out.
 apart?:number,thumb?:[number,number,number],elbow?:[number,number,number],
 // On his own thigh, 0 to 1, and so many metres above it.
 lap?:number,over?:number}
export type Act={
 up:number                                 // stands in the irons, 0 to 1
 pelvis:number,chest:number,lift:number    // on top of his seat
 lean:number,turn:number                   // over to the right, shoulders to the right
 nod:number,look:number,raise:number,gaze:number // the head down, to the right, and the eyes
 long:number,short:number                  // the reins: let out, 0 to 1, or taken up, metres
 crawl:[number,number]                     // how far each hand has gone up the rein, metres
 shoulders:number,leg:number,breath:number
 hands:[Hand,Hand],face:Face
 hush?:number                              // so much of the smile that is there already goes, 0 to 1
}
export const smiles=['smileL','smileR','grin'] as const
export const still=():Hand=>({off:0,air:0,to:[0,0,0],neck:0,on:[0,0,0],held:0,flat:0,shut:.62})
export const nothing=():Act=>({up:0,pelvis:0,chest:0,lift:0,lean:0,turn:0,nod:0,look:0,raise:0,gaze:0,long:0,short:0,crawl:[0,0],shoulders:0,leg:0,breath:0,hands:[still(),still()],face:blank()})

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
const short=[.55,.25,.55,0,1,.55]
const peak=[false,false,false,true,false,true] // who touches the peak at the salute

// The cup: how far its ears are from its middle, web/show/honour/cup.ts. It is up so many seconds after it left the saddle.
export const ear=.183,raised=.55
// How it comes to him, in seconds: off the table, up, four hands on it, the other two let go, and it stands on the saddle.
export const given={lift:.45,raise:3.95,meet:5.15,let:5.85,sits:7.45} as const
// ---- The winner and the stand --------------------------------------------------------------
// Five ways to greet a full house, each to be read from thirty metres behind him. One hand has the reins, except in the third.
const orders:readonly (readonly number[])[]=[[0,3,1,4,2],[0,2,3,1,4],[1,0,3,4,2],[1,3,4,0,2],[2,1,0,4,3],[0,1,3,2,4]]
export const wayOf=(who:number,nth:number)=>{const o=orders[who]??orders[0];return o[(nth%o.length+o.length)%o.length]}
const greetings:readonly ((a:Act,t:number,g:Joy,s:1|-1,arm:Hand,other:Hand)=>void)[]=[
 // Out of the irons, and the fist goes up as if it had been held down for the whole round. Two short ones after it.
 (a,t,g,s,h)=>{
  const up=span(t,.06,.30,2.55,.65),arm=span(t,.10,.36,2.45,.46),over=hit(t,.48,.12,.26);let pump=0;for(let i=0;i<max(2,g.pumps);i++)pump+=hit(t,1.02+.34*i,.14,.18)
  a.up=up;a.lift=.075*up;a.chest=-.16*arm-.05*over+.10*hit(t,.12,.12,.16);a.lean=-.03*s*arm;a.turn=.20*s*arm;a.shoulders=.036*arm
  a.look=.80*s*span(t,.55,.35,2.75,.5);a.gaze=.25*s*span(t,.45,.2,2.7,.4);a.nod=.10*arm;a.raise=.16*arm
  h.off=span(t,.02,.14,2.70,.34);h.air=arm;h.far=arm*(1-pump);h.to=[.05+.05*pump,.60+.012*over-.18*pump,.11+.03*pump];h.shut=mix(.62,g.shut?1:.05,arm);h.flat=g.shut?0:.8*arm
  // A shout, long and from below.
  const f=a.face;f.jaw=.50*span(t,.20,.16,1.9,.5);f.browDownL=.30*arm;f.browDownR=.24*arm;f.noseL=.22*span(t,.24,.16,1.5,.5);f.noseR=.17*span(t,.24,.16,1.5,.5)
 },
 // To the last row under the roof: the arm long, the hand open, and the whole arm goes from side to side.
 (a,t,g,s,h)=>{
  const up=span(t,.10,.45,2.75,.6),arm=span(t,.12,.36,2.70,.46),w=sin(2*PI*(t-.50)/.66)*span(t,.42,.2,2.45,.4)
  a.up=.55*up;a.lift=.02*up;a.chest=-.10*arm;a.lean=(-.05+.035*w)*s*arm;a.turn=.34*s*arm;a.shoulders=.030*arm
  a.look=1.0*s*span(t,.05,.40,2.9,.5);a.gaze=.20*s*arm;a.raise=.20*arm;a.nod=.06*arm
  h.off=span(t,.04,.18,2.85,.34);h.air=arm;h.far=arm;h.to=[.03,.57-.06*w*w,.19+.21*w];h.flat=.9*arm;h.shut=mix(.62,0,arm)
  // He looks for the last row, finds it, and says thank you to it: two syllables.
  const f=a.face,finds=span(t,.55,.25,1.7,.6);f.browOut=.62*finds;f.cheekL=f.cheekR=.62*span(t,.75,.3,2.6,.6);f.jaw=.30*hit(t,.98,.11,.15)+.20*hit(t,1.27,.10,.20)+.10*finds;f.press=.24*hit(t,.86,.07,.06)
 },
 // Both, wide, the head back. The mare knows the way.
 (a,t,g,s,h,o)=>{
  const up=span(t,.04,.34,2.35,.7),arm=span(t,.18,.30,2.30,.48),w=.5+.5*sin(2*PI*(t-.6)/.9)
  a.up=up;a.lift=.08*up;a.chest=-.26*arm+.10*hit(t,.14,.12,.18);a.pelvis=-.03*arm;a.shoulders=.034*arm;a.nod=.22*arm*(1-span(t,1.45,.4,3,.4));a.raise=.30*arm;a.look=.75*s*span(t,1.40,.45,2.7,.5)
  for(const [q,late] of [[h,0],[o,.07]] as const){const b=span(t,.12+late,.44,2.30-late,.50);q.off=span(t,.04+late,.16,2.55-late,.34);q.air=b;q.far=b;q.to=[-.02,.51+.05*w,.33-.05*w];q.flat=.85*b;q.shut=mix(.62,.04,b)}
  const f=a.face;f.jaw=.55*span(t,.22,.18,1.7,.6);f.close=.45*span(t,.35,.3,1.3,.4);f.browOut=.50*span(t,.18,.25,1.5,.7);f.browIn=.22*span(t,.4,.3,1.4,.5)
 },
 // First her: three claps on the side of the lens, that one hears up there. Then the reins change hands, he sits up and
 // shows them who it was.
 (a,t,g,s,h,o)=>{
  const down=span(t,.04,.34,1.42,.42),show=span(t,1.66,.34,2.95,.46),beat=(t-.46)/.36,n=Math.floor(beat),x=beat-n,high=beat<0?.12*(1-smooth((t-.20)/.24)):n<3?.13*sin(PI*x)**1.5:.06*smooth((t-1.54)/.2)
  a.up=.55*down+.30*show;a.pelvis=.10*down;a.chest=.46*down-.12*show;a.nod=-.30*down+.08*show;a.raise=-.20*down+.10*show;a.lean=-.05*s*down+.10*s*show;a.turn=.10*s*down+.30*s*show;a.look=-.18*s*down
  a.look+=.95*s*span(t,1.50,.35,3.05,.45);a.gaze=.25*s*show;a.shoulders=.016*show
  o.off=span(t,.02,.16,1.52,.30);o.neck=span(t,.06,.28,1.46,.32);o.on=[.06,.05+.06*high,high];o.flat=span(t,.10,.2,1.5,.3);o.shut=.30
  h.off=span(t,1.58,.16,3.12,.32);h.air=show;h.far=show;h.to=[.24,.10+.12*show,.52];h.flat=show;h.shut=.30
  // With her he is quiet, the lips closed and the lids low, and says a word that only she hears. Then loud, for all of them.
  const f=a.face,says=span(t,1.80,.16,2.45,.4);a.hush=.62*down;f.close=.34*down;f.browIn=.26*down;f.press=.22*span(t,.10,.2,.55,.2);f.jaw=.12*hit(t,.72,.10,.13)+.16*hit(t,1.02,.10,.16)+.40*says;f.browOut=.58*show
 },
 // On the heart, twice, and then it is theirs.
 (a,t,g,s,h)=>{
  const here=span(t,.08,.30,1.25,.30),give=span(t,1.24,.36,2.80,.48),knock=hit(t,.50,.12,.16)+hit(t,.90,.12,.16)
  a.up=.25*here+.70*give;a.lift=.02*give;a.chest=.05*here-.12*give;a.lean=.13*s*give;a.turn=.05*s*here+.36*s*give;a.nod=-.16*here+.08*give;a.raise=.14*give;a.shoulders=.022*give
  a.look=.55*s*here+.95*s*give;a.gaze=.22*s*give
  h.off=span(t,.02,.18,2.98,.34);h.air=span(t,.08,.30,2.80,.50);const k=smooth((t-1.14)/.72),x=.05*(1-smooth(knock))*(1-k)
  h.to=[mix(.25+x,.16,k),mix(-.15,.44,k)+.05*sin(PI*k),mix(-.17,.34,k)];h.far=k*give;h.shut=mix(1,0,k);h.flat=.85*k*give
  // It comes over him: lips together, brows up in the middle, eyes shut for a moment, a breath out. Then he can laugh.
  const f=a.face,moved=span(t,.10,.32,1.30,.34);a.hush=.80*moved;f.press=.46*moved;f.down=.14*moved;f.browIn=.62*span(t,.12,.34,1.75,.6);f.close=.62*span(t,.34,.26,1.08,.26);f.blow=.55*hit(t,1.36,.16,.26);f.jaw=.10*hit(t,1.36,.16,.26)+.24*span(t,1.70,.3,2.4,.5);f.browOut=.30*give
 }
]

const scores:Record<Name,(a:Act,t:number,who:number,asked?:Asked)=>void>={
 arrive(a,t,who,asked){
  const s=asked?.side??1,late=[.10,0,.18,.28,.05,.22][who]??0,u=t-late,there=span(t,-5.6,.8,4.1,.7),far=1-smooth((t+.5)/.6)
  // From afar one sees that he looks round: the one stand, the other, and up.
  const turns=far*there*(.62*sin(1.15*(t+5)+who)),roof=span(u,-.7,.8,1.15,.85),breath=span(u,.55,.75,1.45,1.0),her=span(u,1.75,.55,3.0,.6),ahead=smooth((u-3.05)/.6),go=smooth((u-2.05)/.95)
  a.long=1.05*there*(1-.8*ahead);a.pelvis=-.05*there+.11*her;a.chest=.10*there*(1-roof)-.10*roof-.06*breath+.24*her-.07*ahead*there;a.breath=breath;a.shoulders=.032*breath-.018*span(u,1.7,.4,3,.5)
  // Up there, along the ribs of the roof and away from the lens, so that one has his face from below.
  a.look=turns-.50*s*roof*(1-.55*smooth((u-.1)/1.2))+.16*her;a.turn=.35*turns-.10*s*roof;a.gaze=.30*turns-.22*s*roof;a.raise=.12*far*there+.30*roof-.22*her+.08*ahead*there;a.nod=.10*far*there+.40*roof-.44*her+.04*ahead
  a.hands[1]={off:her,air:0,to:[0,0,0],neck:her,on:[mix(.08,-.12,go),mix(.02,-.03,go),.05*(1-smooth((u-1.85)/.4))+.05*smooth((u-2.9)/.4)],held:0,flat:span(u,1.8,.25,3.05,.3),shut:.5}
  // The mouth opens a little without his knowing it. Then lips and brows come down, and he is here to ride.
  const f=a.face,means=ahead*there;f.browOut=.42*roof;f.browIn=.16*roof;f.jaw=.12*roof;f.blow=.45*span(u,1.45,.25,1.75,.4);f.close=.5*span(u,1.25,.14,1.5,.24)
  f.smileL=.34*span(u,.2,.7,2.9,.8);f.smileR=.26*span(u,.3,.7,2.9,.8);f.cheekL=f.cheekR=.26*span(u,.3,.7,2.9,.8);f.press=.30*means;f.browDownL=.22*means;f.browDownR=.18*means
 },
 lane(a,t){
  const long=span(t,-1,.5,6.1,.8),breath=span(t,.7,.55,1.35,.9),up=span(t,2.1,.7,3.3,.6),stroke=span(t,3.2,.5,5.0,.5),go=smooth((t-3.75)/1.2),again=span(t,5.4,.6,6.4,.6)
  a.long=1.15*long;a.pelvis=-.06*long+.16*stroke;a.chest=.13*(1-breath)*span(t,-1,.5,6.2,.7)*(1-up)-.09*breath+.34*stroke-.07*up
  a.breath=breath;a.shoulders=.034*breath-.020*span(t,1.5,.4,3,.6)
  // First on the neck in front of him, then up to the light, then the mare, then up again.
  a.nod=-.50*(1-smooth((t-2.0)/.8))*span(t,-1,.5,9)+.13*up-.34*stroke+.08*again;a.raise=-.16*(1-smooth((t-1.9)/.5))+.12*up-.20*stroke+.08*again
  a.look=.22*stroke-.06*up;a.gaze=.12*stroke
  a.hands[1]={off:stroke,air:0,to:[0,0,0],neck:stroke,on:[mix(.10,-.13,go),mix(.02,-.03,go),.05*(1-smooth((t-3.3)/.4))+.05*smooth((t-4.9)/.4)],held:0,flat:span(t,3.25,.25,5.05,.3),shut:.5}
  const f=a.face;f.blow=.5*span(t,1.35,.25,1.75,.4);f.jaw=.10*f.blow;f.browIn=.10*long;f.press=.12*span(t,2.4,.6,6,.8);f.smileL=f.smileR=.10*stroke;f.cheekL=f.cheekR=.12*up;f.close=.55*span(t,.95,.14,1.2,.22)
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
  const f=a.face;f.browIn=.55*sink+.3*back_;f.cheekL=.22*back_;f.cheekR=.16*back_;f.press=.35*sink*(1-there);f.blow=.45*span(t,1.75,.2,2.1,.4);f.close=.22*sink+.5*span(t,1.35,.12,1.55,.2);f.smileL=.12*there;f.smileR=.08*there
 },
 beaten(a,t){
  const long=span(t,.4,.9,4.4,.6),sink=span(t,.3,1.0,4.1,.9),breath=span(t,1.6,.6,2.3,1.0),shake=span(t,2.9,.3,3.5,.4)
  a.long=long;a.pelvis=-.17*sink;a.chest=.46*sink-.13*breath;a.shoulders=-.040*sink+.030*breath;a.breath=breath;a.nod=-.80*sink+.12*breath;a.raise=-.26*sink;a.look=.11*shake*sin(2*PI*(t-2.9)/.55);a.lift=-.012*sink
  const f=a.face;f.browIn=.40*sink;f.press=.45*sink*(1-breath);f.down=.20*sink;f.blow=.60*span(t,2.3,.25,2.8,.5);f.jaw=.09*f.blow;f.close=.30*sink+.55*span(t,1.3,.2,1.7,.3)
 },
 taken(a,t,who,asked){
  // First the reins into the left hand, then the shoulder comes round, then the arm goes out.
  const off=span(t,.10,.22,2.62,.34),there=span(t,.20,.53,2.34,.52),lean=span(t,.06,.66,2.34,.80),thanks=span(t,1.20,.18,1.95,.3),shut=span(t,.70,.16,2.20,.16)
  const far=short[who]??.5 // the smaller ones have to come down further
  a.lean=-(.50+.12*far)*lean;a.turn=-(.68+.14*far)*lean;a.pelvis=(.36+.06*far)*lean;a.chest=(.72+.10*far)*lean;a.shoulders=-.012*lean
  a.look=-.92*span(t,0,.40,2.7,.55);a.gaze=-.32*span(t,0,.2,2.6,.4);a.nod=-.16*lean-.10*hit(t,1.30,.22,.32);a.raise=-.16*lean
  a.hands[1]={off,air:0,to:[0,0,0],neck:0,on:[0,0,0],held:there,flat:mix(.62,.50,shut)*span(t,.22,.3,2.6,.3),shut:mix(.45,.62,shut)}
  // The hand that has all the reins stays low, in front of the pommel.
  a.crawl=[.05*lean,0]
  const smile=span(t,.10,.5,2.9,.7)*(asked?.place===1?1.40:asked?.place===2?.85:1.1),f=a.face;f.smileL=.58*smile;f.smileR=.52*smile;f.grin=.62*smile;f.cheekL=f.cheekR=.90*smile;f.browOut=.20*thanks;f.jaw=.13*thanks*(.5+.5*sin(2*PI*(t-1.2)/.32))
 },
 stand(a,t,who,asked){
  const g=glad[who]??glad[0],s=asked?.side??1,j=s>0?1:0,here=span(t,.05,.5,3.0,.7),f=a.face
  // The glad face of the finish is under all of them, and what each does with his mouth and eyes comes on top.
  const p=joy(1.6+max(0,t),who);for(const n in p){const v=p[n as 'jaw'];if(typeof v==='number'&&n!=='jaw'&&n!=='blow'&&n!=='nod')f[n as 'jaw']=v*here}
  greetings[asked?.way??wayOf(who,asked?.nth??0)](a,t,g,s,a.hands[j],a.hands[1-j]);for(const n of smiles)f[n]*=1-(a.hush??0)
 },
 prize(a,t,who,asked){
  const place=asked?.place??1,meet=(asked?.hand??1e3)-.75,alone=asked?.hand===undefined,glance=alone?2.3+.7*(who%3):meet+4.4,roar=place===1?asked?.roar:undefined,pat=roar!==undefined?roar+3.75:alone?6.2+.9*(who%4):meet+3.7
  // The name of the winner is out and the stand gets up: an arm goes up to it, and then a hand down to the horse.
  if(roar!==undefined&&t>roar&&t<=roar+lasts.stand)scores.stand(a,t-roar,who,asked);else scores.taken(a,t-meet,who,asked)
  // The winner beams, whoever is second is content, and whoever is third is glad to be there at all.
  const here=span(t,0,.9,lasts.prize-1.2,1.1),free=here*(1-span(t,meet-.1,.4,meet+2.7,.5)),much=here*(place===1?1:place===2?.46:.95),p=joy(min(1.2+t*1.4,2.1+t),who),f=a.face,sway=.06*sin(.9*t+who),beam=(place===1?1.24:place===2?1:1.12)*(.95+.05*sin(.7*t+who))
  for(const n in p){const v=p[n as 'jaw'];if(typeof v==='number'&&n!=='jaw'&&n!=='blow'&&n!=='nod')f[n as 'jaw']=min(.94,max(f[n as 'jaw'],v*much*beam))}
  // Down to the mare, up to the stand, and a breath that has waited since the last fence.
  const breath=span(t,1.0,.6,1.9,.9),down=span(t,meet-2.6,.5,meet-1.3,.5)+span(t,meet+3.5,.5,meet+5.4,.6)
  if(breath)a.breath=breath;a.chest+=(-.07+.02*breath)*free+.10*down;a.pelvis+=-.05*free;a.shoulders+=(.016*breath+(place===1?.012:0))*free
  a.nod+=.10*free*(place===1?1:.4)-.40*down;a.raise+=.10*free-.16*down;a.look+=(.16*sin(.55*t+who)+sway)*free*(1-down);a.gaze+=.10*sin(.8*t+1)*free
  // Second and third look at the winner, and nod.
  if(place>1&&asked?.at)for(const g of asked.sees??[glance]){const l=span(t,g,.5,g+2,.6);a.look+=l;a.nod-=.12*hit(t,g+1.1,.25,.35)}
  // A hand on the neck, for the one who did the jumping.
  const h=a.hands[1],hand=span(t,pat,.3,pat+1.9,.4);if(hand>0&&!h.held){h.off=hand;h.neck=span(t,pat+.15,.35,pat+1.8,.45);h.on=[.06-.06*sin(2*PI*(t-pat)/.9),.02,.03*abs(sin(PI*(t-pat)/.45))];h.flat=hand;h.shut=.5;a.chest+=.16*h.neck;a.pelvis+=.08*h.neck}
 },
 cup(a,t,who,asked){
  // It stands before him on the saddle, an ear in each hand, for as long as the hymn takes. At `hand` it goes up.
  const u=t-(asked?.hand??1.5),g=glad[who]??glad[0],p=joy(1.1+max(0,u),who),f=a.face
  // He looks down at it and breathes in, it sinks a little, and then he is out of the irons and holds it up to the last row.
  const sees=span(u,-1.0,.40,-.02,.30),breath=span(u,-.75,.50,.05,.35),dip=hit(u,.02,.26,.22),up=span(u,.02,raised,9),over=hit(u,.62,.14,.34);let shake=0;for(let i=0;i<max(2,g.pumps);i++)shake+=hit(u,1.36+.44*i,.17,.21)
  a.up=up;a.lift=.055*up;a.pelvis=-.03*up;a.chest=.11*dip-.15*up-.04*over+.03*shake;a.breath=breath;a.shoulders=.010*breath-.010*dip+.032*up
  // First up to the cup, then down to the people behind the lens and along the stand.
  const there=span(u,.10,.30,1.15,.45),out=span(u,1.25,.5,9);a.nod=-.34*sees+.30*there+.05*out;a.raise=-.24*sees+.24*there;a.look=.34*sin(1.5*(u-1.25))*out;a.gaze=.12*sin(1.9*(u-1.1))*out
  for(const h of a.hands){h.off=h.air=1;h.to=[mix(.27,.30,up)+.15*sin(PI*up)+.045*shake,mix(-.245,.455,up)-.020*dip+.015*over-.050*shake,0];h.apart=ear;h.thumb=[mix(0,-.45,up),mix(1,.25,up),mix(-.45,-1,up)];h.elbow=[-.05,-.30,mix(.13,.42,up)];h.shut=.95}
  for(const n in p){const v=p[n as 'jaw'];if(typeof v==='number'&&n!=='jaw'&&n!=='blow'&&n!=='nod')f[n as 'jaw']=v*up}
  const shout=span(u,.22,.20,1.75,.6);f.jaw=.52*shout+.16*hit(u,2.3,.12,.2);f.browOut=max(f.browOut,.45*shout);f.browIn=max(f.browIn,.20*breath);f.press=.30*breath*(1-shout)
 },
 given(a,t,who){
  const q=given,g=glad[who]??glad[0],p=joy(max(0,t-q.meet+1.3),who),f=a.face
  // Down to her, a hand on the neck, twice. He looks up as if somebody had called a name that is like his.
  const pat=span(t,.10,.40,1.75,.45),wakes=span(t,1.75,.35,2.7,.5),breath=span(t,1.95,.55,2.7,.8),sees=span(t,2.35,.45,q.let-.1,.5),down=span(t,q.raise-.35,.95,q.let+.15,1.25),take=span(t,q.raise-.25,.95,99),home_=smooth((t-q.let-.10)/(q.sits-q.let-.10)),heavy=span(t,q.let-.12,.22,q.let+.45,.8),looks=span(t,q.sits-.45,.5,q.sits+.95,.5),up=span(t,q.sits+.85,.5,99)
  const far=short[who]??.5
  a.lean=-(.40+.10*far)*down;a.turn=-(.50+.12*far)*down;a.pelvis=.10*pat+(.22+.05*far)*down;a.chest=.34*pat+(.48+.10*far)*down-.10*breath*(1-down)+.10*heavy+.05*home_
  a.shoulders=.014*breath-.030*heavy-.012*home_;a.breath=breath
  a.nod=-.42*pat+.06*wakes-.16*down-.40*looks+.06*up;a.raise=-.20*pat+.08*wakes-.10*sees-.24*looks+.06*up
  a.look=.10*pat-.72*sees-.20*down+.16*sin(.8*(t-q.sits))*up;a.gaze=-.26*sees*(1-down)+.10*sin(1.1*t)*up
  for(const [j,h] of a.hands.entries()){
   const one=j?pat:0
   h.off=max(one,take);h.neck=one*(1-take);h.on=[.06-.05*sin(2*PI*(t-.3)/.9),.02,.03*abs(sin(PI*(t-.3)/.45))];h.flat=one*(1-take)
   h.air=take;h.held=take*(1-home_);h.to=[.27+.03*sin(PI*home_),-.245-.018*heavy*home_,0];h.apart=ear;h.thumb=[0,1,-.45];h.elbow=[-.05,-.30,.13]
   // The fingers are open until the ear lies in them.
   h.shut=mix(mix(.62,.20,take),.95,smooth((t-q.meet+.12)/.22))
  }
  // Nothing in the face, the lips open. The brows understand it first, then he breathes out, and then it is there.
  const not=(1-smooth((t-q.raise+.5)/1.1)),smile=smooth((t-q.meet-.02)/.75),gulp=span(t,q.raise-1.05,.16,q.raise-.85,.34),much=.66*smile+.34*smooth((t-q.let-.6)/1.0)
  for(const n in p){const v=p[n as 'jaw'];if(typeof v==='number'&&n!=='jaw'&&n!=='blow'&&n!=='nod')f[n as 'jaw']=v*much}
  f.browIn=max(f.browIn,.46*wakes*not+.30*span(t,q.sits-.2,.5,q.sits+1.0,.6));f.browOut=max(f.browOut,.34*wakes*not);f.jaw=.16*wakes*not+.14*hit(t,q.let+.75,.12,.22);f.blow=.55*span(t,2.45,.2,2.75,.4);f.press=.10*heavy+.42*gulp+.20*looks*(1-g.shut*.3);f.close=.35*pat+.5*span(t,1.62,.10,1.74,.16)
 },
 home:(a,t,who,asked)=>home(a,t,who,asked?.how??'glad'),
 // The player's own hand on the neck, asked for with a button: it is there at once, and claps twice.
 pat(a,t){
  const down=span(t,0,.24,1.0,.55),n=claps.filter(c=>t>=c).length,high=n===0?.10*(1-smooth((t-.10)/(claps[0]-.10))):n===1?.075*sin(PI*(t-claps[0])/(claps[1]-claps[0]))**1.4:.05*smooth((t-claps[1]-.12)/.3)
  a.up=.35*down;a.pelvis=.30*down;a.chest=.56*down;a.turn=-.30*down;a.lean=.22*down;a.nod=-.30*down;a.raise=-.18*down
  const h=a.hands[1];h.off=span(t,0,.12,1.14,.34);h.neck=span(t,.04,.22,1.05,.36);h.on=[.05,.02+.10*high,high];h.flat=span(t,.06,.16,1.1,.3);h.shut=.4
  const f=a.face;f.smileL=f.smileR=.35*down;f.cheekL=f.cheekR=.30*down
 }
}
// Which of the three comes by itself after the last landing: none over the small fences, where a hand on the neck will do.
// When it is over, and the clock has stopped, he is on his way home. A round that ended before the last fence has only that.
export function earned({events,c}:{events:readonly {type:number,tick:number}[],c:Course},tick:number,{last,clean,done}:{last:number,clean:boolean,done:number}):Asked|undefined{
 const high=max(...c.g.map(g=>g.h??0))>=1.3,wrong=events.filter(e=>e.tick<=tick&&(e.type===H.Rail||e.type===H.Refusal||e.type===H.Water)).length,name=clean?'clear':wrong===1?'rail':'beaten'
 if(high&&last<lasts[name]+1.3)return {name,t:last-.15}
 const over=min(high?last-lasts[name]-1.3:last-4.4,done-1.2),out=events.find(e=>e.tick<=tick&&(e.type===H.Eliminated||e.type===H.Retired))
 if(out)return {name:'home',t:(tick-out.tick)/120-.8,how:'low'}
 return over>0&&done<Infinity?{name:'home',t:over,how:went(clean,wrong,ranked.of?.())}:undefined
}
export function actOf(asked:Asked,who:number):Act|undefined{
 const {name,t}=asked;if(!(t>=(begins[name]??0))||name!=='home'&&t>lasts[name]+1.2)return
 const a=nothing();scores[name](a,t,who,asked);followed(a.face);return a
}
