// What the yard has done to the next ride, in three numbers: energy, suppleness
// and trust. The ride reads all three. They stand at the bucket, on the slate
// and on the evening page, and after a round `because` says which of them the
// numbers of that round have shown.
//
// How big each effect is was measured with tools/yard/felt.ts on the riding of
// the career. The aim: felt in every second round, and never a class decided by
// one bucket. An ordinary week in the hands of the groom changes nothing at all,
// so nobody has to do anything here to ride a normal horse.
import {Happens} from '../../content/ride-events'
import type {HorseRecord} from '../../content/horse'
import type {Ride} from '../vault'
import {clamp,temper,worked,type Life,type Moment} from './life'
import {cares,finds,nightOf} from './evening'
import * as words from '../../content/yard/effect'

const whole=(n:number)=>Math.round(clamp(n))
export const wentOut=(l:Life,at:Moment)=>l.did?.[0]===at&&!!(l.did[1]&4)
export const brushed=(l:Life,at:Moment)=>l.did?.[0]===at&&!!(l.did[1]&1)

// --- Energy ---------------------------------------------------------------------
// 50 is a horse that eats what its week of work uses up. Every scoop of oats more
// is felt, and so is every scoop that is missing. A box makes fresh, a horse that
// is too thin or too fat has less.
export const uses=(l:Pick<Life,'plan'>)=>Math.max(.4,.55*worked(l)-.2)
const scoop=13
export function energyOf(l:Life,at:Moment,oats=l.feed[1]):number{
 const off=Math.max(0,Math.abs(l.body.weight-50)-10)
 return Math.round(clamp(50+scoop*(oats-uses(l))+(l.field===0?6:0)-off*.7+nightOf(l,at).energy,5,95))
}
// --- Suppleness -------------------------------------------------------------------
// How far what happened since Monday has loosened or stiffened it, on top of what
// it has learned: an hour out, a good brushing, a night on a cold leg. Legs that
// are really sore are counted in record.ts already.
export const looser=(l:Life,at:Moment)=>(wentOut(l,at)?6:0)+(brushed(l,at)?3:0)-(l.field===0?6:0)+nightOf(l,at).supple

// --- Into the record that the ride reads ------------------------------------------
// Energy is how long it lasts and, from 60 on, how strong it gets in the hand. A
// stiff back takes the hind legs with it. An hour out does most for a hot horse.
// And a horse that trusts you tries again when you were wrong, which the
// simulation calls care.
export function brought(r:HorseRecord,l:Life,at:Moment):HorseRecord{
 const e=energyOf(l,at)-50,s=looser(l,at),t=r.traits,g=r.training,loose=Math.max(0,s),stiff=Math.max(0,-s),strong=Math.max(0,e-8),flat=Math.max(0,-e),dear=clamp((l.trust-55)*.5,0,16)
 return {...r,
  traits:{...t,stamina:whole(t.stamina+e*.5),temper:whole(t.temper+strong*.55-(wentOut(l,at)?6+Math.max(0,t.temper+strong*.55-45)*.22:0)),power:whole(t.power-flat*.05-stiff*.45),scope:whole(t.scope+loose*.35-stiff*.45),care:whole(t.care+dear+loose*.2-stiff*.4)},
  training:{...g,suppleness:whole(g.suppleness+s)}}
}

// --- After the round ----------------------------------------------------------------
// What the two signs on the screen showed at each take-off: how strong the horse
// was in the hand and what was left of its strength. They come on at the same
// marks as in web/interface/condition.ts, so nobody reads about something that he
// could not see.
export type Shown=[index:number,heat:number,tank:number]
export const strongAt=.45,tiredAt=.5
// At most one line, and only if the round has shown it and the yard has caused
// it. A horse that is hot by nature and a course that is long are no cause.
export function reasonOf(l:Life,at:Moment,ride:Pick<Ride,'c'|'events'|'mount'>,shown:readonly Shown[]):string{
 const c=ride.c,num=(i:number)=>c.g[i]?.num??i,e=energyOf(l,at),work=worked(l),oats=l.feed[1],n=shown.length,list:[much:number,line:string][]=[]
 // Only show jumping: 0 is a course of one's own, 3 is every class of the career.
 if(c.mode===1||c.mode===2||n<4)return ''
 // Three fences are enough to have felt it, one is a bad moment.
 const strong=shown.filter(q=>q[1]>strongAt),tired=shown.filter(q=>q[2]<tiredAt)
 if(e>=60&&strong.length>2){
  const over=oats-uses(l),why=over*scoop>=8?work<3&&oats<4?words.why.work(oats,work):words.why.oats(oats,work):l.field===0?words.why.in(0,0):''
  if(why)list.push([strong.length/n+.1,words.strong(num(strong[0][0]),why)])
 }else if(l.field===0&&l.sour>=30&&strong.length>2)list.push([strong.length/n,words.strong(num(strong[0][0]),words.why.in(0,0))])
 if(e<=42&&tired.length>2){
  const w=Math.round(l.body.weight),off=Math.max(0,Math.abs(l.body.weight-50)-10)*.7,short=scoop*(uses(l)-oats),night=-nightOf(l,at).energy,most=Math.max(off,short,night)
  const why=most<5?'':most===short?oats?words.why.few(oats,work):words.why.none(0,0):most===off?words.why[w>50?'fat':'thin'](w,0):words.why[l.eve?.[2]===finds.indexOf('hot')?'fuss':'late'](0,0)
  if(why)list.push([tired.length/n+.1,words.tired(num(tired[0][0]),why)])
 }
 // Two poles hit behind, by a horse whose back the yard has left stiff. One says
 // nothing: a horse in good order touches one behind in every fourth round.
 const poles=[...new Set(ride.events.filter(q=>(q.type===Happens.Rail||q.type===Happens.Rattle)&&q.plane===1).map(q=>num(q.index)))],eve=l.eve?.[0]===at?l.eve:undefined
 if(looser(l,at)<=-6&&poles.length>1){
  const care=eve&&nightOf(l,at).supple<=-6?cares[eve[4]]:undefined
  list.push([.3+.1*poles.length,words.behind(poles.slice(0,2),care==='ice'?'iced':care&&finds[eve![2]]==='leg'?'leg':care==='peace'?'box':'in')])
 }
 const trust=ride.mount?.trust??0,saved=ride.events.find(q=>q.type===Happens.Jumped&&q.jump?.saved)
 if(trust>=65&&saved)list.push([.6,words.helped(num(saved.index),trust)])
 if(wentOut(l,at)&&temper(l,'calm')<=42&&!strong.length&&!list.length)list.push([.1,words.quiet(num(shown[n-1][0]))])
 return list.sort((a,b)=>b[0]-a[0])[0]?.[1]??''
}
// The line of the rounds just ridden. feature.ts writes it down at the finish,
// before the evening changes the horse again.
const told=new Map<string,string>()
export function explain(ride:Pick<Ride,'id'|'c'|'events'|'mount'>,l:Life|undefined,at:Moment,shown:readonly Shown[]){if(told.size>20)told.clear();told.set(ride.id,l?reasonOf(l,at,ride,shown):'')}
// For the page after the round: the line, or nothing.
export const because=(ride:{id:string}|undefined):string=>ride&&told.get(ride.id)||''
