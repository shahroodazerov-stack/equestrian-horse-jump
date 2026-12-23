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
  ['tomek','First time clear at {tall}. {He} does not know it. I tell {him} tonight.',see('Behind him Hanneke is already pacing out the way from {from} to {to}.')],
  ['hanneke','Your first clear round at {tall}. We talk about that this evening. Now {few} fences.'],
  ['tomek','First time clear at {tall}. I’ve told {him} already, so that {he} goes in there knowing it.']],
 again:[
  ['hanneke','Clear. {Nums} stay up, the rest they carry out.','From {from} to {to} everybody goes round the outside. You do not.'],
  ['hanneke','Clear. Get down, walk {him}, drink something. Then look at the way from {from} to {to}.'],
  ['tomek','{He} is hardly warm. {He} thinks that was all.'],
  ['hanneke',see('She takes the stopwatch out of her pocket for the first time today.'),'Now it counts. From {from} to {to}, that is where.'],
  ['hanneke','Clear. You have seen every fence that is left. You have not seen the turn from {from} to {to}.'],
  ['tomek','{He} got two mouthfuls of water. More when you come out.'],
  ['tomek','Don’t get down. {He} gets cold, and you start to think.'],
  ['hanneke',see('She draws the way from {from} to {to} in the sand with her boot.'),'Inside. It is not brave. It is shorter.'],
  ['hanneke','Only {nums} are left. Ride it once with your eyes before you get cold.'],
  ['tomek','I’ve wiped {his} nose and your left boot. That is all I can do now.'],
  ['hanneke','Clear, with {left} to spare. Now you need them.'],
  ['hanneke','Clear. Now {few} fences, and no second try.'],
  ['hanneke','Clear. The way you rode to {best}, ride to all of them.'],
  ['hanneke','Clear. After the start number {n1} comes up quickly. Be awake for it.'],
  ['hanneke','Clear. The finish stands where it stood. Ride to that and not to the last fence.'],
  ['hanneke','Clear. At {saved} {he} had to help you. In there {he} has no time for it.'],
  ['hanneke','Clear. Breathe out once. Then the gloves, then the reins.'],
  ['tomek','Girth up one hole. That’s for the short turns.'],
  ['tomek','I’ve taken {his} rug off again. {He} had it on for two minutes.'],
  ['tomek','Every time the bell goes for somebody else, {he} thinks it’s for {him}.'],
  ['tomek','Walk {him} up and down. {He} likes that better than standing, and so do you.']],
 onward:[
  ['hanneke','That was the first half. Get off, sit down, look at nothing for five minutes.'],
  ['tomek','Water, rug, ten minutes of nothing. Then {he} can go again.']],
 clearfirst:[
  ['hanneke','The first clear round at {tall}. I have written down the day.'],
  ['tomek','First time clear at {tall}. {He} does not know it. I tell {him} tonight.']],
 clear:[
  ['hanneke','Clear. That is what I asked for.'],
  ['hanneke','Clear, and {gap} too slow. Slow I can repair.'],
  ['tomek','Not one pole. {He} is a polite horse, {he} touches nothing.'],
  ['hanneke','Clear. {Count} fences, and you looked at every one of them in time.'],
  ['hanneke','Clear, with {left} to spare. You may leave them there.'],
  ['hanneke','The {row} clear one in a row. I say it once.'],
  ['hanneke','Clear. Last year {inhere} it was {lastyear}.'],
  ['tomek','{He} blows through {his} nose, twice. That means good.'],
  ['tomek','Give me the rein. {He} walks better when nobody talks.'],
  ['tomek','{Count} times up and {count} times down. {He} would do it again for a carrot.'],
  ['hanneke','{Best}. If I could keep one fence of today, I would keep that one.'],
  ['hanneke','Clear. At {saved} {he} helped you. Everywhere else you helped {him}.'],
  ['hanneke','Clear. {He} looked hard at {fright}, and went. That was your leg.'],
  ['hanneke','You lost a stirrup at {lost} and rode on without it. On Tuesday we do that on purpose.'],
  ['hanneke','Clear. Walk {him} for ten minutes, and then tell me one fence. You choose which.'],
  ['hanneke','Clear. Nothing fell, and nothing hurried.'],
  ['tomek','Four shoes, no poles. That’s how I write it down.'],
  ['tomek','{He} drank before {he} did anything else. Half a bucket. So it was a good round.'],
  ['tomek','I let the girth out one hole, and {he} sighed. That’s all {he} says about it.'],
  ['tomek','{He} is damp behind the ears and nowhere else. That’s how it should be.'],
  ['tomek','I looked at the legs before you got down. All good. Now I look at you.']],
 off:[
  ['hanneke','{Fence}, and everything before it was right. I would ride it the same way again.'],
  ['hanneke','{Fence}. You went for it. I would have gone too.'],
  ['tomek','{He} was so fast that I only saw the pole and not the leg.']],
 last:[
  ['hanneke','The last. Tomorrow we ride ten metres past it, every time, until you believe me.'],
  ['hanneke','The last. Everybody looks at the clock there, and the horse looks where you look.'],
  ['hanneke','The last. Everything before it stayed up. That is the annoying part.'],
  ['hanneke','The last. You were already through the finish. {He} was not.'],
  ['hanneke','The last. Count to five behind it, out loud. From tomorrow, every time.'],
  ['hanneke','The last, for the {lasts} time in twelve weeks. Now it is something for a Tuesday.'],
  ['tomek','The last one. I already had the rug in my hand.'],
  ['tomek','The last one. {He} heard it and went on all the same. {He} knows where the gate is.'],
  ['tomek','Until there I had counted along. I’m not saying how far.']],
 first:[
  ['hanneke','Number one. That fence belongs to the warm-up. We warm up two minutes longer.'],
  ['tomek','Number one. {He} was still looking at the people. I was too.']],
 combination:[
  ['hanneke','{Fence}. Tomorrow we lay two poles at home and you count out loud.'],
  ['tomek','There isn’t much room between the two. {He} would have liked a bit more.'],
  ['hanneke','{Fence}. You walked it in the morning. Tell me what you counted, and then what you rode.']],
 oxer:[
  ['hanneke','{Fence}. Wide wants forward. You rode it high.'],
  ['tomek','{Fence}. One foot of four. The other three were very good.'],
  ['hanneke','{Fence}. You came there from number {prev}. So we look at number {prev}.'],
  ['hanneke','{Fence}. One of {count}. The others I would ride the same way again.'],
  ['tomek','{He} thought it was finished after the first pole. There is one more behind it.'],
  ['tomek','It is only wood. I looked at {his} legs, all four are fine.'],
  ['hanneke','{Fence}. Last year {inhere} it was {lastyear}. Today it was one, and it was wide.'],
  ['hanneke','{Fence}. The front pole or the back one? Ask yourself before you ask me.'],
  ['hanneke','{Fence}. Tomorrow I pull one apart at home, until you ride to the back pole.'],
  ['hanneke','{Fence}. After it you rode on as if nothing had happened. Keep that.'],
  ['hanneke','I saw {fence}. I also saw {best}. Write both of them down.'],
  ['hanneke','{Fence}. One. I have had weeks in which I would have been glad of one.'],
  ['tomek','There’s a bit of white paint on {his} boot. That’s all that happened.'],
  ['tomek','{He} landed and pulled a face. I know that face. It’s not about the leg.']],
 upright:[
  ['hanneke','{Fence}. An upright wants patience, and you had none with you.'],
  ['hanneke','{Fence}. One. Everything else stayed where they had put it.'],
  ['tomek','{He} heard it too. One ear went back once more.'],
  ['hanneke','{Fence}. At home I put up ten of those. You choose the morning.'],
  ['hanneke','{Fence}. Show me with your hand where you took off.'],
  ['hanneke','{Fence}. Tonight you look at it from the side, when nobody is there.'],
  ['tomek','One pole. The man has put it back already, and {he} is thinking about hay.'],
  ['hanneke','{Fence}. You came there from number {prev}, and you were looking at the one after it.'],
  ['hanneke','{Fence}. You rode it as if it had a back pole. It has none.'],
  ['hanneke','One down, {fence}. Get down, walk {him}, and then tell me about {best}.'],
  ['hanneke','{Fence}. If it falls again tomorrow, it is a habit. Today it is a pole.'],
  ['hanneke','{Fence}. Behind it everything was right again. Most people have a second one.'],
  ['hanneke','{Fence}. Last year {inhere} it was {lastyear}. I have both lists.'],
  ['tomek','I heard it and shut my eyes. When I looked, {he} was over the next one.'],
  ['tomek','I’ve felt both front legs. Nothing. {He} hardly noticed it.'],
  ['tomek','{He} touched it like that.',see('Tomek taps the rail with one finger. You can hardly hear it.')]],
 wet:[
  ['tomek','Now {he} has one clean foot.'],
  ['hanneke','A foot in the water. It is ten centimetres deep and costs as much as a wall.']],
 rails:[
  ['hanneke','{Rails} down. I do not ask about the second. I ask what came before it.'],
  ['hanneke','{Rails} down. The first was {fence}. We begin there.'],
  ['hanneke','{Rails} down out of {count}. Loosen the girth, and then tell me which one you heard.'],
  ['hanneke','{Rails} down. Last year {inhere} it was {lastyear}.'],
  ['tomek','I’ve felt all four legs. Nothing. So it’s only poles.'],
  ['hanneke','{Rails} down. On Thursday we jump one metre, and only one metre.'],
  ['hanneke','{Rails} down. When you came to the second you were still at the first.'],
  ['hanneke','{Rails} down, and {best} as it stands in the book. You did both.'],
  ['hanneke','{Rails} down. Put {him} away first. Then we sit on the trunk and go through it.'],
  ['hanneke','{Rails} down. Water, hay, sleep. I mean both of you.'],
  ['hanneke','{Rails} down. At home we ride only the first line, until it is boring.'],
  ['tomek','{He} stands on all four and eats. So nothing hurts.'],
  ['tomek','I’ve put cold water on the front ones. {He} didn’t ask for it. {He} likes it anyway.'],
  ['tomek','{He} doesn’t know the number. {He} only knows that you patted {him} less.'],
  ['tomek','{Rails} poles. The men were quick, they’re all back up. Come, I’ve got tea.']],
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
