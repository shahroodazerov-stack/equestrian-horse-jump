// Each horse known by how it moves. The riding core has the length of the stride and
// where every hoof comes down, by Traits.stride; nothing here changes that. What a
// rider sees from the rail long before he can read the name is the rest: how high the
// knee comes, where it carries its neck, how much the back swings, how round it jumps.
//
// plain moves as the game always did. It is Thalia, and every horse without a style.
import {clip} from '../mesh'
import {plain as steady,type Manner} from './jump-form'
import {seeded,type Mount} from '../../content/horse'

export type Style=Manner&{
 knee:number    // how much higher the forefoot comes in the swing, as a share: -.35 skims the grass, .9 is showy
 hock:number    // the same behind
 reach:number   // metres that the forefoot is thrown on in front before it comes down
 neck:number    // radians the neck is carried higher
 poll:number    // radians the nose is carried farther out
 nod:number     // how far the neck goes with the stride, 1 as in the measurements
 back:number    // how far quarters, loin and ribs swing, 1 as in the measurements
 ears:number    // where the ears are when nothing asks for them: 1 pricked, -1 back at the rider
}
export const plain:Readonly<Style>=Object.freeze({...steady,knee:0,hock:0,reach:0,neck:0,poll:0,nod:1,back:1,ears:0})
const of=(s:Partial<Style>):Readonly<Style>=>Object.freeze({...plain,...s})

// The six everybody knows, in the order of mounts.
export const styles:readonly Readonly<Style>[]=[
 plain,                                                                                            // Thalia: correct, even, quiet
 of({knee:-.35,hock:-.15,reach:.09,neck:-.125,poll:.06,nod:1.25,back:1.15,ears:.2,round:.80,tight:.1,fling:1.25}),  // Orion: long and low, throws his forelegs out, jumps off power
 of({knee:.90,hock:.40,reach:-.02,neck:.145,poll:-.06,nod:.75,back:.80,ears:.9,round:1.15,tight:.9,fling:.95}),      // Sienna: quick and high, knees to the chin
 of({knee:.30,hock:.10,reach:.03,neck:.040,poll:-.07,nod:.6,back:1.40,ears:.45,round:1.40,tight:.6,fling:1.1}),      // Selene: soft in the poll, loose in the back, a basket over the rail
 of({knee:-.15,hock:.20,neck:-.060,poll:.14,nod:1.35,back:.60,ears:-.5,round:.55,tight:-.25,fling:.70}),             // Mistral: heavy and honest, nose first, flat in the back, ears on the rider
 of({knee:.45,hock:.60,reach:.06,neck:.110,poll:.12,nod:1.1,back:1.10,ears:-.2,round:1.10,tight:.5,twist:1,fling:1.4}) // Vesper: hot, nose in the wind, twists the quarters over
]

// A style for any other horse, from what it is and what it has learned. The seed
// (HorseRecord.id with the seed of the career) gives the rest, so that two horses
// of the same figures still differ, and the same horse is always the same.
export function styleOf(m:Mount,seed:number):Style{
 const r=seeded(seed,0x5719),dice=(by:number)=>(r()+r()-1)*by,at=(k:keyof Mount)=>(m[k]-50)/50
 const knee=.1+dice(.55)+.25*at('care')+.15*at('temper')-.2*at('stride'),side=r()<.5?-1:1
 const within=(x:number,a:number,b:number)=>Math.min(b,Math.max(a,x))
 return {
  knee:within(knee,-.35,.9),hock:within(.1+dice(.35)+.25*at('power'),-.25,.6),
  reach:within(dice(.05)+.06*at('stride'),-.03,.09),
  // A hot horse comes up in front, a schooled one gives in the poll.
  neck:within(dice(.11)+.07*at('temper')-.05*at('stride'),-.14,.15),
  poll:within(dice(.08)-.10*at('rideability')+.04*at('temper'),-.08,.14),
  nod:within(1+dice(.35),.6,1.35),back:within(1+dice(.25)+.35*at('suppleness'),.6,1.4),
  ears:within(dice(.8)+.35*at('courage')+.25*at('trust'),-1,1),
  round:within(1+dice(.25)+.30*at('technique')+.15*at('suppleness'),.55,1.45),
  tight:within(.25+dice(.35)+.45*at('technique')+.35*at('care'),-.3,1),
  // Only a careful horse with little schooling throws the quarters to one side.
  twist:side*clip((r()-.60)/.40)*clip(.6+.5*at('care')-.6*at('technique')),
  fling:within(1+dice(.25)+.30*at('scope')+.10*at('care'),.6,1.45)
 }
}
