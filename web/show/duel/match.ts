// What Hanneke has to say while two of you ride against each other at home. She sees both
// horses and says what a rider in the saddle cannot see: who is in front, and whose pole
// that was. Three or four short sentences in a round of thirty seconds, never two in a
// row, and never the same standing twice. No sound and no page in here, see play.ts.
import type {Course} from '../../../content/courses'
import {Ends,Happens} from '../../../content/ride-events'
import type {Ride} from '../../vault'
import {duel,type DuelWord} from '../trainer/words'
export type Word={id:DuelWord,text:string}
export type Score={faults:number,time:number}
// Seconds between two of her sentences, and the gaps that mean something.
const rest=3.2,hair=.12,nose=.2,close=.6,far=1
// The fences that count as one place each: a combination is its first part.
export const fencesOf=(c:Course)=>c.g.flatMap((g,i)=>g.k===1&&!g.alt&&g.part<2?[i]:[])
export const takeOffs=(r:Pick<Ride,'events'>)=>{const from=r.events.find(e=>e.type===Happens.Start)?.tick??0;return new Map(r.events.filter(e=>e.type===Happens.TakeOff).map(e=>[e.index,(e.tick-from)/120]))}
export class Match{
 private spoke=-9;private front=0;private mine=0;private theirs=0;private one=false
 // `his` is when the guest took off at each fence, `roll` picks one way of saying it.
 constructor(private gates:readonly number[],private his:ReadonlyMap<number,number>,private roll:()=>number){}
 private say(id:DuelWord,t:number,urgent=false):Word|undefined{
  if(!urgent&&t-this.spoke<rest)return
  this.spoke=t;return pick(id,this.roll)
 }
 start(){return pick('start',this.roll)}
 // You have landed. `took` is when you took off there, both in seconds of the round.
 over(gate:number,took:number,t:number):Word|undefined{
  const k=this.gates.indexOf(gate),his=this.his.get(gate),n=this.gates.length;if(k<1||his===undefined||k===n-1)return
  const by=took-his,now=Math.abs(by)<hair?0:by<0?1:-1,was=this.front,even=this.mine===this.theirs;this.front=now||was
  // Before the last one she says what it needs.
  if(k===n-2){
   if(this.theirs>this.mine)return this.say('calm',t)
   return even&&Math.abs(by)<close?this.say('last',t):undefined
  }
  if(!even)return
  if(k===1)return this.say(!now?'level':now>0?by<-far?'clear':'ahead':by>far?'adrift':'behind',t)
  if(now&&was&&now!==was)return this.say(now>0?'took':'gave',t)
 }
 // A pole has come down, under you or under the guest. She says it once for each of you.
 wood(yours:boolean,faults:number,t:number):Word|undefined{
  const first=!(yours?this.mine:this.theirs);if(yours)this.mine=faults;else this.theirs=faults
  if(!first||this.one)return
  if(this.mine&&this.theirs){this.one=true;return this.say('each',t,true)}
  return this.say(yours?'mine':'theirs',t,true)
 }
}
export const pick=(id:DuelWord,roll:()=>number):Word=>({id,text:duel[id][Math.floor(roll()*duel[id].length)%duel[id].length]})
// Who has won and what it was about, when you are over the line. Both rounds are known then,
// even if the guest is still on the way to the last fence.
export function verdict(you:Score&{status:number},guest:Score,stake:'entry'|'poles',roll:()=>number):Word[]{
 if(you.status!==Ends.Complete)return []
 const by=Math.round((guest.time-you.time)*100)/100,gap=Math.abs(by),less=guest.faults-you.faults
 if(!less&&!by)return [pick('even',roll)]
 const won=less?less>0:by>0
 const id:DuelWord=less>0?you.faults?'wonFewer':'wonClear':less<0?by>0?'lostQuick':'lostRail':won?gap<nose?'wonNose':gap>far?'wonFar':'wonTime':gap<nose?'lostNose':gap>far?'lostFar':'lostTime'
 return [pick(id,roll),pick(won?stake==='entry'?'entryWon':'polesWon':stake==='entry'?'entryLost':'polesLost',roll)]
}
