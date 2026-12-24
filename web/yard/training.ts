// What a day of work does to a horse, and what the last days have left in it.
// Two curves run through everything: fitness, which comes and goes slowly, and
// tiredness, which comes and goes in days. A third one remembers what the legs
// are used to. The sources and what is ours stand in content/yard/work.ts.
import {boards,mornings,others,presets,quickly,round,slow,states,whys,work,type Felt,type Seven,type Work} from '../../content/yard/work'
import {troubleOf} from '../../content/yard/health'
import {clamp,heat,skills,temper,type Life,type Moment,type Six} from './life'
import {within} from './growth'
import type {HorseRecord} from '../../content/horse'

export type {Seven}
// Fitness, tiredness, what the legs are used to, and the last two weeks, one
// letter for each day, the newest at the end.
export type Form=[fit:number,tired:number,used:number,days:string]
const letter=(k:number)=>k.toString(36),two=(n:number)=>Math.round(n*100)/100,mean=(v:readonly number[])=>v.reduce((n,q)=>n+q,0)/v.length
const keeps=(days:number)=>Math.exp(-1/days),slowly=keeps(slow),fast=keeps(quickly)
// A horse that nobody has watched yet has been ridden by somebody, whatever the
// plan on its door says today. A youngster in the field has not.
export function formOf(l:Life):Form{
 if(l.form)return l.form
 const ridden=l.skill[3]>=20&&l.plan.reduce((n,k)=>n+(work[k]??work[0]).load,0)<200
 if(ridden)return formOf({...l,plan:[...presets[1]]})
 const load=mean(l.plan.map(k=>(work[k]??work[0]).load)),limb=mean(l.plan.map(k=>(work[k]??work[0]).limb)),days=l.plan.map(letter).join('')
 return [two(load),two(load),two(limb),days+days]
}
export const lastDays=(l:Life)=>[...formOf(l)[3]].map(c=>parseInt(c,36)).filter(k=>work[k])
// How much work a horse can turn into fitness. The rest only makes it tired.
export const carries=(l:Life,at:Moment)=>{const y=(at-l.born)/52;return (28+.32*l.skill[1])*(y<4?.55:y<5?.75:y<7?.9:1)}
// What a horse has in hand: +1 rested and fit, 0 in balance, -1 empty.
export const inHand=(l:Life)=>{const [fit,tired]=formOf(l);return clamp((fit-tired)/Math.max(26,fit),-1,1)}
const line=(points:readonly (readonly [number,number])[],x:number)=>{let i=1;while(i<points.length-1&&x>points[i][0])i++;const [a,b]=points[i-1],[c,d]=points[i];return b+(d-b)*clamp((x-a)/(c-a),0,1)}
// Work builds a horse that has something in hand. It builds nothing in a tired
// one, and takes something away from one that is empty.
const builds=(hand:number)=>line([[-.75,-.6],[-.42,0],[-.16,.8],[-.05,1],[1,1]],hand)
const hard=(k:number)=>work[k].limb>=1.5
// How long ago the last hard day was. A tendon wants three days.
const since=(days:readonly number[])=>{for(let i=1;i<=days.length;i++)if(hard(days[days.length-i]))return i;return 9}
// The same few things over and over are what wears legs out.
export const variety=(days:readonly number[])=>line([[1,1.35],[2,1.3],[3,1.12],[4,.98],[5,.88],[6,.8],[7,.72]],new Set(days.slice(-10)).size)

// --- What this horse pays, and not the next one ----------------------------------------
// From 0, as every horse, to 1. The hot one pays in the arena with its head, the
// heavy one downhill with its legs. The timid one believes only what it has done
// before, the quick one has understood it the second time, and the slow one
// needs the second time.
export type Pays={hot:number,heavy:number,timid:number,quick:number,slow:number}
export function paysOf(l:Pick<Life,'nature'|'drift'|'frame'|'size'|'body'>):Pays{
 const of=(i:number)=>clamp(l.nature[i]+l.drift[i]),ramp=(from:number,to:number,v:number)=>clamp((v-from)/(to-from),0,1)
 return {hot:ramp(50,26,of(0)),heavy:clamp((l.frame>2?.4:0)+ramp(165,175,l.size)*.6+ramp(56,72,l.body.weight)*.5,0,1),timid:ramp(50,28,of(1)),quick:ramp(52,76,of(4)),slow:ramp(48,28,of(4))}
}
const arena=(k:number)=>k===2||k===4||k===6||k===7
// What three or four hard weeks leave behind. Sleep does not take it away, a
// quiet week does. A horse that nobody has watched has its fourteen days.
const deeply=keeps(17)
export const deep=(l:Life)=>l.deep??lastDays(l).reduce((n,k)=>n*deeply+(hard(k)?work[k].load:0)*(1-deeply),0)
// How far beyond what it carries, from 0 on. One good week is free.
export const stale=(l:Life,at:Moment)=>clamp((deep(l)/carries(l,at)-.36)/.35,0,1.5)

export type Terms={vet?:number,tall?:number,rounds?:number}
// One day. Changes the life it is given. `rounds` is for a day at a show.
export function day(l:Life,kind:number,at:Moment,o:Terms={}):void{
 const k=work[kind]?kind:0,w:Work=work[k],n=k===round?Math.max(1,o.rounds??1):1,[fit,tired,used]=formOf(l),days=lastDays(l),hand=inHand(l),y=(at-l.born)/52,b=l.body
 const gap=hard(k)?[.55,.8][since(days)-1]??1:1,top=within(l,at),mine=paysOf(l),row=hard(k)&&days.length>0&&hard(days[days.length-1]),load=w.load*n*(row?1.14:1)*(k===3||k===5?1+.18*mine.heavy:1),most=carries(l,at)*1.6
 // The same again this week. What a quick horse knows it does not learn twice.
 const week=days.slice(-6),same=week.filter(q=>q===k).length,bored=k>1&&k!==8?Math.max(0,same-1)*mine.quick:0,shut=arena(k)?days.slice(-2).filter(arena).length*mine.hot:0,old_=stale(l,at)
 // A timid horse believes in a course when it has done the pieces before, has
 // something left, and is asked by somebody it does not have to argue with.
 const sees=k!==6||mine.timid===0?1:1-mine.timid*(hand>-.12&&days.slice(-3).includes(4)&&l.sour<40?-.25:1.35)
 // --- What it learns. Quick horses learn a new thing faster, bold ones find
 // courage sooner, a sour one learns nothing, and a hot one that never sees the
 // lanes does not listen.
 const mood=clamp(1-Math.max(0,l.sour-30)/75,.1,1),hot=100-temper(l,'calm')+heat(l),out=days.slice(-4).concat(k).some(q=>q===0||q===8),listens=out?1:clamp(1-Math.max(0,hot-50)*.012,.4,1),good=builds(hand)*(1-.45*old_),
  wits=(k<2||k===8?1:Math.max(.25,1-.55*bored)*(1-.3*mine.slow*Number(!same)+.2*mine.slow*Number(same===1)))
 const learns:Six=[1,1,1,(.6+temper(l,'quick')*.008)*listens,.6+temper(l,'quick')*.008,.65+temper(l,'bold')*.007]
 l.skill=l.skill.map((v,i)=>{
  const by=(w.builds[skills[i]]??0)*(k===round?n:1)*wits*(i===5?sees:1),room=clamp((top[i]-v)/7+.05,0,1)
  if(v>=top[i]&&good>0)return y>13?two(v-Math.min(.035,v-top[i])):v          // age takes it back slowly
  if(good<0)return two(clamp(v+good*(i===3?.08:.05)*(load>20?1:0),1,100))   // too much makes everything worse
  // Too little for two weeks, and first the wind goes, then the muscle.
  const idle=days.length>=14&&days.slice(-14).reduce((n,q)=>n+work[q].load,0)/14<16&&y>5?[.02,.06,.012,0,.004,0][i]*Number(v>top[i]*.55):0
  if(by<0)return two(clamp(v+by*learns[i],1,100))                            // a fright takes courage, tired or not
  return two(Math.min(Math.max(v,top[i]),v+by*gap*learns[i]*mood*good*room-idle))
 }) as Six
 if(w.calms&&hot>55)l.drift[0]=two(clamp(l.drift[0]+w.calms*(1-Math.abs(l.drift[0])/20),-20,20))
 // --- What it costs
 const recent=days.slice(-6).reduce((n,q)=>n+work[q].limb,w.limb*n)/7,steep=1+clamp((recent/Math.max(.7,used)-1.3)*.55,0,.8),old=1+Math.max(0,y-14)*.06,young=y<5?1.35:1
 const wears=(hard(k)?[1.45,1.2][since(days)-1]??1:1)*steep*variety([...days,k])*old*young*(hard(k)?(k===round?1:1.12)*(1+.35*old_)*(k===3||k===5?1+1.1*mine.heavy:k===6||k===round?1+.55*mine.heavy:1):1)
 // Everything at once is bad enough without being multiplied.
 const pays=w.limb*n*(k===round?1+3*Math.max(0,(o.tall??1)-1):1)*(wears>1.5?1.5+(wears-1.5)*.3:wears)*(1+.07*Math.max(0,at-b.shod-6))
 b.legs=two(clamp(b.legs-pays+w.mends*(1+.2*(o.vet??0))*(l.field?1.05:.95)/old))
 // Mood: two hard days running, the arena again, the same again, a course too
 // soon. And out in the lanes a hot horse forgets all of it.
 l.sour=two(clamp(l.sour+w.sour+((row?2:0)+shut*2.6+bored*3+(k===6&&sees<1?mine.timid*3.5:0)+(hard(k)?old_*1.6:0))*clamp((55-l.sour)/30,0,1)-(k===8?mine.hot*2.2:0)))
 l.deep=two(deep(l)*deeply+(hard(k)?w.load*n:0)*(1-deeply))
 l.form=[two(Math.min(Math.max(fit*slowly,carries(l,at)),fit*slowly+Math.min(load,most)*(1-slowly))),two(tired*fast+load*(1-fast)),two(used*slowly+w.limb*n*(1-slowly)),[...days,k].slice(-14).map(letter).join('')]
}
// A whole week, or as many days as there are.
export function train(was:Life,days:readonly number[],at:Moment,o:Terms={}):Life{
 const l=structuredClone(was);for(const k of days)day(l,k,at,o);return l
}
// A week with a show: walk, a last quiet school, the road, then the rounds on
// the last days, the big class on Sunday.
export function awayDays(rounds:number):[kind:number,rounds:number][]{
 const on=Math.min(3,Math.ceil(rounds)),each=Array.from({length:on},(_,i)=>Math.floor(rounds/on)+Number(i>=on-rounds%on&&rounds%on>0))
 return [[1,0],[2,0],[1,0],...Array.from({length:4-on},()=>[1,0] as [number,number]),...each.map(n=>[round,n] as [number,number])]
}

// --- How ready it is -------------------------------------------------------------------
export type State=keyof typeof states
export type Ready={state:State,score:number,by:Record<Felt,number>,why:[kind:string,good:boolean][]}
const parts:Felt[]=['strength','supple','rideable','technique','stamina','courage','care','heat']
// What the right order of work and rest leaves in a horse, from empty to
// overflowing. It lifts strength and wind, and very little else. Being tired
// costs everything.
const spring=(hand:number)=>line([[-.8,-1.5],[-.4,-.95],[-.15,-.3],[0,.15],[.1,.85],[.18,1],[.3,.75],[.45,.2],[.7,-.3]],hand)
const lifts:Record<Felt,number>={strength:4,supple:1.5,rideable:.5,technique:.5,stamina:4,courage:1.5,care:1,heat:0},sinks:Record<Felt,number>={strength:4.5,supple:3,rideable:2.5,technique:3,stamina:5.5,courage:3,care:4,heat:0}
export function readiness(l:Life,at:Moment):Ready{
 const days=lastDays(l),mine=paysOf(l),hand=inHand(l),quiet=clamp((temper(l,'calm')-54)/24,0,1),s=spring(hand-.1*quiet+.13*mine.hot),by=Object.fromEntries(parts.map(k=>[k,s*(s>0?lifts:sinks)[k]])) as Record<Felt,number>,seen:number[]=[],gave=new Map<string,number>(),b=l.body
 const usual=clamp(100-temper(l,'calm')+heat(l)+l.sour*.12-(l.skill[3]-50)*.25),hot=clamp((usual-50)/22,0,1),cold=clamp((44-usual)/22,0,1)
 // Every horse needs something else. The timid one a course, the careless one a
 // grid, and one that is careful by nature gets worried by too many poles.
 const own:Partial<Record<Felt,number>>={courage:clamp(2.9-temper(l,'bold')/25,.1,2.1),care:clamp(2.4-temper(l,'careful')/32,.15,2),technique:1-.45*mine.quick-.35*quiet+.25*mine.slow,strength:1+.5*mine.heavy+.3*quiet,stamina:1+.5*mine.heavy+.3*quiet}
 const add=(what:string,k:Felt,n:number)=>{by[k]+=n;gave.set(what,(gave.get(what)??0)+(k==='heat'?n*(cold-hot)*.8:n))}
 // The same thing twice in a week does not count twice. The quick horse is bored
 // by it, and the slow one has only then understood it.
 const twice=[1,.45+.5*mine.slow-.35*mine.quick,.2+.3*mine.slow-.3*mine.quick]
 for(let i=0;i<7;i++){
  const k=days[days.length-1-i];if(k===undefined)break
  const again=twice[seen.filter(q=>q===k).length]??0;seen.push(k)
  // A heavy horse needs a day longer until hard work turns into something.
  const late=hard(k)&&mine.heavy>.45?1:0,weary=hard(k)?1+.25*mine.heavy:1,pieces=k===6&&mine.timid>0&&!days.slice(Math.max(0,days.length-4-i),days.length-1-i).includes(4)
  for(const [f,v] of Object.entries(work[k].felt) as [Felt,readonly number[]][]){
   const n=v[Math.max(0,i-late)];if(!n)continue
   // A course that came out of nowhere has frightened the timid one.
   add(work[k].key,f,f==='courage'&&pieces?-.9*n*mine.timid:f==='courage'&&k===6?n*again*(own.courage??1)*(1+.7*mine.timid):n*(n<0&&f!=='heat'?weary:again*(own[f]??1)))
  }
 }
 gave.set('spring',s*(s>0?5:9))
 // A week without a rider, and horse and rider have to find each other again.
 const last=[...days].reverse().findIndex(k=>work[k].load>=25&&k!==7),ridden=days.slice(-7).filter(k=>work[k].load>=25&&k!==7).length,rust=last<0?1:Math.max(clamp((last-2)/3,0,1),days.length<7?0:clamp((4-ridden)/4,0,1)*.85)
 // Who is timid wants to have seen a course in the week, and who is quick wants
 // to have seen something new.
 if(days.length>6){
  const near=days.slice(-7);if(mine.timid&&!near.includes(6)&&!near.includes(round))add('unseen','courage',-4*mine.timid)
  const rode=near.filter(k=>k>1&&k!==9),kinds=new Set(rode).size;if(mine.quick&&rode.length>2&&kinds!==3)for(const f of ['rideable','care'] as const)add('change',f,(Math.min(5,kinds)-3)*1.5*mine.quick)
 }
 if(rust){add('rust','rideable',-4*rust);add('rust','technique',-2.5*rust);add('rust','supple',-2.5*rust);add('rust','care',-1.5*rust);add('rust','heat',4*rust)}
 // Legs that are not quite cold, a head that is not quite glad, and weeks that
 // were too many: each is felt long before anybody would call the vet.
 if(b.legs<88){const n=Math.min(28,88-b.legs)*.05;add('legs','strength',-n);add('legs','supple',-n);add('legs','care',-n*.6)}
 {const n=stale(l,at)*1.5;if(n){add('weeks','strength',-n);add('weeks','stamina',-n);add('weeks','rideable',-n*.6);add('weeks','courage',-n*.4)}}
 if(l.sour>12){const n=(l.sour-12)*.075;add('mood','courage',-n);add('mood','rideable',-n);add('mood','strength',-n*.5)}
 // What the groom has seen this week is felt in the saddle too.
 for(const [k] of l.signs??[])for(const [f,v] of Object.entries(troubleOf(k)?.felt??{}) as [Felt,number][])add('sign',f,v)
 // Nobody rides well in the week after the needle.
 if(at-b.jab<1&&b.jab>0){by.stamina-=2;by.strength-=1.5}
 // Fresh is what a quiet horse needs and too much for a hot one. The one gets
 // its jump from it, the other leaves you out of it.
 by.heat+=Math.max(0,hand-.3)*16
 by.rideable-=by.heat*.85*hot;by.care-=by.heat*.35*hot;by.strength+=by.heat*.8*cold;by.courage+=by.heat*.35*cold
 for(const k of parts)by[k]=Math.round(clamp(by[k],-12,9)*10)/10
 const score=Math.round(clamp(62+(by.strength*1.2+by.supple*.8+by.rideable+by.technique+by.stamina*.8+by.courage+by.care)*1.12-clamp(60-b.legs)*1.2))
 const [fit]=formOf(l),sore=!!(b.hurt&&b.hurt[1]>at)||b.legs<50||(l.signs??[]).some(q=>q[0]==='heat'||q[0]==='short'),wild=clamp(usual+by.heat)>72&&by.heat>3
 const state:State=sore?'sore':hand<-.34?'over':fit<16?'soft':by.strength+by.stamina<-6?'flat':wild||hand>.6?'fresh':rust>.6?'rusty':score>=75?'right':'fair'
 // The three things that say most, the ones that agree with the state first.
 const well=score>=66,why=[...gave].filter(q=>Math.abs(q[1])>=1.2).sort((a,b)=>Number((b[1]>0)===well)-Number((a[1]>0)===well)||Math.abs(b[1])-Math.abs(a[1])).slice(0,3).map(([k,n])=>[k,n>0] as [string,boolean])
 return {state,score,by,why}
}
// Fair is a wide word. Its lower half has a sentence of its own.
const stateOf=(r:Ready):State=>r.state==='fair'&&r.score<63?'dull':r.state
export const sayReady=(r:Ready,name:string,turn=0):string=>{const k=stateOf(r),all=[states[k],...(others[k]??[])];return all[Math.abs(turn)%all.length](name)}
export const sayToday=(r:Ready,name:string):string=>mornings[stateOf(r)](name)
export const sayWhy=(r:Ready,name:string):string[]=>r.why.map(([k,good])=>whys[k][good?0:1](name))

// How fresh the career may call it. Its week gives back so many points whatever
// was done in it, and this takes the rest away again: a horse with nothing in
// hand starts tired, and with it the riding of revision 21, which knows nothing
// else of a horse, feels the week. In balance and rested it costs nothing.
export const freshest=(l:Life)=>Math.round(clamp(line([[-.9,30],[-.55,52],[-.34,72],[-.16,92],[-.05,100],[1,100]],inHand(l))-clamp(58-l.body.legs)*.5,20,100))

// What the ride reads on that day. `settled` in record.ts says what the horse
// can do, and this adds how it is today.
const whole=(n:number)=>Math.round(clamp(n))
export function tuned(r:HorseRecord,l:Life,at:Moment):HorseRecord{
 const {by}=readiness(l,at),t=r.traits,g=r.training
 return {...r,traits:{...t,care:whole(t.care+by.care),courage:whole(t.courage+by.courage),temper:whole(t.temper+by.heat),stamina:whole(t.stamina+by.stamina)},
  training:{strength:whole(g.strength+by.strength),suppleness:whole(g.suppleness+by.supple),rideability:whole(g.rideability+by.rideable),technique:whole(g.technique+by.technique)}}
}

// --- Choosing a week ---------------------------------------------------------------------
// The plan that stands on the door. A plan of your own lasts until you choose
// another one, or press one of the three plans on the page of the week.
export const planFor=(l:Life,plan:number):Seven=>l.own===clamp(plan,0,2)?[...l.plan] as Seven:[...presets[clamp(plan,0,2)]] as Seven
// A horse that comes back from the field is not put to a full week at once. The
// groom knows that without being told. Somebody with a plan of his own does not.
export const eased=(l:Life,days:Seven,plan:number):Seven=>l.own!==undefined||formOf(l)[0]>=23||nearest(days)===0?days:plan===2?[0,2,8,0,4,8,0]:[0,2,8,0,2,8,0]
// Which of the three it comes closest to, for the page that knows only those.
export const nearest=(days:readonly number[])=>days.filter(k=>k===4||k===6).length>1?2:days.filter(k=>k>1&&k!==9).length<2?0:1
export function write7(l:Life,days:Seven):[life:Life,plan:number]{const plan=nearest(days);return [{...l,plan:[...days] as Life['plan'],own:plan},plan]}
// What the trainer would write on the board: tries every week he knows on this
// horse, in his head, and takes the best.
export function advise(l:Life,at:Moment,aim:'build'|'show'|'rest'='build'):{key:string,days:Seven,ready:Ready}{
 const poor=l.body.legs<66||inHand(l)<-.3,list=boards.filter(q=>poor?q.for==='rest'||aim==='show'&&q.key==='light':q.for===aim&&q.key!=='light')
 let best:{key:string,days:Seven,ready:Ready}|undefined,mark=-1e9
 // What lags behind most is worth most. A week that leaves it empty is paid for
 // with the next one, which has to be a week of rest.
 const top=within(l,at),lag=l.skill.map((v,i)=>clamp((top[i]-v)/9,.25,2)*[1.3,.7,.8,.8,1.2,.7][i])
 for(const q of list){
  const next=train(l,q.days,at),ready=readiness(next,at+1),n=aim==='show'?ready.score+(next.body.legs-90)*.3-Math.max(0,next.sour-12)*.2:next.skill.reduce((n,v,i)=>n+(v-l.skill[i])*lag[i],0)*12+(next.body.legs-90)*.12-Math.max(0,next.sour-8)*.12-Math.max(0,-.24-inHand(next))*60-Math.max(0,stale(next,at+1)-.35)*9
  if(n>mark){best={key:q.key,days:[...q.days] as Seven,ready};mark=n}
 }
 return best!
}

// --- What a week did -----------------------------------------------------------------------
// Ten numbers: the six skills, legs, mood, trust and weight. A week is counted
// from where the last one ended, so what you did with it on the days between,
// and what it learned at a show, is in it as well.
export const marks=(l:Life):number[]=>[...l.skill,l.body.legs,100-l.sour,l.trust,l.body.weight].map(two)
export function noted(l:Life,was:Life,asked:readonly number[],away:boolean,at:Moment):Life{
 const stood=marks(l),from=was.last?.[4]??marks(was);l.last=[at,asked.map(letter).join(''),Number(away),stood.map((n,i)=>two(n-from[i])||0),stood];return l
}
export const daysOf=(s:string)=>[...s].map(c=>parseInt(c,36)).map(k=>work[k]?k:0)
