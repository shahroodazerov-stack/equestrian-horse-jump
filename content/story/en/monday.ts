// The first morning at home after a show. Whoever wasn't there has read the results, on
// a phone, late on Sunday. One sentence or two, and it wants no answer.
// {horse} is the one that did it, {nth} of {of} the place, {n} the first fence that fell.
export type Sunday='win'|'fell'|'out'|'placed'|'rails'|'clear'
export const sunday:Record<'philippa'|'halvard'|'luana'|'valentin',Record<Sunday,string[]>>={
 philippa:{
  win:['I had {city} on my phone at dinner and stood up when {horse} won. My guests know now.','{Horse} won in {city} and I read it on the train. Please send me the photo for my office.',
   'My sister rang before you did. She had seen that {horse} won in {city}.','I read about {city} this morning, first of all of them! I’m coming to the next one.','Is the rosette from {city} for you or for me? I would like it for my kitchen.'],
  fell:['Tomek rang me from {city} about your fall, so ring me when you can.','I read about your fall in {city}. Please see a doctor before you ride {horse} again.'],
  out:['The list from {city} says {out} for {horse}. Tomek is going to explain it to me tonight.','I looked for {horse} on the list from {city} and found you at the very bottom.'],
  placed:['I printed the list from {city} for the folder, with {nth} of {of} next to your name.','{Horse} was {nth} in {city}. I have sent the list to my sister, she used to ride.'],
  rails:['The list from {city} says {faults} faults, and I had hoped for a few places more.','I found the video from {city}. I still jump in my chair when fence {n} falls.'],
  clear:['A clear round in {city} and only {nth}, there must have been a lot of them.','{Horse} was clear in {city}. I counted how many were faster and then I stopped.']},
 halvard:{
  win:['I read the list from {city}, you won. I stayed at home, that may have helped.','You won in {city} while I was mending a fence at home. Congratulations.',
   'My daughter wants to know how you won in {city}, so I told her to ask you herself.','You won in {city}, I saw the times. I would have gone inside at the last turn too.'],
  fell:['I heard you came off in {city}. I once did that in front of my mother.','They told me about your fall in {city}. Put ice on it and don’t ride today.'],
  out:['You are at the bottom of the list from {city} without a time. I know that place.','The list from {city} says {out}. I had two like that last year and still have the horse.'],
  placed:['You were {nth} in {city}, I saw. I stayed at home and got no points at all.','I read that you were {nth} of {of} in {city}. The course was on the hard side, they say.'],
  rails:['Somebody sent me your round from {city}. Fence {n} looked all right until it fell.','I saw {faults} faults next to your name in {city}. Mine would have been more, I think.'],
  clear:['You were clear in {city} and only {nth}. You can go faster than that, I’ve seen it.','I timed your round from {city} on the video, and you lose it all in the turns.']},
 luana:{
  win:['I was on a plane when you won in {city}! I read it when we landed.','You won in {city} and I wasn’t there to stop you. Enjoy it until the next one!',
   'I watched you win in {city} on the phone, in the bath. I nearly dropped it.','You won in {city}, so you’re paying for the coffee at the next show.'],
  fell:['I saw the video of your fall in {city} and, sorry, I watched it twice.','Are you walking again after {city}? My knee was blue for three weeks last time.'],
  out:['The list from {city} only says {out}. You have to tell me that story at the next show.','I looked for your time in {city} and there wasn’t one. I hope you got home early at least.'],
  placed:['You were {nth} in {city}, not bad! I was at home and rode five young ones.','I saw you were {nth} of {of} in {city}. I would have liked that prize money.'],
  rails:['I looked you up on the list from {city}. With {faults} faults I would hide too.','I shouted at my phone when fence {n} fell in {city}. My mother asked who I was talking to.'],
  clear:['Clear in {city} and still {nth}? You take your turns like a bus.','You were clear and slow in {city}. I can show you a turn when we meet.']},
 valentin:{
  win:['Two people rang me about {horse} since you won in {city}. I said I would ask.','You won in {city}, so {horse} got more expensive on Sunday. I noticed.',
   'I showed the video from {city} to a customer. Now he wants one that wins as well.','Congratulations on {city}. My own horses stayed at home and cost me money.'],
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
