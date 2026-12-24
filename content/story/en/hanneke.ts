import type {Texts} from '../text'
// She corrects. Position, line, pace, what is done on Tuesday. She says no a
// lot, and "ja, okay" is praise. Cold, she says less and is polite about it.
export const hanneke:Texts={
 dream:[
  {lines:['So. What do you want to do with {horse}?'],answers:[
   {say:'Ride the big ring at Aachen.',reply:['July. You have three summers.']},
   {say:'Take {him} from 1.10 to 1.50.',reply:['That is five years. Okay.']},
   {say:'Beat Halvard Nesset.',reply:['He is good. Three years.']}]},
  {lines:['Morning. Before we start: what is this for?'],answers:[
   {say:'Aachen, the big ring.',reply:['In July. That is three summers.']},
   {say:'Make {horse} myself, up to 1.50.',reply:['Five years, then. Okay.']},
   {say:'Halvard Nesset. I want to beat him.',reply:['Then we work.']}]}],
 water:[
  {lines:['{Horse} stopped at the water {infirst} and again {insecond}.','Most Grands Prix have one. What do we do?'],answers:[
   {say:'Nothing over 1.20 with water, eight weeks.',reply:['Until {until}. I write it on the calendar.']},
   {say:'Hire the water tray. (€150)',reply:['Tomorrow at seven. You will get wet.']},
   {say:'We carry on as planned.',reply:['No. But it is your horse.']}]},
  {lines:['{Horse} has stopped at water {times} now.','I can hire the tray from the riding school, or we leave water out for a while.'],answers:[
   {say:'Leave it out over 1.20, eight weeks.',reply:['Okay. Until {until}.']},
   {say:'Hire the tray. (€150)',reply:['I ring them. Bring other gloves.']},
   {say:'{He}’ll do it at the next show.',reply:['I think that is wrong.']}]}],
 double:[
  {lines:['{Horse} has stopped in the combination {times}.','We have to do something about that at home.'],answers:[
   {say:'Three lessons, small ones. (€200)',reply:['Good. Eighty centimetres, until it is boring for both of you.']},
   {say:'I took my leg off. I’ll practise.',reply:['Yes, you did. This week no stirrups.']},
   {say:'It’ll be fine next time.',reply:['I don’t think so.']}]},
  {lines:['{First} and now {second}, and both times it was the combination.','I would build one in the arena and leave it there.'],answers:[
   {say:'Okay, build it. (€200)',reply:['Low, two strides. Every day before you do anything else.']},
   {say:'It was me. I’ll practise on my own.',reply:['Then with your leg on, please. I look at it on Friday.']},
   {say:'Not now. We ride the next show.',reply:['Then I hope there is none in it. There is always one in it.']}]}],
 healed:[
  {lines:['Good. The last stop there was {weeks} ago. Next week we do it again.']},
  {lines:['{First} no, {second} no, today {he} jumps it. Give {him} something.']}],
 farside:[
  {lines:['Number {n} is the water. {He} jumped it {inclean}, so leg on and look up.']},
  {lines:['Number {n} is the water. {He} stopped {infirst} and {insecond}. Leg on five strides out.']},
  {lines:['Water at number {n}. Look at the fence behind it and keep your leg on.']}],
 dontask:[
  {lines:['{Horse} has gone {count} rounds in {span} weeks. {He} is tired.','You want to start tomorrow. I would not.'],answers:[
   {say:'{He} starts. One more.',reply:['It is your horse.']},
   {say:'Okay, scratch {him}. The fee is gone.',reply:['Good. I tell the office.']},
   {say:'I’ll decide in the morning.',reply:['The start list closes at eight.']}]},
  {lines:['I walked {him} tonight. {He} is flat. {Count} rounds in {span} weeks.','What do you want to do tomorrow?'],answers:[
   {say:'Ride.',reply:['Okay. I have told you.']},
   {say:'{He} has the day off. The fee is gone.',reply:['Good. Then Tomek can take {him} out on the grass.']},
   {say:'Ask me tomorrow.',reply:['I am in the stable at six.']}]}],
 polite:[
  {lines:['{Horse} was tired today. You saw it and you rode.']},
  {lines:['I have nothing to say about today. I see you on Tuesday.']},
  {lines:['I said leave {him} in the stable. You started {him}. Good night.']}],
 finish:[
  {lines:['{Inplace} you had the last one down. It is {metres} metres to the finish, gallop there.']},
  {lines:['At the last one you wait. After it you have {metres} metres to be quick.']}],
 lastfence:[
  {lines:['{Count} of your last {rails} rails were at the last fence.','This week every line ends with a fence and then you halt.']},
  {lines:['The last fence, {count} times since {month}. Tuesday we do nothing else.']}],
 card:[
  {lines:['Your licence is here. You can enter the international shows now.']},
  {lines:['The licence came with the post. From now on you need the passport for {horse} as well.']}],
 dreamyear:[
  {lines:['Two summers left for Aachen. Next year you need results at 1.45.']},
  {lines:['One summer left for Aachen. We plan the whole year round it.']},
  {lines:['That was the third summer and no Aachen. We can try again next year.']},
  {lines:['{Horse} was ready for {from} at the start and now for {to}. That is enough for one year.']},
  {lines:['{Horse} went from {from} to {to}. The long break in between was right.']},
  {lines:['You did not ride against Halvard this year. Next year we go where he goes.']},
  {lines:['{Met} against Halvard this year, and {ahead} in front.']},
  {lines:['You were in front of Halvard {ahead}, but he was on the young horse. I don’t count that.']}],
 chairs:[
  {lines:['Last year you went out here, at {fence}. Walk today’s course twice.']},
  {lines:['You did not finish here last {month}. It was {fence}. Look at it again.']}],
 congratulate:[
  {lines:['So {horse} is gone. You could have told me before.']},
  {lines:['You sold {horse}. I had just got {his} canter right.','Which one do I train now?']}],
 poles:[
  {lines:['{Down} rails in {starts} rounds this year. Last year {down0} in {starts0}. Better.']},
  {lines:['{Down} rails in {starts} rounds. Last year {down0} in {starts0}. January is gridwork, all of it.']},
  {lines:['{Down} rails in {starts} rounds, last year {down0} in {starts0}. That is the same. No.']}]
}
