// The rounds that are neither a Grand Prix nor settled at once: a team competition, a
// class in two phases, six bars, a final, a championship. How they are placed is worked
// out later, so nobody here speaks of a lead or of a place.
import {caller,expert} from '../../commentary'

const o={stage:'second'} as const
export const rounds=[
 ...caller('who',{
  r1:['In now, {rider}, on {horse}.',o],
  r2:['{Rider}, with {horse}, for {country}.',o],
  r3:['Next, {horse}, and {rider}.',o],
  r4:['Now we’ve got {rider}, riding {horse}.',o],
  r5:['So here’s {rider}, on {horse}.',o],
  r6:['{Horse} next, with {rider}.',o],
  r7:['Coming in for {country}, {rider}, on {horse}.',o],
  r8:['And this is {horse}, with {rider}.',o]
 }),
 ...caller('task',{
  r1:['{Clears} clear so far today.',{...o,clears:[2,60]},'plan clears'],
  r2:['We’re still waiting for a clear one.',{...o,clears:0,gone:[3,60]},'plan clears'],
  r3:['{Efforts} jumps today. Time allowed, {limit}.',o,'plan2'],
  r4:['Four riders in a team, and the best three count.',{...o,event:'nations'},'plan2'],
  r5:['Two phases, and the clock that matters starts halfway round.',{...o,event:'phases'},'plan2'],
  r6:['Six uprights in one line, and that’s the whole course.',{...o,event:'bars'},'plan2'],
  r7:['The best ten come back for a second round.',{...o,event:'final',part:1},'plan2'],
  r8:['The second round now, and they bring their faults with them.',{...o,event:'final',part:2},'plan2'],
  r9:['The first round of the championship, and seconds count as faults later.',{...o,event:'championship',part:1},'plan2'],
  r10:['Four in a team here, and every fault stays on the board.',{...o,event:'championship',part:2},'plan2'],
  r11:['The last round of the championship.',{...o,event:'championship',part:3},'plan2'],
  r12:['The second round for the teams.',{...o,event:'nations',part:2},'plan2'],
  r13:['They’ve put the bars up for this round.',{...o,event:'bars',part:[2,4]},'plan2']
 }),
 ...expert('task',{
  r1:['Just leave them all up, that’s the job today.',o,'plan3'],
  r2:['No need to be clever here, jump one after the other.',o,'plan3'],
  r3:['You ride for three other people here, so you don’t try anything silly.',{...o,event:'nations'},'plan3'],
  r4:['Get the first half clear first, and then you can start to go.',{...o,event:'phases'},'plan3'],
  r5:['Two strides between them all the way, so keep the rhythm and sit still.',{...o,event:'bars'},'plan3'],
  r6:['You’d like to be quick, but a rail costs you more than a second does.',{...o,event:'championship',part:1},'plan3'],
  r7:['Everybody left in this can win it, so it’s about who keeps calm.',{...o,event:'final',part:2},'plan3']
 }),
 ...caller('end',{
  r1:['Clear round for {last}.',{...o,clean:true},'end'],
  r2:['That’s clear, for {country}.',{...o,clean:true},'end'],
  r3:['Clear, {time} on the clock.',{...o,clean:true},'end'],
  r4:['So that’s another clear, for {horse}.',{...o,clean:true,clears:[2,60]},'end'],
  r5:['{Last} finishes with one down.',{...o,faults:4,rails:1},'end'],
  r6:['Four faults, and that’s all.',{...o,faults:4,rails:1},'end'],
  r7:['Two down for {last}, so eight.',{...o,faults:8,rails:2},'end'],
  r8:['{Faults} faults, for {last}.',{...o,faults:[2,80]},'end'],
  r9:['Everything stayed up, but it took too long.',{...o,timeOnly:true},'end'],
  r10:['{Last} is through the finish. {Faults} faults.',{...o,faults:[5,80]},'end']
 }),
 ...expert('sum',{
  r1:['Really good, that, I never worried once.',{...o,clean:true},'sum'],
  r2:['That’s a proper clear round.',{...o,clean:true},'sum'],
  r3:['Lovely, and {he} looked like {he} could go round again.',{...o,clean:true},'sum'],
  r4:['Just the one down, and it didn’t take much.',{...o,rails:1,faults:4},'sum'],
  r5:['One rail’s annoying when the rest of it is that good.',{...o,rails:1,faults:4},'sum'],
  r6:['I’d go home and jump some small ones after that.',{...o,rails:[3,14]},'sum'],
  r7:['The team will be very happy with that.',{...o,clean:true,event:'nations'},'sum'],
  r8:['They’ll be hoping that’s the score they can drop.',{...o,faults:[8,80],event:'nations'},'sum'],
  r9:['Two down, and I think {she\'ll} know why.',{...o,rails:2},'sum'],
  r10:['Clear over all of it, and only the clock to be cross with.',{...o,timeOnly:true},'sum']
 }),
 ...caller('board',{
  r1:['{Clears} clear rounds now.',{...o,clears:[2,60]},'tally'],
  r2:['{Togo} still to come.',{...o,togo:[2,60]},'tally2']
 })
]
