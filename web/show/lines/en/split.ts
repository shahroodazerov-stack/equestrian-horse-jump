// Against the clock: how far ahead of the leader or behind, at the fences where the display
// shows it too. This is the moment in which a jump-off is won or lost, so it is said first
// and with the name of whoever has to be beaten.
import {caller,expert,type When} from '../../commentary'

const up=(a:number,b:number,o:When={}):When=>({phase:'ride',up:[a,b],...o}),down=(a:number,b:number,o:When={}):When=>({phase:'ride',down:[a,b],...o})
export const split=[
 ...caller('split',{
  p1:['Up on {leader}, by {up:gap}.',up(.1,30)],
  p2:['Ahead of {leader}, by {up:gap}.',up(.1,30)],
  p3:['Quicker than {leader}, by {up:gap}.',up(.2,30)],
  p4:['Down on {leader}, by {down:gap}.',down(.1,30)],
  p5:['Behind {leader}, by {down:gap}.',down(.1,30)],
  p6:['{Leader} was quicker to here, by {down:gap}.',down(.2,30)],
  p7:['Hardly anything in it, but ahead. {Up:gap}.',up(.1,.3)],
  p8:['Hardly anything in it, but behind. {Down:gap}.',down(.1,.3)],
  p9:['Dead level with {leader}.',{phase:'ride',equal:true}],
  p10:['Not a tenth between them.',{phase:'ride',equal:true}],
  // For the lines where the next fence is already there.
  p17:['{Up:gap} up.',up(.1,30),'',-2.5],
  p18:['{Down:gap} behind.',down(.1,30),'',-2.5],
  // Against the last fence at which it was said.
  p11:['And in front now. {Up:gap}.',up(.1,30,{turned:true}),'',2],
  p12:['And behind now. {Down:gap}.',down(.1,30,{turned:true}),'',2],
  p13:['More again, {up:gap} now.',up(.1,30,{gained:[.1,30],turned:false}),'',1],
  p14:['Some of that has gone, {up:gap} left.',up(.1,30,{shed:[.1,30]}),'',1],
  p15:['Closing. {Down:gap}.',down(.1,30,{gained:[.1,30]}),'',1],
  p16:['It’s slipping, {down:gap} now.',down(.1,30,{shed:[.1,30],turned:false}),'',1]
 }),
 // Against the clock somebody rides beside you, and over the line one of the
 // two was first. That is said before the place on the board.
 ...caller('end',{
  m1:['Home ahead of {mate}, by {mateUp:gap}.',{mateUp:[.05,40],clean:true},'end',7],
  m2:['Clear, and that beats {mate}. {MateUp:gap} in it.',{mateUp:[.05,40],clean:true},'end',7],
  m3:['{Mate} is beaten, by {mateUp:gap}.',{mateUp:[.05,40]},'end',7],
  m4:['Neck and neck. {Last} gets there first. {MateUp:gap}.',{mateUp:[.01,.5]},'end',9],
  m5:['{Mate} gets home first, by {mateDown:gap}.',{mateDown:[.05,40]},'end',7],
  m6:['Clear. {Mate} was quicker, by {mateDown:gap}.',{mateDown:[.5,40],clean:true},'end',7],
  m7:['So close. {Mate} had it, by {mateDown:gap}.',{mateDown:[.01,.5]},'end',9],
  m8:['Nothing between them on the line, nothing at all.',{tie:true},'end',9],
  m9:['One down, and still ahead of {mate}.',{mateUp:[.01,40],faults:4,rails:1},'end',9],
  m10:['Quicker than {mate}, but the rail costs four seconds.',{cheap:true},'end',9]
 }),
 ...expert('sum',{
  m1:['You could hear the other one coming, and {he} just went.',{mateUp:[.01,1]},'sum',5],
  m2:['You win those in the turns, nowhere else.',{mateUp:[1,40],clean:true},'sum',4],
  m3:['One shorter turn and that’s the other way round.',{mateDown:[.01,1.2],clean:true},'sum',5],
  m4:['Four seconds for a rail, and it was there to be won.',{cheap:true},'sum',6],
  m5:['Come on, once more, that’s only one stride too many.',{mateDown:[.01,.6],clean:true},'sum',5],
  m7:['Oh, I like that, side by side and nobody gives up.',{mateUp:[.01,1]},'sum',5],
  m8:['That’s how you ride against somebody.',{mateUp:[.5,40],clean:true},'sum',4],
  m9:['You don’t look across, you just ride your own line.',{mateUp:[.5,40]},'sum',4],
  m10:['That one hurts, it was right there.',{mateDown:[.01,1.2],clean:true},'sum',5],
  m11:['I’d go straight back in and ride that again.',{mateDown:[.01,2.5],clean:true},'sum',4],
  m12:['Watch where the other one turns, and then turn there too.',{mateDown:[1.2,40],clean:true},'sum',3],
  m13:['There’s time to find at the start, there always is.',{mateDown:[1.2,40],clean:true},'sum',3],
  m14:['Just that one pole, and nothing wrong with the pace.',{cheap:true},'sum',6],
  m6:['It was all a bit wide, and the other one never waits.',{mateDown:[1.2,40],clean:true},'sum',3]
 }),
 // After a pole the display turns to somebody with as many, or to whoever has one more.
 ...caller('foe',{
  f1:['The one to beat now is {leader}.',{phase:'ride',same:true}],
  f2:['From here it’s against {leader}.',{phase:'ride',same:true}],
  f3:['Same faults as {leader}, so the clock decides.',{phase:'ride',same:true}],
  f4:['Still ahead of {leader}, if the rest stay up.',{phase:'ride',same:false}],
  f5:['It’s not all gone, they’re still in front of {leader}.',{phase:'ride',same:false}],
  f6:['That still beats {leader}.',{phase:'ride',same:false}]
 }),
 ...expert('time',{
  p1:['One short turn, that’s all it needs.',down(.1,.6,{left:[2,9]}),'split3',2],
  p2:['Keep coming, and don’t touch anything.',up(.1,30,{left:[2,9]}),'split3',2],
  p3:['That’s enough in hand to jump the last two properly.',up(.8,30,{left:[2,4]}),'split3',2],
  p4:['Somewhere {she} {has} to leave a stride out now.',down(.7,30,{left:[2,9]}),'split3',2]
 })
]
