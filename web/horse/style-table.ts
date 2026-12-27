// Each horse known by how it moves. The riding core has the length of the stride and
// where every hoof comes down, by Traits.stride; nothing here changes that. What a
// rider sees from the rail long before he can read the name is the rest: how high the
// knee comes, where it carries its neck, how much the back swings, how round it jumps.
//
// plain moves as the game always did. It is Thalia, and every horse without a style.
import {clip} from '../mesh'
import {plain as steady,type Manner,type Top} from './jump-form'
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
 // In the canter alone, from riding 26 on: from behind, where the camera is, it is all there is to tell him by.
 rock:number    // how far he tips up in front and down again in every stride, 1 as measured
 croup:number   // how far the croup is thrown up behind it, 1 as measured
 crook:number   // radians that he goes with the quarters to one side, always the same one, above 0 the right
 jig:number     // at the walk he would rather trot: a quick bounce on each of the four feet, 0 to 1
 sways:number   // the tail swings from hock to hock with every stride for as long as he is content, 0 to 1
 look:number    // how often he looks about him, 0 to 1
 fret:number    // how hard it is for him to stand still, 0 to 1 (restless.ts)
 // How he takes a mistake of his rider (temper.ts), each from 0 to 1.
 pins:number    // ears flat, a look at the leg that did it, and on
 toss:number    // throws up his head
 rush:number    // quick and tight
 sulk:number    // slow and heavy
 lash:number    // the tail
 mild:number    // forgives, and takes away from all the others
 glad:number    // and how he carries his tail when it went well: .3 lets it swing low, 1.2 over his back
 top?:Readonly<Partial<Top>> // what he does over the highest point of a jump and nobody else does (jump-form.ts)
}
export const plain:Readonly<Style>=Object.freeze({...steady,knee:0,hock:0,reach:0,neck:0,poll:0,nod:1,back:1,ears:0,rein:0,tail:0,tilt:0,under:0,step:0,bounce:1,roll:1,rock:1,croup:1,crook:0,jig:0,sways:0,look:.2,fret:.15,pins:0,toss:0,rush:0,sulk:0,lash:.35,mild:.8,glad:.6,
 // Over the fence the bow that every book draws: neck and nose go down to the rail and the loin comes up behind the saddle.
 top:Object.freeze({stretch:.38,basket:.60,tucks:.35})})
const of=(s:Partial<Style>):Readonly<Style>=>Object.freeze({...plain,...s})

// The six everybody knows, in the order of mounts. The differences are as large as those between
// real types, because at 20 m, in the walk, nothing else tells who is coming. Each has its lines:
// what neck, tail and legs do, then what the trunk does, then how it jumps.
export const styles:readonly Readonly<Style>[]=[
 plain,   // Thalia, the warmblood of the textbook: correct, even, quiet
 // Orion, a thoroughbred: long and low, daisy-cutting, throws his forelegs out, flat in the back, jumps off power
 of({knee:-.35,hock:-.20,reach:.09,step:.06,neck:-.165,rein:-.150,poll:.09,nod:1.5,tail:.06,ears:.2,look:.15,
  back:1.15,bounce:.60,roll:.8,tilt:-.018,under:-.05,rock:.70,croup:.8,round:.80,tight:.1,fling:1.25,top:{stretch:.75,throws:1,trails:1},
  fret:.5,rush:1,pins:.2,lash:0,mild:0,glad:.75}),   // a wrong word and he is off, short and tight
 // Sienna, a pony: upright, quick, knees to the chin, tail up, sees everything
 of({knee:.90,hock:.25,reach:-.02,step:-.03,neck:.235,rein:.060,poll:-.06,nod:.55,tail:.26,ears:.9,look:.7,
  back:.80,bounce:.95,roll:.7,tilt:.020,under:.03,rock:.70,croup:1.9,crook:-.040,jig:.15,round:1.15,tight:.9,fling:.95,top:{stretch:-.45,holds:1,heels:1,kicks:.4},
  fret:.7,lash:1,pins:.25,mild:0,glad:1.0}),         // says it with the tail, at once and twice
 // Selene, a dressage-bred mare: soft in the poll, sits and swings, a basket over the rail
 of({knee:.35,hock:.30,reach:.03,step:.05,neck:.105,rein:-.030,poll:-.25,nod:1.15,tail:.10,sways:1,ears:.45,look:.2,
  back:1.40,bounce:1.25,roll:1.1,tilt:.016,under:.11,rock:1.17,croup:1.2,round:1.40,tight:.6,fling:1.1,top:{stretch:.10,flex:.25,basket:.9,kicks:.5,holds:.4,tucks:1},
  fret:.3,pins:1,lash:.15,mild:0,glad:.9}),          // lays back her ears, looks at your boot, and does it all the same. The tail that swung with every stride hangs still then
 // Mistral, a cob: heavy and honest, nose first, rolls like a ship, tail down, ears on the rider
 of({knee:-.10,hock:.15,step:-.04,neck:-.090,rein:-.110,poll:.17,nod:1.35,tail:-.40,ears:-.6,look:.05,
  back:.60,bounce:.70,roll:2,tilt:-.022,under:.02,rock:.80,croup:.9,crook:.045,round:.55,tight:-.25,fling:.70,top:{stretch:.12,hangs:1,trails:.9},
  fret:0,sulk:1,lash:0,mild:.1,glad:.3}),           // gets slow and heavy until you ask him nicely
 // Vesper, a hot mare: jogs instead of walking, nose in the wind, tail like a flag, twists the quarters over
 of({knee:.12,hock:.60,reach:.08,step:.03,neck:.150,rein:.110,poll:.20,nod:.55,tail:.62,ears:-.2,look:1,
  back:1.10,bounce:1.10,roll:.8,tilt:.010,under:.06,rock:1.10,croup:.8,crook:.070,jig:1,round:1.10,tight:.5,twist:1,fling:1.4,top:{stretch:-.40,throws:.5,kicks:1,heels:.6,aside:1},
  fret:1,toss:1,rush:.25,lash:.2,mild:0,glad:1.2})  // her head goes up before you know what you did
]

// What the stride itself keeps of that, from riding 26 on. Real horses differ by a third in how far they rock, swing and bounce, and not by
// two times: Selene tipped up by 14 degrees in every stride and her hips by 23, real are 7 to 9 and 15 to 16, and Orion and Mistral had a
// croup that stood still. Knee, neck, tail and quarters tell them apart, and no real horse that was measured is quieter or busier than this.
const kept={back:.8,bounce:.8,roll:.3} as const,all=new WeakMap<Readonly<Style>,Readonly<Style>>()
export function strideOf(s:Readonly<Style>):Readonly<Style>{
 let own=all.get(s);if(!own){const q={...s};for(const k of Object.keys(kept) as (keyof typeof kept)[])q[k]=1+(s[k]-1)*kept[k];all.set(s,own=q)}
 return own
}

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
  ...going(m,seed),...taking(m,seed),top:above(m,seed)
 }
}
// One of the five ways to take it is his, a second shows a little. A hot one throws his head or runs,
// a cold one sulks, who does not trust his rider lashes, and the easy ones forgive.
function taking(m:Mount,seed:number){
 const r=seeded(seed,0x71c3),at=(k:keyof Mount)=>(m[k]-50)/50,hot=at('temper'),most=(x:number)=>Math.max(.05,x)
 const odds={pins:most(.30-.2*at('rideability')+.2*at('care')),toss:most(.25+.45*hot),rush:most(.25+.30*hot-.2*at('trust')),sulk:most(.28-.45*hot-.2*at('courage')),lash:most(.30-.35*at('trust'))}
 const keys=Object.keys(odds) as (keyof typeof odds)[],pick=(not?:string)=>{let x=r()*keys.reduce((a,k)=>a+(k===not?0:odds[k]),0);for(const k of keys)if(k!==not&&(x-=odds[k])<=0)return k;return keys.find(k=>k!==not)!}
 const first=pick(),second=pick(first),out={pins:0,toss:0,rush:0,sulk:0,lash:0,mild:clip(.25+.55*at('rideability')+.25*at('trust')-.20*hot+.35*(r()-.5)),glad:Math.min(1.2,Math.max(.25,.65+.35*hot+.2*at('trust')+.4*(r()-.5)))}
 out[first]=1;out[second]=.15+.2*r();return out
}
// And what he does over the highest point: more or less of the bow of the textbook, and one habit in front and one behind. Who is careful holds
// his forelegs up longer, who is not lets a knee hang, and a hot one comes over with his head up.
function above(m:Mount,seed:number):Partial<Top>{
 const r=seeded(seed,0x3a91),dice=(by:number)=>(r()+r()-1)*by,at=(k:keyof Mount)=>(m[k]-50)/50,within=(x:number,a:number,b:number)=>Math.min(b,Math.max(a,x))
 const out:Partial<Top>={
  stretch:within(.25+dice(.45)+.15*at('technique')-.35*at('temper'),-.45,.75),
  basket:within(.40+dice(.45)+.35*at('technique')+.15*at('suppleness'),0,.9),
  flex:Math.max(0,.10*at('rideability')+dice(.18))}
 out[(['heels','trails','tucks'] as const)[Math.floor(r()*3)]]=.3+.7*r()
 const care=.5+dice(.6)+.4*at('care')+.2*at('technique');if(care>.65)out.holds=clip(1.6*(care-.65)+.3);else if(care<.25)out.hangs=clip(1.6*(.25-care)+.3);else out.throws=r()
 if(r()<.4)out.kicks=r();return out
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
  look:clip(.25+dice(.3)+.35*hot-.20*at('courage')),
  // Drawn last, so that everything above stays as it was. A strong one comes up in front, one with a long stride lies flat.
  rock:within(1+dice(.30)+.15*at('power')-.25*at('stride'),.6,1.17),
  croup:within(1.1+dice(.8)+.8*hot-.4*at('stride'),.6,1.9),
  crook:within(dice(.07)*(1.2-.5*at('rideability')),-.06,.06),
  fret:clip(.28+dice(.3)+.55*hot-.20*at('trust')),
  // Only a supple one that is no hot one, and not all of it.
  sways:.8*clip((at('suppleness')-.3)/.5)*clip(1-1.5*hot)
 }
}
