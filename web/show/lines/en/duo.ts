// Two riders on one computer. There is no class around them, only the other one, who sits
// beside them. Names that people type in can't be recorded, so what matters is said without.
import {caller,expert} from '../../commentary'

const home=(f:{time?:number})=>f.time!==undefined,strong=30
export const duo=[
 ...caller('who',{
  dd1:['{Rider} goes first, with {horse}.',{duo:1},undefined,strong],
  dd2:['And now {rider}, with {horse}.',{duo:2},undefined,strong]
 }),
 ...caller('task',{
  dd1:['Whoever goes first only has to worry about the fences.',{duo:1},'plan',strong],
  dd2:['Two riders, one course, and the other one’s watching.',{duo:1},'plan',strong],
  dd3:['Clear already, so nothing can fall now.',{duo:2,leadClear:true},'plan',strong],
  dd4:['There were faults before, so there’s room here.',{duo:2,leadF:[4,80]},'plan',strong],
  dd5:['The first one never got home, so there’s nothing to chase.',{duo:2,lone:true},'plan',strong]
 }),
 ...expert('task',{
  dd1:['Leave them all up, and the other one has to come after you.',{duo:1},'plan2',strong],
  dd2:['You’ve seen one go round already, so turn a bit shorter than that.',{duo:2,leadClear:true},'plan2',strong],
  dd3:['You don’t need to be quick here, you need to be clear.',{duo:2,leadF:[4,80]},'plan2',strong]
 }),
 // The first of the two is home. Nothing is decided.
 ...caller('board',{
  dd1:['So a pole won’t do now. It has to be clear and quick.',{duo:1,phase:'after',clean:true},'top',strong],
  dd2:['Clear. The other one’s gone a bit quiet.',{duo:1,phase:'after',clean:true},'top',strong],
  dd3:['Just the one down. That can be beaten, but it won’t be easy.',{duo:1,phase:'after',rails:1,faults:[4,7],is:home},'top',strong],
  dd4:['Right, change places. There’s plenty of room to beat that.',{duo:1,phase:'after',faults:[8,80],is:home},'top',strong],
  dd5:['So the other one only has to get home.',{duo:1,phase:'after',is:f=>!home(f)},'top',strong],
  // The second one is home, and it is.
  dd6:['Quicker, and that wins it.',{duo:2,phase:'after',leads:true,leadBy:[.01,60]},'top',strong],
  dd7:['Fewer faults, so that wins it.',{duo:2,phase:'after',leads:true,faults:[1,80],lone:false,is:f=>home(f)&&f.leadBy===undefined},'top',strong],
  dd8:['Clear, and that wins it.',{duo:2,phase:'after',leads:true,clean:true,is:f=>f.leadBy===undefined},'top',strong],
  dd9:['Not quick enough, so the first one takes it.',{duo:2,phase:'after',leads:false,offBy:[.01,60]},'top',strong],
  dd10:['Too many faults, so the first one takes it.',{duo:2,phase:'after',leads:false,place:2,is:f=>f.offBy===undefined},'top',strong],
  dd11:['Not home, so the first one takes it.',{duo:2,phase:'after',is:f=>!home(f)&&f.leadF!==undefined},'top',strong],
  dd12:['The same time, to the hundredth, and you’ll have to ride that again.',{duo:2,phase:'after',leads:false,place:1,is:home},'top',strong],
  dd14:['Getting home was enough, and that wins it.',{duo:2,phase:'after',leads:true,faults:[1,80],lone:true},'top',strong],
  dd15:['It was only the clock, and that can be beaten.',{duo:1,phase:'after',timeOnly:true,faults:[1,7]},'top',strong],
  dd16:['One stop in there, so that can be beaten.',{duo:1,phase:'after',rails:0,timeOnly:false,faults:[4,7],is:home},'top',strong],
  dd13:['Neither of them gets home, and that means a rematch.',{duo:2,phase:'after',is:f=>!home(f)&&f.leadF===undefined},'top',strong]
 }),
 ...expert('board',{
  dd1:['That was close, and I’d ask for another one.',{duo:2,phase:'after',leads:false,offBy:[.01,1]},'top2',6],
  dd2:['Half a second. That’s one turn.',{duo:2,phase:'after',leads:true,leadBy:[.3,.7]},'top2',6],
  dd3:['Same course again, and I think it goes the other way.',{duo:2,phase:'after',is:home},'top2',5]
 }),
 // How the two lie, for the seconds in which it is so. `other` is how far he is behind the other one, below 0 in front.
 ...caller('beside',{
  sd1:['Side by side.',{near:true,other:[-.3,.3]},'side1'],
  sd2:['Stride for stride, the two of them.',{near:true,other:[-.3,.3]},'side2'],
  sd3:['You could throw a blanket over both of them.',{near:true,other:[-.45,.45]},'side3'],
  sd4:['In front, and the other one is right behind.',{other:[-1,-.15]},'side4'],
  sd5:['Behind, but only just.',{other:[.15,.8]},'side5'],
  sd6:['There’s daylight between them now.',{other:[-9,-1.2]},'side6'],
  sd7:['The other one is getting away.',{other:[1.1,9],swing:[.15,9]},'side7'],
  sd8:['Coming back at the other one.',{other:[.1,3],swing:[-9,-.15]},'side8']
 }),
 ...expert('beside',{
  sd1:['Don’t look across. Ride your own line.',{near:true,other:[-.5,.5]},'side9'],
  sd2:['The horses know it as well. Look at the ears.',{near:true,other:[-.5,.5]},'side10'],
  sd3:['The other one was shorter round there.',{swing:[.25,9]},'side11'],
  sd4:['That’s time out of the other one, there.',{swing:[-9,-.25]},'side12'],
  sd5:['Now you have to go. There’s not much left.',{other:[.3,1.6],left:[2,4],clean:true,is:f=>!f.theirs},'side13'],
  sd6:['Two left, keep them up and it’s yours.',{other:[-9,-.4],left:2,clean:true},'side14',2]
 }),
 // The first pole of the other one, and those after it.
 ...caller('theirs',{
  sd1:['And the other one has a rail down.',{theirs:1},'theirs1'],
  sd2:['That was a pole for the other horse.',{theirs:1},'theirs1'],
  sd3:['Another one down for the other horse.',{theirs:[2,20]},'theirs2']
 }),
 ...expert('theirs',{
  sd1:['The other one has hit one. Just leave them all up now.',{theirs:1,clean:true},'theirs1',1],
  sd2:['One each, so it’s the clock again.',{theirs:1,rails:1,faults:4},'theirs1',3],
  sd3:['It’s falling apart for the other one. No need to rush.',{theirs:[2,20],clean:true},'theirs3']
 })
]
