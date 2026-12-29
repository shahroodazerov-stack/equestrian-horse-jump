import {breathing} from './coat'
import {clip} from './mesh'
import {doubtOf} from './ride/doubt'
import {Spring} from './pursuit'

// What the horse does to the lens that rides with him. The parts are here: the beats of a
// stride, the landing, the knock of a rail, a spring that arrives late. The camera behind
// him puts them together below, the one in the saddle in web/view/saddle.ts.
// All of it follows from the state and the events of the ride and none of it from
// chance, so a replay repeats it. The view alone moves; the ride never reads it.
export type Lens={up:number,back:number,side:number,tilt:number,roll:number,wide:number,hit?:number}
export const still:Lens={up:0,back:0,side:0,tilt:0,roll:0,wide:0}
// Riding from version 25 on tells more of the pair (content/ride-events.ts). Nought before.
export const told={flow:156,weight:160,forehand:162,hang:163,against:164}
const {sin,cos,exp,hypot,PI}=Math
// The setting Camera movement goes from 0 to 1 and comes at .6, where everything is as
// strong as it is written in the tables. At 0 nothing the horse does moves the picture.
export const strength=(shake:number)=>shake/.6
export const fast=(v:number)=>clip((v-5.4)/5.6)
const ease=(v:number,to:number,rate:number,dt:number)=>v+(to-v)*(1-exp(-rate*dt))
// Seconds since the last picture, or -1 where the lens has to be in its place at once.
const clock=()=>{let last=-1;return (t:number,cut=false)=>{const d=t-last,snap=cut||last<0||d<0||d>.6;last=t;return snap?-1:d}}
// Several numbers that go to their goals, each at its own rate.
export function smoothly<K extends string>(keys:readonly K[]){
 const now={} as Record<K,number>,step=clock()
 return (t:number,cut:boolean,to:Record<K,readonly [number,number]>)=>{const dt=step(t,cut);for(const k of keys)now[k]=dt<0?to[k][0]:ease(now[k],to[k][0],to[k][1],dt);return now}
}
// The horse goes up first and whoever sits on him a moment later. Metres that he is late,
// for so many seconds of delay. On the way down he comes along.
export function lateRise(){
 const spring=new Spring(),step=clock()
 return (t:number,h:number,late:number,cut:boolean)=>{const dt=step(t,cut),lag=h-spring.track(h,dt<0?0:dt,2/late);return .5*(lag+hypot(lag,.02))-.01}
}
// A canter has three beats and a moment in the air. One turn of the phase is a stride: the
// outside hind foot comes down at 0, the diagonal pair at a quarter, the leading foreleg at
// a half, and from three quarters on he is in the air.
const near=(p:number,at:number,wide=.2)=>{const d=p-at,q=(d-Math.round(d))/wide;return q>-1&&q<1?cos(q*PI/2)**4:0}
// How far this horse swings in a stride against a common one at the same pace, 1. Who goes slower to the same pace is longer off
// the ground, and falls farther by the square of it. So a long horse rocks and a short one ticks. The common one is that of
// sim/world/horse.h, 7, and before riding 38 they were all like him. Older ridings than 30 have another count.
export function swings(s:Float32Array){
 if(s.length<190||s[6]<3||s[19]>=0||s[4]<3||s[10]<=0)return 1
 const v=s[4],common=s[6]===4?1.67+.062*(v-9):1.72+.03*(v-5.8)+.1*clip((v-7.5)/4)
 return clip((1.02*common/s[10])**2,.78,1.3) // He is gathered or on a slope for much of a round, which makes his strides 2 % quicker.
}
// He goes forward and whoever sits on him is left behind for a moment: 0 to 1, by what he has gained over the last strides. What
// comes and goes within one stride is none of it.
export function pushes(){
 const step=clock();let near=0,far=0
 return (t:number,v:number,cut:boolean)=>{const dt=step(t,cut);if(dt<0)near=far=v;else{near=ease(near,v,3.5,dt);far=ease(far,near,1.4,dt)}return clip((near-far-.12)/.75)}
}
// He leaves the ground: for a sixth of a second his hind legs push with three to nearly five times his weight, and whoever sits on him goes
// down into the saddle by it before the jump throws him up. push is that of run.felt. It comes and goes as softly as a body gives.
export function presses(){
 const step=clock();let near=0,now=0
 return (t:number,push:number,cut:boolean)=>{const dt=step(t,cut);if(dt<0)near=now=push;else{near=ease(near,push,45,dt);now=ease(now,near,45,dt)}return now}
}
export type Stride={hang:number,sit:number,pair:number,fore:number,pull:number,sway:number}
export function strides(){
 const step=clock(),now:Stride={hang:0,sit:0,pair:0,fore:0,pull:0,sway:0};let top=.5,high=.5,lead=1,wide=1
 return Object.assign((s:Float32Array,cut:boolean,flow=0,dull=0)=>{
  // A canter that dies in front of a fence has fewer and fewer beats left in it, and slower than this nobody canters.
  const dt=step(s[0]/120,cut),p=s[7],a=2*PI*p,gait=s[6],run=gait>=3?clip((s[4]-1.2)/3.2):0,trot=gait===2?1:0,walk=gait===1?1:0
  // How high the last jump was, which says how deep he lands. In a combination he is still in the knees of
  // one landing when he takes off again: that one keeps its depth until the next, or the eyes would drop by it at once.
  if(s[19]>=0)high=Math.max(s[19]<.1?0:high,s[17]);else if(dt<0)high=.5
  if(s[19]<0||dt<0)top=high
  // Bigger at a gallop, smaller when he is collected. With flow the beats melt together.
  // How far he swings is his own and does not change from one stride to the next.
  const swing=swings(s);wide=dt<0?swing:s[19]>=0?wide:ease(wide,swing,1.2,dt)
  const k=wide*clip(s[4]/6)*(1+.8*fast(s[4]))*(1-.35*clip(s[13]-.35)),hard=k*(1-.45*flow),on=1+dull
  // When he changes his lead he throws his weight over within a stride. It once jumped by
  // two centimetres in one tick, and the horizon with it.
  const side=s[8]<0?-1:1;lead=dt<0?side:ease(lead,side,8,dt)
  const to:Stride={
   // On top of the body's own way up and down: longer above and shorter below.
   hang:k*(run*-cos(4*PI*(p-.24))+trot*-.7*cos(2*a-1.8)+walk*.8*sin(2*a)),
   sit:hard*(run*near(p,0)+trot*near(p,.02,.16)),pair:hard*(run*near(p,.25)*(1+.5*dull)+trot*near(p,.52,.16)),fore:hard*on*run*near(p,.5),
   // The neck takes the rein down and forward with a jerk and gives it back slowly.
   pull:k*run*(p>.26&&p<.98?p<.46?.5-.5*cos(PI*(p-.26)/.2):.5+.5*cos(PI*(p-.46)/.52):0),
   sway:k*lead*(run*sin(a-1.75)+trot*.3*sin(a)+walk*sin(a))
  }
  for(const q in to){const key=q as keyof Stride;now[key]=dt<0?to[key]:ease(now[key],to[key],30,dt)}
  return now
 },{top:()=>top,wide:()=>wide})
}
// The landing goes through the knees: down, up a little too far, and away. 1 is the deepest.
// It starts softly, or it would drop within one picture. Seconds since the first foot landed.
export function landing(since:number,slow=1){
 const t=since/slow
 return t<1.6?2.25*exp(-t*4.2)*sin(t*7.4)*(1-exp(-t*t*110)):0
}
// Where he comes down by his own weight (horse/landed.ts) it is no curve any more. What his feet push against the ground,
// as shares of his weight, throws whoever sits on him down into his knees, and these give like a spring: first with the
// forefeet, then with the hind feet, which carry him off again. So a landing out of a turn, a late one and a good one are
// three different ones. As long as one sees his own body it counts, before and after that the curve above. The answer is in the same measure as that.
export type Weight={seen:number,high:number,fore:number,hind:number}
// How stiff the knees are, how much of the swing they swallow, and metres that count as one. The blow is what comes too quickly for them.
export const knees={give:13,damp:.45,deep:.105,most:3.4,lasts:[.8,1.25],hard:[38,11]}
export type Lands={land:number,own:number,blow:number}
export function comesDown(of=knees){
 const step=clock();let x=0,go=0,share=0,fast=0,slow_=0
 // since: seconds from the first foot on. slow: how much later than the rider somebody is who only follows him.
 // own: how much of it is his own body. Then no table has to say where the beats of his stride are.
 return (t:number,since:number,w:Weight|undefined,cut:boolean,slow=1):Lands=>{
  const dt=step(t,cut),curve=landing(since,slow),[full,none]=of.lasts,there=w&&since<none
  // The last strides of it are strides again, and the table has those.
  const lasts=there?clip((none-since)/(none-full)):0,on=there?w.seen*lasts:0,push=there?Math.min(of.most,w.fore+w.hind):0
  if(dt<0){x=of.deep*landing(since);go=0;share=on;fast=slow_=push;return {land:mix(curve,x/of.deep,share),own:share,blow:0}}
  share=ease(share,on,on>share?30:12,dt);fast=ease(fast,push,of.hard[0],dt);slow_=ease(slow_,push,of.hard[1],dt)
  const n=Math.max(1,Math.ceil(dt*240-1e-6)),h=dt/n,q=of.give/slow
  for(let i=0;i<n;i++){go+=((push-1)*9.81*lasts/slow-q*q*x-2*of.damp*q*go)*h;x+=go*h;if(x<0){x*=1-Math.min(1,30*h);if(go<0)go*=1-Math.min(1,40*h)}}
  return {land:mix(curve,x/of.deep,share),own:share,blow:share*Math.max(0,fast-slow_)}
 }
}
const mix=(a:number,b:number,k:number)=>a+(b-a)*k
// A hoof on a rail goes through the horse in a tenth of a second and is over. Which hoof it
// was says to which side.
export type Blow={type:number,tick:number,value?:number,limb?:number}
const spell=12 // ticks
function blowAt(events:readonly Blow[]|undefined,tick:number){
 if(events)for(let i=events.length-1;i>=0;i--){
  const e=events[i],age=tick-e.tick
  if(age>spell+60)return
  if(age<0||age>=spell)continue
  // The rail comes down a moment after the hoof has touched it. That is seen and heard, but not felt again.
  if(e.type===5||e.type===14||e.type===6&&!events.some(q=>q.type===5&&e.tick-q.tick>=0&&e.tick-q.tick<120))return {e,age}
 }
}
export const knock=Object.assign((events:readonly Blow[]|undefined,tick:number)=>{
 const b=blowAt(events,tick)
 return b?(b.e.type===5?clip(.35+(b.e.value??0)/.06):1)*sin(PI*b.age/spell)**2:0
},{side:(events:readonly Blow[]|undefined,tick:number)=>{const l=blowAt(events,tick)?.e.limb??-1;return l<0?0:l<2?-1:1},
 // 1 for a hind foot, -1 for a forefoot.
 end:(events:readonly Blow[]|undefined,tick:number)=>{const l=blowAt(events,tick)?.e.limb??-1;return l<0?0:l%2?-1:1}})

// How heavily he comes down, 0 to 1, by what happened to him on the way over: a rail that he took along, a rail that he
// knocked, a stride too many before the fence, out of which he goes up late and steeply and comes down the same way.
export function heavily(events:readonly Blow[]|undefined,tick:number,down:number){
 let most=0;const at=tick-down*120
 if(events&&down<2)for(let i=events.length-1;i>=0;i--){
  const e=events[i],before=at-e.tick;if(before>200)break
  if(before<0||e.tick>tick)continue
  most=Math.max(most,e.type===6?1:e.type===5&&before<130?clip(.35+(e.value??0)/.06)*.7:e.type===22?clip(.3+(e.value??0)):0)
 }
 return most
}
// A foot gives way: he drops in front, for as long as it takes him to find his legs again. From 0 to 1.
// Mostly it happens as he lands, and then it drowned in the landing. So it waits until the knees have given, and is a second
// drop of its own. `down` are the seconds since he landed.
const trip=66,after=34 // ticks
const tripAt=(events:readonly Blow[]|undefined,tick:number,down:number)=>{
 if(events)for(let i=events.length-1;i>=0;i--){
  const e=events[i],since=tick-e.tick
  if(since>600)return
  if(e.type!==25||since<0)continue
  const from=e.tick-tick+down*120,age=since-(from>-12&&from<after?after-from:0) // ticks from the landing to the foot that gives way
  return age>=0&&age<trip?{e,age}:undefined
 }
}
export const stumble=Object.assign((events:readonly Blow[]|undefined,tick:number,down=9)=>{
 const b=tripAt(events,tick,down);if(!b)return 0
 // Down in a sixth of a second and slowly up again.
 const t=b.age/trip,u=t<.3?t/.3:1-(t-.3)/.7
 return clip(.5+.5*(b.e.value??0))*u*u*(3-2*u)
},{side:(events:readonly Blow[]|undefined,tick:number)=>{if(events)for(let i=events.length-1;i>=0;i--){const e=events[i];if(e.type===25&&e.tick<=tick)return (e.limb??-1)<0?0:e.limb!<2?-1:1}return 0}})
// How much he doubts the fence before him, 0 to 1. Once he stands it is over.
export const doubts=(s:Float32Array)=>s[19]<0?clip((doubtOf(s)-.2)/.6)*clip((s[4]-.8)/1.6):0
// He stands: his breath goes in and out, and every six or seven seconds he takes his weight from one side to the other. From -1 to 1.
const lot=(n:number)=>{const q=sin(n*127.1+3.7)*43758.5453;return q-Math.floor(q)}
export function halted(t:number){
 const n=Math.floor(t/6.5),at=(i:number)=>6.5*i+1.4*lot(i),on=(i:number)=>(i%2?1:-1)*(.65+.35*lot(i+.5)),go=clip((t-at(n))/1.3)
 return {breath:breathing(t,0,0),weight:on(n-1)+(on(n)-on(n-1))*go*go*(3-2*go)}
}

// ---- Behind the horse ---------------------------------------------------------------
// Metres, radians and degrees at the setting as it comes.
export type Life={press:number,up:number,push:number,sway:number,dip:number,roll:number, // each stride at a canter
 land:number,shock:number,jars:number,nod:number,run:number,heavy:number,harder:number,             // the landing: down, look down, he runs on, how much later than he does, and so much deeper after a knock or a late rise
 hop:number,hang:number,                                                   // metres it stays below him as he goes up, and above him as he comes down; metres he slides out over his shoulder
 rough:number,                                                             // the bumps of open country at a gallop
 wide:number,fall:number,sink:number,lag:number,gather:number,over:number,stop:number,dive:number, // pace: degrees wider, metres back and down, metres for each m/s he is ahead, metres closer on collecting, back in the air; metres it runs on for each m/s that he brakes hard, and radians it looks down for each metre of that
 knock:number,
 trip:number,nose:number,aside:number,tips:number,                          // a stumble: metres down, radians after him, and to the side of the leg that gave way
 tug:number,low:number,heave:number,                                       // a horse that pulls takes the lens along: metres nearer to him and to the ground, and how much more of each stride it gets
 waver:number,shy:number,rocks:number,                                     // he doubts the fence: metres to each side with every stride, metres that the lens comes nearer, radians
 breath:number,shifts:number,leans:number}                                  // at a halt: metres, metres and radians
// His back goes up and down by 22 centimetres in a canter. With 3 of them the lens stood still and watched
// somebody else being carried. It takes a quarter, which is what the eyes of the rider himself keep of it.
export const life:Life={press:.011,up:.055,push:.06,sway:.013,dip:.008,roll:.0027,land:.14,shock:.010,jars:.005,nod:.013,run:.12,heavy:1.7,harder:.7,hop:.25,hang:.6,rough:.03,wide:8,fall:.25,sink:.16,lag:.44,gather:.3,over:.1,stop:.7,dive:.09,knock:.012,trip:.19,nose:.03,aside:.10,tips:.035,tug:.08,low:.06,heave:.9,waver:.10,shy:.5,rocks:.012,breath:.004,shifts:.03,leans:.006}
// 600 kilos stop, and the lens behind them doesn't: it runs on, comes back and settles once.
// Only braking counts that is harder than what a canter does within its strides.
const braking={from:2.2,felt:14,spring:4.6,damp:.5}
export function runsOn(){
 const step=clock();let near=0,x=0,go=0
 return (t:number,v:number,cut:boolean)=>{
  const dt=step(t,cut);if(dt<0){near=v;x=go=0;return 0}
  if(dt>0){
   const was=near;near=ease(near,v,braking.felt,dt);const push=Math.max(0,(was-near)/dt-braking.from),n=Math.ceil(dt*240-1e-6),h=dt/n,w=braking.spring
   for(let i=0;i<n;i++){go+=(push-w*w*x-2*braking.damp*w*go)*h;x+=go*h}
  }
  return x
 }
}
// The ground under a galloping horse is never flat. The bumps belong to the place.
const bumps=(x:number,v:number)=>.5*sin(1.31*x+.62*v)+.36*sin(-.83*x+1.47*v+1.9)+.3*sin(2.1*x-1.63*v+4.1)
export function ridingLens(of:Life=life){
 const step=clock(),sinks=presses(),down=comesDown(),beat=strides(),on=runsOn(),soft=smoothly(['ground','pace','now','height','drift','hang','pull','doubt','halts'] as const);let speed=0
 return {
  sample(s:Float32Array,touchdown:number,shake:number,cut=false,open=false,knocks?:readonly Blow[],time=s[0]/120,weight?:Weight,push=0):Lens{
   const t=s[0]/120,dt=step(t,cut),v=s[4],k=strength(shake),much=Math.min(1,k)
   speed=dt<0?v:ease(speed,v,1.5,dt)
   const b=beat(s,cut,s[told.flow]??0,s[told.forehand]??0),pace=fast(v)
   // How far he runs ahead of it when he lengthens and comes back to it when he collects.
   const g=soft(t,cut,{ground:[s[19]<0?1:0,9],pace:[pace,2.6],now:[clip(s[17]/1.2),45],height:[clip(s[17]/1.2),7],hang:[s[told.hang]??0,2.5],
    // Who pulls takes the lens along as long as he goes: when he comes to a halt it is back at its place.
    pull:[s[19]<0?(s[told.against]??0)*clip(s[4]/3):0,5],doubt:[doubts(s),5],halts:[s[19]<0?1-clip(s[4]/.6):0,3],
    drift:[of.lag*clip(v-speed,-1.2,1.2)-of.gather*clip((s[13]-.45)/.5)*(1-pace),5]})
   // Where he comes down by his own weight, that carries the lens and no table.
   const comes=down(t,touchdown,weight,cut,1+(of.heavy-1)*(1-.7*(weight?.seen??0))),land=k*comes.land*(1+.25*comes.own)*mix(clip(v/5)*clip(.45+beat.top()),1,comes.own)*(1+of.harder*heavily(knocks,s[0],touchdown)),blow=k*comes.blow
   // The country is rougher.
   // When he doubts the fence the strides lose their swing, and he sways from side to side before it.
   const hard=k*g.ground*(open?1.2:1)*(1-.5*g.doubt)*(1-.85*comes.own),fell=k*stumble(knocks,s[0],touchdown),gives=fell*stumble.side(knocks,s[0]),rests=halted(time),halts=much*g.halts,wavers=k*g.ground*g.doubt*sin(2*PI*s[7]),drawn=k*g.ground*g.pull,rise=b.hang*.35-b.sit*.4-b.pair*.6-b.fore*.25
   // It sinks into the landing with him, later than he does and for longer.
   // In a ring the lens hops over the rail just when he comes down (web/view/over-fences.ts), and needs no more height for that.
   const late=g.now-g.height,rough=open?k*bumps(s[1],s[2])*clip((v-5)/5)*g.ground:0,hit=k*knock(knocks,s[0]),runs=much*of.stop*on(t,v,cut)
   return {
    up:hard*of.up*rise-k*of.hop*(open?late:late-.8*(.5*(late-hypot(late,.1))+.05))-of.land*land*(1-comes.own)+of.rough*rough-of.knock*hit-of.sink*g.pace*much-of.trip*fell-of.low*drawn+of.breath*halts*rests.breath,
    back:much*(of.fall*g.pace+g.drift)+hard*of.push*(1+of.heave*g.pull)*(b.pull-.4)+k*of.over*g.height-of.run*land-runs-of.tug*drawn-much*of.shy*g.doubt*g.ground,
    side:hard*of.sway*b.sway-much*of.hang*g.hang+of.waver*wavers+of.aside*gives+of.shifts*halts*rests.weight,
    tilt:-of.jars*blow+hard*-of.dip*(1+of.heave*g.pull)*(b.fore-.5*b.sit)-of.dive*runs-of.nod*land-of.nose*fell+.12*of.rough*rough,
    roll:hard*of.roll*b.sway-of.rocks*wavers-of.tips*gives-of.leans*halts*rests.weight,
    wide:much*(of.wide*g.pace+1.6*g.height),
    // What his own body does to it is not weighed against its way over the fence. Each pair of feet as it takes him first, then the knees.
    hit:-of.press*k*sinks(t,push,cut)-of.shock*blow-of.land*land*comes.own
   }
  }
 }
}
