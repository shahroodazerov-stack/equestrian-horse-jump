import {back,see,type Notes} from '../text'
// Tomek's school notebook. One line for one day, about the horse and nobody
// else. No I and no you in it: he writes down what the horse does. Numbers as
// he hears them over the loudspeaker. Some lines come back to an older one,
// and those are the reason why he keeps it.
export const notebook:Notes={
 // --- The first page -----------------------------------------------------------
 'came.home':[
  '{Horse}, {mare}, {age}. Looks behind the door first. Then the hay.',
  '{Horse}, {age}. Drinks, and turns the bucket over. Drinks again when it is full.',
  '{Horse}. {Age} years old, four good feet. The left ear is slower than the right one.',
  'New book. {Horse}. Eats the hay from underneath, so that the rest falls on {his} head.',
  '{Horse}, {age}. Quiet. Listens to the pigeons as if it were about {him}.'],
 'came.market':[
  '{Horse}, {age}. Would not come down the ramp until everybody had stopped talking.',
  'New. {Horse}. Somebody has plaited {him} too tight. Took them out. {He} shook {his} neck for an hour.',
  '{Horse}, {mare}, {age}. Drank the first night. Did not eat while the light was on.',
  '{Horse}, {age}. Stands in the back corner and looks who is coming.',
  'New book. {Horse}. Bites the chain, never the hand.'],
 'came.philippa':[
  '{Horse}, {age}, from Suffolk. Has {his} own headcollar. The name is on it in pencil.',
  'Mrs Adeyemi’s {mare}. {Horse}. Has not been anywhere yet. Looks at everything twice.',
  '{Horse}, {age}. Stood on the ramp and smelled the air for a long time. No river here.'],
 // --- The first times ----------------------------------------------------------
 'start.clear':[
  '{Place}. First time through a gate with a number on. Nothing down.',
  '{Place}, first round. All of them stayed up. {He} looked for more.',
  'First show, {place}. Clear. Ate at the same time as at home, to the minute.'],
 'start.rails':[
  '{Place}, first round. {Rails} down. Ate as if it was none.',
  'First show, {place}. {Rails} down. The ears were in front from one to the end.',
  '{Place}. First time through a gate with a number on. {Rails} down, and {he} did not hear it.'],
 'start.bad':[
  '{Place}, first round. Not to the end. Back in the lorry before the hay net was empty.',
  'First show, {place}. It was loud. {He} came out again early.',
  '{Place}. First time through a gate with a number on. Out again by the same gate, too soon.'],
 'water.first.looked':[
  '{Place}. First water. {He} looked. {He} went.',
  '{Place}. There is water in the course. {He} saw it from far away, and jumped it from far away.',
  'First water, {inplace}. {He} looked into it on the way over.'],
 'water.first':[
  '{Place}. First water. {He} jumped it like a road.',
  'First water, {inplace}. Dry feet, all four.',
  '{Place}. Water. {He} has not noticed that it is water.'],
 'height':[
  '{Tall}, clear, {inplace}. {Low} was in {then}.',
  'First {tall} with nothing down. {He} is not taller. It only looks like that.',
  '{Place}. {Tall}. Clear. Walked back as after every other round.',
  'Clear at {tall}. Weighed the feed again, by eye. A bit more.',
  '{Tall} {inplace}, all up. {He} was bored by {low} already.',
  '{Tall}, {place}. All up. The next page is empty on purpose.'],
 'height.big':[
  '{Place}. {Tall}. Nothing down. The poles are at the height of {his} back.',
  '{Tall}, clear. On the first page it says {first}.',
  '{Tall} {inplace}. Clear. Went out again at night with the lamp. {He} was asleep.'],
 'grass':[
  '{Place}. First grass since {then}. {He} ate a piece of the edge.',
  'Grass ring. {He} put {his} nose down and had to be asked twice.',
  '{Place}. Green under the feet again. Studs in, studs out. {He} lifts the foot by {himself}.',
  'First grass of the year, {inplace}. {He} danced on it. Then {he} ate it.'],
 'overseas':[
  '{Place}. By aeroplane. {He} got off as if it had been a bridge.',
  'By air to {place}. {He} slept over the sea, standing, with {his} lip hanging.',
  '{Place}. {He} drank the water there. That was the only question.'],
 'overseas.again':[
  '{Place}, by air. {He} knows the box with the straps. Goes in backwards, because {he} wants to.',
  'Flew to {place}. Ate at nine in the evening, home time. {He} has {his} own clock.',
  back('overseas#0','{Place}, by air. The bridge again. {He} did not look down.'),
  back('overseas#1','By air. {He} was asleep before the door was shut.'),
  back('overseas#2','{Place}. {He} drank. Good.')],
 'aachen':[
  'Aachen. {He} stopped in the gate and looked at all of it. Then {he} walked in.',
  'Aachen. Big grass. {He} was very small in it, and very straight.'],
 'aachen.small':[
  'Aachen, the small show. The big ring was empty. {He} looked in through the fence.',
  'Aachen. The stands had nobody in them. {He} bowed to the flags anyway, with {his} nose.'],
 'stars':[
  '{Place}. {Stars} on the gate. The hay is the same.',
  'First show with {stars}, {place}. Better boxes. {He} lay down in the first ten minutes.',
  '{Place}, {stars}. The horses next door have two grooms each. {He} has one.',
  '{Place}, {stars}. A carpet in the aisle. {He} stepped over it.'],
 'team':[
  '{Place}. The saddle pad has a flag on it now. {He} tried to eat the flag.',
  'Team, {inplace}. Four horses in one row. {He} was the one who slept.',
  '{Place}, with the flag. Plaited {him} twice, because the first time was only good.',
  '{Place}. The team vet looked at the legs twice. Four good ones, he said, and wrote down four.',
  '{Place}. They played three songs and one was for {him}. {He} was at the hay.'],
 'dublin':[
  back('came.philippa#0','Dublin. Clear. The name in pencil on the headcollar is still there. Looked, to be sure.'),
  back('came.philippa#1','Dublin. Clear. {He} looked at everything once. That was enough.'),
  back('came.philippa#2','Dublin. Clear. The river is behind the stables. {He} smelled it before the lorry stopped.'),
  'Dublin. Clear, all of them. Mrs Adeyemi wrote it on her list. It is written here as well.'],
 'final':[
  'Final, {inplace}. Washed the legs four times. {He} was patient about it.',
  '{Place}. The last one of the year, and it has a name. {He} went in like on a Wednesday.',
  '{Place}. Final. Slept in front of the box. {He} snores, too.',
  'Final, {place}. Everything is bigger, only the box isn’t.'],
 // --- Water ---------------------------------------------------------------------
 'water.stop.1':[
  '{Place}. Water. {He} stopped. Looked for the bottom.',
  '{Place}. Water. No.',
  'Water {inplace}. {He} stood in front of it and read it.',
  '{Place}. Everything, only not the water. {He} says there was something in it.'],
 'water.stop.2':[
  '{Place}. Water again. {He} had {wasplace} in {his} head.',
  '{Place}. Water. No. Like {wasplace}.',
  see('A drawing of a water jump. It takes up the whole page.'),
  back('water.stop.1#0','{Place}. Water. {He} is still looking for the bottom.'),
  back('water.stop.1#2','{Place}. Water. {He} knows the text now. It still says no.')],
 'water.stop.3':[
  '{Place}. Water, the {nth} time. Drinks two buckets of it a day.',
  '{Wasplace}, {place}. {Nth} time. Stopped writing down why.',
  'Water {inplace}. {He} saw it from the gate. So everything before it was only waiting.',
  '{Place}. The water. {He} does it for months, and then {he} asks again how deep it is.',
  back('water.stop.1#1','{Place}. Water. No. The page looks like the other ones.')],
 'puddle':[
  'There is a puddle by the tap. {He} goes round it. Two steps left, every time.',
  'Rain. The puddle by the tap is as long as the barrow. {He} stood in front of it until it was dark.',
  'Puddle by the tap. Put a brick in it. Now {he} goes round the brick.'],
 'puddle.2':[
  back('puddle#0','The puddle by the tap. {He} walked through the middle.'),
  back('puddle#1','Rain. The puddle is back. {He} drank from it.'),
  back('puddle#2','Took the brick away. {He} put a foot where it was. Then the other three.')],
 'water.over.looked':[
  '{Place}. Water. {He} looked. {He} went.',
  'Water {inplace}. The ears asked. The legs went.',
  back('water.stop.2#2',see('The water again, drawn. It fits into one corner.')),
  back('water.stop.1#0','{Place}. Water. No bottom to see, and {he} went.')],
 'water.over':[
  '{Place}. Water. {Wasplace} is over.',
  '{Place}. Water, and dry feet. {He} got the apple and the other half as well.',
  '{Place}. {He} jumped the water. Nobody in the row of boxes knows what that means. {He} does.',
  back('water.stop.2#2',see('The water again, drawn. It fits into one corner.')),
  back('water.stop.1#1','{Place}. Water. Yes.'),
  back('water.stop.2#1','{Place}. Water. Yes. Not like {wasplace}.')],
 'water.quiet':[
  'Water {inplace}. {He} doesn’t look any more. Nobody says anything about it. Good.',
  '{Place}. Water. Had to look at the plan afterwards, whether there was one.',
  '{Place}. The water was number {n}. That is all about the water.'],
 // --- Two fences together, and the others -----------------------------------------
 'double.stop.1':[
  '{Place}. Two fences close together. {He} did one.',
  '{Place}. In at A, and then {he} thought about it.',
  'Combination {inplace}. {He} counted to one and stopped counting.'],
 'double.stop.2':[
  '{Place}. The combination again. {Wasplace} was the same.',
  'Combination, {place}. {He} wants to see the second one before {he} does the first.',
  back('double.stop.1#2','{Place}. Combination. {He} still counts to one.')],
 'double.stop.3':[
  '{Place}. Combination, the {nth} time. {He} was very friendly about it.',
  '{Wasplace}, {place}. Always where one fence stands behind another.',
  '{Place}. The combination. {He} does it for months, and then {he} asks again whether it has to be.',
  'Combination {inplace}. Not today. {Nth} time since the first page.'],
 'twodoors':[
  'Two poles in the aisle. {He} steps over one and thinks about the other.',
  'Opened two doors, one behind the other. {He} went through one and waited for an explanation.'],
 'twodoors.2':[
  back('twodoors#0','Two poles in the aisle. {He} stepped over both and went to {his} hay.'),
  back('twodoors#1','Two doors open. {He} went through both and stood in the yard.')],
 'double.over':[
  '{Place}. The combination. In, out. {He} was surprised how short it is.',
  '{Place}. Both parts, one breath. {Wasplace} doesn’t count any more.',
  back('double.stop.1#0','{Place}. Two fences close together. {He} did two.'),
  back('double.stop.1#2','Combination {inplace}. {He} counted to two.')],
 'double.again':[
  '{Place}. The combination. {Wasplace} was a visit, not more.',
  'Combination, {place}. In, out. Nobody held their breath this time.',
  '{Place}. Two fences, one after the other, and {he} did them one after the other.'],
 'water.again':[
  '{Place}. Water. {Wasplace} was a visit, not more.',
  'Water {inplace}. {He} went. It is still in there somewhere, but {he} went.',
  '{Place}. Water. Dry. No apple for that any more, that is over.'],
 'double.quiet':[
  'Combination {inplace}. Clear, both parts. Took the poles out of the aisle.',
  '{Place}. {He} jumps the second part as if it had always been there.',
  '{Place}. The combination was number {n}. Nothing to say about it.'],
 'stop.1':[
  '{Place}. Stood at {fence}. Then {he} did it from two steps.',
  '{Fence}, {place}. {He} said no and then yes. Both quietly.',
  '{Place}. Stopped at {fence}. The feet were in the wrong place, all four.',
  'Stopped once, {inplace}. Looked round, as if somebody had called {him}.'],
 'stop.2':[
  '{Place}. {Fence}. Not the first one of that kind. There was one in {wasplace} too.',
  '{Place}. Stopped at {fence}. Looked at the legs. Nothing. Looked at the teeth. Nothing.',
  'No again, {inplace}, at {fence}. Asked for the saddler.',
  '{Place}. No at {fence}. {Wasplace} was {wasmonth}. {He} has a calendar.',
  '{Place}. {Fence}. {He} stopped and looked round, whether somebody has an explanation.',
  'Stopped {inplace}. Turned the bridle inside out. It was not the bridle.'],
 'stop.over':[
  '{Place}. Went over all of them. {Wasplace} was a day like others.',
  'No stop {inplace}. {He} came out and wanted to go on.'],
 'out':[
  '{Place}. Out at {fence}. Walked back past everybody with {his} head low, but {he} ate.',
  'Out at {fence}, {place}. {He} would have gone home alone, {he} knew the way.',
  '{Place}. Three times no at {fence}. Hosed the legs. {He} held them out one after another.',
  '{Place}. {Fence}, and home. The plaits were good.',
  '{Fence}, {place}. No, no, no. {He} was wet, so {he} had thought about it.'],
 // --- Winning and not ---------------------------------------------------------------
 'win.first':[
  '{Place}. Won. {He} does not know it. Told {him} at the evening feed.',
  see('Half a ribbon, glued in. The other half has been eaten.'),
  'First one, {inplace}. {He} stood at the front of the box all evening, for visitors.',
  back('came.home#2','{Place}. Won. Both ears at the same time.'),
  back('came.home#0','{Place}. Won. Looked behind the door first, then at the ribbon.'),
  back('came.market#3','{Place}. Won. {He} stood at the front tonight, not in the corner.')],
 'win':[
  'First {inplace}. {He} smelled at the cup. Nothing in it.',
  '{Place}. {He} was the fastest. Cooled down in twenty minutes, like after a walk.',
  '{Place}, first. The ribbon is red. {He} ate the green one next to it.',
  'Won, {place}. {Gap}. Hay net empty before the bridge.',
  '{Place}. First. Slept on the way home and missed it.',
  'First, {inplace}. They clapped. {He} waited until it was over.',
  '{Place}. Won. Two people wanted to touch {him}. {He} allowed one.',
  'Won {inplace}. {He} was more interested in the trumpet.',
  '{Place}. First. Took the ribbon off before the lorry. It rustles, {he} doesn’t like it.',
  '{Place}. First. The others were waiting for the second round and {he} for the carrot.',
  'First, {place}, and not even warm.',
  '{Place}. Won. There is grass by the podium. {He} saw that at once.'],
 'win.close':[
  '{Place}. First by {gap}. That is one ear.',
  'Won {inplace}. {Gap}. {He} put {his} nose through the timer, on purpose.',
  '{Gap}, {inplace}. A long neck helps.',
  '{Place}. {Gap}. One yawn less.'],
 'win.place':[
  '{Place} again. Won again. {He} went to the podium without being led.',
  'Won {inplace}, like last time. {He} thinks that is what the place is for.',
  '{Place}, first. The page from last time sticks to this one.',
  'First {inplace}, again. The people at the gate say {his} name now.',
  '{Place}. {He} knows where the podium is here. Pulled a bit.'],
 'win.refused':[
  'In {wasmonth} they wanted to buy {him}. Today first, {inplace}. {He} is still here.',
  '{Place}. Won. Not sold in {wasmonth}. This is written down for later.',
  back('refused#0','{Place}. Won. Another carrot. The same reason.')],
 'win.big':[
  '{Place}. The Grand Prix. They played the anthem and {he} yawned.',
  'Grand Prix, {place}. First. The whole row came to look into the box. {He} showed them the back.',
  '{Place}. The big one. {He} has a rug now with letters on it. Turned it inside out for the night.'],
 'near':[
  '{Place}. Second, {gap}. {He} ate like a first.',
  '{Gap} too late, {place}. Slower at the hay than usual. {He} thinks about it.',
  '{Place}. {Gap}. One step. {He} has four legs, one of them could have been quicker.',
  '{Place}. {Gap}. {He} would have waited for it, if somebody had said so.',
  'Second, {place}. {Gap}. The one in front has shorter ears.',
  '{Gap}, {place}. Two apples are for first. {He} got two.'],
 'led':[
  '{Place}. In front until the last one went. {He} was in the box already and doesn’t know.',
  'First for half an hour, {place}. Had the ribbon hook ready. It is a good hook anyway.',
  '{Place}. For half an hour nobody was better. {He} spent it eating.',
  'First, first, first, second. {Place}. Took the ribbon out of the box again, quietly.'],
 'last':[
  '{Place}. Clear until the last one. {He} had already turned round for the gate.',
  'The last fence, {inplace}. With the hind foot. {He} looked back at it.',
  '{Place}. The last. It was already over, and then it wasn’t.',
  back('last#0','{Place}. The last one again. {He} turns round for the gate too early.'),
  'The last, {place}. One hoof. The left hind, it’s always the lazy one.',
  '{Place}. {He} heard it fall. Slowed down behind the finish, as if {he} could still pick it up.'],
 'rival':[
  '{Place}. In front of {who}’s by {gap}. Hers is a nice horse too. Gave it a carrot.',
  '{Gap} between {him} and {who}’s. They stood nose to nose at the tap and nobody was angry.',
  '{Place}. {Who}’s behind, {gap}. She came to look at the legs, and at the plaits.',
  '{Gap}, {place}. {Who} said something to {him}. {He} put the left ear there.'],
 'rival.his':[
  '{Place}. In front of {who}’s by {gap}. That one is whiter in the legs.',
  '{Gap} between {him} and {who}’s. They stood nose to nose at the tap and nobody was angry.',
  '{Place}. {Who}’s behind, {gap}. {He} did not look round. Horses don’t.'],
 // --- Bad days --------------------------------------------------------------------------
 'fell':[
  '{Place}. {He} came back alone. Stood at the gate and waited.',
  'Loose, {inplace}, after {fence}. Went once round and then to the towel.',
  '{Place}. The saddle was empty. {He} stepped over the reins, so {he} is clever.',
  'Came out by {himself}, {place}. Every leg cold in the evening. Felt them twice.'],
 'fell.2':[
  '{Place}. Alone again, like {wasplace}. {He} knows where the gate is now.',
  'Loose again, {inplace}. {He} came straight to the towel this time.',
  '{Place}. Somebody caught {him} at the hedge. A piece of the hedge is missing.',
  'The saddle was empty, {place}. Brought two sugars. One was for {him}.',
  '{Place}. Loose, two rounds, very elegant. Then {he} was sorry.',
  back('fell#0','{Place}. Alone at the gate again. {He} waited, like {wasplace}.')],
 'bucket':[
  '{Place}. {Faults} faults. Left half of the bucket.',
  'Long Sunday, {place}. Ate the apple and left the oats.',
  '{Place}. Nothing went right. Hay yes, bucket no.',
  '{Place}. {He} stood with {his} face to the wall until ten. Then {he} ate.',
  'After {place} there was feed left in the corner, where {he} pushes it when {he} thinks.',
  '{Place}. {Faults} faults. Left one carrot. One.',
  '{Place}. Bad day. {He} ate, slowly, and looked up between.',
  '{Place}. {He} turned the bucket over and stood beside it. {Faults} faults.',
  '{Place}. Not a good one. Ate only what was given by hand.',
  '{Place}. Did not lie down. Stood at the door and listened to the others eating.',
  'Went back at eleven, {place}. The bucket was still full. At six it was empty.'],
 'bucket.empty':[
  back('bucket#0','{Place}. Clear. The whole bucket.'),
  back('bucket#1','{Place}. Clear. Ate the oats first and then the apple.'),
  back('bucket#3','{Place}. Clear. {He} had {his} face at the door, not at the wall.'),
  back('bucket#5','{Place}. Nothing down. No carrot left.'),
  back('bucket#4','{Place}. Clear. The corner of the manger is empty.')],
 'retired':[
  '{Place}. Pulled up in the middle. {He} was cool before the lorry was open.',
  'Stopped early, {inplace}. Somebody was sensible. {He} got the good hay.',
  '{Place}. Half a round. It was the right half.',
  '{Place}. A hand went up and it was over. {He} walked out with a long neck.',
  'Not to the finish, {place}, and nobody was angry. {He} ate everything.',
  '{Place}. Enough, in the middle. Rug, water, grass by the fence.'],
 'tired':[
  '{Place}. {He} yawned at the gate. Third time today.',
  '{Place}. The hind feet write two lines in the sand.',
  'Tired, {inplace}. Slept with {his} nose on the bucket.',
  '{Place}. {He} did not lie down before one o’clock. Too tired for it.',
  '{Place}. Took a whole minute to turn round in the box.',
  '{Place}. {He} leaned {his} head on the shoulder that was there, all of it.',
  'Stood with the lip hanging, {place}. The flies could sit down.'],
 'busy':[
  '{Towns} shows in {span} weeks. The hay net has more kilometres than the lorry.',
  '{Place}. Another town. {He} looks for the tap on the wrong side.',
  'On the road again, {place}. {He} walks up the ramp by {himself}. That is not good.',
  '{Place}. {Towns} shows in {span} weeks. {He} has the same stable smell everywhere, that is the lorry.',
  'Unpacked nothing. After {place} comes the next one anyway.',
  '{Place}. The water tastes of another pipe every week. {He} drinks less.',
  '{Towns} shows, {span} weeks. {He} sleeps better in the lorry than in the box.'],
 // --- Coming back to a place --------------------------------------------------------------
 'place.better':[
  '{Place}. Last year {old}, this year {new}.',
  '{Place} again. A year ago it was {old}. {New} now.',
  '{Place}. {He} knows it here. Last year {old}. Today {new}.',
  'Again {place}, again the same class. {Old}, and now {new}. {He} is a year older, that’s all.',
  '{Place}, page of last year: {old}. Page of this year: {new}.',
  'Looked up {place}. {Old}. Now it says {new} under it.',
  '{Place}. {New}. It was {old} the last time, and {he} ate the same.'],
 'place.worse':[
  '{Place}. Last year {old}, this year {new}. {He} remembers the good one.',
  '{Place} again. {New}. Last year it was {old}.',
  '{Place}. {New}. The page from last year says {old}. Turned it over again.'],
 'place.same':[
  '{Place}. Last year {old}. This year {old}. {He} is reliable.',
  '{Place}. The same as last year: {old}. One could have stayed at home and copied it.',
  '{Place}. {Old} last year, {old} today. {He} would call that home.'],
 'place.fell':[
  '{Place}. Last year {he} came out of that ring alone. This time two came out.',
  '{Place}. Here {he} was loose, last {wasmonth}. Today {he} stayed with the saddle.',
  '{Place}. {He} looked at the place where it was, last {wasmonth}. Then at the next fence.',
  '{Place}. The gate where {he} came out alone, last {wasmonth}. {He} did not turn {his} head.',
  '{Place}. Checked the girth three times. Because of last {wasmonth}. {He} came out with everything on.',
  '{Place}, and no empty saddle. That is what was different from last {wasmonth}.'],
 'place.out':[
  '{Place}. Last year not to the end. This year over the finish, and a bit further.',
  '{Place}. {He} was out here, last {wasmonth}. Now {he} has seen the rest of the course.',
  '{Place}. Last {wasmonth} it was short here. Today it was as long as it should be.',
  '{Place}. The same gate as last {wasmonth}, only later, and with sweat on it.'],
 'place.years':[
  '{Place}. The first time here {he} was {agethen}, and it was {old}. {Age} now. {New}.',
  'Looked up {place}, {years} years back. It says: {old}. The rain got at the page.',
  '{Place}, for the {nth} year. {He} drinks from the second tap, because the first one drips.',
  '{Years} years ago {he} came here and looked at everything. Today everything looked at {him}.',
  '{Place}, {years} years back: “{quote}”',
  'It is still in here, from the first time {inplace}: “{quote}”',
  '{Place}. {Years} years ago it says: “{quote}” Today {new}.',
  '{Place}. {Agethen} years old the first time, {age} today. {He} went to the tap without asking.'],
 'hundred':[
  '{Place}. That was number {starts}. Counted twice.',
  '{Starts} times through a gate, {place}. No candle on it. A carrot.',
  '{Place}. Number {starts}. {He} would be surprised that somebody counts.',
  '{Starts} starts, {place}. Began the page with a new pencil.'],
 'smaller':[
  '{Place}. {Tall}. It was {peak} once. {He} jumps it as if it had been built for {him}.',
  '{Tall}, {inplace}. {He} used to do {peak}. The knees are the same, the hurry is less.',
  '{Place}. {Tall}, and {he} carried the ears like at {peak}. Nobody told {him}.',
  '{Place}. {Tall}. For {him} that is a walk with poles. {He} was pleased about every one.',
  '{Tall} is high enough at {age}, {place}. {He} thinks so too.'],
 'streak':[
  '{Run} rounds, nothing down. Not washing the saddle pad.',
  '{Place}. {Run} times clear, one after the other. Same bucket, same foot first.',
  '{Run} clear. Says nothing. Knocks on the box door, it’s wood.',
  '{Run} times clear. Wrote it small, so that nobody sees it.',
  '{Place}. {Run} without one. The left sock stays where it is.',
  '{Run} clear, {place}. {He} touches nothing, not even the ground, it looks like.'],
 'streak.end':[
  '{Place}. One pole, after {run} times nothing. Washed the saddle pad.',
  '{Place}. After {run} clear rounds, one down. {He} was more surprised than anybody.',
  '{Place}. It fell. After {run} clear. It sounds louder than it is.',
  '{Run} clear, then {place}. Turned the bucket round again. It was only a bucket.'],
 'saved':[
  '{Place}. Much too close at {fence}. {He} found a fifth leg somewhere.',
  '{Fence}, {place}. That should have been a pole. {He} tidied it up.',
  '{Place}. At {fence} the distance was wrong. {He} got an apple, for repair.',
  '{Fence}, {inplace}. {He} did that alone. Nobody helped {him}.',
  '{Place}. {He} had to climb over {fence}. Looked at the knees. All there.',
  '{Place}. {He} took off for {fence} from another country. Arrived.',
  '{Fence}, {place}. Somebody miscounted. {He} counted again, in the air.',
  '{Place}. Looked up at {fence}, and one leg was already somewhere else. It came along.',
  '{Place}. At {fence} {he} had to think quickly. {He} can do that when it is not about water.',
  'The stride did not fit at {fence}, {place}. {He} made one out of two.',
  '{Place}. {Fence}, from underneath. {He} folded up like a chair.',
  '{Place}. {Fence} was a repair. Felt the back in the evening. Soft.'],
 'best':[
  '{Place}. {Fence}. The knees at the ears.',
  '{Fence}, {place}. Somebody at the rail stopped chewing.',
  '{Place}. {Fence} was a good one. {He} knew it. Tail like a flag.',
  '{Fence}, {inplace}. So much air under it that a dog could have gone through.',
  '{Place}. {Fence}. If {he} jumps like that at home, there is no roof high enough.',
  '{Place}. {Fence}. {He} looked at the people while {he} was up there.',
  '{Fence}, {place}. Like at home over the gate, when nobody has said anything.',
  '{Place}. {Fence}, and for a moment it was quiet at the rail.',
  '{Fence}, {place}. {He} landed and had time left over.',
  '{Place}. Would like to have {fence} as a photograph. Drew it. It is not good.',
  '{Place}. {Fence}. That is why {he} gets the good hay.',
  '{Place}. {He} was round over {fence}, like the handle of a bucket.'],
 'clear':[
  '{Place}. Clear. Nothing else to write, and that is good.',
  '{Place}, clear. The legs are cold, the head is warm, the bucket is empty.',
  'Clear {inplace}. {He} rolled in the clean straw, with the plaits in.',
  '{Place}. All of them stayed up. {He} asked for the second half of the apple.',
  '{Place}. Nothing down. {He} was dry before the next one had finished.',
  'Clear, {place}. {He} knocked over the bucket afterwards. One thing has to fall.',
  '{Place}. Clear. The rest of the day was hay.',
  '{Place}. From one to the finish like a letter without a mistake.',
  'Clear {inplace}. The ears were in front, the tail was still.',
  '{Place}. Nothing down, nothing swollen, nothing left in the bucket.'],
 'stirrup':[
  '{Place}. A stirrup was hanging from {fence} on. {He} went round as if it was glass.',
  'One stirrup from {fence} to the finish, {place}. {He} carried the other side as well.',
  '{Place}. The stirrup leather was empty after {fence}. {He} waited with every jump until it was all right.'],
 'apple':[
  'The tall Norwegian came with an apple. For {fence}. {He} ate it with the stalk.',
  '{Place}. Two legs too many at {fence}, and in the evening an apple from Norway.',
  'Halvard was here, with an apple, because of {fence}. Now {he} smells at every coat.'],
 'apple.2':[
  back('apple#0','{Place}. Halvard walked past. {He} looked at the pocket.'),
  back('apple#1','{Place}. The Norwegian again. No apple. {He} went through both pockets.'),
  back('apple#2','{Place}. {He} knows Halvard’s coat among forty others.')],
 // --- At home ------------------------------------------------------------------------------
 'rest':[
  'Grass. Rolled left, right, left.',
  'Back field. {He} did not come when somebody called. Good.',
  'A week with nothing in it. The mark from the girth is gone.',
  'Field. {He} lay flat. Went to look. {He} was only asleep.',
  'Left {him} out at night. In the morning {he} was where {he} was in the evening.',
  'Rain, and {he} wanted to stay out in it. Brown up to the ears.',
  'A week off. {He} has found the hole in the hedge and looks through it at the road.',
  'Grass. The rug has a new hole. {He} looks very innocent.',
  'Nothing. {He} ate the top of the hedge.',
  'Field. Two hours of sun, two hours of standing, two hours of sun.',
  'The burrs are in the mane again. Took out nineteen.',
  'Grass. {He} galloped once round because of a hare. Then {he} was ashamed.',
  'Off. No rug, no plaits, no clock.'],
 'rest.tired':[
  'Grass, after {wasplace}. {He} stood in it for an hour before {he} ate.',
  'The first day in the field {he} only slept. The second day {he} was a horse again.',
  'Field. Walked the length of it once, slowly, like somebody who comes home.'],
 'rest.kept':[
  'The grass that was promised {inwas}. {He} got it.',
  'After {wasplace}, grass. It was written down, and it came.'],
 'grass.word':[
  see('One word, underlined twice: grass.')],
 'promise':[
  'After {next}: grass. Written down, so it is true.',
  see('A box, drawn with a ruler. In it: grass, after {next}. The box is empty.')],
 'promise.kept':[
  back('promise#0','Grass. It was written down, and it is true.'),
  back('promise#1',see('The box drawn with a ruler, on the page before, has a tick in it now.')),
  'After the show there was grass. Three days before {he} trusted it.'],
 'promise.broke':[
  back('promise#1','{Place}. The box is still empty.'),
  back('promise#0','{Place}. It was written down. It was not true.'),
  '{Place}, and no grass. {He} can’t read. That is lucky.'],
 'home':[
  '{Weeks} without a show. {He} has stopped listening for the lorry.',
  '{Weeks} at home. {He} knows the postman’s bicycle now.',
  'At home since {then}. The mane is growing over to the wrong side.',
  '{Weeks}. The straw has a hollow now, as long as {him}.',
  '{Weeks} without the ramp. {He} sleeps until half past six.',
  '{Weeks} at home. {He} has eaten the paint off the door, up to where {he} can reach.'],
 'raised':[
  'Stronger behind. They want to try {tall}. The girth goes one hole further, that is muscle.',
  '{Tall}, says Hanneke. {He} says nothing and pushes the barrow over.',
  'New shoes, and {tall} next. {He} stood still for the smith, on three legs.',
  '{He} gets {tall} now. The jump is ready, the horse is ready, the shoes come on Tuesday.',
  '{Tall}. That is up to here on the door frame, above the old one.'],
 'refused':[
  'Somebody wanted to buy {him}. {He} stays. A carrot, for no reason.',
  'There was a number for {him} today. Now there isn’t. Put new straw in.',
  'Not sold. {He} was eating while they talked about it.'],
 'refused.2':[
  back('refused#0','They asked for {him} again. {He} stays again. Carrot.'),
  'Asked for a second time, and more. {He} stays. Closed the top door because of the draught.',
  'The man with the white gloves was here again. {He} looked at the gloves and not at the man.'],
 'hurt':[
  'One leg is warm. {Weeks}. {He} stands in the stream and thinks it is his idea.',
  'Lame. {Weeks}. Walks in hand, twice a day, to the gate and back.'],
 'warm':[
  'Left front, warm. Reported. Dublin all the same.',
  'Cold water on the left front, four times. The other three legs want some as well.'],
 'sound':[
  'Trotted {him} up the road. Sound. {He} wanted the road to be longer.',
  'All four legs are cold. Trotted out, one, two, one, two. Good.'],
 'shoe':[
  'Lost a shoe. Found it, in the straw, where {he} had been standing on it.'],
 'mate':[
  '{Other} has gone. {He} called twice in the morning, and once at noon.',
  'The box next door is empty. {He} looks in there before {he} drinks.'],
 'neighbour':[
  'New one next door: {other}. Ears back, ears forward. Sharing the hay by the evening.',
  '{Other} has moved in. {He} moved {his} hay to the other side.',
  'A new one in the row, {other}. {He} looked over the wall until it was boring.'],
 'winter':[
  'Shoes off. {Starts} starts this year, {wins} won. {He} is growing a bear.',
  'End of the year. {Starts} times through the gate, {clear} times with nothing down.',
  'Winter coat. {Starts} starts. Cut nothing off, {he} has earned the fur.',
  '{He} is {age} now. {Starts} starts this year. The legs are younger.',
  'Last page of the year. The first one says {first}. The highest one says {top}.',
  '{Starts} starts, {wins} won. Snow in the yard. {He} eats it.',
  'Counted the pages. {Starts} times out, {clear} times clear. The rest is grass.',
  'Clipped nothing, plaited nothing. {Starts} starts. {He} has a beard.',
  'Read the whole year again. Stopped at this one: “{quote}”',
  '{Starts} starts, and one page with a corner turned down: “{quote}”',
  '{Starts} starts. {He} is {age}. The feet were wet all autumn and are good all the same.'],
 'winter.quiet':[
  'Winter. Not many pages this year. Out {out}. The mane is good.',
  'Out {out} this year. {He} would like to know what the lorry is for.',
  'A thin year, out {out}. {He} is fat and content and looks over the door.'],
 'old':[
  '{Age}. Stands a while in the morning before {he} comes to the door. No hurry.',
  '{Age} years. Grey over the eyes. Eats with the same noise.',
  'White hairs in the brush, {he} is {age}. Kept a few in here.'],
 'old.2':[
  '{Age} and still puts {his} ears forward when the ramp goes down.',
  '{Age}. Has a cushion of straw against the wall now, for the left hip.',
  '{Age} years old. The young ones let {him} through at the gate.'],
 // --- The last page ---------------------------------------------------------------------------
 'sold':[
  back('came.home#0','{He} went at seven. Looked behind the door first.'),
  back('came.home#1','{He} has gone. The bucket is upside down.'),
  back('came.home#2','Gone. Both ears back to the yard, the left one later.'),
  back('came.home#3','Gone. There is a heap of hay on the floor, as high as {his} head was.'),
  back('came.home#4','Seven o’clock, the lorry. The pigeons are still talking.'),
  back('came.market#0','{He} went up the ramp by {himself}. Nobody was talking.'),
  back('came.market#1','Plaited {him} for the lorry. Loose.'),
  back('came.market#2','{He} has gone. Wrote on the feed bag: leave the light off the first night.'),
  back('came.market#3','{He} has gone. The back corner is swept. {He} had not stood there for a long time.'),
  back('came.market#4','Told the driver about the chain. {He} has gone.'),
  '{Starts} times out, {clear} times nothing down. The rest of the pages are empty.'],
 'left':[
  back('came.philippa#0','{He} has gone to somebody else. The headcollar went along. The pencil can still be read.'),
  back('came.philippa#1','{He} has gone. {He} looked at the yard twice.'),
  back('came.philippa#2','{He} has gone. Stood on the ramp for a long time. It smells of here now.'),
  '{He} has gone. {Starts} times out, {clear} times nothing down.'],
 'retired.home':[
  'No more shows. The gate to the field stays open. {He} goes in and out and counts nothing.',
  'Shoes off, for good. {He} walks as on a carpet.',
  'The name is still on the door. The number is off the bridle.'],
 'letter.pages':[
  'Four pages out of this book are hanging behind glass there. The handwriting could have been better.'],
 'letter.barrow':[
  'Wrote to {his} new people about the wheelbarrow. It’s on page one, but they haven’t got page one.'],
 'letter.six':[
  see('A letter, folded small. {He} looks over the door at six, it says.')],
 'letter.eats':[
  see('A letter, folded small. {He} eats when nobody is watching, it says. Underlined in red: yes.')],
 'letter.ditch':[
  see('A letter, folded small. They have dug a ditch for {him}, with carrots.')],
 'letter.box':[
  see('A letter, folded small. {He} is not for sale, it says.')],
 'seen':[
  'Saw {him}, {inplace}. {He} smelled at the towel for a long time.',
  see('A start list from {place}, folded. One line has a mark beside it.')]
}
