// What the rider says who is about as good as you are and turns up at every show. `gate` is
// said in the warm-up ring before the last round of a class: first what is left over from
// the last time, then what this round is worth to them. `evening` is said on the way to the
// lorries. Three ways to talk, and everybody keeps theirs.
export type Temper='dry'|'lorry'|'young'
export const gate:Record<Temper,Record<string,string[]>>={
 dry:{
  'they.close':['I had you by {gap} in {place}, if you’ve forgotten.','I had {gap} on you in {place}, which is nothing.'],
  'you.close':['I’ve watched those {gap} in {place} more often than I’d like.','You had {gap} on me in {place}, so I’ve shortened my reins.'],
  'they.rail':['You had one down in {place}, and I’m not counting on that again.'],
  'you.rail':['I had one down in {place}, and we’ve jumped little else since.'],
  they:['I was in front in {place}, which is a while ago now.','I’d settle for the same as in {place}.'],
  you:['You were quicker in {place}, and I’ve been told so at home.','You had the better of me in {place}.'],
  'lead.they':['It’s {they} to {you} for me, and yes, I count.'],
  'lead.you':['It’s {you} to {they} for you, and yes, I count.'],
  even:['{you} each, I believe.'],
  pass:['If I win this I’m past you on the list.','One win and I’m past you on the list, and I’ve only just noticed.'],
  hold:['You’d go past me on the list, so excuse me if I try.','I’d like to keep my place on the list a little longer.'],
  long:['I haven’t won for {n} shows, and my owner can count as well.'],
  home:['And this is my home show, so there’s no hiding.'],
  first:['My mother has bought a ticket for this one, and she never comes.']},
 lorry:{
  'they.close':['I had {gap} on you in {place} and told the whole ferry.','{gap} in {place}, and you still bought me a coffee after.'],
  'you.close':['I drove home from {place} with the radio off because of {gap}.','I turned one stride too late in {place} and it cost me {gap}.'],
  'they.rail':['I’m not waiting for you to have one down like in {place}.'],
  'you.rail':['That pole in {place} cost me the diesel home.'],
  they:['{place} paid for my new tyres, thank you very much.','I had you in {place}, so I slept like a baby.'],
  you:['I’ve been up at five every day since {place}.','You had {place}, so this one’s mine.'],
  'lead.they':['{they} to {you}, I’ve got it on the calendar in the lorry.'],
  'lead.you':['{you} to {they} for you, and I’m the one who makes the coffee.'],
  even:['{you} all, so one of us sleeps badly tonight.'],
  pass:['I win this and I’m in front of you on the list.','I’m behind you on the list, and I don’t like the view.'],
  hold:['Win it and you’re in front of me on the list, so don’t.','You’ll have to be quicker than that to get my place on the list.'],
  long:['I’ve gone {n} shows without a win and the feed man has started asking.'],
  home:['My whole village is up there, they came on two buses.'],
  first:['I need this one, the lorry needs a gearbox.']},
 young:{
  'they.close':['{gap} in {place}, I’ve still got the screenshot.','I still have the photo of the clock in {place}, {gap}.'],
  'you.close':['I know which stride cost me those {gap} in {place}.','I lost {gap} to you in {place} and it was all in one turn.'],
  'they.rail':['Leave them up today, winning on your rail was no fun.'],
  'you.rail':['One rail in {place}. I walked this course three times because of that.'],
  they:['I got you in {place}, so I know I can.','I still think about beating you in {place}.'],
  you:['You got me in {place}, and {horse} is fitter since.','You were in front in {place} and I took notes.'],
  'lead.they':['It’s {they} to {you}, my sister keeps the list.'],
  'lead.you':['{you} to {they}, and I’d like that to look better by tonight.'],
  even:['{you} each, so this is the one, right?'],
  pass:['If I win I’m in front of you in the ranking, I worked it out twice.','Winning this puts me past you, just saying.'],
  hold:['If you win you’re in front of me, I’ve worked that out too.','I’m only just in front of you on the list and I’m staying there.'],
  long:['It’s been {n} shows since I won anything.'],
  home:['It’s my home show and my old teacher is in the front row.'],
  first:['I’ve never wanted one this much, I feel a bit sick.']}
}
export const evening:Record<Temper,Record<string,string[]>>={
 dry:{
  'they.close':['{gap}, and I shouldn’t like to ride that again.','I’ll take {gap}, even if most of it was luck.'],
  'you.close':['I know exactly where I left those {gap}.','Enjoy your {gap} until the next one.'],
  'they.rail':['You were quicker than me until that pole came down.','I don’t like winning on a pole, but I’ll keep the money.'],
  'you.rail':['I’ll be polite about that pole by tomorrow lunchtime.','I looked back at the pole and lost my line to the next one.'],
  they:['You rode carefully today and it didn’t suit you.','I had a good horse today and mostly stayed out of the way.','I shan’t mention today more than twice.'],
  you:['That was better than anything I had.','You had me by the second fence, if I’m honest.','I’ve nothing to say against that round.','Well ridden, and please don’t make me say it again.'],
  even:['And we’re level again, {you} each.']},
 lorry:{
  'they.close':['{gap}, so I’m buying before you ask for it back.','I’m going to talk about those {gap} for a month.'],
  'you.close':['{gap}, and I’ll see that clock in my sleep.','You owe me a coffee for those {gap}.'],
  'they.rail':['If that pole stays up I’m second and I know it.','I heard yours fall from the warm-up, and I’m not proud of my face.'],
  'you.rail':['I heard it fall and kicked on like an idiot.','{horse} was clean in front and asleep behind.'],
  they:['I’ve waited since spring for a day like this.','I’m singing all the way to the ferry, be warned.','I was starting to think you’d never have a bad one.'],
  you:['I had nothing left to answer that with.','Fine, then you can carry my saddle.','I saw you turn and I said a word my mother heard.','I’m parking my lorry somewhere else next week.'],
  even:['{you} all, so neither of us gets to be kind about it.']},
 young:{
  'they.close':['I looked at the board three times before I believed {gap}.','{gap}, and my hands are still shaking.'],
  'you.close':['I’ll be riding that turn again tonight in bed, {gap}.','{gap}, and next time I’m going inside.'],
  'they.rail':['I was so sure you had me until that pole.','You were faster. If it stays up you win, I know that.'],
  'you.rail':['{horse} only brushed it and still it fell.','I sat down too early and {horse} told me with a hind leg.'],
  they:['That’s the best I’ve ever ridden in front of you.','I beat you and my sister forgot to film it.','I rode that turn the way you do, sorry.'],
  you:['I still don’t see how you got there on that stride.','I watched yours from the steps and forgot to warm up.','Okay, you were better, and I’m going to be normal about it.','Can I ask what you do on Tuesdays?'],
  even:['{you} each now, so I won’t sleep before the next one.']}
}
