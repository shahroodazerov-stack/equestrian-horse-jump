// The words for a horse that has left his line, web/interface/astray.ts, and for the first
// round that somebody steers himself. They stand where the trainer speaks in the lessons.
import {label,type Course} from '../../content/courses'
import {Happens} from '../../content/ride-events'
import {tr} from '../../content/text'
import {hint} from '../app/format'
import {app} from '../app/state'
import {ownBody} from '../ride/core'
import type {Run} from '../run'
import type {RideEvent} from '../sim'
import type {Ride} from '../vault'
import {Astray,type Asks} from './astray'
// The line stands there and offers to follow the line.
export const offered=()=>!!asks?.turn&&!asks.back&&!app.run.follow
let watch=new Astray(),asks:Asks|undefined,fresh=false,began=0
const beside=new WeakMap<Ride,number>()
// Seconds that a round went beside the line, as far as this page has seen it.
export const strayed=(ride:Ride)=>beside.get(ride)??0
export function sets(){
 asks=undefined;began=0
 fresh=!app.disk.rides.some(r=>!r.follow&&r.version>=ownBody&&r.c.mode!==1&&r.steps.length>200);watch=new Astray(fresh)
}
export function sees(run:Run){
 const s=run.s,c=run.course
 if(run.judge||app.lessonAt>=0||!c.g.length)return
 const next=s[25]<0?0:s[24],hand=run.follow?0:run.rec.steps.at(-1)?.input[0]??0
 // Eight times a second is often enough.
 if(s[0]%15)return
 asks=watch.look(s,hand,run.path,run.j,c.g[next],c.mode===2)
 if(!began&&s[4]>1.5)began=s[0]
 if(watch.off)beside.set(run.rec,watch.off)
}
export function past(e:RideEvent,run:Run){
 if(e.type===Happens.Refusal&&e.side&&e.index===run.s[24])watch.ranOut(e.side)
 else if(e.type===Happens.TakeOff||e.type===Happens.Landing)watch.jumped()
}
const way=(turn:-1|1,g:Course['g'][number])=>!g.k?turn<0?hint('left')+tr`Turn left, to the flags`:hint('right')+tr`Turn right, to the flags`:turn<0?hint('left')+tr`Turn left to fence ${label(g)}`:hint('right')+tr`Turn right to fence ${label(g)}`
export function steerCue(c:Course,g:Course['g'][number]):string{
 const run=app.run,s=run.s,take=run.follow?'':hint('line')
 if(asks?.back)return (asks.turn?hint(asks.turn<0?'left':'right'):'')+tr`Past fence ${label(g)}. Ride back and jump it.`
 if(asks?.turn&&!run.follow)return way(asks.turn,g)+(take?'&emsp;'+take+tr`Follow the line`:'')
 // The first time that the reins are his own.
 if(fresh&&!run.follow&&began&&s[0]-began<720&&watch.steered<.5&&c.mode!==1)return hint('left')+hint('right')+tr`You steer now.`
 return ''
}
