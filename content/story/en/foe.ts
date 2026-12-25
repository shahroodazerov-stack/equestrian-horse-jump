// What the rider says who is about as good as you are and turns up at every show. `gate` is
// said in the warm-up ring before the last round of a class: first what is left over from
// the last time, then what this round is worth to them. `evening` is said on the way to the
// lorries. Three ways to talk, and everybody keeps theirs.
export type Temper='dry'|'lorry'|'young'
export const gate:Record<Temper,Record<string,string[]>>={
 dry:{
  'they.close':['{gap} in {place}. I don’t expect you’ve forgotten.','I had {gap} on you in {place}, which is nothing.'],
  'you.close':['{gap} in {place}. I’ve watched that film more than I’d like.','You had {gap} on me in {place}, so I’ve shortened my reins.'],
  'they.rail':['You had one down in {place}. It won’t be that easy today.'],
  'you.rail':['I had one down in {place}. {horse} has thought about it since.'],
  they:['{place} was mine. That’s a while ago now.','I was in front in {place}. I’d settle for that again.'],
  you:['You were quicker in {place}, and I’ve been told so at home.','You had the better of me in {place}.'],
  'lead.they':['It’s {they} to {you} for me. I count these things.'],
  'lead.you':['It’s {you} to {they} for you. I count these things.'],
  even:['{you} each, I believe.'],
  pass:['If I win this I’m past you on the list.','You’re one win ahead of me on the list. This would be one.'],
  hold:['You’d go past me on the list, so excuse me if I try.','I’d like to keep my place on the list a little longer.'],
  long:['I haven’t won for {n} shows, and my owner can count as well.'],
  home:['And this is my home show, so there’s no hiding.'],
  first:['My mother has bought a ticket for this one, and she never comes.']},
 lorry:{
  'they.close':['{gap} in {place}. I had it written on the lorry.','{gap} in {place}, and you still nodded to me after. Fair play.'],
  'you.close':['{gap} in {place}. That’s one hoof. I drove home with the radio off.','{gap}. In {place} I turned one stride too late, never again.'],
  'they.rail':['I’m not waiting for you to have one down like in {place}.'],
  'you.rail':['That pole in {place} cost me the diesel home.'],
  they:['{place} paid for my new tyres, thank you very much.','I had you in {place}, so I slept like a baby.'],
  you:['You had me in {place}. I’ve been up at five since.','{place} was yours. This one’s got my name on it.'],
  'lead.they':['{they} to {you}, I’ve got it on the calendar in the lorry.'],
  'lead.you':['{you} to {they}. It’s embarrassing, I’m the one with the good coffee.'],
  even:['{you} all. One of us sleeps badly tonight.'],
  pass:['I win this, I’m in front of you on the list. Simple.','I’m behind you on the list, and I don’t like the view.'],
  hold:['Win it and you’re in front of me on the list. Over my dead body.','You want my place on the list, come and get it.'],
  long:['{n} shows and I’ve won nothing. The feed man has started asking.'],
  home:['My whole village is up there, they came on two buses.'],
  first:['I need this one, the lorry needs a gearbox.']},
 young:{
  'they.close':['{gap} in {place}, I’ve still got the screenshot.','Remember {place}? {gap}. I do.'],
  'you.close':['{gap} in {place}. I know which stride it was.','I lost {gap} to you in {place} and it was all in one turn.'],
  'they.rail':['Leave them up today, winning on your rail was no fun.'],
  'you.rail':['One rail in {place}. I walked this course three times because of that.'],
  they:['I got you in {place}, so I know I can.','I still think about {place}. In a good way.'],
  you:['You got me in {place}. {horse} is a different horse since.','You were in front in {place} and I took notes.'],
  'lead.they':['{they} to {you}. My sister keeps the list.'],
  'lead.you':['{you} to {they}, and I’d like that to look better by tonight.'],
  even:['{you} each. So this is the one, right?'],
  pass:['If I win I’m in front of you in the ranking. I worked it out twice.','Winning this puts me past you, just saying.'],
  hold:['If you win you’re in front of me. I’ve worked that out too.','I’m only just in front of you on the list and I’m staying there.'],
  long:['It’s been {n} shows since I won anything.'],
  home:['It’s my home show and my old teacher is in the front row.'],
  first:['I’ve never wanted one this much, I feel a bit sick.']}
}
export const evening:Record<Temper,Record<string,string[]>>={
 dry:{
  'they.close':['{gap}. I shouldn’t like to ride that again.','{gap} is luck. I’ll take it.'],
  'you.close':['{gap}. I know exactly where I left it.','{gap}. Enjoy it until the next one.'],
  'they.rail':['It was the pole, not you. We both know that.','I don’t like winning on a pole. I’ll keep the money, though.'],
  'you.rail':['One pole. I’ll be polite about it tomorrow.','I looked back at it. One should never look back.'],
  they:['You were careful today. It didn’t suit you.','I had a good horse today. That’s most of it.','Mine today. I shan’t mention it more than twice.'],
  you:['That was better than anything I had.','You had me by the second fence, if I’m honest.','I’ve nothing to say against that round.','Well ridden. Don’t make me say it again.'],
  even:['And we’re level again, {you} each.']},
 lorry:{
  'they.close':['{gap}. I’m buying, before you ask for it back.','{gap}. Say nothing, I’m going to talk about it for a month.'],
  'you.close':['{gap}. I’ll see that clock in my sleep.','{gap}. You owe me a coffee and a turn to the left.'],
  'they.rail':['If that pole stays up I’m second and I know it.','I heard yours fall from the warm-up, and I’m not proud of my face.'],
  'you.rail':['I heard it fall and I still kicked on. Idiot.','Front feet clean, back feet asleep. That’s {horse} for you.'],
  they:['Good day for me. You’ll have one again.','I’m singing all the way to the ferry, be warned.','Finally. I thought you’d never have a bad one.'],
  you:['I had nothing left for that. Well ridden, now go away.','Fine. You carry my saddle then.','I saw you turn and I said a word my mother heard.','You again. I’m parking somewhere else next week.'],
  even:['{you} all, so neither of us gets to be kind about it.']},
 young:{
  'they.close':['{gap}. I looked at the board three times.','{gap}, and my hands are still shaking.'],
  'you.close':['{gap}. I’m riding that turn again tonight, in bed.','{gap}. Next time I go inside, I promise.'],
  'they.rail':['I was so sure you had me until that pole.','You were faster. If it stays up you win, I know that.'],
  'you.rail':['It was a touch, one touch. {horse} felt worse than me.','I sat down too early and {horse} told me with a hind leg.'],
  they:['That’s the best I’ve ever ridden in front of you.','I beat you and nobody filmed it. Did you see it at least?','I rode it like you ride it. Sorry, but it worked.'],
  you:['How did you get there on that stride? No, don’t tell me.','I watched yours from the steps and forgot to warm up.','Okay, you were better. I’m going to go and be normal about it.','Can I ask what you do on Tuesdays?'],
  even:['{you} each now. I’m not sleeping before the next one.']}
}
