// Where the scene in front of the horse and the rules behind it meet. The
// scene reports what the hands did. The rules in care.ts say what the horse
// made of it. The scene asks `Manner` how this horse behaves while it happens.
import type {Life,Moment} from './life'

export const regions=['face','poll','neck','withers','shoulder','back','belly','croup','legs'] as const
export type Region=(typeof regions)[number]

// How one horse behaves in the hand on one day. All shares run from 0 to 1.
export type Manner={
 itch:Region          // scratched here, the neck stretches and the lip goes long
 tickle:Region        // brushed hard here, the skin twitches, a hind foot lifts or the ears go back
 door:'comes'|'looks'|'waits'|'turns'   // what happens when the stable door opens
 lively:number        // how much it fidgets, how fast the ears and the head go
 greed:number         // how it goes at its feed
 pull:number          // how it walks in hand: 0 behind you, .5 beside you, 1 past you
 ease:number          // how soon it settles
 seat?:number         // his own way to stand and greet, from -1 to 1: how high and how far to the side he has his head
 startles:string[]    // things on the way to the field it will look at, hardest first
}
export type Groomed={
 did:'groom'
 clean:Partial<Record<Region,number>>   // share of each region gone over
 lay:number                             // share of the strokes that went with the hair
 gentle:number                          // share of the strokes on the ticklish place that were light
 itched:boolean                         // stayed on the place it likes until the lip went long
 feet:[boolean,boolean,boolean,boolean] // near hind, near fore, off hind, off fore, as everywhere in the game
 felt:boolean                           // ran a hand down the legs
 seconds:number
}
export type Fed={
 did:'feed'
 ration:[hay:number,oats:number,balancer:number]
 treat?:string                          // a thing from content/yard/things given from the hand
 waited:boolean                         // the bucket came only when the horse stood back
 seconds:number
}
export type Led={
 did:'lead'
 slack:number                           // share of the way with a loose rope
 let:number                             // share of the frights where it was given time to look
 frights:string[]
 field:0|1|2
 seconds:number
}
export type Deed=Groomed|Fed|Led
// What came of it: the life afterwards, the sentences for the player as keys
// of content/yard/words, and what was found out for the first time.
export type Outcome={life:Life,said:[key:string,...more:(string|number)[]][],trust:number,found:string[]}
export type Judge=(l:Life,d:Deed,at:Moment)=>Outcome
