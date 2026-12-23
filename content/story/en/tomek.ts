import {see,type Texts} from '../text'
// He talks about the horse, in the present tense, one thing at a time. If he is
// worried, the horse is worried. When a horse is gone, he talks about the feed.
export const tomek:Texts={
 notebook:[
  {lines:[
   see('Tomek opens a new school notebook, the {nth}. The name he writes on it is not on any start list.'),
   '{Nick}. It means {meaning}.',
   '{He} is {horse} when there are people.']},
  {lines:[
   '{He} has a second name since yesterday. {Nick}.',
   see('He says it once more, not loud. {Horse} turns one ear.'),
   'One ear is yes. Two ears is food.']}],
 puddle:[
  {lines:[
   'There is a puddle by the tap. {Call} goes round it, so I go round it.',
   'Then a sparrow sits down in it and washes.',
   'We stand there until the sparrow is finished. {He} wants to know how it ends.']},
  {lines:[
   'I fill {his} bucket to the top now. When it is half full, it is dark at the bottom.',
   '{Call} doesn’t like the dark part.',
   see('He carries the bucket past you and doesn’t spill any.'),
   'Maybe the ditch {inplace} was only half full.']}],
 twodoors:[
  {lines:[
   'I put one pole in the aisle. {Call} steps over it and looks at me.',
   'I put down two. {He} stops and thinks.',
   'They stay there tonight. {He} can count as long as {he} likes.']},
  {lines:[
   'When I open one door, {he} walks through it.',
   'When there is another door behind it, {he} wants to know why.',
   see('He opens both and leaves them open.')]}],
 rail:[
  {lines:[
   '{Call} has been asleep since the first traffic light.',
   '{He} doesn’t know about the rail.',
   see('Tomek drives for a while.'),
   'I’m not going to tell {him}.']},
  {lines:[
   'I look at {his} hay net every time we drive home.',
   'When {he} wins, it’s empty by the second bridge. When there’s a rail down, it’s empty by the second bridge.',
   see('You drive over the second bridge. Tomek looks in the mirror and nods.')]}],
 alone:[
  {lines:[
   '{He} came back to the gate without you. {He} didn’t go to the other horses.',
   '{He} stood there and waited.',
   'I told {him} you were coming.']},
  {lines:[
   'I brush {him}, and {he} keeps looking past me.',
   'It’s your jacket. It’s hanging there and you’re not in it.',
   see('You walk round to where {he} can see you. {Horse} goes back to {his} hay.')]}],
 monday:[
  {lines:[
   see('The box has been swept. A school notebook lies on the window sill with a rubber band round it.'),
   '{Othercall} has called twice since six.',
   'I opened the top door, so that {ohe} can see in.']},
  {lines:[
   'I mixed {his} breakfast. Two scoops, oil, half an apple.',
   see('The bucket is standing in front of the empty box.'),
   'It can’t go back in the bin. It’s mixed.']},
  {lines:[
   see('Tomek is holding the {nth} notebook. There is a rubber band round it.'),
   'There are {pages} pages left in it.',
   see('He puts it on the shelf with the others and straightens the row.')]}],
 field:[
  {lines:[
   'The lorries are on the road to {place}.',
   '{Call} is lying in the field, flat. I went to look.',
   '{He} opened one eye and shut it again.']},
  {lines:[
   '{He} rolled. Left side, right side.',
   'Then {he} thought about it and did the left side again.',
   see('He is humming.')]},
  {lines:[
   'The mark from the girth is gone.',
   see('He takes your hand and puts it on the place.'),
   'That is one week.']}],
 week:[
  {lines:[
   '{Call} has been to {count} shows in {span} weeks. {He} walks up the ramp by {himself} now.',
   'That’s not because {he} likes it.',
   'There is grass in the back field. A week would be enough.'],
   answers:[
    {say:'Give {him} the week. We leave {next} out.',reply:['I’ll leave the gate open. {He} can decide about the nights.']},
    {say:'After {next}. I promise.',reply:['After {next}.',see('He writes it in the notebook, with the date.')]}]},
  {lines:[
   see('Tomek reads from the notebook.'),
   '{First}. {Second}. {Third}.',
   'I turn the pages, and there’s no grass in it.'],
   answers:[
    {say:'Then write down grass. We’re not going to {next}.',reply:[see('He writes one word and underlines it twice.')]},
    {say:'{Next} first. Then {he} gets {his} week.',reply:['{He} can’t read, so I’ll remind you.']}]}],
 rosette:[
  {lines:[
   '{He} has eaten one end of the rosette.',
   'The other end is for the notebook.',
   see('He is humming. When he notices it, he stops.')]},
  {lines:[
   'Tonight {he} is standing at the front of the box.',
   '{He} wants people to come past.',
   see('There is nobody else in the aisle. Tomek goes past twice.')]}],
 pad:[
  {lines:[
   'I haven’t washed the saddle pad since {place}.',
   '{Run} clear rounds. It stands up by itself now.',
   see('It does. Tomek has leant it against the wall.')]},
  {lines:[
   see('Tomek is plaiting, with his left foot on an upturned bucket.'),
   'It was like this {inplace}. So now it’s like this.',
   '{Run} times clear. {Call} thinks it’s the bucket.']}],
 washed:[
  {lines:[
   'I’ve washed the saddle pad.',
   see('It is hanging over the door. It has a colour again.')]},
  {lines:[
   'The bucket is only a bucket.',
   see('He turns it over, fills it and carries it to {horse}.')]}],
 grass:[
  {lines:[
   '{Call} stood with {his} front feet on the path and {his} nose on the grass.',
   'First grass since {since}. {He} has eaten a bit of {place}.',
   'If somebody asks, it was like that before.']},
  {lines:[
   see('There is a small green moustache on {horse}.'),
   'We walked round the ring, on the outside. {He} was very polite about it.',
   'Sand all winter. {He} had forgotten that you can eat the floor.']}],
 oldbox:[
  {lines:[
   '{Call} went straight to {his} box from last year. I didn’t have to lead.',
   'There’s somebody else in it now. A grey.',
   '{He} said good evening and went on to ours.']},
  {lines:[
   '{He} remembers the tap here. The one that sings.',
   see('Tomek turns it on. It sings.'),
   'You see. The ears.']}],
 phone:[
  {lines:[
   see('Your phone is lying on the tack trunk, face up. You didn’t put it there.'),
   '{Call} is eating. {He} is fine.',
   'Mrs Adeyemi hasn’t rung. So she doesn’t know yet.'],
   answers:[
    {say:'I’ll ring her now.',reply:[see('It takes one sentence. Then the line is quiet.'),see('“Thank you,” says Philippa. “Then {he} stays at home for three weeks. Good night.”')]},
    {say:'On Monday, when I know more.',reply:['On Monday it’s in the results.']},
    {say:'She’ll see it in the results.',reply:[see('Tomek turns the phone face down.')]}]},
  {lines:[
   'Somebody has to ring Mrs Adeyemi. {Call} is worried about it.',
   see('{Horse} is eating.'),
   '{He} hides it.'],
   answers:[
    {say:'Tell {him} I’m ringing her now.',reply:[see('Philippa lets you finish. It is one sentence.'),see('“No shows for three weeks, please,” she says. “And thank you for not waiting until I asked.”')]},
    {say:'Tell {him} I’ll do it on Monday.',reply:['{He} says Monday is late.']},
    {say:'Tell {him} to finish {his} hay.',reply:[see('Tomek picks up the broom. He isn’t humming.')]}]}],
 oldhorse:[
  {lines:[
   '{Call} is {age}. In the morning {he} stands for a while before {he} comes to the door.',
   'I stand as well.',
   'We’re not in a hurry, the two of us.']},
  {lines:[
   '{Call}’s notebook is full. I’ve glued four pages in.',
   see('It doesn’t shut any more.'),
   '{He} was clear {inplace}, and I needed the room.']}],
 shelf:[
  {lines:[
   see('Tomek takes a notebook off the shelf. It is {othercall}’s.'),
   'It says: afraid of the wheelbarrow, not afraid of the tractor.',
   'That’s all I wrote, for the whole day.']},
  {lines:[
   'In winter I read the old ones.',
   see('It is {othercall}’s. He reads standing up.'),
   'I know how it ends. I read it anyway.']}]
}
