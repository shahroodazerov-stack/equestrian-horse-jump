// The page of a rival. The upper lines are facts. The last one is what they
// would say about you if they were asked today, and nobody has told them that
// you can read it. That is why "you" does not stand in it.
export const between:Record<string,string[]>={
 'score.you':['{You}–{they}, to you.'],'score.they':['{They}–{you}, to {who}.'],'score.even':['{You} all.'],'score.small':['Only at small shows so far. He says that those don’t count.'],'score.none':['You have never ridden the same class.'],
 'last.both':['The last time was {place}, {when}. You were {pos}, {who} was {their}.'],'last.you':['The last time was {place}, {when}. You were {pos}. {Who} has no number there.'],'last.they':['The last time was {place}, {when}. {Who} was {their}. You have no number there.'],
 'close.you':['The closest was {place}, {when}. {Gap}, for you.'],'close.they':['The closest was {place}, {when}. {Gap}, for {who}.'],
 // --- Luana -----------------------------------------------------------------------
 'luana.none':['Hasn’t ridden against me yet. I’m trying not to take it personally.','New, I think. Carries both buckets at once.','I’ve looked at the boots. The boots are serious.'],
 'luana.you':['In front, {you}–{they}, and doesn’t mention it. I’d mention it.','Is quick over the last fence and very quiet afterwards. I’d prefer it the other way round.','Rides the last turn like somebody who’s left the oven on.'],
 'luana.they':['Is behind me and still says good morning. I don’t trust that.','Is going to catch up. I haven’t told anybody.','Loses like somebody who’s writing it down.'],
 'luana.even':['{You} all. Sleeps badly because of it, I hope. I do.','Is exactly as good as I am. It’s horrible.'],
 'luana.gap.you':['{Gap}, {inplace}. I’m over it. What was the question?','{Gap}. I’ve told everybody it was the wind. Nobody asked where the wind was.'],
 'luana.gap.they':['{Gap} behind me {inplace}, and was very nice about it. I wouldn’t have been.','I won by {gap} {inplace}. I’ve told it to people in the queue for coffee.'],
 'luana.won':['Won {inplace}. I’m happy about it. I’ll be happy about it on Thursday.','Won {inplace}, and I clapped. Ask anybody.'],
 'luana.rein':['Still hasn’t asked for that rein back. That’s either very kind or very clever.'],'luana.bootlace':['Once let me ride with a bootlace. I’ve kept the bootlace.'],
 'luana.fell':['Fell off {inplace} and got up at once. I’d have stayed down for a bit, for the effect.'],
 'luana.away':['Hasn’t been where I am since {month}. I asked the steward. Not because I care.','Since {month} nobody has annoyed me properly.'],
 'luana.long':['It’s been {years}, and I still look for that name on the list before I look for mine.','I’ve known that way of counting strides for {years}. One can see the lips move.'],
 // --- Halvard ----------------------------------------------------------------------
 'halvard.none':['I know the name from the small shows. I read those first.','I haven’t seen a round yet. I’m told they are quiet.','Said good morning to my young horse first, and then to me. That’s the right order.','Walks a course twice, and the second time more slowly. I noticed that at a very small show.'],
 'halvard.you':['Has been in front of me {times}. I went home and tried it the same way. It isn’t as easy as it looks.','Rides to the fence and not to the clock. I’d rather nobody else noticed.','In front, {you}–{they}. I’ve stopped looking for the reason in my horse.','I used to wait for the mistake. I don’t wait any more.'],
 'halvard.they':['Sees the distance. Doesn’t trust it yet.','Will be in front of me one day and will say sorry. I hope somebody stops that in time.','Asks the right question, one fence too late. I did that for eight years.','Watches my rounds from the rail, and rides along with both hands. I look for that when I come out.','Gets a bit hot before the last one. So did I, until I was thirty.'],
 'halvard.even':['We’re level. One of us is surprised.','{You} all. I’d leave it like that, but nobody is asking me.'],
 'halvard.gap.you':['{Gap}, {inplace}. I’ve looked for it in the film. It’s in the turn.','{Gap}, {inplace}. My wife saw it coming. She told me that on the way home.'],'halvard.gap.they':['{Gap} behind me {inplace}. I’d have been happier with a bit more. I was tired.','{Gap} behind me {inplace}. If I’d had to start first, it would have been me.'],
 'halvard.won':['Won {inplace}. I watched it standing up.','Won {inplace}. I told my horse on the way home. He wasn’t surprised.'],
 'halvard.true':['Told me the truth about Nattergal when I asked for it. Most people look at their boots.'],'halvard.kind':['Told me that he looked well. That was kind. It wasn’t what I’d asked.'],
 'halvard.retired':['Put a hand up {inplace}. It takes most people twenty years to learn that.','Rode out {inplace} before it got worse. There’s no prize for that. There ought to be.'],
 'halvard.fell':['Fell off {inplace}. I’ve done it forty-one times, and I still stand up when it’s somebody else.'],
 'halvard.healed':['{Horse} used to stop, and doesn’t any more. I’d like to know how long that took.','I saw {horse} go over the thing {he} used to say no to. I took my cap off. Nobody saw it.'],
 'halvard.rested':['Left a show out so that a horse could stand in a field. I know how long one looks at the entry form.'],
 'halvard.away':['I look for {horse} on the lists. Not since {month}.','I haven’t seen those hands since {month}. I’d like to know what they’ve learnt.','There’s a place at the rail for two. Since {month} I’ve had it to myself.'],
 'halvard.long':['I’ve known that seat for {years}. It has stopped asking for permission.','{Years}, and I haven’t once heard a stable door slammed.'],
 // --- Valentin ---------------------------------------------------------------------
 'valentin.none':['I have a page with the name on it. It is still empty.','Not in my notes yet. I have left room.'],
 'valentin.you':['{You}–{they}, against me. I could name the dates.','Is better than the horses. I mean that exactly as it is written here.'],
 'valentin.they':['I am in front, {they}–{you}. For most of it I had the better horses.','Learns. I notice it in the second half of the season.'],
 'valentin.even':['{You} all. My father would call that an unclear result.'],
 'valentin.gap.you':['{Gap}, {inplace}. I know what that is in centimetres.'],'valentin.gap.they':['I was {gap} faster {inplace}. I have not told anybody how little that is.'],
 'valentin.won':['Won {inplace}, with a horse that I could have had. I was offered it by nobody.'],
 'valentin.refused':['Did not sell me {horse}. At first I was annoyed, and now I read the results.'],'valentin.sold':['Sold me {horse}. I should like to know what it cost, apart from what I paid.'],
 'valentin.hidden':['Did not tell me about the water. Since then I ask everybody twice.'],'valentin.told':['Told me about the water before I bought. I have told my father that this happens.'],
 'valentin.away':['The last entry is from {month}. I do not like it when a page stops.'],
 'valentin.long':['Has been in my book for {years}. It is the only name in it without a price.']
}
