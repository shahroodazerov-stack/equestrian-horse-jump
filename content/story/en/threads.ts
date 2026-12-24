import type {Texts} from '../text'
// The young horse and its limit, the old one and its last show.
export const threads:Texts={
 howhigh:[
  {lines:['{Horse} is {age}, and people will want to see {him} jump high.','What is the limit until {until}?'],answers:[
   {say:'Nothing over {limit}.',reply:['{Limit}, and I hold you to that.']},
   {say:'{Count} shows, no more.',reply:['Okay. I count them.']},
   {say:'I don’t want a limit.',reply:['No. That is how you break a horse.']}]},
  {lines:['I want a number from you for {horse}. {He} is {age}, the back is not finished.'],answers:[
   {say:'{Limit} until {until}.',reply:['Good. Also when {he} has won something.']},
   {say:'{Count} shows until {until}.',reply:['Then choose good ones.']},
   {say:'{He}’s strong enough for more.',reply:['I don’t like it.']}]}],
 thenumber:[
  {lines:['You kept to it with {horse}, that is good.']},
  {lines:['We had a limit for {horse} and you kept it, good.']},
  {lines:['We had an agreement about {horse} and you did not keep it.']},
  {lines:['You gave me your word about {horse} and I should have had it in writing.']}],
 saywhich:[
  {lines:['{Call} is {age}. When do we stop with {him}?'],answers:[
   {say:'After {place}.',reply:['Okay. I’ll plait {him} properly for that one.']},
   {say:'At the end of the season.',reply:['Good. I’ll ask about a field.']},
   {say:'I don’t know yet.',reply:['Think about it soon, because the legs won’t get better.']}]},
  {lines:['I need to know about {horse}. {He}’s {age}. Which show is the last one?'],answers:[
   {say:'{Place}.',reply:['{Place}, I’ve written it down.']},
   {say:'The last one before winter.',reply:['Okay. That’s still a few.']},
   {say:'We’ll see how {he} goes.',reply:['Okay. Tell me in time, please.']}]}],
 rubberbands:[
  {lines:['You said {second} was the last one for {him}. So what was this?']},
  {lines:['We agreed on {second}, {he}’s {age}, you know that.']},
  {lines:['You said {he} stops at the end of the year. Did I get that wrong?']}]
}
