// What a horse makes of what is done with it. The scene reports a deed, and
// here it becomes trust, condition and something you know about this horse.
// The first time in a week counts. After that it is for pleasure, because
// nobody should brush the same horse ten times for a number.
import {treats} from '../../content/yard/things'
import {clamp,feeling,heat,remember,skill,temper,tenth,worked,write,type Life,type Moment} from './life'
import type {Deed,Fed,Groomed,Led,Outcome} from './hands'
import {energyOf,looser} from './effect'
import {itchOf,tickleOf} from './manner'

const bits={groom:1,feed:2,lead:4} as const
export const doneThis=(l:Life,at:Moment,did:Deed['did'])=>l.did?.[0]===at&&!!(l.did[1]&bits[did])
// Trust is won quickly from a horse that does its job for anyone and slowly
// near the top. A friendly horse gives it sooner. Losing it goes the other way.
// Kindness at home leads to 88. The rest is only won in the saddle.
const warm=(l:Life,by:number,most:number)=>by>0?by*clamp((most-l.trust)/(most-48),0,1.2)*(.75+temper(l,'friendly')/200):by*(1.2-temper(l,'friendly')/250)
export const trusted=(l:Life,by:number,most=100)=>{l.trust=clamp(tenth(l.trust+warm(l,by,most)))}
const learn=(l:Life,found:string[],key:string)=>{const i=l.likes.indexOf(key),k=l.fears.indexOf(key),bit=i>=0?i:k>=0?3+k:-1;if(bit>=0&&!(l.known>>bit&1)){l.known|=1<<bit;found.push(key)}}
// The leg that somebody has to feel: the one that is hurt, the one with a sign, the
// one that was warm at the last show. Without any of them each horse has its own.
export const warmLeg=(l:Life):number=>{const own=[l.body.hurt?.[2],l.signs?.find(s=>s[0]==='heat')?.[2],l.eve?.[2]===1?l.eve[3]:undefined].find(k=>k!==undefined&&k>=0);return own??Math.floor((l.seed%4+4)%4)}
const legs=['near hind','near fore','off hind','off fore']

function groomed(l:Life,d:Groomed,at:Moment,said:Outcome['said'],found:string[]){
 const parts=Object.values(d.clean),share=clamp(parts.reduce((n,v)=>n+v,0)/7,0,1),b=l.body,sore=at<(b.hurt?.[1]??0)||b.legs<60||!!l.signs?.some(s=>s[0]==='heat')
 b.dirt=tenth(clamp(b.dirt*(1-share*.92)));b.shine=tenth(clamp(b.shine+share*(8+8*d.lay)))
 let by=.5+1.5*share
 if(d.lay<.45){by-=1.6;said.push(['against'])}
 if(d.itched){by+=1.2;said.push(['itch',itchOf(l)]);learn(l,found,'scratch')}
 if((d.clean[tickleOf(l)]??0)>.15){by+=(d.gentle-.55)*2.6;said.push([d.gentle>.55?'gently':'tickle',tickleOf(l)])}
 if(d.felt&&sore)said.push(['heat',legs[warmLeg(l)]])
 else if(d.felt)said.push(['cold'])
 const feet=d.feet.filter(Boolean).length
 if(feet)by+=.12*feet
 if(feet&&at-b.shod>=7)said.push(['loose',at-b.shod]);else if(feet===4)said.push(['feet'])
 return by
}
function fed(l:Life,d:Fed,at:Moment,said:Outcome['said'],found:string[]){
 let by=.4
 if(d.ration.some(n=>n>0)){
  // What you put in the manger is what the groom gives for the rest of the week.
  l.feed=d.ration.map((n,i)=>Math.round(clamp(n,0,[4,5,3][i]))) as Life['feed']
  const hot=heat(l),need=needs(l),less=worthOf(l.feed)-need-(50-l.body.weight)*.1
  said.push(hot>7?['oats']:less<-2.2?['hungry']:less>2.4?['plenty']:['right']);by+=.5
 }
 if(d.waited){by+=.4;if(l.skill[3]<60)l.drift[0]=tenth(clamp(l.drift[0]+.2,-20,20))}
 if(d.treat){
  const loves=l.likes.includes(d.treat);by+=loves?1.6:.3
  if(!l.fed?.includes(d.treat))l.fed=[...l.fed??[],d.treat].slice(-12)
  said.push([loves?'treat':'polite',d.treat]);learn(l,found,d.treat)
 }
 return by
}
function led(l:Life,d:Led,at:Moment,said:Outcome['said'],found:string[]){
 let by=.3+.7*d.slack
 l.field=d.field;l.sour=tenth(clamp(l.sour-(d.field?14:4)))
 for(const k of d.frights){
  const was=feeling(l,k,at)
  learn(l,found,k)
  if(d.let>=.55){by+=1;remember(l,k,9,at);said.push([was<-25&&feeling(l,k,at)>=-25?'over':'looked',k])}
  else{by-=1.4;remember(l,k,-8,at);said.push(['dragged',k])}
 }
 if(d.slack<.35)said.push(['tight']);else if(!d.frights.length)said.push(['loose rope'])
 if(d.field){const joys=(['roll','company','rain'] as const).filter(k=>l.likes.includes(k));if(joys.length){const k=joys[at%joys.length];said.push(['field',k]);learn(l,found,k)}}
 return by
}
// An armful of hay is worth more than a scoop of oats, but oats are what a
// horse gallops on. Work and a thin horse ask for more of both.
export const worthOf=([hay,oats,balancer]:Life['feed'])=>hay*2.7+oats*1.6+balancer*.4
export const needs=(l:Life)=>9.8+.55*worked(l)+(l.body.weight-50)*.09
export function judge(was:Life,d:Deed,at:Moment):Outcome{
 const l=structuredClone(was),said:Outcome['said']=[],found:string[]=[],again=doneThis(l,at,d.did),start=l.trust,before=l.known
 const by=d.did==='groom'?groomed(l,d,at,said,found):d.did==='feed'?fed(l,d,at,said,found):led(l,d,at,said,found)
 trusted(l,(again?Math.min(0,by):by)*.55,88)
 l.did=[at,(l.did?.[0]===at?l.did[1]:0)|bits[d.did]]
 // What the next ride reads of it comes first.
 const loose=looser(l,at)-looser(was,at);if(d.did==='feed'&&d.ration.some(n=>n>0))said.unshift(['energy',energyOf(l,at)]);else if(loose>0)said.unshift(['supple',loose])
 // Its temper shows itself with time: kindness under the brush, nerve on the
 // way to the field, patience at the manger.
 const shows={groom:[3,'friendly',52],feed:[0,'calm',55],lead:[1,'bold',56]}[d.did] as [number,'friendly'|'calm'|'bold',number]
 if(!(l.known>>(6+shows[0])&1)&&l.trust>shows[2]){l.known|=1<<(6+shows[0]);found.push(shows[1])}
 for(const k of found)write(l,at,'found',k)
 // A good hour is written down now and then, not every time.
 if(l.known===before&&!again&&by>2.2&&!l.diary.slice(-30).some(e=>e[1]==='well'&&at-e[0]<(e[2]===d.did?20:6)))write(l,at,'well',d.did)
 return {life:l,said,trust:tenth(l.trust-start),found}
}
export {skill,treats}
