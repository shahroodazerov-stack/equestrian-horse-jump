// The diary of a horse as sentences. A life keeps only keys and numbers, so that
// a save stays small and every language has its own words. Every key that the
// yard writes has its lines here, and tests/yard/life.test.ts looks for one that
// has none. A line tells what could be seen, and leaves the rest to the reader.
import {counted,say,tr} from '../text'
import {thingOf} from './things'
import {ills,troubles} from './health'
import {lessons} from './names'

export type Told=(name:string,...more:(string|number)[])=>string
const m=(cm:string|number)=>(Number(cm)/100).toFixed(2)+'\u00a0m'
const leg=(k:string|number)=>say(['the near hind leg','the near fore leg','the off hind leg','the off fore leg'][Number(k)]??'one leg')
const thing=(k:string)=>fenceNames[k]?.()??say(thingOf(k)?.name??k)
const clock=(h:string|number,min:string|number)=>String(h).padStart(2,'0')+':'+String(min).padStart(2,'0')
const lesson=(id:string|number)=>say(lessons.find(l=>l.id===id)?.name??String(id))
// The kinds of fence that a horse tells apart, see web/yard/rounds.ts.
export const fenceNames:Record<string,()=>string>={
 water:()=>tr`water`,ditch:()=>tr`ditches`,bank:()=>tr`banks`,brush:()=>tr`brush fences`,timber:()=>tr`solid timber`,line:()=>tr`combinations`,spread:()=>tr`wide oxers`,upright:()=>tr`uprights`
}
// What somebody noticed on an ordinary day. First what is seen when there is
// much of it, then when there is little.
const seen:Record<string,[much:Told[],little:Told[]]>={
 calm:[
  [n=>tr`A roof tile came down beside the box. ${n} went on chewing.`,n=>tr`${n} slept through the farrier, on three legs.`,n=>tr`Fireworks in the village. ${n} was the only one lying down.`,n=>tr`The dog ran under ${n} twice. Nobody got excited but the dog.`,n=>tr`${n} yawned in the mounting block queue.`,n=>tr`Loose horses on the road. ${n} watched them go by.`],
  [n=>tr`${n} heard the tractor before anybody saw it, and was in the far corner when it came.`,n=>tr`Eleven rounds of the field before breakfast. ${n} came in wet.`,n=>tr`${n} has walked a path along the wall of the box.`,n=>tr`The straw of ${n} is on the wrong side of the door again.`,n=>tr`A pigeon. ${n} needed ten minutes to forgive it.`,n=>tr`${n} was plaited up in four attempts.`]],
 bold:[
  [n=>tr`${n} put a nose into the cement mixer and then a foot.`,n=>tr`A new gate. ${n} was the first to lean over it.`,n=>tr`${n} went into the strange lorry before the ramp was down.`,n=>tr`The children flew a kite. ${n} followed it along the fence.`,n=>tr`${n} was found in the feed room. The door had been shut.`,n=>tr`${n} led three older horses past the digger.`],
  [n=>tr`The wheelbarrow stood somewhere else today. ${n} saw it from forty metres.`,n=>tr`${n} went through the gate behind another horse. Alone it took longer.`,n=>tr`Somebody had painted the door. ${n} waited for proof.`,n=>tr`${n} looked at a white stone for some time.`,n=>tr`Fog. ${n} stood close to the others and said nothing.`]],
 careful:[
  [n=>tr`The hose lay across the aisle. ${n} lifted all four feet over it, one by one.`,n=>tr`${n} touched a pole behind and jumped the next one a hand too high.`,n=>tr`${n} lies down slowly and gets up without a straw out of place.`,n=>tr`${n} walked round the only puddle that was not there yesterday.`,n=>tr`A rail fell in the next arena. ${n} looked at it for longer than its rider did.`],
  [n=>tr`${n} walked through the pole on the ground as if it were a drawing.`,n=>tr`The bucket of ${n} is flat. It was a good bucket.`,n=>tr`${n} leaned on the field gate, and the gate lost.`,n=>tr`New scrape on the off hind of ${n}. The wall looks worse.`,n=>tr`${n} stood on a foot. Not on a horse’s.`]],
 friendly:[
  [n=>tr`${n} rested a chin on the shoulder of the vet while he looked for his glasses.`,n=>tr`${n} calls when the car turns in. Only for that car.`,n=>tr`Somebody sat down in the straw to phone. ${n} listened to the end.`,n=>tr`${n} was groomed by a six-year-old for an hour and moved one ear.`,n=>tr`${n} went through every pocket and kept a glove.`,n=>tr`The postman has carrots for ${n}. Nobody knows since when.`],
  [n=>tr`${n} turned round when the door opened, all the way round.`,n=>tr`Visitors. ${n} looked over their heads.`,n=>tr`${n} takes the carrot and then a step back.`,n=>tr`The groom said good morning. ${n} has heard it before.`,n=>tr`${n} stands alone under the big tree, and seems to have chosen it.`]],
 quick:[
  [n=>tr`${n} has understood the bolt. There is a chain now.`,n=>tr`${n} stood at the gate at four. The clocks had changed, ${n} had not been told and was right anyway.`,n=>tr`${n} saw the clippers being carried past and was not to be found.`,n=>tr`One of the grid was missing. ${n} looked for it.`,n=>tr`${n} knows which hand has the mint and pretends not to.`],
  [n=>tr`Same corner, same lamp post, same surprise. ${n} is loyal to it.`,n=>tr`${n} waited in front of the open gate.`,n=>tr`${n} looked for the hay where it hung last winter.`,n=>tr`It took ${n} a week to find out that the new drinker drinks.`,n=>tr`${n} was shown the pole again. It had been a pole last time too.`]],
 'likes peppermint':[[n=>tr`Somebody unwrapped a sweet three boxes away. ${n} knew.`,n=>tr`${n} smelt of peppermint tonight. Nobody has confessed.`],[]],
 'likes apple':[[n=>tr`Wind in the apple trees, and ${n} under them.`,n=>tr`${n} left the oats and ate the apple. Then the oats.`],[]],
 'likes carrot':[[n=>tr`${n} has learned what the crisper drawer sounds like through the kitchen window.`,n=>tr`A carrot fell behind the manger. ${n} moved the manger.`],[]],
 'likes scratch':[[n=>tr`The bark is off the third tree. It is as high as the withers of ${n}.`,n=>tr`${n} backed up to the groom and waited.`],[]],
 'likes rain':[[n=>tr`Rain all day. ${n} was the only one not under the roof.`,n=>tr`${n} came in dripping and pleased, at a time of its own.`],[]],
 'likes company':[[n=>tr`${n} did not eat until the next box was filled again.`,n=>tr`${n} and the grey from the bottom field, head to tail, since noon.`],[]],
 'likes roll':[[n=>tr`${n} was clean from nine until ten past nine.`,n=>tr`${n} found the only mud in a dry week.`],[]],
 'fears bag':[[],[n=>tr`A feed sack blew against the fence. ${n} is standing at the other end.`,n=>tr`Somebody shook out a bin bag. It took two of them to catch ${n}.`]],
 'fears umbrella':[[],[n=>tr`It rained, and the visitors were prepared. ${n} was not.`,n=>tr`${n} watched a walking stick until it had gone round the corner.`]],
 'fears water':[[],[n=>tr`${n} went round the puddle, over the kerb and through the flower bed.`,n=>tr`The hose was running in the yard. ${n} stayed at the back.`]],
 'fears farrier':[[],[n=>tr`Smoke from the forge. ${n} had sweated through before the van was open.`,n=>tr`${n} gives three feet. The fourth is a discussion.`]],
 'fears clippers':[[],[n=>tr`Somebody shaved in the tack room. ${n} trembled three walls away.`,n=>tr`The clippers were only being oiled. ${n} did not believe it.`]],
 'fears lorry':[[],[n=>tr`The ramp rattled for somebody else. ${n} left the hay.`,n=>tr`${n} counts the lorries. When ours moves, there is dung.`]]
}
const one=(...l:Told[])=>l
// By key. Several lines take turns, so that a season does not read like a form.
const lines:Record<string,Told[]>={
 // --- Growing up
 born:one((n,h,q)=>tr`${n} was born at ${clock(h,q)}.`),
 stood:one((n,q)=>tr`Up after ${counted(Number(q),'minute')}, and down again, and up.`),
 named:one((n,k)=>tr`It is called ${n} from today. Somebody had to say it first.`),
 learned:one((n,k)=>lessonDays[String(k)]?.(n)??tr`${lesson(k)}. ${n} has thought about it and agrees.`),
 balked:one((n,k)=>tr`${lesson(k)}. ${n} said no, and was right. Too much at once.`),
 backed:one(n=>tr`Somebody sat on ${n} for the first time. An ear came round, and then the other.`),
 bought:one((n,k)=>tr`${n} came out of the lorry and called. Nobody answered yet.`),
 moved:one(n=>tr`${n} has a box in the aisle now, with a name plate and a view.`),
 first:one((n,k,cm)=>Number(cm)?tr`${n} in a ring for the first time: ${k}, ${m(cm)}. Looked at everything, jumped nearly all of it.`:tr`${n} in a ring for the first time: ${k}. Looked at everything.`),
 kick:one(n=>tr`A flat hand on the flank of ${n}, and something in there kicked against it.`),
 // --- Work and shows
 grew:one((n,cm)=>tr`${n} is ready for ${m(cm)}. It came between two ordinary weeks.`,(n,cm)=>tr`${m(cm)} looks small to ${n} since this week.`),
 clear:one((n,k,cm)=>k?tr`Clear in ${k}, ${m(cm)}. ${n} pulled all the way back to the lorry.`:tr`A clear round. ${n} knew before the bell.`,(n,k,cm)=>k?tr`${n} left them all up in ${k}. ${m(cm)}.`:tr`${n} left them all up.`,(n,k,cm)=>k?tr`${k}, ${m(cm)}: nothing fell, and ${n} was offended when it was over.`:tr`Nothing fell. ${n} would have gone round again.`),
 won:one((n,k,cm)=>tr`${n} won in ${k}, ${m(cm)}, and tried to eat the ribbon.`,(n,k,cm)=>tr`First in ${k}, ${m(cm)}. ${n} stood still for the anthem and not for the photograph.`),
 stopped:one((n,k,q)=>Number(q)>1?tr`${n} stopped at the ${single(k)}, and at it again. There will be talk about it at home.`:tr`${n} stopped at the ${single(k)}. Had a look, and would have gone, it says.`,(n,k)=>tr`Not today: ${thing(String(k))}. ${n} stood, and the rider nearly did not.`),
 easy:one((n,k)=>tr`${n} jumped ${thing(String(k))} as if there had never been anything the matter.`),
 fell:one(n=>tr`The rider got up first. ${n} waited beside the fence with a trailing rein.`,n=>tr`Sand in the boots. ${n} came home without a passenger and looked for one.`),
 // --- How it is
 empty:one(n=>tr`${n} did not look up when the box was opened. The week was too long.`,n=>tr`${n} left the hay and lay down in daylight.`),
 spent:one(n=>tr`${n} went, because somebody asked. There was nothing left to go with.`,n=>tr`Three fences before the end ${n} was still jumping, and no longer looking.`),
 sour:one(n=>tr`${n} put the ears back at the saddle. Not at the person, at the saddle.`,n=>tr`${n} bit the door today, slowly and on purpose.`),
 found:one((n,k)=>foundOut[String(k)]?tr`${n}: ${foundOut[String(k)]()}.`:tr`You have found something out about ${n}: ${thing(String(k))}.`),
 well:one((n,k)=>goodHours[String(k)]?.[0](n)??'',(n,k)=>goodHours[String(k)]?.[1](n)??'',(n,k)=>goodHours[String(k)]?.[2](n)??'',(n,k)=>goodHours[String(k)]?.[3](n)??'',(n,k)=>goodHours[String(k)]?.[4](n)??''),
 seen:one((n,k,q,i)=>{const list=seen[String(k)]?.[Number(q)?0:1]??[];return list.length?list[Number(i)%list.length](n):''}),
 // --- Health
 sign:one((n,k,g)=>troubles.find(t=>t.key===k)?.sign(n,leg(g))??''),
 'went on':one((n,k)=>tr`Seen, and ridden on. ${n} did not complain. They do not.`),
 eased:one(n=>tr`A quiet week for ${n}, on purpose.`,n=>tr`Somebody has written "slowly" on the slate beside ${n}.`,n=>tr`Nobody asked anything difficult of ${n} this week, and the week went by all the same.`,n=>tr`Less was asked of ${n}, and ${n} did not object.`),
 called:one((n,k,q)=>q==='farrier'?tr`The farrier came for ${n} out of turn.`:q==='dentist'?tr`The dentist had an arm in ${n} up to the elbow.`:q==='groom'?tr`A sheepskin for the girth of ${n}.`:tr`The vet had a look at ${n} and wrote something down.`),
 cooled:one((n,k)=>coolings[String(k)]?.(n)??tr`${n} is as before.`),
 ill:one((n,k,w,g)=>tr`${ills[String(k)]?.(n,leg(g))??n} ${counted(Number(w),'week')}, says the vet.`),
 mended:one(n=>tr`${n} trotted up straight on the hard. The groom said nothing and smiled.`,n=>tr`Signed off. ${n} bucked on the way back from the vet.`),
 // --- Mares, and later
 covered:one((n,k,who)=>tr`${n} was at ${who||k}. She has not mentioned it.`),
 foaled:one((n,k,sex)=>Number(sex)===0?tr`${n} has a daughter. She let nobody near for an hour, and then everybody.`:tr`${n} has a son. She let nobody near for an hour, and then everybody.`),
 retired:one(n=>tr`The shoes came off, and ${n} went out of the gate without looking round.`),
 friend:one(n=>tr`${n} has found a friend for the field.`)
}
const goodHours:Record<string,Told[]>={
 groom:[n=>tr`Half an hour with the brush. ${n} forgot to be a big horse.`,n=>tr`The brush found the place, and the lip of ${n} grew longer and longer.`,n=>tr`Dust in the light, and ${n} asleep in the middle of it, standing.`,n=>tr`Somebody brushed until it was dark. ${n} was not the one who wanted to stop.`,n=>tr`${n} rested a chin on a shoulder and left half a carrot there.`],
 feed:[n=>tr`${n} waited for the bucket, and somebody waited with it.`,n=>tr`${n} stepped back before anybody had asked.`,n=>tr`Nothing to be heard for ten minutes but ${n} eating.`,n=>tr`${n} knew the step before the door opened, and the bucket before the step.`,n=>tr`Oats, hay, water. ${n} drank last, with both ears moving.`],
 lead:[n=>tr`Out to the field on a loose rope. ${n} set the pace.`,n=>tr`${n} stopped at the gate to look at the morning, and there was time.`,n=>tr`The rope came off, and ${n} stayed a moment longer.`,n=>tr`Frost on the gate. ${n} blew on the hand that opened it.`,n=>tr`${n} went down to roll, got up, looked back once and was gone.`]
}
// What was learned, on the day when it went well.
const lessonDays:Record<string,Told>={
 touch:n=>tr`Somebody sat in the straw and did nothing. In the end there was a nose in the collar: ${n}.`,
 halter:n=>tr`A headcollar, too large, with a knot in it. ${n} shook it once and then forgot about it.`,
 follow:n=>tr`${n} walked to the gate and back on a rope. The dam went ahead and pretended not to look.`,
 feet:n=>tr`Four feet up, four feet down. ${n} fell over only once.`,
 wean:n=>tr`The first night without the dam. ${n} called until two, and the friend next door called back.`,
 show:n=>tr`Plaited, polished, third of seven. ${n} minded the loudspeaker, not the judge.`,
 lorry:n=>tr`The ramp was down all afternoon. At four ${n} went in by itself, for the bucket.`,
 hack:n=>tr`A tractor, two dogs, a flapping sheet. ${n} looked at the hand on the rope and walked on.`,
 loose:n=>tr`Free down the lane: ${n} looked, folded, and landed looking for the next one.`,
 lunge:n=>tr`Walk, trot, and whoa. ${n} did not know that one could go in circles for a reason.`,
 saddle:n=>tr`${n} humped the back once, thought about it, and asked for the carrot.`,
 poles:n=>tr`Three poles on the ground. ${n} counted them, out loud, with every foot.`,
 field:n=>tr`The first canter in the open, uphill behind the old horse. ${n} did not want it to stop.`,
 course:n=>tr`Eight small fences in a row. ${n} was looking for a ninth.`
}
const single=(k:string|number)=>say(({water:'water',ditch:'ditch',bank:'bank',brush:'brush',timber:'timber',line:'combination',spread:'oxer',upright:'upright'} as Record<string,string>)[k]??'fence')
const coolings:Record<string,Told>={
 heat:n=>tr`Four cold legs again. ${n} may trot.`,short:n=>tr`${n} walks over gravel as if it were moss.`,feed:n=>tr`An empty manger. ${n} has licked it.`,rub:n=>tr`Down is growing where the girth of ${n} goes.`,cough:n=>tr`No cough for a week. ${n} has clean hay to thank for it.`,teeth:n=>tr`${n} chews on both sides again.`
}
const foundOut:Record<string,()=>string>={
 calm:()=>tr`you know now what it takes to upset this one`,bold:()=>tr`you know now how much courage there is, and where it ends`,careful:()=>tr`you know now what a pole means to this one`,friendly:()=>tr`you know now whether it is you or the carrot`,quick:()=>tr`you know now how often a thing has to be said`,
 peppermint:()=>tr`it is peppermints`,apple:()=>tr`it is apples`,carrot:()=>tr`it is carrots`,scratch:()=>tr`there is a place, and you have found it`,rain:()=>tr`rain is not weather but a present`,company:()=>tr`everything is easier with somebody next door`,roll:()=>tr`mud first, everything else later`,
 bag:()=>tr`feed sacks are alive`,umbrella:()=>tr`umbrellas open`,water:()=>tr`nobody knows how deep a puddle is`,farrier:()=>tr`the farrier smells of smoke`,clippers:()=>tr`the clippers hum`,lorry:()=>tr`the lorry goes away and one never knows`
}
// How many lines there are for something that is noticed.
export const seenLines=(what:string,much:number)=>seen[what]?.[much?0:1].length??1
export const diaryKeys=Object.keys(lines),seenKeys=Object.keys(seen)
// One entry of a life as a sentence, or nothing for a key that nobody knows any
// more. `turn` keeps two horses from saying the same thing on the same day.
export function sentence(e:readonly [at:number,what:string,...more:(string|number)[]],name:string,turn=0):string{
 const [at,what,...more]=e,list=lines[what];return list?list[Math.abs(at*7+turn)%list.length](name,...more):''
}
