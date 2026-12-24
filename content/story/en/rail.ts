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
  ['tomek','I thought {who} had it. {Gap}, they said over the speaker.'],
  ['hanneke','You won by {gap}. I would like more than that next time.']],
 win:[
  ['hanneke','Ja, okay. {Gap} in front.'],
  ['hanneke','You won. Keep {him} walking and leave the rug on until the prize-giving.'],
  ['hanneke','You won, and {saved} was still wrong. {He} got you out of it.'],
  ['hanneke','{Best} was the good one. I want them all like that.'],
  ['tomek','I’ll get the white boots for the prize-giving. Don’t let {him} eat the ribbon.'],
  ['tomek','Won, good. They pay that in six weeks if we’re lucky, so don’t buy anything.'],
  ['tomek','Two people asked me what I feed {him}. Hay and oats. What do they think.']],
 near:[
  ['hanneke','{Gap} behind {who}. That is one turn. Watch the video tonight and tell me which.'],
  ['hanneke','{Gap}. No. You cannot give {who} that.'],
  ['hanneke','{Gap} too slow. Tuesday we do turns, poles on the ground, all morning.'],
  ['tomek','{Gap} behind {who}. I had the white boots out already.'],
  ['tomek','{Gap}, they said. I thought you had it.']],
 placed:[
  ['hanneke','{Gap} behind {who}. Watch the video and count your strides in the turns.'],
  ['hanneke','Stay on. Prize-giving first, then you walk {him}.'],
  ['hanneke','{Best} was good. The rest was okay.'],
  ['tomek','A ribbon and a bit of money. That pays the diesel.'],
  ['tomek','They want you back in for the prize-giving. I’ll brush {him} quickly.']],
 againfirst:[
  ['hanneke','Your first clear at {tall}. We talk later. Turn inside from {from} to {to}.'],
  ['tomek','You haven’t been clear at {tall} before. I’ve got {him}, go and look at the turn from {from} to {to}.'],
  ['hanneke','First clear at {tall}, okay. Now {few} fences.']],
 again:[
  ['hanneke','Clear. {Nums} stay up. Turn inside from {from} to {to}.'],
  ['hanneke','Okay. Inside from {from} to {to}, and sit up before {to}. The rest you ride as before.'],
  ['hanneke','From {from} to {to} they all go round the outside. You turn in front of it, there is room.'],
  ['hanneke','First fence is number {n1}. Pick up the canter before you cross the line.'],
  ['hanneke','You had {left} over. So you can go faster than that.'],
  ['hanneke','You were wrong at {saved}. There is no time for that in the jump-off.'],
  ['hanneke','Clear. {Best} was right. Ride the jump-off in that canter.'],
  ['tomek','Stay on, it won’t be long. I’ll get {him} some water.'],
  ['tomek','I’ve put the girth up one hole. The rug stays on till they call you.'],
  ['tomek','Same boots for the jump-off? Fine.']],
 onward:[
  ['hanneke','There is a second round. Get off and drink something.'],
  ['tomek','Second round is after the break. I’ll keep {him} walking.']],
 clearfirst:[
  ['hanneke','First clear at {tall}. Ja, okay.'],
  ['tomek','Clear at {tall}. You haven’t had that before. I’ll put it in the book.']],
 clear:[
  ['hanneke','Ja, okay.'],
  ['hanneke','Clear, but {gap} behind {who}. Next we look at the turns.'],
  ['hanneke','Clear with {left} over. You can ride more forward than that.'],
  ['hanneke','Clear. You were wrong at {saved}. {He} got you out of it.'],
  ['hanneke','{He} had a look at {fright}. Leg on there, and earlier.'],
  ['hanneke','You lost a stirrup at {lost}. Take them up one hole.'],
  ['hanneke','That is the {row} clear in a row. Okay.'],
  ['hanneke','Clear. Last year {inhere} it was {lastyear}.'],
  ['hanneke','Clear. This coffee is terrible. Walk {him}.'],
  ['hanneke','Clear. {Best} was very nice.'],
  ['tomek','Clear, good. I’ll take {him} to the wash bay before there’s a queue.'],
  ['tomek','Good. Walk {him} ten minutes, I still have to muck out.'],
  ['tomek','Clear. They’ve blocked the lorry in again, two trailers right behind us.'],
  ['tomek','Good. The man next to us pays fourteen for a bale of hay. Fourteen.'],
  ['tomek','Clear. Legs feel fine. You’ve got sand in your ear.']],
 off:[
  ['hanneke','{Fence} in the jump-off. Sit up one stride earlier there.'],
  ['hanneke','One down, {fence}. Tuesday we ride it at speed until it stays up.'],
  ['hanneke','{Fence}. No. You were quick, but you have to jump it as well.'],
  ['tomek','{Fence}. I heard it from the gate.'],
  ['tomek','One pole. Legs are okay. Come, {he} needs to walk.']],
 last:[
  ['hanneke','The last one. You ride to the finish before you have jumped it. No.'],
  ['hanneke','The last, for the {lasts} time in twelve weeks. We have to do something about that.'],
  ['hanneke','The last fence. Stay sitting there until {he} has landed.'],
  ['tomek','The last. I already had the rug in my hand.'],
  ['tomek','Only the last. The woman next to me said a word I won’t repeat.']],
 first:[
  ['hanneke','Number 1. Jump one more in the warm-up next time.'],
  ['tomek','Number 1, and then it was fine. Was the warm-up too short?'],
  ['hanneke','Number 1. You ride in and you are not awake yet. We begin earlier.']],
 combination:[
  ['hanneke','{Fence} down. Tuesday we do combinations, low ones.'],
  ['hanneke','{Fence}. Keep your leg on all the way through.'],
  ['hanneke','{Fence}. How many strides did you walk before it, and how many did you ride?'],
  ['tomek','{Fence}. I’ll have a look at {his} boots, they get cut in there.']],
 oxer:[
  ['hanneke','{Fence}. You need more canter for an oxer. You know this.'],
  ['hanneke','{Fence} down. The others were okay.'],
  ['hanneke','{Fence}. Look on the video how you ride away from {prev}.'],
  ['hanneke','{Fence}. Last year {inhere} it was {lastyear}.'],
  ['hanneke','{Fence}. We build that one at home, low and wide.'],
  ['hanneke','{Fence} was bad and {best} was good. Same canter for both, please.'],
  ['tomek','{Fence}. Legs are fine, I checked.'],
  ['tomek','Four faults. There’s paint on {his} boot, I’ll wash it off.']],
 upright:[
  ['hanneke','{Fence}. Sit up and wait there.'],
  ['hanneke','{Fence}. They have flat cups here. It is still four faults.'],
  ['hanneke','{Fence} down. Tuesday we do uprights, ten of them.'],
  ['hanneke','{Fence}. After {prev} you have to shorten straight away.'],
  ['hanneke','{Fence}. Last year {inhere} it was {lastyear}.'],
  ['hanneke','One down, {fence}. {Best} was good.'],
  ['tomek','Just the one. Do you want {him} in the ice boots?'],
  ['tomek','{Fence}, four faults. I’ll hose the front legs.'],
  ['tomek','One pole. Did you eat today? There’s soup at the lorry.']],
 wet:[
  ['hanneke','A foot in the water, four faults. Ride at it more forward.'],
  ['hanneke','In the water. I put the blue tarpaulin out on Tuesday.'],
  ['tomek','{He} landed on the tape, I saw it. The boots are soaked.']],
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
  ['tomek','{He}’s tired. You can see it in {his} neck.'],
  ['hanneke','That horse is tired. I don’t want to talk about the {rails} rails.'],
  ['hanneke','{He} was tired when you got on. I don’t like it.'],
  ['tomek','{He}’s empty. Put {him} in the field next week, please.']],
 clock:[
  ['hanneke','Time faults. Nothing down and still faults, that is stupid.'],
  ['hanneke','Too slow. More canter after you land, everywhere.'],
  ['tomek','Time faults. I saw the clock run out.']],
 stop:[
  ['hanneke','{Fence}. More leg, five strides out. The second time you did it.'],
  ['hanneke','{Fence}. Was that you or {him}? I could not see it from here.'],
  ['hanneke','{Fence}. This week we jump ten of those, small.'],
  ['tomek','{He} stopped at {fence}. I’ll check {his} feet tonight.'],
  ['tomek','I saw the stop. {He} isn’t lame, I watched {him} walk out.']],
 stopwater:[
  ['hanneke','The water. Look over it to the next fence, and leg on. Tuesday I put the tray out.'],
  ['tomek','Stopped at the water. I’ll leave a hose running in the yard, maybe it helps.'],
  ['hanneke','Water. {He} needs to see a lot more of it, small and every day.']],
 out:[
  ['hanneke','{Fence}. Out. Tuesday we jump that at sixty centimetres.'],
  ['hanneke','Go to the warm-up ring now and jump two small ones. {He} should not finish on that.'],
  ['tomek','Give me {him}. I’ll look at the legs and the back.'],
  ['tomek','Out at {fence}. We’ve still got to pay for the box till Sunday.']],
 fell:[
  ['tomek','Are you okay? Sit down. I’ve got {him}, {he}’s fine.'],
  ['hanneke','Stay there. The doctor looks at you before you ride again, that is the rule.'],
  ['tomek','I’ve got {him}, nothing on the legs. That helmet goes in the bin, buy a new one.'],
  ['hanneke','Did you hit your head? Tell me the truth. Then I talk to the steward.']],
 retired:[
  ['hanneke','Okay. It was right to stop there.'],
  ['tomek','Good. {He}’d had enough.'],
  ['hanneke','Fine. We look for it at home.']],
 many:[
  ['hanneke','No. That was bad. Walk {him} and we talk tonight.'],
  ['hanneke','I stopped writing them down. Thursday one metre.'],
  ['tomek','Give me {him}. Get a coffee, but from the one by the office.'],
  ['tomek','{He} isn’t lame, I looked. I don’t know what that was.']],
 land:[
  ['tomek','{He}’s filthy. Twenty minutes walking, then ice on all four.'],
  ['tomek','The vet’s over there. Heart rate first, then you can have your coffee.'],
  ['hanneke','Get off and loosen everything. Water on the neck, scrape it off, and again.'],
  ['hanneke','I only saw three fences from here. How was the rest?']],
 wrong:[
  ['hanneke','Wrong fence. From now on you walk the course twice.'],
  ['tomek','Wrong one. They rang twice before you heard it.']],
 slow:[
  ['hanneke','Over the time limit. You have to ride forward.'],
  ['tomek','That was the time limit. I thought the clock was broken.']],
 landstop:[
  ['hanneke','{Fence}. Out there you need the leg earlier, {he} sees it late.'],
  ['tomek','{He} stopped at {fence}. No cuts, I looked.']],
 other:[
  ['hanneke','Okay. We talk tonight.'],
  ['tomek','I’ll take {him}.']],
 // Cold, she brings up the tired horse when nobody has asked, and he says what he has to.
 grudge:[
  ['hanneke','Clear. {Onthe} {thathorse} was tired and you rode {thathim} {inthat}. I have not forgotten it.'],
  ['hanneke','Okay. {Inthat} you should have left {thathorse} in the stable.'],
  ['hanneke','Clear, yes. I am still angry about {thathorse} {inthat}.']],
 tomekcold:[
  ['tomek','No heat in the legs. Boots are off.'],
  ['tomek','{He} drank. The rug is on.'],
  ['tomek','I’ll do {him}. You go.'],
  ['tomek','Legs okay. I’m in the lorry if there’s anything.']],
 // The three, when it was close and they were in the class.
 luanayou:[
  ['luana','{Gap}. I hate you. Have you got a spare pair of gloves?'],
  ['luana','{Gap}, seriously? That was my class.'],
  ['luana','Next time you go before me, and then we’ll see. {Gap} is nothing.'],
  ['luana','Fine. {Gap}. You’re buying the coffee.'],
  ['luana','{Gap}. I had the better line, ask anybody.'],
  ['luana','{Gap}. My stirrup was too long, I said it before I went in.']],
 luanathey:[
  ['luana','{Gap}. Thank you, thank you.'],
  ['luana','{Gap} faster than you. I’ve put it in the group already.'],
  ['luana','What was your time again? No, I know. {Gap}.'],
  ['luana','{Gap}. Want me to show you the turn? I’m free tonight.'],
  ['luana','I’m ringing my mother. {Gap}, she’ll love that.'],
  ['luana','{Gap}. You were really slow to the last, I had time to eat something.']],
 halvardyou:[
  ['halvard','{Gap}. Well ridden.'],
  ['halvard','Yes. {Gap}. Good.'],
  ['halvard','{Gap}. Mine was a bit flat today.'],
  ['halvard','Good round. I have to see to my horse.'],
  ['halvard','{Gap}. I should have turned inside.']],
 halvardthey:[
  ['halvard','{Gap}. You lose it after the landing. Most people do.'],
  ['halvard','{Gap}. I’d put {him} in a sharper bit for the jump-off. Just an idea.'],
  ['halvard','That was close, {gap}. Come by the lorry later, we’re making waffles.'],
  ['halvard','{Gap}. Take a pull before the last one next time, you have the time.'],
  ['halvard','{Gap}. {He} looked a bit stiff on the left rein. Is {he}?']],
 valentinyou:[
  ['valentin','{Gap}. Congratulations. What would you want for {horse}?'],
  ['valentin','{Gap}. I will ask them to check the time.'],
  ['valentin','Congratulations. You were in my way in the warm-up, by the way.'],
  ['valentin','{Gap}. Your groom is good. What do you pay him?'],
  ['valentin','Well done. Somebody has parked behind my lorry. Is that you?']],
 valentinthey:[
  ['valentin','{Gap}. It was a good class.'],
  ['valentin','{Gap}. We have a table tonight. It is paid for, so come if you like.'],
  ['valentin','{Gap}. You crossed in front of me in the warm-up. I have told the steward.'],
  ['valentin','{Gap}. If {horse} is ever for sale, ring me first.'],
  ['valentin','{Gap}. Please ask your groom to move his wheelbarrow.']],
 overwin:[
  ['hanneke','You won one, okay. Monday {he} has off. Tuesday at eight.'],
  ['tomek','I’ve packed. The gearbox makes that noise again, just so you know.'],
  ['tomek','Everything’s in. Let’s go now, before they all go.'],
  ['tomek','Prize money goes to the account. They didn’t say when.'],
  ['hanneke','Good show. Write down what was wrong while you still know it.']],
 overgood:[
  ['hanneke','{Clears} clear out of {rides}. Okay.'],
  ['tomek','Legs are cold and {he}’s eating. We can go in half an hour.'],
  ['hanneke','{Clears} of {rides} clear. Tuesday we do the others.'],
  ['tomek','They want the boxes swept or they keep the deposit. Give me ten minutes.'],
  ['tomek','Football’s on the radio at six. Can we go?']],
 overbad:[
  ['hanneke','Nothing clear. Monday off, then poles on the ground all week.'],
  ['tomek','Loaded. Legs are fine, all four.'],
  ['tomek','I’ll drive first. You look terrible.'],
  ['tomek','The toll on the way back only takes coins. Have you got any?'],
  ['hanneke','No clear round. Thursday one metre, and I mean one metre.']]
}
