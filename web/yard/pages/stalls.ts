// Who stands in the yard. With a career these are its own horses, and what is
// done with them is saved. Without one the six of the single rides stand here,
// each with a life of its own that lasts until the game is closed.
import {horseOf,type Horse} from '../../../content/wardrobe'
import {six} from '../../../content/yard/stallions'
import {places,showOf} from '../../../content/season-plan'
import type {Career} from '../../career'
import {wardrobe} from '../../wardrobe'
import {moment,seasonOf,type Life,type Moment} from '../life'
import {mannerOf} from '../manner'
import type {Manner} from '../hands'
import {papersOf} from '../foal'
import {keep,lifeOf,type Kept} from '../record'

export type Stall={horse:Kept,seed:number,away?:string}
export type Stalls={saved:boolean,at:Moment,list:Stall[]}
const sexes=[0,1,0,0,1,1],year=moment(1,20)
let guests:Stall[]|undefined
export function stalls(career?:Career):Stalls{
 const y=career?.state
 if(career&&y?.horses.length){
  const gone=y.visit?places[showOf(y.visit.season,y.visit.show)?.place??'']?.city??'':''
  return {saved:true,at:moment(career.season,y.week),list:y.horses.map(h=>({horse:h,seed:y.seed,...(y.visit?.horses.includes(h.id)?{away:gone}:{})}))}
 }
 guests??=six.map((q,look)=>({seed:4177+look*31,horse:{id:0,name:q.name,look,sex:sexes[look],age:9,grade:140,scope:160,rides:12,clear:5,fit:70}}))
 // The wardrobe may have given one of them another name.
 for(const g of guests)g.horse.name=horseOf(wardrobe(),g.horse.look).name
 return {saved:false,at:year,list:guests}
}
export const lifeIn=(s:Stall,at:Moment)=>lifeOf(s,s.horse,at)
export const store=(s:Stall,l:Life,at:Moment)=>{keep(s,s.horse,l,at)}
export const papersIn=(s:Stall,at:Moment)=>papersOf(s.seed,Math.max(1,seasonOf(at)))
// At home nobody is plaited, and nobody wears a bonnet.
export function dressed(h:Kept):Horse{const w={...horseOf(wardrobe(),h.look),...h.record?.looks};return {...w,mane:w.mane==='hogged'?w.mane:'long',bonnet:'none'}}
export type Mood={manner:Manner,seed:number,lively:number}
export function moodOf(l:Life,at:Moment):Mood{const manner=mannerOf(l,at);return {manner,seed:Math.abs(l.seed)%997,lively:manner.lively}}
