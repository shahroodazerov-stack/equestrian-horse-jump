// What a rider's face does in the ring. A professional at work shows about a third of what
// an actor would: the brows before a fence, the lips over it, a breath behind it. But a rail, a
// fright and a clear round break through that, and then the whole face goes with it: the lens stands
// at the rail, the face is sixty lines high there, and joy, fear and anger must be told apart in it.
//
// The same way as ride-jolt.ts: pure functions of the moment, made from the events of the
// ride and one state. Nothing is remembered, so live, replay and a step back agree.
//
//  calm       between fences. Lips closed, a small private softness when it goes well.
//  looking    from six strides out: the eyes on the top rail, brows a little down, the lids
//             narrow. The lips stay closed, and in the last stride they set.
//  found      the next fence comes into sight, after a landing or out of a turn: the brows go up for half a second.
//  dazzled    the sun stands before him: brows, cheeks and lids close against it, one eye more than the other.
//  habit      on a long way, every few seconds: the one small thing that this rider does and nobody else.
//  effort     one of nine faces, each rider has some of his own, from just before the ground is left. The eyes are on the
//             next fence and as narrow as the light and the mouth make them.
//  relief     a breath out through the mouth after a clean landing, brows free.
//  wince      at a rail: one eye narrower than the other, then teeth and brows, angry with himself.
//             Two strides later the next fence has him again.
//  fright     when the horse is suddenly somewhere else. Wide, and never pretty.
//  joy        after the last fence of a clear round. First the eyes, much later the mouth, then a shout.
//  honest     after a round with faults: a breath, and a look down at the horse's neck.
//
// A face is never even, never stops dead and never starts everywhere at once: brows first,
// then the eyes, the mouth last. brow, eyes and mouth below are the same moment, some
// hundredths of a second apart.
import {clip} from '../mesh'
import {bell,type Told} from '../horse/reactions'
import {Happens as H,St} from '../../content/ride-events'
import type {Course} from '../../content/courses'
import {shapes,type Shape} from './face-shapes'
import {spotFor,veilOf} from '../light/places'

export type Face=Record<Shape,number>&{
 gaze:number,raise:number     // the eyes to the right and up, beyond where they look anyway
 close:number                 // the lids, 1 shut
 nod:number,turn:number       // the head goes a little way with them
 blinks:boolean               // the usual blink may come
 heat:number                  // how hot the ride has made him, 0 to 1
 // Water in the eyes: 1 when it stands on the lower lids, up to 2 while a drop runs down the right cheek. Below
 // nought the same with the drop on the left one.
 tears:number
}
export const blank=():Face=>({...Object.fromEntries(shapes.map(n=>[n,0])) as Record<Shape,number>,gaze:0,raise:0,close:0,nod:0,turn:0,heat:.35,tears:0,blinks:true})
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)},{exp,sin,min,max,hypot}=Math
// Which side of the mouth goes first, how much each of them shows, how far the lids may close
// (Marcus looks out of narrow eyes as it is), and how loud somebody is who has won.
const tempers=[{left:1,right:.86,much:1,lids:1,shout:.95},{left:.88,right:1,much:.95,lids:.74,shout:.6},{left:1,right:.90,much:1.05,lids:.72,shout:.8},
 // Halvard smiles with one side first, Luana with all of it, Valentin as if he had not meant to.
 {left:.76,right:1,much:.90,lids:.66,shout:.7},{left:1,right:.97,much:1.12,lids:.78,shout:1},{left:.94,right:1,much:.92,lids:.85,shout:.35}] as const
const LATE={brow:0,eyes:.09,mouth:.19}
const lag=(n:number)=>((n*.61803)%1+1)%1

// ---- One at a time. Each takes the seconds for one part of the face --------------------
type Part=Partial<Face>
// tau: seconds until the ground is left. It fades in the first third of a second of the flight,
// while the effort comes up.
export function looking(tau:number):Part{
 const from=(t:number)=>smooth((3.7-t)/1.5)*smooth((t+.30)/.25),brow=from(tau-LATE.brow),eyes=from(tau+LATE.eyes)
 // Over the last three strides the lips are pressed together, and in the last one the jaw sets.
 const set=smooth((.55-tau)/.35)*smooth((tau+.30)/.25),lips=smooth((1.65-tau)/.55)*smooth((tau+.11)/.15)
 return {browDownL:.46*brow+.14*set,browDownR:.40*brow+.16*set,cheekL:.10*eyes+.03*set,cheekR:.12*eyes+.03*set,press:.34*lips+.12*set,down:.10*brow+.06*lips,noseL:.02*brow,noseR:.02*brow}
}
// t: seconds since the ground was left. fly: seconds in the air, as far as they are known. open: 0 with the lips pressed, 1 with
// the teeth set and the lips apart. side: which corner of the mouth pulls, 1 the right one. In photographs taken over a fence
// no mouth is even: one corner is drawn back, the cheek folds beside it, and the other hardly moves. With both of them down
// everybody sulked, and with one of them up and nothing against it they were amused.
export function effort(t:number,fly:number,open=0,side=1):Part{
 const hold=(l:number)=>bell(t-l,.13,max(.08,fly*.72-.13),.26),brow=hold(LATE.brow),eyes=hold(LATE.eyes*.6),mouth=hold(LATE.mouth*.4),r=side>0?1:.26,l=side>0?.26:1,pull=.13+.10*open
 return {browDownL:(.44+.10*l)*brow,browDownR:(.44+.10*r)*brow,cheekL:(.07+.15*l)*eyes,cheekR:(.07+.15*r)*eyes,wide:.04*eyes,press:.44*(1-open)*mouth,down:(.10+.34*open)*mouth,jaw:.145*open*mouth,grin:.29*open*mouth,
  smileL:pull*l*mouth,smileR:pull*r*mouth,noseL:(.05+(.05+.28*open)*l)*mouth,noseR:(.05+(.05+.28*open)*r)*mouth}
}
// Six photographs over a fence show six different faces, and ours all made the same effort. One presses the lips, one shows
// the teeth, one blows, one clenches, one hopes, one enjoys it, one does nothing at all and one calls to the horse. And most of them just part their lips, evenly.
export type Way='set'|'part'|'teeth'|'blow'|'grit'|'hope'|'smile'|'calm'|'call'
// Each has some that are his own, and the more often he does it, the more often it stands there. The same in every replay,
// and never the same twice in a row: two of a kind stand side by side, and the next fence is three places further on.
// The lip that goes up on one side over the teeth is Marta's alone: when four of six had it, one knew the whole field by a snarl.
const habits:readonly (readonly Way[])[]=[['part','part','blow','set','hope'],['set','set','calm','part','grit'],['teeth','teeth','set','hope','call'],['calm','calm','set','blow','part'],['smile','smile','part','blow','hope'],['part','part','set','calm','grit']]
export const wayOver=(fence:number,who:number):Way=>{const h=habits[who]??habits[0];return h[(3*fence+who)%h.length]}
export function inAir(t:number,fly:number,way:Way,side=1):Part{
 if(way==='set'||way==='teeth')return effort(t,fly,way==='teeth'?1:0,side)
 const hold=(l:number)=>bell(t-l,.13,max(.08,fly*.72-.13),.26),b=hold(LATE.brow),e=hold(LATE.eyes*.6),m=hold(LATE.mouth*.4),l=side>0?0:1,r=1-l
 // The side that pulls, and what the other one has of it. Below nought: it lets go of what the last strides have put there.
 const two=(name:'browDown'|'cheek'|'smile'|'nose',much:number,other:number,k:number):Part=>({[name+'L']:(other+(much-other)*l)*k,[name+'R']:(other+(much-other)*r)*k})
 switch(way){
  case 'blow':return {press:-.16*m,...two('browDown',.38,.32,b),browIn:.18*b,...two('cheek',.20,.12,e),wide:.04*e,blow:.62*m,jaw:.17*m,down:.08*m,...two('smile',.08,.03,m),...two('nose',.06,.02,m)}
  case 'part':return {press:-.16*m,...two('browDown',.44,.36,b),...two('cheek',.22,.15,e),wide:.03*e,jaw:.17*m,down:.10*m,...two('smile',.10,.06,m),...two('nose',.06,.04,m)}
  case 'grit':return {...two('browDown',.66,.58,b),...two('cheek',.62,.44,e),grin:.58*m,jaw:.03*m,...two('smile',.30,.24,m),...two('nose',.16,.11,m)}
  case 'hope':return {...two('browDown',-.30,-.34,b),press:-.16*m,browIn:.50*b,browOut:.32*b,wide:.34*e,jaw:.15*m,down:.14*m,...two('smile',.08,.03,m),...two('nose',.05,.02,m)}
  case 'smile':return {...two('browDown',-.18,-.20,b),press:-.18*m,browOut:.12*b,...two('cheek',.62,.50,e),...two('smile',.62,.46,m),grin:.26*m,jaw:.07*m,...two('nose',.05,.02,m)}
  case 'calm':return {...two('browDown',-.14,-.20,b),press:-.16*m,wide:.05*e,jaw:.045*m,down:.08*m,...two('smile',.09,.04,m),...two('nose',.04,.02,m)}
  case 'call':return {press:-.16*m,...two('browDown',.62,.50,b),...two('cheek',.26,.14,e),wide:.05*e,jaw:.36*m,down:.18*m,...two('smile',.10,.04,m),...two('nose',.10,.06,m)}
 }
}
// Which corner of the mouth pulls.
export const sideOver=(fence:number,who:number)=>lag(2*fence+3*who+1)>.5?1:-1
export function relief(t:number,much=1):Part{
 const brow=bell(t-.10,.16,.25,.6),eyes=bell(t-.18,.2,.25,.6),mouth=bell(t-.30,.14,.16,.42)
 return {browIn:.22*much*brow,browOut:.26*much*brow,jaw:.20*much*mouth,blow:.44*much*mouth,down:.08*much*mouth,cheekL:-.06*eyes,cheekR:-.06*eyes}
}
// There it is: the brows lift and the lids open a little, before he narrows his eyes at it. t: seconds since the last landing.
export function found(t:number):Part{
 const brow=bell(t-.62,.16,.22,.55),eyes=bell(t-.68,.14,.20,.45)
 return {browOut:.34*brow,browIn:.16*brow,browDownL:-.20*brow,browDownR:-.24*brow,wide:.10*eyes,cheekL:-.08*eyes,cheekR:-.08*eyes}
}
// a: how much of the sun stands in his eyes. Nobody shuts both alike.
export function dazzled(a:number,who:number):Part{
 const l=lag(who+2)>.5?1:.72,r=1.72-l
 return {browDownL:.38*l*a,browDownR:.38*r*a,cheekL:.26*l*a,cheekR:.26*r*a,noseL:.13*a,noseR:.13*a,smileL:.08*a,smileR:.08*a}
}
// How far he looks into the sun, 0 to 1. Higher than the peak reaches it is no trouble, and behind thick cloud there is none.
const suns=new WeakMap<Course,{at:number,much:number}>()
export function sunAhead(c:Course,yaw:number){
 let own=suns.get(c);if(!own){const sun=c.night||c.circuit?.floodlights?undefined:spotFor(c)?.sun;suns.set(c,own=sun?{at:sun[0]*Math.PI/180,much:smooth((52-sun[1])/16)*smooth((.30-(veilOf(c)??0))/.2)}:{at:0,much:0})}
 return own.much*smooth((Math.cos(yaw-own.at)-.40)/.45)
}
// t: seconds since it began, all of it is over in a second and a half. Elena draws the lips in, Marcus blows out his cheeks, Marta
// lifts one brow, Halvard works his jaw, Luana says two words to the horse, Valentin has the corner of a smile and takes it back.
export function habit(t:number,who:number):Part{
 const on=bell(t,.20,.55,.40),slow=bell(t,.32,.45,.60)
 switch(who){
  case 0:return {press:.52*on,down:.16*on,cheekL:.10*on,cheekR:.06*on,smileL:.10*on}
  case 1:return {blow:.50*slow,browIn:.14*slow,browOut:.10*slow}
  case 2:return {browOut:.34*slow,browDownL:-.46*slow,browDownR:.26*slow,cheekR:.18*slow,smileR:.24*slow,press:.24*slow}
  case 3:return {jaw:.064*on*(1+sin(15*t)),press:.20*on,smileL:.10*on*(1+sin(15*t))}
  case 4:return {jaw:.055*on*(1-Math.cos(21*t)),wide:.05*on,smileL:.18*slow,smileR:.16*slow,blow:.10*on*(1+sin(10*t))}
  default:return {smileL:.22*slow,cheekL:.16*slow,press:.18*slow,browOut:.10*slow}
 }
}
// The ground comes. Lips and lids shut for a tenth of a second, or the teeth meet between parted lips, and the brows go down with
// it. From the front, at the size a rider has in the ring, less than this is no movement at all.
export function struck(t:number,much=1,open=0):Part{
 const brow=bell(t-.05,.09,.10,.30)*much,eyes=bell(t-.08,.08,.07,.22)*much,mouth=bell(t-.07,.09,.14,.26)*much
 return {browDownL:.46*brow,browDownR:.40*brow,cheekL:.34*eyes,cheekR:.28*eyes,noseL:.12*mouth,noseR:.10*mouth,close:.30*eyes,press:.80*(1-open)*mouth,down:(.24+.10*open)*mouth,grin:.24*open*mouth,jaw:.12*open*mouth}
}
export function wince(t:number,a:number,side:number):Part{
 // He hears it before he feels it. Then it makes him angry, and that lasts a little longer.
 const brow=bell(t-.05,.12,.42,.75),eyes=bell(t-.11,.11,.16,.55),mouth=bell(t-.17,.14,.40,.70),l=side<0?1:.74,r=side<0?.74:1
 return {browDownL:.98*a*l*brow,browDownR:.98*a*r*brow,cheekL:.62*a*l*eyes,cheekR:.62*a*r*eyes,noseL:.92*a*l*mouth,noseR:.92*a*r*mouth,grin:.62*a*a*mouth,
  down:.55*a*mouth,press:.10*a*mouth,jaw:.10*a*a*mouth,close:.14*a*eyes}
}
export function fright(t:number,a:number,side:number):Part{
 const brow=bell(t-.04,.12,.40,.85),eyes=bell(t-.07,.11,.42,.70),mouth=bell(t-.14,.14,.34,.70),l=side<0?1:.82,r=side<0?.82:1
 return {browIn:.98*a*brow,browOut:.80*a*brow*l,browDownL:.10*a*brow*r,browDownR:.10*a*brow*l,wide:a*eyes,jaw:.44*a*mouth,down:.38*a*mouth,close:-.06*a*eyes}
}
// It breaks out slowly and stays. t counts from the last landing.
// It never stands still: after the shout it sinks to a smile, and every few seconds it wells up again, within a second,
// not in step with anybody else. A grin that stays as wide for ten seconds is a mask, and the eyes go out of it first.
export const wells=(t:number,own:number)=>{const at=1.7*((own*.61803)%1);return t<=at?0:bell((t-at)%(4.3+at)-.7,.9,.7,1.5)}
export function joy(t:number,who:number):Part{
 const w=tempers[who]??tempers[0],again=wells(t-5.2,who+1),sinks=smooth((t-3.6)/1.5)
 const wave=.95+.05*sin(1.9*t+who),fade=1-.40*sinks*(1-.75*again),lips=1-.58*sinks*(1-.80*again),warm=(1-.26*sinks*(1-again))*wave
 const brow=bell(t-.25,.45,.9,2.2),eyes=smooth((t-.45)/.95)*warm,mouth=smooth((t-.85)/1.15)*fade,other=smooth((t-1.03)/1.25)*fade,breath=bell(t-.55,.30,.30,.70),shout=bell(t-1.45,.55,1.1,1.6)*w.shout
 const left=w.left>w.right?mouth:other,right=w.left>w.right?other:mouth
 return {browOut:.42*brow+.06*eyes,browIn:.16*brow,browDownL:-.03*eyes,browDownR:-.03*eyes,cheekL:(.6+.4*w.lids)*eyes*(.4+.6*w.left),cheekR:(.6+.4*w.lids)*eyes*(.4+.6*w.right),smileL:.86*w.much*w.left*left,smileR:.86*w.much*w.right*right,
  // The lips part last. Then one sees the upper teeth, and for two seconds the mouth is wide open.
  grin:.92*w.much*smooth((t-1.05)/1.0)*lips,jaw:.08*breath*(1-mouth)+.40*shout+.09*mouth*w.shout,blow:.22*breath*(1-mouth),nod:.02*eyes+.05*shout}
}
export function honest(t:number):Part{
 const brow=bell(t-.3,.35,2.6,2.2),breath=bell(t-.55,.28,.30,.80),after=smooth((t-1.5)/.7)*(1-.4*smooth((t-5)/2.5)),down=bell(t-1.05,.45,1.15,.8)
 return {browIn:.88*brow,browDownL:.14*brow,browDownR:.18*brow,jaw:.16*breath,blow:.42*breath,press:.50*after,down:.78*after,cheekL:.22*after,cheekR:.18*after,raise:-.34*down,nod:-.17*down,close:.12*down+.08*after}
}
// On the ground: eyes squeezed shut where he hits it, then open. When he sits up, worry.
export function fallen(t:number,lands:number,sits:number):Part{
 const hit=bell(t-lands+.08,.10,.50,.55),up=smooth((t-sits+.5)/.6),eyes=smooth((t-sits+.35)/.5),mouth=smooth((t-sits+.2)/.7),air=fright(t,1,1)
 const sum:Part={close:.88*hit,cheekL:.50*hit,cheekR:.44*hit,browDownL:.6*hit,browDownR:.6*hit,noseL:.35*hit,noseR:.3*hit,press:.2*hit,jaw:.14*mouth+.05*hit}
 const free=1-smooth((t-lands+.12)/.2);for(const k in air)sum[k as Shape]=(sum[k as Shape]??0)+free*(air[k as Shape]??0)
 sum.browIn=(sum.browIn??0)+.66*up;sum.browDownR=(sum.browDownR??0)+.16*up;sum.wide=(sum.wide??0)+.30*eyes;sum.down=(sum.down??0)+.18*mouth
 return sum
}

// ---- What is going on now --------------------------------------------------------------
const add=(f:Face,p:Part,much=1)=>{for(const k in p)(f as unknown as Record<string,number>)[k]+=(p as Record<string,number>)[k]*much}
// Whatever pulls at a mouth reaches the eye above it: the cheek comes up, the lower lid with it, and the upper one sinks to
// meet it. Only a fright keeps them apart. The moments on the ground and at the prizes go through this too: there somebody
// showed all his teeth below two round eyes.
export function followed(f:Face){
 const free=1-min(1,1.5*max(0,f.wide)),up=(side:'L'|'R')=>{const own=max(0,f[`cheek${side}`]),led=.66*max(0,f[`smile${side}`])+.52*max(0,f[`nose${side}`])+.46*max(0,f.grin);f[`cheek${side}`]+=free*led*max(0,1-1.25*own)}
 up('L');up('R')
 // Who laughs into the sun has slits, but still sees where the horse goes.
 const laughs=clip((f.smileL+f.smileR)/1.3)
 f.close=f.close*(1-.42*laughs)+.32*(1-.45*laughs)*free*max(0,(f.cheekL+f.cheekR)/2-.12);return f
}
// More than one thing at a time still leaves a face that can do it.
const soft=(x:number,most:number)=>x<=0?max(x,-.1):x<.6*most?x:most*(.6+.4*Math.tanh((x/most-.6)/.4))
const most:Partial<Record<Shape,number>>={jaw:.50,cheekL:1,cheekR:1,grin:1,smileL:.92,smileR:.92,press:.8,blow:.75,down:.9,noseL:1,noseR:1}
export type Scene={events:readonly Told[],c?:Course,version:number}
export type Ends={last:number,clean:boolean,done:number}
// The last landing of the round, whether all of it was clean, and when the clock stopped.
export function endOf({events,c}:Scene,tick:number,s:Float32Array):Ends{
 const out:Ends={last:Infinity,clean:true,done:Infinity};if(!c||c.mode===1)return out
 let final=-1;for(let i=c.g.length-1;i>=0;i--)if(c.g[i].k){final=i;break}
 for(let i=events.length-1;i>=0;i--){
  const e=events[i];if(e.tick>tick)continue
  if(e.type===H.Landing&&e.index===final&&out.last===Infinity)out.last=(tick-e.tick)/120
  if(e.type===H.Finish)out.done=(tick-e.tick)/120
  if(e.type===H.Refusal||e.type===H.Rail||e.type===H.Water)out.clean=false
 }
 for(let i=0;i<c.g.length;i++)if(s[64+i])out.clean=false
 return out
}
export function faceAt(scene:Scene,tick:number,s:Float32Array,who:number,t=tick/120):Face{
 const f=blank(),{events,c}=scene,{much}=tempers[who]??tempers[0]
 // A round makes hot: a good minute until the forehead shines.
 f.heat=scene.version>=22?.12+.88*clip(t/75):0
 // A face at rest is not a photograph.
 const stir=(a:number,b:number)=>.5*sin(a*t+who)+.5*sin(b*t+2.1*who)
 f.browDownL+=.035+.035*stir(.83,1.31);f.browDownR+=.035+.035*stir(.71,1.13);f.press+=.06+.05*stir(.59,.97);f.cheekL+=.03*stir(.47,.9);f.cheekR+=.03*stir(.53,.8)
 if(!c)return done(f)
 const air=s[19]>=0,down=scene.version>=22?s[St.Down]:0
 let fell:Told|undefined,jumped=Infinity,off=0,landed=Infinity,over=-1,touched=false,shock=0
 for(let i=events.length-1;i>=0;i--){
  const e=events[i],a=(tick-e.tick)/120;if(a<0)continue
  if(a>14)break
  if(e.type===H.RiderFall)fell??=e
  if(e.type===H.TakeOff&&jumped===Infinity){jumped=a;off=e.index??0}
  if(e.type===H.Landing&&landed===Infinity){landed=a;over=e.index??-1}
  const v=e.value??0,side=e.side||(e.tick%2?1:-1)
  // At one's own rail one looks harder than at a touch.
  if(e.type===H.Rail&&a<1.5){add(f,wince(a,.92,side));shock=max(shock,bell(a,.1,.3,.5))}
  else if(e.type===H.Rattle&&a<1.2){add(f,wince(a,.34,side))}
  else if(e.type===H.Water&&a<1.2)add(f,wince(a,.55,side))
  else if(e.type===H.Refusal&&a<2.4){add(f,fright(a,.45,side));add(f,wince(a-.45,.5,side))}
  else if((e.type===H.Spook||e.type===H.Unseated||e.type===H.Buck||e.type===H.Stumble)&&a<1.8){const k=e.type===H.Unseated?clip(.35+v):clip(.25+.75*v);add(f,fright(a,k,side));shock=max(shock,k*bell(a,.1,.4,.6))}
  else if(e.type===H.RunOut&&a<1.8)add(f,fright(a,.6,side))
  if((e.type===H.Rail||e.type===H.Rattle)&&e.index===over)touched=true
 }
 if(down>0){
  const g=blank();add(g,fallen(fell?(tick-fell.tick)/120:down,.62,2.86));g.blinks=down>3.2
  return done(g)
 }
 // In the open and by day nobody rides with round eyes: the lower lids come up and the brows down. Every rider in the
 // photographs has it, over a fence too. With round eyes there the mouth worked and the upper half of the face looked on.
 if(!c.night&&!c.circuit?.floodlights&&c.circuit?.hour!=='evening'){
  const glare=(1-.22*(air?smooth(jumped/.35):1-smooth(landed/.5)))*(.92+.08*stir(.37,.61))*(1-.8*shock),{lids}=tempers[who]??tempers[0]
  f.cheekL+=.30*lids*glare;f.cheekR+=.26*lids*glare;f.browDownL+=.17*glare;f.browDownR+=.20*glare;f.down+=.07*glare;f.close+=.07*lids*glare
 }
 const into=sunAhead(c,s[3])*(1-shock);if(into>0){
  // One gets used to it, blinks into it and closes up again: it never stands still.
  const gives=.76+.26*stir(1.3,2.1)+.18*wells(t,who+1);add(f,dazzled(into,who),(tempers[who]??tempers[0]).lids*(1-.4*(air?smooth(jumped/.35):1-smooth(landed/.5)))*gives)}
 const next=c.g[min(c.g.length-1,max(0,s[24]))],end=endOf(scene,tick,s)
 // ---- The next fence. Once the last one lies behind him, there is none.
 if(!air&&next?.k&&end.last===Infinity){
  const far=hypot(next.p[0]-s[1],next.p[1]-s[2]),ahead=(next.p[0]-s[1])*sin(s[3])+(next.p[1]-s[2])*Math.cos(s[3]),tau=max(0,far-2)/max(2.5,s[4])
  // Only a fence that lies before him, not one behind the next bend.
  const seen=smooth((ahead/max(.1,far)-.35)/.4)*smooth((s[4]-2)/2)*(1-.7*shock)
  add(f,looking(tau),seen)
  const near=seen*smooth((4-tau)/1.4)
  // Down to the top rail and, while there is time, a glance at the horse's neck.
  const slip=lag(Math.floor(tau/.9)+7*s[24]),glance=tau>1.7?seen*bell(.9*(1-(tau/.9)%1)-.15-.25*slip,.07,.16,.09)*(slip>.45?1:0):0
  // In the last stride he is already looking past it.
  f.raise+=-near*smooth((tau-.08)/.5)*Math.atan2(2.35-(next.h??1.2),max(2.5,far))*.55-.36*glance;f.close+=.10*glance
  if(tau<1.9&&seen>.3)f.blinks=false
  // Between two fences a face works on. It did nothing for two seconds, at a gallop.
  const free=(1-smooth((3.1-tau)/.9)*seen)*(1-shock)*smooth((s[4]-2.5)/2)*smooth(landed/.4),out=seen*(1-shock)*smooth(landed/.4);add(f,found(landed),free)
  const long=3.5+.31*who,turn_=Math.floor(t/long+lag(who)),since=t-(turn_-lag(who)+.18+.30*lag(turn_+3*who))*long
  // Air goes in through the nose, and some four strides before the fence it goes out between the lips.
  const nose=smooth(sin(2.3*t+who)*1.6-.5)*free;f.noseL+=.13*nose;f.noseR+=.11*nose;f.browIn+=.10*smooth(sin(.9*t+2*who)*1.5-.4)*free
  f.blow+=(.20+.16*lag(s[24]+2*who))*out*bell(2.75-tau,.22,.16,.40);f.browDownL-=.10*out*bell(2.75-tau,.3,.2,.5);f.browDownR-=.12*out*bell(2.75-tau,.3,.2,.5)
  const does=habit(since,who),so=(1-shock)*smooth((s[4]-2.5)/2)*(1-smooth(((does.jaw===undefined?3.7:5)-tau)/(does.jaw===undefined?.8:1))*seen)*smooth((landed-1.3)/.6),talks=1-min(1,30*so*(does.jaw??0));add(f,does,so)
  // Halfway to the next habit a breath through the mouth: the lips part, the air goes out, the brows let go and come down again.
  const beat=Math.round(t/long+lag(who)),half=t-(beat-lag(who))*long+1.1,puff=so*(.8+.2*lag(beat+who));f.blow+=.32*puff*bell(half-.45,.2,.16,.4);f.browOut+=.18*puff*bell(half-.2,.3,.2,.6)
  f.browDownL-=.13*puff*bell(half-.2,.3,.2,.6);f.browDownR-=.14*puff*bell(half-.2,.3,.2,.6);f.press+=.24*puff*bell(half-1.35,.25,.3,.4)
  // Eyes are never quite at rest.
  f.gaze+=.018*sin(3.1*t)*sin(1.27*t+1)*(1-near)
  // When it goes well one sees it only between the fences, and in the eyes alone: with the corners of the mouth up she
  // looked as if she rode past friends. In photographs from the ring every mouth is straight or a little sour, the brow is low.
  // On a long way to the next fence the lips part for the breath, a finger wide and dark between them, more towards the end of
  // the round. Riders at work have it in most photographs, and ours had the mouth of a passport.
  const good=clip((s[St.Trust]??.5)*1.4-.4)*(end.clean?1:.3)*(1-near)*(landed<9?1:0),work=smooth((s[4]-2)/2)
  if(scene.version>=22){f.cheekL+=.10*good*much;f.cheekR+=.08*good*much;f.down+=.12*work;f.browDownL+=.10*work;f.browDownR+=.08*work;f.press-=.05*work;f.jaw+=.105*work*talks*(.45+.55*f.heat)*(1-seen*smooth((5.6-tau)/1.2))*(.35+.95*smooth(.5+.8*sin(1.25*t+2.1*who)))*(.75+.25*sin(4.4*t))}
 }
 if(air)f.blinks=false
 if(jumped<.5)add(f,looking(-jumped))
 if(jumped<3){
  // A rail wipes it away: then the lips press.
  const fly=air?max(.55,s[43]||.6):landed<Infinity?max(.2,jumped-landed):.6,own=1-min(1,1.25*shock),side=sideOver(off,who)
  add(f,inAir(jumped,fly,wayOver(off,who),side),.9*own);add(f,effort(jumped,fly,0,side),.9*(1-own))
 }
 if(landed<1.8&&end.last===Infinity){
  if(!touched)add(f,relief(landed,1.05+.25*lag(over+3)))
  // Who came over with his lips apart lands with his teeth between them.
  add(f,struck(landed,.55+.45*clip(((s[43]||.6)-.5)/.4),['set','grit','calm'].includes(wayOver(off,who))?0:1))
 }
 // One blink as the horse comes down.
 const lid=landed-.10;if(lid>0&&lid<.20)f.close=max(f.close,sin(Math.PI*lid/.20)**.7)
 if(landed<.5)f.blinks=false
 if(end.last<Infinity){if(end.clean)add(f,joy(end.last,who));else add(f,honest(end.last))}
 return done(f)
 function done(f:Face){
  followed(f)
  for(const k of shapes)f[k]=soft(f[k],most[k]??1);f.close=min(1,f.close);return f
 }
}
