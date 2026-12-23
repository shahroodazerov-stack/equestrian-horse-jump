import {see} from '../text'
import type {Rail} from '../rail'
// What is said at the rail in the first minute after a round. One breath, and
// only about the round that everybody has just seen.
export const rail:Rail={
 firstwin:[
  ['hanneke',see('Hanneke does not clap. She holds {horse} by the rein until you are down.'),'Remember where you are standing. From now on they look for your name on the list.'],
  ['hanneke','That was one. Loosen the girth.'],
  ['tomek','{He} wants to eat the ribbon. I say tomorrow.']],
 winclose:[
  ['hanneke','{Gap}. That is one stride that you left out.'],
  ['hanneke','{Gap}. From the stand nobody sees that. I saw it.'],
  ['tomek','I look at the clock. {Horse} looks at the bucket. We both know.'],
  ['hanneke','{Gap} in front of {who}. Go and shake hands before {he} gets cold.']],
 win:[
  ['hanneke','{Gap} in front. Next time you may ride slower and sleep better.'],
  ['tomek','{He} carries {his} ears like a new hat.'],
  ['hanneke','Nobody came near, so about the time I have nothing to say. About your heels, at home.'],
  ['tomek','I have the rug, the ribbon and a carrot. {He} takes the carrot.'],
  ['hanneke','First. The horse knows it already. Now walk {him}, twenty minutes.']],
 near:[
  ['hanneke','{Gap} behind {who}. It is always the turn and never the gallop.'],
  ['hanneke','{Gap}. Tonight you walk the last turn again, on foot.'],
  ['tomek','{Gap}. I breathe longer than that.'],
  ['hanneke','{Gap}. You know where. I can hear you riding it again in your head.']],
 placed:[
  ['hanneke','That is one for the wall. {Who} was better by {gap}, and there is our work for this week.'],
  ['tomek','A ribbon is a ribbon. The colour {he} cannot see anyway.'],
  ['hanneke','In the first three. Do not look so surprised, somebody has to be.']],
 againfirst:[
  ['hanneke','Your first clear round at {tall}. It is in the book, with the date.','Now the turn from {from} to {to}.'],
  ['tomek','First time clear at {tall}. {He} does not know it. I tell {him} tonight.',see('Behind him Hanneke is already pacing out the way from {from} to {to}.')]],
 again:[
  ['hanneke','Clear. {Nums} stay up, the rest they carry out.','From {from} to {to} everybody goes round the outside. You do not.'],
  ['hanneke','Clear. Get down, walk {him}, drink something. Then look at the way from {from} to {to}.'],
  ['tomek','{He} is hardly warm. {He} thinks that was all.'],
  ['hanneke',see('She takes the stopwatch out of her pocket for the first time today.'),'Now it counts. From {from} to {to}, that is where.'],
  ['hanneke','Clear. You have seen every fence that is left. You have not seen the turn from {from} to {to}.']],
 onward:[
  ['hanneke','That was the first half. The second is ridden by the same two.'],
  ['tomek','Water, rug, ten minutes of nothing. Then {he} can go again.']],
 clearfirst:[
  ['hanneke','The first clear round at {tall}. I have written down the day.'],
  ['tomek','First time clear at {tall}. {He} does not know it. I tell {him} tonight.']],
 clear:[
  ['hanneke','Clear. That is what I asked for. Nobody asked for fast.'],
  ['hanneke','Clear, and {gap} too slow. Slow I can repair.'],
  ['tomek','Not one pole. {He} is a polite horse, {he} touches nothing.'],
  ['hanneke','Clear is the floor. On that we can build.'],
  ['tomek','Clear. {He} looks round for you and you are still on top.']],
 off:[
  ['hanneke','A jump-off without risk is only a second round. One pole was the price.'],
  ['hanneke','{Fence}. You went for it. I would have gone too.'],
  ['tomek','{He} was fast. The pole was not ready.']],
 last:[
  ['hanneke','The last. A round is always one fence longer than you think.'],
  ['tomek','The last one. {He} was already telling me about dinner.'],
  ['hanneke','The last. Everybody looks at the clock there, and the horse looks where you look.']],
 first:[
  ['hanneke','Number one. That fence belongs to the warm-up. We warm up two minutes longer.'],
  ['tomek','Number one. {He} was still looking at the people. I was too.']],
 combination:[
  ['hanneke','{Fence}. A combination is ridden on the way in. On the way out you are a passenger.'],
  ['tomek','Two fences so near to each other. {He} asks who builds such a thing.'],
  ['hanneke','{Fence}. The distance has not changed since you walked it. The canter has.']],
 oxer:[
  ['hanneke','{Fence}. Wide wants forward. You rode it high.'],
  ['tomek','{Fence}. One foot of four. The other three were very good.']],
 upright:[
  ['hanneke','{Fence}. An upright wants patience, and you had none with you.'],
  ['hanneke','{Fence}. One. Everything else stayed where they had put it.'],
  ['tomek','{He} heard it too. One ear went back once more.']],
 wet:[
  ['tomek','Now {he} has one clean foot.'],
  ['hanneke','A foot in the water. It is ten centimetres deep and costs as much as a wall.']],
 rails:[
  ['hanneke','{Rails} down. I do not ask about the second. I ask what came before it.'],
  ['hanneke','{Rails} down. That was not the horse and not the course. That was hurry.'],
  ['tomek','{Rails} poles. {He} counts them too, on the way back to the box.']],
 tired:[
  ['tomek','{He} is tired. {He} does not say it. The poles say it.'],
  ['hanneke','That was a tired horse. It was tired when you got on.']],
 clock:[
  ['hanneke','Nothing fell. Only the time. The inside line costs nothing, you know.'],
  ['tomek','{He} was not in a hurry. {He} never is. I like that about {him}.'],
  ['hanneke','All up, and too late. That was one big circle too many.']],
 stop:[
  ['hanneke','{Fence}. {He} asked, and you answered late. But you answered.'],
  ['tomek','{He} stands there and thinks. Then {he} goes. I like the second part.'],
  ['hanneke','{Fence}. Until there it was a round. After that it was a repair, and the repair held.']],
 stopwater:[
  ['hanneke','The water. {He} looked down and you looked down. Next time only one of you.'],
  ['tomek','{He} drinks it from a bucket. With flags on it {he} does not trust it.']],
 out:[
  ['hanneke','{Fence}. That was all for today. On Tuesday it stands behind the barn, forty centimetres high.'],
  ['tomek',see('Tomek has already loosened the girth.'),'Come by tonight. {He} forgets it quicker than you do.'],
  ['hanneke','Three times no. I believe {him}. Now we find out what the question was.']],
 fell:[
  ['tomek','Show me your hands. Both. Good. Now {him}.'],
  ['hanneke',see('She looks into your eyes first, one and then the other. Then at the horse.'),'Does anything hurt? Then we talk about it on Monday.'],
  ['tomek','{He} came straight to me. Then {he} looked round for you.']],
 retired:[
  ['hanneke','You put your hand up. That is riding too.'],
  ['tomek','Thank you. {He} says it as well, in {his} way.']],
 many:[
  ['hanneke','Tell me one thing that you would do differently. Only one.'],
  ['tomek','It was loud in there. At home it is quiet.'],
  ['hanneke','This one we leave here. Girth, water, lorry.']],
 land:[
  ['hanneke','Home, both of you. The rest is arithmetic.'],
  ['tomek','{He} has mud up to here and is proud of it.']],
 other:[
  ['hanneke',see('She shuts the notebook.'),'Again.'],
  ['tomek','I take {him}. You take a coffee.']],
 overwin:[
  ['hanneke','One win. The lorry goes home at the same speed.'],
  ['tomek','I have packed. {He} rests one leg and thinks it was {his} idea.']],
 overgood:[
  ['tomek','All four legs cool. That is the result I write down.'],
  ['hanneke','{Clears} clear out of {rides}. That is a number I can work with.']],
 overbad:[
  ['tomek','Legs cold, head fine, ate everything. For me it was a good show.'],
  ['hanneke','Nothing for the wall. Two days off, and then poles on the ground.']]
}
