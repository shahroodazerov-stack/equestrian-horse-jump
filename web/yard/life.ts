// What a horse is beyond its results: its blood, its character, how it is kept
// and what it remembers. Plain data in the save and plain functions on it. A
// life that is missing or damaged is drawn again from the horse it belongs to,
// so no save can fail because of it.
import {dice,type Dice} from '../../content/people'

// A moment is a week, counted as in the world ranking: 52 to the season.
export type Moment=number
export const moment=(season:number,week:number):Moment=>season*52+week
export const seasonOf=(at:Moment)=>Math.floor(at/52),weekOf=(at:Moment)=>at-52*Math.floor(at/52)

// All scales run from 0 to 100. On those of character and training 50 is the
// horse of every ride before there was a yard, and changes nothing.
// The other ends are hot, timid, careless, proud and slow. Bold and careful are
// two things: the best horses are both.
export const tempers=['calm','bold','careful','friendly','quick'] as const
export const skills=['strength','stamina','supple','rideable','technique','courage'] as const
export type Temper=(typeof tempers)[number]
export type Skill=(typeof skills)[number]
export type Five=[number,number,number,number,number]
export type Six=[number,number,number,number,number,number]
export type Seven=[number,number,number,number,number,number,number]

// Something a horse has met and not forgotten: a thing from content/yard/things,
// how it feels about it from -100 to 100, and when that last changed.
export type Memory=[thing:string,feeling:number,at:Moment]
// A line of the diary: when, which sentence, and what goes into it.
export type Entry=[at:Moment,what:string,...more:(string|number)[]]
export type Body={
 weight:number        // 50 is right, below 30 the ribs show, above 70 the crest is hard
 shine:number         // bloom of the coat
 dirt:number          // what the brush will find
 legs:number          // 100 cold and tight. Heat can be felt below 60, and below 35 the horse is lame
 shod:Moment          // the last visit of the farrier
 teeth:Moment
 jab:Moment
 hurt?:[what:string,until:Moment,leg:number]
}
export type Life={
 v:1
 seed:number                      // whatever is not stored here is drawn from it
 sex:0|1|2                        // mare, gelding, stallion, as in the career
 born:Moment
 sire:string,dam:string           // keys of the stud book, or '' where the papers are lost
 genes:string                     // written by web/yard/genes
 face:string,legs:[string,string,string,string]
 frame:number                     // which of the six shapes
 stride:number                    // natural length of the canter, 0 short to 100 long
 size:number                      // centimetres at the withers when grown
 nature:Five                      // the character it was born with, which its foals inherit
 drift:Five                       // what life has made of it, at most 20 either way
 likes:[string,string,string],fears:[string,string,string]
 known:number                     // bits: likes 0-2, fears 3-5, tempers 6-10. What the player has found out
 trust:number                     // in you. 50 is a horse that does its job for anyone
 sour:number                      // grows in a box and goes in a field
 skill:Six,cap:Six                // where it stands and how far it can come
 plan:Seven                       // one kind of work for each day, from content/yard/work
 feed:[hay:number,oats:number,balancer:number]  // a day, in armfuls and scoops: up to 4, 5 and 3
 field:number                     // 0 stays in, 1 out by day, 2 lives out
 body:Body
 bonds:Record<number,number>      // other horses of the yard by number, -100 to 100
 memory:Memory[]
 diary:Entry[]
 did?:[at:Moment,deeds:number]    // what you have done with it this week: 1 groomed, 2 fed, 4 led out, 8 ridden at home, 16 looked in on at night
 fed?:string[]                    // treats it has been offered
 form?:[fit:number,tired:number,used:number,days:string]  // from web/yard/training: two curves, what the legs are used to, the last fourteen days
 deep?:number                     // from web/yard/training: what the hard weeks have left in it
 own?:number                      // the plan is your own, written while the career stood on this one of its three
 last?:[at:Moment,asked:string,away:number,by:number[],stood:number[]]  // the last week, from web/yard/training: seven days as they were asked for, what changed, and where it stood at the end. See `marks`
 eve?:[at:Moment,day:number,find:number,leg:number,care:number,you:0|1|2]  // from web/yard/evening: the last evening at a show, and what was done
 met?:[kind:'clip'|'loose'|'snow',at:Moment,how:number][]  // from web/yard/happens: what a week at home brought, and how it went
 clip?:[style:number,at:Moment]   // from web/yard/happens: 1 blanket, 2 hunter, 3 trace, and when the coat came off
 signs?:[what:string,since:Moment,leg:number,choice?:number][]  // from web/yard/health: what can be seen, and what you said about it
}

export const clamp=(n:number,a=0,b=100)=>Math.min(b,Math.max(a,n))
export const tenth=(n:number)=>Math.round(n*10)/10
// Horses share a birthday: the first day of the year.
export const ageOf=(l:Life,at:Moment)=>seasonOf(at)-seasonOf(l.born)
export const weeksOld=(l:Life,at:Moment)=>at-l.born
// A repeatable stream of numbers for one question about one horse.
export const drawn=(l:{seed:number},...about:(string|number)[]):Dice=>dice(l.seed,...about)
export const temper=(l:Life,k:Temper)=>{const i=tempers.indexOf(k);return clamp(l.nature[i]+l.drift[i])}
export const skill=(l:Life,k:Skill)=>l.skill[skills.indexOf(k)]
export const knows=(l:Life,bit:number)=>!!(l.known>>bit&1)

// The last sixty lines, and every line that is worth keeping for good.
const kept=new Set(['grew','mended','easy','covered','moved','born','stood','learned','named','bought','backed','first','clear','won','fell','foaled','ill','friend','retired','lay','slept','snow'])
export function write(l:Life,at:Moment,what:string,...with_:(string|number)[]){
 l.diary.push([at,what,...with_])
 for(let i=0,over=l.diary.length-60;i<l.diary.length&&over>0;)if(kept.has(l.diary[i][1]))i++;else{l.diary.splice(i,1);over--}
 if(l.diary.length>160)l.diary.splice(1,l.diary.length-160)
 return l
}

// How a horse stands towards a thing: what it was born with and what it has
// seen since. Bad days fade slower than good ones.
export function feeling(l:Life,thing:string,at:Moment){
 const born=l.fears.includes(thing)?-55:l.likes.includes(thing)?55:0,m=l.memory.find(q=>q[0]===thing)
 if(!m)return born
 const fade=Math.exp(-Math.max(0,at-m[2])/(m[1]<0?140:80))
 return clamp(born+m[1]*fade,-100,100)
}
export function remember(l:Life,thing:string,by:number,at:Moment){
 const m=l.memory.find(q=>q[0]===thing)
 if(m){const fade=Math.exp(-Math.max(0,at-m[2])/(m[1]<0?140:80));m[1]=Math.round(clamp(m[1]*fade+by,-100,100));m[2]=at}
 else l.memory.push([thing,Math.round(clamp(by,-100,100)),at])
 // The faintest go first.
 if(l.memory.length>16){l.memory.sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));l.memory.length=16}
 return l
}

// The simulation knows three strides: even, long and short.
export const buildOf=(l:Life)=>l.stride>66?1:l.stride<34?2:0

// What the ride reads, whole numbers, 50 a decent national horse and 90 a
// championship horse. Everything the yard does for a horse ends here, because
// only this is felt in the saddle. Power and scope are what it was born with,
// and the training beside them says how much of it has been woken.
export type Traits={power:number,scope:number,care:number,courage:number,temper:number,stamina:number,stride:number,trust:number}
const shares:Record<'power'|'scope'|'care'|'courage'|'stamina',Partial<Record<Skill|Temper,number>>>={
 power:{strength:.80,technique:.20},
 scope:{strength:.35,supple:.35,technique:.30},
 care:{careful:.65,technique:.35},
 courage:{courage:.60,bold:.40},
 stamina:{stamina:1}
}
export function traitsOf(l:Life,at:Moment):Traits{
 const of=(k:string)=>(tempers as readonly string[]).includes(k)?temper(l,k as Temper):skill(l,k as Skill)
 const mixed=(k:keyof typeof shares)=>Object.entries(shares[k]).reduce((n,[q,w])=>n+w*of(q),0),whole=(n:number)=>Math.round(clamp(n))
 const sore=clamp(60-l.body.legs)*.5+(l.body.hurt&&l.body.hurt[1]>at?20:0),flat=clamp(Math.abs(l.body.weight-50)-12)*.4
 return {power:whole(mixed('power')-sore-flat),scope:whole(mixed('scope')-sore),care:whole(mixed('care')),courage:whole(mixed('courage')+(l.trust-50)*.2-l.sour*.15-sore*.5),
  temper:whole(100-temper(l,'calm')+heat(l)+l.sour*.12-(skill(l,'rideable')-50)*.25),stamina:whole(mixed('stamina')-flat+(Math.min(l.feed[1],4)-2)*2),stride:whole(l.stride),trust:whole(l.trust-l.sour*.25)}
}
// What it looks at twice, and what it goes past with its ears up.
export const shyOf=(l:Life,at:Moment)=>[...new Set([...l.likes,...l.fears,...l.memory.map(m=>m[0])])].map(k=>[k,Math.round(feeling(l,k,at))] as [thing:string,feeling:number]).filter(q=>Math.abs(q[1])>=15)
// Days of the week with work in them. A day off in the box, 9, is none.
export const worked=(l:Pick<Life,'plan'>)=>l.plan.filter(d=>d>1&&d!==9).length
// Oats that the week does not use up.
export const heat=(l:Life)=>tenth(clamp((l.feed[1]-.6-.55*worked(l))*7,0,30))

// --- The save --------------------------------------------------------------
const soundMet=(m:unknown,c:unknown)=>(m===undefined||Array.isArray(m)&&m.length<=6&&m.every(q=>Array.isArray(q)&&q.length===3&&['clip','loose','snow'].includes(q[0])&&num(q[1],-52*40,52*400)&&num(q[2],0,1)))
 &&(c===undefined||Array.isArray(c)&&c.length===2&&[1,2,3].includes(c[0] as number)&&num(c[1],-52*40,52*400))
const num=(n:unknown,a:number,b:number)=>typeof n==='number'&&Number.isFinite(n)&&n>=a&&n<=b
const word=(s:unknown,max=48)=>typeof s==='string'&&s.length<=max&&!/[<>&"\0]/.test(s)
const row=(v:unknown,n:number,a:number,b:number)=>Array.isArray(v)&&v.length===n&&v.every(q=>num(q,a,b))
const words=(v:unknown,n:number)=>Array.isArray(v)&&v.length===n&&v.every(q=>word(q))
export function sound(l:unknown):l is Life{
 if(!l||typeof l!=='object')return false
 const q=l as Life,b=q.body
 return q.v===1&&num(q.seed,-1e12,1e12)&&[0,1,2].includes(q.sex)&&num(q.born,-52*40,52*400)&&word(q.sire)&&word(q.dam)&&word(q.genes,80)&&word(q.face)&&words(q.legs,4)
  &&num(q.frame,0,5)&&num(q.stride,0,100)&&num(q.size,90,200)&&row(q.nature,5,0,100)&&row(q.drift,5,-20,20)&&words(q.likes,3)&&words(q.fears,3)&&num(q.known,0,2047)
  &&num(q.trust,0,100)&&num(q.sour,0,100)&&row(q.skill,6,0,100)&&row(q.cap,6,0,100)&&row(q.plan,7,0,30)&&row(q.feed,3,0,20)&&num(q.field,0,2)
  &&!!b&&num(b.weight,0,100)&&num(b.shine,0,100)&&num(b.dirt,0,100)&&num(b.legs,0,100)&&[b.shod,b.teeth,b.jab].every(n=>num(n,-52*40,52*400))
  &&(b.hurt===undefined||Array.isArray(b.hurt)&&word(b.hurt[0])&&num(b.hurt[1],-1e5,1e5)&&num(b.hurt[2],-1,3))
  &&!!q.bonds&&typeof q.bonds==='object'&&Object.values(q.bonds).every(n=>num(n,-100,100))
  &&Array.isArray(q.memory)&&q.memory.length<=16&&q.memory.every(m=>Array.isArray(m)&&word(m[0])&&num(m[1],-100,100)&&num(m[2],-52*40,52*400))
  &&Array.isArray(q.diary)&&q.diary.length<=200&&q.diary.every(e=>Array.isArray(e)&&num(e[0],-52*40,52*400)&&word(e[1])&&e.slice(2).every(a=>typeof a==='number'?Number.isFinite(a):word(a)))
  &&(q.did===undefined||Array.isArray(q.did)&&q.did.length===2&&num(q.did[0],-52*40,52*400)&&num(q.did[1],0,31))&&(q.fed===undefined||Array.isArray(q.fed)&&q.fed.length<=12&&q.fed.every(k=>word(k)))
  &&(q.form===undefined||Array.isArray(q.form)&&q.form.length===4&&q.form.slice(0,3).every(n=>num(n,0,400))&&word(q.form[3],14))&&(q.deep===undefined||num(q.deep,0,400))&&(q.own===undefined||num(q.own,0,2))&&(q.last===undefined||Array.isArray(q.last)&&q.last.length===5&&num(q.last[0],-52*40,52*400)&&word(q.last[1],7)&&num(q.last[2],0,1)&&row(q.last[3],10,-100,100)&&row(q.last[4],10,0,100))
  &&soundMet(q.met,q.clip)&&(q.eve===undefined||row(q.eve,6,-52*40,52*400)&&num(q.eve[2],0,3)&&num(q.eve[3],0,3)&&num(q.eve[4],0,2)&&num(q.eve[5],0,1))
  &&(q.signs===undefined||Array.isArray(q.signs)&&q.signs.length<=4&&q.signs.every(g=>Array.isArray(g)&&word(g[0])&&num(g[1],-52*40,52*400)&&num(g[2],-1,3)&&(g[3]===undefined||num(g[3],0,2))))
}
