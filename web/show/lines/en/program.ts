// The championships of the main menu go over several rounds, and what somebody brings along
// counts as much as what he does now. `carry` is what he brings, `lie` his place before this
// round, `cushion` how far he is in front of the next one, `chase` how far behind the first.
import {caller,expert} from '../../commentary'

const o={stage:'second'} as const,q={...o,event:'qualifier'} as const,t={...o,event:'title'} as const,d={...o,event:'threeday'} as const
// The faults of the qualifiers are forgotten in the final, so only the others count from the first day.
const long={event:['qualifier','nations']}
const later={...o,part:[2,5] as const}
export const program=[
 ...caller('task',{
  p1:['The first of three qualifiers, and nobody rides the final without them.',{...q,part:1},'plan2',5],
  p2:['The second qualifier, and the fences are five centimetres higher than in the first.',{...q,part:2},'plan2',1.5],
  p3:['The last qualifier, and only forty-five of them go on from here.',{...q,part:3},'plan2',5],
  p4:['This is the final, and they all start again from nothing.',{...t,part:1},'plan2',5],
  p5:['Two rounds for the title, and this is the first of them.',{...t,part:1},'plan2',1.5],
  p6:['The last round of the championship, and the fences are at {metres}.',{...t,part:2},'plan2',5],
  p7:['Dressage done, cross-country done, and now they still have to jump.',{...d,part:1},'plan2',5],
  p8:['Only the best twenty-five of the three-day event jump this last round.',{...d,part:2},'plan2',5],
  // Short ones, for they stand between the name of the rider and the first fence.
  s1:['The first of three qualifiers.',{...q,part:1},'plan2',6],
  s2:['The second of three qualifiers.',{...q,part:2},'plan2',6],
  s3:['The last of the three qualifiers.',{...q,part:3},'plan2',6],
  s4:['First of two rounds in the final.',{...t,part:1},'plan2',6],
  s5:['Round one of the final.',{...t,part:1},'plan2',6],
  s6:['This round is for the title.',{...t,part:2},'plan2',6],
  s7:['Last round of the final.',{...t,part:2},'plan2',6],
  p9:['Not one fault so far in this championship, for {last}.',{...later,...long,carry:0},'carry',2],
  p14:['Nothing down in the first round of the final, and now the second.',{...t,part:2,carry:0},'carry',3],
  p10:['The score so far for {last}, {carry} faults.',{...later,carry:[4,60],is:f=>Number.isInteger(f.carry)},'carry',2],
  p11:['{Lie:th} before this round, {last}.',{...later,lie:[2,40]},'lie',2],
  p12:['{Last} is in the lead before this round.',{...o,lie:1,cushion:[.01,99]},'lie',4],
  p13:['Nobody has fewer faults before this round than {last}.',{...o,lie:1,cushion:0},'lie',2]
 }),
 ...expert('task',{
  p1:['You don’t have to win a qualifier, you just have to still be there at the end of it.',q,'plan3',2],
  p2:['This is the one you lie awake for the night before.',t,'plan3',2],
  p3:['{Hers} horse galloped for nine minutes yesterday, so let’s see how careful {he} still is.',{...d,part:1},'plan3',2.5],
  p4:['When you lead you’ve only got something to lose, and your hands know it.',{...o,lie:1,cushion:[.01,99]},'nerve',3],
  p5:['One pole and the lead’s gone, and {she} know{s} that.',{...o,lie:1,cushion:[.01,3.99]},'nerve',4],
  p6:['{She} can have one down and still be in front, but you never ride like that.',{...o,lie:1,cushion:[4.01,7.99]},'nerve',4],
  p7:['A clear round now, and the others have to answer it.',{...later,lie:[2,8]},'nerve',2]
 }),
 ...caller('end',{
  p1:['{She} add{s} {faults}, and that makes {total}.',{...later,faults:[1,80],carry:[1,80],is:f=>Number.isInteger(f.total)&&Number.isInteger(f.faults)},'end',4],
  p2:['Clear, so it stays at {total}.',{...later,clean:true,carry:[1,80],is:f=>Number.isInteger(f.total)},'end',4],
  p3:['Clear again, and not one fault in the whole championship.',{...later,...long,clean:true,total:0},'end',5],
  p5:['Two clear rounds in a final, and you can’t do more than that.',{...t,part:2,clean:true,total:0},'end',5],
  p6:['Clear in the first round, and now it’s {faults}.',{...t,part:2,carry:0,faults:[1,80],is:f=>Number.isInteger(f.faults)},'end',4],
  p4:['The first faults of the championship for {last}, and it’s {faults}.',{...later,...long,carry:0,faults:[1,80],is:f=>Number.isInteger(f.faults)},'end',4]
 }),
 ...expert('sum',{
  p1:['Clear when it’s the final, that’s what you train for all year.',{...t,clean:true},'sum',3],
  p2:['Clear on the last day, with those tired legs, I’m so happy for {him}.',{...d,clean:true},'sum',3],
  p3:['That’s annoying, but there’s another round, and everybody has one down some time.',{...q,rails:1,part:[1,2]},'sum',2]
 })
]
