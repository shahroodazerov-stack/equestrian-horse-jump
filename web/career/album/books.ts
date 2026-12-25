// When there is an album: in the winter before anything else, and on the day a horse is sold
// or goes to the field. The pages of the career ask here and know nothing else about it.
import {tr} from '../../../content/text'
import type * as Career from '../../career'
import * as K from '../../career'
import {rival} from '../rival'
import type {Memory,Trade} from '../facts'
import {trades} from '../memory'
import {all,urlOf} from '../photos/store'
import {yearOver} from '../photos/sale'
import {farewell,yearLeaves,type Leaf} from './choose'
import {album} from './page'
import type {Book} from './words'
import {wanted} from '../way/rules'

type Host={life():Career.Career,memory():Memory,page(name:string,back?:string):void,toast(text:string):void}
const parted=(m:Memory)=>trades(m).filter(t=>t.what==='sold'||t.what==='retired'),key=(t:Trade)=>t.at+'/'+t.h
export function albums(h:Host){
 const book=album(h),seen=new Set<string>();let year:Leaf[]=[],owed:Leaf[][]=[]
 const ofYear=(c:Career.Career)=>c.state!.seed+'/'+(c.season-1),prints=()=>all(h.life()).filter(p=>urlOf(p))
 const about=(season:number):Book=>{
  const c=h.life(),y=c.state!,q=rival(c)
  return {memory:h.memory(),name:y.name,season,nameOf:id=>K.nameOf(y,id),book:s=>y.books.find(b=>b.s===s),...(q?{rival:{name:q.name,you:q.you,they:q.they}}:{})}
 }
 const part=(gone:Leaf[][],season:number,then:()=>void):void=>{
  const l=gone.shift();if(!l){then();return}
  const name=h.memory().horses[l[0].h!].name;book.open({leaves:l,book:{...about(season),horse:name},file:name,then:()=>part(gone,season,then)})
 }
 return {
  act:book.act,
  // True where the book is shown now, and `then` comes when it is closed. It opens by
  // itself once, and again when somebody asks for it.
  year(then:()=>void,again=false):boolean{
   const c=h.life(),season=c.season-1,id=ofYear(c);if(seen.has(id)&&!again)return false
   seen.add(id);year=yearLeaves(h.memory(),season,prints())
   if(!year.length){const l=owed;owed=[];if(l.length)part(l,season,then);return !!l.length}
   const o=about(season);book.open({leaves:year,book:o,file:tr`${o.name}, season ${season}`,then:()=>{const l=owed;owed=[];part(l,season,then)}});return true
  },
  // The new year begins: what lies on none of its pages, and in no film of ../way,
  // leaves the drawer.
  over(){yearOver(h.life(),[...year.flatMap(d=>d.print?[d.print.id]:[]),...wanted(h.memory(),prints(),h.life().season*52-1)]);year=[]},
  stock:()=>new Set(parted(h.memory()).map(key)),
  // The horses that left since then, one after the other, and then the page that was meant.
  // One that has gone before the book of the year was opened waits until that is closed.
  left(before:Set<string>,then:()=>void){
   const c=h.life(),gone=parted(h.memory()).filter(t=>!before.has(key(t))).map(t=>farewell(h.memory(),t.h,prints())).filter(l=>l.length)
   if(!gone.length)return
   if(c.state!.review===1&&!seen.has(ofYear(c)))owed=gone;else if(!book.on)part(gone,c.season,then)
  }
 }
}
