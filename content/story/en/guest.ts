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
// {horse} is the guest's and {mine} is yours, {gap} is in seconds, {f} are faults.
export type Voice='luana'|'valentin'|'dry'|'lorry'|'young'
export const comes:Record<Voice,Record<string,string[]>>={
 luana:{
  first:['I looked at your corners from the lorry. They are tight.','This is {horse}. Give us two minutes and a coffee.'],
  poles:['I carried your poles last time. Today it is your turn.'],
  entry:['Last time cost me {sum}. {horse} knows about it.'],
  you:['You won here last time. I have told nobody at home.','{gap} last time. I counted it all the way back.'],
  they:['I won here last time. You may mention it first.','Last time was mine. {horse} has seen the ring before.'],
  'show.you':['Ahead of me in {place}. Enjoy it until the last fence.','{place} was yours. I have a different horse in my head today.'],
  'show.they':['I was ahead in {place}. Somebody has to say it.','{place} was mine. I still have the start list.'],
  'lead.you':['{you} for you, {they} for me. I make it closer.'],
  'lead.they':['{they} for me, {you} for you. I checked twice.'],
  even:['{you} each. I came to spoil that.']},
 valentin:{
  first:['Good morning. This is {horse}. May I walk the course first?'],
  sold:['{sold} is well. I thought you would like to know.'],
  poles:['I put the poles away last time. I remember the weight.'],
  entry:['Last time I paid {sum}. The invoice is in order.'],
  you:['You won here last time. I would like to change that.','{gap} last time. I know where I lost it.'],
  they:['I won here last time. I expect you have practised.'],
  'show.you':['In {place} you were ahead of me. That was fair.','You were ahead in {place}. I have watched the film since.'],
  'show.they':['In {place} I was ahead. I would not mention it otherwise.'],
  'lead.you':['{you} to {they} for you. My father has not asked.'],
  'lead.they':['{they} to {you} for me. I looked it up this morning.'],
  even:['{you} each. I looked it up this morning.']},
 dry:{
  first:['I live down the road. {horse} needed somewhere to go.'],
  poles:['The poles are still where I left them.'],
  entry:['Last time cost me {sum}. I brought less today.'],
  you:['You won last time. I remember.'],
  they:['I won last time. Same again, then.'],
  'lead.you':['{you} to {they} at the shows. I can count.'],
  'lead.they':['{they} to {you} at the shows, I believe.'],
  even:['{you} each at the shows. Somebody has to go first.']},
 lorry:{
  first:['So this is your ring. {horse} has looked at all of it.'],
  poles:['I am sore from your poles. {horse} thinks it is funny.'],
  entry:['{sum} last time. We talked about it the whole way here.'],
  you:['You won last time. The whole lorry heard about it.'],
  they:['I won last time. {horse} has been impossible since.'],
  'lead.you':['{you} to {they} at the shows. We talked about it coming over.'],
  'lead.they':['I lead {they} to {you}. {horse} does not know that.'],
  even:['{you} each at the shows. We counted on the way here.']},
 young:{
  first:['We can start. {horse} has been awake since five.'],
  poles:['I am not carrying those poles again.'],
  entry:['{sum} was a week of my pay. Let us start.'],
  you:['You won here. I have ridden that turn every day since.'],
  they:['I won here. I would like to do that again.'],
  'lead.you':['{you} to {they}. I want one of those back.'],
  'lead.they':['{they} to {you} at the shows. Make it harder for me.'],
  even:['{you} each. I looked before I loaded {horse}.']}
}
export const goes:Record<Voice,Record<string,string[]>>={
 luana:{
  close:['{gap}. I will be telling it as a tie.','{gap}. My plait is longer than that.'],
  won:['{gap}. {horse} and I will not speak on the way home.','{gap}. I saw your back the whole round.'],
  faults:['{f} faults, and you saw all of them.'],
  'lost.close':['{gap}. That is enough. I looked at the watch twice.'],
  lost:['{gap}. I will tell everybody that it was close.'],
  'lost.faults':['Your faults, my win. I take what lies there.'],
  tie:['The same time. Nobody will believe us.'],
  out:['We stop there. How is {mine}?']},
 valentin:{
  close:['{gap}. That is less than one stride. Thank you.'],
  won:['{gap}. {mine} was the better horse today.','{gap}. I would have to ask what {mine} costs.'],
  faults:['{f} faults. Those were mine, {horse} did its part.'],
  'lost.close':['{gap} is no margin. I would ride it again.'],
  lost:['{gap}. The time was in the turns. It usually is.'],
  'lost.faults':['The faults decided it. I would look at the distances.'],
  tie:['The same hundredth. I did not know that was possible.'],
  out:['I would rather have won against a whole round.']},
 dry:{
  close:['{gap}. Right. I will be back.'],
  won:['Well. {horse} had a day out.'],
  faults:['{f} faults. That will do for today.'],
  'lost.close':['{gap}. I will leave it at that.'],
  lost:['That went well for us. Good horse, {mine}.'],
  'lost.faults':['Faults count at home too, then.'],
  tie:['The same time. Shake hands and put them away.'],
  out:['It happens. See to {mine} first.']},
 lorry:{
  close:['{gap}. {horse} will be hearing that all the way home.'],
  won:['{gap}. We are going home before you build another one.'],
  faults:['{f} faults. I saw it coming, and so did {horse}.'],
  'lost.close':['{gap}. I had to look at the clock twice.'],
  lost:['{gap}. Next time you come to us.'],
  'lost.faults':['You were unlucky there. I take it home all the same.'],
  tie:['The same time. The whole lorry will talk about that.'],
  out:['Leave it for today. The poles stay where they are.']},
 young:{
  close:['{gap}. I know exactly where that was.'],
  won:['{gap}. I will come back for that.'],
  faults:['{f} faults. I wanted the time too much.'],
  'lost.close':['{gap}. I heard you coming the whole way.'],
  lost:['{gap}. I waited a while for that.'],
  'lost.faults':['Fewer faults than you. That was the plan.'],
  tie:['The same time. I want to see that film.'],
  out:['I wanted to win that one at the finish.']}
}
