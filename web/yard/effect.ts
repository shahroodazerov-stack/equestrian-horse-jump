// What the yard has done to the next ride, in three numbers: energy, suppleness
// and trust. The ride reads all three. They stand at the bucket, on the slate
// and on the evening page, and after a round `because` says which of them the
// numbers of that round have shown.
//
// How big each effect is was measured with tools/yard/felt.ts on the riding of
// the career. The aim: felt in every second round, and never a class decided by
// one bucket. An ordinary week in the hands of the groom changes nothing at all,
// so nobody has to do anything here to ride a normal horse.
import {dice} from '../../content/people'
import {Happens,Ends,causeOf} from '../../content/ride-events'
import type {HorseRecord} from '../../content/horse'
import type {Ride} from '../vault'
import {clamp,temper,worked,type Life,type Moment} from './life'
import {nightOf} from './evening'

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
// stiff back takes the hind legs with it. An hour out does most for a hot horse. And a horse that trusts you tries again
// when you were wrong, which the simulation calls care.
export function brought(r:HorseRecord,l:Life,at:Moment):HorseRecord{
 const e=energyOf(l,at)-50,s=looser(l,at),t=r.traits,g=r.training,loose=Math.max(0,s),stiff=Math.max(0,-s),strong=Math.max(0,e-8),flat=Math.max(0,-e),dear=clamp((l.trust-55)*.5,0,16)
 return {...r,trust:whole(r.trust+nightOf(l,at).trust),
  traits:{...t,stamina:whole(t.stamina+(e>0?e*.5:e*.7)),temper:whole(t.temper+strong*.55-(wentOut(l,at)?6+Math.max(0,t.temper+strong*.55-45)*.22:0)),power:whole(t.power-flat*.12-stiff*.6),scope:whole(t.scope+loose*.35-stiff*.6),care:whole(t.care+dear+loose*.2-stiff*.5)},
  training:{...g,suppleness:whole(g.suppleness+s)}}
}
