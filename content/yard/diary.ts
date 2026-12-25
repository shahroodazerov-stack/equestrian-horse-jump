// The diary of a horse as the groom writes it. A life keeps only keys and
// numbers, so that a save stays small and every language has its own words. Every
// key that the yard writes has its line here, and tests/yard/life.test.ts looks
// for one that has none. The page has the name of the horse above it, so a line
// does not say it again.
import {counted,say,tr} from '../text'
import {thingOf} from './things'
import {ills,troubles} from './health'
import {lessons} from './names'

export type Told=(name:string,...more:(string|number)[])=>string
const m=(cm:string|number)=>(Number(cm)/100).toFixed(2)+'\u00a0m'
export const leg=(k:string|number)=>say(['near hind','near fore','off hind','off fore'][Number(k)]??'one leg')
const thing=(k:string)=>fenceNames[k]?.()??say(thingOf(k)?.name??k)
const upper=(t:string)=>t.charAt(0).toUpperCase()+t.slice(1)
const clock=(h:string|number,min:string|number)=>String(h).padStart(2,'0')+':'+String(min).padStart(2,'0')
const lesson=(id:string|number)=>say(lessons.find(l=>l.id===id)?.name??String(id))
// The kinds of fence that a horse tells apart, see web/yard/rounds.ts.
export const fenceNames:Record<string,()=>string>={
 water:()=>tr`water`,ditch:()=>tr`ditches`,bank:()=>tr`banks`,brush:()=>tr`brush fences`,timber:()=>tr`timber`,line:()=>tr`combinations`,spread:()=>tr`oxers`,upright:()=>tr`uprights`
}
// What the groom saw on an ordinary day, for a horse that has much of a trait
// and for one that has little. It is how a player learns what he has bought.
const seen:Record<string,[much:Told[],little:Told[]]>={
 calm:[[()=>tr`Stood still for the farrier.`,()=>tr`Lies down to sleep.`],[()=>tr`Walks the box at night.`,()=>tr`Would not be plaited today.`]],
 bold:[[()=>tr`Went into a strange lorry at once.`,()=>tr`Passed the digger without a lead horse.`],[()=>tr`Shied at the wheelbarrow.`,()=>tr`Needs a lead horse at the gate.`]],
 careful:[[()=>tr`Touched a pole, jumped the next one higher.`,()=>tr`Steps over the hose.`],[()=>tr`Treads on the ground poles.`,()=>tr`New scrape off hind, cleaned.`]],
 friendly:[[()=>tr`Easy to catch.`,()=>tr`Safe with children.`],[()=>tr`Hard to catch.`,()=>tr`Turns away from the headcollar.`]],
 quick:[[()=>tr`Opens the bolt, has a chain now.`,()=>tr`New exercise right the second time.`],[()=>tr`Took a week to use the new drinker.`,()=>tr`New exercise needs more time.`]],
 'likes peppermint':[[()=>tr`Searches pockets for peppermints.`],[]],
 'likes apple':[[()=>tr`Eats apples before oats.`],[]],
 'likes carrot':[[()=>tr`Eats carrots before oats.`],[]],
 'likes scratch':[[()=>tr`Rubs the withers on the tree.`],[]],
 'likes rain':[[()=>tr`Stayed out in the rain.`],[]],
 'likes company':[[()=>tr`Leaves the hay when the next box is empty.`],[]],
 'likes roll':[[()=>tr`Rolled in the mud.`],[]],
 'fears bag':[[],[()=>tr`Ran from a feed sack.`]],
 'fears umbrella':[[],[()=>tr`Shied at an umbrella.`]],
 'fears water':[[],[()=>tr`Would not cross a puddle.`]],
 'fears farrier':[[],[()=>tr`Sweated at the farrier, needs two people.`]],
 'fears clippers':[[],[()=>tr`Would not stand for the clippers.`]],
 'fears lorry':[[],[()=>tr`Stopped at the ramp of the lorry.`]]
}
const lines:Record<string,Told>={
 // --- Growing up
 born:(_,h,q)=>tr`Born ${clock(h,q)}.`,
 stood:(_,q)=>tr`Stood after ${counted(Number(q),'minute')}.`,
 named:(_,k)=>tr`Named ${k}.`,
 learned:(_,k)=>tr`${lesson(k)}: done.`,
 balked:(_,k)=>tr`${lesson(k)}: refused. Shorter next time.`,
 backed:()=>tr`First rider up.`,
 bought:()=>tr`Arrived from the seller.`,
 moved:()=>tr`Moved to a box.`,
 first:(_,k,cm)=>Number(cm)?tr`First show: ${k}, ${m(cm)}.`:tr`First show: ${k}.`,
 kick:()=>tr`Foal kicked against the hand.`,
 // --- Work and shows
 rode:(_,n)=>Number(n)?tr`Ridden at home, ${counted(Number(n),'fence')}.`:tr`Ridden at home.`,
 hole:(_,cm)=>tr`${m(cm)} at home.`,
 grew:(_,cm)=>tr`Ready for ${m(cm)}.`,
 clear:(_,k,cm)=>k?tr`${k}, ${m(cm)}: clear.`:tr`Clear round.`,
 won:(_,k,cm)=>tr`${k}, ${m(cm)}: 1st.`,
 stopped:(_,k,q)=>Number(q)>1?tr`Stopped twice at the ${single(k)}.`:tr`Stopped at the ${single(k)}.`,
 easy:(_,k)=>tr`${upper(thing(String(k)))}: no more stops.`,
 fell:()=>tr`Rider fell, horse caught and sound.`,
 // --- How it is
 lay:()=>tr`Lay down and stayed.`,
 lain:()=>tr`Lay down and stayed.`,
 slept:()=>tr`Fast asleep on its side.`,
 empty:()=>tr`Lies down by day, worked too hard.`,
 spent:()=>tr`Tired before the last fences.`,
 sour:()=>tr`Ears back at the saddle, needs a week off.`,
 found:(_,k)=>['calm','bold','careful','friendly','quick'].includes(String(k))?tr`Temper added to the slate.`:dreaded.has(String(k))?tr`Shies at ${thing(String(k))}.`:tr`Likes ${thing(String(k))}.`,
 well:(_,k)=>k==='groom'?tr`Stood well for grooming.`:k==='feed'?tr`Waited for the feed.`:tr`Led well.`,
 seen:(_,k,q,i)=>{const list=seen[String(k)]?.[Number(q)?0:1]??[];return list.length?list[Number(i)%list.length](''):''},
 // --- Health
 sign:(_,k,g)=>troubles.find(t=>t.key===k)?.sign('',leg(g))??'',
 'went on':()=>tr`Kept in work.`,
 eased:()=>tr`Easy week.`,
 called:(_,k,q)=>q==='farrier'?tr`Farrier came.`:q==='dentist'?tr`Teeth rasped.`:q==='groom'?tr`Sheepskin on the girth.`:tr`Vet came.`,
 cooled:(_,k)=>coolings[String(k)]?.()??tr`Normal again.`,
 ill:(_,k,w,g)=>tr`${ills[String(k)]?.('',leg(g))??''} ${counted(Number(w),'week')}.`,
 mended:()=>tr`Sound. Signed off by the vet.`,
 // --- Mares, and later
 covered:(_,k,who)=>tr`Covered by ${who||k}.`,
 foaled:(_,k,sex)=>Number(sex)===0?tr`Foaled: filly.`:tr`Foaled: colt.`,
 retired:()=>tr`Shoes off, retired to the field.`,
 friend:()=>tr`Shares a field now.`,
 // --- What a week at home brought, web/yard/happens.ts
 clip:(_,k)=>Number(k)===2?tr`Clipped out, legs and saddle left on.`:Number(k)===3?tr`Trace clip.`:tr`Blanket clip.`,
 loose:()=>tr`Opened the bolt at five. Found at the hay.`,
 snow:()=>tr`First snow. Rolled in it with the rug on.`
}
const dreaded=new Set(['bag','umbrella','water','farrier','clippers','lorry'])
const single=(k:string|number)=>say(({water:'water',ditch:'ditch',bank:'bank',brush:'brush',timber:'timber',line:'combination',spread:'oxer',upright:'upright'} as Record<string,string>)[k]??'fence')
const coolings:Record<string,()=>string>={
 heat:()=>tr`Legs cold again.`,short:()=>tr`Level on gravel again.`,feed:()=>tr`Eats up again.`,rub:()=>tr`Hair growing under the girth.`,cough:()=>tr`No cough for a week.`,teeth:()=>tr`Chews on both sides again.`
}
// How many lines there are for something that is noticed.
export const seenLines=(what:string,much:number)=>seen[what]?.[much?0:1].length??1
export const diaryKeys=Object.keys(lines),seenKeys=Object.keys(seen)
// One entry of a life as a line, or nothing for a key that is no longer known.
export function sentence([,what,...more]:readonly [at:number,what:string,...more:(string|number)[]],name='',_turn=0):string{return lines[what]?.(name,...more)??''}
