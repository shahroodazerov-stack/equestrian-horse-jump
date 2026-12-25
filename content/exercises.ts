// What the trainer lets you ride at home during the week: one skill, five tries on one
// ride of about a minute and a quarter. The five long sides of a serpentine, and on
// each of them the same question, a little harder or a little different than before.
// The aid that the exercise is about is ridden by the player, whatever the assists do
// for him at a show. What counts as right is worked out from the events of the ride
// alone, so a saved ride says the same as the live one.
import {tr} from './text'
import {arc,gate,length,line,type Course,type Gate,type P} from './courses'
import {duelCourse} from './home-duel'
import {lineCourse} from './home-line'
import {homeRing} from './home-ring'
import {dashCourse} from './home-dash'
import {Happens,type Assists,type Detail} from './ride-events'

// oxer: height and width, with your own leg. double: one stride between two fences, with
// your own fold. late: forward and still in even strides. water: pace, and off the ground
// at its edge. turn: the outside rein. calm: short strides without a fight. line: the
// middle of something narrow. distance: six, five, seven strides over the same ground.
export type Skill='oxer'|'double'|'late'|'water'|'turn'|'calm'|'line'|'distance'
export const skills:readonly Skill[]=['oxer','double','late','water','turn','calm','line','distance']
export const tries=5
// How many of the five are enough.
export const needs:Record<Skill,number>={oxer:4,double:3,late:3,water:4,turn:4,calm:3,line:3,distance:3}
export const ownAid:Record<Skill,'takeOff'|'balance'|'seat'>={oxer:'takeOff',double:'seat',late:'takeOff',water:'takeOff',turn:'balance',calm:'balance',line:'balance',distance:'balance'}
// Where the turn is an aid of its own he rides exactly that one himself, and keeps the help with the balance.
export const helpAtHome=(skill:Skill,a:Assists):Assists=>({...a,[skill==='turn'&&a.turn?'turn':ownAid[skill]]:false})
// The strides between two poles that lie 24 m apart. As the canter comes they are six.
export const between=24
// The canter of riding 32 covers a little more ground. Over 24 m who only steered came in five so often that three of the
// five were right by themselves. Half a metre more, and it takes a rider again.
const roomier=24.5
const counts:Partial<Record<Skill,readonly number[]>>={late:[6,5,5,6,5],calm:[6,6,7,6,7],distance:[6,5,7,5,6]}
export const askedOf=(c:Pick<Course,'id'>,side:number)=>counts[skillOf(c)!]?.[side-1]
export const skillOf=(c:Pick<Course,'id'>)=>c.id.startsWith('home-')?c.id.split('-')[1] as Skill:undefined

const pi=Math.PI,sides=[-30,-15,0,15,30],turn=7.5,top=33,bottom=-33
function serpentine():P[]{
 const route:P[]=[[sides[0],-47]]
 sides.forEach((x,i)=>{
  const up=i%2===0;line(route,[x,i===sides.length-1?44:up?top:bottom])
  if(i<sides.length-1)arc(route,x+turn,up?top:bottom,turn,up?pi:-pi,0)
 })
 return route
}
// Metres after the turn, and width, of the rails that want the outside rein.
const after=[20,14,12.5,11.5,10.5],wide=[3,3,3,2.8,2.6],narrow=[2.8,2.5,2.2,2,1.8]
// On a horse with a body (riding 26) he comes round in the steps of his forehand and a third of
// a second after he is asked to. The rails give him that way, and the narrow ones stay a little wider.
const later=[22,18,16,14.5,13],wider=[3.4,3.4,3.2,3.2,3],slimmer=[3,2.8,2.6,2.4,2.2]
// From well below what the horse is ready for to a little more than that.
const rises=[-25,-15,-5,0,5],waters=[2.4,2.9,3.4,3.8,4.2]
const metres=(tall:number,by:number,low:number,high:number)=>Math.min(high,Math.max(low,tall+by))/100
// `tall`: what the horse is ready for, in centimetres. `body`: for a horse with a body. Its id says
// so, and a stored ride finds the ring again that it was ridden in.
export function homeRide(skill:Skill,tall=110,body=false):Course{
 const own=body&&(skill==='turn'||skill==='line'||skill==='distance'),apart=own?roomier:between
 const route=serpentine(),g:Gate[]=[gate([sides[0],-47],[0,1])]
 sides.forEach((x,i)=>{
  const up=i%2===0?1:-1,d:P=[0,up],n=i+1,at=(v:number):P=>[x,v*up],look=[2,5,1,4,3][i]
  if(skill==='turn')g.push(gate(at(bottom+(own?later:after)[i]),d,n,.45,0,[0,2,4,3,6][i],0,1,(own?wider:wide)[i]))
  else if(skill==='line')g.push(gate(at(4),d,n,metres(tall,-35,60,95),0,[1,4,2,5,3][i],0,1,(own?slimmer:narrow)[i]))
  else if(skill==='oxer'){const h=metres(tall,rises[i],60,160);g.push(gate(at(2),d,n,h,.5+.5*Math.max(0,h-.6),[1,3,5,2,6][i]))}
  else if(skill==='water')g.push(gate(at(4),d,n,0,waters[i],0,0,2))
  else if(skill==='double'){const h=metres(tall,-20,70,110);g.push(gate(at(-8),d,n,h,0,look,1),gate(at(-.4),d,n,h,i>1?.6:0,look,2))}
  else for(const part of [1,2])g.push(gate(at((part-1.5)*apart),d,n,.3,0,i%2?4:1,part))
 })
 g.push(gate([sides[4],44],[0,1],tries+1))
 const l=length(route)
 const [name,question]={
  oxer:[tr`Five oxers`,tr`An oxer has two rails, one behind the other. Ride a little faster to each one, because it is higher and wider than the last.`],
  double:[tr`Two fences, one stride apart`,tr`Five times. Lean forward over the first, sit up for one canter stride, lean forward over the second.`],
  late:[tr`Five strides instead of six`,tr`Two poles lie 24 metres apart, that is six canter strides. A longer canter makes it five. Ride six, five, five, six, five.`],
  water:[tr`Water, wider each time`,tr`From 2.40 to 4.20 metres. Ride fast and take off close to the edge.`],
  turn:[tr`Fences right after a turn`,tr`Five tight turns with a low rail after each. Hold the outside rein, the one away from the turn, or the horse drifts past the middle.`],
  calm:[tr`Seven strides instead of six`,tr`Two poles lie 24 metres apart, that is six canter strides. A shorter canter makes it seven. Ride six, six, seven, six, seven.`],
  line:[tr`Narrow fences`,own?tr`From 3.00 down to 2.20 metres wide. Ride straight at the middle, with both reins.`:tr`From 2.80 down to 1.80 metres wide. Ride straight at the middle, with both reins.`],
  distance:[tr`Count the strides`,own?tr`Two poles lie 24.5 metres apart, that is six canter strides. A longer canter makes it five, a shorter one seven. Ride six, five, seven, five, six.`:tr`Two poles lie 24 metres apart, that is six canter strides. A longer canter makes it five, a shorter one seven. Ride six, five, seven, five, six.`]}[skill]
 return {id:'home-'+skill+'-'+tall+(own?'-body':''),name,question,mode:0,...homeRing,route,g,spawn:[sides[0],-54],yaw:0,len:l,limit:Math.ceil(l/3.2)}
}
// The course that belongs to an id, for rides out of a save.
// The three kinds of ring that stand at home: the trainer's, the line of the next show
// (home-line.ts) and the jump-off against a guest (home-duel.ts).
export function homeCourse(id:string):Course|undefined{
 const [home,skill,tall,made]=id.split('-')
 return home==='dash'?dashCourse(id):home==='way'?lineCourse(id):home==='duel'?duelCourse(id):home==='home'&&skills.includes(skill as Skill)&&/^\d{2,3}$/.test(tall??'')&&(!made||made==='body')?homeRide(skill as Skill,Number(tall),!!made):undefined
}

// --- What was right --------------------------------------------------------------
// By the aid that would have helped: `wide` the outside rein, `flat` the half-halt,
// `short` and `long` the strides, `left` and `ahead` the fold, `hand` the reins in the
// air, `wet` a foot in the water, `rail` one that fell without any of these, `stop` a
// horse that would not go.
export type Miss='wide'|'flat'|'short'|'long'|'left'|'ahead'|'hand'|'wet'|'rail'|'stop'
export type Answer={side:number,right:boolean,miss?:Miss,value:number}
export const allows={wide:.45,wider:.6,balance:.6,fold:.3,hand:.35}
export type Told=Detail&{type:number,index:number,value?:number,approach?:number[]}
export function answers(c:Course,events:readonly Told[]):Answer[]{
 const skill=skillOf(c);if(!skill)return []
 const out:Answer[]=[]
 for(let side=1;side<=tries;side++){
  const own=events.filter(e=>c.g[e.index]?.k&&c.g[e.index].num===side),last=c.g.reduce((k,q,i)=>q.num===side?i:k,-1)
  // A side is answered when he has landed behind its last fence.
  const over=own.findIndex(e=>e.type===Happens.Jumped&&e.index===last);if(over<0)continue
  const mine=own.slice(0,over+1),has=(t:number)=>mine.find(e=>e.type===t),off=mine.filter(e=>e.type===Happens.TakeOff),jumped=mine.filter(e=>e.type===Happens.Jumped).map(e=>e.jump),a=off.at(-1)?.approach??[]
  let miss:Miss|undefined,value=0
  if(has(Happens.Refusal)||has(Happens.RunOut))miss='stop'
  else if(skill==='turn'||skill==='line'){value=Math.abs(a[3]??0);if(value>(c.id.endsWith('-body')?allows.wider:allows.wide)*c.g[last].w/3)miss='wide';else if(skill==='turn'&&a[1]<allows.balance){miss='flat';value=a[1]}else if(has(Happens.Rail))miss='rail'}
  else if(counts[skill]){// The horse counts the one in which he leaves the ground, a rider doesn't.
   value=(jumped.at(-1)?.strides??1)-1;const want=counts[skill]![side-1];if(value!==want)miss=value<want?'long':'short'}
  else if(skill==='water'){if(has(Happens.Water))miss='wet'}
  else{
   if(skill==='double')for(const j of jumped){
    const fold=j?.fold??0,mouth=j?.mouth??0
    if(!miss&&Math.abs(fold)>allows.fold){miss=fold<0?'left':'ahead';value=fold}else if(!miss&&mouth>allows.hand){miss='hand';value=mouth}
   }
   if(!miss&&has(Happens.Rail))miss='rail'
  }
  out.push({side,right:!miss,...(miss?{miss}:{}),value})
 }
 return out
}
export const counted=(skill:Skill,c:Course,events:readonly Told[])=>skillOf(c)===skill?answers(c,events).filter(a=>a.right).length:0
