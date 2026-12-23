import {see,type Texts,type Answer} from '../text'
// A question, a silence, a decision. Dates and amounts. She knows little about
// horses and says so, and her questions are better than they sound.
const when:Answer[]=[
 {say:'This August.',reply:[see('She writes it on her start list, in pencil.'),'August. I’ll be at the rail at half past eight.']},
 {say:'Next August. She should have the year.',reply:['That is another twelve months of hay. We’ll share it.','It’s what George would have said. George never won anything.']},
 {say:'I can’t give you a date.',reply:['Then I can’t give you a horse.',see('She folds the note along the old crease.'),'Thank you. That was an answer.']}]
export const philippa:Texts={
 note:[
  {lines:[
   'You stopped {inplace} before you had to. I’d like to know what you saw.',
   see('She listens to the end and asks nothing else about it.'),
   'My husband left seven horses and one note.',
   see('It is in pencil. “Dublin, if she is allowed to take her time.”'),
   '{Mare} is seven, and I know nothing about horses. When?'],answers:when},
  {lines:[
   'I’ve asked four people about you. They were all very nice, so I learnt nothing.',
   'Then I read the results. {Place}, {tall}, a nought.',
   'My husband left seven horses and one note.',
   see('It is in pencil. “Dublin, if she is allowed to take her time.”'),
   '{Mare} is seven. When?'],answers:when},
  {lines:[
   see('A woman in a camel coat holds out the start list. “Which of these is the good number?”'),
   see('You show her the nought behind {horse}.'),
   'I thought so. My husband bred horses for thirty years, and I never asked.',
   see('She has his note with her. “Dublin, if she is allowed to take her time.”'),
   '{Mare} is seven. When?'],answers:when}],
 heard:[
  {lines:[
   '{Place}, {month}. There is an {letter} behind {horse}. I had to look it up.',
   'I don’t mind the {letter}.',
   'I mind that I had to look it up.']},
  {lines:[
   'A man I had never met told me at dinner that {horse} didn’t finish {inplace}.',
   'He was very kind about it. They are all very kind.',
   'I’d have liked to be able to say that I knew.']},
  {lines:[
   '{Faults} faults {inplace}. I asked the man beside me whether that is a lot. He said it was a pity.',
   'So it is a lot.',
   'Next time I’d like to hear it from you. It needn’t be long.']}],
 august:[
  {lines:[
   'You said August. It is {now}.',
   'Dublin is in the calendar {shows} more before then. I counted.',
   'I can take a no. I can’t take it in September.']},
  {lines:[
   'George always said “soon”. He said it for thirty years.',
   'You said August, which I prefer.',
   'Is it still August?']}],
 slowly:[
  {lines:[
   see('Philippa is standing by herself at the rail, looking down at her start list.'),
   '{Weeks}.',
   'I would have sold {him} after ten.',
   see('She writes a nought beside {horse}, and under it the date, in pencil.')]},
  {lines:[
   'Tell me what I have just seen. From number one, please, and slowly.',
   see('She writes down every fence.'),
   'I want to get it right when I tell him.']}],
 figure:[
  {lines:[
   'You owe money. The feed merchant told me, and he was very nice about it.',
   'I had two lorries and an overdraft for nine years. What is the figure?'],
   answers:[
    {say:'{Money}.',reply:['Thank you. I shall pay for {horse}’s hay in advance.','By {until} I’d like to see a nought. The other kind.']},
    {say:'It’s under control.',reply:['I used to write that to the bank.',see('She puts her pencil away.')]}]},
  {lines:[
   see('Philippa puts a sheet of squared paper on the table, and a pencil.'),
   'What comes in on the left, what goes out on the right. I’ll look out of the window.'],
   answers:[
    {say:'Minus {money}. There it is.',reply:['Mine had one more nought.','I’ll pay {horse}’s hay in advance. By {until} it should be even.']},
    {say:'I’d rather not write it down.',reply:[see('She folds the empty sheet and puts it in her bag.'),'Then I know roughly how much it is.']}]}],
 september:[
  {lines:[
   'It is {now}.',
   see('There is nothing else in the letter.')]},
  {lines:[
   'I’ve given back the hotel room in Dublin.',
   'I expect there were reasons.',
   'I’d have liked to hear them while I still had the room.']}],
 habit:[
  {lines:[
   'I was in Dublin in August. Nobody I knew was riding.',
   'I stayed until the last class. One gets into the habit.']},
  {lines:[
   'Dublin was very good this year. I understood nearly all of it.',
   'There was nobody there to tell.']}],
 bank:[
  {lines:[
   '{Cash} in the bank, and {worth} in the box.',
   see('{Horse} is scratching {himself} on the door.'),
   'We had seven of those. The bank never understood it either.']},
  {lines:[
   'If you sold {horse}, you would never have to put off a bill again.',
   see('She looks at {him} for a while.'),
   'I can see that it isn’t a solution.']}]
}
