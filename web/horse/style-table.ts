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
 rein:number    // radians the neck is carried higher still at the walk, below 0 it hangs on a long rein
 tail:number    // 0 hangs as measured, 1 flies like a flag, -1 is pressed down
 tilt:number    // radians he goes uphill, withers over croup; below 0 on the forehand
 under:number   // radians the pelvis is tucked, so that the hind leg swings from under him
 step:number    // metres that the hind foot is carried on forward before it comes down
 bounce:number  // how far the trunk goes up and down at trot and canter, 1 as the core has it
 roll:number    // how far the barrel rolls from one side to the other, 1 as measured
 jig:number     // at the walk he would rather trot: a quick bounce on each of the four feet, 0 to 1
 look:number    // how often he looks about him, 0 to 1
}
export const plain:Readonly<Style>=Object.freeze({...steady,knee:0,hock:0,reach:0,neck:0,poll:0,nod:1,back:1,ears:0,rein:0,tail:0,tilt:0,under:0,step:0,bounce:1,roll:1,jig:0,look:.2})
const of=(s:Partial<Style>):Readonly<Style>=>Object.freeze({...plain,...s})

// The six everybody knows, in the order of mounts. The differences are as large as those between
// real types, because at 20 m, in the walk, nothing else tells who is coming. Each has its lines:
// what neck, tail and legs do, then what the trunk does, then how it jumps.
export const styles:readonly Readonly<Style>[]=[
 plain,   // Thalia, the warmblood of the textbook: correct, even, quiet
 // Orion, a thoroughbred: long and low, daisy-cutting, throws his forelegs out, flat in the back, jumps off power
 of({knee:-.35,hock:-.20,reach:.09,step:.06,neck:-.165,rein:-.150,poll:.09,nod:1.5,tail:.06,ears:.2,look:.15,
  back:1.15,bounce:.60,roll:.8,tilt:-.018,under:-.05,round:.80,tight:.1,fling:1.25}),
 // Sienna, a pony: upright, quick, knees to the chin, tail up, sees everything
 of({knee:.90,hock:.25,reach:-.02,step:-.03,neck:.235,rein:.060,poll:-.06,nod:.55,tail:.26,ears:.9,look:.7,
  back:.80,bounce:.95,roll:.7,tilt:.020,under:.03,jig:.15,round:1.15,tight:.9,fling:.95}),
 // Selene, a dressage-bred mare: soft in the poll, sits and swings, a basket over the rail
 of({knee:.35,hock:.30,reach:.03,step:.05,neck:.105,rein:-.030,poll:-.25,nod:1.15,tail:.10,ears:.45,look:.2,
  back:1.40,bounce:1.25,roll:1.1,tilt:.016,under:.11,round:1.40,tight:.6,fling:1.1}),
 // Mistral, a cob: heavy and honest, nose first, rolls like a ship, tail down, ears on the rider
 of({knee:-.10,hock:.15,step:-.04,neck:-.090,rein:-.110,poll:.17,nod:1.35,tail:-.40,ears:-.6,look:.05,
  back:.60,bounce:.70,roll:2,tilt:-.022,under:.02,round:.55,tight:-.25,fling:.70}),
 // Vesper, a hot mare: jogs instead of walking, nose in the wind, tail like a flag, twists the quarters over
 of({knee:.12,hock:.60,reach:.08,step:.03,neck:.150,rein:.110,poll:.20,nod:.55,tail:.62,ears:-.2,look:1,
  back:1.10,bounce:1.10,roll:.8,tilt:.010,under:.06,jig:1,round:1.10,tight:.5,twist:1,fling:1.4})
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
  fling:within(1+dice(.25)+.30*at('scope')+.10*at('care'),.6,1.45),
  ...going(m,seed)
 }
}
// The rest of it has dice of its own, so that what a horse of an older save did stays.
function going(m:Mount,seed:number){
 const r=seeded(seed,0x2b77),dice=(by:number)=>(r()+r()-1)*by,at=(k:keyof Mount)=>(m[k]-50)/50
 const within=(x:number,a:number,b:number)=>Math.min(b,Math.max(a,x)),hot=at('temper'),cold=-hot
 return {
  rein:within(dice(.12)+.10*hot,-.16,.14),
  tail:within(.08+dice(.35)+.30*hot+.12*at('trust'),-.4,.9),
  tilt:within(dice(.018)+.010*at('power'),-.022,.022),
  under:within(.02+dice(.06)+.05*at('suppleness')+.03*at('power'),-.05,.11),
  step:within(dice(.04)+.04*at('stride'),-.04,.06),
  bounce:within(1+dice(.25)+.22*at('suppleness'),.6,1.25),
  roll:within(1.05+dice(.45)+.40*cold,.7,2),
  jig:clip(.1+dice(.35)+.8*hot),
  look:clip(.25+dice(.3)+.35*hot-.20*at('courage'))
 }
}
