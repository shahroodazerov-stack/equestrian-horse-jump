// What the yard says. Short, dry, seen and not explained: a line tells what the
// horse did, and the player draws the conclusion. Names of horses are written
// out, because a language may bend he and she in ways that a hole cannot.
import {say,tr} from '../text'
import {thingOf} from './things'

type Line=(name:string,...more:(string|number)[])=>string
const part=(k:string|number)=>say(({face:'the face',poll:'the poll',neck:'the crest',withers:'the withers',shoulder:'the shoulder',back:'the back',belly:'the belly',croup:'the croup',legs:'the legs'} as Record<string,string>)[k]??String(k))
const thing=(k:string|number)=>say(thingOf(String(k))?.name??String(k))
const leg=(k:string|number)=>say('the '+k+' leg')

// While the hands are at work. One line at a time, and each only once a visit.
export const live:Record<'groom'|'feed'|'lead',Record<string,Line>>={
 groom:{
  itch:n=>tr`There. Stay with it, ${n} will tell you when it is enough.`,
  tickle:n=>tr`${n} does not like it here. Lighter.`,
  against:()=>tr`That was against the hair.`,
  leg:()=>tr`Run your hand down slowly. Cold and tight is what you want.`,
  foot:n=>tr`${n} gives you the foot. From heel to toe, and mind the frog.`,
  clean:n=>tr`You can see the barn door in ${n} now.`
 },
 feed:{
  pour:()=>tr`Hay first. Then oats for the work, not for love.`,
  push:n=>tr`${n} would rather help. Wait until there is room.`,
  wait:n=>tr`${n} stands back. Now.`,
  eat:n=>tr`${n} has forgotten that you are here.`,
  treat:()=>tr`Flat hand, thumb in.`,
  done:n=>tr`${n} looks up to see if there is more. There never is.`
 },
 lead:{
  undo:()=>tr`Bolt first, then the rope. Walk when you are both ready.`,
  fright:n=>tr`${n} has seen something. Stand still and let the rope hang.`,
  wait:n=>tr`Let ${n} look as long as it takes.`,
  tight:()=>tr`The rope is tight. Give, and ask again.`,
  door:()=>tr`Mind the step. It is brighter outside than you think.`,
  free:n=>tr`Off with the rope. ${n} is yours to watch now.`
 }
}
// What came of it, as the rules in web/yard/care.ts name it.
export const after:Record<string,Line>={
 itch:(n,k)=>tr`${n}: long neck, long lip. The place is ${part(k)}.`,
 against:n=>tr`${n} moved away from the brush more than once.`,
 gently:(n,k)=>tr`Light over ${part(k)}, and ${n} stood.`,
 tickle:(n,k)=>tr`Too much brush on ${part(k)}. ${n} will remember that for a day or two.`,
 heat:(n,k)=>tr`Heat in ${leg(k)}. ${n} should not jump this week.`,
 cold:n=>tr`Four cold legs. ${n} is ready for work.`,
 loose:(n,w)=>tr`The shoes are ${w} weeks old and one clicks. The farrier is due for ${n}.`,
 feet:n=>tr`Four clean feet, no smell, no stone. ${n} waited for the last one.`,
 oats:n=>tr`That is more oats than ${n} will work off. Expect to hold on at the first fence.`,
 hungry:n=>tr`${n} will finish this and look for the rest. Weight will come off.`,
 plenty:n=>tr`A good deal of feed for this week. ${n} will carry it along.`,
 right:n=>tr`About right for the work that ${n} does.`,
 treat:(n,k)=>tr`${n} knew before you opened your hand. It is ${thing(k)}, then.`,
 polite:(n,k)=>tr`${n} took it out of good manners. It is not ${thing(k)}.`,
 looked:(n,k)=>tr`${n} looked, blew, and walked past ${thing(k)}. You had waited.`,
 over:(n,k)=>tr`${n} went past ${thing(k)} with a loose rope. That took a while.`,
 dragged:(n,k)=>tr`You pulled ${n} past ${thing(k)}. Next time it will be bigger.`,
 tight:n=>tr`A tight rope all the way. ${n} leaned on it because you did.`,
 'loose rope':n=>tr`A loose rope from the box to the gate. ${n} walked with you, not behind you.`,
 field:(n,k)=>k==='roll'?tr`${n} was down and rolling before you had shut the gate.`:k==='rain'?tr`It has begun to rain, and ${n} stays out in it.`:tr`${n} went straight to the others.`
}
// How it stands towards you, for the card on the box. From trust, coldest first.
export const standing:[number,Line][]=[
 [25,n=>tr`${n} would rather you were somebody else.`],
 [42,n=>tr`${n} does what is asked and keeps an eye on you.`],
 [58,n=>tr`${n} does the job for you, as for anyone.`],
 [72,n=>tr`${n} knows your step.`],
 [86,n=>tr`${n} looks for you when the lorry stops.`],
 [101,n=>tr`${n} will go where you look.`]
]
export const standingOf=(trust:number,name:string)=>standing.find(([to])=>trust<to)![1](name)
// Each side of a temper in one plain word, for what you have found out.
export const natures:Record<string,[string,string,string]>={calm:['hot','even','calm'],bold:['timid','sensible','bold'],careful:['careless','fair','careful'],friendly:['proud','civil','friendly'],quick:['slow to learn','willing','quick to learn']}
export const natureOf=(k:string,n:number)=>say(natures[k][n<40?0:n<62?1:2])
export const nameThing=thing
