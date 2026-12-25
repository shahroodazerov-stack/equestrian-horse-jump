// What the three answers mean for somebody who has never heard of them, and the photograph
// that goes with each: wish.ts puts them on the page. Every number is that of today.
import {tr} from '../../../content/text'
import {calendar,places} from '../../../content/season-plan'
import * as K from '../../career'
import {horseAt} from '../../interface/pictures'
import type {Memory} from '../facts'
const nth=(n:number)=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]??'th')
export type Card={src:string,x:number,tell:string}
// Beside the words there is room for most of the photograph, and the horse stands in the middle of that.
const part=.8,venue=(p:string)=>{const g=String(places[p].site);return {src:`./venues/${g}.webp`,x:Math.round(100*Math.max(0,Math.min(1,(horseAt(g)-part/2)/(1-part))))}}

export function cards(c:K.Career,m:Memory,scene:string,own:(c:K.Career,h:K.Horse)=>string|undefined=()=>undefined):Card[]{
 const y=c.state!,h=y.horses.find(q=>!q.owner&&!q.guest)??y.horses[0],aachen=venue('aachen')
 if(scene==='dream'){
  const rank=m.ids.halvard===undefined?0:K.ranks(c).findIndex(q=>q.id===m.ids.halvard)+1
  return [
   {...aachen,tell:tr`The biggest show there is, every July in Germany. Only the first ${K.gates[5]} in the world may start.`},
   // The horse one begins with looks over its door on the first page of the game, and a face says more than a jump.
   {src:h.id===1?'./home-wide.webp':own(c,h)??'./home-wide.webp',x:70,tell:tr`${h.name} can jump ${K.metres(h.grade)} today. At 1.50 m the top rail is as high as your chin.`},
   {src:'./people/halvard-rest.webp',x:50,tell:rank?tr`From Norway, ${nth(rank)} in the world. Finish in front of him three times in one year, and more often than he does.`:tr`From Norway. Finish in front of him three times in one year, and more often than he does.`}]
 }
 const next=[c.season,c.season+1].flatMap(s=>calendar(s).filter(q=>q.legs.includes('championship')&&(s>c.season||q.week>=y.week)))[0],rank=K.rankOf(c),top=!!rank&&rank<=10
 return [
  {...aachen,tell:tr`One Sunday in July, fences of 1.60 m. The winner’s name goes on the wall at the gate and stays there.`},
  {...venue(next?.place??'stockholm'),tell:next?tr`One championship a year. The next is in ${places[next.place].city}, for the four riders your country picks.`:tr`One championship a year, for the four riders your country picks.`},
  {...venue('newyork'),tell:rank?top?tr`Today you are ${nth(rank)} in the world.`:tr`Today you are ${nth(rank)} in the world. The first ten ride wherever they like.`:tr`The first ten in the world ride wherever they like.`}]
}
