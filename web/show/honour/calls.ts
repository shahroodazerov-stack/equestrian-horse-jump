// The announcer calls them in from the last to the first, and the picture follows
// him: the first shots change when a name is due, and the name comes on the screen
// when it is said. All of it takes thirteen seconds, because the music goes over to
// the lap then (web/music/pieces.ts).
import {landOf,type Told} from '../ring/announcer'
import {classOf} from '../ring/classes'
import type {Call} from '../ring/lines'
import {full,lapping,lasts,type Cut} from './cuts'
import type {Honour} from './when'
export const walk=13,first=.35
// `who` is the place in the list of the honour. `until` is when he has said it.
export type Spoken={at:number,until:number,call:Call,told:Told,who:number}
// Whoever has not won gets the rosette, hears who has, and is out again after a quarter of a minute: the evening belongs
// to somebody else, and the next ride is what the player wants now. The cup, the hymn and the lap are for the winner.
export const short=(h:Honour)=>!h.alone&&h.in[h.mine].place>1
// `long` gives the seconds of a line if it was recorded.
export function calls(h:Honour,long:(call:Call,told:Told)=>number|undefined):Spoken[]{
 if(h.alone)return []
 const cls=classOf(h.class),out:Spoken[]=[];let at=first
 const add=(who:number,call:Call)=>{const q=h.in[who],told:Told={cls,country:landOf(q.team),rider:q.name,horse:q.horse},s=long(call,told)??(call==='winner'||call==='winnerTeam'?4.6:2.9);out.push({at,until:at+s,call,told,who});at=Math.max(at+s+.3,at+3.3)}
 // Three riders of one team are one call.
 if(h.side){const p=h.in[h.mine].place;add(h.mine,p===1?'winnerTeam':p===2?'secondTeam':'thirdTeam');return out}
 const shared=h.in.filter(q=>q.place===1).length>1
 // He calls you and then the winner, when the picture changes.
 if(short(h)){const {place}=h.in[h.mine];add(h.mine,(['second','third','fourth','fifth','sixth'] as const)[place-2]);at=Math.max(at,given+.25);add(0,shared?'shared':'winner');return out}
 for(let i=h.in.length-1;i>=0;i--)add(i,h.in[i].place===1?shared?'shared':'winner':h.in[i].place===2?'second':'third')
 return out
}
// The rosette goes on, and then comes a hand up to the rider: five seconds. They are there where
// the music waits for the picture and the lap has a piece of its own. The stand cheers for the
// winner, and the hymn does not begin into it: from the name to the end so many seconds.
export const given=5.2,roars=2.6
// So long after the picture of the salute has begun all of them have bowed. Then the winner has an arm free for the stand, and so long that takes.
// If it is you, there is the cup right after it, and nobody waits for the arm.
export const bowed=3.35,waves=2.8
export function slowly(h:Honour,cuts:readonly Cut[],said:readonly Spoken[]):Cut[]{
 // Whoever has won sees the name of the second in the picture of all of them.
 const names=h.in[h.mine].place===1&&said.length>2?1.2:0
 const out=cuts.filter(q=>!lapping(q.shot)).map(q=>q.shot==='you'&&q.long<given?{...q,long:given}:q.shot==='line'?{...q,long:q.long+names}:{...q}),bows=out.findIndex(q=>q.shot==='salute'),short=Math.max(bows<0||h.in[h.mine].place===1?0:lasts(out.slice(0,bows))+bowed+waves,...said.map(q=>q.until+roars))-lasts(out)
 if(short>0)out.at(-1)!.long+=short
 return out
}
// The shots before the lap for these calls. Whoever has won waits in a picture of their
// own while the second is called. The others have it with their own name.
export function shots(h:Honour,said:readonly Spoken[]):Cut[]{
 if(h.alone)return [{shot:'you',long:4.4}]
 // The first picture is for you alone, and in the second all of them stand beside the winner.
 if(short(h))return h.side?full.filter(q=>!lapping(q.shot)):[{shot:'you',long:given},{shot:'salute',long:4.6}]
 if(h.side||said.length<3)return full
 const [,second,winner]=said.map(q=>q.at-.25),bow=Math.min(winner+1,walk-4.6)
 // The arm needs four seconds and a half.
 return [{shot:'line',long:second+1.5},{shot:'you',long:bow-second-1.5},{shot:'salute',long:walk-bow},...full.filter(q=>lapping(q.shot))]
}
// The closing salute of a championship: nobody is called from fourth place on.
export const medal=(place:number,team:boolean):Call|undefined=>place>3?undefined:(team?['winnerTeam','secondTeam','thirdTeam'] as const:['winner','second','third'] as const)[place-1]
