import {see,type Texts} from '../text'
// The night before, the walk, the minute at the gate, the round, the way home.
// The louder the day, the less is said. {A} {b} {c} are the three others of a
// team, and nothing here says whether they are men or women.
export const bigday:Texts={
 sevenoclock:[
  {lines:[
   see('Hanneke has put your boots in the corridor. They were clean. She has cleaned them.'),
   'You began {inplace}, at {tall}. Since then you have ridden {count} rounds.',
   'Tomorrow is one more. It has more people round it.']},
  {lines:[
   'There is nothing left that I can teach you tonight. It is half past nine.',
   see('She puts the key of the stable on the table and leaves it there.'),
   'If you cannot sleep: {he} is awake until eleven.']}],
 thedrawer:[
  {lines:[
   'The night before {place} I was at the stable at two. I did not tell you.',
   '{Horse} was asleep. I stood there for a while all the same.',
   'Tonight I go to bed.']},
  {lines:[
   'I keep the start lists of these days in a drawer. {Count}, since {place}. It does not close any more.',
   see('She gives you the one for tomorrow. There is no mark on it.'),
   'You keep this one.']}],
 thefour:[
  {lines:[
   '{A}, {b}, {c} and you. The best three count.',
   'One of you may go wrong, and tonight nobody knows which.',
   see('She has written the four names on a card, one under the other. None of them is underlined.')]},
  {lines:[
   '{A} asked me what you are like before a big one. I said: on time.',
   '{B} wanted to know whether you talk in the morning. I said no.',
   'That was what {b1} wanted to hear.']},
  {lines:[
   'The last one was {place}, and the team was {pos}.',
   '{A} will say the name at breakfast. Somebody always does.',
   'You pass the butter.']}],
 numbern:[
  {lines:[
   see('Hanneke walks beside you and says nothing until number {n}.'),
   'That one.',
   see('She waits until you have seen it yourself.')]},
  {lines:[
   '{Count} fences. Everybody here is talking about number {n}.',
   'So they will all ride to number {n}, and half of them will have a rail at number {prev}.']},
  {lines:[
   'You do not need me for this.',
   see('She walks it all the same, three fences behind you, with her hands behind her back.')]}],
 rug:[
  {lines:[
   see('Tomek takes the rug off and folds it. Then he folds it again.'),
   '{Call} doesn’t know what it says on the start list.',
   'I’ll tell {him} afterwards.']},
  {lines:[
   '{Call} has looked at all the people. {He} thinks they’ve come for the tractor.',
   see('Tomek wipes your left boot with his sleeve.'),
   'I’m leaving {him} that.']}],
 loudspeaker:[
  {lines:[
   '{Inplace} I said {he} doesn’t know what it says on the start list.',
   '{He} knows now. {He} heard the loudspeaker.',
   see('{Horse} turns one ear to the loudspeaker and one to Tomek.')]},
  {lines:[
   '{Inplace} I had to walk {him} round and round before you went in.',
   'Today {he} stands. {He} has watched four others go and wasn’t worried about any of them.']}],
 girth:[
  {lines:[
   see('Hanneke checks the girth. Then she checks it again.'),
   'It was tight {inplace} as well.']},
  {lines:[
   'After the bell you have forty-five seconds. Use thirty of them.',
   'Nobody has ever had a rail while walking.']},
  {lines:[
   see('Hanneke holds the reins while you shorten a stirrup.'),
   'Since {place} I have asked myself what I am still doing here.',
   'This.']}],
 lastone:[
  {lines:[
   'The other three have been in. You are the last.',
   'Do you want to know what it stands at?'],
   answers:[
    {say:'Yes.',reply:['{A} {fa}, {b} {fb}, {c} {fc}. The worst one goes.','If you are clear, {worst1}’s {most} never happened.']},
    {say:'No. Tell me afterwards.',reply:['Good.',see('She turns round, so that you can’t read it off her face either.')]}]},
  {lines:[
   see('{A1}, {b1} and {c1} are standing at the rail in their socks. All three have stopped talking.'),
   'Do you want to know why?'],
   answers:[
    {say:'Yes.',reply:['Three times nought. Yours is the one that nobody needs.','That does not happen often. Ride it for {him}.']},
    {say:'No. Tell me afterwards.',reply:['Good. It can wait.']}]},
  {lines:[
   'You are the last of the four. I have the number in my pocket.',
   'Do you want it?'],
   answers:[
    {say:'Yes.',reply:['{A} {fa}, {b} {fb}, {c} {fc}.','Three of four count. Be one of the three.']},
    {say:'No. Tell me afterwards.',reply:[see('She does up the button of the pocket.')]}]},
  {lines:[
   see('{Worst} comes out of the ring on foot, and {a} takes the horse.'),
   'You go in last. Do you want to know what that means?'],
   answers:[
    {say:'Yes.',reply:['{Worst1} has no score. So yours counts, whatever it is.','You can carry that or leave it here. I hold your jacket.']},
    {say:'No. Tell me afterwards.',reply:['Then you know it already.']}]}],
 firstone:[
  {lines:[
   'You go first for the team. Somebody has to come back and say what it rides like.',
   'So ride it, and come back, and say it.']},
  {lines:[
   '{A} wanted to go first. They have put you there.',
   see('{A1} stands at the gate with your jacket over one arm and nods.'),
   'I would have done the same.']}],
 thefourth:[
  {lines:[
   '{Worst} had {most}. Since you came in, nobody will read that.',
   see('{Worst1} has carried your jacket to the gate and does not want to give it back yet.')]},
  {lines:[
   'Yours was the one they could leave out.',
   see('{A} has kept a chair for you. It is the one with a back.'),
   'Next time it is somebody else’s. That is why there are four.']},
  {lines:[
   'You did not want to know. It stood at {sum}.',
   see('She takes a folded piece of paper out of her pocket and gives it to you.'),
   'I did not enjoy that.']},
  {lines:[
   '{Pos}. Go and stand with them.',
   see('There is room for four up there. {A}, {b} and {c} have already moved up.')]}],
 nextnumber:[
  {lines:[
   '{Inplace} you wanted to know the number, and then you were clear.',
   'Next time I tell you before you ask.']},
  {lines:[
   '{Inplace} you asked for the number, and then you had {faults}.',
   'Next time I say that I have not looked.']},
  {lines:[
   '{Inplace} you did not want the number, and you were clear.',
   'So we leave it like that. I have bought a jacket with a button.']},
  {lines:[
   '{Inplace} you did not want the number, and you had {faults}.',
   'It would not have helped. I have thought about it since {month}.']}],
 coldjacket:[
  {lines:[
   'Number {n}.',
   see('You say that you know.'),
   'Then we have talked about it.']},
  {lines:[
   see('Hanneke holds out your jacket. You notice only now that it is cold.'),
   '{Inplace}, over {count} fences, and all of them are still up.',
   'You may sit down for a moment.']},
  {lines:[
   'Put your jacket on. You are cold, and you do not notice it.',
   'We look at it on Tuesday. Not today, and not in the car.']}],
 theword:[
  {lines:[
   'I asked you what it was for, in {month}. You said one word.',
   see('She looks at the ring and not at you.'),
   'So. Loosen the girth.']},
  {lines:[
   'It has been in my calendar since {month}. Week twenty-seven.',
   'Now I have to write something else there.',
   see('She doesn’t take the pencil out.')]}],
 bigdrive:[
  {lines:[
   '{Call} is asleep standing up. {He} only does that after the big ones.',
   see('You drive for an hour, and nobody turns on the radio.')]},
  {lines:[
   'At the petrol station a man asked whether we’ve got something valuable in the back.',
   'I said a horse.',
   see('He looks in the mirror to see whether it’s still true.')]},
  {lines:[
   '{He} got two apples {inplace} from people I don’t know.',
   'Now {he} thinks it’s always like that there.']},
  {lines:[
   'I walked {him} for a long time before we loaded. There was nobody left on the grass.',
   '{He} ate everything. I’m only telling you.']}]
}
