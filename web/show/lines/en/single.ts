// A class that is settled in one round, against the clock: no jump-off to wait
// for, so every clear round has a place at once and every corner counts.
import {caller,expert} from '../../commentary'

const o={stage:'only'} as const
export const single=[
 ...caller('who',{
  on1:['{Rider} and {horse}, last to go.',{...o,closer:true}],
  on2:['Last one. {Horse}, with {rider}.',{...o,closer:true}],
  on3:['{Horse} is the last horse in. {Rider} rides.',{...o,closer:true}],
  on4:['And finally {rider}, for {country}, on {horse}.',{...o,closer:true}],
  on5:['Just this one left. {Rider}, {horse}.',{...o,closer:true}],
  on6:['Nobody after {horse} and {rider}.',{...o,closer:true}],
  on11:['{Rider}, {horse}, {country}.',o],
  on12:['In comes {horse}, and {rider}.',o],
  on13:['Now {rider}, on {horse}.',o],
  on14:['{Horse} for {country}. {Rider} rides.',o]
 }),
 ...caller('task',{
  on1:['One round, quickest clear wins. {LeadT} at the moment.',{...o,leadClear:true},'plan'],
  on2:['{Leader} leads, clear in {leadT}.',{...o,leadClear:true},'plan'],
  on3:['{LeadT} to beat.',{...o,leadClear:true},'plan'],
  on4:['{Clears} clear, and the quickest is {leader}.',{...o,clears:[2,30]},'plan clears'],
  on5:['Nobody clear yet, so there’s a chance here.',{...o,clears:0,gone:[4,40]},'plan clears'],
  on6:['{Leader} leads on {leadT}, with one to go.',{...o,leadClear:true,closer:true},'plan'],
  on7:['No jump-off in this one.',o,'plan',.3]
 }),
 ...expert('task',{
  on1:['{LeadT} is quick. You’ll have to turn short to beat that.',{...o,leadClear:true},'plan2'],
  on2:['{Clears} clear, so a steady one won’t do it.',{...o,clears:[6,30]},'plan2'],
  on3:['Get over the first two, then start turning.',o,'plan2'],
  on4:['I’d have a look where {leader} turned, and go inside that.',{...o,leadClear:true},'plan2'],
  on5:['Nobody’s clear, so forget the clock. Just leave them up.',{...o,clears:0,gone:[4,40]},'plan2'],
  on6:['Only {efforts} jumps. You’ve got to be going from the first.',{...o,efforts:[6,11]},'plan2']
 }),
 // The clock while they are clear. In this class seconds in hand are worth nothing.
 ...caller('time',{
  on1:['Still clear, and quick.',{...o,clean:true,done:[4,16],tempo:'quick'},'clock'],
  on2:['Clear so far. Not very quick.',{...o,clean:true,done:[4,16],tempo:'slow'},'clock']
 }),
 ...expert('time',{
  on1:['This could be up there.',{...o,clean:true,done:[5,16],tempo:'quick'},'clock2'],
  on2:['Bit slow for this class.',{...o,clean:true,done:[4,16],tempo:'slow'},'clock2']
 }),
 ...caller('end',{
  on1:['{Time}. Into the lead.',{...o,leads:true,clean:true},'end'],
  on2:['Clear, and quicker than {leader}. {Time}.',{...o,leads:true,clean:true,leadClear:true},'end'],
  on3:['{Rider} wins it, by {leadBy:gap}.',{...o,leads:true,clean:true,leadClear:true,closer:true},'end'],
  on4:['Clear in {time}. That’s {place:th}.',{...o,clean:true,place:[2,40]},'end'],
  on5:['Clear. {Place:th}, {offBy:gap} behind {leader}.',{...o,clean:true,place:[2,8],leadClear:true},'end'],
  on6:['Nothing down. {Time}.',{...o,clean:true},'end'],
  on7:['Four faults and {time}.',{...o,faults:4,rails:1},'end'],
  on8:['One down, so that won’t be enough. {Time}.',{...o,faults:4,rails:1,clears:[2,40]},'end'],
  on9:['{Horse} finishes with {faults}.',{...o,faults:[5,80]},'end'],
  on10:['{Faults} for {last}. {Time}.',{...o,faults:[8,80]},'end'],
  on11:['Nothing down, but over the time. {Faults}.',{...o,timeOnly:true,over:[.01,40]},'end']
 }),
 ...expert('sum',{
  on1:['That was all in the turns. Never had to pull once.',{...o,leads:true,clean:true,closer:true,balanced:true},'sum'],
  on2:['Clear and quick. Really good, that.',{...o,leads:true,clean:true},'sum'],
  on3:['Good clear. Just needed to turn a bit shorter.',{...o,clean:true,place:[4,40]},'sum'],
  on4:['{OffBy:gap} off it. One wide corner, probably.',{...o,clean:true,offBy:[.1,2.5],leadClear:true},'sum'],
  on5:['Bit too quick at that one, chasing the time.',{...o,rails:1,faults:4,tempo:'quick'},'sum'],
  on6:['Slow, and one down as well. Not ideal.',{...o,rails:1,faults:4,tempo:'slow'},'sum'],
  on7:['Too many down.',{...o,rails:[3,20]},'sum'],
  on8:['Turned too short for both of those.',{...o,rails:2,root:'turn'},'sum'],
  on9:['Fifth, and {he\'s} only young. Very nice.',{...o,clean:true,place:5,hage:[6,8]},'sum']
 }),
 ...caller('board',{
  on1:['So {leader} holds on to win.',{...o,closer:true,leads:false,leadClear:true},'top'],
  on2:['And that’s the class. {Rider} wins it with {horse}.',{...o,closer:true,leads:true},'top'],
  on3:['{Last} finishes {place:th}.',{...o,closer:true,place:[2,40]},'top'],
  on4:['{Clears} clear rounds from {gone}.',{...o,gone:[10,60],clears:[2,60]},'tally'],
  on5:['Only one clear all afternoon.',{...o,gone:[10,60],clears:1,light:'day'},'tally']
 }),
 ...expert('board',{
  on1:['{Clears} clears from {gone}, that’s about right.',{...o,gone:[10,60],is:f=>f.clears!/f.gone!>.2&&f.clears!/f.gone!<.4},'tally'],
  on2:['{Last} just turned quicker than everybody.',{...o,closer:true,leads:true,clean:true},'top2'],
  on3:['{Leader} has had to sit there and wait. Long afternoon.',{...o,closer:true,leads:false,leadClear:true,light:'day'},'top2']
 })
]
