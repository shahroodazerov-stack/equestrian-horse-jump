// The announcer calls them in from the last to the first, and the picture follows
// him: the first shots change when a name is due, and the name comes on the screen
// when it is said. All of it takes thirteen seconds, because the music goes over to
// the lap then (web/music/pieces.ts).
import {landOf,type Told} from '../ring/announcer'
import {classOf} from '../ring/classes'
import type {Call} from '../ring/lines'
import {full,lapping,type Cut} from './cuts'
import type {Honour} from './when'
export const walk=13,first=.35
// When the winner is called, if he calls only two.
const winning=7.4
// `who` is the place in the list of the honour. `until` is when he has said it.
export type Spoken={at:number,until:number,call:Call,told:Told,who:number}
// `long` gives the seconds of a line if it was recorded.
export function calls(h:Honour,long:(call:Call,told:Told)=>number|undefined):Spoken[]{
 const cls=classOf(h.class),out:Spoken[]=[];let at=first
 const add=(who:number,call:Call)=>{const q=h.in[who],told:Told={cls,country:landOf(q.team),rider:q.name,horse:q.horse},s=long(call,told)??(call==='winner'||call==='winnerTeam'?4.6:2.9);out.push({at,until:at+s,call,told,who});at=Math.max(at+s+.3,at+3.3)}
 // Three riders of one team are one call.
 if(h.side){const p=h.in[h.mine].place;add(h.mine,p===1?'winnerTeam':p===2?'secondTeam':'thirdTeam');return out}
 const shared=h.in.filter(q=>q.place===1).length>1
 // Four names do not fit into the time. Behind the first three he calls you and then the
 // winner, and the two between have their names in the picture of the line.
 if(h.in.length>3){add(3,(['fourth','fifth','sixth'] as const)[h.in[3].place-4]);at=Math.max(at,winning);add(0,shared?'shared':'winner');return out}
 for(let i=h.in.length-1;i>=0;i--)add(i,h.in[i].place===1?shared?'shared':'winner':h.in[i].place===2?'second':'third')
 return out
}
// The shots before the lap for these calls. Whoever has won waits in a picture of their
// own while the second is called. The others have it with their own name.
export function shots(h:Honour,said:readonly Spoken[]):Cut[]{
 // Behind the first three you have the first picture for yourself. Then you stand at
 // the end of the line, and on the lap you see all of them in front of you.
 if(h.in.length>3)return [{shot:'you',long:4.4},{shot:'line',long:walk-9},{shot:'salute',long:4.6},...full.filter(q=>q.shot==='lead'||q.shot==='shoulder')]
 if(h.side||said.length<3)return full
 const [,second,winner]=said.map(q=>q.at-.25),rest=full.filter(q=>lapping(q.shot)),mine=h.in[h.mine].place===1?1:h.mine+1
 // The arm needs four seconds and a half.
 const bow=Math.min(winner+(mine===1?1:0),walk-4.6)
 if(mine===1)return [{shot:'line',long:second+1.5},{shot:'you',long:bow-second-1.5},{shot:'salute',long:walk-bow},...rest]
 // Where there is time for it one sees the winner as close as you were, and then the salute.
 const face=walk-7-second>=2.4?walk-7:bow,two=mine===2?['line','you'] as const:['you','line'] as const
 const cuts:Cut[]=[{shot:two[0],long:second},{shot:two[1],long:face-second},...face<bow?[{shot:'winner',long:2.4}] as const:[],{shot:'salute',long:face<bow?4.6:walk-bow}]
 return [...cuts,...rest]
}
