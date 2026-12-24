// The announcer calls them in from the third to the first, and the picture follows
// him: the first shots change when a name is due, and the name comes on the screen
// when it is said. All of it takes thirteen seconds, because the music goes over to
// the lap then (web/music/pieces.ts).
import {landOf,type Told} from '../ring/announcer'
import type {Call} from '../ring/lines'
import {full,lapping,type Cut} from './cuts'
import type {Honour} from './when'
export const walk=13,first=.35
// `who` is the place in the list of the three. `until` is when he has said it.
export type Spoken={at:number,until:number,call:Call,told:Told,who:number}
// `long` gives the seconds of a line if it was recorded.
export function calls(h:Honour,long:(call:Call,told:Told)=>number|undefined):Spoken[]{
 const cls=/^the /i.test(h.class)?h.class:'the '+h.class,out:Spoken[]=[];let at=first
 const add=(who:number,call:Call)=>{const q=h.three[who],told:Told={cls,country:landOf(q.team),rider:q.name,horse:q.horse},s=long(call,told)??(call==='winner'||call==='winnerTeam'?4.6:2.9);out.push({at,until:at+s,call,told,who});at=Math.max(at+s+.3,at+3.3)}
 // Three riders of one team are one call.
 if(h.side){const p=h.three[h.mine].place;add(h.mine,p===1?'winnerTeam':p===2?'secondTeam':'thirdTeam');return out}
 const shared=h.three.filter(q=>q.place===1).length>1
 for(let i=h.three.length-1;i>=0;i--)add(i,h.three[i].place===1?shared?'shared':'winner':h.three[i].place===2?'second':'third')
 return out
}
// The shots before the lap for these calls. Whoever has won waits in a picture of their
// own while the second is called. The others have it with their own name.
export function shots(h:Honour,said:readonly Spoken[]):Cut[]{
 if(h.side||said.length<3)return full
 const [,second,winner]=said.map(q=>q.at-.25),rest=full.filter(q=>lapping(q.shot)),mine=h.three[h.mine].place===1?1:h.mine+1
 // The arm needs four seconds and a half.
 const bow=Math.min(winner+(mine===1?1:0),walk-4.6)
 const cuts:Cut[]=mine===1?[{shot:'line',long:second+1.5},{shot:'you',long:bow-second-1.5},{shot:'salute',long:walk-bow}]:
  mine===2?[{shot:'line',long:second},{shot:'you',long:bow-second},{shot:'salute',long:walk-bow}]:[{shot:'you',long:second},{shot:'line',long:bow-second},{shot:'salute',long:walk-bow}]
 return [...cuts,...rest]
}
