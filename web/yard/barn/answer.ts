// The other side of the touch. What a horse makes of a hand on him is seen at once and not
// after a while: the ear on that side turns, the skin shivers, the eye goes to you. Then it
// depends on where the hand is and how it goes. Every horse has one place that itches and
// one that tickles, no bigger than two hands, and nobody says where. The nearer one gets to
// the first, the longer his lip. Whoever stops there is looked at and pushed with the nose.
// At the other he goes tight, lifts a foot and steps out of your hand, and comes back to it
// when it waits. Long quiet strokes bring his head down one step at a time, until he blows
// out. And whoever simply brushes him well for a few seconds sees that he likes it: the lid sinks, the
// lower lip hangs, he shifts his weight. When it stops he waits a moment, wakes and looks round.
// No screen is needed for any of it.
import {clip,mix} from '../../mesh'
import {chance} from '../loose'
import type {Manner,Region} from '../hands'
const {PI,sin,exp,hypot,max,min}=Math
const soft=(x:number)=>{const u=clip(x);return u*u*(3-2*u)}
// Up from nought at `a`, over `up` seconds, held, and down again.
const bump=(t:number,a:number,up:number,stay:number,down:number)=>soft((t-a)/up)*(1-soft((t-a-up-stay)/down))

// Where on the standing body it can itch or tickle, seen from the side, in metres.
const places:Record<Region,readonly (readonly [number,number])[]>={
 face:[[1.22,1.70],[1.30,1.72]],poll:[[1.03,2.00],[1.08,1.98]],neck:[[.88,1.74],[.74,1.52],[.68,1.70]],withers:[[.28,1.55],[.40,1.58],[.50,1.55]],shoulder:[[.40,1.22],[.36,1.40],[.46,1.08]],
 back:[[.08,1.46],[-.12,1.43],[-.32,1.46]],belly:[[.16,1.02],[-.08,.99],[-.26,1.03]],croup:[[-.62,1.46],[-.82,1.40],[-.58,1.24]],legs:[[.66,.62],[-.78,.64]]
}
const feel={
 finds:[.09,.32],              // metres from the itch: all of it, and nothing of it
 region:.30,                   // so much of it anywhere in that part of him
 rough:.42,                    // metres a second over the ticklish place that are too fast
 stays:.70,                    // seconds he waits for the next stroke
 long:.24,slow:1.45,           // metres and metres a second of a stroke that quiets him
 well:[2.2,1.1,1.5],           // seconds of good brushing until he is far away, seconds he waits after it, and seconds from one stroke to the next that are still the same work
 steps:4                       // so many of them until the head is down
}
export type Felt={on:boolean,down:boolean,x:number,y:number,region?:Region,speed:number,lay:number}
export type Answer=ReturnType<typeof answer>
export function answer(m:Manner,seed:number){
 const at=(r:Region,n:number)=>{const all=places[r];return all[Math.floor(chance(n,seed)*all.length)]},itch=at(m.itch,71),tickle=at(m.tickle,83),far=mix(.22,.36,m.lively),quick=mix(.15,.07,m.lively),asks=m.greed>.62?3:m.greed>.35?2:1
 // Two characters, and everything between them. The heavy one (1) melts where it is good: his neck sinks, the lower lip hangs and trembles, the eye shuts
 // and he lays his weight on the brush. The wakeful one (0) goes to work with you: neck long and straight out, the upper lip pointed and never still,
 // the head turning to and fro, both ears going.
 const heavy=clip(.5+1.5*(m.ease-.5)-1.2*(m.lively-.5)+1.15*(chance(5,seed)-.5))
 const s={
  t:0,since:9,off:9,x:9,y:9,
  ear:0,eye:0,bliss:0,there:0,warm:0,ask:-1,come:0,nudge:0,sore:0,raw:0,flinch:0,foot:0,swish:-1,gone:0,going:0,wait:0,low:0,lows:0,rubs:0,len:0,time:0,kind:0,px:9,py:9,dx:0,dy:0,blow:-1,sigh:0,melt:0,well:0,good:0,idle:9,wake:-1,look:0,lull:0,shiver:0,blows:0,tries:0
 }
 return {
  itch,tickle,far,heavy,get state(){return s},
  step(dt:number,f:Felt){
   const go=(now:number,goal:number,up:number,down=up)=>now+(goal-now)*(1-exp(-dt*(goal>now?up:down)))
   s.t+=dt;s.shiver=0;const touch=f.on&&f.down&&!!f.region
   // A hand that lands, or that turns up somewhere else on him.
   if(touch){if(s.off>.45||hypot(f.x-s.x,f.y-s.y)>.42){s.since=0;s.shiver=s.off>1.5?1:.5}if(s.since===0){s.x=f.x;s.y=f.y}s.since+=dt;s.off=0}else{s.off+=dt;s.since+=dt}
   const goes=touch&&f.speed>.06;s.rubs=goes?s.rubs+dt:max(0,s.rubs-dt*3);const rubs=goes&&s.rubs>(s.ask<0?.05:.16),dist=(p:readonly [number,number])=>hypot(f.x-p[0],f.y-p[1])
   s.ear=go(s.ear,touch?s.since<quick?s.ear:mix(1,.62,soft((s.since-1.8)/2.5)):s.off<1.1?.7:0,12,2.2)
   s.eye=go(s.eye,touch&&s.since>quick?1-.65*soft((s.since-1.1)/1.4):0,9,2)
   // --- where it itches
   s.warm=touch&&f.region!==m.tickle?max(f.region===m.itch?feel.region:0,1-soft((dist(itch)-feel.finds[0])/(feel.finds[1]-feel.finds[0]))):go(s.warm,0,1,1.4)
   if(rubs&&s.warm>.02)s.there=feel.stays;else s.there=max(0,s.there-dt)
   const had=s.there>0?s.warm:0;s.bliss=go(s.bliss,had,2.1,s.ask>=0?2.4:.9)
   // It stops there. He waits, and then he comes round to see what is the matter.
   if(s.ask<0&&s.there<=0&&s.bliss>.36&&s.tries<asks+1){s.ask=0;s.tries++}
   if(s.ask>=0){s.ask+=dt;if(rubs&&f.speed>.10&&s.warm>.1||s.sore>.3)s.ask=-1;else if(s.ask>1.5+.74*asks+1.1)s.ask=-1}
   if(s.there>0&&s.bliss>.5)s.tries=max(0,s.tries-dt*.4)
   s.come=go(s.come,s.ask>=0&&s.ask<1.3+.74*asks+.5?1:0,4.6,2.6);s.nudge=0
   if(s.ask>=0)for(let k=0;k<asks;k++)s.nudge+=bump(s.ask,.66+.74*k,.17,.20,.32)*(k%2?.8:1)
   // --- where it tickles
   const rough=rubs&&f.region===m.tickle&&(f.speed>feel.rough||f.lay<-.3)&&s.gone<.1
   if(rough){
    const near=mix(.62,1,1-soft((dist(tickle)-.12)/.30));if(s.sore<.12&&s.flinch<.1){s.flinch=1;s.shiver=1.6;s.sore=.34}
    s.sore=min(1,s.sore+dt*(.70+.90*m.lively)*near);s.raw=.45
   }else{s.raw=max(0,s.raw-dt);s.sore=max(0,s.sore-dt*(s.raw>0?.10:s.gone>0?.35:.5))}
   s.flinch=max(0,s.flinch-dt/.55)
   if(s.sore>.30&&s.swish<0)s.swish=0;if(s.swish>=0){s.swish+=dt;if(s.swish>(s.sore>.35?1.5:1.1))s.swish=-1}
   if(s.sore>.50&&s.foot<=0)s.foot=1;s.foot=max(0,s.foot-dt/1.05)
   // One step out of the hand. When nothing presses him he comes back for it.
   if(s.going===0&&s.sore>.86){s.going=1;s.wait=0}
   if(s.going===1){
    s.gone=min(1,s.gone+dt/1.15);if(s.gone>=1){s.wait+=dt*(f.down&&f.speed>.12?0:1);if(s.wait>1.15)s.going=-1}
   }else if(s.going===-1){s.gone=max(0,s.gone-dt/1.7);s.sore=min(s.sore,.22*s.gone);if(s.gone===0){s.going=0;s.since=0;s.lows=max(s.lows,.8)}}
   // --- long quiet strokes
   if(rubs&&s.sore<.2){
    // A stroke is over when the hand turns round. What counts is how it lay over its whole length.
    const x=f.x-s.px,y=f.y-s.py,l=hypot(x,y);if(l>1e-4&&l<.2){const k=min(1,dt*14);s.dx+=(x/l-s.dx)*k;s.dy+=(y/l-s.dy)*k;if(s.len>.05&&(x*s.dx+y*s.dy)/l<-.2){end();s.dx=x/l;s.dy=y/l}}
    const d=f.speed*dt;s.kind=(s.kind*s.len+f.lay*d)/max(1e-5,s.len+d);s.len+=d;s.time+=dt
   }else if(s.off>.10||touch&&f.speed<.03)end()
   const running=s.len>.05&&s.kind>-.08&&s.len/max(.05,s.time)<feel.slow?.9*clip(s.len/.45):0
   s.px=f.x;s.py=f.y
   if(s.sore>.3)s.lows=max(0,s.lows-dt*3);else if(s.off>2.5)s.lows=max(0,s.lows-dt*.14)
   s.low=go(s.low,min(1,(s.lows+running)/feel.steps),2.6,.9)
   // --- brushed well: with the hair, neither hasty nor where it tickles. It counts from stroke to stroke, for the brush is lifted
   // between them. The lid goes first, then the head, and it is a while until he comes back from there.
   const fine=rubs&&s.sore<.15&&f.lay>-.25&&f.speed<2.4;s.idle=fine?0:s.idle+dt
   s.good=s.sore>.3?0:s.idle<.45?min(1.6,s.good+dt/feel.well[0]):s.idle>feel.well[1]?max(0,s.good-dt/.6):s.good
   if(s.good>.75&&s.wake>=0)s.wake=-1
   if(s.wake<0&&s.well>.55&&s.idle>feel.well[1]&&s.ask<0&&s.sore<.2)s.wake=0
   if(s.wake>=0){s.wake+=dt;if(s.wake>4.2)s.wake=-1}
   s.well=go(s.well,s.wake>=0||s.sore>.3?0:soft((s.good-.30)/.70),1.25,s.sore>.3?6:3.4);s.look=s.wake<0?0:bump(s.wake,.25,.75,1.7,1.1)
   // In the middle of it he lets out a long breath, and again every now and then.
   s.lull=s.well>.8?s.lull+dt:max(0,s.lull-dt*4);if(s.lull>1.1&&s.blow<0){s.blow=0;s.blows++;s.lull=-7}
   if(s.blow>=0){s.blow+=dt;if(s.blow>6)s.blow=-1}
   s.sigh=s.blow<0?0:bump(s.blow,0,.85,.12,1.1)
   // His head in your hand: he puts it there.
   s.melt=go(s.melt,touch&&(f.region==='face'||f.region==='poll')&&m.tickle!==f.region&&f.speed<.6?1:0,1.3,.9)
   function end(){
    if(s.len>feel.long&&s.kind>-.08&&s.len/s.time<feel.slow){s.lows=min(feel.steps,s.lows+.72+.5*m.ease);if(s.lows>2.4&&s.blow<0){s.blow=0;s.blows++}}
    s.len=s.time=s.kind=0
   }
  },
  // How far he has gone out of your hand, 0 to 1, and what each foot does on the way: its
  // place in the step, and how high it is. Near and far as the hand sees them.
  get aside(){return soft((s.gone-.04)/.90)},
  foot(k:number,flank:number){
   const mine=(k<2?-1:1)===flank,out=s.going>=0,first=out?!mine:mine,a=(first?0:.42)+(k%2?.13:0),u=clip((s.gone-a)/.43),w=out?u:1-clip((1-s.gone-a)/.43);return {at:soft(w),up:sin(PI*clip(w))}
  },
  // The way his face is made up, besides what the pose does.
  lip(){
   const t=s.t,b=s.bliss,work=soft(b*1.7)*(1-.8*s.come),h=heavy,chews=s.blow>2.2?bump(s.blow,2.2,.3,2.2,.7)*(1-.8*s.well):0,hangs=max(.4*s.low,s.well*(1-.7*work))*(1-s.sore)
   // The lower lip hangs of its own weight, and every now and then it trembles.
   const shakes=.16*sin(2*PI*5.7*t)*soft(1.6*sin(2*PI*.31*t+seed)-.2)+.05*sin(2*PI*.8*t)
   return [work*mix(1.25,.55,h)*(.62*sin(2*PI*1.72*t+seed)+.30*sin(2*PI*2.9*t+1.3*seed)+.12*sin(2*PI*5.3*t))+.30*chews*sin(2*PI*1.3*t),work*(mix(2.65,1.35,h)+mix(.75,.30,h)*sin(2*PI*1.9*t+.8))*(1-.6*s.nudge)+.30*s.nudge+.12*s.come,work*(.30+.30*sin(2*PI*2.3*t+2)),work*mix(-.55,.50+2.2*shakes,h)-.45*s.nudge-.30*s.come*(1-h)+hangs*(.92+shakes)*(1-s.come)*(1-chews)-.5*chews*(.5+.5*sin(2*PI*1.3*t))] as [number,number,number,number]
  },
  get chews(){return s.blow>2.2?bump(s.blow,2.2,.3,2.2,.7):0}
 }
}
