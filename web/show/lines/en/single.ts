// A class that is settled in one round, against the clock: no jump-off to wait
// for, so every clear round has a place at once and every corner counts.
import {caller,expert} from '../../commentary'

const o={stage:'only'} as const
export const single=[
 ...caller('who',{
  on1:['{Rider} and {horse}, last to go.',{...o,closer:true}],
  on2:['One more to come, and it is {horse}, with {rider}.',{...o,closer:true}],
  on3:['{Horse} is the last horse in. {Rider} rides.',{...o,closer:true}],
  on4:['And finally {rider}, for {country}, on {horse}.',{...o,closer:true}],
  on5:['They kept one for the end. {Rider}, {horse}.',{...o,closer:true}],
  on6:['The gate opens once more, for {horse} and {rider}.',{...o,closer:true}],
  on11:['{Rider}, {horse}, {country}.',o],
  on12:['In comes {horse}, and {rider}.',o],
  on13:['Now {rider}, on {horse}.',o],
  on14:['{Horse} for {country}. {Rider} rides.',o]
 }),
 ...caller('task',{
  on1:['One round, and the clock decides. {LeadT} is the time.',{...o,leadClear:true},'plan'],
  on2:['{Leader} is on top, clear in {leadT}.',{...o,leadClear:true},'plan'],
  on3:['{LeadT} to beat, and it has to be clear.',{...o,leadClear:true},'plan'],
  on4:['{Clears} clear, and the quickest of them is {leader}.',{...o,clears:[2,30]},'plan clears'],
  on5:['Nobody clear. The door is open.',{...o,clears:0,gone:[4,40]},'plan clears'],
  on6:['{Leader} has sat at the top on {leadT} and can only watch.',{...o,leadClear:true,closer:true},'plan'],
  on7:['No second chance in this one.',o,'plan',.3]
 }),
 ...expert('task',{
  on1:['{LeadT} was not hanging about. The time is in the turns, not in the straight lines.',{...o,leadClear:true},'plan2'],
  on2:['Clear and steady gets you sixth. You have to want the inside turn.',{...o,clears:[6,30]},'plan2'],
  on3:['Get over the first two in a rhythm. Then you can start stealing.',o,'plan2'],
  on4:['If it was me, I would look at where {leader} turned and go one stride inside.',{...o,leadClear:true},'plan2'],
  on5:['With nobody clear I would forget the clock. Leave them up and you win.',{...o,clears:0,gone:[4,40]},'plan2'],
  on6:['It is a short course. If you are asleep at the first fence you are too late.',{...o,efforts:[6,11]},'plan2']
 }),
 // The clock while they are clear. In this class seconds in hand are worth nothing.
 ...caller('time',{
  on1:['Still clear, and moving.',{...o,clean:true,done:[4,16],tempo:'quick'},'clock'],
  on2:['Clear so far, but there is not much hurry in it.',{...o,clean:true,done:[4,16],tempo:'slow'},'clock']
 }),
 ...expert('time',{
  on1:['That is quick enough to matter.',{...o,clean:true,done:[5,16],tempo:'quick'},'clock2'],
  on2:['Safe is fine. Safe does not win this one.',{...o,clean:true,done:[4,16],tempo:'slow'},'clock2']
 }),
 ...caller('end',{
  on1:['{Time}. Into the lead.',{...o,leads:true,clean:true},'end'],
  on2:['Clear, and quicker than {leader}. {Time}.',{...o,leads:true,clean:true,leadClear:true},'end'],
  on3:['{Rider} takes it, by {leadBy:gap}.',{...o,leads:true,clean:true,leadClear:true,closer:true},'end'],
  on4:['Clear in {time}. That is {place:th}.',{...o,clean:true,place:[2,40]},'end'],
  on5:['Home clear. {Place:th}, {offBy:gap} away from {leader}.',{...o,clean:true,place:[2,8],leadClear:true},'end'],
  on6:['Nothing down. {Time}.',{...o,clean:true},'end'],
  on7:['Four, and {time} on the clock.',{...o,faults:4,rails:1},'end'],
  on8:['One down, and in this class that is the end of it. {Time}.',{...o,faults:4,rails:1,clears:[2,40]},'end'],
  on9:['{Horse} goes through the finish with {faults}.',{...o,faults:[5,80]},'end'],
  on10:['{Faults} for {last}. {Time}.',{...o,faults:[8,80]},'end'],
  on11:['The rails stayed up. The clock did not wait. {Faults} for time.',{...o,timeOnly:true,over:[.01,40]},'end']
 }),
 ...expert('sum',{
  on1:['That was won in the turns. There was never a pull on the reins after them.',{...o,leads:true,clean:true,closer:true,balanced:true},'sum'],
  on2:['Clear and fast in the same round. People make it look as if those were two different rides.',{...o,leads:true,clean:true},'sum'],
  on3:['A good clear. If you want more than that you have to turn before you are ready.',{...o,clean:true,place:[4,40]},'sum'],
  on4:['Look at the gap. {OffBy:gap}. That is one wide corner, and they will know which one.',{...o,clean:true,offBy:[.1,2.5],leadClear:true},'sum'],
  on5:['You chase the clock, and the clock takes a rail for it.',{...o,rails:1,faults:4,tempo:'quick'},'sum'],
  on6:['Slow and one down. That is the wrong way round to have it.',{...o,rails:1,faults:4,tempo:'slow'},'sum'],
  on7:['Too many on the ground to talk about the time.',{...o,rails:[3,20]},'sum'],
  on8:['Two rails is what it costs when you turn before you have looked.',{...o,rails:2,root:'turn'},'sum'],
  on9:['It was a tidy round for a young horse. There is no harm in fifth.',{...o,clean:true,place:5,hage:[6,8]},'sum']
 }),
 ...caller('board',{
  on1:['So {leader} stays on top.',{...o,closer:true,leads:false,leadClear:true},'top'],
  on2:['And that is the class. {Rider} wins it with {horse}.',{...o,closer:true,leads:true},'top'],
  on3:['The final order, then. {Last} is {place:th}.',{...o,closer:true,place:[2,40]},'top'],
  on4:['{Clears} clear rounds from {gone}.',{...o,gone:[10,60],clears:[2,60]},'tally'],
  on5:['Only one clear all afternoon.',{...o,gone:[10,60],clears:1,light:'day'},'tally']
 }),
 ...expert('board',{
  on1:['{Clears} clears from {gone} is about what a builder hopes for.',{...o,gone:[10,60],is:f=>f.clears!/f.gone!>.2&&f.clears!/f.gone!<.4},'tally'],
  on2:['There was one place to win it, and {last} found it.',{...o,closer:true,leads:true,clean:true},'top2'],
  on3:['{Leader} went early and nobody could get near it. That is hard on the nerves.',{...o,closer:true,leads:false,leadClear:true},'top2']
 })
]
