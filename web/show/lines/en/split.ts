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
