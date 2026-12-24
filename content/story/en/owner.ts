import {see,type Texts,type Answer} from '../text'
// The second note, the leg, the lorry, and what is heard of a horse afterwards.
// Nobody here is told what would have been right.
const dublin:Answer[]=[
 {say:'We’re going to Dublin.',reply:[see('The cold bandages are the first thing that Tomek packs.'),'Then I’ll load {him} last. That’s an hour less on that leg.']},
 {say:'No Dublin. I’ll tell Philippa why.',reply:[see('It is a short call. “Which leg?” she asks. And then: “Is {he} in pain?”'),'{He}’s eating. Tell her that {he}’s eating.']},
 {say:'No Dublin. Philippa needn’t know about the leg.',reply:['She’ll ask me. She always asks me last.']}]
const know:Answer[]=[
 {say:'Tomek will write it down for him.',reply:[see('It comes to four pages. “Wheelbarrow” is in there twice, once underlined.')]},
 {say:'That {he} isn’t slow. I was in a hurry.',reply:['I’ll tell him the first half.']}]
export const owner:Texts={
 condition:[
  {lines:[
   'George left a second note. I haven’t shown it to you, because it isn’t kind.',
   see('“{Second}: Dublin, {tall}, the summer he is eight. Or he goes to somebody who can.”'),
   'There is somebody who can. He has rung twice, and he was very quick both times.',
   'I’m asking you first. This August?'],answers:[
   {say:'This August.',reply:[see('She writes your name on the note. Under it she writes another one, in brackets.'),'The brackets are in case it turns into September.']},
   {say:'Then he should go to the man who rang.',reply:['Most people would have said August and hoped.',see('She puts the note back into its envelope.')]}]},
  {lines:[
   '{Horse} is {age} now. You said August, and one has gone by.',
   'A man has asked me for {him}. He says Dublin, and he says when.',
   'I’d like it to be you. But I’d like it to be somebody.',
   see('Both names are on her list, yours first.')],answers:[
   {say:'This August. With me.',reply:['Then he can have {him} in September, or not at all.',see('She puts the other name in brackets.')]},
   {say:'Let him have {him} now.',reply:[see('Philippa looks at you for quite a long time.'),'The lorry can come on Thursday. Thank you for not making me wait.']}]},
  {lines:[
   see('Philippa has a photograph with her: a gelding behind a gate, and half a thumb in the corner.'),
   'That is {second}. The thumb is George’s.',
   'He is eight. The note says Dublin, {tall}, this summer, or sell.',
   'I have an offer for that in writing. I haven’t got you in writing.'],answers:[
   {say:'Write it down. August.',reply:[see('She writes it on the back of the photograph, with the year.'),'If August goes by, so does he. I’d rather say that now than then.']},
   {say:'Take the offer.',reply:['It’s a good one. I was hoping it would be worse.',see('She leaves the photograph on the table.')]}]}],
 halfpasteight:[
  {lines:[
   see('Philippa is at the rail. It is half past eight, and she has been there since eight.'),
   'I said that I would be. You walk, and I’ll count.',
   see('She counts the fences on her fingers and starts again at eleven.')]},
  {lines:[
   'I’ve brought two pencils. George’s always broke at the good part.',
   see('It is half past eight. She has drawn a small empty box beside {horse}.')]},
  {lines:[
   'Fourth row, grey hat. That is the man in the brackets.',
   see('The man in the grey hat is reading the start list. He has a pencil too.'),
   'He’s very nice. I hope he has come for nothing.']},
  {lines:[
   'He asked if he might look at {horse} in the stable. I said, on Monday.',
   'On Monday we shall know whose stable.',
   see('She opens her start list and doesn’t look up again.')]}],
 legs:[
  {lines:[
   see('Tomek has a hand round each of {horse}’s front legs. He stays like that and says nothing.'),
   'The left one is warmer than the right. Not by much.',
   '{Outs} shows since {month}. {He} can still do Dublin, I think.',
   'What {he} can do after Dublin, I don’t know.'],answers:dublin},
  {lines:[
   'This morning {he} got up with the right leg first. It’s always the left.',
   '{Outs} shows since {month}, and Dublin is in {togo}.',
   'Now I’ve told you. I’d sooner have told you something about the hay.'],answers:dublin}],
 bill:[
  {lines:[
   see('Clear in Dublin. {Horse} is standing on three legs.'),
   'The vet says {off}. I asked him twice.',
   'I’ve written both of them down, the nought and the leg. On the same page.']},
  {lines:[
   see('{Horse} holds the left leg just above the straw, as if the straw were hot.'),
   'The vet says {off}.',
   'I’ll stay here tonight. There’s a chair.']},
  {lines:[
   'I’ve had my hand on that leg four times. Cold.',
   'Colder than my hand.',
   'I wouldn’t ask {him} that again before the winter.']}],
 trot:[
  {lines:[
   '{Off} of walking in hand. This morning {he} pulled, so I ran.',
   see('Tomek is out of breath.'),
   'One, two, one, two. All four the same.']},
  {lines:[
   see('Tomek trots up the road with {horse}, away from you and back again.'),
   'Don’t look. Listen.',
   'Four times the same sound. {He}’s sound.']}],
 thecost:[
  {lines:[
   'A nought came from Dublin, and a bill from the vet. They are in the same drawer.',
   'I wanted an August and you gave me one. Neither of us asked {horse}.',
   '{He} stays with you until {he} is old. There’s no month on that.']},
  {lines:[
   '{Off} of walking in hand, I hear. And no nought.',
   'The other gentleman doesn’t want {him} now. He was very nice about it.',
   'So {he} stays. I’d have liked a better reason.']},
  {lines:[
   'I know what a tendon is now. I looked it up.',
   see('A box of carrots has come with the letter. It is addressed to {horse}.'),
   '“If she is allowed to take her time.” I had only ever read the first word.']}],
 waits:[
  {lines:[
   'I rang the man in the brackets. It won’t be this August.',
   'He wanted to know which one, then. I said that the leg decides that.',
   see('Her start list for Dublin is in the envelope. She has put next year’s date on it.')]},
  {lines:[
   'You told me in {month}. George would have told me in October.',
   'How is the leg? You needn’t write much. “Cold” would do.']}],
 thelorry:[
  {lines:[
   'It is {now}.',
   'The lorry comes on Thursday. There is a door there with {horse}’s name on it already.',
   'Is there anything that he ought to know?'],answers:know},
  {lines:[
   'I know about the leg from Tomek. I had to ask him.',
   'I would have waited. I only ever want to know what for.',
   'The lorry comes on Thursday. Is there anything that he ought to know?'],answers:know},
  {lines:[
   'The other name isn’t in brackets any more.',
   'It’s nothing you said. You didn’t say anything.',
   'The lorry comes on Thursday. What ought he to know?'],answers:know}],
 hishand:[
  {lines:[
   'Tomek’s four pages are hanging on the door of the box there, behind glass.',
   'He asked me what the matter was with the wheelbarrow. I said that I don’t ride either.']},
  {lines:[
   'He wasn’t in Dublin with {horse} this August. {He} isn’t slow, he tells me.',
   'I said that I had heard that somewhere.',
   see('There is a photograph in the letter. {Horse} is looking at something that isn’t in it.')]},
  {lines:[
   'He has sent me a picture from Dublin. {Horse}, in August, and nothing on the ground.',
   'He hadn’t written anything with it. I thought that was decent of him.',
   'I’m telling you so that you don’t have to hear it at dinner.']}],
 seen:[
  {lines:[
   '{Call} is here. Two rows down, the box with the flowers.',
   see('Tomek has been gone for half an hour. There is hay on his sleeve.'),
   'Their net was too low. I’ve hung it up higher.']},
  {lines:[
   'I saw {call} at the washing stand. A girl was holding {him}, with both hands.',
   'I asked if {he} still lies down after the oats. She said, how do you know that?',
   'I said they all do.']},
  {lines:[
   see('Somebody in a blue jacket leads {horse} past. {He} stops and looks across at you and Tomek.'),
   'That’s only the bucket.',
   see('Tomek holds it up all the same.')]}],
 inthelist:[
  {lines:[
   '{Call} was {pos} {inplace}. With Valentin.',
   'It doesn’t say whether {he} ate.']},
  {lines:[
   see('Tomek has cut a line out of a result list: Valentin Thorau, {horse}, {pos}.'),
   'That’s in the notebook now. I took the rubber band off again for it.']},
  {lines:[
   '{Pos} {inplace}, {horse}. They print the rider first and then the horse.',
   'I read it the other way round.']}],
 inthepost:[
  {lines:[
   see('There is a letter. “To the groom”, it says, and the name of the village.'),
   '{Horse} won’t go past a wheelbarrow, they write. What are they doing wrong?',
   'I’m writing back: move the wheelbarrow.']},
  {lines:[
   'They’ve sent a photograph. {Horse} is in a field, and beside {him} there’s a goat.',
   'They ask if {he} was always like that with goats.',
   see('He turns the photograph over, in case there is more on the back.')]},
  {lines:[
   'A card. “{Horse} is well and has eaten the gloves.”',
   'It doesn’t say whose.']}],
 sentback:[
  {lines:[
   'The other man gave me a date in four seconds. I ought to have noticed that.',
   '{Mare} came back on Tuesday. She is slow, he says.',
   'You wouldn’t give me a date at all. I’ve come round to that.',
   'May she come to you? I won’t ask when.'],answers:[
   {say:'The box by the window is free.',reply:[see('She gives you George’s note. She doesn’t need it back.'),'We’ll share the hay. I shan’t ask about the rest.']},
   {say:'I haven’t the time for her either.',reply:['Then at least I know before the lorry is here.']}]},
  {lines:[
   see('Philippa has George’s note with her again. It has worn through along the fold.'),
   '{Mare} has been with somebody else since {month}. Nobody there read it to the end.',
   '“If she is allowed to take her time.” She needs a box, and no month.'],answers:[
   {say:'She can have the one by the window.',reply:[see('She gives you the note. She doesn’t need it back.'),'We’ll share the hay. I shan’t ask about the rest.']},
   {say:'I can’t give her that.',reply:['No. You said so the first time as well.',see('She folds the note along the worn edge, very carefully.')]}]}],
 nodate:[
  {lines:[
   'George’s notes are used up. There isn’t one for this horse.',
   see('In the photograph a thin horse is standing in a very large field.'),
   'He is five, and he is called {third}. I’d have to write it myself, and I wouldn’t know what.'],answers:[
   {say:'Leave it empty. Send me the horse.',reply:[see('She puts a blank sheet into the envelope with his papers.'),'We’ll share the hay, as always.']},
   {say:'Not this year.',reply:['That is a date too, in its way.']}]},
  {lines:[
   'I have one more horse. {Third}, five years old.',
   'There’s no note, no month and no other gentleman.',
   see('She has left her pencil at home. She mentions it.')],answers:[
   {say:'Then he’d better come.',reply:['On Thursday. That’s for the lorry, it isn’t a date.']},
   {say:'Not this year.',reply:['Good. I’ll tell him. He’s eating, he won’t mind.']}]}]
}
