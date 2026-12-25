// A single class at one venue as the two at the microphone know it. The others
// have all gone, so you come last, and the board above the ring is complete. Not so
// for the first of two riders at one computer, and not against the clock.
import {dice,nations} from '../../content/people'
import {stops,mounts} from '../../content/circuit'
import {placeAt} from '../../content/season-plan'
import type {Course} from '../../content/courses'
import type {Line} from '../show'
import type {Situation,Went} from './situation'

export const mares=[0,2,3]
export type You={name:string,team:string,horse:string}
// The list keeps the riders by their strength. The draw does not.
export function boardOf(c:Course,rows:readonly Line[],site=0):Went[]{
 const draw=dice(site,c.id)
 return rows.map((q):Went=>({name:q.name,horse:q.horse,nation:q.team,faults:q.faults,time:q.time,...(q.out?{out:true}:{})})).map(q=>({q,z:draw()})).sort((a,b)=>a.z-b.z).map(o=>o.q)
}
// `first` is your clear round when this one is the jump-off. `more`: so many still ride after you.
export function fromSingle(c:Course,build:number,you:You,rows:readonly Line[],stage:'first'|'jumpoff'|'only',first?:{time:number,limit:number},more=0):Situation|undefined{
 const site=c.circuit?.site;if(site===undefined)return
 const stop=stops[site],at=placeAt(site),mount=c.circuit?.mount??build,tall=Math.round(Math.max(...c.g.map(g=>g.k===1?g.h:0))*100)
 const went=boardOf(c,stage==='jumpoff'?rows.filter(q=>q.off).map(q=>({...q,...q.off!})):rows,site)
 return {
  show:{venue:stop.name,city:stop.city,country:nations[at?.flag]?.country,nation:at?.flag,indoor:!!at?.indoor,sand:!!c.circuit?.sand,light:c.night?'night':c.circuit?.hour==='evening'?'evening':'day'},
  class:{name:c.name.replace(/^.* · /,''),kind:stage==='only'?'clock':'grandprix',tall,stage},
  start:{pos:went.length+1,of:went.length+1+more},went,
  rider:{name:you.name,nation:you.team,country:nations[you.team]?.country,you:true,pronoun:'they'},
  horse:{name:you.horse,...(mounts[mount]&&you.horse===mounts[mount][0]?{sex:mares.includes(mount)?'mare' as const:'gelding' as const,colour:mounts[mount][1]}:{})},
  ...(first?{first}:{})
 }
}
