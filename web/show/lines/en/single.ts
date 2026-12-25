// A class that is settled in one round, against the clock: no jump-off to wait
// for, so every clear round has a place at once and every corner counts.
import {caller,expert} from '../../commentary'

const o={stage:'only'} as const
export const single=[
 ...caller('who',{
  on1:['{Rider}, {horse}, the last to go.',{...o,closer:true}],
  on2:['Last one. {Horse}, with {rider}.',{...o,closer:true}],
  on3:['{Horse} is the last horse in, with {rider}.',{...o,closer:true}],
  on4:['And finally {rider}, for {country}, on {horse}.',{...o,closer:true}],
  on5:['Just this one left. {Rider}, {horse}.',{...o,closer:true}],
  on6:['Nobody after this one. {Rider}, {horse}.',{...o,closer:true}],
  on11:['{Rider}, {horse}, {country}.',o],
  on12:['In comes {horse}, and {rider}.',o],
  on13:['Now {rider}, on {horse}.',o],
  on14:['{Horse}, for {country}, with {rider}.',o]
 }),
 ...caller('task',{
  on1:['One round, quickest clear wins. {LeadT} at the moment.',{...o,leadClear:true},'plan'],
  on2:['{Leader} leads, clear in {leadT}.',{...o,leadClear:true},'plan'],
  on3:['{LeadT} to beat.',{...o,leadClear:true},'plan'],
  on4:['{Clears} clear, and the quickest is {leader}.',{...o,clears:[2,30]},'plan clears'],
  on5:['Nobody clear yet, so there’s a chance here.',{...o,clears:0,gone:[4,40]},'plan clears'],
  on6:['To beat, {leader}. {LeadT}. One to go.',{...o,leadClear:true,closer:true},'plan'],
  on7:['No jump-off in this one.',{...o,is:f=>!f.duo},'plan',.3]
 }),
 ...expert('task',{
  on1:['That’s a quick one to beat, you’ll have to turn short.',{...o,leadClear:true},'plan2'],
  on2:['{Clears} clear, so a steady one won’t do it.',{...o,clears:[6,30]},'plan2'],
  on3:['Get over the first two, then start turning.',o,'plan2'],
  on4:['I’d have a look where the leader turned, and go inside that.',{...o,leadClear:true},'plan2'],
  on5:['Nobody’s clear, so I’d forget the clock and just leave them up.',{...o,clears:0,gone:[4,40]},'plan2'],
  on6:['{Efforts} jumps, that’s all. You’ve got to be going from the first.',{...o,efforts:[6,11]},'plan2']
 }),
 // The clock while they are clear. In this class seconds in hand are worth nothing.
 ...caller('time',{
  on1:['Still clear, and quick.',{...o,clean:true,done:[4,16],tempo:'quick'},'clock'],
  on2:['Clear so far, but not very quick.',{...o,clean:true,done:[4,16],tempo:'slow'},'clock']
 }),
 ...expert('time',{
  on1:['This could be up there.',{...o,clean:true,done:[5,16],tempo:'quick'},'clock2'],
  on2:['Bit slow for this class.',{...o,clean:true,done:[4,16],tempo:'slow'},'clock2']
 }),
 ...caller('end',{
  on1:['{Time}. Into the lead.',{...o,leads:true,clean:true,is:f=>!f.duo},'end'],
  on2:['Clear, and quicker than {leader}. {Time}.',{...o,leads:true,clean:true,leadClear:true},'end'],
  on3:['{Rider} wins it, by {leadBy:gap}.',{...o,leads:true,clean:true,leadClear:true,closer:true,is:f=>!f.duo},'end'],
  on4:['Clear in {time}. That’s {place:th}.',{...o,clean:true,place:[2,40]},'end rank'],
  on5:['Clear. {Place:th}. {OffBy:gap} behind.',{...o,clean:true,place:[2,8],leadClear:true},'end rank'],
  on6:['Nothing down. {Time}.',{...o,clean:true},'end'],
  on12:['Clear, and that’s the new lead. {Time}.',{...o,leads:true,clean:true,is:f=>!f.duo},'end'],
  on13:['Quicker than all of them. {Time}.',{...o,leads:true,clean:true,leadClear:true,is:f=>!f.duo},'end'],
  on14:['Nothing down, nothing wasted. {Time}.',{...o,leads:true,clean:true},'end'],
  on7:['Four faults and {time}.',{...o,faults:4,rails:1},'end'],
  on8:['One down, so that won’t be enough. {Time}.',{...o,faults:4,rails:1,clears:[2,40]},'end'],
  on9:['{Horse} finishes. {Faults}.',{...o,faults:[5,80]},'end'],
  on10:['{Faults}, {last}. {Time}.',{...o,faults:[8,80]},'end'],
  on11:['Nothing down, but over the time. {Faults}.',{...o,timeOnly:true,over:[.01,40]},'end']
 }),
 ...expert('sum',{
  on1:['That was all in the turns, {she} never had to pull once.',{...o,leads:true,clean:true,closer:true,balanced:true},'sum'],
  on2:['Clear and quick, really good, that.',{...o,leads:true,clean:true},'sum'],
  on19:['Yeah, I wouldn’t have changed a stride of that.',{...o,leads:true,clean:true},'sum'],
  on20:['That’s what it looks like when you trust the horse.',{...o,leads:true,clean:true},'sum'],
  on21:['No waiting, no fighting, just riding.',{...o,leads:true,clean:true},'sum'],
  on22:['You plan that when you walk the course, and then it works about once a year.',{...o,leads:true,clean:true},'sum'],
  on23:['Somebody’s done their homework.',{...o,leads:true,clean:true},'sum'],
  // Behind a long result there are only two seconds left.
  on24:['That was proper riding.',{...o,leads:true,clean:true},'sum'],
  on25:['That’ll do nicely.',{...o,leads:true,clean:true},'sum'],
  on26:['Couldn’t ask for more.',{...o,leads:true,clean:true},'sum'],
  on27:['Really well ridden.',{...o,leads:true,clean:true},'sum'],
  on28:['Oh, I enjoyed that.',{...o,leads:true,clean:true},'sum'],
  on3:['Good clear. Just needed to turn a bit shorter.',{...o,clean:true,place:[4,40]},'sum'],
  on4:['Not far off it, one wide corner, probably.',{...o,clean:true,offBy:[.1,2.5],leadClear:true},'sum'],
  on5:['Bit too quick at that one, chasing the time.',{...o,rails:1,faults:4,tempo:'quick'},'sum'],
  on6:['Slow, and one down as well, so not ideal.',{...o,rails:1,faults:4,tempo:'slow'},'sum'],
  on7:['Not their day, that.',{...o,rails:[3,20]},'sum'],
  on8:['Turned too short for both of those.',{...o,rails:2,root:'turn'},'sum'],
  // These rounds are ridden one after the other, so there are many ways to say it.
  on10:['Clear, but there’s a lot of time left out there.',{...o,clean:true,place:[4,40]},'sum'],
  on11:['Now do that again, only quicker.',{...o,clean:true,place:[4,40]},'sum'],
  on12:['That’s the safe way round, and the safe way doesn’t win this.',{...o,clean:true,place:[4,40]},'sum'],
  on13:['Leave one stride out somewhere and that’s a different result.',{...o,clean:true,place:[3,40]},'sum'],
  on14:['Good jumping, too much road.',{...o,clean:true,place:[4,40]},'sum'],
  on15:['That close, it’s one turn.',{...o,clean:true,offBy:[.1,2],leadClear:true},'sum'],
  on16:['You’d lie awake over that, it’s nothing.',{...o,clean:true,offBy:[.1,1.2],leadClear:true},'sum'],
  on17:['Go home, have a cup of tea, start again.',{...o,rails:[3,20]},'sum'],
  on18:['That happens, and it always happens when people are watching.',{...o,rails:[3,20]},'sum'],
  on9:['Fifth, and {he\'s} only young, so very nice.',{...o,clean:true,place:5,hage:[6,8]},'sum']
 }),
 ...caller('board',{
  on1:['And it holds. {Leader} wins.',{...o,closer:true,leads:false,leadClear:true},'top'],
  on2:['And that’s the class. {Rider} wins it. {Horse}.',{...o,closer:true,leads:true},'top'],
  on3:['{Last} finishes. {Place:th}.',{...o,closer:true,place:[2,40]},'top rank'],
  on4:['{Clears} clear rounds. {Gone} starters.',{...o,gone:[10,60],clears:[2,60]},'tally'],
  on5:['Only one clear all afternoon.',{...o,gone:[10,60],clears:1,light:'day'},'tally']
 }),
 ...expert('board',{
  on1:['{Clears} clears, that’s about right.',{...o,gone:[10,60],is:f=>f.clears!/f.gone!>.2&&f.clears!/f.gone!<.4},'tally'],
  on2:['Just turned quicker than everybody.',{...o,closer:true,leads:true,clean:true,is:f=>!f.duo},'top2'],
  on4:['That’s one for the wall at home.',{...o,closer:true,leads:true,clean:true},'top2'],
  on5:['They’ll have heard that all the way down at the stables.',{...o,closer:true,leads:true,clean:true},'top2'],
  on6:['Good horse, good plan, and that’s how you win one.',{...o,closer:true,leads:true,clean:true},'top2'],
  on7:['Sometimes it really is that simple.',{...o,closer:true,leads:true,clean:true},'top2'],
  on3:['The leader has had to sit there and wait. Long afternoon.',{...o,closer:true,leads:false,leadClear:true,light:'day'},'top2']
 })
]
