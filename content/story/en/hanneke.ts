import {see,type Texts} from '../text'
// Short sentences and numbers. An instruction where others give an opinion.
// "Good" stands in here twice. Cold, she becomes polite.
export const hanneke:Texts={
 dream:[
  {lines:[
   see('Hanneke Boswinkel has looked at {horse} for four minutes. Now she looks at you.'),
   'Walk {him} to the gate and back. Forty metres.',
   see('She watches {his} feet and not {his} head.'),
   'So. I do this one more time, with one horse and one rider. What is it for?'],
   answers:[
    {say:'Aachen. The big ring.',reply:['First week of July. Not this July.','You have three summers. Tighten the girth.']},
    {say:'To make a horse myself, from the small fences up.',reply:['That is six years. I am sixty-seven.','So we do not hurry, and we start today.']},
    {say:'To be as good as Halvard Nesset.',reply:['He is forty-eight. You have three years while it still means something.','Tighten the girth.']}]},
  {lines:[
   see('There is a stopwatch on the table in the tack room, and beside it a cup that is not yours.'),
   'I let myself in. {Horse} has had {his} breakfast. You have not.',
   'Before anybody trots: where do you want to be standing in three years?'],
   answers:[
    {say:'In the big ring at Aachen.',reply:['Everybody says Aachen.','Tomorrow at seven, without stirrups.']},
    {say:'Beside a horse I made myself.',reply:['Then every year somebody will offer you more for {him}.','I want to hear what you tell them in the third.']},
    {say:'Beside Halvard Nesset, and not a step lower.',reply:['He has sat on four thousand horses. You have this one.','Walk on.']}]}],
 water:[
  {lines:[
   '{Horse} has stopped at water {infirst} and {insecond}.',
   'I went through the plans. No speed class has water in it. Most of the Grands Prix do.',
   'So we go round the question, or we ask it smaller. Or you tell me something I do not know.'],
   answers:[
    {say:'Smaller. Nothing over 1.20 with water in it, for eight weeks.',reply:['Until {until}. I am writing it down.','It is a promise to {him}. I only keep the book.']},
    {say:'It was me. I looked down at it.',reply:['Then it is you we train.','Seven o’clock. I put a hat on the far side, and you tell me what colour it is.']},
    {say:'{He} has to learn it. We go on.',reply:['{He} is learning already. The question is what.']}]},
  {lines:[
   see('Hanneke has drawn two lines in the sand with her heel, 2.80 m apart.'),
   'That is a water jump. {Horse} does that in the field when a pigeon gets up.',
   'With flags on it {he} has stopped {times}.'],
   answers:[
    {say:'Back to small water, then. Eight weeks, nothing over 1.20.',reply:['Until {until}.',see('She rubs out one line with her boot and draws it again, closer.')]},
    {say:'It’s my eyes that go down, not {his}.',reply:['Yes.','Tomorrow you ride over these two lines until you have stopped looking for them.']},
    {say:'We go on. One day {he} will jump it.',reply:['Then I stand at the rail and count.','I can do that.']}]}],
 double:[
  {lines:[
   'A combination is two fences and one decision.',
   '{Horse} has stopped there {times}. {He} is asking who makes it.'],
   answers:[
    {say:'We build small ones at home. {He} should see a hundred of them.',reply:['Eighty centimetres, every morning, for three weeks.','{He} has to be bored by it.']},
    {say:'I took my leg off.',reply:['Yes.','Tomorrow you count out loud from the first part to the last. When I cannot hear you, you have stopped riding.']},
    {say:'We go on. {He} knows how it’s done.',reply:['{He} knows how. {He} does not know whether you are coming.']}]},
  {lines:[
   '{First} and {second}, both times in the combination.',
   'Which of you was the first to stop?'],
   answers:[
    {say:'{He} was. {He} needs small ones, at home.',reply:['Three weeks, then. Eighty centimetres.','You put them up. I take them down again when {he} yawns.']},
    {say:'I was.',reply:[see('She nods, and writes something down for the first time this morning.'),'Seven o’clock. We start with your leg.']},
    {say:'I don’t know. We’ll see at the next one.',reply:['We will see it there. So will {he}.']}]}],
 healed:[
  {lines:[
   see('Hanneke stands at the gate with her hands behind her back. She says nothing until the girth is loose.'),
   'Good.',
   '{Weeks} since {second}.',
   'Now walk {him} back there and let {him} look at it without having to jump it.']},
  {lines:[
   '{First}. {Second}. And today.',
   see('She holds up the stopwatch. It says nought.'),
   'I forgot to start it.']}],
 farside:[
  {lines:[
   'Number {n} is water.',
   '{Horse} has stopped at water {times}. {He} has jumped it {inclean}.',
   'You can think about one of them.',
   see('She walks on.')]},
  {lines:[
   see('Hanneke walks past the water without slowing down and stops on the far side of it.'),
   'Stand here. This is what you look at.',
   '{First} and {second} are on the other side.']},
  {lines:[
   'People stop at number {n} and look into it. We do not.',
   'Six steps in front of it. Now read me what it says on the stand behind.',
   see('You read it out.'),
   'That is where you ride.']}],
 dontask:[
  {lines:[
   see('It is after nine. Hanneke is sitting on the tack trunk with tomorrow’s start list. It is upside down.'),
   '{Horse} has gone {count} rounds in {span} weeks.',
   'You want to ask me something about tomorrow. I would rather you did not.'],
   answers:[
    {say:'Can {he} go once more?',reply:[see('She looks at her hands for a while.'),'Yes.']},
    {say:'{He} stays in the stable tomorrow.',reply:['Then I can go to bed.',see('She turns the start list the right way up and leaves it on the trunk.')]},
    {say:'I wasn’t going to ask.',reply:['Then I was not going to answer.']}]},
  {lines:[
   'When we came it was a hundred and forty steps from {his} box to the ring.',
   'Tonight {he} needs a hundred and fifty-two.',
   'That is all. I only count.'],
   answers:[
    {say:'What would you do?',reply:[see('She puts her hands behind her back.'),'I would start {him}.','That is why you should not ask me.']},
    {say:'Then {he} is done for this week.',reply:['Good.','I will tell Tomek. He has already packed.']},
    {say:'Twelve steps is nothing.',reply:['No. It is twelve.']}]}],
 polite:[
  {lines:[
   'Thank you for letting me watch.',
   'It was very correctly ridden.',
   see('She shakes your hand. She never shakes your hand.'),
   'I wish you a pleasant evening.']},
  {lines:[
   'I took the liberty of loosening {his} girth.',
   'There is tea in the flask, if you would care for some.',
   see('She says please and thank you until the last trunk is in the lorry.')]},
  {lines:[
   'You asked me, and I said yes.',
   see('She says it to {horse} and not to you.'),
   'I have said it once before.']}],
 tureluur:[
  {lines:[
   'You asked me {inplace}, and I said yes.',
   'I had a mare called Tureluur. The team needed a score. Somebody asked, and I said yes.',
   'We were third.',
   see('You ask what became of the mare. Hanneke looks for her glasses. They are hanging round her neck.')]},
  {lines:[
   '{Inplace} you left {horse} in the stable.',
   'I had a mare who was as tired as that. Tureluur. The team needed a score.',
   'We were third. There is a medal in a drawer.',
   see('You ask in which drawer. “Seven o’clock tomorrow,” says Hanneke.')]}],
 finish:[
  {lines:[
   '{Inplace} you rode to the last fence.',
   'The finish is {metres} metres behind it. Ride to that.']},
  {lines:[
   '{Inplace} you finished one fence early.',
   'Behind the last there are {metres} metres. I want to see all of them.']}],
 lastfence:[
  {lines:[
   '{Count} of your last {rails} rails were at the last fence.',
   'What is there behind it, that you are in such a hurry?']},
  {lines:[
   see('Hanneke has drawn a course on the back of an envelope. The last fence is missing.'),
   'This is how you ride it.',
   '{Count} rails there since {month}. The other fences you see.']}],
 handup:[
  {lines:[
   'I had my hand half up. You were quicker.',
   see('She takes the reins while you get down.'),
   'Tomorrow {he} does nothing. The day after, one fence.']},
  {lines:[
   'Loosen the girth. Walk {him} for twenty minutes, and then I ask you what you saw.',
   see('You walk for twenty minutes. Hanneke walks on the other side of {horse}. She does not ask.')]}],
 onefinger:[
  {lines:[
   see('Hanneke holds up one finger.'),
   'One. At {tall}.',
   'When I need the other hand, I will say something.']},
  {lines:[
   '{Tall}, clear.',
   see('She writes it at the top of a new page and leaves nine lines empty underneath.')]}],
 card:[
  {lines:[
   'This came for you.',
   see('It is a card with your name on it, and the word “International”.'),
   'It says where you may start. It does not say where you should.']},
  {lines:[
   see('The licence is lying on the table. Hanneke has put the sugar bowl on it, so that it does not blow away.'),
   'They have spelled your name right. That is not always so.',
   'Tomorrow at seven, as before.']}],
 film:[
  {lines:[
   see('Hanneke has propped her telephone against the sugar bowl. Halvard Nesset is riding, {inplace}.'),
   'What does he do with his hands?',
   see('You look. Nothing, as far as you can see.'),
   'Yes. Again.']},
  {lines:[
   'Halvard won {inplace}, on a horse who is {years}.',
   'I looked up what he did the week before.',
   'Nothing. He did nothing, and then he won.']}],
 aachen:[
  {lines:[
   'You said it on the first morning, before anybody had trotted a step.',
   'That was {weeks} ago.',
   'The ring is through there. Tomorrow we measure it. Tonight you only look.']},
  {lines:[
   see('Hanneke stops at the big gate and lets you go in ahead of her.'),
   'I was twenty-six the first time. I looked at the stands and forgot the course.',
   'So look at the stands now. Then you have done it.']},
  {lines:[
   'This is not what you meant, on the first morning.',
   'You meant July, and full stands.',
   'It is the same grass. Go and put your hand on it.']},
  {lines:[
   '{Weeks} since the first morning, and here is Aachen. The small show.',
   'Count your steps from the gate to the middle.',
   'You will need the number again.']}],
 dreamyear:[
  {lines:[
   'Two summers left for Aachen.',
   see('She pushes the calendar across the table. Week twenty-seven has a ring round it, in every year.'),
   'I have not rubbed anything out.']},
  {lines:[
   see('Hanneke has turned the calendar to July and left it there. It is December.'),
   'One summer left. I would rather say it than have you count it.']},
  {lines:[
   'Week twenty-seven was the last of the three.',
   see('She has drawn a ring round it in the next calendar as well. It is still wet.'),
   'I did not ask you whether you still want it. I asked for a longer calendar.']},
  {lines:[
   'You said you wanted to make one yourself.',
   '{Horse} was ready for {from} when you came. Now {he} is ready for {to}.',
   'That is enough for one year. More is not better.']},
  {lines:[
   '{From} at the beginning, {to} now. {Horse}.',
   see('She has drawn it as a line. It goes up in small steps, and one of the steps is very long.'),
   'The long one is where you did nothing. I like that one.']},
  {lines:[
   'You have not started in one class with Halvard this year.',
   'Next year, once. I do not mind which, and I do not mind who wins.']},
  {lines:[
   '{Met} against Halvard. {Ahead} in front of him.',
   'He knows the number too. I asked him.']},
  {lines:[
   '{Ahead} in front of Halvard this year.',
   'He was on a young horse, at a small show. He rides those so that they look at the flowers.',
   'Next year, when he is trying.']}],
 anthem:[
  {lines:[
   see('Hanneke holds {horse} while they play the anthem. She has put her glasses on. There is nothing to read.'),
   'Get on with it. {He} is getting cold.']},
  {lines:[
   'Seven o’clock tomorrow.',
   see('She walks off, comes back and takes the rosette out of your hand.'),
   'Eight.']}],
 chairs:[
  {lines:[
   'Last year it was number {n}.',
   see('She has brought two folding chairs and puts them down next to it.'),
   'Sit. We look at it until it is boring.']},
  {lines:[
   see('Hanneke eats her sandwich at number {n}. She has brought one for you.'),
   'You were out here, last {month}. It is a fence.',
   'Cheese or egg.']}],
 congratulate:[
  {lines:[
   'I congratulate you on the price for {horse}.',
   see('She says “I congratulate you” the way other people say “mind the step”.'),
   'If you would tell me which horse I am to look at now, I will look at it.']},
  {lines:[
   see('Hanneke has crossed out {horse} on the training plan. She used a ruler.'),
   'I hope you slept well.',
   'There are {rounds} pages about {him}. You may have them, if they are of any use to you.']}],
 jacket:[
  {lines:[
   see('Your team jacket is hanging on the box door. Somebody has ironed it. Hanneke has a plaster on her thumb.'),
   'If anybody asks you whether {horse} can go once more, you do not answer.',
   'You send them to me.']},
  {lines:[
   'I know where the team tent is. It has always been in the wrong place.',
   see('She does up the top button of your jacket. Then she undoes it again.'),
   'When they ask you tonight how {he} is, you tell the truth. Then you find me.']}],
 best:[
  {lines:[
   '{Starts} starts. I have marked the best round.',
   see('It is {place}, in {month}. You retired.'),
   'Seven o’clock on the second of January. Bring {horse}.']},
  {lines:[
   '{Starts} starts, and a line under one of them.',
   see('It is {place}, in {month}. Beside it stands one word: {kind}.'),
   'We do not have to talk about it. {He} knows, and you know.']},
  {lines:[
   '{Starts} starts. The best round was {place}, in {month}, at {tall}.',
   see('You look it up. You were {pos}.'),
   'I said the best round. I did not say the best result.']},
  {lines:[
   see('There is a sheet of paper on the table with {starts} lines. One has a small cross beside it.'),
   'That one, {inplace}. You were {pos}, so nobody remembers it.',
   'I would like twelve of those next year.']}],
 rattle:[
  {lines:[
   see('There is an old start list in the case of the stopwatch, folded small. {Place}, {month}. Your first.'),
   'It stops the watch from rattling.']},
  {lines:[
   '{Place}, {tall}. {Faults} faults. I wrote one word beside it: hands.',
   see('She has found the old page. It is {years} years old.'),
   'I have not had to write that for a while.']}]
}
