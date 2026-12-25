// What his riders have made of him, and what one sees of it on the ground. A horse takes on four habits
// from how he is ridden, each from -1 to 1. Nobody tells the player. The one who rushes in the ring cannot
// stand still in his box either, the one who hangs on the hand hangs on yours, and whoever has had him for a
// month knows him with closed eyes. Nothing in here knows a screen and nothing is saved: Career keeps the numbers.
import * as T from 'three'
import {clip,mix} from '../mesh'
import {work} from '../../content/yard/work'
import {chance,ease,type Wish} from './loose'

const {PI,sin,cos,abs,sign,min,max,floor}=Math
export type Habits={
 pace:number        // -1 waits, 1 rushes
 leg:number         // -1 numb to the leg, 1 sharp
 hand:number        // -1 light, 1 leans on the hand
 turn:number        // -1 falls to the left, 1 to the right
}
export const plain:Readonly<Habits>={pace:0,leg:0,hand:0,turn:0}
// Career lays its answer down here. Until then every horse is as he was.
export const kept:{of?:(horse:number)=>Readonly<Habits>|undefined}={}
// How Career keeps it (`handOf(horse)`): the same four, but leaning is below nought there and lightness above, and the
// turn has one bad end only, out of the bend, and 1 is straight. To which side a horse falls he brought with him, so that comes from
// his seed. One who answers the leg is a good horse: of that one sees half, an ear that stays with you.
export type Store={pace:number,leg:number,hand:number,turn:number}
export const sideOf=(seed:number):-1|1=>chance(seed,7.7)<.5?-1:1
export const fromStore=(k:Readonly<Partial<Store>>,seed:number):Habits=>({pace:k.pace??0,leg:(k.leg??0)>0?.5*k.leg!:k.leg??0,hand:-(k.hand??0)||0,turn:sideOf(seed)*max(0,-(k.turn??0))||0})
// And what is left of it after a week of work, in the numbers of Career. What is good in him stays as it is.
export function mendedStore(k:Readonly<Store>,days:readonly number[]):Store{
 const by=mendsWeek(days),less=(v:number,e:End)=>min(0,v+by[e])
 return {pace:k.pace>0?max(0,k.pace-by.rushes):less(k.pace,'waits'),leg:k.leg<0?less(k.leg,'numb'):k.leg,hand:k.hand<0?less(k.hand,'leans'):k.hand,turn:k.turn<0?less(k.turn,'falls'):k.turn}
}
export const habitsOf=(horse:number|undefined)=>horse===undefined?undefined:kept.of?.(horse)

// --- From the numbers to what one sees, each from 0 to 1 -----------------------------------------
export type Shown={
 stirs:number       // he cannot stand, and walks before you do
 waits:number       // he is late with everything
 starts:number      // he flinches from a hand at his flank, and one ear never leaves you
 deaf:number        // he does not look up
 heavy:number       // his head lies in your hand, on the door and in the rope
 light:number       // he hardly touches any of them
 falls:number       // the only one with a side: -1 to the left, 1 to the right
}
// Small at .3 and plain at .8: it is there for whoever looks before it is there for everybody.
const seen=(x:number)=>ease(clip(x))
export function showsHabits(h:Partial<Habits>={}):Shown{
 const {pace=0,leg=0,hand=0,turn=0}=h
 return {stirs:seen(pace),waits:seen(-pace),starts:seen(leg),deaf:seen(-leg),heavy:seen(hand),light:seen(-hand),falls:(sign(turn)*seen(abs(turn)))||0}
}
export const shownOf=(h?:Partial<Habits>):Shown|undefined=>{if(!h)return;const s=showsHabits(h);return Object.values(s).some(v=>abs(v)>.004)?s:undefined}

// --- What he does by himself ---------------------------------------------------------------------
// From one side of the door to the other and back, over his feet. Whoever goes to the left lifts the left
// foot first, and the other one comes after it. Metres in the frame of the horse, right is above nought.
const cycle=3.1,wide={trunk:.165,feet:.100,hind:.050}
type Step=[z:number,up:number,flex:number]
export function weaving(t:number,seed:number,k:number){
 // No stretch is like the one before: now he throws himself from side to side, and now he only shifts his weight.
 // A stretch of it, then a moment in which he only stands there and wants to go, or paws.
 const n=floor(t/12.5+chance(seed,3.3)),age=((t/12.5+chance(seed,3.3))-n)*12.5,rests=ease((age-9.3)/.7)*(1-ease((age-11.9)/.6)),much=mix(.45,1.05,chance(n+Number(age>10.8),seed+9.1)),on=min(1,k*much)*(1-rests),u=(t/cycle+chance(seed,1.7))%1
 // -1 on his left and 1 on his right.
 const over=(from:number,back:number,long:number)=>{const v=(u-from+1)%1,b=(back-from+1)%1;return v<b?mix(-1,1,ease(v/long)):mix(1,-1,ease((v-b)/long))}
 const trunk=over(.10,.60,.36),z=wide.trunk*on*trunk
 const foot=(right:boolean,fore:boolean):Step=>{
  // To the right the right one goes first, and to the left the left one.
  const late=fore?0:.13,a=(right?.04:.27)+late,b=(right?.77:.54)+late,long=.17,air=(from:number)=>{const v=((u-from+2)%1)/long;return v<1?sin(PI*v):0},up=max(air(a),air(b)),far=fore?wide.feet:wide.hind
  return [far*on*over(a%1,b%1,long),(fore?.072:.040)*on*up,(fore?.78:.45)*on*up]
 }
 // He digs with the foot that he would go off on.
 const paws=k>.35?rests*k*max(0,sin(2*PI*(age-9.9)/.74))**1.3*Number(age>9.9&&age<11.8):0
 return {trunk,on,rests:rests*k,give:[z,-.020*on*trunk,.018*on*sin(4*PI*u)] as [number,number,number],step:[foot(false,false),foot(false,true),foot(true,false),foot(true,true)] as Step[],paws:[chance(n,seed+5)>.5?1:3,paws] as [number,number]}
}
// When a numb one looks up: from the third second after you came in, and then about twice a minute, never on the beat.
export function noticing(t:number,seed:number){
 const first=ease((t-2.9)/1.5)*(1-ease((t-6.6)/1.9)),n=floor(t/27),age=t-n*27,at=6+15*chance(n,seed+2.1);return max(first,n>0?.8*ease((age-at)/1.6)*(1-ease((age-at-2.6)/1.9)):0)
}
// The start of a horse who has felt a hand where he does not want one. Seconds since then.
export const flinch=(t:number)=>t<0?0:ease(t/.09)*(1-ease((t-.16)/.62))
const right=(heading:number)=>new T.Vector3(sin(heading),0,cos(heading)),ahead=(heading:number)=>new T.Vector3(cos(heading),0,-sin(heading))
const more=(a:readonly number[]|undefined,b:readonly number[])=>b.map((v,i)=>v+(a?.[i]??0))

// How he stands at the door. `flinched` is how long ago a hand came near his flank, `side` where that hand was,
// -1 on his left. `hand` is how much of his nose lies in yours, and `rouse` how far you have got a numb one to
// come at all.
export type Door={t:number,seed:number,you:T.Vector3,flinched?:number,side?:number,hand?:number,rouse?:number,wall?:T.Vector3}
export function atDoor(w:Wish,s:Shown|undefined,o:Door):Wish{
 if(!s)return w
 const h=w.heading??0,r=right(h),f=ahead(h),out:Wish={...w},hand=clip(o.hand??0),alone=1-hand,reach=w.reach?.clone(),bend=[...(w.bend??[0,0,0,0,0])] as number[],up=(v:number)=>{out.level=(out.level??0)+v};while(bend.length<5)bend.push(0)
 // Numb: the hay behind the door is what there is. The head is down there and stays there, and nobody has come in.
 if(s.deaf){
  // Half numb he hangs his head over the door and does not mind you. Quite numb he stands across the box, a step behind the door, and
  // looks at the wall: one sees all of his neck and his head from the side, and nobody has come in. To come to you he has to turn round first.
  // But he has heard the door: once, late, he turns his head and looks who it is, half a step nearer to the light. That was all, and
  // he is alone again. Every half minute he finds out that you are still there.
  const back=s.deaf>.5,wakes=clip(o.rouse??hand),notes=back?noticing(o.t,o.seed):0,k=back?1:s.deaf,low=k*(1-ease(wakes/.45)),d=s.deaf*(1-.8*wakes)
  out.heed=(out.heed??0)*(1-.90*d);out.watch=(out.watch??1)*(1-.85*d)
  if(back){const far=1-ease((wakes-.25)/.65),away=far*(1-notes);out.place=out.place?.clone().addScaledVector(f,-far*mix(.52,.42,notes)).addScaledVector(r,far*mix(.46,.36,notes));out.heading=h+far*mix(.60,.40,notes);out.heed=max(out.heed??0,.58*notes*far);out.watch=max(out.watch??0,.7*notes*far);out.near=(out.near??0)*(1-far)
   if(o.wall)out.look=(out.look??o.you).clone().lerp(o.wall,away);out.level=mix(out.level??0,.22+.03*sin(o.t*.37+o.seed),far);out.chew=max(out.chew??0,.8*far*ease(sin(o.t*.52+o.seed)*3));out.lip=max(out.lip??0,.25*far)}
  else if(reach){out.place=out.place?.clone().addScaledVector(f,-.10*low);reach.y-=.42*low;out.near=mix(out.near??0,.9,low)}
  if(!back){out.level=mix(out.level??0,-.62,low);out.chew=max(out.chew??0,.75*low)}out.doze=max(out.doze??0,.26*d);out.flare=(out.flare??0)*(1-.7*d)
  if(d>.5)out.hark=[notes>.3?o.you.clone():undefined,undefined];else out.harken=[(w.harken?.[0]??1)*(1-1.6*d),(w.harken?.[1]??1)*(1-1.9*d)].map(v=>clip(v)) as [number,number]
 }
 // Late: half a step farther back and lower, and the ears hang a little.
 if(s.waits){const k=s.waits;out.place=out.place?.clone().addScaledVector(f,-.16*k*alone);out.near=(out.near??0)*(1-.45*k*alone);out.level=mix(out.level??0,-.42,.55*k*alone);out.doze=max(out.doze??0,.34*k*alone);out.lip=max(out.lip??0,.22*k)}
 // Heavy: with nobody to hold it he lays his chin on the door, and with a hand under it he gives you all of it.
 if(s.heavy){const k=s.heavy,sinks=s.deaf>.5?clip(hand):1;if(reach){const low=reach.clone().addScaledVector(f,-.26*alone);low.y=mix(1.33,reach.y-.15,hand);reach.lerp(low,k*sinks)}out.near=mix(out.near??0,.97,.92*k*sinks);bend[0]-=.42*k*alone*sinks;bend[3]+=.56*k*alone*sinks;out.level=mix(out.level??0,-.55,k*.8*sinks);out.doze=max(out.doze??0,.36*k*alone,.44*k*hand);out.lip=max(out.lip??0,.42*k);bend[3]+=.05*k*hand}
 // Light: a breath on your palm and no more, the neck up and the nose in.
 if(s.light){const k=s.light;if(reach)reach.y+=.035*k;out.near=(out.near??0)*(1-.10*k);up(.22*k);bend[3]-=.07*k*alone;out.lip=(out.lip??0)*(1-.5*k)}
 // On one shoulder: in that corner, across the box, and his nose looks back out of it.
 if(s.falls){const k=s.falls,m=abs(k);out.place=out.place?.clone().addScaledVector(r,.20*k*alone).addScaledVector(f,-.07*m);out.heading=(out.heading??h)-.20*k;reach?.addScaledVector(r,.40*k*alone);bend[1]+=.34*k;bend[2]-=.13*k;out.give=more(out.give,[.022*k,.026*k,0]) as [number,number,number]}
 // Sharp: one ear stays on you, whatever the other one hears, and the hand at the flank is felt before it is there.
 if(s.starts){
  const k=s.starts,own=out.hark?.[0]??o.you.clone(),e=k*flinch(o.flinched??-1),away=-(o.side??-1);out.hark=[own,k>.5?undefined:out.hark?.[1]];out.harken=[max(w.harken?.[0]??1,.9),(w.harken?.[1]??1)*(1-.8*k)];out.watch=max(out.watch??0,.75*k)
  up(.12*k+.55*e);out.give=more(out.give,[.075*e*away,.050*e*away,-.03*e]) as [number,number,number];out.flare=max(out.flare??0,.8*e,.22*k);out.pin=max(out.pin??0,.42*e);out.near=(out.near??0)*(1-.55*e);bend[1]+=.16*e*away;if(e>.02)out.wag=[-.75*e*away*sin(16*(o.flinched??0)),.10*e]
 }
 // Rushes: from one side to the other, and the head goes ahead of the feet and up at each end.
 if(s.stirs){
  const {trunk,on,rests,give,step,paws}=weaving(o.t,o.seed,s.stirs*(1-.55*hand)),toss=max(0,sin(2*PI*o.t/1.55+o.seed))**3*s.stirs*alone
  out.give=more(out.give,give) as [number,number,number];out.step=(out.step??[0,1,2,3].map(()=>[0,0,0] as const)).map((q,i)=>more(q,step[i]) as unknown as Step);if(paws[1]>.01)out.stamp=paws
  reach?.addScaledVector(r,.30*on*trunk);if(reach){reach.y+=.045*toss+.02*on*sin(2*PI*o.t/1.55);reach.addScaledVector(f,.06*rests)}
  bend[0]+=.10*toss;bend[1]-=.20*on*trunk;bend[3]+=.16*toss;up(.40*s.stirs*alone);out.heed=(out.heed??0)*(1-.38*on);out.flare=max(out.flare??0,.40*s.stirs);out.doze=(out.doze??0)*(1-s.stirs);out.blow=max(out.blow??0,.35*s.stirs)
 }
 if(reach)out.reach=reach;out.near=clip(out.near??0);if(bend.some(v=>v))out.bend=bend as Wish['bend']
 return out
}

// On the rope. `pace` is how much of his own pace he goes, `ahead` how far he is in front of where he belongs, in
// metres, `pull` how tight the rope is at the least and `slack` how loose. `slow` is how long he takes to go off, in seconds.
export function onRope(s:Shown|undefined){
 if(!s)return {pace:1,ahead:0,pull:0,slack:0,slow:0}
 return {pace:1+.24*s.stirs-.20*s.waits-.12*s.deaf,ahead:.42*s.stirs+.10*s.heavy-.34*s.waits-.26*s.deaf,pull:max(.80*s.stirs,.95*s.heavy,.55*s.waits,.60*s.deaf),slack:s.light,slow:.55*s.waits+.75*s.deaf}
}
// And what he looks like on it. `going` is 0 for a horse that stands, `you` where you are.
// `eats` is how far his head is down at something: then it stays there, whatever else he does.
export function led(w:Wish,s:Shown|undefined,o:{t:number,seed:number,going:number,you:T.Vector3,eats?:number}):Wish{
 if(!s)return w
 const g=clip(o.going),free=1-.85*clip(o.eats??0),out:Wish={...w},bend=[...(w.bend??[0,0,0,0,0])] as number[];while(bend.length<5)bend.push(0);const up=(v:number)=>{out.level=(out.level??0)+v}
 if(s.stirs){
  const k=s.stirs,beat=2*PI*o.t/.62;up(.34*k*g);bend[0]+=.055*k*g*max(0,sin(beat));bend[3]+=.12*k*g*max(0,sin(beat));bend[1]+=.12*k*g*sin(beat/2);out.flare=max(out.flare??0,.5*k);if(out.wag===undefined||g>.5)out.wag=[.22*k*sin(o.t*3.1),.14*k]
  // When you stop he does not.
  if(g<.3){const q=weaving(o.t,o.seed,k*(1-g/.3)*.8);out.give=more(out.give,q.give) as [number,number,number];out.step=q.step;bend[1]-=.24*q.on*q.trunk}
 }
 if(s.waits){up(-.22*s.waits);out.heed=(out.heed??0)*(1-.3*s.waits);bend[3]+=.10*s.waits*g}
 // His head hangs in the rope, and it is a heavy head.
 if(s.heavy){const k=s.heavy;up(-.55*k);bend[0]-=.10*k;bend[3]+=.16*k*g;out.doze=max(out.doze??0,.14*k)}
 if(s.light){up(.20*s.light);bend[3]-=.09*s.light}
 if(s.deaf){out.heed=(out.heed??0)*(1-.8*s.deaf);up(-.34*s.deaf);out.doze=max(out.doze??0,.20*s.deaf);if(s.deaf>.5)out.hark=[undefined,undefined]}
 if(s.starts){const k=s.starts;out.hark=[o.you.clone(),k>.5?undefined:out.hark?.[1]];out.harken=[1,1-.8*k];out.eye=o.you.clone();out.watch=max(out.watch??0,.8*k);up(.14*k)}
 // He goes on three tracks: the shoulder on one side of the way and the croup on the other.
 if(s.falls){const k=s.falls;bend[1]+=.40*k;bend[2]-=.12*k;if(out.sway)out.sway=[out.sway[0],out.sway[1],out.sway[2]+.035*k,out.sway[3]+.022*k,out.sway[4],out.sway[5]-.075*k];else out.give=more(out.give,[.03*k,.02*k,0]) as [number,number,number]}
 if(bend.some(v=>v))out.bend=bend.map((v,i)=>mix(w.bend?.[i]??0,v,free)) as unknown as Wish['bend']
 return out
}

// Loose in the aisle, with hay before him and you somewhere. How quickly he has had enough of you, from how far
// away, how fast he goes when he goes, and how long he stays at anything.
export function atLiberty(s:Shown|undefined){
 if(!s)return {nerve:1,from:0,pace:1,stays:1e9,lifts:1,side:0}
 return {nerve:1+.7*s.starts+.25*s.stirs-.62*s.deaf-.2*s.waits,from:.9*s.starts,pace:1+.30*s.stirs-.28*s.waits-.2*s.deaf,stays:s.stirs>.1?mix(16,4.2,s.stirs):1e9,lifts:1-.85*s.deaf,side:s.falls}
}

// --- The side on which there is more of him ------------------------------------------------------
// How far the skin stands out more than on other horses, in metres along the width of the horse, at a point of
// the standing body. The neck and the shoulder over which he falls carry him, and grow. The others waste.
export function muscle(x:number,y:number,z:number,falls:number):number{
 if(!falls)return 0
 // The neck, along its bones and below the mane, and the point where shoulder and neck meet.
 const u=clip((x-.56)/.46),line=mix(1.36,1.80,u),neck=ease((x-.44)/.16)*(1-ease((x-.94)/.16))*Math.exp(-(((y-line)/.125)**2)),blade=Math.exp(-(((x-.42)/.15)**2)-(((y-1.32)/.17)**2)),croup=Math.exp(-(((x+.52)/.17)**2)-(((y-1.27)/.17)**2))
 const side=ease((abs(z)-.028)/.05)*sign(z),own=side*falls,much=.021*neck+.016*blade+.009*croup
 return side*much*(own>0?own:.62*own)
}

// --- What mends it -------------------------------------------------------------------------------
// The four habits have eight ends, and each end has work of its own that takes it away. Falling to the left and
// to the right are the same work: circles, more of them on the hollow side. Whoever is light in the hand is the
// better horse, and there is nothing to mend.
export type End='rushes'|'waits'|'numb'|'sharp'|'leans'|'falls'
export const ends:readonly End[]=['rushes','waits','numb','sharp','leans','falls']
// What a ride at one show can spoil, at the most.
export const spoils=.12
// The most that a week could give if it had days without end. The first day gives two fifths of it, and every
// day more of the same gives two fifths of what is left.
const most:Record<string,Partial<Record<End,number>>>={
 poles:{rushes:.190,waits:.015},              // he has to look where he puts his feet, and stands before each row
 flat:{numb:.155,rushes:.035,leans:.030},     // ten minutes, a transition at every letter, and home
 hack:{leans:.155,sharp:.030},                // a long rein, low, and nobody who holds him up
 lunge:{falls:.190,numb:.020},                // circles, both ways and the stiff one twice
 field:{sharp:.140,rushes:.020},              // a day on which nobody wants anything of him
 gallop:{waits:.190,numb:.045},               // ahead of the leg
 hill:{waits:.070,leans:.035,numb:.025},      // up a hill he has to carry himself
 course:{waits:.060},
 walk:{sharp:.030},
 box:{},round:{}
}
const share=(days:number)=>1-.6**max(0,min(7,days))
// How much of which habit `days` days of one kind of work take away in a week.
export function mends(kind:number|string,days=1):Partial<Record<End,number>>{
 const own=most[typeof kind==='string'?kind:work[kind]?.key??'']??{},out:Partial<Record<End,number>>={}
 for(const [k,v] of Object.entries(own) as [End,number][])out[k]=v*share(days)
 return out
}
// A whole week, as it was done.
export function mendsWeek(days:readonly number[]):Record<End,number>{
 const n=work.map(()=>0),sum=Object.fromEntries(ends.map(k=>[k,0])) as Record<End,number>;for(const k of days)if(n[k]!==undefined)n[k]++
 n.forEach((d,k)=>{if(d)for(const [e,v] of Object.entries(mends(k,d)) as [End,number][])sum[e]+=v});return sum
}
// Which end of a habit he is at.
export const endOf=(k:keyof Habits,v:number):End|undefined=>!v?undefined:k==='turn'?'falls':k==='pace'?v>0?'rushes':'waits':k==='leg'?v>0?'sharp':'numb':v>0?'leans':undefined
// And what is left of him after it. Nobody comes out on the other side.
export function mended(h:Readonly<Habits>,days:readonly number[]):Habits{
 const by=mendsWeek(days),out={...h};for(const k of ['pace','leg','hand','turn'] as const){const e=endOf(k,h[k]);if(e)out[k]=sign(h[k])*max(0,abs(h[k])-by[e])}
 return out
}
