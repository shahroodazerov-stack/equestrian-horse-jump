import type {Texts,Answer} from '../text'
// Runs a haulage firm and rings from the car. Wants the date and the bill. Gets
// the words of the sport wrong. Loud when she wins, rude when nobody tells her.
const when:Answer[]=[
 {say:'This August.',reply:['August. I’ll book the hotel.']},
 {say:'Next August. We split the hay. (€2\u00a0400)',reply:['Fine. Send the bill to the office, not to me.']},
 {say:'I can’t promise a date.',reply:['Then I’ll ask somebody else, and thanks for telling me straight away.']}]
export const philippa:Texts={
 note:[
  {lines:['Philippa Adeyemi. You put your hand up {inplace} and saved somebody a vet’s bill.','I own a mare, {mare}, she’s seven. I want a clear round in Dublin. When?'],answers:when},
  {lines:['Philippa Adeyemi, I’m on the motorway. You had a clean one {inplace}, I’ve seen the list.','I’ve got a mare, {mare}, seven years old. My husband bred her for Dublin. When?'],answers:when},
  {lines:['I’m told you had a nought {inplace} at {tall}, and that nought is what we want.','I’ve got {mare}, she’s seven, and I want to know when she can have one in Dublin.'],answers:when}],
 heard:[
  {lines:['There’s an {letter} behind {horse} {inplace}. What is that? Why does nobody ring me?']},
  {lines:['{Horse} didn’t finish {inplace} and I had to read it on my phone. You ring me next time.']},
  {lines:['{Faults} faults {inplace}. Is that a lot? You could have rung.']}],
 august:[
  {lines:['It’s {now} and you said August. Is that still right?']},
  {lines:['I’ve booked the hotel in Dublin for August, twin room, no refund.']}],
 slowly:[
  {lines:['That’s a nought. In Dublin. Wait, I’m ringing my sister.']},
  {lines:['Was that clear? It was, wasn’t it? I want a photo with everybody. And with {horse}.']}],
 figure:[
  {lines:['You’re in the red, I hear. How much?'],answers:[
   {say:'€{money}.',reply:['I’ll pay {horse}’s hay now, that’s €1\u00a0800, and by {until} you’re out of it.']},
   {say:'It’s under control.',reply:['That’s what my drivers say.']}]},
  {lines:['Your feed merchant uses my lorries. He says you owe him. What’s the figure?'],answers:[
   {say:'Minus €{money}.',reply:['Right. €1\u00a0800 today, for {horse}’s hay. The rest you sort out by {until}.']},
   {say:'I’d rather not say.',reply:['Then I know it’s bad.']}]}],
 september:[
  {lines:['August is over, there was no clear round and I had to look that up myself.']},
  {lines:['I’ve cancelled the hotel in Dublin and they kept the deposit.']}]
}
