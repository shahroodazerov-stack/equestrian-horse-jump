// What a guest says who comes to ride at home: one thing when they are there and one when
// they go. At most twelve words, and only about what has been between the two of you. Luana
// keeps the score out loud, Valentin has looked it up, and the neighbours are of three kinds:
// one who says little, one who says it to the whole lorry, and a young one in a hurry.
//
//   comes   first    never here, never met          sold      Valentin has a horse of yours
//           poles, entry   the guest lost here last time and carried poles, or paid
//           you, they      who won here last time
//           show.you, show.they   who was ahead at the last show both rode
//           lead.you, lead.they, even   how it stands at the shows
//   goes    close, won, faults    you won: by less than half a second, by more, by faults
//           lost.close, lost, lost.faults    the other way round
//           tie, out      the same time, you did not get home
//           back          the guest lost and there is time for one more
// {horse} is the guest's and {mine} is yours, {gap} is in seconds, {f} are faults.
export type Voice='luana'|'valentin'|'dry'|'lorry'|'young'
export const comes:Record<Voice,Record<string,string[]>>={
 luana:{
  first:['This is {horse}, give us two minutes before we start.','Your ring is bigger than mine, mine is a car park.'],
  poles:['I’ve still got splinters from your poles, today you carry.'],
  entry:['Last time cost me {sum}, I told my mother it was shoes.'],
  you:['You won here last time, I haven’t told anybody at home.','{gap} last time, and I counted it all the way home.'],
  they:['I won here last time, you’re allowed to bring it up first.','Last time was mine, so I put the same socks on.'],
  'show.you':['You were ahead in {place}, I’ve been telling people it rained.','Fine, {place} was yours, but I had the better lorry space.'],
  'show.they':['{place} was mine and I kept the start list to prove it.','I was ahead in {place}, I thought I’d start with that.'],
  'lead.you':['{you} for you and {they} for me, I’d like a recount.'],
  'lead.they':['{they} to {you} for me, I added it up twice coming here.'],
  even:['{you} each, and I’ve had a look at your corners already.']},
 valentin:{
  first:['Good morning, may I walk the course before we start?'],
  sold:['{sold} is well and eats everything, I thought you should know.'],
  poles:['I have brought my own gloves this time, in case of poles.'],
  entry:['I have brought {sum} in an envelope, it saves time afterwards.'],
  you:['You won here last time, and I would like to change that.','{gap} last time, and I know exactly where I lost it.'],
  they:['I won here last time, so I expect you have practised.'],
  'show.you':['You were ahead of me in {place}, and that was fair.','I have watched your round from {place} several times now.'],
  'show.they':['I was ahead in {place}, which my father read in the paper.'],
  'lead.you':['{you} to {they} for you, and my father has not asked.'],
  'lead.they':['{they} to {you} for me, I looked it up this morning.'],
  even:['{you} each at the shows, I would like to settle that.']},
 dry:{
  first:['I’m from the farm with the green gate, this is {horse}.','{horse} needed an outing and yours is the nearest ring.'],
  poles:['Your poles are heavier than mine, I did notice.'],
  entry:['I left the wallet at home after last time.'],
  you:['You won last time, the same fences I hope.'],
  they:['I won last time and nobody at home believed it.'],
  'lead.you':['{you} to {they} at the shows, so I’ve got nothing to lose.'],
  'lead.they':['{they} to {you} at the shows, but it’s your ring.'],
  even:['{you} each at the shows, so put the kettle on after.']},
 lorry:{
  first:['There are four of us in the lorry, three came to watch.'],
  poles:['I’m sore from your poles, my brother does the carrying today.'],
  entry:['{sum} last time, we argued about it the whole way here.'],
  you:['You won last time and I’ve heard about it ever since.'],
  they:['I won last time, so three of them came along to watch.'],
  'lead.you':['{you} to {they}, the children have it written on the lorry.'],
  'lead.they':['We’re ahead {they} to {you}, there was cake about that.'],
  even:['{you} each at the shows, we’ve got a bet on this.']},
 young:{
  first:['Can we start soon, I’ve got three more to ride at home.'],
  poles:['I’m not carrying those poles again, just so you know.'],
  entry:['{sum} was a week’s pay, so I’ve been up since five.'],
  you:['You won here, and I’ve ridden that turn every day since.'],
  they:['I won here last time and sent the film to everyone.'],
  'lead.you':['{you} to {they}, and I want one back before lunch.'],
  'lead.they':['{they} to {you} for me, build it higher if you like.'],
  even:['{you} each, I checked before I loaded {horse}.']}
}
export const goes:Record<Voice,Record<string,string[]>>={
 luana:{
  close:['{gap}, at home I’ll be calling that a tie.','{gap}, my plait is longer than that.'],
  won:['{gap}, that’s a long drive home for {horse}.','{gap}, I’m telling them it was your clock.'],
  faults:['{f} faults, and of course you were standing right there.'],
  'lost.close':['{gap}, and I’m taking it home with me.'],
  lost:['{gap}, but I’ll tell everybody it was close.'],
  'lost.faults':['Your faults, my win, and I’m not proud.'],
  tie:['The same time, I’m taking a picture of that clock.'],
  back:['Once more, and this time I look where I’m going.','Again please, {horse} was still thinking about the lorry.'],
  out:['Forget the clock, how is {mine}?']},
 valentin:{
  close:['{gap} is less than a stride, thank you for having us.'],
  won:['{gap}, and {mine} was the better horse today.','{gap}. What would {mine} cost?'],
  faults:['{f} faults, and all of them were mine.'],
  'lost.close':['{gap} is no margin, I would ride it again tomorrow.'],
  lost:['{gap}, which is more than I expected.'],
  'lost.faults':['I would rather have won that on the clock.'],
  tie:['The same hundredth, I did not know that was possible.'],
  back:['May I have a second go, if {mine} is not tired?'],
  out:['I would rather have won against a whole round.']},
 dry:{
  close:['{gap}, so I’ll have to come again.'],
  won:['Well, {horse} had a day out.'],
  faults:['{f} faults is enough for one day.'],
  'lost.close':['{gap}, I’ll leave before you want another go.'],
  lost:['{gap}, not bad for a Thursday.'],
  'lost.faults':['So faults count at home too.'],
  tie:['The same time, that’ll do for both of us.'],
  back:['One more, then I have to go and feed.'],
  out:['It happens, see to {mine} first.']},
 lorry:{
  close:['I’ll be hearing about {gap} all the way home.'],
  won:['{gap}, right, all four of you back in the lorry.'],
  faults:['{f} faults, and they filmed all of it.'],
  'lost.close':['{gap}, the whole lorry was counting with you.'],
  lost:['{gap}, so next time you come to us.'],
  'lost.faults':['That was bad luck, but I’ll take it.'],
  tie:['The same time, they’ll argue about that until Sunday.'],
  back:['They were still parking, so they’d like to see it again.'],
  out:['Leave the poles where they are, we’ll do it.']},
 young:{
  close:['{gap}, I know exactly where that was.'],
  won:['{gap}, I’ll be back for that.'],
  faults:['{f} faults because I wanted the time too much.'],
  'lost.close':['{gap}, I need that film.'],
  lost:['{gap}, that’s going in the group chat.'],
  'lost.faults':['Fewer faults than you was the whole plan.'],
  tie:['The same time, send me that film please.'],
  back:['Again, I can do the first turn tighter than that.'],
  out:['I wanted to win that one at the finish.']}
}
