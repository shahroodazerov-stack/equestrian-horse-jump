// Who is riding for whom just now? A ride that belongs to a game of its own, and to nobody's
// career or list: the rounds of two on one computer (web/interface/duel-page.ts) and the final on
// four horses (web/four/). Whoever starts such rides says here once what they are. The ride, the
// strap and the page after it ask here and know none of them by name.
import type {Course} from '../../content/courses'
import type {Two} from '../interface/duel-page'
import type {Line} from '../show'
import type {Ride} from '../vault'
export type Match={
 course():Course|undefined                      // the very course that is ridden for it
 rider():{name:string,team:string,bib:number}
 title():string
 rule?():string                                 // the first line on the name card, if not that of every class
 others():Line[]                                // who has been round already, on this course and in this round
 ridden(r:Ride):void
 words():Two
 decides?():{fact:string,also:string}|undefined // in large letters on the card, when this round decides
 // Where he starts, for the two at the microphone. Without it they have no words for this ride.
 start?():{pos:number,of:number}
 // The player is back in the main menu.
 drop():void
}
const all:Match[]=[]
export const match=(m:Match)=>{all.push(m)}
export const matchOf=(c:Course)=>all.find(m=>m.course()===c)
export const dropMatches=()=>{for(const m of all)m.drop()}
