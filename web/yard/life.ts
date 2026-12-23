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
export const tempers=['calm','bold','friendly','quick'] as const        // the other ends: hot, careful, proud, slow
export const skills=['strength','stamina','supple','rideable','technique','courage'] as const
export type Temper=(typeof tempers)[number]
export type Skill=(typeof skills)[number]
export type Four=[number,number,number,number]
export type Six=[number,number,number,number,number,number]
export type Seven=[number,number,number,number,number,number,number]

// Something a horse has met and not forgotten: a thing from content/yard/things,
// how it feels about it from -100 to 100, and when that last changed.
export type Memory=[thing:string,feeling:number,at:Moment]
// A line of the diary: when, which sentence, and what goes into it.
export type Entry=[at:Moment,what:string,...with:(string|number)[]]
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
 frame:number,stride:number       // which of the six shapes, which of the three strides
 size:number                      // centimetres at the withers when grown
 nature:Four                      // the character it was born with, which its foals inherit
 drift:Four                       // what life has made of it, at most 20 either way
 likes:[string,string,string],fears:[string,string,string]
 known:number                     // bits: likes 0-2, fears 3-5, tempers 6-9. What the player has found out
 trust:number                     // in you. 50 is a horse that does its job for anyone
 sour:number                      // grows in a box and goes in a field
 skill:Six,cap:Six                // where it stands and how far it can come
 plan:Seven                       // one kind of work for each day, from content/yard/work
 feed:[hay:number,oats:number,balancer:number]
 field:number                     // 0 stays in, 1 out by day, 2 lives out
 body:Body
 bonds:Record<number,number>      // other horses of the yard by number, -100 to 100
 memory:Memory[]
 diary:Entry[]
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
const kept=new Set(['born','named','bought','backed','first','clear','won','fell','foaled','ill','well','friend','retired'])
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

// What the ride reads. Neutral for a horse without a life, so that old rides
// stay what they were. Riding decides what each of them does.
export type Mind={trust:number,calm:number,bold:number,careful:number,quick:number,strength:number,stamina:number,supple:number,rideable:number,technique:number,courage:number,sour:number,shy:[thing:string,feeling:number][]}
export const plain:Mind={trust:50,calm:50,bold:50,careful:50,quick:50,strength:50,stamina:50,supple:50,rideable:50,technique:50,courage:50,sour:0,shy:[]}
export function mindOf(l:Life|undefined,at:Moment):Mind{
 if(!l)return plain
 const t=(k:Temper)=>temper(l,k),[strength,stamina,supple,rideable,technique,courage]=l.skill
 // Oats without work make any horse hotter.
 const fed=clamp(t('calm')-heat(l))
 const things=new Set([...l.likes,...l.fears,...l.memory.map(m=>m[0])])
 return {trust:l.trust,calm:fed,bold:t('bold'),careful:clamp(100-t('bold')*.6-20+technique*.2),quick:t('quick'),strength,stamina,supple,rideable,technique,courage,sour:l.sour,
  shy:[...things].map(k=>[k,Math.round(feeling(l,k,at))] as [string,number]).filter(q=>Math.abs(q[1])>=15)}
}
// Oats that the week does not use up.
export const heat=(l:Life)=>clamp((l.feed[1]-1.2*l.plan.filter(d=>d>1).length)*6,0,30)

// --- The save --------------------------------------------------------------
const num=(n:unknown,a:number,b:number)=>typeof n==='number'&&Number.isFinite(n)&&n>=a&&n<=b
const word=(s:unknown,max=48)=>typeof s==='string'&&s.length<=max&&!/[<>&"\0]/.test(s)
const row=(v:unknown,n:number,a:number,b:number)=>Array.isArray(v)&&v.length===n&&v.every(q=>num(q,a,b))
const words=(v:unknown,n:number)=>Array.isArray(v)&&v.length===n&&v.every(q=>word(q))
export function sound(l:unknown):l is Life{
 if(!l||typeof l!=='object')return false
 const q=l as Life,b=q.body
 return q.v===1&&num(q.seed,-1e12,1e12)&&[0,1,2].includes(q.sex)&&num(q.born,-52*40,52*400)&&word(q.sire)&&word(q.dam)&&word(q.genes,80)&&word(q.face)&&words(q.legs,4)
  &&num(q.frame,0,5)&&num(q.stride,0,2)&&num(q.size,90,200)&&row(q.nature,4,0,100)&&row(q.drift,4,-20,20)&&words(q.likes,3)&&words(q.fears,3)&&num(q.known,0,1023)
  &&num(q.trust,0,100)&&num(q.sour,0,100)&&row(q.skill,6,0,100)&&row(q.cap,6,0,100)&&row(q.plan,7,0,30)&&row(q.feed,3,0,20)&&num(q.field,0,2)
  &&!!b&&num(b.weight,0,100)&&num(b.shine,0,100)&&num(b.dirt,0,100)&&num(b.legs,0,100)&&[b.shod,b.teeth,b.jab].every(n=>num(n,-52*40,52*400))
  &&(b.hurt===undefined||Array.isArray(b.hurt)&&word(b.hurt[0])&&num(b.hurt[1],-1e5,1e5)&&num(b.hurt[2],-1,3))
  &&!!q.bonds&&typeof q.bonds==='object'&&Object.values(q.bonds).every(n=>num(n,-100,100))
  &&Array.isArray(q.memory)&&q.memory.length<=16&&q.memory.every(m=>Array.isArray(m)&&word(m[0])&&num(m[1],-100,100)&&num(m[2],-52*40,52*400))
  &&Array.isArray(q.diary)&&q.diary.length<=200&&q.diary.every(e=>Array.isArray(e)&&num(e[0],-52*40,52*400)&&word(e[1])&&e.slice(2).every(a=>typeof a==='number'?Number.isFinite(a):word(a)))
}
