// The last two fences of a round that is still clear. Nobody explains anything any more, and
// nobody is silent to the end either: one short sentence between two fences, and then the picture.
// `lag` is how far behind the leader he was when it was last compared, below nought ahead.
import {caller,expert,type When} from '../../commentary'

const off:When={stage:['jumpoff','only']},first:When={stage:'first'},two=(o:When={}):When=>({phase:'ride',left:2,...o}),one=(o:When={}):When=>({phase:'ride',left:1,...o}),three=(o:When={}):When=>({phase:'ride',left:3,stage:'jumpoff',...o}),near=(o:When={}):When=>({phase:'ride',left:[1,3],...off,...o})
export const home=[
 ...caller('home',{
  // Fences that follow at once leave time for two or three words.
  h1:['Two to jump.',two()],
  h21:['Two more.',two()],
  h22:['Just two now.',two()],
  h24:['This is the last.',one()],
  h25:['And one more.',one()],
  h26:['Last one now.',one()],
  h27:['Three left.',three()],
  h28:['Three more to go.',three()],
  h29:['Still clear, three left.',three()],
  h30:['Three left, and nothing in it.',three({lag:[-.3,.3]}),'',2],
  h31:['In front so far.',near({lag:[-30,-.3]}),'',1],
  h32:['Behind so far.',near({lag:[.3,3]}),'',1],
  h33:['This could be the lead.',near({lag:[-30,-.3]}),'',2],
  h34:['This is quick.',near({lag:[-30,-.6]}),'',1],
  h2:['Two more, and both of them have to stay up.',two()],
  h3:['Down to the last two.',two()],
  h4:['Two left, and still clear.',two()],
  h5:['Two more like that, please.',two(),'',-.5],
  h6:['Quick enough so far, and two left.',two({...off,lag:[-30,-.3]}),'',2],
  h7:['Two left, and this could be the lead.',two({...off,lag:[-30,-.2]}),'',2],
  h8:['Nothing in it, and two to jump.',two({...off,lag:[-.2,.2]}),'',2],
  h9:['Two left to find the time.',two({...off,lag:[.3,2]}),'',2],
  h10:['Behind on the clock, so it has to come from here.',two({...off,lag:[.3,2]}),'',2],
  h11:['Now it’s the last one.',one()],
  h12:['Just the last one.',one()],
  h13:['One left, and still clear.',one()],
  h14:['It’s all on this one.',one(off)],
  h15:['Over this, and {she\'s} back tonight.',one({...first,light:'evening'})],
  h16:['Over this, and {she\'s} in the jump-off.',one(first),'',1],
  h17:['One more for the jump-off.',one(first),'',1],
  h18:['If this stays up, it’s the lead.',one({...off,lag:[-30,-.7]}),'',2],
  h19:['The last one, and it’s going to be close.',one({...off,lag:[-.4,.4]}),'',2],
  h20:['{She} need{s} a good one here, and then run for home.',one({...off,lag:[.2,2]}),'',2]
 }),
 // Beside the line. Kindly, and once: it happens to everybody who learns it.
 ...caller('lost',{
  l1:['Very wide, that.',{phase:'ride',lost:true},'lost'],
  l2:['That’s the long way round.',{phase:'ride',lost:true},'lost'],
  l3:['Off the line, and next is {nat}.',{phase:'ride',lost:true},'lost']
 }),
 ...caller('still',{
  l1:['Still looking for {nat}.',{phase:'ride',lost:true},'still1',5],
  l2:['The next one is still {nat}.',{phase:'ride',lost:true},'still2',5]
 }),
 ...expert('still',{
  l1:['Slow down a moment. You can’t find a fence at this pace.',{phase:'ride',lost:true},'still3',5],
  l2:['Bring {him} back to a trot, have a look round, and it’ll come.',{phase:'ride',lost:true},'still4',5]
 }),
 ...expert('lost',{
  l1:['Look up, find the next fence, and turn.',{phase:'ride',lost:true},'lost',1],
  l2:['No hurry. Find the next one, and ride there.',{phase:'ride',lost:true},'lost'],
  l3:['We’ve all been lost out there, so look up.',{phase:'ride',lost:true},'lost']
 }),
 ...expert('home',{
  h9:['Go on, go on.',near(),'',-.5],
  h10:['That’s it, keep coming.',{phase:'ride',left:[2,3],clean:true}],
  h11:['Steady now.',{phase:'ride',left:[1,3]}],
  h12:['Don’t touch it.',one()],
  h13:['Come on, come on.',{phase:'ride',left:[1,2]},'',-.5],
  h1:['Never mind the clock now.',{phase:'ride',left:[1,2],...off}],
  h2:['Just keep the same canter.',two()],
  h3:['Wait for it. Wait.',one(),'',-.5],
  h4:['Listen how quiet it’s gone in here.',{phase:'ride',left:[1,2]}],
  h5:['I’m riding this one with {him}.',{phase:'ride',left:[1,2]}],
  h6:['Don’t chase it, there’s time.',{phase:'ride',left:[1,2],...off,lag:[-30,-.4]},'',1],
  h7:['Leave a stride out here, go on.',two({...off,lag:[.4,3]}),'',1],
  h8:['Sit still now, sit still.',one(),'',-.5]
 })
]
