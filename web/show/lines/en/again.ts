// What the expert says over the picture when the fence that decided the round is shown again
// in slow motion, a few seconds after the finish. Everybody sees it at that moment, so these
// are in the present tense and point at something. `look` is what the fence is shown for,
// and they have five seconds. A line that knows why goes before one that only says which leg.
// `short` and `quick` are for the picture with both horses after a jump-off (web/show/both): one
// of them took a shorter way there, or was quicker on the same one. What is said over it has to be true
// of either, so there is no name in it and nobody is "he".
import {caller,expert,type Line} from '../../commentary'
const rail={look:'rail'} as const,none=(f:{why?:string})=>f.why===undefined
export const again:Line[]=[
 // --- A rail ---------------------------------------------------------------------
 ...expert('again',{
  rt1:['{He\'s} still leaning in when {he} takes off, look, so the hind legs can’t come up.',{...rail,why:'turn',hind:true}],
  rt2:['Look at the last two strides, {he} never gets back up in front.',{...rail,why:'turn'}],
  rt3:['This one’s gone before the fence, really. {He} comes out of the turn flat.',{...rail,why:'turn'}],
  rt4:['{She} cut{s} in there, and then there’s only a stride to sort it out.',{...rail,why:'turn',straight:[0,9]}],
  rt5:['Watch the inside shoulder, it drops in the turn and it stays down.',{...rail,why:'turn'}],
  rt6:['Too quick round there, and you can see {him} go long.',{...rail,why:'turn',tempo:'quick'}],
  rt7:['There’s the turn, and {he} hasn’t found {his} feet yet.',{...rail,why:'turn',radius:[0,12]}],
  rb1:['{He\'s} running down onto {his} shoulders here, and the back end stays low.',{...rail,why:'balance',hind:true}],
  rb2:['Bit long and low to it. {She} need{s} to sit up there.',{...rail,why:'balance'}],
  rb3:['See the neck, it goes down just before {he} takes off.',{...rail,why:['balance','turn']}],
  rb4:['Everything’s going forward and down there, and it needs to go up.',{...rail,why:'balance'}],
  rb5:['{He} lands heavy off the one before, and that’s all still there.',{...rail,why:'balance',strides:[1,6]}],
  re1:['There’s the leg, and {he\'s} still a stride away.',{...rail,why:'early'}],
  re2:['Watch {hers} heel. There. That’s too soon.',{...rail,why:'early'}],
  re3:['{She} see{s} it and go{es}, and {he} just stretches at it.',{...rail,why:'early'}],
  re4:['If {she} wait{s} one more stride there, that’s clear.',{...rail,why:'early'}],
  rs1:['No canter there, so {he} climbs over the front and comes down on the back rail.',{...rail,why:'slow',plane:1}],
  rs2:['That’s too quiet to one this big, {he} needs more canter than that.',{...rail,why:'slow',high:[140,170]}],
  rs3:['You can see how slow that is, {he} nearly has to climb it.',{...rail,why:'slow'}],
  rf1:['Quick to it, and that makes {him} flat. The legs just trail.',{...rail,why:'fast'}],
  rf2:['That’s a lot of pace, and {he} never gets time to fold up.',{...rail,why:'fast'}],
  rd1:['That’s deep, look, {he\'s} nearly under it.',{...rail,why:'deep'}],
  rd2:['Too close, so {he} has to go straight up, and the front legs are late.',{...rail,why:'deep',hind:false}],
  rl1:['That’s a long way off, and {he} nearly gets there.',{...rail,why:'long'}],
  rl2:['{He} stands right off it, and then the hind legs run out of room at the back.',{...rail,why:'long',hind:true,plane:1}],
  rw1:['{He\'s} tired here. The hind legs aren’t coming up like they did at the start.',{...rail,why:'tired'}],
  rw2:['{He} drifts across it, and that’s where the leg is low.',{...rail,why:'line'}],
  rw3:['See the ears, {he\'s} looking at something else.',{...rail,why:'sight'}],
  rw4:['{She\'s} a bit behind {him} there, and {he} feels that on {his} back.',{...rail,why:'rider'}],
  rx1:['Nothing wrong with the distance. {He} just leaves that leg behind.',{...rail,hind:true,is:none}],
  rx2:['It’s only a touch, look, and it still comes out.',{...rail,soft:true},'',-1.5],
  rx3:['{He} gives it a proper knock there.',{...rail,hard:true},'',-1.5],
  rx4:['{He\'s} well over the front rail, and then the leg drops on the back one.',{...rail,kind:'oxer',plane:1,hind:true},'',-2],
  rx5:['That’s the front rail, and {he} just doesn’t pick up quick enough.',{...rail,hind:false},'',-1.5],
  rx6:['And it sits there, and it sits there, and then it goes.',{...rail,after:[.2,3]},'',2],
  rx7:['That happens so fast when you’re on top, you don’t even hear it.',rail,'',-1.5],
  rx8:['I’d want that from the other side. I can’t see what’s wrong with it.',{...rail,is:none}],
  rn1:['Near hind. Just that one leg.',{...rail,hind:true,leg:'near'},'',-3],
  rn2:['Off hind, there. The other one’s fine.',{...rail,hind:true,leg:'off'},'',-3],
  rn3:['Near fore. {He} gets one up and leaves the other.',{...rail,hind:false,leg:'near'},'',-3],
  rn4:['It’s the off fore, {he} never folds it.',{...rail,hind:false,leg:'off'},'',-3],
  // --- Touched, and it stayed up ----------------------------------------------------
  t1:['This is the one that could have gone.',{look:'touch'}],
  t2:['How does that stay up?',{look:'touch',hard:true}],
  t3:['Hind leg, there, and the pole just sits back down.',{look:'touch',hind:true}],
  t4:['Got away with that one, {he\'s} flat.',{look:'touch',why:['balance','turn']}],
  t5:['{She} ask{s} early there, and it rattles, and it stays.',{look:'touch',why:'early'}],
  t6:['It’s light, that, you’d hardly hear it from here.',{look:'touch',soft:true}],
  t7:['Front leg, there. You don’t often get to keep those.',{look:'touch',hind:false}],
  t8:['That one moves. Look at it, it goes right up the side of the cup.',{look:'touch',hard:true}],
  // --- Nothing went wrong ------------------------------------------------------------
  b1:['{Strides} here, and it walks {walked}. Easy for {him}, with that canter.',{look:'bold',out:[1,2]},'strides'],
  b2:['See how far off {he} takes that. There’s a lot of horse there.',{look:'bold',call:'long'}],
  b3:['{She} never touch{es} {him} the whole way down there.',{look:'bold',out:[1,2]}],
  b4:['This is where the time comes from. No check anywhere.',{look:['bold','quick'],stage:'jumpoff'}],
  b5:['One less there than everybody walked, and {he} does it easily.',{look:'bold',out:1,balanced:true}],
  b6:['{She} see{s} that from miles away and just keep{s} coming.',{look:'bold'}],
  b7:['{He} stands off a long way there, and it’s still a good jump.',{look:'bold',call:'long'}],
  c1:['Look how short {she} turn{s} there.',{look:'turn'}],
  c2:['That’s a good turn. {She\'s} looking at the fence the whole way round.',{look:'turn'}],
  c3:['That’s the turn, right there, and that’s where the time comes from.',{look:['turn','short'],stage:'jumpoff'}],
  c4:['{He} stays up in front all the way round that, and that’s why {he} can jump it.',{look:'turn',balanced:true}],
  c5:['You need a good horse to turn that short and still go up.',{look:'turn',radius:[0,10]}],
  l1:['Look at the room over that.',{look:['last','turn','bold'],daylight:true}],
  l2:['Round over the last, and the front legs are right up.',{look:'last',final:true}],
  l3:['Still jumping like that at the end. I like this horse a lot.',{look:'last',final:true,daylight:true}],
  l4:['See the front legs, both up by {his} chin.',{look:['last','bold','turn'],daylight:true}],
  l5:['That’s just a really good jump.',{look:['last','bold','turn']},'',-2],
  // --- Water, and a stop --------------------------------------------------------------
  w1:['There’s the splash. Just the heel, but that’s four.',{look:'water'}],
  w2:['{He} doesn’t see it till late, and {he} lands short.',{look:'water'}],
  w3:['Needs to go forward to that, and {she} sit{s} back a bit instead.',{look:'water'}],
  s1:['{He} says no a long way out, actually, watch the ears.',{look:'stop'}],
  s2:['They meet it all wrong, and {he} stops. I don’t blame {him}.',{look:'stop'}],
  s3:['There’s the head coming up, and that’s it, {he\'s} not going.',{look:'stop'}]
 }),
 // --- The other one asks -----------------------------------------------------------------
 ...caller('again',{
  a1:['Here it is again, {at}. | Yeah, the turn. {He} isn’t straight yet.',{...rail,why:'turn'}],
  a2:['Here’s {at}. | {She} ask{s} too early, look.',{...rail,why:'early'}],
  a3:['Back to {at}. | Just a hind leg. The rest of it’s fine.',{...rail,hind:true,is:none}],
  a4:['What’s wrong there, Isolde? | {He\'s} too flat, that’s all it is.',{...rail,why:['balance','turn']}],
  a5:['Once more, {at}. | Yeah, that moved. That moved a lot.',{look:'touch',hard:true}],
  a6:['Lucky there? | Bit lucky, yeah.',{look:'touch'}],
  a7:['This is {at}. | Oh, that’s good. That’s really good.',{look:['turn','bold'],balanced:true}],
  a8:['Good jump, that. | It is. {He} makes it look small.',{look:['last','bold','turn'],daylight:true}]
 })
]
