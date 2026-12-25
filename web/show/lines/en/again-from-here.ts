// A round that has gone wrong is still a round. When three poles are down the player hears
// what is worth riding for from here, three fences in a row that stay up, and is told when it
// has worked. A stranger on television gets the other lines, that he might as well pull up.
import {caller,expert,type When} from '../../commentary'

const ask:When={phase:'ride',you:true,rails:[3,30],left:[4,40]},won:When={you:true,kept:3}
export const fromHere=[
 ...expert('dare',{
  f1:['Right, forget the score. I want to see the next three stay up.',ask,'dare'],
  f2:['Start again from this one, and just leave three in a row standing.',ask,'dare'],
  f3:['Never mind the faults now. Three clean ones in a row would do me.',ask,'dare'],
  f4:['There’s a good bit of the course left, so let’s see three in a row up.',ask,'dare'],
  f5:['I’d count again from here. Three up, and it’s a different round.',ask,'dare'],
  // For a course that goes from line to line, where there are three seconds between two of them.
  f6:['Now three in a row, please.',ask,'dare'],
  f7:['Right. Next three stay up.',ask,'dare'],
  f8:['Three clean ones from here.',ask,'dare']
 }),
 ...caller('dared',{
  f1:['That’s three in a row, all up.',won,'dared'],
  f2:['And there are the three she wanted.',won,'dared'],
  f3:['Three up. That’s more like it.',won,'dared']
 }),
 ...expert('dared',{
  f1:['There you go, that’s three.',won,'dared'],
  f2:['See, three in a row, and nothing clever about it.',won,'dared'],
  f3:['That’s the three I asked for, thank you.',won,'dared']
 }),
 ...expert('sum',{
  h1:['It was never easy after that many, but there’s nothing down after {railAt}.',{you:true,rails:[3,30],kept:[4,30],dryfoot:true},'sum',4],
  h2:['A round like that is hard to finish well, and nothing fell after {railAt}.',{you:true,rails:[3,30],kept:[4,30],dryfoot:true},'sum',4]
 })
]
