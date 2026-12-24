import {see,type Texts} from '../text'
// The long threads, spoken. Nobody calls them that. Hanneke wants a number,
// Tomek wants a name, and Halvard has been looking for one himself.
export const threads:Texts={
 thetwo:[
  {lines:[
   see('Hanneke puts two stones on the window sill. The third one stays in her hand.'),
   '{Second}. {Place}.',
   'Before the third I do not talk. Today we do flat work.']},
  {lines:[
   'Nobody says the word today. Not the fence, not the number.',
   see('She looks at {horse}, who is looking at a wheelbarrow.'),
   '{He} thinks it is over. {He} should.']}],
 thepage:[
  {lines:[
   see('Tomek tears a page out of the notebook. He has never done that before.'),
   'It’s the list. {Stops} places where {he} says no.',
   '{He} doesn’t need it any more.',
   see('He folds it small and puts it in his own pocket.')]},
  {lines:[
   'I ask {him} how it was. {He} eats.',
   'I ask {him} again. {He} eats.',
   see('He is humming.'),
   'I think {he}’s forgotten it. I’m not going to remind {him}.']}],
 doweask:[
  {lines:[
   see('Hanneke has a list of the year’s shows in front of her. Some of them have a small cross.'),
   '{Stops} crosses. They are all {horse}.',
   'I am not cross with {him}. I want to know what we do in January.'],
   answers:[
    {say:'We go on asking {him}.',reply:['Then smaller, and earlier in the year.',see('She rubs out nothing. She turns the sheet over, and the back is empty.')]},
    {say:'{He} doesn’t have to. We’ll find shows without one.',reply:['Then you choose a year for what is not in it.','It can be done. Tell me before you enter, not after.']}]},
  {lines:[
   'I have watched {horse} say no at {stops} shows.',
   'In the field {he} jumps the trough, because it is in the way.',
   'So {he} can. Do we ask again next year?'],
   answers:[
    {say:'Yes. Until {he} says something else.',reply:['Good questions are short. We practise that.',see('She means you.')]},
    {say:'No. {He} has answered.',reply:['That is also respect.','It will cost you Sundays.']}]}],
 howhigh:[
  {lines:[
   '{Horse} is {age}. This year {he} jumps whatever you put up. That is what is dangerous about {age}.',
   'So I do not ask {him}. I ask you.',
   'How much, until {until}?'],
   answers:[
    {say:'Nothing over {limit}.',reply:['{Limit}.',see('She writes it on the wall beside the light switch, where you’ll see it every morning.')]},
    {say:'{Count} shows. Not one more.',reply:[see('She writes the number on the wall beside the light switch.'),'I can count that far.']},
    {say:'Let’s see what {he} offers.',reply:['{He} offers everything. I have just told you that.']}]},
  {lines:[
   see('Hanneke runs her thumb down {horse}’s spine, slowly, one vertebra after the other.'),
   'This closes last. After the teeth, after the knees. {He} is {age}, and it is still open.',
   'Give me a number before somebody gives you money.'],
   answers:[
    {say:'{Limit}, and not higher before {until}.',reply:['Say it again when {he} has won something.']},
    {say:'{Count} shows until {until}.',reply:['Then choose them. A show that you did not choose counts as well.']},
    {say:'{He}’s strong. I don’t want to hold {him} back.',reply:['No.','That is what everybody has said who had a good one at {age}.']}]}],
 thenumber:[
  {lines:[
   'I went past the light switch this morning, and it was still true.',
   see('She turns the light off, although it is dark outside.'),
   'Good.']},
  {lines:[
   see('The number is still on the wall beside the light switch. Hanneke has drawn a small tick behind it.'),
   'You can wash it off now. Or you leave it, for the next one.']},
  {lines:[
   see('Beside the light switch there is a clean patch on the wall.'),
   'I have washed it off. It only made the wall look dirty.']},
  {lines:[
   'There is a number on the wall. I can read it, and you can.',
   'I say this once. {Horse} would not have minded if you had kept to it.',
   see('She goes to the next box.')]}],
 therug:[
  {lines:[
   'The small rug doesn’t close at the front any more. I’ve let it out twice.',
   '{He}’s {age}.',
   see('He folds it so that {horse}’s name is on the inside.'),
   'It’s for the next one now.']},
  {lines:[
   'The lorry comes, and {he} goes on eating.',
   'When {he} was new, {he} told the whole yard about it every time.',
   see('Tomek listens for a moment, in case.'),
   'I miss it a bit.']}],
 saywhich:[
  {lines:[
   see('Tomek has {horse}’s notebook in his hand and no pencil.'),
   'I’m asking for {him}.',
   'Which one is the last? {He} doesn’t have to know. I do.'],
   answers:[
    {say:'{Place}. Then the field.',reply:['{Place}.','That day I’ll sew the plaits, with thread. Rubber bands are for when there’s another one.']},
    {say:'The last one before the winter.',reply:['So there are a few left.',see('He finds the pencil behind his ear, where it has been all the time.')]},
    {say:'{He}’ll tell us when it’s time.',reply:['{He} walks up the ramp every time.','{He} won’t tell you.']}]},
  {lines:[
   'With the others I never knew which one was the last. Afterwards somebody rang.',
   '{Call} is {age}. This time I’d like to know before.',
   see('He is looking at the plan on the wall and not at you.')],
   answers:[
    {say:'Then it’s {place}.',reply:[see('He goes over to the plan and touches it with one finger, very lightly.'),'I’ll tell {him} it’s an ordinary week.']},
    {say:'When the year is over, {he} stops.',reply:['The year. Good.','I’ll tell {him} in the evening. {He} listens better in the evening.']},
    {say:'I don’t know, Tomek.',reply:['No.',see('He writes something down after all. He doesn’t show you what.')]}]}],
 whitethread:[
  {lines:[
   see('There is white thread in {horse}’s plaits. Tomek has sewn every single one.'),
   'Don’t say anything to {him}.',
   '{He} thinks it’s a Sunday.']},
  {lines:[
   'I’ve walked {him} round once more than usual.',
   'There was no reason.',
   see('He lets go of the rein one finger at a time.')]}],
 plaits:[
  {lines:[
   see('Tomek has left the plaits in. He always takes them out before you drive.'),
   'Tonight {he} can keep them.',
   see('Behind you {horse} is pulling at the hay, as if it were any Sunday.')]},
  {lines:[
   'I’ve written it down. {Place}, {tall}, and that {he} looked out of the window at the first bridge.',
   see('He puts the rubber band round the notebook. Then he takes it off again.'),
   'There are eleven pages left. In the field there’s always something, too.']}],
 rubberbands:[
  {lines:[
   see('Tomek is taking out the plaits. There are rubber bands in them.'),
   '{Insecond} I sewed them.',
   '{He} didn’t notice any difference. {He} never does.']},
  {lines:[
   see('In the notebook there is a line under {second}, drawn with a ruler. Today’s date stands below it.'),
   'It’s only a line. You can write under it.']},
  {lines:[
   'I’d already told {him} that it was over. In the evening, when {he} listens.',
   'Now I’ve told {him} something else.',
   '{He} takes my word for it both times.']}],
 saidbefore:[
  {lines:[
   'I looked for {horse} on the list and {he} wasn’t there. Tomek says you had named the day.',
   'Before it came. I have been trying to do that for years.',
   'How did you know? Don’t tell me. I’d start looking for it.']},
  {lines:[
   'So {place} was the last one. {Horse}, {age}, and nobody carried {him} out.',
   'I went over and told Nattergal. He’s in favour.',
   'I said we were talking about somebody else.']}]
}
