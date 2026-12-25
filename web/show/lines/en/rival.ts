// Over the round of the one who rides after you in the jump-off and can still change your
// place (web/career/watch). Everybody in the hall knows what is needed. `leader` is whoever
// has to be beaten, {rider} the one in the ring. `scene` is where in the round it is said,
// and web/show/rival.ts knows from the sheet how it is going to end.
import {caller,expert,type Line} from '../../commentary'
const first={front:true} as const,open={scene:'in'} as const,rail={scene:'rail'} as const,near={scene:'near'} as const,end={scene:'end'} as const
export const rival:Line[]=[
 ...caller('rival',{
  i1:['The last one with a chance, {rider}. | And a clear in under {leadT}.',{...open,...first,leadClear:true}],
  i2:['One more who can take it from {leader}. | {Rider}, on {horse}.',{...open,...first}],
  i3:['{Leader} has to stand there and watch this one.',{...open,...first},'',-1],
  i4:['This is the round that decides it.',{...open,...first},'',-2],
  i5:['Still one to go, {rider}, on {horse}.',{...open,front:false}],
  i6:['It isn’t over yet. {Rider}, on {horse}.',open,'',-1],
  // A rail.
  r1:['It’s down, and that’s the class.',{...rail,...first,chance:'gone'}],
  r2:['And there goes the chance.',{...rail,chance:'gone'}],
  r3:['Down it comes. {She} can’t win it now.',{...rail,...first,chance:'gone'}],
  r4:['That’s down, but {she\'s} still in it.',{...rail,chance:'open'}],
  r5:['A rail, and it’s all on the clock now.',{...rail,chance:'open'}],
  // The last fence comes.
  n1:['One to jump, and there’s nothing in it.',{...near,close:true}],
  n2:['This is going to be hundredths.',{...near,close:true}],
  n3:['{She\'s} up on the clock.',{...near,close:false,quicker:true}],
  n4:['One to go, and {she\'s} quicker.',{...near,close:false,quicker:true}],
  n5:['{She\'s} behind, with one to go.',{...near,close:false,quicker:false}],
  n6:['Not quick enough so far.',{...near,close:false,quicker:false},'',-1],
  n7:['It only has to stay up.',{...near,clean:true,leadClear:false}],
  n8:['Clear, with one to go, and clear is enough.',{...near,clean:true,leadClear:false}],
  // Over the line.
  e1:['And the winner is {last}. {Time}.',{...end,fate:'takes'}],
  e2:['It’s gone. {Last} takes it.',{...end,fate:'takes'}],
  e3:['Right at the end of the class, and that takes it.',{...end,fate:'takes'},'',-1],
  e4:['{Time}, and it isn’t enough. {Leader} wins.',{...end,fate:'holds',across:true}],
  e5:['It stays where it is. {Leader} wins.',{...end,fate:'holds'}],
  e6:['Not enough. The leader has won it.',{...end,fate:'holds'},'',-1],
  e7:['Quicker. {Leader} goes down a place.',{...end,fate:'passes'}],
  e8:['That’s quicker, so everybody moves down one.',{...end,fate:'passes'},'',-1],
  e9:['{Time}. {Leader} keeps the place.',{...end,fate:'behind',across:true}],
  e10:['That doesn’t change anything on the board.',{...end,fate:'behind'},'',-1]
 }),
 ...expert('rival',{
  n1:['I couldn’t watch this if I was the leader.',{...near,...first,close:true}],
  n2:['Don’t look at the clock now.',{...near,close:true}],
  e1:['You think you’ve got it, and then somebody comes and does that.',{...end,fate:'takes'}],
  e2:['That’s so hard, to be that close and then lose it.',{...end,fate:['takes','passes'],close:true}],
  e3:['That’s a horrible few minutes when you’re in front, I can tell you.',{...end,fate:'holds'}],
  e4:['You lose that much in one turn, that’s how close it is.',{...end,fate:'holds',close:true}],
  e5:['Good round, though. There was never a moment to breathe in that.',{...end,fate:['holds','behind'],clean:true,across:true},'',-1]
 })
]
