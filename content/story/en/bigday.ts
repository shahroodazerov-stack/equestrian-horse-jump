import type {Texts} from '../text'
// The team and the big classes: who rides, what it stands at, which fence.
export const bigday:Texts={
 thefour:[
  {lines:['Your team is {a}, {b}, {c} and you. Three scores count, the worst one goes.']},
  {lines:['You ride with {a}, {b} and {c}. Don’t drink with them tonight, they can take it.']},
  {lines:['{A}, {b} and {c} this time. The last team was {pos} {inplace}.']}],
 numbern:[
  {lines:['Number {n} is the difficult one. Walk it twice.']},
  {lines:['They all talk about {n}. I think the rails will come at {prev}.']},
  {lines:['{Count} fences. {N} is hard, the rest you have jumped before.']}],
 lastone:[
  {lines:['The other three have been in. Do you want the scores?'],answers:[
   {say:'Yes.',reply:['{A} {fa}, {b} {fb}, {c} {fc}. Have less than {most} and {worst1} drops out.']},
   {say:'No, after the round.',reply:['Okay. Shorten your left rein.']}]},
  {lines:['The other three are done. Do you want to know?'],answers:[
   {say:'Yes.',reply:['All three clear. If you have a rail it does not count.']},
   {say:'Tell me afterwards.',reply:['Okay. Go in.']}]},
  {lines:['You are the last one for the team. Do you want the scores?'],answers:[
   {say:'Yes.',reply:['{A} {fa}, {b} {fb}, {c} {fc}. The best three count.']},
   {say:'No.',reply:['Fine. Heels down.']}]},
  {lines:['Something happened to the team. Do you want to know before you go in?'],answers:[
   {say:'Yes.',reply:['{Worst} is out. Your score counts, whatever it is.']},
   {say:'No.',reply:['Then ride a normal round.']}]}],
 firstone:[
  {lines:['You go first for the team. Come straight back and tell them how it rides.']},
  {lines:['They have put you first. {A} wants to know from you how many strides you did.']}],
 thefourth:[
  {lines:['{Worst} had {most}, so your score counted. Okay.']},
  {lines:['Yours was the worst of the four, so it does not count. The others were good enough.']},
  {lines:['You did not want to know before. The other three had {sum} together.']},
  {lines:['{Pos} with the team. They want all four of you back in, on the horses.']}]
}
