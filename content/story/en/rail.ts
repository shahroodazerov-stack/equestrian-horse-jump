import type {Rail} from '../rail'
// What is said at the rail in the first minute after a round. Only about what
// everybody has just seen, and after half of the rounds nothing at all.
export const rail:Rail={
 firstwin:[
  ['hanneke','Ja, okay. That is a win. Get down and loosen the girth.'],
  ['tomek','That’s the first one. I need the good headcollar for the prize-giving, it’s in the lorry.'],
  ['hanneke','You won. Stay on, they want you back in the ring for the ribbon.']],
 winclose:[
  ['hanneke','{Gap} in front of {who}. Too close. Ja, okay, it is a win.'],
  ['hanneke','{Gap}. Go and shake hands with {who}.'],
  ['tomek','{Gap}. I had to ask the steward if it was you or {who}.'],
  ['tomek','I thought {who} had it until they said {gap} over the speaker.'],
  ['hanneke','You won by {gap}. I would like more than that next time.']],
 win:[
  ['hanneke','Ja, okay, {gap} in front.'],
  ['hanneke','You won. Keep {him} walking and leave the rug on until the prize-giving.'],
  ['hanneke','You won, but {he} had to get you out of it at {saved}.'],
  ['hanneke','I want them all like {best}.'],
  ['tomek','I’ll get the white boots for the prize-giving.'],
  ['tomek','Won, good. They pay that in six weeks if we’re lucky, so don’t buy anything.'],
  ['tomek','Two people asked me what I feed {him}. Hay and oats. What do they think.']],
 near:[
  ['hanneke','{Gap} behind {who}. That is one turn. Watch the video tonight and tell me which.'],
  ['hanneke','{Gap}. No. You cannot give {who} that.'],
  ['hanneke','{Gap} too slow. Tuesday we do turns, poles on the ground, all morning.'],
  ['tomek','{Gap} behind {who}, and I had the white boots out already.'],
  ['tomek','They said {gap}, and I thought you had it.']],
 placed:[
  ['hanneke','{Gap} behind {who}. Watch the video and count your strides in the turns.'],
  ['hanneke','Stay on. Prize-giving first, then you walk {him}.'],
  ['hanneke','{Best} was the best of them.'],
  ['tomek','A ribbon for the lorry door, I still have two pins.'],
  ['tomek','They want you back in for the prize-giving, I’ll brush {him} quickly.']],
 againfirst:[
  ['hanneke','Your first clear at {tall}. We talk later. Turn inside from {from} to {to}.'],
  ['tomek','First time clear at {tall}. I’ve got {him}, go and look at the turn from {from} to {to}.'],
  ['hanneke','Okay, first clear at {tall}, now {few} fences.']],
 again:[
  ['hanneke','Clear. {Nums} stay up. Turn inside from {from} to {to}.'],
  ['hanneke','Okay. Inside from {from} to {to}, and sit up before {to}. The rest you ride as before.'],
  ['hanneke','From {from} to {to} they all go round the outside. You turn in front of it, there is room.'],
  ['hanneke','First fence is number {n1}. Pick up the canter before you cross the line.'],
  ['hanneke','You had {left} over, so you can go faster than that.'],
  ['hanneke','You were wrong at {saved}. There is no time for that in the jump-off.'],
  ['hanneke','Clear. {Best} was right. Ride the jump-off in that canter.'],
  ['tomek','Stay on, it won’t be long, and I’ll get {him} some water.'],
  ['tomek','I’ve put the girth up one hole. The rug stays on till they call you.'],
  ['tomek','Same boots for the jump-off? Fine.']],
 onward:[
  ['hanneke','You ride again, so get off and drink something now.'],
  ['tomek','I’ll keep {him} walking till the second round.']],
 clearfirst:[
  ['hanneke','That was the first clear at {tall}.'],
  ['tomek','Clear at {tall}. You haven’t had that before. I’ll put it in the book.']],
 clear:[
  ['hanneke','Ja, okay.'],
  ['hanneke','Clear, but {gap} behind {who}, so next we look at the turns.'],
  ['hanneke','Clear with {left} over. You can ride more forward than that.'],
  ['hanneke','Clear. You were wrong at {saved}. {He} got you out of it.'],
  ['hanneke','{He} had a look at {fright}, put your leg on earlier there.'],
  ['hanneke','Take your stirrups up one hole, you lost one at {lost}.'],
  ['hanneke','That is the {row} clear in a row.'],
  ['hanneke','Clear. Last year {inhere} it was {lastyear}.'],
  ['hanneke','Clear. This coffee is terrible. Walk {him}.'],
  ['hanneke','Clear. {Best}, that’s how I want it.'],
  ['tomek','Clear, good. I’ll take {him} to the wash bay before there’s a queue.'],
  ['tomek','Good. Walk {him} ten minutes, I still have to muck out.'],
  ['tomek','Clear. They’ve blocked the lorry in again, two trailers right behind us.'],
  ['tomek','Good. The man next to us pays fourteen for a bale of hay.'],
  ['tomek','Clear. Legs feel fine. You’ve got sand in your ear.']],
 off:[
  ['hanneke','Sit up one stride earlier at {fence} in the jump-off.'],
  ['hanneke','One down, {fence}. Tuesday we ride it at speed until it stays up.'],
  ['hanneke','{Fence}. No. You were quick, but you have to jump it as well.'],
  ['tomek','I was at the gate and heard {fence} go.'],
  ['tomek','One pole. Legs are okay. Come, {he} needs to walk.']],
 last:[
  ['hanneke','The last one. You ride to the finish before you have jumped it.'],
  ['hanneke','The last, for the {lasts} time in twelve weeks. We have to do something about that.'],
  ['hanneke','The last fence. Stay sitting there until {he} has landed.'],
  ['tomek','The last one, and I already had the rug in my hand.'],
  ['tomek','Only the last. The woman next to me said a word I won’t repeat.']],
 first:[
  ['hanneke','Number 1. Jump one more in the warm-up next time.'],
  ['tomek','Number 1, and then it was fine. Was the warm-up too short?'],
  ['hanneke','Number 1 again, so next time we warm up ten minutes longer.']],
 combination:[
  ['hanneke','{Fence} down. Tuesday we do combinations, low ones.'],
  ['hanneke','{Fence}. Keep your leg on all the way through.'],
  ['hanneke','{Fence}. How many strides did you walk before it, and how many did you ride?'],
  ['tomek','{Fence}. I’ll have a look at {his} boots, they get cut in there.']],
 oxer:[
  ['hanneke','{Fence}. You need more canter for an oxer. You know this.'],
  ['hanneke','{Fence} down, the others were okay.'],
  ['hanneke','{Fence}. Look on the video how you ride away from {prev}.'],
  ['hanneke','{Fence}. Last year {inhere} it was {lastyear}.'],
  ['hanneke','{Fence}. We build that one at home, low and wide.'],
  ['hanneke','Ride to {fence} in the same canter as to {best}, please.'],
  ['tomek','{Fence}, and I checked the legs, they’re fine.'],
  ['tomek','Four faults. There’s paint on {his} boot, I’ll wash it off.']],
 upright:[
  ['hanneke','Sit up and wait at {fence}.'],
  ['hanneke','{Fence}. They have flat cups here. It is still four faults.'],
  ['hanneke','{Fence} down. Tuesday we do uprights, ten of them.'],
  ['hanneke','{Fence}. After {prev} you have to shorten straight away.'],
  ['hanneke','{Fence}. Last year {inhere} it was {lastyear}.'],
  ['hanneke','One down, {fence}, but {best} was good.'],
  ['tomek','Just the one, and I’ll put {him} in the ice boots.'],
  ['tomek','Four faults at {fence}, I’ll hose the front legs.'],
  ['tomek','One pole. Did you eat today? There’s soup at the lorry.']],
 wet:[
  ['hanneke','A foot in the water is four faults, so ride at it more forward.'],
  ['hanneke','In the water. I put the blue tarpaulin out on Tuesday.'],
  ['tomek','{He} landed on the tape and the boots are soaked.']],
 rails:[
  ['hanneke','{Rails} down. The first was {fence}. We start there on Tuesday.'],
  ['hanneke','{Rails} down. When one falls you have to sit up and start again.'],
  ['hanneke','{Rails} down. Last year {inhere} it was {lastyear}.'],
  ['hanneke','{Rails} down out of {count}. No. Thursday we jump one metre.'],
  ['hanneke','{Rails} down. The ground is rubbish. They all have to ride on it.'],
  ['tomek','{Rails} poles. I felt all four legs, nothing there.'],
  ['tomek','{Rails} down. Give me {him}. You go and eat something.'],
  ['tomek','{Rails} down. {He} gets the ice boots and a quiet evening.']],
 tired:[
  ['tomek','{He}’s tired, you can see it in {his} neck.'],
  ['hanneke','That horse is tired. I don’t want to talk about the {rails} rails.'],
  ['hanneke','{He} was tired when you got on and I don’t like that.'],
  ['tomek','{He}’s empty. Put {him} in the field next week, please.']],
 clock:[
  ['hanneke','Time faults. Nothing down and still faults, that is stupid.'],
  ['hanneke','Too slow. More canter after you land, everywhere.'],
  ['tomek','I saw the clock run out on you.']],
 stop:[
  ['hanneke','{Fence}. More leg, five strides out. The second time you did it.'],
  ['hanneke','{Fence}. Was that you or {him}? I could not see it from here.'],
  ['hanneke','{Fence}. This week we jump ten of those, small.'],
  ['tomek','I’ll check {his} feet tonight after that stop at {fence}.'],
  ['tomek','I saw the stop. {He} isn’t lame, I watched {him} walk out.']],
 stopwater:[
  ['hanneke','The water. Look over it to the next fence, and leg on. Tuesday I put the tray out.'],
  ['tomek','Stopped at the water. I’ll leave a hose running in the yard, maybe it helps.'],
  ['hanneke','Water. {He} needs to see a small one every day.']],
 out:[
  ['hanneke','{Fence}. Out. Tuesday we jump that at sixty centimetres.'],
  ['hanneke','Go to the warm-up ring now and jump two small ones. {He} should not finish on that.'],
  ['tomek','Give me {him}. I’ll look at the legs and the back.'],
  ['tomek','Out at {fence}. We’ve still got to pay for the box till Sunday.']],
 fell:[
  ['tomek','Are you okay? Sit down, I’ve got {him}, {he}’s fine.'],
  ['hanneke','Stay there. The doctor looks at you before you ride again, that is the rule.'],
  ['tomek','I’ve got {him}, nothing on the legs. That helmet goes in the bin, buy a new one.'],
  ['hanneke','Did you hit your head, honestly? I can talk to the steward.']],
 retired:[
  ['hanneke','Okay. It was right to stop there.'],
  ['tomek','Good. {He}’d had enough.'],
  ['hanneke','Fine. We look for it at home.']],
 many:[
  ['hanneke','No. That was bad. Walk {him} and we talk tonight.'],
  ['hanneke','Too many to write down, so Thursday we jump one metre.'],
  ['tomek','Give me {him}. Get a coffee, but from the one by the office.'],
  ['tomek','I trotted {him} up and {he} isn’t lame.']],
 land:[
  ['tomek','{He}’s filthy. Twenty minutes walking, then ice on all four.'],
  ['tomek','The vet’s over there. Heart rate first, then you can have your coffee.'],
  ['hanneke','Get off and loosen everything. Water on the neck, scrape it off, and again.'],
  ['hanneke','I only saw three fences from here. How was the rest?']],
 wrong:[
  ['hanneke','Wrong fence. From now on you walk the course twice.'],
  ['tomek','Wrong one. They rang twice before you heard it.']],
 slow:[
  ['hanneke','You were over the time limit, so ride forward.'],
  ['tomek','That was the time limit, I thought the clock was broken.']],
 landstop:[
  ['hanneke','{Fence}. Out there you need the leg earlier, {he} sees it late.'],
  ['tomek','{He} stopped at {fence}, but there are no cuts.']],
 other:[
  ['hanneke','Okay. We talk tonight.'],
  ['tomek','I’ll take {him}.']],
 // Cold, she brings up the tired horse when nobody has asked, and he says what he has to.
 grudge:[
  ['hanneke','Clear. {Onthe} {thathorse} was tired and you rode {thathim} {inthat}. I still think about that.'],
  ['hanneke','Okay. {Inthat} you should have left {thathorse} in the stable.'],
  ['hanneke','Clear, yes. I am still angry about {thathorse} {inthat}.']],
 tomekcold:[
  ['tomek','No heat in the legs, boots are off.'],
  ['tomek','{He} drank well and the rug is on.'],
  ['tomek','You go, I’ll do {him}.'],
  ['tomek','Legs okay. I’m in the lorry if there’s anything.']],
 // The three, when it was close and they were in the class.
 luanayou:[
  ['luana','{Gap}. I hate you. Have you got a spare pair of gloves?'],
  ['luana','{Gap}, seriously? That was my class.'],
  ['luana','{Gap}, that’s one tight turn.'],
  ['luana','Fine. {Gap}. You’re buying the coffee.'],
  ['luana','{Gap}. I had the better line, ask anybody.'],
  ['luana','{Gap}. My stirrup was too long, I said it before I went in.']],
 luanathey:[
  ['luana','{Gap}. Thank you, thank you.'],
  ['luana','{Gap} faster than you, I’ve put it in the group already.'],
  ['luana','I was {gap} quicker, I asked the timekeeper.'],
  ['luana','{Gap}. Want me to show you the turn? I’m free tonight.'],
  ['luana','I’m ringing my mother, she’ll love that {gap}.'],
  ['luana','{Gap}. You were really slow to the last, I had time to eat something.']],
 halvardyou:[
  ['halvard','{Gap}. Well ridden.'],
  ['halvard','Yes. {Gap}. Good.'],
  ['halvard','{Gap}. Mine was a bit flat today.'],
  ['halvard','Good round, I have to see to my horse now.'],
  ['halvard','{Gap}. I should have turned inside.'],
  ['halvard','{Gap}. I have to ring home now, my daughter bet on you.'],
  ['halvard','I heard them clap for you from the lorry park and stopped polishing my boots.'],
  ['halvard','{Gap}. Mine gets a week in the field, he has earned it.']],
 halvardthey:[
  ['halvard','{Gap}. You lose it after the landing. Most people do.'],
  ['halvard','{Gap}. I’d put {him} in a sharper bit for the jump-off, if you want to try it.'],
  ['halvard','That was close, {gap}. Come by the lorry later, we’re making waffles.'],
  ['halvard','{Gap}. Take a pull before the last one next time, you have the time.'],
  ['halvard','{Gap}. {He} looked a bit stiff on the left rein. Is {he}?'],
  ['halvard','{Gap}. I was sure you had it when I came out.'],
  ['halvard','{Gap}. I lost a class by less than that at home, and it still bothers me.'],
  ['halvard','{Gap}. That apple is for {him}, because {he} did nothing wrong.']],
 valentinyou:[
  ['valentin','{Gap}. What would you want for {horse}?'],
  ['valentin','{Gap}. I will ask them to check the time.'],
  ['valentin','You were in my way in the warm-up, by the way.'],
  ['valentin','{Gap}. Your groom is good. I’d like to know what he gets.'],
  ['valentin','Somebody has parked behind my lorry. Is that you?']],
 valentinthey:[
  ['valentin','{Gap}. It was a good class.'],
  ['valentin','{Gap}. We have a table tonight. It is paid for, so come if you like.'],
  ['valentin','{Gap}. You crossed in front of me in the warm-up. I have told the steward.'],
  ['valentin','{Gap}. If {horse} is ever for sale, ring me first.'],
  ['valentin','{Gap}. Please ask your groom to move his wheelbarrow.']],
 overwin:[
  ['hanneke','You won one, okay. Monday {he} has off. Tuesday at eight.'],
  ['tomek','I’ve packed. The gearbox makes that noise again, just so you know.'],
  ['tomek','Everything’s in, let’s go before they all go.'],
  ['tomek','The office says the prize money comes by bank, they didn’t say when.'],
  ['hanneke','Good show. Write down what was wrong while you still know it.']],
 overgood:[
  ['hanneke','{Clears} clear out of {rides} this weekend.'],
  ['tomek','Legs are cold and {he}’s eating, so we can go in half an hour.'],
  ['hanneke','{Clears} of {rides} clear, and Tuesday we do the others.'],
  ['tomek','They keep the deposit if the boxes aren’t swept, so give me ten minutes.'],
  ['tomek','Football’s on the radio at six. Can we go?']],
 overbad:[
  ['hanneke','Nothing clear. Monday off, then poles on the ground all week.'],
  ['tomek','Loaded. Legs are fine, all four.'],
  ['tomek','I’ll drive first, you look terrible.'],
  ['tomek','The toll on the way back only takes coins. Have you got any?'],
  ['hanneke','No clear round. Thursday one metre, and I mean one metre.']]
}
