import {see,type Texts,type Answer} from '../text'
// Years four to ten. Nobody here says that time passes. They hold a plan further
// away, count in horses, or put a chair at the rail and say it is for themselves.
const wants:Answer[]=[
 {say:'I wait.',reply:[see('“How long?” asks Ida. She has a pencil with her.')]},
 {say:'I ask again, a stride sooner.',reply:[see('Ida writes it on the back of her hand. It goes as far as the wrist.')]},
 {say:'I’m still finding that out.',reply:[see('“After {years} years?” Ida looks at Tomek. Tomek looks at the hay.')]}]
export const later:Texts={
 seventy:[
  {lines:[
   'On Thursday I am seventy. I tell you so that nobody does anything.',
   see('Tomek is putting something large and round behind the feed bin.'),
   'I have seen that.']},
  {lines:[
   'When you came I was sixty-seven, and I wanted to do this one more time.',
   'Nobody asks me now whether I have stopped. They ask how you are.',
   'On Thursday I am seventy. Seven o’clock, as always.']},
  {lines:[
   'Seventy-five. The doctor says that I must not stand so much.',
   see('She says it standing.'),
   'I asked him what he knows about horses. He said nothing, and he was right.']},
  {lines:[
   'On Thursday I am seventy-five. Tomek has hidden a cake behind the feed bin.',
   'It is the same place as five years ago. I looked there first.']}],
 glasses:[
  {lines:[
   see('Hanneke holds the course plan at arm’s length, and then a little further.'),
   'What does it say between four and five? Read it out.',
   'I know what it says. I want to hear whether you know it.']},
  {lines:[
   see('Hanneke’s glasses hang on a string now.'),
   'That is from Tomek. He has the same one on the hoof pick.',
   'From number one to number two, how many? I count six. Now you.']},
  {lines:[
   'For a stride I need four and a half steps now. When you began it was four.',
   'The strides have not become longer.',
   'So you walk, and I hold the plan.']}],
 samering:[
  {lines:[
   '{Years} years ago {horse} stopped here. Show me where.',
   see('You show her. There is a tub of flowers on the spot.'),
   'So. They have put flowers on it.']},
  {lines:[
   'In this place I was once afraid for you. That was {horse}, {years} years ago.',
   'I stood at that post there and held on to it.',
   see('She looks at the post. Then she unpacks a sandwich.')]},
  {lines:[
   see('Hanneke has an old course plan with her. There is a ring round number {n}, drawn twice.'),
   'That was {horse}. {Years} years ago I put this coat on, and it was still in the pocket.',
   'I did not bring it on purpose.']}],
 watch:[
  {lines:[
   see('Hanneke puts her stopwatch on the table. The glass has a crack at the nine.'),
   'It is slow. Two tenths in the minute, for as long as we have known each other.',
   'You were never as quick as I told you. I wanted you to hear that from me.']},
  {lines:[
   'This is yours now. It is two tenths slow, you have to add them.',
   see('It is her stopwatch. The string is new.'),
   'I never did add them. You looked as if you could use them.']}],
 thedrawers:[
  {lines:[
   'Number {old}. That was you, {years} years ago. This year it is {new}.',
   'There are {diff} people in between. I know some of them. They get up early as well.']},
  {lines:[
   see('Hanneke has put two sheets beside each other. On one it says {old}, on the other {new}.'),
   'The left one I kept because I was angry with you.',
   'I no longer know what about.']},
  {lines:[
   'Number {old}, {years} years ago. Number {new} now.',
   'The others have also been getting up early.',
   'Tomorrow at seven.']},
  {lines:[
   'I had the old list in my hand. Number {old}.',
   'Do you know how you rode in that year? Like somebody who reads lists.',
   see('She puts it back in the drawer and shuts it with her knee.')]}],
 high:[
  {lines:[
   '{Tall}. The first time was {place}, {years} years ago.',
   'That evening you walked the course again by yourself, with a torch.',
   'Today you asked what there is to eat.']},
  {lines:[
   '{Years} years ago you wanted to know from me whether {tall} is high.',
   'I said: ask {horse}.',
   'You have not asked me that for a long time.']},
  {lines:[
   'Nothing fell, and nobody came running.',
   'The first time at {tall}, {inplace}, Tomek lost his hat. We never found it.']}],
 notmentioned:[
  {lines:[
   'There was water in it today. On the course walk you did not mention it.',
   '{Years} years ago, {inplace}, we talked about nothing else.',
   'I only noticed on the way back.']},
  {lines:[
   'You looked at your watch as you walked past the water.',
   'With {horse} we once stood there for ten minutes.',
   'I wanted to say something about it. Then I thought: no.']}],
 forme:[
  {lines:[
   'I’ve put a chair at the rail. I said it was for me.',
   see('Hanneke is sitting on it.')]},
  {lines:[
   'She comes up from the car park more slowly now. So I carry something, then I’m slower still.',
   see('He is carrying an empty bucket.')]},
  {lines:[
   'Hanneke asked me if the rail used to be lower.',
   'I said yes.']}],
 fourteen:[
  {lines:[
   see('Tomek has written a 14 on {horse}’s door in chalk, and wiped it off again.'),
   '{He} read it.']},
  {lines:[
   'The first time I led {him} out, {he} pulled me right across the yard.',
   '{He}’s fourteen. Now {he} waits for me at the gate.',
   'I walk a bit faster, so that {he} needn’t notice.']},
  {lines:[
   '{Call} is fourteen. At fourteen they know everything.',
   'This morning {he} showed me how the bolt works. I did know. I let {him}.']}],
 firstpage:[
  {lines:[
   'I read {him} page one. {Place}, {tall}, {years} years ago.',
   '“Ate well. Looked at everything.” That’s all it says.',
   see('{Horse} has fallen asleep over it.')]},
  {lines:[
   'There’s a hair from {his} tail in the notebook, at {place}. It’s been there for {years} years.',
   'I don’t know why I put it in. Something must have been good.']}],
 askedafter:[
  {lines:[
   'The man at the gate asked after {horse}. It’s still the same man.',
   'I said {he}’s well. He said that {he} always stopped there because of the dog.',
   'I never knew there was a dog.']},
  {lines:[
   '{Horse} is still on the box plan here, in pencil. From {years} years ago.',
   'I didn’t rub it out.']},
  {lines:[
   'The woman from the chip van remembered {horse}. {Years} years, and she knew the name.',
   'She didn’t remember the two of us.']}],
 thread:[
  {lines:[
   '{Count} starts. I’ve plaited for every one of them.',
   'That’s a lot of thread. The scissors are still the first ones.']},
  {lines:[
   see('Tomek has drawn a line under something.'),
   '{Count} starts, since the first one.',
   'I don’t know what you do then. I’ve given {horse} a carrot.']},
  {lines:[
   '{Count} times I’ve stood at that gate, and {count} times you’ve come out again.',
   'Now and then the horse came first.']}],
 caught:[
  {lines:[
   'This is where I caught {horse}, {years} years ago. Behind the third lorry.',
   'I had a sandwich in my hand. By the time I’d got {him}, {he} had it.']},
  {lines:[
   see('Tomek is looking at a place in the ring as if he had lost something there.'),
   'That’s where you landed. {Years} years ago, off {horse}.',
   'I only wanted to see if it was still there.']}],
 underpaint:[
  {lines:[
   'When the sun is low, you can still see {horse}’s name under the paint.',
   'I’ve painted it twice.']},
  {lines:[
   '{Other} has chewed the door down to the old paint. It says {horse} under there.',
   'So now they’ve met.']}],
 thebicycle:[
  {lines:[
   see('A girl with a bicycle is standing at the gate. She was there yesterday as well.'),
   'She saw you in {place}. She knows what {horse} did at every fence.',
   'I asked if she wanted anything. She said, a broom.',
   'Her name is Ida.']},
  {lines:[
   'There’s somebody at the gate. Thirteen, I’d say. Eleven kilometres, by bicycle.',
   'Her name is Ida, and she wants to know why {horse} carries {his} head to the left.',
   'I’ve never noticed that. I had a look. {He} does.']}],
 herquestion:[
  {lines:[
   see('Ida is cleaning a bridle that is clean. “What do you do when {he} doesn’t want to?”'),
   'I told her to ask you. I only feed them.'],answers:wants},
  {lines:[
   see('Ida has a list. Number one: “What do you do when {he} doesn’t want to?”'),
   'Number two is when there’s lunch. I’ve done that one.'],answers:wants}],
 onherhand:[
  {lines:[
   'The pony wouldn’t go up the ramp yesterday. Ida stood beside it for forty minutes.',
   'I asked what she was doing. “I’m waiting,” she said. “That’s how it’s done.”']},
  {lines:[
   'Ida explained it to the new boy yesterday. “Ask again, a stride sooner.”',
   'He was pushing a wheelbarrow at the time.']},
  {lines:[
   'At school they asked Ida what she wants to be. She said she’s still finding that out.',
   'The teacher thought it was a good answer. Ida said, it isn’t mine.']}],
 idarides:[
  {lines:[
   'Ida’s riding today. Over in the small ring, ninety-five centimetres.',
   'She’s walked the course three times. You did that too, {inplace}, {years} years ago.',
   see('He has plaited the pony. Nobody had asked him to.')]},
  {lines:[
   'Eight faults, and she came out laughing.',
   'She wants to know if you saw the line to the last. I said you saw all of it.',
   see('You saw all of it.')]},
  {lines:[
   'Ida is {age} now. She asked me if {horse} might do for her, later on.',
   'I said {he}’s still working.',
   see('{Horse} is asleep.')]}],
 lasttime:[
  {lines:[
   see('“How do you know that it’s the last time?” asks Ida. She means with a horse.'),
   'I said, {horse}, {place}. We didn’t know.'],answers:[
   {say:'You don’t. You work it out later.',reply:[see('Ida nods and goes to the boxes. She stays longer than it takes to fill the buckets.')]},
   {say:'The horse knows. You only have to look.',reply:[see('Ida looks at the nearest one until it turns round.')]}]},
  {lines:[
   'Ida has read {horse}’s notebook. All of it, she asked first.',
   see('“The last page is just like the others,” she says. “Did nobody know?”')],answers:[
   {say:'No. It’s always like that.',reply:[see('She puts the rubber band round it again. She does it the way that Tomek does.')]},
   {say:'I think {he} did.',reply:[see('Ida looks it up. “{Place},” she says. “It says: ate well.”')]}]}],
 counthorses:[
  {lines:[
   'I’m {age}. I’ve stopped counting in years. I count in horses.',
   'There’s one and a half to go, I think.',
   see('He looks at the half. It is chewing his sleeve.')]},
  {lines:[
   'They’ve asked if I’d like to build courses. I said I hadn’t finished knocking them down.',
   'They were very polite about it. They’ll ask again.']},
  {lines:[
   'My physiotherapist has a new couch. By my reckoning half of it is mine.',
   'He says I should think about something quieter. I said I ride at seven, there’s nobody there.']}],
 hurryup:[
  {lines:[
   'When this one is ready I’ll be nearly sixty. I’ve asked him to hurry.',
   see('The young horse yawns.')]},
  {lines:[
   'He’s the fourth youngster that I’ve brought here since we met.',
   'The others are better than I am now. They belong to other people.',
   'That’s how you know that they’ve turned out well.']}],
 village:[
  {lines:[
   'On Saturday they tested the loudspeaker in the village, for the summer fair.',
   'Nattergal is {age}. He stood at the gate with his ears up and waited for his number.']},
  {lines:[
   'Nattergal has thrown out the farrier, the new one. He is {age}.',
   'I apologised and gave him an apple. Nattergal, I mean.']},
  {lines:[
   'I was away for three weeks. Nattergal looked past me for two days, as he always does.',
   'On the third he’d forgotten why. He is {age}. That was new.']}],
 thebarn:[
  {lines:[
   'On Tuesday Nattergal lay down behind the barn, where he isn’t allowed. He was {age}.',
   'I’ve written to three people. You told me once that you saw a horse who was {seen}.',
   'Everybody else said that he looked well.']},
  {lines:[
   'On Tuesday Nattergal lay down behind the barn, where he isn’t allowed. He was {age}.',
   'The pony stood there until the evening.',
   'I still carry two buckets. I’ll have to stop that.']}],
 thewind:[
  {lines:[
   '{Years} years ago, {inplace}, you were in front of me for the first time.',
   'I told everybody it was the wind.',
   'There wasn’t any wind.']},
  {lines:[
   'I still have the result list from {place}. It’s {years} years old, and you’re in front of me on it.',
   'I kept it so that I could work out what I’d done wrong.',
   'I hadn’t done anything wrong.']}],
 thenyouknow:[
  {lines:[
   'How old is {horse} now?',
   see('You say: {age}.'),
   'Then you know.']},
  {lines:[
   see('Halvard has stopped at {horse}’s box. For a while he says nothing.'),
   'You let {him} go through the door first now.',
   'I did that too, from then on.']}],
 everybodyelse:[
  {lines:[
   'I won in {place}. {Stars} stars. I’ve told everybody else already.',
   'You’re last because I wanted to see your face.',
   see('She looks at it. “Good,” she says.')]},
  {lines:[
   'They played the anthem in {place}, and I’d forgotten how it goes on.',
   'I stood there and thought: I have to tell somebody who knows how long it took.',
   '{Years} years. You’ve been there for all of it, more or less.']}],
 stuck:[
  {lines:[
   'They’ve taken a horse away from me. It has nothing to do with me, they said.',
   'That’s what you say when it does.',
   see('She eats a roll in four bites and reads the start list.')]},
  {lines:[
   'At home they ask me when I’m going to win something again. I say: on Sunday.',
   'I’ve been saying Sunday since {place}.']}],
 herlorry:[
  {lines:[
   'I have a lorry. It’s older than I am, and you have to talk to the door.',
   'There’s a bed in it. The first night I slept on the suitcase.']},
  {lines:[
   see('Luana is sitting on the step of a lorry with two dents in it. The suitcase is in front of her, as a table.'),
   'Mine. That dent was there already.',
   'The other one wasn’t.']}],
 newone:[
  {lines:[
   'There’s one here who’s nineteen. She beat me, and then she came over and said: one–nil.',
   'To me.',
   'Was I that bad?']},
  {lines:[
   'Somebody asked me today what it was like in the old days. She’s nineteen.',
   'I’m {age}.',
   see('Luana looks at you as if you could do something about it.')]}],
 therein:[
  {lines:[
   'You see that rein? That’s yours. It has outlived two bridles and a boyfriend.',
   'You’re not getting it back.']},
  {lines:[
   'I’ve got a spare rein now. Two, even.',
   'If you ever need one, I’ll tell you that I need it myself.',
   see('She hangs it over your door all the same.')]}],
 bythetap:[
  {lines:[
   'We’ve got the box by the tap. The woman at the entrance kept it for us.',
   '{Years} years ago it was the one behind the toilets.']},
  {lines:[
   'They don’t ask for our papers here any more. They ask how {horse} is.',
   see('Tomek has been answering for so long that the hay is still in the lorry.')]}],
 nolonger:[
  {lines:[
   'Do you know what has changed? When a rail falls, you no longer look at me.',
   '{Inplace} you did it every time.']},
  {lines:[
   'The rail fell, and you rode on.',
   '{Years} years ago you rode the next fence together with the one that was behind you.']}],
 behind:[
  {lines:[
   see('Hanneke is walking the course two fences behind you.'),
   'Go on. When I say nothing, you have said it already.']},
  {lines:[
   'Today you walk, and then you tell me about it. I stay at number one.',
   '{Inplace} it was the other way round, and you wrote it down.']},
  {lines:[
   see('You stop before number four. Hanneke has stopped too, at the same spot, without looking at you.'),
   'Good. Then I can go and have coffee.']}],
 bluebucket:[
  {lines:[
   'The blue bucket broke this morning. It’s been here as long as {horse} has.',
   'I’ve put it beside the bin. Not in it.']},
  {lines:[
   see('Tomek is mending a bucket with wire. It is the blue one, from the first week.'),
   'A new one is four euros. This one knows how much {he} drinks.']}],
 allafraid:[
  {lines:[
   'I’ve written down what they’re all afraid of. {Horse}: {kind}. {Other}: wheelbarrow.',
   'You’re on it as well. I’m not saying what it says.']},
  {lines:[
   'I’ve read all the notebooks again, to see what helped.',
   'With {horse} it was you. With {other} it was carrots.']}],
 firstname:[
  {lines:[
   'Hanneke and I have called each other Mrs for {years} years. Today she said Philippa.',
   'I looked round to see who she meant.']},
  {lines:[
   'I have been saying Mrs Boswinkel for {years} years. Today she told me to stop.',
   'It takes too long when it rains, she says.']}],
 nextyear:[
  {lines:[
   see('“Are you still going to be here next year?” Luana asks the bandage that she is rolling up.'),
   'You don’t have to answer. I just want to know what I’m training for.']},
  {lines:[
   'Every winter I write down who I have to beat. It used to be eleven people.',
   'Now it’s three. You’ve been on it since {place}.']}],
 herboots:[
  {lines:[
   'Your first boots were still in the lorry. Ida has tried them on.',
   'They fit. I wasn’t supposed to tell you.']},
  {lines:[
   'Ida asked whose boots those are, right at the back of the lorry.',
   'I said, they belong to somebody who was very nervous in {place}.',
   see('She has them on today.')]}],
 theprize:[
  {lines:[
   'They’ve named a prize after me at home. Eighty centimetres, for children.',
   'I’d expected something higher.']},
  {lines:[
   'There’s a Halvard Nesset Prize at home now. I had to hand it over.',
   'The girl asked me who that was.']}],
 pronounced:[
  {lines:[
   'The man at the microphone got your name right. First go, without looking.',
   '{Years} years ago, {inplace}, they needed three.']},
  {lines:[
   '“As always,” said the man at the microphone. He meant you.',
   '{Inplace} it was “and now a new face”.',
   see('Tomek straightens the number on {horse}’s bridle.')]}],
 onepage:[
  {lines:[
   'I have written down for Tomek what I would say, for when I am once not there.',
   'It is one page. Most of it is: wait.']},
  {lines:[
   see('Hanneke has stuck a sheet of paper to the inside of the tack room door.'),
   'That is what I say at the gate. When I am not there, somebody reads it out.',
   'Tomek has practised. He does it too kindly.']}],
 mistake:[
  {lines:[
   'I have sold a horse to a girl, for less than it is worth.',
   'My father’s office is looking for the mistake.',
   'I have told them to go on looking.']},
  {lines:[
   'We have a horse at home that is worth nothing. He is nineteen, and he does not like me.',
   'I asked what he costs in a year, and then I did not write it down.']}],
 stillno:[
  {lines:[
   '{Years} years ago I offered you {money} for {horse}. I have looked it up.',
   'It was a fair price, and you said no.',
   'I would have sold {him} by now. I wanted to tell you that.']},
  {lines:[
   'What would you say today, if I asked about {horse}?',
   see('{Horse} is asleep. {His} lower lip is hanging down.'),
   'No. Nor would I.']}],
 atsix:[
  {lines:[
   'I have had {count} horses from you by now. At six they all look over the door.',
   'So now I come at six. It is simpler.']},
  {lines:[
   'My groom can tell which of our horses were yours. They expect to be spoken to.',
   'We have made a rota.']}],
 stillthere:[
  {lines:[
   'My father used to ask who had won. Now he asks who is still there.',
   'I send him a list. It is getting shorter, and you are on it.']},
  {lines:[
   'I came across the list from {place}, {years} years ago. There were {of} of us.',
   'I counted how many of them are here. With you and me it is nine.']},
  {lines:[
   'I used to know what every horse in this stable had cost.',
   'Now I know how old they are. I liked the other list better.']}],
 wrongend:[
  {lines:[
   'I’ve been coming for {years} years, and I still read the start list from the wrong end.',
   'But I can see now which of them is going to stop.',
   see('“That one,” says Philippa. The horse stops.')]},
  {lines:[
   'A young woman wanted to know how one becomes an owner.',
   'I said it begins with a funeral and seven hay bills.',
   'She wrote it down. I should have told her that one gets used to it.']},
  {lines:[
   'The man beside me said it was a pity. I said: four faults, and the turn was right.',
   'Then I had to sit down for a moment. {Years} years ago I’d have asked him.']}],
 tenyears:[
  {lines:[
   'Ten years ago you rode {inplace}, at {tall}, with {faults} faults.',
   'In the evening I went home and said to the cat: perhaps.',
   see('It’s the first you have heard of a cat.')]},
  {lines:[
   see('Ten start lists are lying on the table, one from each year. Hanneke has lined up the edges.'),
   'Which one would you throw away?',
   see('You look for a long time.'),
   'Yes. I could not do it either.']}],
 whichdrawer:[
  {lines:[
   see('Hanneke puts something small and flat beside your cup. It is a medal, with a rubber band round it.'),
   'I was looking for a battery.',
   'When you have seen it, put it back. The second drawer, on the left.']},
  {lines:[
   'The medal is in the second drawer, with the string and the candles.',
   'You asked me once. I had to think first about whom I tell.',
   see('She has gone before you can say anything.')]}],
 stillseven:[
  {lines:[
   see('It is five to seven. Hanneke is standing at the gate, and you are standing there already.'),
   'You are early.',
   'For {years} years I have been waiting to say that.']},
  {lines:[
   'It says in a magazine that I discovered you.',
   'I did not discover anybody. You came at seven, and I was there.']}],
 bycar:[
  {lines:[
   'Ida came by car today. She’s passed her test.',
   'She’s parked it where the bicycle always goes. It’s half in the hedge.']},
  {lines:[
   'Ida’s got a car now. The bicycle is still here.',
   'She says it can stay. There might be somebody else who lives eleven kilometres away.',
   see('Tomek has pumped up the tyres.')]}],
 undercup:[
  {lines:[
   see('All the notebooks are standing on Tomek’s shelf. {Horse}’s isn’t. It’s open on the table, under a cup.'),
   '{He}’s {age}. I’m still writing.']},
  {lines:[
   'I had a look at how the others end. It’s always a Monday.',
   see('He turns a page in {horse}’s. It’s the fourth book.'),
   '{He}’s {age}. Yesterday {he} rolled, both sides.']}],
 themirror:[
  {lines:[
   'At the second bridge you look in the mirror.',
   'I’ve done that for {years} years. I didn’t know that people could see it.']},
  {lines:[
   see('Tomek is asleep against the window. In {years} years he has never slept on the way home.'),
   see('{Horse} is awake. You tell {him} how far it still is.'),
   'Third exit.',
   see('He says it without opening his eyes.')]}],
 lastyear:[
  {lines:[
   'My wife asked me when the right year to stop would have been. I said: last year.',
   'So now there’s no hurry any more.',
   see('He sits down on a bale of straw. He is {age}, and you have never seen him sit down.')]},
  {lines:[
   'I used to be afraid that I’d miss the right day.',
   'I think I have. It was a Tuesday, I was mucking out.',
   'It’s been very pleasant since.']}],
 herfather:[
  {lines:[
   'The man over there with the programme upside down is my father.',
   see('He is wearing her yellow scarf. It is twenty-eight degrees.'),
   'He said: so this is it. He’s been saying it since six this morning.']},
  {lines:[
   'My father’s here. He asked me who you were.',
   'I said: the one with the second.',
   see('An old man at the rail lifts his hat to you and shows you one finger. One second.')]}],
 wellridden:[
  {lines:[
   'I won {inplace}. My father has written to me.',
   see('It’s a sheet of heavy paper with two words on it: “Well ridden.”'),
   'I turned it over. There is nothing on the back.']},
  {lines:[
   'After {place} my father rang. He asked what it was like.',
   'He has always asked what it cost.',
   see('Valentin has forgotten to put his gloves back on.')]}],
 thefold:[
  {lines:[
   'George’s note came apart at the fold this morning. I have two halves now.',
   see('“Dublin, if she” is one. “Is allowed to take her time” is the other.'),
   'I’ve put the first one in the drawer. The second I need.']},
  {lines:[
   'I’ve had George’s note in this coat for {years} years. It went to the cleaner’s on Friday.',
   see('She shows you a small white ball of paper.'),
   'I found I didn’t have to look anything up.']}],
 // --- Winter, with a year behind it -----------------------------------------------------------
 poles:[
  {lines:[
   see('Hanneke has two sheets of paper in front of her, one for each year.'),
   '{Starts} rounds and {down} poles. Last year it was {starts0} and {down0}.',
   'That is fewer. I looked for a mistake in it, and there is none.']},
  {lines:[
   'Last year {down0} poles fell in {starts0} rounds. This year {down} in {starts}.',
   see('She moves the sheet across the table until it lies in front of you.'),
   'I do not say anything about it. I only do not like to be alone with it.']},
  {lines:[
   'This year {down} poles in {starts} rounds, last year {down0} in {starts0}.',
   'So we have worked for a year and stand in the same place.',
   'The others have worked as well. In the same place is not nothing.']}],
 midnight:[
  {lines:[
   'At home they say that on Christmas Eve, at midnight, the animals can talk.',
   'Last year I went to bed. This year I stayed. {Call} looked at me until ten past.',
   see('He is sweeping the aisle, which is clean.'),
   '{He} just doesn’t want to be the first.']},
  {lines:[
   'On Christmas Eve at midnight the animals talk. So at home nobody goes to the stable then.',
   'You might hear something about yourself.',
   see('{Horse} breathes into his collar.'),
   'I went. It was all right. It was mostly about oats.']}],
 twocolumns:[
  {lines:[
   see('A card from Luana, with a horse in a red hat. On the back are two columns.'),
   'You {you}, me {they}. Last year it was {you0} and {they0}.',
   'I’ve asked for a recount. Happy Christmas.']},
  {lines:[
   see('A card from Luana, with a horse in a red hat. She has glued a paper star over one corner.'),
   'Me {they}, you {you}. Last year {they0} and {you0}. I’m only mentioning it because it’s Christmas.',
   see('Under the star it says: “Come and get it back.”')]},
  {lines:[
   see('A card from Luana, with a horse in a red hat. The numbers on it have been crossed out twice.'),
   '{You} each. I’ve counted three times, and my mother has counted too.',
   'She says we should simply marry the horses.']}],
 // --- Years nine to twelve -----------------------------------------------------------------------
 isfive:[
  {lines:[
   see('Halvard is leading a brown horse that wants to be everywhere at once.'),
   'He’s five. When he’s as old as Nattergal was when you came, I’ll be {sum}.',
   'I did that sum twice. Then I bought him.']},
  {lines:[
   'I’ve got a five-year-old again. Yesterday he was afraid of a cup.',
   'I’m {age}. I ought to know better.',
   see('He takes the cup out of his coat pocket. It has a dent in it.'),
   'We practise in the evenings.']}],
 thedoors:[
  {lines:[
   'I’ve had the stable doors at home painted. Green. It took a week.',
   'The man asked what to do about the writing. George’s, on every door.',
   'I told him to paint round it.']},
  {lines:[
   'There’s a young man who wants to buy my boxes. He means the building.',
   'I showed him the doors, and he said that the writing would come off with a sander.',
   see('Philippa folds the start list, once and exactly.'),
   'He was back on the road in four minutes.']}],
 thechair:[
  {lines:[
   see('Hanneke sits down at number {n}. She has brought a folding chair, and nobody has seen her carry it.'),
   'I walk as far as here. You walk the rest and come back and tell me.',
   'If it is right, I nod. If it is wrong, I stand up.']},
  {lines:[
   'From the chair I see what I never saw while walking. They all look down at number {n}.',
   see('She sits with her back very straight, as if the chair were moving.'),
   'I should have sat down twenty years ago.']}],
 stopcounting:[
  {lines:[
   see('Luana shows you her forearm. {You} to {they}, in biro, half washed off.'),
   'I’ve been counting us since {place}. I’m stopping now.',
   'I noticed that I hope you’ll go clear. That ruins the whole sum.']},
  {lines:[
   'It’s {you} to {they}. I’m handing it over to you, I haven’t got room in the lorry.',
   see('It is a school notebook. On the first page it says {place}, in a very young hand.'),
   'Don’t show it to anybody. I was cheating in the first year.']}],
 thepencil:[
  {lines:[
   see('Hanneke puts a notebook on the table and her pencil on top of it. The notebook is full.'),
   '{Count} rounds. All of them are yours.',
   'The next one you write yourself. I look at it on Tuesdays.']},
  {lines:[
   'I have written down {count} rounds of yours. Yesterday I wanted to write one down and I was asleep.',
   'So from now on you do it. The date, the horse, and what you would do differently. One line.',
   see('The pencil has tooth marks on it. You had always thought that they were {horse}’s.')]}],
 ofmine:[
  {lines:[
   'Before you I had nine. All of them were sold. I’ve got their notebooks.',
   'With you I’ve had {count}. {Old} of them I can go and see whenever I like.',
   see('He gets a carrot out of his pocket and breaks it into {old}.'),
   'So I go.']},
  {lines:[
   'My mother asks on the telephone what I’ve got to show for it all.',
   'I said: {old}. I said they’re standing by the fence.',
   see('Tomek counts them once more from where he is standing. It still comes out right.')]}],
 thefirm:[
  {lines:[
   'My father wants to stop working. He asked me whether I want the firm.',
   'I said that I ride at six in the morning. He said: I know. I hear the gate.',
   see('Valentin looks at his gloves.'),
   'He has heard it for twenty-five years, and never said so.']},
  {lines:[
   'I have been to see the valves. I am a partner now, on Thursdays.',
   'A man there has worked for us for forty years. He asked me what {horse} is like to ride. He has read all your lists.',
   'Nobody in the building had ever asked me about a horse.']}],
 backmonday:[
  {lines:[
   see('A note is hanging on the door of the feed room. “Back on Monday.” It is Tomek’s writing.'),
   see('It says who gets what, and when, and who has to be spoken to. The note has four pages.'),
   see('At the bottom it says: “Tell {call} where I am. {He} doesn’t need to know why.”')]},
  {lines:[
   'I was away for three days. The first time since I’ve been with you.',
   'There was a sea. It’s big. Nobody has to muck it out.',
   see('{Horse} has turned round in the box and is looking at the wall.'),
   '{He}’ll be cross until Wednesday. I like that.']}]
}
