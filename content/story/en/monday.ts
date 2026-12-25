// The first morning at home after a show. It is about Sunday, or there is quiet. Hanneke
// and Tomek were there, one of the three may have stood in the same class, and whoever
// wasn't there has read the results on a phone. One sentence or two, and it wants no
// answer.
// {horse} is the one that did it, {nth} of {of} the place, {n} the first fence that fell,
// {fence} the fence it was about, {who} the winner and {gap} the seconds between you.
export type Sunday='win'|'fell'|'out'|'placed'|'rails'|'clear'
// What only those can say who have seen the round: a stop, the first clear one at a
// height, one that was only too slow, the rail in the jump-off, a win missed by little.
export type Seen=Sunday|'stop'|'first'|'late'|'off'|'near'
export const there:Record<'hanneke'|'tomek',Record<Seen,string[]>>={
 hanneke:{
  win:['You won in {city}, and this afternoon we look at the video, because I saw a few things.','{Horse} won in {city}, so today {he} walks on the long rein and that is all.','I have the course plan from {city} here, and I marked where you won it.',
   'My phone was full on Sunday because of {city}, and half of them want lessons now.','I watched {city} on the video twice, and the second time I only looked at your hands.','You won in {city}, so this week you may choose what we practise.'],
  fell:['After {city} you don’t ride today, and tomorrow we start with a small cross.','Come to the ring at ten and we jump {fence} from {city} again, very low.'],
  out:['In {city} it ended at {fence}, so that is the one we build this week.','I wrote down what happened before {fence} in {city}, and we go through it on foot.'],
  stop:['{He} stopped at {fence} in {city}, and I want to see that one again at home, small.','Think about {city} for me, was your leg on when {he} stopped at {fence}?'],
  first:['That was the first clear one at {tall} in {city}, so now we stay at that height.','I put {tall} in my book for {horse}, clear in {city}, with the date.'],
  placed:['{Nth} in {city} is okay, but you gave away time after you landed and I can show you where.','I was happy with {nth} of {of} in {city}, and I would ride the same plan next time.'],
  near:['{Gap} behind {who} in {city}, and I can show you on the video where it went.','You lost {gap} to {who} in {city}, so this week you practise landing and turning.'],
  off:['I would like to talk about {fence} in {city}, that rail cost you the jump-off.','You started to hurry before {fence} in the jump-off in {city}, I saw it from the gate.'],
  rails:['I watched your round from {city} again, and I want to talk about {fence}.','Put the course plan from {city} on the table and show me how you rode to {fence}.'],
  late:['Every rail stayed up in {city} and you got {late} for time, so this week you ride faster.','You were too slow in {city}, so this week we ride the corners with a watch.'],
  clear:['Clear in {city} and {gap} behind {who}, so the jumping is okay and the turns are not.','You rode clear in {city}, now I want to see it with one stride less in the turns.']},
 tomek:{
  win:['The ribbon from {city} is on {horse}’s door, and I hung it high because {he} eats them.','A man at the diesel pump had seen {horse} win in {city} and wanted a photo with {him}.','They still have our bandages in {city}, I packed too fast after the prize-giving.',
   'The list from {city} is on my fridge now, with {horse} at the top.','The neighbour brought a bucket of carrots for {horse} because of {city}.','We were home from {city} at three, and {horse} called for food before the door was open.'],
  fell:['I trotted {horse} up after {city} and {he}’s sound. Somebody should trot you up too.','Your jacket from {city} is in the wash and the zip is broken, I’ll bring it to my sister.'],
  out:['{Horse} ate everything after {city}, so {he} is not worried about it.','I checked {horse}’s back this morning because of {city}, and there’s nothing there.'],
  stop:['{Horse} stopped in {city}, so I had a look in {his} mouth this morning and it’s fine.','I took all four shoes in my hand because of that stop in {city}, they’re tight.'],
  first:['I wrote {tall} behind {horse}’s name on the board, clear in {city}.','{Horse} was clear at {tall} in {city} and drank two buckets on the way home.'],
  placed:['We were {nth} in {city}, and the {prize} is on the account already.','{Nth} of {of} in {city}, and {horse} slept lying down until seven.'],
  near:['{Gap} in {city}, I said to the man at the gate that we would get that back.','I had the white bandages in my hand in {city}, and then it was {gap}.'],
  off:['I heard {fence} come down in {city} and put the white bandages back in the box.','{Horse} has a small mark from {fence} in {city}, I put cream on it.'],
  rails:['I looked {horse} over after {city}, and there’s no mark from {fence}.','I helped to put {fence} in {city} back up, those poles are the heavy ones.'],
  late:['The clock in {city} was faster than you, but the legs are cold and {he} ate.','{Horse} came out of the ring in {city} hardly wet, you can ask {him} for more.'],
  clear:['Clear in {city} and {nth}, so we were on the road before the prize-giving.','{Horse} jumped clear in {city} and still pulled like a train on the way to the lorry.']}
}
// The three who rode the same class. {gap} are the seconds between you, if it was only that.
export const beside:Record<'halvard'|'luana'|'valentin',{you:string[],they:string[]}>={
 halvard:{you:['You were in front of me in {city}, and my wife knew it before I rang.','I looked at your round from {city} again, you do one stride less than me in the last line.',
   'My daughter shouted for you in {city}, I could hear her from the ring.','I told them at breakfast that you had me in {city}, and they knew already.'],
  they:['We both rode in {city}, and your horse had more left at the end than mine.','I was in front of you in {city}, but I walked your line to the last again and copied it.',
   'I was {they} in {city} and you were {nth}, and then we queued for the same diesel.']},
 luana:{you:['Okay, you beat me in {city}, but my horse had a cold and so did I.','I told my mother about {city} and left you out, so if she asks, you weren’t there.'],
  they:['I was in front of you in {city}, and I’m only ringing to say that.','You owe me a coffee for {city}, I was {they} and you were {nth}.']},
 valentin:{you:['You were in front of me in {city}, so I have changed the bit and one groom.','My father asked who beat me in {city}, and I had to spell your name.'],
  they:['I finished in front of you in {city}, though {horse} was the better horse, I think.','I was {they} in {city} and you were {nth}. What does {horse} eat?']}
}
export const sunday:Record<'philippa'|'halvard'|'luana'|'valentin',Record<Sunday,string[]>>={
 philippa:{
  win:['I had {city} on my phone at dinner and shouted when {horse} won, so my guests know.','{Horse} won in {city} and I read it on the train. Please send me the photo for my office.',
   'My sister rang before you did. She had seen that {horse} won in {city}.','I read about {city} this morning, first of all of them. I’m coming to the next one.','Is the rosette from {city} for you or for me? I would like it for my kitchen.'],
  fell:['Tomek rang me from {city} about your fall, so ring me when you can.','I read about your fall in {city}. Please see a doctor before you ride {horse} again.'],
  out:['The list from {city} says {out} for {horse}. Tomek is going to explain it to me tonight.','I looked for {horse} on the list from {city} and found you at the very bottom.'],
  placed:['I printed the list from {city} for the folder, with {nth} of {of} next to your name.','{Horse} was {nth} in {city}. I have sent the list to my sister, she used to ride.'],
  rails:['The list from {city} says {faults} faults, and I had hoped for a few places more.','I found the video from {city}. I still jump in my chair when fence {n} falls.'],
  clear:['A clear round in {city} and only {nth}, there must have been a lot of them.','{Horse} was clear in {city}. I counted how many were faster and then I stopped.']},
 halvard:{
  win:['I read the list from {city}, you won. I stayed at home, that may have helped.','You won in {city} while I was mending a fence at home.',
   'My daughter wants to know how you won in {city}, so I told her to ask you herself.','You won in {city}, I saw the times. I would have gone inside at the last turn too.'],
  fell:['I heard you came off in {city}. I once did that in front of my mother.','They told me about your fall in {city}. Put ice on it and don’t ride today.'],
  out:['I read {out} next to your name in {city}. Ring me tonight if you want to talk about it.','The list from {city} says {out}. I had two like that last year and still have the horse.'],
  placed:['You were {nth} in {city}, I saw. I stayed at home and got no points at all.','I read that you were {nth} of {of} in {city}. The course was on the hard side, they say.'],
  rails:['Somebody sent me your round from {city}. Fence {n} looked all right until it fell.','I saw {faults} faults next to your name in {city}. Mine would have been more, I think.'],
  clear:['You were clear in {city} and only {nth}. You can go faster than that, I’ve seen it.','I timed your round from {city} on the video, and you lose it all in the turns.']},
 luana:{
  win:['I was on a plane when you won in {city} and read it when we landed.','You won in {city} and I wasn’t there to stop you, so enjoy it until the next one.',
   'I watched you win in {city} on the phone, in the bath, and nearly dropped it.','You won in {city}, so you’re paying for the coffee at the next show.'],
  fell:['I saw the video of your fall in {city} and, sorry, I watched it twice.','Are you walking again after {city}? My knee was blue for three weeks last time.'],
  out:['The list from {city} only says {out}. You have to tell me at the next show.','I looked for your time in {city} and there wasn’t one. I hope you got home early at least.'],
  placed:['You were {nth} in {city}. I was at home and rode five young ones.','I saw you were {nth} of {of} in {city}. I would have liked that prize money.'],
  rails:['I looked you up on the list from {city}. With {faults} faults I would hide too.','I shouted at my phone when fence {n} fell in {city}. My mother asked who I was talking to.'],
  clear:['Clear in {city} and still {nth}? You take your turns like a bus.','You were clear and slow in {city}. I can show you a turn when we meet.']},
 valentin:{
  win:['Two people rang me about {horse} since you won in {city}. I said I would ask.','You won in {city}, so {horse} is more expensive today than on Friday, I suppose.',
   'I showed the video from {city} to a customer. Now he wants one that wins as well.','I saw {city}. My own horses stayed at home and cost me money.'],
  fell:['I heard about your fall in {city} and I hope you are both all right.','They say you fell in {city} and got up by yourself. I was glad to hear that.'],
  out:['The list from {city} says {out}, and buyers read these lists as well.','I read {out} next to {horse} in {city}, so I wouldn’t sell this week.'],
  placed:['{Nth} of {of} in {city} with {horse}. I wrote it down, it’s good for the price.','I saw that {horse} was {nth} in {city}. If you ever want an offer, I can make you one.'],
  rails:['I saw {faults} faults in {city}. I sold a horse to a man there who had twelve.','I read the list from {city}. Fence {n} fell for a customer of mine as well.'],
  clear:['A careful horse, clear in {city}. People pay for that even when it’s {nth}.','Clear in {city} and {nth}. I know two families who want a horse like that.']}
}
// What was promised to somebody at home, and came true or didn't that weekend.
export const promised:Record<string,string[]>={
 'tomek.week.kept':['{Horse} had the week off and finished every bucket, like you promised.'],
 'tomek.week.broke':['You promised {horse} a week off and then we drove to {city}.'],
 'philippa.clear.kept':['You promised me a clear round with {horse} and I read it in the results at my desk.']
}
