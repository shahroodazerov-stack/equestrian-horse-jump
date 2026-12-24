import type {Texts} from '../text'
// The team and the big classes: who rides, what it stands at, which fence.
export const bigday:Texts={
 thefour:[
  {lines:['Your team is {a}, {b}, {c} and you. Three scores count, the worst one goes.']},
  {lines:['You ride with {a}, {b} and {c}, and you don’t drink with them tonight.']},
  {lines:['This time it is {a}, {b} and {c}, and the last team was {pos} {inplace}.']}],
 numbern:[
  {lines:['Number {n} is the difficult one, so walk it twice.']},
  {lines:['They all talk about {n}. I think the rails will come at {prev}.']},
  {lines:['{Count} fences. {N} is hard, the rest you have jumped before.']}],
 lastone:[
  {lines:['The other three have been in. I’ve got the scores here if you want them.'],answers:[
   {say:'Yes.',reply:['{A} {fa}, {b} {fb}, {c} {fc}. Have less than {most} and {worst1} drops out.']},
   {say:'No, after the round.',reply:['Okay. Shorten your left rein.']}]},
  {lines:['The other three are done, and I can tell you now or after your round.'],answers:[
   {say:'Yes.',reply:['All three clear. If you have a rail it does not count.']},
   {say:'Tell me afterwards.',reply:['Okay. Go in.']}]},
  {lines:['You are the last one for the team. The scores are up on the board behind you.'],answers:[
   {say:'Yes.',reply:['{A} {fa}, {b} {fb}, {c} {fc}, and the best three count.']},
   {say:'No.',reply:['Fine. Heels down.']}]},
  {lines:['Something happened to the team. I can tell you now or when you come out.'],answers:[
   {say:'Yes.',reply:['{Worst} is out, so your score counts whatever it is.']},
   {say:'No.',reply:['Then ride a normal round.']}]}],
 firstone:[
  {lines:['You go first for the team. Come straight back and tell them how it rides.']},
  {lines:['They have put you first. {A} wants to know from you how many strides you did.']}],
 thefourth:[
  {lines:['{Worst} had {most}, so your score counted.']},
  {lines:['Yours was the worst of the four, so it does not count. The others were good enough.']},
  {lines:['You did not want to know before. The other three had {sum} together.']},
  {lines:['{Pos} with the team. They want all four of you back in, on the horses.']}]
}
