// Who stands in the yard. With a career these are its own horses, and what is
// done with them is saved. Without one the six of the single rides stand here,
// each with a life of its own that lasts until the game is closed.
import type {Register} from '../pedigree'
import {homebred} from '../growth'
import {sound} from '../life'
import {shelfOf} from '../shelf'
import {wornBy} from '../record'
import {horseOf,type Horse} from '../../../content/wardrobe'
import {six} from '../../../content/yard/stallions'
import {places,showOf} from '../../../content/season-plan'
import type {Career} from '../../career'
import {wardrobe} from '../../wardrobe'
import {moment,seasonOf,type Life,type Moment} from '../life'
import {seedOf} from '../habits-kept'
import {noteOn} from '../../../content/yard/box'
import {mannerOf} from '../manner'
import type {Manner} from '../hands'
import {papersOf} from '../foal'
import {keep,lifeOf,type Kept} from '../record'
import {buildOf,builds,type Build} from '../../horse/build'
import {recordOf} from '../../../content/horse'
import {habitsOf,type Habits} from '../habits'

export type Stall={horse:Kept,seed:number,away?:string,own?:Register}
export type Stalls={saved:boolean,at:Moment,list:Stall[]}
const sexes=[0,1,0,0,1,1],year=moment(1,20)
let guests:Stall[]|undefined
// Whose box it is that one stands in front of, and on which day. The wardrobe asks.
export const front:{horse?:Kept,at:Moment}={at:year}
export function stalls(career?:Career):Stalls{const all=row(career);front.at=all.at;return all}
function row(career?:Career):Stalls{
 const y=career?.state
 if(career&&y?.horses.length){
  const gone=y.visit?places[showOf(y.visit.season,y.visit.show)?.place??'']?.city??'':''
  return {saved:true,at:moment(career.season,y.week),list:y.horses.map(h=>({horse:h,seed:y.seed,own:shelfOf(y).names,...(y.visit?.horses.includes(h.id)?{away:gone}:{})}))}
 }
 guests??=six.map((q,look)=>({seed:4177+look*31,horse:{id:0,name:q.name,look,sex:sexes[look],age:9,grade:140,scope:160,rides:12,clear:5,fit:70}}))
 // The wardrobe may have given one of them another name.
 for(const g of guests)g.horse.name=horseOf(wardrobe(),g.horse.look).name
 return {saved:false,at:year,list:guests}
}
export const lifeIn=(s:Stall,at:Moment)=>lifeOf(s,s.horse,at)
export const store=(s:Stall,l:Life,at:Moment)=>{keep(s,s.horse,l,at)}
// The slate of a box is read out here, so this is the horse one stands before.
export const papersIn=(s:Stall,at:Moment)=>{front.horse=s.horse;return papersOf(s.seed,Math.max(1,seasonOf(at)),s.own)}
// At home nobody is plaited, and nobody wears a bonnet.
export function dressed(h:Kept,at=front.at):Horse{const w=wornBy(h,at);return {...w,mane:w.mane==='hogged'?w.mane:'long',bonnet:'none'}}
// A horse that was bred here, or came as a youngster, has the coat it was born
// with. The wardrobe dresses it and does not paint it.
export type Born=Pick<Horse,'name'|'coat'|'face'|'legs'>
export const bornWith=(h:Kept|undefined,at:Moment):Born|undefined=>{const l=h?.record?.life;if(!h||!sound(l)||!homebred(l))return;const {coat,face,legs}=wornBy(h,at);return {name:h.name,coat,face,legs}}
// Who has just come home from the ring, what there is to say of it, and how warm he is.
export const home:{horse?:Kept,line:string,warm:number,since:number}={line:'',warm:0,since:0}
export const warmOf=(h:Kept)=>home.horse===h?home.warm*Math.exp((home.since-Date.now())/4e5):0
export type Mood={manner:Manner,seed:number,lively:number}
export function moodOf(l:Life,at:Moment):Mood{const manner=mannerOf(l,at);return {manner,seed:seedOf(l),lively:manner.lively}}
// What stands under the name: the note of the groom, if there is one.
export const firstLine=(all:Stalls,i:number,_worked=false):string=>all.list[i].away?'':noteOn(lifeIn(all.list[i],all.at),all.at)
// Whoever else stands in the yard: your own horses first, the next boxes before
// the far ones. If there are too few, the other doors belong to somebody else.
export type Beside={look:Horse,mood:Mood,body?:Readonly<Build>,habit?:Readonly<Habits>}
// What it looks like without its coat. The horses of the single rides have the
// body that they are ridden with, all others the one they were born with and what
// food, work and years have made of it.
export const bodyIn=(s:Stall,saved:boolean):Readonly<Build>=>saved?buildOf(s.horse.record??recordOf(s.horse,s.seed)):builds[s.horse.look%builds.length]
const strangers=six.map((q,look)=>({name:q.name,look}))
const lodgers=new Map<number,Beside>()
export function besides(all:Stalls,i:number,looks:(s:Stall)=>Horse,most=2):Beside[]{
 const n=all.list.length,out:Beside[]=[]
 for(let k=1;k<n&&out.length<most;k++){const s=all.list[(i+k)%n];if(!s.away)out.push({look:looks(s),mood:moodOf(lifeIn(s,all.at),all.at),body:bodyIn(s,all.saved),habit:all.saved?habitsOf(s.horse.id):undefined})}
 for(const q of strangers){
  if(out.length>=most)break
  if(all.list.some(s=>s.horse.look===q.look))continue
  let b=lodgers.get(q.look);if(!b){const h={id:0,name:q.name,look:q.look,sex:1,age:9,grade:140,scope:160,rides:12,clear:5,fit:70} as Kept,s={horse:h,seed:6011+q.look*17};b={look:dressed(h),mood:moodOf(lifeIn(s,all.at),all.at),body:bodyIn(s,false)};lodgers.set(q.look,b)}
  out.push(b)
 }
 return out
}
// How much of the day is gone: every deed of this week with every horse. To the
// field and back takes the longest.
export const spent=(all:Stalls)=>all.list.reduce((n,s)=>{const l=s.away?undefined:lifeIn(s,all.at),d=l?.did&&l.did[0]===all.at?l.did[1]:0;return n+(d&1)+(d>>1&1)+6*(d>>2&1)+2*(d>>3&1)},0)
