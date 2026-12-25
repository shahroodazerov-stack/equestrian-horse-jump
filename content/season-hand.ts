// What a horse learns from the way it is ridden, in words. The rules are in
// web/career/hand. Every line says what the rider does and nothing about how the horse
// feels, because that is for the saddle to tell.
import {tr} from './text'
import type {Habit} from '../web/career/hand/habit'

// The two ends of each, the left one first.
export const ends:Record<Habit,[string,string]>={
 pace:[tr`Waits`,tr`Runs`],
 leg:[tr`Ignores the leg`,tr`Answers the leg`],
 hand:[tr`Leans on the reins`,tr`Light on the reins`],
 turn:[tr`Falls out in turns`,tr`Straight in turns`]}
// What you do that teaches it.
export const taught:Record<Habit,[string,string]>={
 pace:[tr`You ride the turns slowly and use little leg.`,tr`You ride the turns fast and use a lot of leg.`],
 leg:[tr`Your leg comes at the wrong moment of the stride.`,tr`Your leg comes at the right moment of the stride.`],
 hand:[tr`You ride with a heavy hand.`,tr`You ride with a light hand.`],
 turn:[tr`You turn with the inside rein only.`,tr`You keep the outside rein in the turns.`]}
// What the one before you did, seen from the ground while the horse is tried.
export const before:Record<Habit,[string,string]>={
 pace:[tr`The last rider held back everywhere.`,tr`The last rider rode everything fast.`],
 leg:[tr`The last rider kicked in every stride.`,tr`The last rider was good with the leg.`],
 hand:[tr`The last rider had a heavy hand.`,tr`The last rider had a light hand.`],
 turn:[tr`The last rider turned with one rein.`,tr`The last rider used both reins in the turns.`]}
