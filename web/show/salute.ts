// The closing salute of a championship. The stand claps, the loudspeakers call him forward with
// his place, and then it is the hymn for gold and the horns for silver and bronze. Whoever is
// fourth or later has the hands of the stand, and no more.
import {app} from '../app/state'
import {hymn} from '../music/pieces'
import {winMusic} from '../music/win'
import {medal} from './honour/calls'
import {aloud,announcer} from './voice/shared'

export function honour(place:number,team:boolean,who:{country?:string,rider:string,horse:string},valid:()=>boolean){
 app.audio.closing(place,app.course);const call=medal(place,team);if(!call)return
 const told=team?{country:who.country}:who,long=aloud()?announcer.long(call,told)??0:0,wait=long?1.6:0
 if(long)setTimeout(()=>{if(valid())void announcer.say(call,told)},wait*1000)
 // The stand is quiet for the hymn.
 const start=wait+long+.5,gold=place===1
 if(gold)setTimeout(()=>{if(valid()){app.audio.dismiss(.8);app.audio.still(hymn[0].long-2)}},start*1000)
 winMusic(start,valid,gold?'hymn':'prize')
}
