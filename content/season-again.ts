// The one from the evening in Paris is at your first show too, and has something to say once both of you have ridden.
// First who was in front in Paris, then who is today.
export type Again='they.they'|'they.you'|'you.they'|'you.you'
export const again:Record<Again,readonly string[]>={
 'they.they':['Paris, and now here. Shall I send you a map of the ring?','Twice is not luck any more. You brake before the turns, by the way.','That’s two. I keep a list, it is a short one so far.'],
 'they.you':['Fine. One each. I was looking forward to telling them about Paris all evening.','So it was not only me who had a good night in Paris. One each.','I told everybody here about Paris. Now I have to tell them this.'],
 'you.they':['Did you think I drove home after Paris and sold the horse? One each.','One each. In Paris it was the lights, I said so.','You looked much bigger in Paris.'],
 'you.you':['Again. Do you ever stay at home?','Paris I could blame on the lights. Give me a moment for this one.','I asked them to put me in another class next time.']}
