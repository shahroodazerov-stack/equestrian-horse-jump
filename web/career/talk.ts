// Puts the people on the pages of the career. story.ts says who speaks and
// what follows from an answer. This file asks it at the right moments, keeps
// what stands on the page, carries out the answers and draws the lines.
//
// Nobody stands in front of a button. Whoever has nothing to say to a rider
// who does not answer lets that rider go on, and the memory notes the silence.
import {language,tr} from '../../content/text'
import {people,faces,type Look} from '../../content/story/people'
import type {Lang,Line} from '../../content/story/text'
import {showOf} from '../../content/season-plan'
import * as K from '../career'
import {castOf,lineups,stamp,takes,wants} from '../rivals'
import {aims,said as aimLine,type Now} from './aims'
import {riders,type Memory,type Rider,type Vow,type Who} from './facts'
import {all,warmth} from './memory'
import * as R from './rail'
import {suits} from './hand/habit'
import {opens} from './road'
import {side} from './side'
import {loud,monday,weekend,type Word} from './monday'
import {nearest,read,remember,scene,type Coming,type Effect,type Moment,type Told,type Where} from './story'

export type Host={
 life():K.Career,memory():Memory,store():void
 // The page changed with the answer: money, a horse, a class that is left out.
 redraw():void}
// `quiet`: it was asked and answered on a page of its own, and the page after it goes without.
type Open={told:Told,answer?:number,quiet?:true}
const lang=():Lang=>language==='de'?'de':'en'
// Names and words come out of a save and of the text tables. Neither is markup.
const plain=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')

export function talker(h:Host){
 // What was asked this week, by moment. The same page drawn twice says the same.
 let at=-1,of:K.State|undefined,asked=new Map<string,Open|undefined>(),shown:Open|undefined,idle:{key:string,free:Rider[]}|undefined
 const week=()=>{const c=h.life();return stamp(c.season,c.state!.week)}
 // Who of the three rides nowhere this week and may come to look.
 function free():Rider[]{
  const c=h.life(),y=c.state!,m=h.memory(),key=[y.seed,c.season,y.week].join('/')
  if(idle?.key!==key){const on=new Set(Object.values(lineups(y.world,y.seed,c.season,y.week,K.ranks(c),undefined)).flatMap(l=>l.riders));idle={key,free:riders.filter(r=>m.ids[r]!==undefined&&!on.has(m.ids[r]!)&&!y.visit?.line.riders.includes(m.ids[r]!))}}
  return idle.free
 }
 // The shows of the plan that are still to come, with the first of a new level.
 function stops():(Coming&{first:boolean})[]{
  const c=h.life(),y=c.state!
  return (y.plan?.stops??[]).filter(q=>q.week>=y.week).flatMap(q=>{const s=showOf(c.season,q.show);return s?[{at:stamp(c.season,q.week),place:s.place,level:s.level,first:q.why.some(w=>w.k==='door')}]:[]})
 }
 // Nobody can make you an offer for a horse that belongs to somebody else.
 const stabled=()=>h.life().state!.horses.map(q=>({h:q.id,fresh:Math.round(q.fresh),ready:q.grade,...(q.owner||q.call||q.lent||q.guest?{}:{worth:K.valueOf(q)})}))
 function moment(where:Where,more:Partial<Moment>):Moment{
  const c=h.life(),y=c.state!,m=h.memory(),v=y.visit,s=v&&showOf(v.season,v.show),soon=v?[]:stops()
  return {where,at:week(),seed:y.seed,...(y.heard?{heard:y.heard}:{}),horses:stabled(),rank:K.rankOf(c),room:K.boxes(y)-y.horses.length,cash:Math.round(c.cash),...(soon.length?{soon}:{}),
   ...(s&&v?{show:{place:s.place,level:s.level},here:riders.filter(r=>v.line.riders.includes(m.ids[r]!)),...(v.live?{with:riders.filter(r=>v.live!.rows.some(q=>q.id===m.ids[r]))}:{}),free:free(),...(v.called?{called:true,side:side(c)}:{})}:{}),...more}
 }
 const words=(o:Open)=>read(h.memory(),o.told,lang())
 function write(o:Open,answer?:number){
  const m=h.memory(),r=remember(m,o.told,answer);m.next+=r.vows.length;if(r.dream)m.dream=r.dream
  m.facts.push(r.said,...r.vows);return r
 }
 // Somebody asked and got no answer. It was said all the same.
 function silence(o:Open){if(words(o).answers.length&&o.answer===undefined){o.answer=-1;write(o)}}
 // The scene for this moment, or none. `key` tells two moments of the same kind
 // in one week apart.
 function ask(where:Where|Where[],more:Partial<Moment>={},key=''):Open|undefined{
  if(at!==week()||of!==h.life().state){asked=new Map();at=week();of=h.life().state}
  const list=Array.isArray(where)?where:[where],id=list.join()+'/'+(more.day??'')+'/'+(more.cls?.stage??'')+'/'+key
  if(!asked.has(id)){
   if(shown)silence(shown)
   const all=list.map(w=>moment(w,more)),told=all.length>1?nearest(h.memory(),all):scene(h.memory(),all[0]),open:Open|undefined=told&&{told}
   asked.set(id,open);if(open&&!words(open).answers.length){const r=write(open);for(const e of r.effects)carry(e,r.vows)}
   h.store()
  }
  const open=asked.get(id);if(open)shown=open
  return open
 }
 // What an answer does in the career.
 function carry(e:Effect,vows:Vow[]):boolean{
  const c=h.life(),y=c.state!,m=h.memory(),horse=(id:number)=>y.horses.find(q=>q.id===id)
  switch(e.k){
   // What you ride for one day stands among the goals. The page isn't drawn again for it:
   // that would take away what she says to your answer.
   case 'dream':return false
   case 'cash':c.cash+=e.n;return true
   case 'fresh':{const q=horse(e.h);if(q)q.fresh=Math.min(100,Math.max(0,q.fresh+e.n));return true}
   case 'scratch':if(y.visit?.live){y.visit.live=undefined;delete y.visit.live}K.skip(c);return true
   // The horse comes off the plan for that time. Whoever takes it along all the
   // same has not been stopped, only seen.
   case 'rest':if(y.plan)for(const s of y.plan.stops)if(stamp(c.season,s.week)<=e.until&&s.week>y.week)s.h=s.h.filter(id=>id!==e.h);return true
   case 'sell':(y.deals??=[]).push({h:e.h,price:e.price,to:e.to});settleDeals();return true
   // She sends for it. It goes when the week is over, like every horse that goes.
   case 'leave':(y.deals??=[]).push({h:e.h,price:0,to:'philippa'});return false
   case 'hurt':{const q=horse(e.h);if(q&&e.weeks)q.fresh=Math.min(q.fresh,12);m.facts.push({k:'body',at:week(),h:e.h,what:'hurt',...(e.weeks?{weeks:e.weeks}:{})});return true}
   case 'sound':m.facts.push({k:'body',at:week(),h:e.h,what:'sound'});return true
   case 'refuse':m.facts.push({k:'trade',at:week(),what:'refused',h:e.h,price:e.price,to:e.to});return false
   case 'horse':{
    const id=y.nextHorse++,look=[4,2,3,5,1,0].find(k=>!y.horses.some(q=>q.look===k))??4
    y.horses.push(K.newHorse(id,look,c.season,{name:e.name,sex:e.sex,age:e.age,grade:e.ready,scope:e.scope}))
    m.horses[id]={name:e.name,sex:e.sex,look,born:c.season-e.age,from:e.from,owner:e.from};m.facts.push({k:'trade',at:week(),what:'bought',h:id,from:e.from})
    // A promise that comes with a horse is a promise about that horse.
    for(const v of vows)if(v.h===undefined)v.h=id
    return true
   }
  }
  return false
 }
 // A horse that was sold at a show goes home first. The last horse stays.
 function settleDeals(){
  const c=h.life(),y=c.state!,m=h.memory();if(y.visit||!y.deals)return
  for(const d of y.deals){
   const q=y.horses.find(p=>p.id===d.h);if(!q||y.horses.length<2)continue
   const v=q.owner?0:K.saleOf(q);if(!(q.owner?K.handBack(c,q.id):K.sell(c,q.id,d.to==='valentin'?wants(q)&&castOf(y.world,'valentin')?.id||null:undefined)))continue
   // The books hold what was paid and not what the horse is worth.
   c.cash+=d.price-v;y.sums.horses=(y.sums.horses??0)+d.price-v;m.facts.push({k:'trade',at:week(),what:'sold',h:d.h,price:d.price,to:d.to,...(q.hand?{hand:suits(q.hand)}:{})})
   if(d.to==='valentin'&&wants(q))takes(y.world,'valentin',q)
  }
  delete y.deals
 }
 const mood=(who:Who,o:Open):Look=>{
  const r=o.told.found.facts.at(-1),bad=r?.k==='round'&&r.end>1&&r.at===o.told.moment.at
  if(bad&&(who==='hanneke'||who==='tomek'))return 'worry'
  const n=warmth(h.memory(),who,week()).n;return n>4?'warm':n<-2?'cold':'rest'
 }
 const line=(l:Line)=>typeof l==='string'?`<p class="says">${plain(l)}</p>`:`<p class="sees">${plain(l.see)}</p>`
 function html(o:Open|undefined):string{
  if(!o||o.quiet)return ''
  const {who}=o.told,r=words(o),p=people[who],look=mood(who,o),face=faces[who]?.includes(look)?look:faces[who]?.[0],chosen=o.answer!==undefined&&o.answer>=0?r.answers[o.answer]:undefined
  // Said once what somebody is to you. After that you know them.
  const fresh=all(h.memory(),'said').filter(f=>f.who===who&&f.at<o.told.moment.at).length<2
  return `<div class="talk" data-who="${who}" aria-live="polite">${face?`<img class="face" alt="" src="./people/${who}-${face}.webp">`:''}<div><h4>${p.name}${fresh?`<small>${p.is[lang()]}</small>`:''}</h4>${r.lines.map(line).join('')}
  ${chosen?`<p class="mine">${plain(chosen.say)}</p>${chosen.reply.map(line).join('')}`:r.answers.length&&o.answer===undefined?`<div class="replies">${r.answers.map((a,i)=>`<button data-act="c-say${i}">${plain(a.say)}</button>`).join('')}</div>`:''}</div></div>`
 }
 // One sentence at the rail, drawn like a scene and forgotten sooner.
 const spoken=new WeakMap<object,string>(),mondays=new WeakMap<object,Word|undefined>()
 function short(who:Who,lines:Line[],look:Look,first?:boolean){
  const face=faces[who]?.includes(look)?look:faces[who]?.[0]
  return `<div class="talk rail" data-who="${who}">${face?`<img class="face" alt="" src="./people/${who}-${face}.webp">`:''}<div><h4>${people[who].name}${first?`<small>${people[who].is[lang()]}</small>`:''}</h4>${lines.map(line).join('')}</div></div>`
 }
 // `of` is the round or the show it belongs to: the same page says the same.
 function once(of:object,make:()=>string){let t=spoken.get(of);if(t===undefined){t=make();spoken.set(of,t);h.store()}return t}
 return {
  ask,html,settleDeals,
  rail(of:object,q:R.Heard){return once(of,()=>{
   const m=h.memory(),y=h.life().state!,o=moment('after',{h:q.round.h,day:q.round.day}),heard=y.heard??=[],t=R.speaks(m,q,o,heard)?R.said(m,q,o,heard):undefined;if(!t)return ''
   return short(t.who,R.words(m,q,o,t,lang()),['fell','out','many','tired'].includes(t.key)?'worry':t.key.includes('win')?'joy':'rest',t.met)
  })},
  close(of:object,horse:number,q:{clears:number,rides:number,won:boolean}){return once(of,()=>{
   const y=h.life().state!,t=R.closing(h.memory(),moment('drive',{}),horse,q,y.heard??=[]);return t.said?short(t.said.who,t.words(lang()),'rest',t.said.met):''
  })},
  at:(where:Where|Where[],more:Partial<Moment>={},key='')=>html(ask(where,more,key)),
  // What somebody has asked and nobody has answered yet, for a page of its own (way/wish.ts).
  asked(){const o=shown;return o&&o.answer===undefined&&words(o).answers.length?{scene:o.told.scene,...words(o)}:undefined},
  apart(n:number){const o=shown;if(!o||o.answer!==undefined||!words(o).answers[n])return;o.answer=n;o.quiet=true;const r=write(o,n);for(const e of r.effects)carry(e,r.vows);h.store()},
  // An answer was pressed. True if the page has to be drawn again.
  answer(n:number){
   const o=shown;if(!o||o.answer!==undefined||!words(o).answers[n])return
   o.answer=n;const r=write(o,n);let page=false;for(const e of r.effects)page=carry(e,r.vows)||page
   h.store();if(page)h.redraw()
   return html(o)
  },
  // The first page at home. On the Monday after a show somebody speaks of that show, or
  // nobody does: a fall or a win first, then a decision that came out of it, then who has
  // seen it or read about it. The page may be drawn again, the words stay.
  week(){
   const c=h.life(),p=c.state!.past,about=weekend(c),scene=(more:Partial<Moment>={})=>html(ask(['morning','plan','letter','market'],more));if(!p||about===undefined)return scene()
   const heard=()=>{if(!mondays.has(p)){mondays.set(p,monday(c,h.memory()));h.store()}const w=mondays.get(p);return w?short(w.who,[w.text],'rest'):''}
   return (mondays.has(p)||loud(c,h.memory()))&&heard()||scene({about})||heard()
  },
  // One line that somebody else has already chosen.
  one:(who:Who,text:string)=>short(who,[text],'rest'),
  // What you ride for, in three sentences.
  aims(show?:{classes:Now['classes']}){
   const c=h.life(),y=c.state!,m=h.memory(),soon=stops(),now:Now={at:week(),horses:stabled(),soon,doors:soon.filter(q=>q.first),licensed:K.licensed(y),rank:K.rankOf(c),...(soon.length?{}:opens(c)),...show},a=aims(m,now)
   return ([[tr`Next`,a.near],[tr`This year`,a.season],[tr`One day`,a.dream]] as const).map(([name,aim])=>[name,aimLine(m,aim,now,lang())] as const).filter(q=>q[1])
  }
 }
}
