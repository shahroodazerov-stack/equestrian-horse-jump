// The loudspeakers while you look down on the arena before the ride: which class this
// is, what is asked in it, and then the ground is quiet again. Once for each class.
import type {Course} from '../../../content/courses'
import type {Situation} from '../situation'
import type {Told} from './announcer'
import {classOf} from './classes'
import type {Call} from './lines'
export type News=[call:Call,told:Told]
export function news(s:Situation,c:Pick<Course,'g'|'limit'|'land'>):News[]{
 // A course in the country is named after its park, and the town says where that is.
 const cls=c.land?undefined:classOf(s.class.name),open:News=['open',{city:s.show.city,cls}]
 // Out in the country the numbers stand on the paper that everybody has.
 if(c.land||!c.limit||s.class.stage==='second')return [open]
 const told={efforts:c.g.filter(g=>g.k&&!g.alt).length,limit:c.limit}
 return s.class.stage==='jumpoff'?[['decider',told]]:s.class.stage==='only'?[open,['single',told]]:[open,['ground',told],['through',{}]]
}
// The picture has a moment for itself first, and there is a rest between two notices.
const first=3,rest=1.1
export class Welcome{
 private heard=new Set<string>();private left:News[]=[];private next=first;private last=0
 constructor(private voice:{say(call:Call,told:Told):unknown,long(call:Call,told:Told):number|undefined,readonly speaking:boolean},private aloud:()=>boolean){}
 // Each picture of the page, with the seconds since it came.
 step(at:number,c:Course,situation:()=>Situation|undefined){
  if(at<this.last){this.left=[];this.next=first}
  this.last=at;if(this.voice.speaking){this.next=Math.max(this.next,at+rest);return}
  if(at<this.next||!this.aloud())return
  if(!this.left.length){
   this.next=Infinity;const s=situation();if(!s)return
   const key=[c.id,s.show.city,s.class.name,s.class.stage].join('|');if(this.heard.has(key))return
   this.heard.add(key);this.left=news(s,c).filter(n=>this.voice.long(...n)!==undefined)
  }
  const n=this.left.shift();if(!n)return
  this.next=this.left.length?at+rest:Infinity;void this.voice.say(...n)
 }
}
// The page before the ride asks for it, web/interface/before-scene.ts, and
// web/show/feature.ts answers, which knows the class.
export const welcome:{step?:(at:number)=>void}={}
