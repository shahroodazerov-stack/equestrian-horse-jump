// What is known about a round that is over: its numbers, what the trainer says
// about it, and where it stands in its class. The page after the ride and the
// report behind it read the same sheet.
import {turnsOf} from './steer-cue'
import {ofHorse} from './she'
import {strayed} from './steer-cue'
import {entryName} from '../app/format'
import {app} from '../app/state'
import {Happens,unpackAssists} from '../../content/ride-events'
import {ownBody} from '../ride/core'
import type {Ride} from '../vault'
import {account,type Account} from './account'
import {lostWords,meaning,type Lost,type Row,type Standing} from './finish-words'
import {practised} from './offer'
import {posts,toldOf} from '../show/both/lead'
import {splitsIn,splitsOf} from './splits'
import {speak,type Said} from './trainer'
import {testWords} from './test-words'
export type Sheet={ride:Ride,account:Account,said?:Said,filed?:boolean}
// Only the sheet on the table is kept.
let shown:Sheet|undefined
export const table=(q:Sheet)=>shown=q
export const isNew=(ride:Ride)=>shown?.ride!==ride
export function sheetOf(ride:Ride):Sheet{
 return shown?.ride===ride?shown:{ride,account:account(ride,practised(ride)?[]:[...app.disk.rides,...app.disk.pacers??[]])}
}
// The one of the class to hold this round against: the leader if the faults are
// the same, otherwise the one in front with the same faults.
function rival(at:Standing|undefined):{me:Row,other:Row,first:boolean}|undefined{
 const me=at?.rows.find(r=>r.you);if(!me||!me.place||at!.waiting||at!.points||me.time===undefined)return
 const same=at!.rows.filter(r=>!r.you&&r.place&&r.faults===me.faults&&!!r.off===!!me.off&&r.time!==undefined&&r.time<me.time!).sort((a,b)=>b.time!-a.time!),lead=same.find(r=>at!.beside?r.name===at!.beside:r.place===1),other=lead??same[0]
 return other&&{me,other,first:other.place===1}
}
// From which fence to which one the most time went. After a replay with both horses in the picture
// it is the stretch that was seen there.
function lost(q:Sheet,time:number,name:string):Lost|undefined{
 const theirs=posts(q.ride.c,{name,time})??splitsOf(q.ride.c,{name,time}),mine=splitsIn(q.ride),told=toldOf(q.ride)
 if(!mine.length||mine.length!==theirs.length)return
 // What the horse has turned for him is not his to lose.
 const his=turnsOf(q.ride)!==0,all=mine.map((p,i):Lost=>({from:i?String(mine[i-1].num):'S',to:p.num===Infinity?'F':String(p.num),seconds:p.section-theirs[i].section,turn:!!q.account.jumps.find(j=>j.index===p.gate)?.turn})).filter(l=>his||!l.turn);if(!all.length)return
 const seen=told&&all.find(l=>l.to===String(told.to));if(seen)return {...seen,seconds:told.seconds}
 return all.reduce((a,b)=>b.seconds>a.seconds?b:a)
}
export function sentence(q:Sheet,at?:Standing):Said|undefined{
 if(q.said)return q.said
 const {ride,account:a}=q,r=ride.result,c=app.course,v=rival(at),place=at?.rows.find(r=>r.you)?.place
 const said=speak(a,{course:c,horse:entryName(c,app.horse),status:r.status,time:r.time,limit:c.limit,lesson:app.lessonAt,place,...(v?{gap:v.me.time!-v.other.time!,...(v.me.faults?{}:{pace:c.len/v.other.time!})}:{}),waiting:at?.waiting,early:ride.events.some(e=>e.type===Happens.EarlyFinish),alone:ride.version>=ownBody&&unpackAssists(ride.help).eye===2,left:strayed(ride)})
 return q.said=said&&{...said,text:ofHorse(said.text)}
}
// One line why, with the one number that counts. After a fault it is the
// trainer's, and what a rail less was worth. Clear, it is the clock.
export function reason(q:Sheet,at?:Standing):string{
 const {ride,account:a}=q,r=ride.result,said=sentence(q,at)?.text??''
 if(!a.done||app.lessonAt>=0)return said
 if(ride.c.mode===1)return testWords(ride.marks,at?.rows)
 const more=at?meaning({score:r.score,time:r.time,limit:ride.c.limit,mode:ride.c.mode,late:ride.events.reduce((n,e)=>e.type===Happens.TimeFaults?e.value:n,0),standing:at}):''
 if(r.score)return [said,more].filter(Boolean).join(' ')
 const v=rival(at),me=v?.me
 if(v&&me){
  const l=lost(q,v.other.time!,v.other.name),late=l?.seconds??0
  // Who rides beside him next stands below already, with the seconds between them.
  if(at!.beside&&late<.12)return ''
  const without=at!.cut?0:1+at!.rows.filter(r=>!r.you&&r.place&&!!r.off===!!me.off&&r.faults!==undefined&&(r.faults<me.faults!||r.faults===me.faults&&r.time!<me.time!-late)).length
  return lostWords(l,{seconds:me.time!-v.other.time!,name:v.other.name,first:v.first},me.place,without)
 }
 if(more)return more
 const best=a.sections.filter(s=>s.best!==undefined).sort((x,y)=>(y.seconds-y.best!)-(x.seconds-x.best!))[0]
 if(best&&best.seconds-best.best!>.15)return lostWords({from:best.from,to:best.to,seconds:best.seconds-best.best!,turn:!!a.jumps.find(j=>j.fence.replace(/\D/g,'')===best.to)?.turn},undefined,0,0)
 return said
}
