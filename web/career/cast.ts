// Who of the six is at the show today, and in which mood. For the figures at the gate
// and at the rail, so that a face there says the same as the face on the page.
//
//   cast(c,m)   for a class of the career: {tomek:{look:'worry'},luana:{look:'joy',horse:'Koenji',rode:true}}
//   atHome      for every other ride: the two who are always there
//
// Asked when a class begins and once more after your round. Nothing is kept: it is worked
// out from what is written down, like the warmth of these people.
import type {Look} from '../../content/story/people'
import * as K from '../career'
import {classes,standings} from '../contest'
import {castIds} from '../rivals'
import {riders,type Memory,type Who} from './facts'
import {results,rounds,warmth} from './memory'

// `horse` is the one that a rival rides in this class, `rode` that the round is over.
export type Seen={look:Look,horse?:string,rode?:boolean}
export type Cast=Partial<Record<Who,Seen>>
export const atHome:Cast={tomek:{look:'rest'},hanneke:{look:'rest'}}

const calm=(m:Memory,who:Who,now:number):Look=>{const {n}=warmth(m,who,now);return n>4?'warm':n<-2?'cold':'rest'}
export function cast(c:K.Career,m:Memory):Cast{
 const y=c.state,v=y?.visit;if(!y||!v)return atHome
 const now=K.now(c),l=v.live,out:Cast={}
 // The last thing that happened at this show, on any horse of yours.
 const last=rounds(m,{from:now,to:now}).at(-1),won=results(m,{from:now,to:now}).at(-1),bad=!!last&&(last.end>1||!!last.stops?.length)
 for(const who of ['tomek','hanneke'] as const)out[who]={look:bad||v.fell!==undefined?'worry':won?.pos===1?'joy':calm(m,who,now)}
 if(y.horses.some(h=>h.owner==='philippa'&&v.horses.includes(h.id)))out.philippa={look:won?.pos===1&&m.horses[won.h]?.owner==='philippa'?'joy':calm(m,'philippa',now)}
 const ids=castIds(y.world),live=l&&K.ticket(c),list=live&&K.order(y,live.cls,l,live.stage),mine=list?list.findIndex(q=>!q.id):-1
 for(const who of riders){
  const id=ids[who];if(id===undefined||!v.line.riders.includes(id)&&!l?.rows.some(q=>q.id===id))continue
  const at=list?list.findIndex(q=>q.id===id):-1,rode=at>=0&&at<mine
  // Ahead of the others when it is your turn, or first when the class before was over.
  const lead=live&&l&&K.chase(y,live.cls,l,live.stage)?.id===id,was=v.done.reduce((n,d,i)=>d&&i<v.next?i:n,-1),before=v.done[was],first=!!before&&standings(classes(K.visiting(c)!)[was],before.rows)[0]?.row.id===id
  out[who]={look:lead||!live&&first?'joy':calm(m,who,now),...(at>=0?{horse:list![at].h,rode}:{})}
 }
 return out
}
