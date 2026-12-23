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
  ['hanneke','{Gap} in front. You could have taken the last turn wide and still had time.'],
  ['tomek','{He} wants to go back in. I say it’s finished. {He} doesn’t see why.'],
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
  ['tomek','I hang it on the box. By tomorrow {he} has eaten one end.'],
  ['hanneke','In the first three. Do not look so surprised, somebody has to be.']],
 againfirst:[
  ['hanneke','Your first clear round at {tall}. It is in the book, with the date.','Now the turn from {from} to {to}.'],
  ['tomek','First time clear at {tall}. {He} does not know it. I tell {him} tonight.',see('Behind him Hanneke is already pacing out the way from {from} to {to}.')]],
 again:[
  ['hanneke','Clear. {Nums} stay up, the rest they carry out.','From {from} to {to} everybody goes round the outside. You do not.'],
  ['hanneke','Clear. Get down, walk {him}, drink something. Then look at the way from {from} to {to}.'],
  ['tomek','{He} is hardly warm. {He} thinks that was all.'],
  ['hanneke',see('She takes the stopwatch out of her pocket for the first time today.'),'Now it counts. From {from} to {to}, that is where.'],
  ['hanneke','Clear. You have seen every fence that is left. You have not seen the turn from {from} to {to}.'],
  ['tomek','{He} got two mouthfuls of water. Not more. {He} knows why.'],
  ['tomek','Don’t get down. {He} gets cold, and you start to think.'],
  ['hanneke',see('She draws the way from {from} to {to} in the sand with her boot.'),'Inside. It is not brave. It is shorter.'],
  ['hanneke','Only {nums} are left. Ride it once with your eyes before you get cold.'],
  ['tomek','I’ve wiped {his} nose and your left boot. That is all I can do now.'],
  ['hanneke','Clear, with {left} to spare. Now you need them.']],
 onward:[
  ['hanneke','That was the first half. Get off, sit down, look at nothing for five minutes.'],
  ['tomek','Water, rug, ten minutes of nothing. Then {he} can go again.']],
 clearfirst:[
  ['hanneke','The first clear round at {tall}. I have written down the day.'],
  ['tomek','First time clear at {tall}. {He} does not know it. I tell {him} tonight.']],
 clear:[
  ['hanneke','Clear. That is what I asked for. Nobody asked for fast.'],
  ['hanneke','Clear, and {gap} too slow. Slow I can repair.'],
  ['tomek','Not one pole. {He} is a polite horse, {he} touches nothing.'],
  ['hanneke','Clear. {Count} fences, and you looked at every one of them in time.'],
  ['tomek','Clear. {He} looks round for you and you are still on top.'],
  ['hanneke','Clear, with {left} to spare. You may leave them there.'],
  ['hanneke','The {row} clear one in a row. I say it once.'],
  ['hanneke','Clear. Last year {inhere} it was {lastyear}.'],
  ['tomek','{He} blows through {his} nose, twice. That means good.'],
  ['tomek','Nothing on the ground except the man with the rake.'],
  ['tomek','Give me the rein. {He} walks better when nobody talks.'],
  ['tomek','{Count} times up and {count} times down. {He} would do it again for a carrot.']],
 off:[
  ['hanneke','{Fence}, and everything before it was right. I would ride it the same way again.'],
  ['hanneke','{Fence}. You went for it. I would have gone too.'],
  ['tomek','{He} was so fast that I only saw the pole and not the leg.']],
 last:[
  ['hanneke','The last. Tomorrow we ride ten metres past it, every time, until you believe me.'],
  ['tomek','The last one. {He} was already telling me about dinner.'],
  ['hanneke','The last. Everybody looks at the clock there, and the horse looks where you look.']],
 first:[
  ['hanneke','Number one. That fence belongs to the warm-up. We warm up two minutes longer.'],
  ['tomek','Number one. {He} was still looking at the people. I was too.']],
 combination:[
  ['hanneke','{Fence}. Tomorrow we lay two poles at home and you count out loud.'],
  ['tomek','Two fences so near to each other. {He} asks who builds such a thing.'],
  ['hanneke','{Fence}. You walked it in the morning. Tell me what you counted, and then what you rode.']],
 oxer:[
  ['hanneke','{Fence}. Wide wants forward. You rode it high.'],
  ['tomek','{Fence}. One foot of four. The other three were very good.'],
  ['hanneke','{Fence}. You came there from number {prev}. So we look at number {prev}.'],
  ['hanneke','{Fence}. One of {count}. The others I would ride the same way again.'],
  ['tomek','{He} thought it was finished after the first pole. There is one more behind it.'],
  ['tomek','It is only wood. I looked at {his} legs, all four are fine.'],
  ['hanneke','{Fence}. Last year {inhere} it was {lastyear}. Today it was one, and it was wide.']],
 upright:[
  ['hanneke','{Fence}. An upright wants patience, and you had none with you.'],
  ['hanneke','{Fence}. One. Everything else stayed where they had put it.'],
  ['tomek','{He} heard it too. One ear went back once more.'],
  ['hanneke','{Fence}. At home I put up ten of those. You choose the morning.'],
  ['hanneke','{Fence}. Show me with your hand where you took off.'],
  ['hanneke','{Fence}. Tonight you look at it from the side, when nobody is there.'],
  ['tomek','It lay in the cup like a spoon. {He} only breathed at it.'],
  ['tomek','One pole. The man has put it back already, and {he} is thinking about hay.'],
  ['hanneke','{Fence}. You came there from number {prev}, and you were looking at the one after it.']],
 wet:[
  ['tomek','Now {he} has one clean foot.'],
  ['hanneke','A foot in the water. It is ten centimetres deep and costs as much as a wall.']],
 rails:[
  ['hanneke','{Rails} down. I do not ask about the second. I ask what came before it.'],
  ['hanneke','{Rails} down. The first was {fence}. We begin there.'],
  ['tomek','{Rails} poles. {He} counts them too, on the way back to the box.'],
  ['hanneke','{Rails} down out of {count}. Loosen the girth, and then tell me which one you heard.'],
  ['hanneke','{Rails} down. Last year {inhere} it was {lastyear}.'],
  ['tomek','I’ve felt all four legs. Nothing. So it’s only poles.'],
  ['tomek','{He} makes a noise like a kitchen today. Now {he} is hungry.'],
  ['hanneke','{Rails} down. On Thursday we jump one metre, and only one metre.'],
  ['tomek','Nobody has asked me whether {he} is for sale. {Rails} poles help with that.']],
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
  ['hanneke','{Fence}. One no, and after that you both went on. The going on is what I saw.']],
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
  ['hanneke','Home, both of you. Walk {him} until {he} is dry, then we count.'],
  ['tomek','{He} has mud up to here and is proud of it.']],
 other:[
  ['hanneke',see('She shuts the notebook.'),'Again.'],
  ['tomek','I take {him}. You take a coffee.']],
 // The three, when it was close and they were in the class.
 luanayou:[
  ['luana','{Gap}. I’m going to go and shout at a hedge.'],
  ['luana','{Gap}. At your last fence I thought, please, one pole. Sorry.'],
  ['luana','Don’t say anything nice. {Gap}. I can count.'],
  ['luana',see('Luana holds her hand up for a clap and takes it down again.'),'{Gap}. Ask me tomorrow.']],
 luanathey:[
  ['luana','{Gap}. Don’t look like that, you’d have gone inside too.'],
  ['luana','I was {gap} faster. I’m not saying it loudly. Did everybody hear?'],
  ['luana','{Gap}. I’d like to say it was easy. I’ve lost a glove.']],
 halvardyou:[
  ['halvard','{Gap}. You didn’t take a pull before the last one. I did.'],
  ['halvard',see('Halvard touches his cap with two fingers.'),'{Gap}. I looked round, and you were already through.'],
  ['halvard','I’d have waited there. You didn’t. {Gap}.']],
 halvardthey:[
  ['halvard','{Gap}. That’s nothing. Next week it’s yours.'],
  ['halvard','{Gap}. I’ve ridden that turn a few times more than you.'],
  ['halvard',see('Halvard shows you a gap between two fingers.'),'{Gap}. You’ll find it.']],
 valentinyou:[
  ['valentin','{Gap}. I have seen where. Thank you.'],
  ['valentin','{Gap}. My horse cost more than that.'],
  ['valentin','I had reckoned with your time. I had not reckoned with {gap}.']],
 valentinthey:[
  ['valentin','{Gap}. I mention it for the sake of completeness.'],
  ['valentin','{Gap} in front of you. The other way round I would have had to explain it at home.'],
  ['valentin','Only {gap}. For the price I had expected more.']],
 overwin:[
  ['hanneke','One win. {He} has tomorrow off. You do not.'],
  ['tomek','I have packed. {He} rests one leg and thinks it was {his} idea.']],
 overgood:[
  ['tomek','All four legs cool. That is the result I write down.'],
  ['hanneke','{Clears} clear out of {rides}. That is a number I can work with.']],
 overbad:[
  ['tomek','Legs cold, head fine, ate everything. For me it was a good show.'],
  ['hanneke','Nothing for the wall. Two days off, and then poles on the ground.']]
}
