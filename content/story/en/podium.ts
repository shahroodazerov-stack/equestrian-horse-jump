import type {Stand} from '../podium'
// The loudspeaker knows names, times and margins and nothing else. What is seen
// is small. Whoever speaks has a reason to: they were second, it is their horse,
// they have kept the list from the first day.
export const podium:Stand={
 call:{
  maiden:[
   'The winner {inevent}, and for the first time in this place: {name}, with {horse}. {Time} seconds.',
   'First, in {time} seconds, a name that has not stood at the top of our list before: {name}, on {horse}.',
   'And first {inevent}: {horse}, ridden by {name}. It is their first win.',
   'For {nation}, and for the first time in first place: {name}, with {horse}.'],
  big:[
   'Ladies and gentlemen, the winner {inevent}: {name}, with {horse}.',
   'First {inevent}, by {gap}: {horse}, and {name}.',
   'The winner {inevent}, ahead of {who}: {name}, with {horse}.',
   'Ladies and gentlemen, the winner {inevent}, for {nation}: {name}, with {horse}.',
   'For {nation}, first {inevent}: {horse}, ridden by {name}. Second, for {whonation}: {who}.'],
  again:[
   'For the {nth} time the winner {inhere}: {name}, today with {horse}.',
   'First, and that for the {nth} time {inhere}: {name}, with {horse}.',
   'For {nation}, and for the {nth} time first {inhere}: {name}, with {horse}.'],
  only:[
   'The only round without a fault {inevent}: {name}, with {horse}.',
   'First, with no faults where everybody else had some: {horse}, ridden by {name}.',
   'For {nation}, the only clear round {inevent}: {horse}, and {name}.'],
  win:[
   'First: {name} and {horse}, in {time} seconds. The margin: {gap}.',
   'The winner, in {time} seconds: {name}, with {horse}. Second, {gap} behind: {who}.',
   'First {inevent}, by {gap}: {horse}, ridden by {name}.',
   '{Gap} ahead of {who}, in {time} seconds: {name}, with {horse}.',
   'First, with {fgap} fewer than {who}: {name}, on {horse}.',
   'The winner {inevent}: {horse}, with {name}.',
   'Out of {of} starters, first: {name}, with {horse}.',
   'The winner {inevent}, for {nation}: {name}, with {horse}.',
   'First {inevent}: {name}, for {nation}, with {horse}. Second, for {whonation}: {who}.',
   'For {nation}, in {time} seconds, first: {horse}, ridden by {name}.'],
  second:[
   'Second, in {time} seconds, {gap} behind {who}: {name}, with {horse}.',
   'In second place, {gap} behind: {horse}, ridden by {name}.',
   'Second {inevent}: {name}, on {horse}. The winner is {who}.',
   'Second out of {of}: {horse}, with {name}.',
   'Second {inevent}, for {nation}: {name}, with {horse}.',
   'Second, for {nation}, {gap} behind {who}, for {whonation}: {name}, on {horse}.'],
  third:[
   'Third, in {time} seconds: {name}, with {horse}.',
   'In third place, {gap} behind {who}: {horse}, ridden by {name}.',
   'Third {inevent}: {name}, on {horse}.',
   'Third out of {of}: {horse}, with {name}.',
   'Third {inevent}, for {nation}: {name}, with {horse}.',
   'For {nation}, in third place: {horse}, ridden by {name}.'],
  team1:['The winning team {inhere}. Riding for it, with {horse}: {name}.','First, with four riders and one total. One of the four, on {horse}: {name}.',
   'First in the Nations Trophy {inhere}: the team of {ofnation}. Riding for it, with {horse}: {name}.',
   'The Nations Trophy {inhere} goes to {nation}. One of the four, on {horse}: {name}.'],
  team2:['The team in second place {inhere}. Riding for it, with {horse}: {name}.',
   'Second in the Nations Trophy {inhere}: the team of {ofnation}. Riding for it, with {horse}: {name}.'],
  team3:['The team in third place {inhere}. Riding for it, with {horse}: {name}.',
   'Third in the Nations Trophy {inhere}: the team of {ofnation}. Riding for it, with {horse}: {name}.']
 },
 page:{
  // --- The first one ever. It comes once in a career. ------------------------------
  maiden:[
   ['Nobody has told you where to stand. The man with the ribbons moves you half a metre to the left, by the sleeve.','hanneke','{Count} rounds until today. For this one I will not need the book.','When you ride out, the man on the tractor is waiting with the engine off. He has taken his cap down.'],
   ['The rug is for a bigger horse. It hangs down to {horse}’s knees, and {he} stands in it as if it had been measured.','tomek','I’m leaving it on until we’re home. {He} isn’t cold. It’s for the people at the petrol station.','In the evening the rug hangs over the box door. {Horse} has pulled one corner of it inside.'],
   ['The loudspeaker says your name once more, for the people at the back. Tomek has stopped brushing.','hanneke','{Place}, in {month}: {was}. I have kept that list. This one goes on top of it.','She has written the date on it and nothing else.'],
   ['Somebody takes a photograph. You are looking at the ribbon in it, Hanneke at the legs, and {horse} has {his} eyes shut.','tomek','{He} thinks they clapped because {he} stood still for so long.','Tomek hums all the way to the stable. It’s always the same four notes.'],
   ['The clapping is over before you have got your glove off.','hanneke','Keep the start list. Ribbons go grey.','At night you find it in the pocket of your jacket, folded twice. You did not put it there.']],
  // --- The big ones ----------------------------------------------------------------
  aachen:[
   ['On the stands they wave white handkerchiefs, as they do here every year at the end. {Horse} thinks it’s for {him}.','tomek','I’ve told {him} it is.','One of the handkerchiefs is lying in the grass by the gate. In the lorry it hangs from the mirror.'],
   ['There is a wall here with the names of the winners. A man with a bucket is wiping the place where yours will go.','hanneke','For forty years I have walked past this wall. Hold my jacket.','She puts her hand flat on the stone, beside the wet patch, and takes it away again.']],
  big:[
   ['The anthem is longer than you thought. {Horse} stands through all of it and looks at one flag.','hanneke','I had a sentence ready. It is gone.','She remembers it at eleven at night, comes to your door, and then keeps it to herself.'],
   ['A cup, flowers, a rug, and a man with a microphone. You have two hands, and you are sitting on a horse.','tomek','Give me the flowers. Give me the cup. No. Keep the cup.','The flowers stand in a bucket outside the box. By morning there are only stalks.'],
   ['Hanneke is standing where she always stands. She has her hands in front of her, for once, and doesn’t know where to put them.','hanneke','Get down. I want to look at {him} before everybody else does.','At half past ten there is still a light on in the stable, and somebody is talking to {horse} in Dutch.'],
   ['For the lap of honour they turn down the lights in the {hall} and leave one on. {Horse} trots after it as if it were {his} own idea.','tomek','Twenty-two people have asked me what {he}’s called. I said it every time.','On the box door somebody has written “thank you” in chalk. It’s nobody’s writing that you know.']],
  team1:[
   ['The photographer wants all eight ears forward. It takes six minutes.','tomek','{He} is the only one of the four who stands still. The other grooms have noticed.'],
   ['Four riders and one cup. It goes along the line and comes back, and nobody wants to be the last to hold it.','hanneke','Eleven of these I rode myself. Nobody ever told me what to do with the left hand.']],
  team2:[['There are four of you and three rugs. {Horse} gets half of one.','tomek','Half’s enough. The other half is on a very nice mare.'],['The four of you stand so close together that the reins get mixed up.','hanneke','Second, with four. On your own you would have been annoyed. Look at yourselves.']],
  team3:[['Somebody has brought a small flag along. It’s passed from hand to hand, and {horse} looks at it carefully.','tomek','{He} doesn’t like the flag. {He} likes the three others. That’s how I’d do it too.'],['The four of you are given one bottle and no glasses.','hanneke','Third. The other countries that wanted to stand there are watching you from behind the rope.']],
  // --- Against somebody ------------------------------------------------------------
  luana:[
   ['Luana moves her horse up so close that the photographer has to take you both.','luana','If my father asks for the picture, I’ll cut off the left half.'],
   ['Luana is beside you in the line, and her horse is standing on your rug.','luana','That’s not me. That’s the horse. I’d have done it properly.'],
   ['Luana claps with one glove on. The other one is between her teeth.','luana','{Gap}. It’s on the glove already, so don’t say it.'],
   ['Luana looks at the ribbon on {horse}’s bridle and tilts her head.','luana','{You}–{they}. I’d like a recount. By somebody who likes me.']],
  halvard:[
   ['Halvard leans over and pulls the rug straight on {horse}’s left side, where you can’t see it.','halvard','There. Now it looks as if you did this every week.'],
   ['On the lap of honour Halvard could come up beside you. He stays behind.','halvard','I wanted to see {him} from the back once more. I’ve had practice today.'],
   ['Halvard shakes hands with you and then, on the neck, with {horse}.','halvard','{Gap}. My horse says that it was less. He can’t read the board.']],
  valentin:[
   ['Valentin’s horse hasn’t got a mark on it. {Horse} has hay in {his} tail.','valentin','This morning I would have offered less for {him}.'],
   ['Valentin folds his gloves into each other before he gives you his hand.','valentin','Congratulations. I should like to know what {he} is fed. In writing, if that is possible.'],
   ['Valentin stands so straight beside you that the photographer asks you to do the same.','valentin','I rode as well as I can. I would like that to be noted somewhere.']],
  behindluana:[
   ['Luana has a rug, a cup and flowers and no hand left for her plait. It has come undone.','luana','You clapped. I looked. I’ll be nice to you until Thursday.'],
   ['Luana looks at the board, then at you, then at the board again.','luana','Is it true? You’d tell me. Is it?']],
  behindhalvard:[
   ['Halvard holds his flowers in front of {horse} until {he} takes one.','halvard','{He} can have the rest. My wife says we’ve run out of vases.'],
   ['Halvard moves over half a step, so that you are in the middle of the picture.','halvard','I’ve got a few of these at home. Look up, or it’ll only be your hat.']],
  behindvalentin:[
   ['The loudspeaker names the horse, then the owner, then the rider. Valentin looks at his gloves.','valentin','You need not say that it was the horse. Somebody else will do that before six o’clock.'],
   ['Valentin reads what is written on the cup before he takes it.','valentin','I had them check the time, in case it was too kind to me. It was correct.']],
  owner:[
   ['Philippa comes across to you in the wrong shoes. She doesn’t hurry.','philippa','George would have asked you for the time. I’m asking whether {he} has had something to drink.'],
   ['They give the rug to Philippa, because the horse is hers. She holds it like somebody else’s child.','philippa','What does one do with this? No, don’t tell me. I’ll ask Tomek.'],
   ['Philippa makes a small tick beside {horse} on her list. Then she goes over it until it’s thick.','philippa','In thirty years George never wrote down one of these. I have looked.'],
   ['Philippa stands apart while they take the photograph. Somebody has to fetch her.','philippa','I’d rather have a copy. Two, please. One is for the box door.']],
  // --- What has come before --------------------------------------------------------
  back:[
   ['Tomek takes the rug from the man and puts it on {horse} himself.','tomek','In {month} {he} stood in the box and looked at the wall. Now {he} looks at the people again.'],
   ['{Horse} trots the lap of honour with a loose rein. Hanneke doesn’t look at the ribbon. She looks at the legs.','hanneke','In {month} I did not know whether we would stand here. I did not say it then.']],
  there:[
   ['On the lap of honour you come past the place where it ended the last time.','hanneke','{When} it was {was} {inhere}. Now they have both.'],
   ['The man at the gate looks at {horse}, then at his list, then at {horse} again.','tomek','He was here {when} as well. I said: yes, it’s the same one.']],
  hisfirst:[
   ['{Horse} has never stood in this line. {He} tries to see what the others are looking at.','tomek','It’s {his} first. I’ve said it into the left ear, that’s the good one.'],
   ['The ribbon goes on {horse}’s bridle for the first time. {He} squints at it and then lets it be.','hanneke','{Count} rounds with {him}. I had expected to wait longer.'],
   ['{Horse} walks out of the ring slowly and stops once, in the middle, to look round.','tomek','Tonight {he} gets a new page. I don’t start a new page for nothing.']],
  firstgp:[
   ['By the entrance hangs a board with the names of the winners. A man with a brush asks how you are spelt.','hanneke','Watch what he writes. For nine years I was “Boswinkle”.'],
   ['It’s your first Grand Prix, and the cup has a lid. Nobody can tell you what the lid is for.','tomek','For sugar. What else.']],
  third_:[
   ['The woman with the ribbons doesn’t look at her card this time.','hanneke','{Timeshere} {inhere}. They will start to build against you.'],
   ['The gate is open already. The man says he knows by now which way you turn.','tomek','{Inhere} I know where the good tap is. The others have to find that out first.']],
  tenth:[
   ['Tomek has brought a hammer.','tomek','That’s number {n}. The wall on the left is full. I’m starting on the right one.'],
   ['Hanneke has a pencil behind her ear and takes it down for one short line.','hanneke','Number {n}. I only say it because you do not count.']],
  old:[
   ['The loudspeaker reads out how old {horse} is. Then it reads it out again.','tomek','In the morning {he} needs a while until all four legs join in. I’m not telling anybody that today.'],
   ['The horse in second place dances. {Horse} rests a hind leg.','hanneke','{Years} years old, and {he} still asks me every morning whether it’s today.']],
  close:[
   ['The board shows both times, one above the other. People are still pointing at it.','hanneke','{Gap}. I would like to say that we planned it.'],
   ['The horses stand side by side, and neither of them knows how close it was.','tomek','{Who}’s groom came over to look at {horse}’s legs. There’s nothing to see. I let people look.']],
  // --- Second and third --------------------------------------------------------------
  firstplaced:[
   ['You have never stood in this line before. The horse next to you has, and shows {horse} how it’s done.','hanneke','Stand up straight. This is the first photograph. People keep those.'],
   ['The man with the ribbons asks how your name is spelt. He has only got it from hearing it.','tomek','I’ve put a nail in the box door. There’s room for more, I measured.']],
  bigplaced:[
   ['Somebody has written the numbers one to three on the ground in chalk. {Horse} stands on yours and wipes it out.','hanneke','{Pos}, {inhere}. I have been doing this for a long time, and I had to sit down.'],
   ['The flowers for the {pos} place are smaller. {Horse} finds that they taste the same.','tomek','{He} got an apple from a policeman. That has never happened to us before.'],
   ['The anthem is for {who}. {Horse} stands as still for it as if it were {his} own.','hanneke','Listen to it to the end. Then you know how long it is.']]
 },
 see:{
  sunday:[
   'The flowers are for you. {Horse} has had the first tulip before the photograph is taken.',
   'The mayor has {horse}’s name on a card and reads it out. Then he shakes hands with the card still in his hand.',
   'The rug is two sizes too big. When {horse} trots, it trots a little way behind.',
   'A child is allowed to hand you the cup, and doesn’t want to let go of it.',
   'The photographer lies down on the ground for the picture. {Horse} takes one step back, to give him room.',
   'The sponsor would like to stroke {horse} and asks first which end is the friendly one.',
   '{Horse} stands still for the whole of the anthem and sneezes at the end of it.',
   'The others let you go ahead into the lap of honour. {Horse} takes it for a start and asks where number one is.',
   'They have a cup for you and nowhere to put it. In the end it stands on the bonnet of the prize car, and you don’t get the car.'],
  win:[
   '~The prize is a bucket with a ribbon round it. {Horse} looks into it twice.',
   '~The rug is a size too big and has the name of a bank on it.',
   'A girl holds the ribbon up as high as she can. {Horse} puts {his} head down to her.',
   '~There is one photographer. He has a sausage in his hand and puts it in his jacket.',
   'The second horse bites the third. {Horse} looks the other way.',
   'The music starts too early, stops, and starts again.',
   '~The cup is so small that you can close your hand round it.',
   'You are asked to stand in a line. {Horse} stands across it, so that everybody can see {him}.',
   'In the third row somebody claps longer than the others, and stops when you look up.',
   'The ribbon won’t hold on the bridle. The woman ties a knot in it that nobody will ever undo.',
   'On the lap of honour {horse} looks for the last fence. They have already carried it out.',
   '~There is a voucher for a blacksmith two countries away. Everybody is very nice about it.',
   'The loudspeaker crackles just at your name. Somebody at the rail shouts it once more.',
   '^They roll out a carpet for the picture. {Horse} walks round it.',
   '^The man with the microphone asks {horse} how it was, and holds it out to {him}. It’s quiet for quite a while.',
   '^There are six people in the picture whom you have never seen. All of them know {horse}’s name.'],
  second:[
   'The rug for the second place is one size smaller. It fits.',
   'The photographer asks you to come in a little closer. Then he takes the winner alone.',
   '{Horse} tries the winner’s flowers while nobody is looking.',
   'You shake hands across two horses’ necks. {Horse} is offended by the other one’s rug.',
   'On the lap of honour you ride second. {Horse} doesn’t think that has been settled.',
   'The second ribbon is as big as the first. You have to stand close to see the difference.'],
  third:[
   '~There is one rug too few. {Horse} gets a pat on the neck from a man in a tie.',
   'The cup for the third place is about the size of an egg cup.',
   'You are at the end of the line, next to the loudspeaker. {Horse} hears the music with one ear only.',
   '~For the third place there is a bag of carrots. {Horse} looks at the winner’s cup and wouldn’t swap.',
   'You are the outermost in the picture. Of {horse} it shows the front half.']
 },
 line:{
  sunday:[
   ['hanneke','{Q} in the qualifier. I said nothing about it, because I wanted to see what you would do with it.'],
   ['hanneke','You may be pleased until the lorry is loaded.'],
   ['hanneke','{Fence}. Whatever you did there, do it again on Tuesday.'],
   ['hanneke','Say good evening to the men who carry the poles. You gave them nothing to do.'],
   ['tomek','{He} ate everything this morning, down to the wood. I’m only telling you now.'],
   ['tomek','Four legs. I’ve counted them. Everything else I’ll count tomorrow.'],
   ['tomek','{He} gets the big haynet tonight. {He} knows which one that is.'],
   ['tomek','I’ve watched it through the gate. The gate has a board missing, that’s my place.'],
   ['hanneke','{Of} started. I saw {of} ways to ride it, and one of them was mine.']],
  win:[
   ['hanneke','The round was good. The rest is arithmetic.'],
   ['hanneke','{Fence}. Whatever you did there, do it again on Tuesday.'],
   ['hanneke','Say thank you to the men who carry the poles. You gave them nothing to do.'],
   ['hanneke','That makes {wins} with {him}. I do not say it loudly, it makes people careless.'],
   ['hanneke','Last year {inhere} it was {lastyear}. I have brought the list, if you want to see it.'],
   ['tomek','{He} had the whole ring to {himself} and looked round for me. I was behind the tractor.'],
   ['tomek','{He}’ll miss the people tonight. I’ll leave the radio on for {him}.'],
   ['tomek','Hay, water, and nobody touches {him} until six. That’s what {he} wanted to win.'],
   ['tomek','The horse in the next box is asking. I’ve said it was a good day, no more.'],
   ['tomek','Hold still. There’s a piece of ribbon in your collar. All right. Now you look like somebody.'],
   ['hanneke','You have dust on your left boot. In the picture it will be there for ever. Next time, before.'],
   ['tomek','{He} doesn’t want the rug. {He} wants to know what’s for dinner.']],
  second:[
   ['tomek','Second gets the same hay.'],
   ['tomek','{He} thinks {he} won. I’m not going to be the one who tells {him}.'],
   ['hanneke','Second out of {of}. I would not change much. One corner.'],
   ['hanneke','Look at how {who} stands there. Then look at how you stand there. Next time you swap.'],
   ['hanneke','{Gap}. I do not have to say anything, you are saying it to yourself already.'],
   ['tomek','I’ve shaken hands with {who}’s groom. Next time we do it the other way round, we’ve agreed on that.'],
   ['tomek','I had the wrong hook ready. It’s no trouble. I’ve got the other one with me too.']],
  third:[
   ['tomek','Third is good. From there {he} can see both the others.'],
   ['hanneke','{Behind} others are packing now. You are not.'],
   ['hanneke','Third. You see from there how it is done, and you are close enough to hear it.'],
   ['tomek','The one with the third place always gets the flat ribbon. {He} likes that. The others rustle.'],
   ['hanneke','Last year {inhere} it was {lastyear}. I would call that a direction.']]
 }
}
