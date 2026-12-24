import type {Extra,Spine} from '../spine'
import {number,times} from './words'
// The long thread of a season. On the left where it stands, on the right the
// one sentence that reminds you of it. It is told, not said: nobody has a voice
// here, and nothing stands here that is not in the facts.
const at:Record<string,[string,string,string]>={water:['at the water','the water','over the water'],combination:['in the combination','the combination','through the combination'],oxer:['at an oxer','an oxer','over an oxer'],upright:['at an upright','an upright','over an upright'],
 timber:['at the timber','the timber','over the timber'],brush:['at the brush','the brush','through the brush'],bank:['at the bank','the bank','over the bank'],ford:['at the ford','the ford','through the ford']}
const many=(n:number,one:string,more=one+'s')=>(n===1?'one ':number(n)+' ')+(n===1?one:more)
export const extra:Extra=(about,num)=>({
 ...(at[about]?{at:at[about][0],it:at[about][1],over:at[about][2]}:{}),
 ...Object.fromEntries(Object.entries({years:'year',starts:'start',won:'win',rails:'pole',towns:'show'}).flatMap(([k,w])=>num[k]===undefined?[]:[[k==='years'?k:k+'_',many(num[k],w)]])),
 ...(num.stops===undefined?{}:{stopped:times(num.stops)}),...(num.tired===undefined?{}:{flat:num.tired?number(num.tired):'none'})})
export const spine:Spine={
 'title.fear.water':[['{Horse} and the water'],['The other side of it']],
 'title.fear.combination':[['Between A and B'],['{Horse}, A to B']],
 'title.fear.oxer':[['{Horse} and the oxer'],['Two poles, one behind']],
 'title.fear.upright':[['{Horse} and the upright'],['{Horse} says no']],
 'title.fear':[['{Horse} says no'],['What {he} won’t jump']],
 'title.young':[['Nobody rushes {horse}'],['{Horse} has time'],['Not yet, {horse}']],
 'title.old':[['{Horse}, {age}'],['One more with {horse}'],['The last list']],
 'title.natter':[['Halvard’s right day'],['Nattergal, {age}']],
 // --- A horse with a fear ---------------------------------------------------------------
 'fear.water.begin':[
  ['Two stops, no answer','{Horse} stopped at the water {infirst} and again {insecond}. Most of the Grands Prix have one.'],
  ['Two stops','The water {insecond} was number {n}, and {horse} would not. It was the same {infirst}.'],
  ['The second no','Water {infirst}, water {insecond}. There is nothing to knock down there, and {horse} will not go.']],
 'fear.combination.begin':[
  ['Two stops, no answer','{Horse} stopped in the combination {infirst} and again {insecond}. There is hardly a course without one.'],
  ['The second no','{Horse} goes in at A when B lets {him}. {Infirst} it did not, and {insecond} it did not.'],
  ['Two stops','A combination is two fences and no time to ask. {Horse} stopped in one {infirst} and in one {insecond}.']],
 'fear.begin':[
  ['Two stops, no answer','{Horse} stopped {at} {infirst} and again {insecond}. The next course has one of those as well.'],
  ['The second no','{Infirst} it could have been the light. {Insecond} {horse} stopped {at} once more.'],
  ['Two stops','{Horse} said no {at} {infirst}. {Insecond} {he} said it again, and that makes it a question.']],
 'fear.begin.same':[
  ['Two stops, one place','{Horse} has stopped {at} twice, and both times it was {second}. You don’t know yet whether {he} minds the fence or the town.'],
  ['The second no','{Horse} stopped {at}, {when}, where {he} had stopped before. {Second} both times, and the same answer.']],
 'fear.again':[
  ['{Stops} shows, one answer','{When} it was {place}, and {horse} stopped {at}. That is {stops} shows now.'],
  ['No, {stopped}','Another course, another town, and {horse} stopped {at}. {Place} was number {stops}.'],
  ['{Stops} times no','You have asked {horse} the same thing at {stops} shows. {Inplace} the answer was the same as well.'],
  ['Still no','{Place} goes on the list with the others. {Horse} stopped {at}, and this time it was number {n}.']],
 'fear.back':[
  ['From the beginning','{Horse} had gone {over} {inclean}. {Inplace} {he} stopped. Both of those are {horse}.'],
  ['One step back','{Inplace} {he} stopped {at} again. {Clean} was no accident, and neither was this.'],
  ['Count from nought','It was good {inclean}, and {inplace} it was a no {at}. Three in a row, and you start again at none.'],
  ['It had only been away','{When} {horse} stopped {at} once more. {Clean} had looked like the end of it.']],
 'fear.hand':[
  ['You came out yourself','{Inplace} {horse} stopped {at}, and you put your hand up before anybody rang a bell.'],
  ['A no, and a hand','{Horse} said no {at} {inplace}. You said it too, with your hand, and walked out.']],
 'fear.water.once':[
  ['One over. It takes three.','{Inplace} the water was number {n}, and {horse} jumped it. One is a good day. Three are an answer.'],
  ['Dry feet, once','{Horse} landed on the far side {inplace}, {gap} weeks after the last no. {He} has not promised anything.']],
 'fear.once':[
  ['One clean. It takes three.','{Inplace} {horse} went {over}. One is a good day. Three are an answer.'],
  ['One yes','{Horse} went {over} {inplace}, {gap} weeks after the last no. {He} has not promised anything.']],
 'fear.onceagain':[
  ['One, once more','{Inplace} {he} went {over} again. That is one. It was one before.'],
  ['One yes, after {stops} times no','{Horse} went {over} {inplace}. It is a yes, and there have been yeses before.'],
  ['One. Again.','{Place}, and {horse} went {over}. The count begins once more.'],
  ['Back at one','{When} {inplace} {he} went {over}. The last no was in {since}.']],
 'fear.twice':[
  ['Two. One to go.','{Second}, and now {place}. {Horse} does not count them. You do.'],
  ['Two in a row','{Horse} went {over} {insecond} and {inplace}. The third one is the same fence with more people behind it.'],
  ['Two times yes','{Second} was one, {place} was two. The next one makes it three, or nought.'],
  ['One short of three','{Inplace} {horse} went {over}, the second time running. The last no was in {since}.']],
 'fear.water.touched':[
  ['One wet foot','{Inplace} {horse} put a foot in the water and kept going. Four faults, and not one of them was a no.'],
  ['In it, not in front of it','{Horse} jumped short {inplace} and got wet. It costs what a stop costs, and it is worth more.']],
 'fear.touched':[
  ['Went, and took a pole along','{Inplace} {horse} went {over}, and a pole came too. It costs what a stop costs, and it is worth more.'],
  ['Four faults, no stop','A pole fell {inplace}, there of all places. {Horse} had gone, all the same.']],
 'fear.around':[
  ['{Count} shows without water','You have ridden {count} shows since {place}, and none of them had water in it. {Horse} has not asked why.'],
  ['Round the outside','Since {place} you have chosen the shows, and there was no water at any of them.']],
 'fear.home':[
  ['{Gap} weeks at home','{Horse} has not started since {place}. In {gap} weeks nothing has stopped {him}, and nothing was put in front of {him}.'],
  ['Grass','The last fence that {horse} looked at was {inplace}. That is {gap} weeks ago, and there are no numbers in the field.'],
  ['No show, {gap} weeks','{Horse} is at home. {Place} is where you left it.']],
 'fear.water.promise':[
  ['Small water until {until}','You promised {horse} no water above 1.20 m until {until}. {He} can’t read the calendar. You can.']],
 'fear.combination.promise':[
  ['Eighty centimetres, every morning','At home the combination is eighty centimetres high, every morning. The next one at a show will not be.']],
 'fear.water.lesson':[
  ['You said it was you','You told Hanneke that it was your eyes that went down. So it isn’t {horse} who is being trained.']],
 'fear.combination.lesson':[
  ['You said it was you','You told Hanneke that it was your leg. So the lessons are for you now, and {horse} only comes along.']],
 'fear.straight':[
  ['Straight on','Hanneke offered you two ways round. You said that you go on, and {horse} was not asked.']],
 'fear.broke':[
  ['A promise, until {until}','{Inplace} you rode {horse} to water above 1.20 m. The promise would have lasted until {until}.']],
 'fear.water.end.over':[
  ['Over','{Clean}, {second}, {place}. {Inplace} the water was number {n}, and after it came the next number.'],
  ['And once more','{Horse} jumped the water {inplace}, the {nth} in a row. The last no was in {since}.']],
 'fear.end.over':[
  ['Over','{Inplace} {horse} went {over} for the {nth} time running. It is a fence with a number again.'],
  ['And once more','{Clean}, {second}, {place}. {Horse} went {over} every time, and the last no was in {since}.'],
  ['No longer a question','{Inplace} {horse} went {over}. Nobody held their breath, and that is how one could tell.'],
  ['{Gap} weeks later','{Gap} weeks after the last no {horse} went {over} {inplace}, as if it had never been any different.']],
 'fear.end.won':[
  ['Over, and won','{Stopped} {horse} would not. Then {clean}, {second}, {place}, and somewhere in between you won a class with it on the course.'],
  ['Yes, and first','The last no was in {since}. {Inplace} it was over, and on the way there you had won a class with it on the course.'],
  ['The same fence, and first','In {since} {horse} would not. Now {he} goes {over}, and you have a ribbon from a course that had exactly that on it.'],
  ['{Gap} weeks, and a win','From the last no to {place} it took {gap} weeks. On the way there was a win, and it was on the course that day as well.']],
 'fear.end.sold':[
  ['Somebody else’s question','{Horse} was sold with {stops} stops in Tomek’s notebook. Whoever has {him} now comes to the same fence one day.'],
  ['Sold, unanswered','The last thing between you and {horse} was a fence {inplace}. {He} went before you knew.']],
 'fear.end.told':[['Sold, and said so','Valentin asked, and you told him about {it}. He paid less, and he will be ready for it.']],
 'fear.end.hid':[['Sold, and not said','Valentin has {horse} now. He asked whether there was anything. There were {stops} shows, and you did not name one.']],
 'fear.end.field':[
  ['No more fences','{Horse} stopped {at} at {stops} shows. Now {he} is in the field and nobody asks {him} again.'],
  ['The question went with {him}','{Horse} has jumped {his} last. Whether {he} would have gone {over} once more stays with {him}.']],
 'fear.end.still':[
  ['Two seasons, no answer','The last word was {horse}’s: {place}, in {month}, no. The winter is long enough for a better question.'],
  ['{Stops} shows. No.','Two seasons, and {horse} still stops {at}. You know each other well, and that is what you know.']],
 'fear.end.half':[
  ['Not over, not the same','{Horse} has gone {over} since {place}, and has not done it three times. You take that into the winter.'],
  ['Half an answer','Two seasons. {Horse} sometimes says no {at} and sometimes doesn’t. Both are in Tomek’s notebook.']],
 'fear.end.round':[
  ['You stopped asking','There has been nothing of the kind on your courses since {place}. {Horse} had nothing to say no to.'],
  ['The long way round','You have found shows without {it} since {month}. {Horse} is a good horse there.']],
 // --- The young one ---------------------------------------------------------------------------
 'young.begin':[
  ['{Age} years old','{Horse} is {age}. Nothing has gone wrong with {him} yet, and from now on that is your doing.'],
  ['No starts yet','You have a {age}-year-old in the yard. What {horse} thinks of shows, {he} will learn from the first five.'],
  ['{Age}, and new here','{Horse} is {age}. A horse is grown at eight. Until then everybody will tell you what {he} could already jump.']],
 'young.begin.first':[
  ['{Age}, one show','{Horse} is {age} and has seen {his} first ring, {inplace}. What {he} makes of shows is not decided yet.']],
 'young.first':[
  ['One show','{Inplace} {horse} saw flags and flowers for the first time, at {tall}, and touched nothing. {He} is {age}.'],
  ['One show, nothing down','The first show was {place}. {Horse} came out of it clear and does not know that it can go differently.']],
 'young.first.rails':[
  ['One show','The first show was {place}, at {tall}, with {rails_} down. {Horse} is {age}. Nobody puts that on a wall, and nobody has to.'],
  ['The first one is ridden','{Horse} has been to {place}. {Rails_} down, all the way round, and home again.']],
 'young.first.bad':[
  ['One show, not to the end','The first show was {place}, and {horse} did not see the finish. {He} is {age}. The second one matters more.']],
 'young.soon':[
  ['{Towns} shows in {gap} weeks','{Horse} is {age} and has been to {towns} shows in {gap} weeks. {He} jumps them all. That is how it begins.'],
  ['The lorry again','{Horse} is {age}, and {place} was number {towns} in {gap} weeks. The ramp of the lorry is the fence that {he} knows best.']],
 'young.tired':[
  ['Started tired','{Horse} went in tired {inplace}, at {age}. {He} did it for you, and {he} will do it again if you ask.'],
  ['Tired once more','{Place} was not {his} day off. {Horse} is {age}, and that was the wrong week.'],
  ['Not rested','{Inplace} {horse} started before {he} had slept off the last one. The list only says that {he} started.']],
 'young.no':[
  ['The first no','{Inplace} {horse} stopped for the first time in {his} life. At {age} that is a question. At ten it is an opinion.'],
  ['One stop','{Horse} said no {inplace}. {He} is {age}, and what happens next is what {he} will remember.']],
 'young.hand':[
  ['You came out early','You put your hand up {inplace} and walked out on a {age}-year-old. The walking out is what {he} learned.'],
  ['Half a course is enough','{Horse} did half a course {inplace}. You had seen the other half coming.']],
 'young.height':[
  ['Clear at {tall}','{Inplace} {horse} jumped {tall} clear. It took {starts_} to get there. {He} is {age}.'],
  ['{Tall}, nothing down','{Horse} is {age} and has been clear at {tall}. From here on they will ring you up.'],
  ['{Tall}','{Place}, clear, at {tall}. {Horse} does not know that the poles were higher than last time. You didn’t say.']],
 'young.won':[
  ['First, at {age}','{Horse} won {inplace}, at {age}. The difficult part is next week, when you leave {him} at home. Or don’t.'],
  ['A ribbon at {age}','{Horse} came first {inplace}. A {age}-year-old who wins gets entered. That is the danger in it.'],
  ['{Place}, first','{Horse} won {inplace}. {Starts_} so far, and now people know how the name is spelled.']],
 'young.grass':[
  ['{Gap} weeks without a show','{Horse} has been at home since {place}. Nothing is wrong with {him}. That is the point.'],
  ['In the field','No start for {gap} weeks. A {age}-year-old grows best when nobody has entered {him} for anything.'],
  ['Nobody is waiting','{Gap} weeks at home. Whatever {horse} was going to become, {he} is becoming it lying down.']],
 'young.return':[
  ['Out again','{Inplace} {horse} went into a ring for the first time in {gap} weeks. {He} is {age}, and looked at everything twice.'],
  ['{Gap} weeks later','Between {since} and {place} there were {gap} weeks. {Horse} did not miss anything. Nobody can say that of the plan.'],
  ['Back on the ramp','{Horse} has been to {place}, after {gap} weeks at home. {He} came back broader than {he} had gone.']],
 'young.said.under':[
  ['Nothing over {limit}','You have said how high {horse} jumps before {until}: {limit}. It costs nothing to say, and it will.'],
  ['{Limit}, until {until}','{Horse} is {age}. {Limit} and no higher, you said. Whoever rings up now rings for nothing.']],
 'young.said.few':[
  ['{Count} shows, then stop','You have counted {horse}’s shows before you rode them. {Count}, until {until}. That is how you save a horse, or a sentence.'],
  ['{Count} until {until}','{Horse} is {age} and has {count} shows until {until}. The calendar has more.']],
 'young.kept.under':[
  ['It stayed at {limit}','You had said {limit} for {horse}, and it was {limit} until the day was over. Nobody will ever ask you about it.']],
 'young.kept.few':[
  ['No more than {count}','You had said {count} shows, and there were no more. {Horse} does not know what {he} missed. That was the idea.']],
 'young.broke.under':[
  ['{Tall}, not {limit}','You had said {limit}. {Inplace} it was {tall}. {Horse} is {age}, and {he} was not the one who said it.']],
 'young.broke.few':[
  ['One more than {count}','{Place} was one show more than you had said for {horse}. It is only a number. It was only a number then.']],
 'young.refused':[
  ['Not for sale','Somebody offered {money} for {horse}, who is {age}. You said no. Now you have to have been right.'],
  ['{Money}, and no','{Money} was the offer. {Horse} is {age} and stands where {he} stood before.']],
 'young.hurt':[
  ['{Gap} weeks in the box','{Horse} is {age} and lame for {gap} weeks. A young horse gets something out of standing still. You don’t.'],
  ['Lame','{Gap} weeks. {Horse} is {age}, so there is time for it. There has to be.']],
 'young.end.ready':[
  ['{Age}, and in one piece','{Starts_} in two seasons, and hardly one too many. {Horse} jumps {tall} clear and has not noticed that it is high.'],
  ['Grown up','{Horse} is {age} and clear at {tall}. It took two seasons. It was supposed to.']],
 'young.end.slow':[
  ['{Age}, and still learning','{Starts_}, and nothing clear at 1.20 m yet. {Horse} is late, or you were in no hurry. From outside it looks the same.']],
 'young.end.early':[
  ['Early, and tired','{Starts_} before {he} was {age}, {flat} of them tired. {Horse} can do it all already. Nobody knows for how long.'],
  ['Too much, too soon','{Towns_} in two seasons. {Horse} is {age} and rides like a horse of twelve, in both ways that can be meant.']],
 'young.end.broken':[
  ['{Gap} weeks off, at {age}','{Towns_}, and then {gap} weeks in the box. They were all courses that {horse} could jump.']],
 'young.end.unknown':[
  ['Nobody knows yet','Two seasons, {starts_}. {Horse} could be anything. {He} is {age} now, and could be anything a little later.']],
 'young.end.sold':[
  ['Gone at {age}','{Horse} left after {starts_}, at {age}. What {he} would have become with you, you will read in somebody else’s results.'],
  ['Sold young','You had {horse} until {he} was {age}. The good years are in another yard now.']],
 'young.end.field':[
  ['No more shows','{Horse} is {age} and will not start again. {Starts_}. There was not more time than that.']],
 // --- The old champion ----------------------------------------------------------------------------
 'old.begin':[
  ['{Age}, and on the list','{Horse} is {age}, with {won_} behind {him}. Somebody has to say which show is the last one, and it won’t be {horse}.'],
  ['One more season','{Horse} is {age}. {Starts_}, and one of those that come now is the last. They don’t mark it on the plan.'],
  ['{Place}, at {age}','{Horse} began {his} season {inplace}, at {age}. {He} thinks that it is a season like the others.']],
 'old.smaller':[
  ['{Tall} instead of {peak}','{Inplace} you entered {horse} at {tall}. {He} has jumped {peak}, and {he} was clear in this one as well.'],
  ['Lower fences','{Horse} was clear {inplace}, at {tall}. {Peak} is where you stopped asking {him}.']],
 'old.high':[
  ['{Tall}, once more','{Inplace} it was {tall} again, at {age}, and it was clear. That is the trouble with {horse}.']],
 'old.high.rails':[
  ['{Tall}, once more','{Inplace} it was {tall} again, at {age}, and {rails_} came down. {Horse} used to leave them where they were.']],
 'old.tired':[
  ['Tired {inplace}','{Horse} went in tired {inplace}. At eight {he} slept that off. {He} is {age}.'],
  ['One show too many','{Place} was a week too early for a horse of {age}. {Horse} went in all the same. {He} always has.']],
 'old.won':[
  ['First, at {age}','{Horse} won {inplace}, {years} after the first time. It would have been a good one to stop on.'],
  ['{Won} wins','{Place}, first, at {age}. Every time you think about stopping, {horse} does this.'],
  ['Once more first','{Horse} won {inplace}. On the start list the year of birth is printed small.']],
 'old.place':[
  ['{Place}, {years} later','{Inplace} {horse} won {his} first with you. {Years} later you rode in through the same gate.']],
 'old.grass':[
  ['{Gap} weeks without a start','{Horse} has not started since {place}. If that was the last one, nobody said so.'],
  ['In the field, for now','{Gap} weeks since {place}. {Horse} has {starts_} behind {him} and a field in front of {him}.']],
 'old.hurt':[
  ['Lame, {gap} weeks','{Horse} is {age} and off for {gap} weeks. At this age you count what is left of a season from the other end.'],
  ['{Gap} weeks, at {age}','{Horse} is lame. {Gap} weeks would be nothing for a horse with ten seasons in front of {him}.']],
 'old.return':[
  ['Back, after {gap} weeks','Between {since} and {place} there were {gap} weeks. {Horse} is {age}, and walked up the ramp before anybody asked {him}.'],
  ['Not yet, then','{Gap} weeks without a start, and then {place}. You had begun to think that {since} was the last one.'],
  ['Once more down the ramp','{Horse} came out of the field for {place}, at {age}, after {gap} weeks. {He} had not forgotten what the bell is for.']],
 'old.named':[
  ['{Second} is the last','You have said it: {second}, in {until}, and then the field. {Horse} is {age}, and is the only one who hasn’t been told.'],
  ['Until {second}','Tomek asked which show is the last for {horse}. {Second}, you said. Now every one before it is one before it.']],
 'old.named.autumn':[
  ['Before the winter','The last show of this year is the last one for {horse}. You said so. Nobody has looked up yet which one that is.']],
 'old.more':[
  ['{Second} was the last','You had said {second}. {Inplace} {horse} was on the list again, at {age}. One can say a thing twice.']],
 'old.more.autumn':[
  ['A new year after all','It was to be over before the winter. {Inplace} {horse} went in again, at {age}. {He} had nothing against it.']],
 'old.end.named':[
  ['It was {place}','You had said {place}, and it was {place}: {brief}, at {tall}. {Horse} has {won_} and a field, and you know the date.'],
  ['The last one had a name','{Place} was the last start of {horse}, and you had said so before. {Starts_}. Hardly anybody ever gets to say which.']],
 'old.end.autumn':[
  ['Before the winter','You had said that it would end with the year. The last start of {horse} was {place}, at {age}: {brief}.']],
 'old.end.before':[
  ['{Place}, and not {second}','You had named {second} as the last. {Horse} never got there. So it was {place}, and on that day nobody knew.']],
 'old.end.first':[['Stopped on a win','{Horse} won {inplace}, and never had to do it again. {Won_}, and that was the last.']],
 'old.end.clear':[['The last one was clear','{Place}, {tall}, nothing down. That was the last start of {horse}, at {age}, and nobody can take a pole off it now.']],
 'old.end.field':[['In the field','The last start was {place}: {brief}. {Starts_}, {won_}. {Horse} has stopped counting, and {he} never began.']],
 'old.end.sold':[['Sold, at {age}','{Horse} was sold at {age}, with {won_}. Somebody else has to find the last show now.']],
 'old.end.silent':[['It was {place}','{Horse} has not started since {month}. So the last one was {place}, at {tall}. Nobody said so that day.']],
 'old.end.goes':[['{Age}, and still entered','Two seasons and {count} starts, and none of them was the last. {Horse} is {age}, and the next list is made in January.']],
 // --- Nattergal ---------------------------------------------------------------------------------------
 'natter.begin.true':[['You told him','Halvard asked what you saw in Nattergal, who is {age}. You said it. Now he is looking for the right day to stop.']],
 'natter.begin.kind':[['You said he looked well','Halvard asked what you saw in Nattergal, who is {age}. You were kind. He is still looking for somebody who will say it.']],
 'natter.won':[
  ['Nattergal, first','Nattergal won {inplace}, at {age}. Halvard will have hoped for that, and it does not help him.'],
  ['Once more','{Place}, and Nattergal in front. That makes it no easier to stop.']],
 'natter.ahead':[
  ['You were in front','{Inplace} {horse} was in front of Halvard. That is one more thing for him to ask himself about.'],
  ['{Place}, before him','You beat Halvard {inplace}. It is not what either of you wanted to find out.'],
  ['In front, again','{Place}, and Halvard behind you. With a younger horse he would shrug.']],
 'natter.behind':[
  ['Not finished','{Inplace} Halvard was in front of you. So it is not time yet, or he rode the better course on the older horse.'],
  ['He was better','{Place} went to Halvard, as far as you two are concerned. At {age} that is an answer as well.']],
 'natter.end.right':[['The right day','Nattergal’s last was {place}, and he was {pos}. Halvard has not entered him since, and nobody announced anything.']],
 'natter.end.true':[['After {place}','Nattergal has not started since {place}. You had told Halvard what you saw, and he had asked you because you would.']],
 'natter.end.kind':[['He found it himself','Nattergal has not started since {place}. You had said that he looked well. So he had to see it by himself.']],
 'natter.end.goes':[['Nattergal, still','Nattergal is {age} and still on the lists. The right day is still in front of them. Or it isn’t.']]
}
