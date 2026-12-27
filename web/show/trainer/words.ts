// What Hanneke Boswinkel says aloud. The page has her sentence with the keys, the metres
// and the numbers. Her voice has the rest of it, the way somebody calls it across a ring,
// so that the eyes can stay on the fence.
//
// Each row begins with the sentence on the page: * stands for any words, # for a number.
// Behind it is what she says, in more than one way where it comes often. A # in it is the
// same number, as a word. `now` cuts short what she is saying, because it is about this
// stride. A sentence that is not here is only read.
export type Row={on:string,say:readonly string[],now?:true}
const rows=(list:Record<string,string|readonly string[]>,now?:true):Row[]=>Object.entries(list).map(([on,say])=>({on,say:typeof say==='string'?[say]:say,...(now?{now}:{})}))
export const words:readonly Row[]=[
 // --- In the saddle ---------------------------------------------------------------
 ...rows({
  '{jump} Squeeze with your legs, and he walks on.':['Both legs, and he walks on.','Close your legs, and off he goes.'],
  'Press {jump} once, and he walks on.':'Just close both legs once, then he walks on.',
  '* is waiting for you. {jump} Squeeze.':['Take your time. He’s waiting for you.','He’s waiting for your legs. Both of them, and off you go.'],
  '{up} Walk on.':['And walk on.','Off you go, walk on.'],
  'Drag with the mouse to look around.':'Have a look round while he walks.',
  'The right stick looks around.':'Have a look round while he walks.',
  'Drag to look around.':'Have a look round while he walks.',
  '{up} Trot.':['Now trot.','And trot on.'],
  'Hold {up}, and he walks on.':'Lean forward and stay there, then he walks on.',
  '* is waiting for you. Hold {up}.':['Take your time. He’s waiting for you.','He’s waiting. Lean forward, and off you go.'],
  '{jump} Squeeze once in each stride, until he trots.':['Both legs, once in each stride, until he trots.','Leg, and leg, and trot.'],
  'Trot, two beats.':'That’s the trot. One, two, one, two.',
  '{up} Canter.':['And canter.','Now canter, please.','Canter on.'],
  '{jump} Squeeze once in each stride, until he canters.':['Both legs, once in each stride, until he canters.','Leg, and leg, and canter.'],
  '* waits for your legs. {jump} Canter.':['He’s waiting for your legs. And canter.','You stopped asking, so he stopped cantering. Legs again.'],
  'Canter, three beats.':'That’s the canter. One, two, three. One, two, three.',
  '{jump} Squeeze on every third beat.':['Now your legs, on every third beat.','One, two, leg. One, two, leg.','Keep asking, on every third beat.'],
  '{jump} Again, once a stride.':['And again, once in every stride.','And again.'],
  'That was the beat.':['Yes, that was it.','There, you had it.'],
  'Off the beat. Wait for the third one.':['That was off the beat. Wait for the third one.','Bit early. Wait for the third beat.','Not yet. One, two, and now.'],
  'The first fence. {jump} Squeeze, until he jumps.':['There’s your first fence. Keep your legs on until he jumps.','That one there. Legs, and legs, and he goes.'],
  'The first fence. Sit still, he jumps.':'There’s your first fence. Sit still, he’ll jump it.',
  'Your first jump.':'That was your first one.',
  // On the way from one fence to the next, for somebody on his first horse.
  'In Paris they count the same three beats.':'In Paris they count the same three beats. The fences are just bigger.',
  'A glass roof, and the whole stand goes quiet.':'There’s a glass roof over you there, and the whole stand goes quiet before a fence.',
  '* jumps alone.':'See, he jumps by himself.',
  'Through the flags.':['And out through the flags.','Straight on, through the flags.'],
  // Straight and turn.
  '{left} {right} You steer now.':'So, now you do the steering.',
  'Turn {right}.':['Turn right, and stay on the line.','And come right.','Right turn now.'],
  'Turn {left}.':['Turn left, and stay on the line.','And come left.','Left turn now.'],
  'Look at the middle of the fence.':['Look at the middle of it.','Eyes on the middle of the fence.'],
  'Straight on. Look for #.':'Straight on, and look for number #.',
  'Look for #.':'Look for number #.',
  // Leg in the beat.
  'The turn took the power.':['That turn took a lot out of him.','You lost some canter in that turn.'],
  'One squeeze a stride.':'Feel that? One squeeze in every stride.',
  'Good canter. Keep it.':['Good, now he’s pushing. Keep that.','Yes, that’s a canter. Keep it.'],
  // Round the leg.
  'Left turn. Left leg alone, {latL}.':'There’s a left turn coming. Only your left leg in this one.',
  'Right turn. Right leg alone, {latR}.':'There’s a right turn coming. Only your right leg in this one.',
  'Left turn. Left leg {latL}, then right rein {long}.':'Left turn next. Left leg first, and then the right rein.',
  'Right turn. Right leg {latR}, then left rein {short}.':'Right turn next. Right leg first, and then the left rein.',
  '{left} with {latL}, once a stride.':['Now left, and your left leg in every stride.','And left, round your leg.'],
  '{right} with {latR}, once a stride.':['Now right, and your right leg in every stride.','And right, round your leg.'],
  '{left} with {latL}, once a stride. Hold {long}.':['Left, with the left leg, and hold the outside rein.','Left leg, outside rein.'],
  '{right} with {latR}, once a stride. Hold {short}.':['Right, with the right leg, and hold the outside rein.','Right leg, outside rein.'],
  '{latL} again, once a stride.':['Left leg again.','And the left leg.'],
  '{latR} again, once a stride.':['Right leg again.','And the right leg.'],
  'Hold {long}, the outside rein.':['Now the outside rein, and hold it.','Outside rein.'],
  'Hold {short}, the outside rein.':['Now the outside rein, and hold it.','Outside rein.'],
  'Hold {long} as well.':['And the outside rein.','Outside rein as well.'],
  'Hold {short} as well.':['And the outside rein.','Outside rein as well.'],
  'Leave {short}. {latL} turns.':['Not the inside rein. It’s your leg that turns him.','Let go of the inside rein.'],
  'Leave {long}. {latR} turns.':['Not the inside rein. It’s your leg that turns him.','Let go of the inside rein.'],
  'Both. {latL} once a stride, hold {long}.':['That’s both. Keep them on.','Yes, leg and rein. Stay with it.'],
  'Both. {latR} once a stride, hold {short}.':['That’s both. Keep them on.','Yes, leg and rein. Stay with it.'],
  'Enough. {jump} Both legs.':['That’s enough. Both legs now.','Enough, and straight.'],
  '* turned round your leg. Look for #.':['There, he went round your leg. Look for number #.','That was your leg. Now look for number #.'],
  'Straight. {jump} Both legs again.':['And straight. Both legs again.','Straight on, both legs.'],
  'No leg in the turn. {latL} once a stride, all the way round.':'Your left leg wasn’t there. Keep it on him all the way round.',
  'No leg in the turn. {latR} once a stride, all the way round.':'Your right leg wasn’t there. Keep it on him all the way round.',
  'Both legs send him straight. In the turn {latL} alone.':'Both legs tell him to go straight. In the turn it’s only the left one.',
  'Both legs send him straight. In the turn {latR} alone.':'Both legs tell him to go straight. In the turn it’s only the right one.',
  'He drifted wide. Hold {long} through the turn.':'You had nothing on the outside, so he drifted. Hold that rein right through the turn.',
  'He drifted wide. Hold {short} through the turn.':'You had nothing on the outside, so he drifted. Hold that rein right through the turn.',
  'Off balance at the end of the turn. Hold {long} until you see #.':'He got heavy at the end of that turn. Hold the outside rein until you see number #.',
  'Off balance at the end of the turn. Hold {short} until you see #.':'He got heavy at the end of that turn. Hold the outside rein until you see number #.',
  'You pulled him round. Leave {short}, {latL} turns.':'You pulled him round. Leave the inside rein alone, your leg does the turning.',
  'You pulled him round. Leave {long}, {latR} turns.':'You pulled him round. Leave the inside rein alone, your leg does the turning.',
  // Take and give.
  'Hands still.':'Hands still.',
  '{jump} Squeeze first.':'Leg first.',
  'Hold {collect} for one stride.':['Take both reins, just for one stride.','And take, one stride.'],
  '{jump} Squeeze on the third beat.':['Legs, on the third beat.','And leg.'],
  // Shorter and longer.
  'Two poles, * m. Count the strides.':'Two poles, twenty-four metres apart. Count the strides.',
  'Six strides.':'Count with him. It should be six.',
  '* m again. Seven short strides.':'Same distance again, but this time I want seven short ones.',
  'Hold {down}. {collect}, and let go.':['Sit back. Take, and give.','Stay back. And take, and give.'],
  '{collect} and give, once a stride. {jump} with it.':['Take and give in every stride, and your leg with it.','And take, and give, and leg.'],
  '* m again. Five long strides.':'Once more, and now five long ones.',
  'Longer reins, {reinOut} twice.':'Give him longer reins.',
  '{jump} longer, once a stride.':['Keep the leg on longer, in every stride.','Longer with the leg.'],
  'Hold {up}.':'And forward.',
  // Go with him.
  'Hold {up} as * takes off.':['When he goes up, you go up with him.','Stay with him while he’s in the air.'],
  // A combination.
  '{jump} Squeeze, up to the fence.':['Keep the leg on, right up to the fence.','Leg, all the way to the fence.'],
  'Too far off. {jump}, longer.':['You’re too far off. Leg, and let him out.','That’s a long one. Leg, and let him out.'],
  'Too far off. Hold {up}.':['You’re too far off. Forward.','That’s a long one, so go forward.'],
  'Too close. {down} and {collect}.':['You’ll get too close. Sit back, and take.','That’s going to be tight. Sit back, and take.'],
  'Single fence first.':'This first one’s just to warm up.',
  'Two strides inside. Look at the second fence.':'Two strides in this one. Look at the second fence already.',
  'One stride inside. Look at the second fence.':'Only one stride in here, so look at the second fence.',
  // The first lesson until Christmas 2026.
  'A pole. Sit still.':'That’s only a pole, so just sit still.',
  // A first course.
  'Seven jumps, by number.':'Seven jumps. Just follow the numbers.',
  '{jump} Squeeze. No power yet.':'Leg, there’s nothing in that canter yet.',
  'Two strides inside.':'Two strides inside this one.',
  'Last fence. Keep this canter.':'Last one. Keep the canter you have.',
  'Hold {down} to step back, then canter on.':'Take a few steps back, and then canter at it again.',
  // Who does what.
  '* steers this time.':'Keep your hands still. He’ll find the line himself this time.',
  '* jumps alone this time.':'He’ll do it alone this time. Watch when he goes.',
  '* does this one alone.':'Hands still. He’ll do this one on his own.',
  '* steers and jumps alone. You set the pace.':'He’ll keep the line and jump on his own. You just do the pace.',
  'You ride. * helps after two mistakes.':'You ride, and he helps if it goes wrong twice.',
  'You ride. * does only what you ask.':'It’s all yours now. He only does what you ask him.'
 }),
 ...rows({
  'Let go before the fence.':['Let go before the fence.','Hands open now.'],
  'Let go. * leans on you.':['Let go, he’s leaning on you.','Give, he’s only leaning.'],
  'And let go.':['And let go.','And give.'],
  'Hold {collect}.':['Close your hands.','And take.'],
  'Light. Hands still.':['Good, that’s light. Leave him alone now.','Nice and light.'],
  'Hold {up} in the air.':['Go with him.','And up.'],
  'Sit up.':['Sit up.','And sit up again.'],
  '{jump} Squeeze now.':'Leg, straight away.',
  'Sit up. Five strides.':'Sit up. Five strides to the next.',
  // What went wrong, one stride after the fence.
  'Past *. Turn sooner.':'You’ve gone past it. Turn a bit sooner.',
  '* comes first.':'That’s not the next one. Look at the numbers.',
  'Next is *. Turn {right}.':'Where are you going? It’s on your right.',
  'Next is *. Turn {left}.':'Where are you going? It’s on your left.',
  'Next is *. Look for it.':'Where are you going? Find the number first, and then turn.',
  'Off balance after the turn. {collect} before it, and let go.':'He got heavy in that turn. Take both reins before it, and let go again.',
  'Off balance. {collect} six strides before it, and let go.':'He’s heavy in your hand. Take him back six strides out, and let go.',
  'No power. {jump} once a stride, out of the turn.':'There was no power in that. Leg in every stride, out of the turn.',
  'You leaned forward too late. Hold {up} at the take-off.':'You got left behind there. When he goes up, go with him.',
  'You leaned forward too soon. Wait for the take-off.':'You were up his neck before he’d even jumped. Wait for him.',
  'You pulled the reins in the air. Hold {up} there.':'You caught him in the mouth there. Give him the rein in the air.',
  '* m left of the middle. Look at the middle while you turn.':'Too far left. Look at the middle while you’re still turning.',
  '* m right of the middle. Look at the middle while you turn.':'Too far right. Look at the middle while you’re still turning.',
  'Crooked. Ride the turn wider.':'You came at it sideways. Go deeper into the turn.',
  'Too slow. {jump} out of the turn, and {up}.':'Too slow. Leg out of the turn, and forward.',
  'Too fast. Sit back with {down}.':'That’s too fast. Sit back.',
  '*oo close. {down} and {collect} six strides before it.':'Too close. Sit back and take him together, six strides out.',
  '*oo close. {jump} once a stride, and ride forward to it.':'Too close, because there was no canter. Leg in every stride, and ride forward to it.',
  '*oo far off. {up} and {jump} six strides before it.':'Too far away. Ride forward earlier, six strides out.',
  '* was looking at it. {jump} when the ears go forward.':'He was looking at it. When his ears go forward, leg on.',
  'The same again.':'That happens. Same again.',
  '* strides. 5 was the plan. Longer.':'That was too many. I want five long ones.',
  '* strides. 6 was the plan. Longer.':'That was too many. It should be six.',
  '* strides. 6 was the plan. Shorter.':'Too few. It should be six.',
  '* strides. 7 was the plan. Longer.':'That was too many. I want seven.',
  '* strides. 7 was the plan. Shorter.':'Too few. I want seven short ones.',
  'No power out of the turn. {jump} once a stride.':'No power out of that turn. Leg, once a stride.',
  'You held on. One stride, then let go.':'You held on, so he leaned on you. One stride, and then let go.',
  'Off balance. {collect} in the turn for one stride, and let go.':'He’s heavy in front. Take him in the turn, one stride, and let go.',
  'He felt that. {jump} And again.':['Good, he felt that. And again.','Yes. And again.','And again.'],
  'His steps get longer. Again.':'His steps are getting longer. Again.',
  'Now he pushes from behind. Again.':'Now he’s pushing from behind. Again.',
  'His back swings under you. Again.':'Feel his back swing. Again.',
  'He gathers himself. Again.':'He’s gathering himself. Again.',
  'Nearly. Once more.':'Nearly. Once more.'
 },true),
 // --- At home, after each of five tries -------------------------------------------
 ...rows({
  '# strides, as asked.':['# strides, that’s what I asked for.','Yes, #.'],
  'Clear at * m.':['Good, clear.','Yes, nice jump.'],
  'Leaned forward both times.':'Good, you went with him both times.',
  'Clear, * m.':'Over the water, and dry feet.',
  'Through the middle*':['Right through the middle.','Yes, straight.'],
  '* cm past the middle. Hold the outside rein more in the turn.':'He fell out through the shoulder. More outside rein in the turn.',
  '* cm off the middle. Both reins, and look at the rail earlier.':'That’s not the middle. Both reins, and look at the rail earlier.',
  'Off balance after the turn. Pull both reins before it, then let go.':'He got heavy in that turn. Take both reins before it, and let go again.',
  '* were asked. Squeeze in the first stride, and loosen the reins.':'Too many. Leg in the first stride, and let him go.',
  '* were asked. Sit back and slow down before the first pole.':'Too few. Sit up, and take him back before the first pole.',
  'You leaned forward too late. Fold as the shoulders come up.':'You got left behind. Fold when his shoulders come up.',
  'You pulled the reins in the air. Give both reins over the fence.':'You caught him in the air. Give both reins over the fence.',
  'A foot in the water. Come with more pace.':'He got a foot wet. Come with a bit more pace.',
  'The rail fell. Squeeze more in the last three strides.':'That one’s down. More leg in the last three strides.',
  'The rail fell.':'That one’s down.',
  'Stop. Sit back, squeeze, and come straight.':'He didn’t want to. Sit up, leg on, and come straight.'
 },true)
]
// After the round, by the id of her sentence in web/interface/trainer.ts. The page names
// the fence and the numbers, so she does not. Without its number an id stands for all of them.
export const after:Readonly<Record<string,string|readonly string[]>>={
 lesson0:'Good. That was walk, trot and canter, and you jumped. Next time, you steer.',
 lesson1:'All in the middle, good. Next time we do the leg.',
 lesson2:'He came out of every turn with something in hand. Next time, we ride the turn itself.',
 lesson3:'That was your leg, he bent round it. Next time, your hands.',
 lesson4:'He’s a lot lighter than when you started. Next time, long strides and short ones.',
 lesson5:'Six, seven and five, and all in the same space. Next time, we look at your seat.',
 lesson6:'You went with him every time. Next time, two fences in a row.',
 lesson7:'In and out, twice. I think you can jump a whole course now.',
 lesson8:'Nothing fell. I think you can go to a show.',
 fallen:'A few came down, that’s fine. Do that one again when you like.',
 once:'That one again. We’ll go back, and you ride it once more.',
 one:'That one cost you. Look at it once more before you go again.',
 'one-early':'You asked too early there. Wait for the last stride.',
 'near-early':'It stayed up, but you asked a stride too soon.',
 'many-early':'You keep asking too soon. Wait until he’s there, and then ask.',
 'one-late':'You were late with your leg. One beat sooner.',
 'many-late':'You’re late nearly everywhere. Ask one beat sooner, all the way round.',
 'one-unasked':'You didn’t ask him at all there. Leg on in the last stride.',
 'many-unasked':'There was no leg at most of those. Ask him, every time.',
 'one-leg':'You took your leg off just before the fence. Keep it on until he’s up.',
 'near-leg':'He did that one without you. Keep your leg on in the last stride.',
 'many-leg':'Your leg keeps coming off a stride too soon. Keep it on until he’s up.',
 'one-beat':'Your leg and his stride didn’t meet before that one. One, two, leg.',
 'many-beat':'Your legs keep missing his stride. Count with him. One, two, leg.',
 'one-behind':'You got left behind. Fold when his shoulders come up.',
 'near-behind':'You were a bit behind him there. Fold when he goes up.',
 'many-behind':'You’re behind him a lot of the time. Look at the next fence, and fold when he goes up.',
 'one-ahead':'You were on his neck before he took off. Wait for him.',
 // He stopped and you went on over his neck. The same words are true of it.
 'one-leaning':'You were on his neck before he took off. Wait for him.',
 'near-ahead':'You went before he did. Wait for his shoulders.',
 'many-ahead':'You keep going before he does. Sit still one beat longer.',
 'one-mouth':'You caught him in the mouth. Give him both reins in the air.',
 'near-mouth':'He felt your hand in the air there. Give him more rein.',
 'many-mouth':'Your hands are shut in the air. Give him the rein when he goes up.',
 'one-turn':'That one went wrong in the turn already. Sit up before you turn.',
 'near-turn':'It stayed up, but I didn’t like the turn. Sit up one stride before it.',
 'many-turn':'It’s the turns. Sit up first, then turn, and then look for your distance.',
 'one-landing':'You landed and just kept going. Sit up in the first stride.',
 'near-landing':'He stayed a bit flat after that landing. Sit up when you land.',
 'many-landing':'You’re still landing when the next one comes. Shoulders up in the first stride.',
 'one-balance':'He came to that one heavy in front. Take him back three strides out, and let go.',
 'near-balance':'He was a bit low in front there. Take him back three strides out.',
 'many-balance':'Too flat, that canter. Take him back earlier, six strides out.',
 'one-fast':'That was too quick. Sit up, and wait for the fence.',
 'near-fast':'You got away with that, but it was too quick.',
 'many-fast':'Too fast, nearly everywhere. Breathe out when you land.',
 'one-slow':'There wasn’t enough canter for that one. Ride forward out of the turn.',
 'near-slow':'That was very slow, he was being kind to you.',
 'many-slow':'Too slow at most of them. Leg on in the turn already.',
 'one-line':'You weren’t in the middle. Look at the middle while you’re still turning.',
 'near-line':'You were off the middle there. Look for it a bit sooner.',
 'many-line':'You’re never quite in the middle. Pick a tree behind the fence, and ride to that.',
 'one-angle':'You cut that corner. Go one stride deeper into the turn.',
 'near-angle':'That was sideways, and it only just worked. Go deeper into the turn.',
 'many-angle':'You’re coming at them sideways. Get him straight, and then go forward.',
 'one-deep':'You got too close. Shorten him six strides out, so the last one fits.',
 'near-deep':'That was tight, and he folded up for you. Shorten him earlier.',
 'many-deep':'You keep getting too close. Decide six strides out, and stay with it.',
 'one-forward':'Too close, because you came too quietly. Ride forward to the wide ones.',
 'one-long':'You took off miles away. More leg early on, or wait for one more.',
 'near-long':'That was very long. He stretched for you, but please don’t do it again.',
 'many-long':'You’re hoping for a distance. Ride forward early, or wait and add one.',
 'one-tired':'He was empty at the end. Go a bit slower in the first half.',
 'near-tired':'He was tired there, and he still tried. Ride the first half a bit quieter.',
 'many-tired':'He had nothing left at the end. Ride the first half quieter next time, and now he gets a rest.',
 'one-height':'You rode that well, it’s just big for him. Same again.',
 'many-height':'Those are about as big as he can jump. You rode them well, so same again.',
 'near-impulsion':'There wasn’t much power in that one. Leg and hand together, before the turn.',
 'one-impulsion':'There was no spring in that canter. Leg and hand together, before the turn.',
 'many-impulsion':'There’s no spring in the canter. Leg into the hand for six strides, and then the fence.',
 'one-ground':'The ground gave way a bit there. Stay off the old tracks.',
 'one-sight':'He was looking at that fence. When his ears go forward, leg on.',
 'one-trust':'He didn’t trust that one. Give him an easy fence first, and then come back to it.',
 'one-rider':'You weren’t back in the saddle yet. Sit for three strides, and then ride.',
 'one-heat':'He was too hot to wait. Soften your hand before the turn.',
 luck:['You were lucky there, that rail moved.','That one moved, and it stayed. Lucky.'],
 luck0:'You touched that one, and it’s solid. Give yourself more room there.',
 lucks0:'You touched a few of those, and they’re solid. More room next time, please.',
 lucks:'A few of those moved and stayed up. You were lucky today.',
 behind:'Clear, but not quick enough. Have a look where you can turn sooner.',
 overtime:'Nothing fell, but you were too slow. Don’t wait for anything.',
 open:'Clear, and now it goes against the clock. Same canter, shorter turns.',
 clear:['Clear. One of them was close, though.','Nothing down. One was close, so watch that one.'],
 out:'We’ll go back to a small fence first.',
 wrong:'You jumped the wrong one. Walk the course again, and say the numbers out loud.',
 order:'You jumped one before its turn, and that’s dear. Say the numbers out loud as you go.',
 left:'You lost your way out there. Look for the next number as soon as you land, and turn.',
 clock:'That took far too long. If one goes wrong, leave it and ride the next.',
 finish:'There were still fences to jump. Count them before you ride.'
}
// When somebody has come to ride against you at home (web/show/duel). She stands in the
// ring, sees both of you, and has a word for it when there is something to say.
export const duel={
 start:['When you’re ready, both of you.','Off you go then, both of you.'],
 ahead:['You’re in front.','You’re ahead, but not by much.'],
 clear:['You’re well in front. No need to rush it.'],
 behind:['You’re a bit behind. Make it up in the turn.','You’re behind. Turn sooner.'],
 adrift:['You’re a long way behind. Ride on.'],
 level:['Nothing in it.','You’re level.'],
 took:['Now you’re in front.'],
 gave:['You’ve let that go. You’re behind now.'],
 theirs:['That was a rail, and it isn’t yours. Just stay clear.','Not your pole. Leave yours up and that’s enough.'],
 mine:['That one’s down. Keep going, it’s not over.','One down. Don’t stop riding.'],
 each:['That’s one each now.','Now you’ve both had one.'],
 calm:['You’ve got time. Leave this one up.'],
 last:['Last one, and it’s close.','One more. It’s close.'],
 // Both are home.
 wonNose:['That was close, and it’s yours.','You had that by a nose.'],
 wonTime:['You won that on the clock.','That’s yours. You were quicker.'],
 wonFar:['That’s more than a second. You won that easily.'],
 wonClear:['You left them all up, so it’s yours.'],
 wonFewer:['You had fewer down, so it’s yours.'],
 lostNose:['So close. You lost that by a nose.'],
 lostTime:['You were a bit slow today. That one’s gone.','Beaten on the clock. Have a look where you lost it.'],
 lostFar:['That’s more than a second. You can ride that a lot tighter.'],
 lostQuick:['You were quicker, but the rail decides it.'],
 lostRail:['The rail costs you that one.'],
 even:['The same time. I don’t think I’ve seen that before.'],
 // What it was about: the entry of the next show, or who carries the poles.
 entryWon:['And your entry’s paid.','So that’s your entry paid.'],
 entryLost:['And you’re paying the entry.','That’ll be the entry, then.'],
 polesWon:['And you don’t have to carry a single pole.','You can leave the poles where they are.'],
 polesLost:['So you’re putting the poles away.','And the poles are yours to carry.']
} as const
export type DuelWord=keyof typeof duel
// In the lane behind the gate, before a great class. She walks beside him and has one thing
// to say, and the rider has to be able to do it. Which one, web/show/trainer/lane.ts decides.
// The # is the number of a fence.
export const lane={
 // What the last round of this horse has shown.
 fell:['Forget the last one. Sit down, look up, and ride.'],
 stopped:['He said no last time. Both legs, all the way to the fence.'],
 last:['You had the last one down last time, so keep riding until it’s behind you.'],
 late:['You were too slow last time. Don’t wait in the turns.'],
 combination:['It’s been the combinations lately. Sit up as soon as he lands in the first one.'],
 oxer:['It’s been the oxers lately, so keep your leg on until he’s in the air.'],
 upright:['It’s been the uprights lately. Sit up three strides before them.'],
 water:['You’ve had a foot in the water before. Go forward to it, all the way.'],
 won:['You won the last one with him, so don’t change anything.'],
 clear:['He was clear last time, so don’t change anything.'],
 tired:['He’s a bit tired today. Leave him alone wherever you can.'],
 // What this course asks.
 seen:['Take your time to number #. The first class had one just like it, and that’s where the poles fell.'],
 parts:['Number # is where they’ll have it down. Sit up after the first part.','Give him time at number #. In quietly, and then ride.'],
 big:['Number # is the big one. Leg on, and leave his mouth alone.','Keep something in hand for number #. That’s the big one.'],
 calm:['You know the course. Breathe out, and then go.','Jump the first one before you think about the rest.'],
 // The jump-off.
 lead:['You’re the first one back in. Leave them all up, and then they have to chase you.'],
 open:['Nobody’s been clear yet. You don’t have to be quick, you have to be clear.'],
 chase:['Somebody’s clear already. Same canter as before, and turn as soon as he lands.','There’s a time to beat now. Don’t go faster, turn shorter.'],
 only:['You’re the last one in, and nobody’s clear. Just bring him home.'],
 final:['You’re the last one in. You know the time, so go and get it.']
} as const
export type LaneWord=keyof typeof lane
const small=['','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen']
// The page may call a mare he or she.
const either:Record<string,string>={he:'s?he',him:'(?:him|her)',his:'(?:his|her)',himself:'(?:him|her)self'}
const shape=(on:string)=>new RegExp('^'+on.split(/(\*|#)/).map(p=>p==='*'?'.*?':p==='#'?'(\\d+)':p.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/\b(?:himself|him|his|he)\b/gi,w=>either[w.toLowerCase()])).join('').replace(/\\\.$/,'\\.?')+'$','i')
// The same words about a mare. Whoever is he in this file is always the horse.
export const hers=(s:string)=>s.replace(/\b(himself|him|his|he)\b/gi,w=>{const v=({himself:'herself',him:'her',his:'her',he:'she'} as Record<string,string>)[w.toLowerCase()];return w[0]<'a'?v[0].toUpperCase()+v.slice(1):v})
const made=words.map(r=>({...r,re:shape(r.on)}))
const put=(s:string,n:number)=>{const w=small[n],t=s.replace('#',w);return t[0].toUpperCase()+t.slice(1)}
export const laneWord=(k:LaneWord,which:number,n?:number)=>{const say=lane[k],s=say[which%say.length];return n&&small[n]?put(s,n):s}
// What she says for a sentence on the page, and whether it is urgent.
export function aloud(page:string):{key:string,say:string[],now:boolean}|undefined{
 for(const r of made){
  const m=r.re.exec(page);if(!m)continue
  const n=+(m[1]??0);if(r.say.some(s=>s.includes('#'))&&(n>10||!small[n]))return
  return {key:r.on+(m[1]??''),say:r.say.map(s=>s.includes('#')?put(s,n):s),now:!!r.now}
 }
}
// The same for her sentence after a round.
export function closing(id:string):{key:string,say:string[],now:boolean}|undefined{
 const key=id in after?id:id.replace(/\d+$/,''),say=after[key];return say?{key:'after '+key,say:[say].flat(),now:false}:undefined
}
// Everything that has to be recorded, once.
export function script():{text:string,on:string,now:boolean}[]{
 const out=new Map<string,{text:string,on:string,now:boolean}>(),add=(s:string,on:string,now:boolean)=>{for(const text of [s,hers(s)])if(!out.has(text))out.set(text,{text,on,now})}
 // A number is a fence or a count of strides, so it stays small.
 for(const r of words)for(const s of r.say)if(s.includes('#'))for(let n=/number/.test(s)?2:3;n<(/number/.test(s)?8:10);n++)add(put(s,n),r.on,!!r.now);else add(s,r.on,!!r.now)
 for(const [k,say] of Object.entries(after))for(const s of [say].flat())add(s,k,false)
 for(const [k,say] of Object.entries(duel))for(const s of say)add(s,'duel '+k,k!=='start')
 for(const [k,say] of Object.entries(lane))for(const s of say)if(s.includes('#'))for(let n=2;n<small.length;n++)add(put(s,n),'lane '+k,false);else add(s,'lane '+k,false)
 return [...out.values()]
}
