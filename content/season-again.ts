// The one from the evening in Paris is at your first show too, and has something to say once both of you have ridden.
// First who was in front in Paris, then who is today.
export type Again='they.they'|'they.you'|'you.they'|'you.you'
export const again:Record<Again,readonly string[]>={
 'they.they':['Paris, and now here. Shall I send you a map of the ring?','Twice is not luck any more. You brake before the turns, by the way.','That’s two. I keep a list, it is a short one so far.'],
 'they.you':['Fine. One each. I was looking forward to telling them about Paris all evening.','They all heard about Paris from me. Now this. One each.','Fine. I’ll carry your saddle, once. One each.'],
 'you.they':['Did you think I drove home after Paris and sold the horse? One each.','One each. In Paris it was the lights, I said so.','You looked much bigger in Paris.'],
 'you.you':['Again. My horse asked me who that was.','Paris I could blame on the lights. Give me a moment for this one.','I asked them to put me in another class next time.']}
// Before that, in the lane on the first morning. It stands under the name while one rides by.
export const inLane:Record<'they'|'you'|'luana',string>={they:'That evening in Paris. I was in front.',you:'I haven’t forgotten that evening.',luana:'We share a hedge at home. I’m the loud side.'}
// More of what the rival says on the evening, beside content/story/en/foe.ts: two riders meet twenty times in a
// year, and with three sentences for a lost day the first one is back by the spring. By temper, then by how it ended.
export const nights:Record<'dry'|'lorry'|'young',Record<string,readonly string[]>>={
 dry:{
  they:['I’ll sleep tonight. I hadn’t planned on it.','Don’t look at me, {horse} did it. I held the reins.','You’ll want that one back. I know the feeling.'],
  you:['I’ve practised saying well done in the mirror and it still hurts.','I was hoping you’d have a cold.','I’ve told {horse} about you. We’re both cross.'],
  'they.rail':['One pole. I’d have preferred two, they’re easier to forget.','They should glue those down for you. I won’t be asking.'],
  'you.rail':['{horse} and I don’t speak until that pole is back in its cups.','One pole. My dog could have jumped it, and he’s eleven.'],
  'they.close':['{gap}. My grandmother sneezes longer than that.','{gap}, and I’ve aged a year.'],
  'you.close':['{gap}. I can tell you which turn, but I won’t.','{gap}. I’ve spent longer looking for my glasses.']},
 lorry:{
  they:['Drive home behind me, then you can look at my back lights as well.','I’m ringing everybody I know, and then I’m ringing you.','{horse} gets a whole carrot tonight, and I’m having yours.'],
  you:['I’ll sulk as far as the first petrol station, then I’m fine.','Don’t tell me what you feed that horse, I’ll find the bag myself.','My groom clapped for you. We’re going to have a word.'],
  'they.rail':['That pole and I are getting married.','I’d have bought you dinner if it had stayed up. Now it’s chips.'],
  'you.rail':['One pole, and I paid the entry for it myself.','I said up. {horse} heard something else.'],
  'they.close':['{gap}. That was the haircut, I’m sure of it.','{gap}, and I’ll be unbearable all week.'],
  'you.close':['{gap}. I had a second breakfast, that’s what it was.','{gap}. I’m taking everything out of my pockets next time.']},
 young:{
  they:['I keep going back to the board in case they change it.','I’ve sent the picture of the board to eleven people.','You can be angry, I would be.'],
  you:['I had a plan, and then I saw yours.','I’m going to go and sit with {horse} for a bit.','I tried your line in my head and I fell off.'],
  'they.rail':['I held my breath for all of yours, sorry.','I’d have liked it more with yours still up. A bit more.'],
  'you.rail':['You’re not meant to look back, and I looked back.','It fell so slowly, I could have caught it.'],
  'they.close':['{gap}. I’ve checked twice that it’s my name.','{gap}, and I can’t feel my legs.'],
  'you.close':['{gap}. I know. The turn. I know.','{gap}, that’s one blink, I tried it.']}}
