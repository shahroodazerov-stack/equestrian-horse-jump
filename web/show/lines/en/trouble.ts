// Something has gone wrong, or nearly. First the caller says what fell, then
// the expert says why, and only what was measured.
import {caller,expert,type When} from '../../commentary'
const lucky:When={fell:false,touched:true},down:When={fell:true}

export const trouble=[
 ...caller('rail',{
  // Two words, for the lines where the next fence is already there.
  s1:['Down.'],s2:['That’s gone.'],s3:['It falls.'],s4:['Rail down.'],s5:['Four.',{faults:4}],s6:['Eight.',{faults:8}],s7:['Twelve now.',{faults:12}],s8:['Sixteen.',{faults:16}],s9:['Another.',{rails:[2,20]}],s10:['And another.',{rails:[3,20]}],s11:['Hit it.'],s12:['Touched, down.'],
  s13:['Oh, the oxer.',{kind:'oxer'}],s14:['The upright’s down.',{kind:'vertical'}],s15:['Back bar.',{kind:'oxer',plane:1}],s16:['Front bar.',{kind:'oxer',plane:0}],s17:['Off the cups.'],s18:['First part down.',{elem:1}],s19:['Second part.',{elem:2,parts:2}],s20:['The middle one.',{elem:2,parts:3}],s21:['The last of three.',{elem:3}],
  s22:['And again.',{rails:[2,20]}],s23:['It’s on the floor.'],s24:['That one went.'],s25:['Behind.',{hind:true}],s26:['Hind leg.',{hind:true}],s27:['In front.',{hind:false}],s28:['The first is down.',{first:true}],s29:['There it goes.'],s30:['No.',{faults:4}],s31:['{At} is down.'],s32:['{Here:th} one there.',{here:[3,20]}],
  s33:['The way in.',{elem:1}],s34:['The way out.',{is:f=>f.elem===f.parts&&f.parts!>1}],s35:['Twenty.',{faults:20}],s36:['Two down.',{rails:2}],s37:['Three down.',{rails:3}],s38:['{Rails} down now.',{rails:[4,20]}],s39:['Gone behind.',{hind:true}],s40:['Oh dear.',{rails:[3,20]}],
  // With a breath or two of room.
  a1:['That is down, and it is the first of the round.',{rails:1,faults:4}],
  a2:['{At} comes down. Four faults.',{faults:4}],
  a3:['The rail at {at} is on the ground.'],
  a4:['Four faults for {last}.',{faults:4}],
  a5:['And {at} goes. Four.',{faults:4}],
  a6:['Out of the cup and down. Four faults.',{faults:4}],
  a8:['A rail for {last} at {at}.'],
  a9:['Not clear any more.',{rails:1,faults:4}],
  a10:['There goes the clear round.',{rails:1,faults:4,done:[6,20]}],
  a11:['Down at {at}, and that is {last} out of the jump-off.',{rails:1,faults:4,stage:'first'}],
  a12:['{Left} to jump, and the clear has gone.',{rails:1,faults:4,left:[2,6]},'state'],
  a13:['So close to home, and {at} is down.',{rails:1,faults:4,left:[1,3]}],
  a14:['Fence one, and it is on the floor.',{first:true}],
  a15:['Down at the very first.',{first:true}],
  a16:['Four faults before the round has started.',{first:true}],
  a17:['The last fence. It is down.',{final:true}],
  a18:['It has come down at the last.',{final:true,rails:1}],
  a19:['One fence from a clear round, and it falls.',{final:true,rails:1,faults:4}],
  b1:['The back bar of the oxer.',{kind:'oxer',plane:1}],
  b2:['Over the front, and the back bar comes down.',{kind:'oxer',plane:1}],
  b3:['The oxer at {at}. It is the back rail that went.',{kind:'oxer',plane:1}],
  b4:['Front rail of the oxer.',{kind:'oxer',plane:0}],
  b5:['The front rail at {at}, and the back one is still up.',{kind:'oxer',plane:0}],
  b6:['The oxer comes down behind {him}.',{kind:'oxer',plane:1,hind:true}],
  b7:['Not wide enough over the oxer. Four more.',{kind:'oxer',plane:1,rails:[2,20]}],
  b8:['The spread catches {last} out.',{kind:'oxer'}],
  c1:['The vertical at {at} falls.',{kind:'vertical',elem:0}],
  c2:['The top rail of the vertical.',{kind:'vertical'}],
  c3:['One metre sixty was a hole too high for {horse} there.',{kind:'vertical',high:160}],
  d1:['First part of the double.',{elem:1,parts:2}],
  d2:['Clean in, and the second part goes.',{elem:2,parts:2,is:f=>f.railAt===f.at&&f.rails===1}],
  d4:['The way in to the double has gone.',{elem:1,parts:2}],
  d5:['The double at {num} has claimed another.',{parts:2,here:[2,20]}],
  d6:['Down in the treble, first part.',{elem:1,parts:3}],
  d7:['The middle of the treble.',{elem:2,parts:3}],
  d8:['The last part of the treble, just when {he} was nearly out.',{elem:3,parts:3}],
  d9:['The B element. {Before} had it down before {last}.',{elem:2,before:[2,20]}],
  e1:['That is the {here:th} time {at} has fallen today.',{here:[3,30]}],
  e2:['{At} again. {Here:th} of the day.',{here:[3,30]}],
  e3:['Another one at {at}.',{here:[2,30]}],
  e4:['{Here} riders now have had {at} on the floor.',{here:[4,30],elem:0}],
  e5:['The first anybody has had at {at}.',{here:1,gone:[6,40]}],
  e6:['{Gone} have gone, and that is the first time {at} has come down.',{here:1,gone:[10,40]}],
  e7:['It had stood there all day, that one.',{here:1,gone:[8,40]}],
  e8:['{At}. Of course it is {at}.',{here:[5,30]}],
  e12:['Everybody saw that coming, and it came. {At}.',{here:[7,40]}],
  e13:['{Here} rails at {at} now.',{here:[6,40]}],
  e14:['Another one for {at}.',{here:[5,40]}],
  e15:['{At} does it again.',{here:[5,40]}],
  e9:['That makes {here} at this fence.',{here:[3,30]}],
  e10:['The one they are all afraid of, and {last} has had it too.',{here:[5,30],is:f=>f.at===f.worst}],
  f1:['Two down for {last}.',{rails:2}],
  f2:['Eight faults now.',{faults:8}],
  f3:['That is a second rail, at {at}.',{rails:2}],
  f4:['{Rails} rails on the ground, {left} jumps to go.',{rails:[2,12],left:[2,14]},'state'],
  f5:['It is becoming that sort of round.',{rails:[3,12]}],
  f6:['{Faults} faults for {last}.',{rails:[2,12]}],
  f7:['And another for the fence crew.',{rails:[2,12]},'crew'],
  f9:['{Horse} has had enough of this. That is number {rails}.',{rails:[4,12]}],
  f10:['Down goes {at}. {Faults} faults.',{rails:[2,12]}],
  f11:['One was a pity. Two is a long way down the list.',{rails:2}],
  // A round that has gone. The number is on the board, so the words get short.
  k1:['{Rails} of them now, and {last} rides on.',{rails:[4,20],left:[1,14]},'state'],
  k2:['I will not count them all out loud. {Faults} so far.',{rails:[5,20]},'state count!'],
  k3:['{Left} to jump, and {last} keeps going.',{rails:[4,20],left:[2,10]},'state'],
  k4:['Down as well.',{rails:[4,20]}],
  k5:['That one too.',{rails:[4,20]}],
  k6:['{At} joins the list.',{rails:[4,20]}],
  k7:['And {at}.',{rails:[3,20]}],
  k8:['Another four.',{rails:[3,20]}],
  k9:['The same at {at}.',{rails:[3,20]}],
  k10:['It does not stop.',{rails:[5,20]}],
  k11:['{Faults}, and still {left} jumps from home.',{rails:[4,20],left:[3,12]},'state'],
  k12:['There is work for the fence crew all the way round.',{rails:[5,20],done:[6,20]},'crew'],
  k13:['Not this one either.',{rails:[4,20]}],
  g1:['A hind leg, and it is down.',{hind:true}],
  g2:['The front end was over. The back end was not.',{hind:true}],
  g3:['Caught it behind.',{hind:true}],
  g4:['The last leg over takes it with {him}.',{hind:true,sex:['gelding','stallion']}],
  g5:['The near hind.',{hind:true,leg:'near'}],
  g6:['The off hind.',{hind:true,leg:'off'}],
  g8:['A knee in the rail.',{hind:false}],
  h3:['That is the lead gone.',{stage:'jumpoff',leadClear:true,rails:1,faults:4}],
  h4:['And that is the win. It has gone.',{stage:'jumpoff',leadClear:true,rails:1,faults:4,closer:true}],
  h5:['{Leader} can sit back down.',{stage:'jumpoff',leadClear:true,rails:1,faults:4}],
  h6:['A rail in the jump-off. {Last} is riding for a place now.',{stage:'jumpoff',leadClear:true,rails:1,faults:4}],
  h7:['Quick, but not clear.',{stage:'jumpoff',rails:1,tempo:'quick'}]
 }),
 // The line went too fast to talk. Now it is behind them.
 ...caller('recap',{
  a1:['Two down in that line. {Ats}.',{pair:2}],
  a2:['{Ats}, both on the ground.',{pair:2}],
  a3:['That line cost {last} eight faults.',{pair:2}],
  a4:['Two in a row, {ats}.',{pair:2}],
  a5:['Eight faults in the space of a few strides.',{pair:2}],
  a6:['One after the other, {ats}.',{pair:[2,4]}],
  a7:['Three down in one line. {Ats}.',{pair:3}],
  a8:['Twelve faults between one turn and the next.',{pair:3}],
  a9:['Both parts of the double gone.',{pair:2,is:f=>f.parts===2&&f.elem===2&&f.ats===`${f.num}A + ${f.num}B`}],
  a10:['{Pair} rails out of that line.',{pair:[2,5]}],
  s1:['{Ats} down.',{pair:1}],
  s2:['{Ats} went.',{pair:1}],
  s3:['Both down.',{pair:2}],
  s4:['Two gone.',{pair:2}],
  s5:['One fell.',{pair:1,fell:false}],
  s6:['Both of them.',{pair:2,fell:true}],
  s7:['Down, back there.',{pair:1,fell:false}],
  b15:['{Ats} did not stay up.',{pair:1}],
  b16:['Behind them, {ats} is down.',{pair:1,fell:false}],
  b17:['{Ats} is the one that went.',{pair:1,fell:false}],
  b18:['Four faults, from {ats}.',{pair:1,fell:false,rails:1,faults:4}],
  b19:['That was {ats} you heard.',{pair:1,fell:false}],
  b20:['Make that {faults}. {Ats} fell.',{pair:1,faults:[8,40]}],
  b1:['{Ats} came down on the way through.',{pair:1}],
  b2:['One down back there, at {ats}.',{pair:1}],
  b3:['A rail at {ats}, and clean since.',{pair:1,fell:false}],
  b4:['The damage was at {ats}.',{pair:1,fell:false}],
  b5:['It was {ats} that fell.',{pair:1,fell:false}],
  b6:['{Faults} faults, all of it at {ats}.',{pair:1,fell:false,is:f=>f.faults===4}],
  b7:['First part down, second part up.',{pair:1,fell:false,parts:2,elem:2,is:f=>f.ats===`${f.num}A`}],
  b8:['That was the way in to the double. The way out is standing.',{pair:1,fell:false,parts:2,elem:2,is:f=>f.ats===`${f.num}A`}],
  b9:['You heard that. {Ats} is on the ground.',{pair:1}],
  b10:['Four at {ats}. The rest of the line held.',{pair:1,fell:false}],
  b12:['No clear round. {Ats} saw to that.',{pair:1,fell:false,rails:1}],
  b13:['One rail out of that line, {ats}.',{pair:1,fell:false}],
  b14:['{Ats} fell, and {last} had no time to be sorry about it.',{pair:1,fell:false}]
 }),
 ...expert('why',{
  // Balance lost in the turn.
  t1:['Too quick round the corner. {He} had nothing left under {him} when {he} needed it.',{...down,why:'turn',tempo:['quick','even'],turn:[60,300]},'turn'],
  t2:['The mistake was in the turn. The fence only sent the bill.',{...down,why:'turn',turn:[60,300]},'wise turn'],
  t3:['That turn took {him} on to the forehand, and from there you cannot jump up.',{...down,why:'turn',turn:[60,300]},'turn'],
  t4:['{He} came round on the inside shoulder. You will not get the hind legs out of the way like that.',{...down,why:'turn',hind:true,turn:[60,300]},'turn'],
  t5:['{Straight} metres of straight before it. That is not enough to stand a horse up again.',{...down,why:'turn',straight:[1,7],turn:[60,300]},'turn'],
  t6:['Same turn on half a metre less speed and that stays up.',{...down,why:'turn',tempo:'quick',turn:[60,300]},'turn'],
  t7:['{Last} cut the corner and paid for it with the canter.',{...down,why:'turn',radius:[0,10],turn:[60,300]},'turn'],
  t8:['You want to finish the turn before you start the jump. {She} did both at once.',{...down,why:'turn',straight:[0,6],turn:[60,300]},'wise turn both!'],
  t9:['Off the {hand} rein {he} fell in, and {he} jumped it from there.',{...down,why:'turn',turn:[60,300]},'turn'],
  t10:['The canter fell apart in the corner. All the jump had to come out of {his} back, and it was not enough.',{...down,why:'turn',turn:[60,300]},'turn'],
  t11:['Turns like that need a half-halt before, not during.',{...down,why:'turn',turn:[60,300]},'wise half'],
  t12:['{He} was still leaning when {he} took off.',{...down,why:'turn',straight:[0,7],turn:[60,300]},'turn'],
  t13:['A wider turn there, and I think we are talking about something else.',{...down,why:'turn',radius:[0,10.5],turn:[60,300]},'turn'],
  t14:['When you watch that one again, watch the turn.',{...down,why:'turn',turn:[60,300]},'turn'],
  t15:['It is half a horse’s length of balance, and it is four faults.',{...down,why:['turn','balance']},'balance'],
  t16:['Fast into the turn, slow out of it. It wants to be the other way round.',{...down,why:'turn',turn:[60,300]},'turn'],
  // Out of balance without a turn to blame.
  b1:['{He} was running. A running horse jumps along, not up.',{...down,why:['balance','turn'],tempo:'quick'},'run'],
  b2:['Too much on the forehand.',{...down,why:['balance','turn']},'forehand'],
  b3:['The canter had gone flat by then, and a flat canter makes a flat jump.',{...down,why:['balance','turn'],kind:'vertical'},'flat'],
  b4:['Sit up. If {she} sit{s} up two strides before, {he} comes up with {her}.',{...down,why:['balance','turn'],stage:'first'},'sit'],
  b5:['Long and low to an upright. You get away with that once.',{...down,why:['balance','turn'],kind:'vertical'},'flat'],
  b6:['That was not lost at the fence. It went three strides earlier, with the balance.',{...down,why:'balance'},'balance'],
  b7:['{He} has got strong, and {last} is riding {him} with the hand now. That never makes them careful.',{...down,why:['balance','turn'],tempo:'quick',rails:[1,9]},'strong'],
  b8:['No time to balance {him} between the two. {He} landed running and jumped running.',{...down,why:'balance',strides:[1,3]},'balance'],
  b9:['The first part was fine and the landing was not. So the second part falls.',{...down,why:'balance',elem:2,is:f=>f.pair===1||f.rails===1},'balance'],
  b10:['When the balance goes, the hind end is what you lose first.',{...down,why:['balance','turn'],hind:true},'balance'],
  b12:['The front end is so busy holding {him} up, the back has to look after itself. And it did not.',{...down,why:['balance','turn'],hind:true},'balance'],
  // The aid came too soon.
  e1:['{She} asked a stride too soon and {he} hung there.',{...down,why:'early'},'early'],
  e2:['Leg on too early. By the time {he} left the ground there was nothing behind it.',{...down,why:'early'},'early'],
  e3:['That is the rider’s rail. {He} was told to go before there was anywhere to go to.',{...down,why:'early'},'early'],
  e4:['{Last} could not wait. {She} saw it, and {she} went for it, and the horse was still a stride away.',{...down,why:'early'},'early'],
  e5:['Nothing wrong with the horse. The question came too soon.',{...down,why:'early'},'early'],
  e6:['You can have the right spot and still ask at the wrong moment. That is what that was.',{...down,why:'early'},'early'],
  e8:['A stride early with the leg. The jump goes flat, and the rail goes with it.',{...down,why:'early'},'early'],
  e9:['{He} gave a half-hearted push, because {he} got a half-timed aid.',{...down,why:'early'},'early'],
  e10:['One, two, and then you ask. {She} asked on one.',{...down,why:'early'},'wise early'],
  e11:['If you hurry a horse at the base, {he} leaves a leg behind.',{...down,why:'early',hind:true,sex:['gelding','stallion']},'early'],
  e12:['Everything was right until the last second. Then {she} did something.',{...down,why:'early',balanced:true},'early'],
  e13:['It is the hardest thing in the sport, sitting still when you can see the distance. {She} moved.',{...down,why:'early'},'wise early'],
  // Not enough canter for the width.
  s1:['Not enough canter for that width. {He} was always going to land on the back bar.',{...down,why:'slow',plane:1},'slow'],
  s2:['You cannot jump a wide oxer off a canter like that.',{...down,why:'slow'},'wise slow'],
  s3:['Too careful. An oxer wants to be ridden at.',{...down,why:'slow'},'wise slow'],
  s4:['{He} went high enough. What was missing was length.',{...down,why:'slow',plane:1},'slow'],
  s5:['The engine was idling. Up is fine, but you have to get across as well.',{...down,why:'slow',plane:1},'slow'],
  s7:['Holding, holding, and then {wide} of width to jump. The back bar goes every time.',{...down,why:'slow',plane:1},'slow'],
  s8:['A bit more pace and {he} lands past it.',{...down,why:'slow',plane:1},'slow'],
  s9:['The canter has no reach in it today.',{...down,why:'slow',rails:[2,9]},'slow'],
  // The distance itself, once the rides can say it.
  d1:['Deep. {She} got right underneath it and {he} had no room to fold up.',{...down,why:'deep'},'spot'],
  d2:['{He} was too close to get the front end out of the way.',{...down,why:'deep',hind:false},'spot'],
  l1:['Too far off it. {He} tried for {her}, and that is all you can ask.',{...down,why:'long'},'spot'],
  l2:['A long one, and the back end never caught up.',{...down,why:'long',hind:true},'spot'],
  l3:['{She} stood off that and hoped. Hope is not a distance.',{...down,why:'long'},'wise spot'],
  f1:['Much too fast to that. You cannot back a horse off a fence at that pace.',{...down,why:'fast'},'fast'],
  w1:['That is a tired rail. Nothing wrong except the legs.',{...down,why:'tired'},'tired'],
  n1:['{He} looked at it, and while {he} was looking {he} forgot about {his} feet.',{...down,why:'sight'},'sight'],
  // No single reason was measured.
  x1:['I would ride that one exactly the same way again. It just touched.',{...down,balanced:true,is:f=>f.why===undefined},'none'],
  x2:['Nothing wrong with the ride. The hind leg just trailed.',{...down,balanced:true,hind:true,is:f=>f.why===undefined},'none'],
  x3:['You could have that back tomorrow and it would stay up.',{...down,is:f=>f.why===undefined},'none'],
  x4:['No excuse and no reason. {He} rubbed it and it fell.',{...down,is:f=>f.why===undefined},'none'],
  x5:['A cheap one. {She} will watch that tonight and find nothing.',{...down,balanced:true,is:f=>f.why===undefined},'none'],
  // Whatever the cause.
  z1:['Hind legs. They always look innocent, the hind legs.',{...down,hind:true},'hind'],
  z2:['Front end lovely, back end late.',{...down,hind:true},'hind'],
  z4:['That is the trouble with a back bar. By the time you hear it you are thinking about the next one.',{...down,plane:1,kind:'oxer'},'wise plane'],
  z5:['On the way down {he} dropped the hind legs on to it.',{...down,plane:1,kind:'oxer',hind:true},'plane'],
  z6:['Do not look back. It is not going to climb up again.',{...down,left:[2,14]},'look'],
  z7:['Now ride the next one. People have two down because they are still thinking about the first.',{...down,rails:1,left:[2,14]},'wise look'],
  z8:['You feel that rail in your stomach before you hear it.',{...down,rails:1},'wise feel'],
  z9:['A second one, and now you have to look after the horse. Get {him} home with a good jump.',{...down,rails:2,left:[2,10]},'care'],
  z10:['At this point I would circle, touch my hat and save {him} for another day.',{...down,rails:[4,12],stage:'first'},'care'],
  z11:['I am thinking about tomorrow now. A horse who hits {rails} does not come out the same.',{...down,rails:[3,12]},'care'],
  z12:['Everybody has trouble at {at}, and {last} knew that when {she} walked in.',{...down,here:[4,30]},'fence'],
  z13:['{Here} times now. If I had to jump {at} again today I would come from further out.',{...down,here:[4,30],turn:[60,300]},'fence'],
  z14:['Anywhere else in this ring {at} would be no trouble at all.',{...down,here:[4,30],turn:[60,300]},'fence stands!'],
  // A round that has gone. Nobody who has ridden explains the sixth rail.
  k1:['Everybody who rides has had this round. It does not help while you are in it.',{...down,rails:[4,20]},'sore',2],
  k2:['That many rails are seldom that many mistakes. Mostly it is one, and nobody found the time to mend it.',{...down,rails:[4,20]},'sore',2],
  k3:['This is where you see who somebody is on a bad day.',{...down,rails:[5,20],left:[1,14]},'sore',2],
  k4:['When it goes like this you begin to ride backwards. Leg on, look up.',{...down,rails:[4,20],left:[2,14]},'mend',2],
  k5:['Forget the rails now. Find one good canter and take that home.',{...down,rails:[4,20],left:[2,14]},'mend',2],
  k6:['One fence at a time, and a quiet hand. The score does not matter any more.',{...down,rails:[4,20],left:[2,14]},'mend',2],
  k7:['Make the turns wide and give {him} time to look.',{...down,rails:[4,20],left:[2,14]},'mend',2],
  k8:['{He} has not stopped once. Remember that when it is over, and pat {him} for it.',{...down,rails:[4,20],stops:0},'kind',2],
  k9:['Do not be cross with {him}. {He} does not know what a score is.',{...down,rails:[4,20]},'kind',2],
  k10:['You can always put up a hand and walk out. Nobody who rides would think less of you.',{...down,rails:[5,20],left:[3,14],stage:'first'},'care',2],
  k11:['I would jump two small fences tomorrow and call it a good day.',{...down,rails:[4,20]},'care',2],
  k12:['I would rather say nothing for a fence or two. {She} know{s}.',{...down,rails:[4,20],left:[3,14]},'hush!',2],
  // The same fence, again and again. Nobody needs the reason a tenth time.
  y1:['You could put a chair down at {at} and see the whole class from it.',{...down,here:[6,40]},'fence',2],
  y2:['They have all walked it, they have all watched it, and down it comes.',{...down,here:[6,40]},'fence',2],
  y3:['I have run out of ways to explain {at}. Turn, balance, hind leg. Take your pick.',{...down,here:[9,40],turn:[60,300],hind:true},'fence',2.5],
  y4:['If I still had to go I would think about {at} and nothing else.',{...down,here:[5,40],togo:[2,40]},'fence',2],
  y5:['{Here} at one fence. When that happens you look at the riders first. Then you look at the builder.',{...down,here:[7,40]},'fence',2],
  y6:['Every one of them knew about {at}, and every one of them thought it would be the others.',{...down,here:[8,40]},'fence',2],
  y7:['Same place, same noise.',{...down,here:[6,40]},'fence',2],
  y8:['The builder put it where the canter is worst. That is the job, and it is well done.',{...down,here:[6,40],turn:[90,300]},'fence',2],
  z15:['A clear round is one bad stride away from four faults, all the way home. There was the stride.',{...down,rails:1,faults:4,done:[8,20]},'wise feel'],
  // It was touched and it stayed.
  r1:['Lucky. The balance had gone, and the cup was kind.',{...lucky,why:['turn','balance']},'luck'],
  r2:['That turn nearly cost a rail. {He} was all on the inside leg.',{...lucky,why:'turn',turn:[60,300]},'turn'],
  r3:['The leg came a stride soon there, and {he} saved {her}.',{...lucky,why:'early'},'early'],
  r4:['Take a pull. The next one like that comes down.',{...lucky,tempo:'quick'},'pull'],
  r5:['That will do {him} good. They jump the next one higher after a rap.',{...lucky,rubs:1},'rap'],
  r6:['A hind foot. {He} will not like that, and {he} will not do it again in a hurry.',{...lucky,hind:true},'hind'],
  r8:['It was the back bar, and there was a bit too little canter for it.',{...lucky,plane:1,why:'slow'},'slow'],
  r9:['{Rubs} touches now. {He} is getting closer and closer to them.',{...lucky,rubs:[2,9]},'luck'],
  r10:['You get one of those in a round. Two if your grandmother was good.',{...lucky,rubs:1},'wise luck'],
  r11:['Say thank you, and ride on.',{...lucky},'luck'],
  r13:['Flat over that one. {She} need{s} to sit {him} up before the next.',{...lucky,balanced:false,kind:'vertical'},'flat'],
  // A refusal.
  q1:['Too slow to it. You cannot jump from there, and {he} is right not to try.',{stops:[1,2],stopWhy:'pace'},'stop'],
  q2:['There was no way out of that but to stop.',{stops:[1,2],stopWhy:'request'},'stop'],
  q3:['{He} was never asked. You sit there, waiting for the horse to do it, and the horse is waiting for you.',{stops:[1,2],stopWhy:'request'},'stop'],
  q4:['Crooked to it. From out there {he} sees the wing and not the fence.',{stops:[1,2],stopWhy:'line'},'stop'],
  q5:['Too much of an angle for a horse to make sense of.',{stops:[1,2],stopWhy:'angle'},'stop'],
  q6:['I would not call that naughty. {He} did not have a shot at it.',{stops:[1,2],stopWhy:['request','pace']},'stop'],
  q7:['No leg at the moment {he} wanted it.',{stops:[1,2],stopWhy:'request'},'stop']
 }),
 ...caller('rub',{
  s1:['Touched it.'],s2:['It stays.'],s3:['Rubbed it.'],s4:['Hit, and up.'],s5:['It rattles.'],s6:['Up, just.'],s7:['Leave it there.'],s8:['Got away with it.'],s9:['Ooh. Up.'],s10:['Still there.'],s11:['It held.'],s12:['A touch.'],s13:['Back bar, stays.',{plane:1,kind:'oxer'}],s14:['Behind. Stays.',{hind:true}],
  a1:['That rattled, and it is still there.'],
  a2:['A knock at {at}. The rail stays.'],
  a4:['Did that go? No.'],
  a6:['A hind foot on the rail, and it holds.',{hind:true}],
  a7:['You could hear that one. It is up.'],
  a8:['Rubbed it behind, and left it standing.',{hind:true}],
  a9:['A let-off at {at}.'],
  a10:['The oxer takes a knock and stands.',{kind:'oxer'}],
  a11:['The clear round is still alive. Only just.',{clean:true,done:[4,20]}],
  a12:['Another rub, another rail that stays up.',{rubs:[2,9]}],
  a13:['{Rubs} times {he} has touched one now, and they are all still up.',{rubs:[2,9],rails:0}],
  a14:['{Before} riders have had that down. {Last} has only rubbed it.',{before:[3,30],elem:0}],
  a15:['Wood on hoof at {at}. Nothing falls.'],
  a16:['Everybody looked round for that one. It is in the cups.'],
  a18:['The double, with a rattle in it.',{parts:2,elem:2,is:f=>f.combo===true}],
  a19:['At the last, a rub. It stays.',{final:true}],
  a20:['Heard that? So did {last}.']
 }),
 ...caller('wet',{
  a1:['A foot in the water.'],a2:['In the water. Four.',{faults:4}],a3:['Splash.'],a4:['Not far enough.'],
  a5:['Up goes the flag at the water. Four faults.'],
  a6:['A foot on the tape. Four faults.'],
  a7:['{Horse} has landed short, and the water judge has a flag up.'],
  a8:['The water has got another one.',{waterN:[1,40]}]
 }),
 ...expert('foot',{
  a1:['They look for a print in the plasticine, and they have found one.'],
  a2:['From up here it looked fine. That is why somebody sits down there.'],
  a3:['Nobody feels sorry for you at the water. It costs the same as a rail.'],
  a4:['You need the canter in front of the water, not over it. {She} did not have it.',{tempo:'slow'}],
  a5:['The leg came a stride early, and from there the tape is too far away.',{why:'early'}],
  a6:['Four faults for one wet shoe.'],
  a7:['It is not a fence, it is a distance. You go at it forward and low.',{tempo:['even','slow']}],
  a8:['Not one rail moved, and then the edge of a tape.',{faults:4,rubs:0}],
  a9:['Same answer as for everybody else who has been in there. More canter, sooner.',{waterN:[2,40],tempo:'slow'}]
 }),
 ...caller('stop',{
  a1:['No. {He} has stopped.'],a2:['A stop at {nat}.'],a3:['{Horse} says no.'],a4:['{He} will not have it.'],a5:['A refusal. Four faults.'],a6:['Stopped at {nat}. The clock is still running.'],
  a7:['{Last} was going, and {horse} was not.'],a8:['Down to nothing in front of {nat}.'],a9:['A refusal at the oxer.',{nshape:'oxer'}],a10:['No to the double.',{nshape:'double'}],a11:['Refused, at the vertical.',{nshape:'vertical'}],a12:['Stopped at the water. You see that more than you would think.',{nshape:'water'}],
  a13:['{Horse} has put the brakes on.'],a14:['No jump there. {Faults} faults.'],a15:['Stopped.'],a16:['Oh, {he} has stopped.']
 }),
 ...caller('back',{
  a1:['{Last} brings {horse} round again.',{stops:1}],a2:['The time runs on while they turn.',{stops:1}],a3:['Back to {nat}, and {faults} faults already.',{stops:1}],a4:['They have to go back to the first part of the combination.',{stops:1,nelem:1,nshape:['double','treble']}],a5:['One more stop and it is over.',{stops:1}],a6:['A second try at {nat}.',{stops:1}],a7:['So, a circle, and once more.',{stops:1}],a8:['Four for the stop, and the seconds are extra.',{stops:1,faults:4}]
 }),
 ...expert('back',{
  b1:['Straight back to it, plenty of leg, and do not make a drama of it.',{stops:1}],b2:['Get the canter first. If {she} turn{s} in too short it is the same story.',{stops:1}],b3:['Give {him} a reason to trust you this time.',{stops:1}],b4:['Two beats of patience now, then ride.',{stops:1}],b5:['One smack is for the rider. Leg and voice are for the horse.',{stops:1}],b6:['{He} will jump it now. They usually do.',{stops:1}]
 }),
 // --- Kinds that come with the new rides -----------------------------------------
 ...caller('deep',{
  a1:['Deep.'],a2:['Right underneath it.'],a3:['Close to that one, and up {he} went.',{fell:false}],a4:['In deep, and out again.',{fell:false}]
 }),
 ...expert('deep',{
  b1:['A short one at the bottom.'],b2:['Clever horse. That was a pony jump.',{fell:false,touched:false}],b3:['{She} got too close, and {he} sorted it out.',{fell:false,saved:true}],b4:['You would rather be deep than long. It is safe, if it is not pretty.',{fell:false}]
 }),
 ...caller('long',{
  a1:['Off a long one.'],a2:['That was a flyer.'],a3:['A long way off that.'],a4:['{He} stood off that one.',{fell:false}]
 }),
 ...expert('long',{
  b1:['Brave.',{fell:false}],b2:['Left it standing from there. Not many do.',{fell:false,touched:false}],b3:['{She} saw a long one and {he} believed {her}.',{fell:false}],b4:['You get those when you ride for a gap. Do not try it at the next.',{fell:false}],b5:['{He} saved {her} there.',{fell:false,saved:true}]
 }),
 ...caller('stumble',{
  a1:['A stumble.'],a2:['{He} pecks on landing.',{ago:[0,1.5]}],a3:['Down on a knee, nearly.',{force:[.6,1]}],a4:['{Horse} loses a foot.'],a5:['On {his} nose there, and up again.',{force:[.7,1]}],a6:['Oh, careful. {Last} is still with {him}.',{force:[.5,1]}]
 }),
 ...expert('stumble',{
  b1:['Leave {his} head alone and let {him} find {his} feet.'],b2:['Good seat. If you grab there you both go.',{force:[.5,1]}]
 }),
 ...caller('slip',{
  a1:['A slip in the turn.'],a2:['A foot goes away from {him}.'],a3:['Skated a bit there.'],a4:['{He} loses {his} hind end for a moment, and finds it.',{force:[.4,1]}]
 }),
 ...expert('slip',{
  b1:['On grass it is all about the studs you put in this morning.',{sand:false,indoor:false}],b2:['That will make {him} careful in the next turn.']
 }),
 ...caller('spook',{
  a1:['{He} jumps sideways.'],a2:['Something {he} did not like.'],a3:['{Horse} has seen a ghost.'],a4:['A shy, to the {side}.'],a5:['{Last} had to sit that one out.',{force:[.5,1]}]
 }),
 ...expert('spook',{
  b1:['There is nothing there. Tell {him} that with your leg.'],b2:['Fresh. Better out here than in front of a fence.']
 }),
 ...caller('look',{
  a1:['{He} is looking at that.'],a2:['Ears on stalks.'],a3:['{Horse} has a question about {nat}.'],a4:['Not sure about this one.']
 }),
 ...expert('look',{
  b1:['Leg on. Now.'],b2:['{He} is backing off it.',{force:[.4,1]}],b3:['Looking is fine. Looking makes them jump.',{force:[0,.4]}]
 }),
 ...caller('runout',{
  a1:['{He} is out to the {side}.'],a2:['Past the wing.'],a3:['Run out at {nat}.'],a4:['Round it, not over it.']
 }),
 ...caller('stirrup',{
  a1:['{Last} has lost a stirrup.'],a2:['The {side} iron has gone.'],a3:['A stirrup is flapping.'],a4:['One foot out of the iron.']
 }),
 ...expert('stirrup',{
  b1:['Leave it. Knees on, and jump the next one without.'],b2:['We all did it as children for a reason.'],b3:['Do not look down for it. {He} will go where you look.']
 }),
 ...caller('found',{a1:['Foot back in.'],a2:['Got the iron back.'],a3:['Both feet home again.']}),
 ...caller('unseated',{
  a1:['Nearly off.'],a2:['{Last} is up round {his} ears.',{force:[.5,1]}],a3:['Hanging on there.'],a4:['Out of the saddle, and back in it.']
 }),
 ...expert('unseated',{b1:['Hold the mane. Nobody gives marks for style.'],b2:['Glue. Pure glue.']}),
 ...caller('fall',{
  a1:['{Last} is off.'],a2:['Down goes {last}. The horse is up.',{cause:'rider'}],a3:['They have parted company.'],a4:['A fall. Give them a moment.']
 }),
 ...caller('buck',{a1:['A buck.'],a2:['{Horse} is pleased with that.'],a3:['Up behind.'],a4:['Heels in the air.']}),
 ...expert('buck',{b1:['Full of it. Sit still and say nothing.'],b2:['That is joy, or an opinion.']}),
 ...caller('empty',{a1:['{Horse} is getting tired.'],a2:['The petrol light is on.'],a3:['Running out of puff.']}),
 ...expert('empty',{b1:['Nothing left in the tank. Sit light, and help {him} home.'],b2:['The stride is getting longer and lower. That is tired.'],b3:['It is the horse who jumps all of this. Look after {him}.']})
]
