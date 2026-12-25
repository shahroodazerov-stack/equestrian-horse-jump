// The picture after the line is the rider's own face, from far away and for two seconds
// and a half. She has ridden here herself and says what goes on in there. Short, for the
// fence that decided it comes next.
import {expert} from '../../commentary'

const one=['first','only'] as const
export const face=[
 ...expert('face',{
  a1:['That’s a relief, you can see it.',{stage:one,clean:true},'face'],
  a2:['{She} knew that was a good one.',{stage:one,clean:true,rubs:[0,1]},'face'],
  a3:['And breathe.',{stage:one,clean:true},'face'],
  a4:['Look at that face.',{clean:true},'face'],
  a5:['{She} heard those rubs as well.',{clean:true,rubs:[2,8]},'face'],
  a6:['I’d be smiling too.',{clean:true,rubs:0},'face'],
  a7:['Now {she} can tell us it was easy.',{stage:one,clean:true},'face'],
  a8:['Relief.',{clean:true},'face'],
  a9:['{She} can breathe again.',{clean:true},'face'],
  b1:['{She} know{s} which one it was.',{onlyRail:true,stage:one},'face'],
  b2:['Oh, that hurts.',{onlyRail:true,stage:one},'face'],
  b3:['{She} can’t believe that last one came down.',{onlyLast:true,stage:one},'face'],
  b4:['I know that look, I’ve had it.',{rails:[1,3],stage:one},'face'],
  b5:['{She} won’t sleep much tonight.',{onlyRail:true,stage:one},'face'],
  b6:['Annoyed, and fair enough.',{onlyRail:true},'face'],
  c1:['No, {she\'s} not happy.',{rails:[2,12]},'face'],
  c2:['We’ve all had one of those.',{rails:[3,12]},'face'],
  c3:['{She} just want{s} to get out of here now.',{rails:[4,14]},'face'],
  d1:['You always listen for the time, and {she} heard it.',{timeOnly:true},'face'],
  d2:['Nothing down and it still hurts, look.',{timeOnly:true},'face'],
  c4:['Not today.',{rails:[2,12]},'face'],
  e1:['Now {she} {has} to sit and watch the others.',{stage:'jumpoff',leads:true,togo:[1,30]},'face'],
  e2:['{She} know{s} that was quick.',{stage:'jumpoff',clean:true,leads:true},'face'],
  e3:['That’s what you get up at five for.',{stage:'jumpoff',leads:true,closer:true},'face'],
  e4:['Everybody looks at the clock first.',{stage:'jumpoff',clean:true},'face'],
  e5:['So close, and {she} know{s} it.',{stage:'jumpoff',clean:true,leads:false,offBy:[.01,.8]},'face'],
  e6:['One rail, and the whole day’s gone.',{stage:'jumpoff',rails:1,leads:false},'face'],
  e7:['{She} went for it, so no regrets.',{stage:'jumpoff',rails:[1,3],tempo:'quick'},'face']
 })
]
