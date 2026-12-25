import type {Texts} from '../text'
// She corrects. Position, line, pace, what is done on Tuesday. She says no a
// lot, and "ja, okay" is praise. Cold, she says less and is polite about it.
export const hanneke:Texts={
 dream:[
  {lines:['So. {Horse}. What’s the plan?'],answers:[
   {say:'Ride the big ring at Aachen.',reply:['July. You have three summers.']},
   {say:'Take {him} from 1.10 to 1.50.',reply:['Okay, that takes five years.']},
   {say:'Beat Halvard Nesset.',reply:['He is good, so that takes three years.']}]},
  {lines:['Morning. Tell me one thing first, what is this for?'],answers:[
   {say:'Aachen, the big ring.',reply:['It is in July, and you have three summers.']},
   {say:'Make {horse} myself, up to 1.50.',reply:['Okay, then we need five years.']},
   {say:'I want to beat Halvard Nesset.',reply:['Then we work.']}]}],
 water:[
  {lines:['{Horse} stopped at the water {infirst} and again {insecond}.','Most Grands Prix have one. What do we do?'],answers:[
   {say:'Nothing over 1.20 with water, eight weeks.',reply:['I write it on the calendar, until {until}.']},
   {say:'Hire the water tray. (€150)',reply:['Tomorrow at seven, and bring dry socks.']},
   {say:'We carry on as planned.',reply:['No. But it is your horse.']}]},
  {lines:['{Horse} has stopped at water {times} now.','I can hire the tray from the riding school, or we leave water out for a while.'],answers:[
   {say:'Leave it out over 1.20, eight weeks.',reply:['Okay. Until {until}.']},
   {say:'Hire the tray. (€150)',reply:['I ring them, and you bring other gloves.']},
   {say:'{He}’ll do it at the next show.',reply:['I think that is wrong.']}]}],
 double:[
  {lines:['{Horse} has stopped in the combination {times}.','We have to do something about that at home.'],answers:[
   {say:'Three lessons, small ones. (€200)',reply:['Good. Eighty centimetres, until it is boring for both of you.']},
   {say:'That was my leg, I’ll practise.',reply:['Yes, so this week no stirrups.']},
   {say:'It’ll be fine next time.',reply:['I don’t think so.']}]},
  {lines:['{First} and now {second}, and both times it was the combination.','I would build one in the arena and leave it there.'],answers:[
   {say:'Okay, build it. (€200)',reply:['Low, two strides. Every day before you do anything else.']},
   {say:'That was me, I’ll practise alone.',reply:['With your leg on, please, and I look at it on Friday.']},
   {say:'Not before the next show.',reply:['They will have one there too, you know that.']}]}],
 hand:[
  {lines:['More canter in the turns with {horse}, please.']},
  {lines:['You rush {horse} through every turn, try one slowly.']},
  {lines:['Your leg is late on {horse}. Press when the front foot comes down.']},
  {lines:['You hold {horse} the whole round. After each fence, give the reins for one stride.']},
  {lines:['You pull {horse} round with the inside rein only.']},
  {lines:['You ride {horse} much better than before.']},
  {lines:['You have a light hand on {horse} now, that took a while.']}],
 healed:[
  {lines:['Good. The last stop there was {weeks} ago. Next week we do it again.']},
  {lines:['{First} no, {second} no, today {he} jumps it. Have you got a carrot?']}],
 farside:[
  {lines:['Number {n} is the water. {He} jumped it {inclean}, so leg on and look up.']},
  {lines:['Number {n} is the water. {He} stopped {infirst} and {insecond}. Leg on five strides out.']},
  {lines:['Water at number {n}. Look at the fence behind it and keep your leg on.']}],
 dontask:[
  {lines:['{Horse} is tired, that was {count} rounds in {span} weeks.','I would not start {him} tomorrow.'],answers:[
   {say:'{He} starts, one more.',reply:['It is your horse.']},
   {say:'Okay, scratch {him}, the fee is gone.',reply:['Good. I tell the office.']},
   {say:'I’ll decide in the morning.',reply:['The start list closes at eight.']}]},
  {lines:['I walked {him} tonight. {He} is flat. {Count} rounds in {span} weeks.','So what do we do tomorrow?'],answers:[
   {say:'Ride.',reply:['Okay. I have told you.']},
   {say:'{He} has the day off, the fee is gone.',reply:['Good. Then Tomek can take {him} out on the grass.']},
   {say:'Ask me tomorrow.',reply:['I am in the stable at six.']}]}],
 polite:[
  {lines:['You saw that {horse} was tired today and you rode.']},
  {lines:['I have nothing to say about today, I see you on Tuesday.']},
  {lines:['I said leave {him} in the stable. You started {him}. Good night.']}],
 finish:[
  {lines:['{Inplace} you had the last one down. It is {metres} metres to the finish, gallop there.']},
  {lines:['At the last one you wait. After it you have {metres} metres to be quick.']}],
 lastfence:[
  {lines:['{Count} of your last {rails} rails were at the last fence.','This week every line ends with a fence and then you halt.']},
  {lines:['It was the last fence {count} times since {month}, so Tuesday we do that for an hour.']}],
 card:[
  {lines:['Your licence is here. You can enter the international shows now.']},
  {lines:['The licence came with the post. From now on you need the passport for {horse} as well.']}],
 dreamyear:[
  {lines:['Two summers left for Aachen. Next year you need results at 1.45.']},
  {lines:['One summer left for Aachen, so we plan the whole year round it.']},
  {lines:['That was the third summer without Aachen, but we can try again next year.']},
  {lines:['{Horse} was ready for {from} at the start and now for {to}. That is enough for one year.']},
  {lines:['{Horse} went from {from} to {to}. The long break in between was right.']},
  {lines:['You did not ride against Halvard this year, so next year we go where he goes.']},
  {lines:['{Met} against Halvard this year, and {ahead} in front.']},
  {lines:['You were in front of Halvard {ahead}, but I don’t count it, he was on the young horse.']}],
 theday:[
  {lines:['This is the ring you said. Ride one time round and look at it before you start.']},
  {lines:['{Horse} started at {tall} with you, and today it is 1.50.']},
  {lines:['Two times in front of Halvard this year, so today would be the third.']},
  {lines:['This is the one you said, so I will not talk about anything else today.']},
  {lines:['You told me you want a medal, and they give three of them today.']}],
 cametrue:[
  {lines:['So that was Aachen, and now you get a beer.']},
  {lines:['Ja, okay. 1.50 and clear, and you made that horse yourself.']},
  {lines:['Halvard was at our box just now and asked what we feed.']},
  {lines:['I have something in my eye, so go in without me.']},
  {lines:['Can I hold it for a minute, because I never got one.']}],
 dreamnext:[
  {lines:['So. What do we want next?'],answers:[
   {say:'Win the Grand Prix in Aachen.',reply:['Then we save the best horse for July.']},
   {say:'A medal for my country.',reply:['They pick four riders in summer.']},
   {say:'The first ten in the world.',reply:['Okay. I fill the calendar.']}]},
  {lines:['I need something new for the wall.'],answers:[
   {say:'First place in Aachen.',reply:['Good. That is every July.']},
   {say:'A medal.',reply:['For that we need 1.60.']},
   {say:'The first ten.',reply:['That is a lot of motorway.']}]},
  {lines:['You have been in the first ten. So what is left?'],answers:[
   {say:'To win in Aachen.',reply:['Me too.']},
   {say:'A medal.',reply:['Yes. I never got one.']},
   {say:'Number one.',reply:['Okay. I tell Tomek.']}]}],
 chairs:[
  {lines:['Walk today’s course twice, last year you went out here, at {fence}.']},
  {lines:['Last {month} you got as far as {fence} here, so look at it again.']}],
 congratulate:[
  {lines:['You could have told me before that you sell {horse}.']},
  {lines:['You sold {horse}, and I had just got {his} canter right.','Which one do I train now?']}],
 poles:[
  {lines:['{Down} rails in {starts} rounds this year. Last year {down0} in {starts0}. Better.']},
  {lines:['{Down} rails in {starts} rounds. Last year {down0} in {starts0}. So January is gridwork.']},
  {lines:['{Down} rails in {starts} rounds, last year {down0} in {starts0}. That is the same. No.']}]
}
