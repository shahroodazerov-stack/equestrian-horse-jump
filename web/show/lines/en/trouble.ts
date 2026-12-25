// Something has gone wrong, or nearly. First the caller says what fell, then
// the expert says what she saw, and only what was measured.
import {caller,expert,type When} from '../../commentary'
const lucky:When={fell:false,touched:true},down:When={fell:true}

export const trouble=[
 ...caller('rail',{
  // Two words, for the lines where the next fence is already there.
  s1:['Down.'],s2:['Oh, that’s gone.'],s3:['And it’s down.'],s4:['Rail down.'],s5:['Four faults.',{faults:4}],s6:['Eight now.',{faults:8}],s7:['Twelve now.',{faults:12}],s8:['Sixteen.',{faults:16}],s9:['Another one.',{rails:[2,20]}],s10:['And another.',{rails:[3,20]}],s11:['Hit it, down.'],s12:['Oh, no.'],
  s13:['Oh, the oxer.',{kind:'oxer'}],s14:['The vertical’s down.',{kind:'vertical'}],s15:['Back rail.',{kind:'oxer',plane:1}],s16:['Front rail.',{kind:'oxer',plane:0}],s17:['Yep, that’s down.'],s18:['First part’s down.',{elem:1}],s19:['Second part.',{elem:2,parts:2}],s20:['The middle one.',{elem:2,parts:3}],s21:['Last part’s gone.',{elem:3}],
  s22:['And again.',{rails:[2,20]}],s23:['It’s on the floor.'],s24:['That’s gone as well.',{rails:[2,20]}],s25:['Hit it behind.',{hind:true}],s26:['Hind legs.',{hind:true}],s27:['Hit it in front.',{hind:false}],s28:['Oh, the first one’s down.',{first:true}],s29:['There it goes.'],s30:['That’s a rail.',{faults:4}],s31:['{At} is down.'],s32:['{Here:th} one there.',{here:[3,20]}],
  s33:['Down on the way in.',{elem:1}],s34:['Down on the way out.',{is:f=>f.elem===f.parts&&f.parts!>1}],s35:['Twenty.',{faults:20}],s36:['Two down.',{rails:2}],s37:['Three down.',{rails:3}],s38:['{Rails} down now.',{rails:[4,20]}],s39:['Gone behind.',{hind:true}],s40:['Oh dear.',{rails:[3,20]}],
  // It rocked, he had landed, and then it went.
  o1:['Oh, it’s rolled off.',{after:[.1,3]},'',5],o2:['No, it’s gone.',{after:[.1,3]},'',5],o3:['Wait. It’s down.',{after:[.1,3]},'',5],o4:['And there it goes.',{after:[.1,3]},'',5],
  o5:['It stays, it stays. No.',{after:[.2,3]},'',5],
  // With a breath or two of room.
  a1:['And that’s down, the first rail of the round.',{rails:1,faults:4}],
  a2:['{At} comes down. Four faults.',{faults:4}],
  a3:['Oh, and that’s down. {At}.'],
  a4:['Four faults for {last}.',{faults:4}],
  a5:['And that goes. {At}. Four.',{faults:4}],
  a6:['It’s rolled out. Four faults.',{faults:4}],
  a8:['Rail down. {At}.'],
  a9:['Ah, there goes the clear.',{rails:1,faults:4}],
  a10:['Oh, that was going so well.',{rails:1,faults:4,done:[6,20]}],
  a11:['Down at {at}, so no jump-off for {last}.',{rails:1,faults:4,stage:'first'}],
  a12:['It’s down. {Left} still to go.',{rails:1,faults:4,left:[2,6]},'state'],
  a13:['Oh, so close to home as well. {At}.',{rails:1,faults:4,left:[1,3]}],
  a14:['Number one, down.',{first:true}],
  a15:['Down at the very first.',{first:true}],
  a16:['Four faults straight away.',{first:true}],
  a17:['Oh, the last. It’s down.',{final:true}],
  a18:['Last fence, and it’s gone.',{final:true,rails:1}],
  a19:['Oh no, not the last one. Not the last one.',{final:true,rails:1,faults:4}],
  b1:['Back rail of the oxer.',{kind:'oxer',plane:1}],
  b2:['Over the front, but the back rail’s down.',{kind:'oxer',plane:1}],
  b3:['The oxer at {at}, back rail.',{kind:'oxer',plane:1}],
  b4:['Front rail of the oxer.',{kind:'oxer',plane:0}],
  b5:['Front rail at {at}.',{kind:'oxer',plane:0}],
  b6:['The oxer’s down behind.',{kind:'oxer',plane:1,hind:true}],
  b7:['Didn’t quite make the width, so four more.',{kind:'oxer',plane:1,rails:[2,20]}],
  b8:['{Last} has the oxer down.',{kind:'oxer'}],
  c1:['The vertical at {at}, down.',{kind:'vertical',elem:0}],
  c2:['Top rail of the vertical.',{kind:'vertical'}],
  c3:['One metre sixty, and it’s down.',{kind:'vertical',high:160}],
  d1:['First part of the double.',{elem:1,parts:2}],
  d2:['Clean in, and then the second part.',{elem:2,parts:2,is:f=>f.railAt===f.at&&f.rails===1}],
  d4:['Down going in to the double.',{elem:1,parts:2}],
  d5:['That double again. {Num}.',{parts:2,here:[2,20]}],
  d6:['First part of the treble, down.',{elem:1,parts:3}],
  d7:['The middle of the treble.',{elem:2,parts:3}],
  d8:['Oh, the last part of the treble.',{elem:3,parts:3}],
  d9:['The B element. {Before} had it down before.',{elem:2,before:[2,20]}],
  e1:['{At} again. {Here:th} time today.',{here:[3,30]}],
  e2:['{At} again. {Here:th} of the day.',{here:[3,30]}],
  e3:['Another one at {at}.',{here:[2,30]}],
  e4:['{Here} riders now have had that one down.',{here:[4,30],elem:0}],
  e5:['First one we’ve had down at {at}.',{here:1,gone:[6,40]}],
  e6:['First time today that one’s come down. {At}.',{here:1,gone:[10,40]}],
  e7:['Nobody else has had that down today.',{here:1,gone:[8,40]}],
  e8:['{At}. That one again.',{here:[5,30]}],
  e12:['Same fence again, {at}.',{here:[7,40]}],
  e13:['{Here} rails there now. {At}.',{here:[6,40]}],
  e14:['Another one there. {At}.',{here:[5,40]}],
  e15:['{At} again.',{here:[5,40]}],
  e9:['{Here} now, at this fence.',{here:[3,30]}],
  e10:['And that’s another one at that fence.',{here:[5,30],is:f=>f.at===f.worst}],
  f1:['Two down for {last}.',{rails:2}],
  f2:['Eight faults now.',{faults:8}],
  f3:['Second rail, at {at}.',{rails:2}],
  f4:['{Rails} rails on the ground, {left} jumps to go.',{rails:[2,12],left:[2,14]},'state'],
  f5:['Oh, it’s one of those rounds.',{rails:[3,12]}],
  f6:['{Faults} faults, {last}.',{rails:[2,12]}],
  f7:['More work for the arena crew.',{rails:[2,12]},'crew'],
  f9:['{Horse} has had enough, I think. That’s number {rails}.',{you:false,rails:[4,12]}],
  f10:['Down goes {at}. {Faults} faults.',{rails:[2,12]}],
  f11:['And a second one. Eight.',{rails:2,faults:8}],
  g1:['Hind leg, and it’s down.',{hind:true}],
  g2:['Clear in front, but not behind.',{hind:true}],
  g3:['Caught it behind.',{hind:true}],
  g4:['Just the last hind leg.',{hind:true}],
  g5:['Near hind.',{hind:true,leg:'near'}],
  g6:['Off hind.',{hind:true,leg:'off'}],
  g8:['Front legs, and it’s down.',{hind:false}],
  // A round that has gone. The number is on the board, so the words get short.
  k1:['{Rails} of them now.',{rails:[4,20]},'state'],
  k2:['I’ve lost count. {Faults}, is it.',{rails:[5,20]},'state count!'],
  k3:['{Left} to jump, still going.',{rails:[4,20],left:[2,10]},'state'],
  k4:['That’s down as well.',{rails:[4,20]}],
  k5:['And that one.',{rails:[4,20]}],
  k6:['{At} as well.',{rails:[4,20]}],
  k7:['And {at}.',{rails:[3,20]}],
  k8:['Another four.',{rails:[3,20]}],
  k9:['Same at {at}.',{rails:[3,20]}],
  k10:['Oh, come on.',{rails:[5,20]}],
  k11:['{Faults}. {Left} still to go.',{rails:[4,20],left:[3,12]},'state'],
  k13:['No, that’s gone.',{rails:[4,20]}],
  h3:['And that’s the lead gone.',{stage:'jumpoff',leadClear:true,rails:1,faults:4}],
  h4:['And that’s the win gone.',{stage:'jumpoff',leadClear:true,rails:1,faults:4,closer:true}],
  h5:['{Leader} can relax for now.',{stage:'jumpoff',leadClear:true,rails:1,faults:4}],
  h6:['Rail down, so it’s only for a place now.',{stage:'jumpoff',leadClear:true,rails:1,faults:4}],
  h7:['Quick, but not clear.',{stage:'jumpoff',rails:1,tempo:'quick'}]
 }),
 // The line went too fast to talk. Now it is behind them.
 ...caller('recap',{
  a1:['Two down in that line. {Ats}.',{pair:2}],
  a2:['{Ats}, both down.',{pair:2}],
  a3:['Eight faults in that line.',{pair:2}],
  a4:['Two in a row, {ats}.',{pair:2}],
  a5:['Eight faults, just like that.',{pair:2}],
  a6:['One after the other, {ats}.',{pair:[2,4]}],
  a7:['Three down in one line. {Ats}.',{pair:3}],
  a8:['Three rails and twelve faults, just in that line.',{pair:3}],
  a9:['Both parts of the double gone.',{pair:2,is:f=>f.parts===2&&f.elem===2&&f.ats===`${f.num}A + ${f.num}B`}],
  a10:['{Pair} rails in that line.',{pair:[2,5]}],
  s1:['{Ats} down.',{pair:1}],
  s2:['{Ats} went.',{pair:1}],
  s3:['Both down.',{pair:2}],
  s4:['Two gone.',{pair:2}],
  s5:['One down there.',{pair:1,fell:false}],
  s6:['Both of them.',{pair:2,fell:true}],
  s7:['Down, back there.',{pair:1,fell:false}],
  b15:['{Ats} didn’t stay up.',{pair:1}],
  b16:['{Ats} is down behind them.',{pair:1,fell:false}],
  b17:['{Ats} went, back there.',{pair:1,fell:false}],
  b18:['Four faults, {ats}.',{pair:1,fell:false,rails:1,faults:4}],
  b19:['You heard that one. {Ats}.',{pair:1,fell:false}],
  b20:['Make that {faults}. {Ats} fell.',{pair:1,faults:[8,40]}],
  b1:['{Ats} came down on the way through.',{pair:1}],
  b2:['One down back there, at {ats}.',{pair:1}],
  b3:['Rail down at {ats}, clear since then.',{pair:1,fell:false}],
  b4:['{Ats}, that’s the one that’s down.',{pair:1,fell:false}],
  b5:['It fell behind them. {Ats}.',{pair:1,fell:false}],
  b6:['{Faults} faults, just {ats}.',{pair:1,fell:false,is:f=>f.faults===4}],
  b7:['First part down, second part up.',{pair:1,fell:false,parts:2,elem:2,is:f=>f.ats===`${f.num}A`}],
  b8:['First part of the double down, second part fine.',{pair:1,fell:false,parts:2,elem:2,is:f=>f.ats===`${f.num}A`}],
  b9:['Yeah, {ats} is on the ground.',{pair:1}],
  b10:['Four at {ats}. The rest of the line’s still up.',{pair:1,fell:false}],
  b12:['So no clear round, {ats} is down.',{pair:1,fell:false,rails:1}],
  b13:['Just the one down in that line, {ats}.',{pair:1,fell:false}],
  b14:['{Ats} fell. {Last} probably didn’t even hear it.',{pair:1,fell:false}]
 }),
 ...expert('why',{
  // Balance lost in the turn.
  t1:['Bit too quick round that corner, and then there was nothing left at the fence.',{...down,why:'turn',tempo:['quick','even'],turn:[60,300]},'turn'],
  t2:['It’s the turn more than the fence, isn’t it.',{...down,why:'turn',turn:[60,300]},'turn'],
  t3:['{He} came out of that turn on the forehand, and you can’t really jump from there.',{...down,why:'turn',turn:[60,300]},'turn'],
  t4:['Came round on {his} inside shoulder and never got the hind legs up.',{...down,why:'turn',hind:true,turn:[60,300]},'turn'],
  t5:['Yeah, only a stride or two straight to that. Not a lot.',{...down,why:'turn',straight:[2,7],turn:[60,300]},'turn'],
  t6:['Slightly slower in that turn and I think it’s fine.',{...down,why:'turn',tempo:'quick',turn:[60,300]},'turn'],
  t7:['Cut the corner a bit there and lost the canter.',{...down,why:'turn',radius:[0,10],turn:[60,300]},'turn'],
  t8:['{She} {was} still turning when {he} took off, nearly.',{...down,why:'turn',straight:[0,6],turn:[60,300]},'turn both!'],
  t9:['{He} fell in a bit off the {hand} rein there.',{...down,why:'turn',turn:[60,300]},'turn'],
  t10:['Lost the canter in the corner, and then you’re just hoping.',{...down,why:'turn',turn:[60,300]},'turn'],
  t11:['Could have done with a half-halt before that turn.',{...down,why:'turn',turn:[60,300]},'half'],
  t12:['{He} was still leaning in when {he} jumped.',{...down,why:'turn',straight:[0,7],turn:[60,300]},'turn'],
  t13:['If {she} just go{es} a bit wider there, I think that stays up.',{...down,why:'turn',radius:[0,10.5],turn:[60,300]},'turn'],
  t14:['Have a look at the turn when they show it again. That’s where it was.',{...down,why:'turn',turn:[60,300]},'turn'],
  t15:['{He} was just a bit off balance.',{...down,why:['turn','balance']},'balance'],
  t16:['{She} went into that turn quick and came out slow.',{...down,why:'turn',turn:[60,300]},'turn'],
  // Out of balance without a turn to blame.
  b1:['{He} was running a bit there and got too flat.',{...down,why:['balance','turn'],tempo:'quick'},'run'],
  b2:['Too much on the forehand.',{...down,why:['balance','turn']},'forehand'],
  b3:['Yeah, flat. The canter had gone a bit flat before that.',{...down,why:['balance','turn'],kind:'vertical'},'flat'],
  b4:['{She} need{s} to sit up a bit sooner there.',{...down,why:['balance','turn'],stage:'first'},'sit'],
  b5:['Too long and low to a vertical.',{...down,why:['balance','turn'],kind:'vertical'},'flat'],
  b6:['It was wrong three strides out, really, {he} was a bit unbalanced.',{...down,why:'balance'},'balance'],
  b7:['{He\'s} got strong, and {she\'s} pulling now.',{...down,why:['balance','turn'],tempo:'quick',rails:[1,9]},'strong'],
  b8:['No time to get {him} back in between those two.',{...down,why:'balance',strides:[1,3]},'balance'],
  b9:['Landed a bit all over the place after the first part, and there’s the second.',{...down,why:'balance',elem:2,is:f=>f.pair===1||f.rails===1},'balance'],
  b10:['Lost {his} balance, and it’s the hind legs that hit it.',{...down,why:['balance','turn'],hind:true},'balance'],
  b12:['Heavy in front, so {he\'s} left the hind legs behind a bit.',{...down,why:['balance','turn'],hind:true},'balance'],
  // The aid came too soon.
  e1:['{She} asked a stride too soon there.',{...down,why:'early'},'early'],
  e2:['Leg on too early, and then {he\'s} got nothing left at the fence.',{...down,why:'early'},'early'],
  e3:['That one’s the rider, asking too early.',{...down,why:'early'},'early'],
  e4:['Just couldn’t wait. The horse was still a stride away.',{...down,why:'early'},'early'],
  e5:['That’s not the horse’s fault, {she} went too early.',{...down,why:'early'},'early'],
  e6:['Distance was fine, but {she} asked too soon.',{...down,why:'early'},'early'],
  e8:['Bit early with the leg, bit flat, down it comes.',{...down,why:'early'},'early'],
  e9:['The leg came too soon there and {he} wasn’t sure what {she} wanted.',{...down,why:'early'},'early'],
  e10:['That’s too early, {she} could wait one more.',{...down,why:'early'},'early'],
  e11:['Hurried {him} at the bottom of the fence and {he\'s} left a leg.',{...down,why:'early',hind:true},'early'],
  e12:['It was all fine and then {she} moved.',{...down,why:'early',balanced:true},'early'],
  e13:['{She} saw it and went a bit too soon.',{...down,why:'early'},'early'],
  // Not enough canter for the width.
  s1:['Not enough canter for that. {He} was always going to land on the back rail.',{...down,why:'slow',plane:1},'slow'],
  s2:['Too slow to that oxer.',{...down,why:'slow'},'slow'],
  s3:['Bit too careful. You’ve got to ride at an oxer like that.',{...down,why:'slow'},'slow'],
  s4:['High enough, just not far enough.',{...down,why:'slow',plane:1},'slow'],
  s5:['Never had the canter to get across it.',{...down,why:'slow',plane:1},'slow'],
  s7:['That’s a wide one, and {she} came in holding.',{...down,why:'slow',plane:1},'slow'],
  s8:['Bit more pace and it’s fine.',{...down,why:'slow',plane:1},'slow'],
  s9:['There’s just not enough canter today.',{...down,why:'slow',rails:[2,9]},'slow'],
  // The distance itself, once the rides can say it.
  d1:['Too deep, {he} got right underneath it.',{...down,why:'deep'},'spot'],
  d2:['Got too close, and {he} couldn’t get {his} front legs out of the way.',{...down,why:'deep',hind:false},'spot'],
  l1:['{He} tried, but it was too far off.',{...down,why:'long'},'spot'],
  l2:['Long one, that, and the hind legs never got there.',{...down,why:'long',hind:true},'spot'],
  l3:['Oh, that was miles off.',{...down,why:'long'},'spot'],
  f1:['Much too fast to that.',{...down,why:'fast'},'fast'],
  w1:['{He\'s} just tired, I think.',{...down,why:'tired'},'tired'],
  n1:['{He} was looking at something there, and it wasn’t the fence.',{...down,why:'sight'},'sight'],
  // No single reason was measured.
  x1:['Don’t know. I thought {she} rode that well, actually.',{...down,balanced:true,is:f=>f.why===undefined},'none'],
  x2:['There’s nothing wrong with that, {he} just left a hind leg.',{...down,balanced:true,hind:true,is:f=>f.why===undefined},'none'],
  x3:['That’s unlucky.',{...down,is:f=>f.why===undefined},'none'],
  x4:['{He} just rubbed it, it didn’t need much.',{...down,is:f=>f.why===undefined},'none'],
  x5:['Bit of a cheap one, that.',{...down,balanced:true,is:f=>f.why===undefined},'none'],
  // Whatever the cause.
  z1:['Just the hind legs again.',{...down,hind:true,rails:[2,20]},'hind'],
  z2:['Really good in front, just late behind.',{...down,hind:true},'hind'],
  z5:['Came down on the back rail with the hind legs.',{...down,plane:1,kind:'oxer',hind:true},'plane'],
  z6:['Never mind. Next one.',{...down,left:[2,14]},'look'],
  z7:['Forget it, ride the next one.',{...down,rails:1,left:[2,14]},'look'],
  z8:['Oh, that’s annoying.',{...down,rails:1},'feel'],
  z9:['That’s two. {She} can just give {him} an easy round now.',{...down,rails:2,left:[2,10]},'care'],
  z10:['I might pull up here, you know, and save {him} for tomorrow.',{...down,you:false,rails:[4,12],stage:'first'},'care'],
  z11:['{He\'s} hit a few now. I’d be a bit worried about {him}.',{...down,rails:[3,12]},'care'],
  z12:['Everybody’s having trouble at {at}.',{...down,here:[4,30]},'fence'],
  z13:['{Here} times now. I’d come from further out to that.',{...down,here:[4,30],turn:[60,300]},'fence'],
  z14:['That fence is hard because it comes right off the turn.',{...down,here:[4,30],turn:[60,300]},'fence stands!'],
  // A round that has gone. Nobody who has ridden explains the sixth rail.
  k1:['We’ve all had a round like this.',{...down,rails:[4,20]},'sore',2],
  k2:['I don’t know what to say, really.',{...down,you:false,rails:[4,20]},'sore',2],
  k3:['Not much fun, this, for either of them.',{...down,you:false,rails:[5,20],left:[1,14]},'sore',2],
  k4:['Leg on, look up, come on.',{...down,rails:[4,20],left:[2,14]},'mend',2],
  k5:['Just get a good canter and get {him} home.',{...down,rails:[4,20],left:[2,14]},'mend',2],
  k6:['One at a time now.',{...down,rails:[4,20],left:[2,14]},'mend',2],
  k7:['I’d go wide everywhere now and take the pressure off.',{...down,rails:[4,20],left:[2,14]},'mend',2],
  k8:['Good horse, mind you, {he} has not stopped once.',{...down,rails:[4,20],stops:0},'kind',2],
  k9:['It’s not {his} fault.',{...down,rails:[4,20]},'kind',2],
  k10:['{She} could put a hand up here and nobody would mind.',{...down,you:false,rails:[5,20],left:[3,14],stage:'first'},'care',2],
  k11:['Something small tomorrow, I think.',{...down,rails:[4,20]},'care',2],
  k12:['Yeah. No.',{...down,you:false,rails:[4,20],left:[3,14]},'hush!',2],
  // The same fence, again and again.
  y1:['It’s this fence again. {At}.',{...down,here:[6,40]},'fence',2],
  y2:['They’ve all walked it, they’ve all seen it, and it’s still coming down.',{...down,here:[6,40]},'fence',2],
  y3:['I’ve run out of things to say about {at}.',{...down,here:[9,40],turn:[60,300],hind:true},'fence',2.5],
  y4:['If I still had to go I’d be thinking about {at}, I can tell you.',{...down,here:[5,40],togo:[2,40]},'fence',2],
  y5:['{Here} at one fence, that’s a lot.',{...down,here:[7,40]},'fence',2],
  y6:['And they all know about it by now. {At}.',{...down,here:[8,40]},'fence',2],
  y7:['Same again.',{...down,here:[6,40]},'fence',2],
  y8:['It’s in an awkward place, that one, right after the turn.',{...down,here:[6,40],turn:[90,300]},'fence',2],
  z15:['Oh, what a shame. It was really good up to there.',{...down,rails:1,faults:4,done:[8,20]},'feel'],
  // It was touched and it stayed.
  r1:['Lucky, because {he} was a bit unbalanced there.',{...lucky,why:['turn','balance']},'luck'],
  r2:['Nearly. That was the turn again, {he} was leaning.',{...lucky,why:'turn',turn:[60,300]},'turn'],
  r3:['Leg a bit early there, and {he\'s} helped {her} out.',{...lucky,why:'early'},'early'],
  r4:['That was nearly down, {she} want{s} to slow down a bit.',{...lucky,tempo:'quick'},'pull'],
  r5:['{He\'ll} have felt that and might jump the next one higher.',{...lucky,rubs:1},'rap'],
  r6:['Hind foot, that was.',{...lucky,hind:true},'hind'],
  r8:['The back rail. Could do with a bit more canter.',{...lucky,plane:1,why:'slow'},'slow'],
  r9:['{Rubs} touches now, {he\'s} getting closer.',{...lucky,rubs:[2,9]},'luck touches'],
  r10:['You’re allowed one of those.',{...lucky,rubs:1},'luck'],
  r11:['Ooh, I’ll take that.',{...lucky},'luck'],
  r13:['Bit flat, that. {She} need{s} to sit {him} up now.',{...lucky,balanced:false,kind:'vertical'},'flat'],
  // A refusal.
  q1:['Too slow. {He} couldn’t have jumped it from there.',{stops:[1,2],stopWhy:['pace','slow']},'stop'],
  q2:['Yeah, there was no way of jumping that.',{stops:[1,2],stopWhy:'request'},'stop'],
  q3:['Nobody told {him} to jump, {she} just sat there.',{stops:[1,2],stopWhy:'request'},'stop'],
  q4:['It was crooked, {he} was looking at the wing.',{stops:[1,2],stopWhy:'line'},'stop'],
  q5:['Too much of an angle, that.',{stops:[1,2],stopWhy:'angle'},'stop'],
  q6:['I don’t think that’s naughty, {he} couldn’t do anything else.',{stops:[1,2],stopWhy:['request','pace']},'stop'],
  q7:['{He} needed some leg there and didn’t get it.',{stops:[1,2],stopWhy:'request'},'stop'],
  q8:['The canter had gone before {he} ever got there.',{stops:[1,2],stopWhy:'slow'},'stop'],
  q9:['{He} had a look, and then {he} had a better look.',{stops:[1,2],stopWhy:'sight'},'stop'],
  q10:['Something about that fence bothers {him}.',{stops:[1,2],stopWhy:'sight'},'stop'],
  q11:['I don’t think {he\'s} ever seen one like that.',{stops:1,stopWhy:'sight'},'stop'],
  q12:['It hasn’t been much fun for {him} so far, and now {he} doesn’t want to.',{stops:[1,2],stopWhy:'trust'},'stop'],
  q13:['{He\'s} lost a bit of confidence. One good jump and it’s back.',{stops:[1,2],stopWhy:'trust'},'stop'],
  q14:['I’d be kind to {him} now, {he\'s} worried.',{stops:[1,2],stopWhy:'trust'},'stop'],
  q15:['They met that completely wrong, so I don’t blame {him}.',{stops:[1,2],stopWhy:'distance'},'stop'],
  q16:['Half a stride out, and a lot of horses would stop there.',{stops:[1,2],stopWhy:'distance'},'stop'],
  q17:['{He} looked at the size of it and thought about it a bit too long.',{stops:[1,2],stopWhy:'height'},'stop'],
  q18:['{He} didn’t think {he} could get over that.',{stops:[1,2],stopWhy:'height'},'stop'],
  q19:['Much too fast. {He} never had time to see what it was.',{stops:[1,2],stopWhy:'fast'},'stop'],
  q20:['Go a bit slower to it and {he\'ll} jump it.',{stops:[1,2],stopWhy:'fast'},'stop'],
  q21:['{He} got {his} shoulder out and {she} couldn’t stop that.',{stops:[1,2],stopWhy:'line',is:f=>!!f.side},'stop'],
  q22:['You need both legs on to that one, or {he} just drifts out.',{stops:[1,2],stopWhy:'line'},'stop'],
  q23:['Get in front of it, dead straight, and {he\'ll} go.',{stops:1,stopWhy:'line'},'stop']
 }),
 ...caller('rub',{
  s1:['Touched it.'],s2:['It stays.'],s3:['Rubbed it.'],s4:['Hit it. Still up.'],s5:['Rattled that.'],s6:['Just stays up.'],s7:['Ooh, stay there.'],s8:['Got away with it.'],s9:['Ooh. Up.'],s10:['Still there.'],s11:['It held.'],s12:['Just a touch.'],s13:['Back rail, stays.',{plane:1,kind:'oxer'}],s14:['Touched it behind.',{hind:true}],
  a1:['That rattled, but it’s still there.'],
  a2:['Knock at {at}, and it stays.'],
  a4:['Did that go? No.'],
  a6:['Hind foot on the rail, and it stays up.',{hind:true}],
  a7:['You could hear that one, but it’s up.'],
  a8:['Rubbed it behind, and it’s fine.',{hind:true}],
  a9:['Bit of luck at {at}.'],
  a10:['Hit the oxer, and it stays.',{kind:'oxer'}],
  a11:['Ooh. Still clear. Just.',{clean:true,done:[4,20]}],
  a12:['Touched another one and it stays up.',{rubs:[2,9]}],
  a13:['{Rubs} times {he\'s} touched one now, and they’re all still up.',{rubs:[2,9],rails:0},'touches'],
  a14:['{Before} riders have had that down. {Last} just touches it.',{before:[3,30],elem:0}],
  a15:['Hit {at}, and it’s stayed.'],
  a16:['I really thought that was gone.'],
  a18:['Through the double, with a bit of a rattle.',{parts:2,elem:2,is:f=>f.combo===true}],
  a19:['Touched the last, and it stays.',{final:true}],
  a20:['Oh, that moved. Still up.']
 }),
 ...caller('wet',{
  a1:['A foot in the water.'],a2:['In the water. Four.',{faults:4}],a3:['Oh, splash.'],a4:['Not far enough.'],
  a5:['Flag’s up at the water, so four faults.'],
  a6:['Foot on the tape. Four faults.'],
  a7:['{Horse} landed short there, and the flag’s up.'],
  a8:['And another one in the water.',{waterN:[1,40]}]
 }),
 ...expert('foot',{
  a1:['They’ll have found a mark on the tape.'],
  a2:['I couldn’t see it from here, but the judge did.'],
  a3:['Four faults for that, it’s so annoying, the water.'],
  a4:['Needed more canter to that.',{tempo:'slow'}],
  a5:['Took off too early, so {he} was never going to make it.',{why:'early'}],
  a6:['Just one foot, I think.'],
  a7:['Bit more pace to it and {he\'s} fine.',{tempo:['even','slow']}],
  a8:['Hasn’t touched a rail, and then the water. Oh dear.',{faults:4,rubs:0}],
  a9:['Same as the others, not enough canter.',{waterN:[2,40],tempo:'slow'}]
 }),
 ...caller('stop',{
  a1:['Oh, {he\'s} stopped.'],a2:['Stop at {nat}.'],a3:['{Horse} says no.'],a4:['No. No, {he} won’t go.'],a5:['Refusal. Four faults.'],a6:['Stopped at {nat}. Clock’s still running.'],
  a7:['Oh. Stopped.'],a8:['Stopped, right in front of {nat}.'],a9:['Refusal at the oxer.',{nshape:'oxer'}],a10:['Stopped at the double.',{nshape:'double'}],a11:['Refused, at the vertical.',{nshape:'vertical'}],a12:['Stopped at the water.',{nshape:'water'}],
  a13:['{Horse} puts the brakes on.'],a14:['No jump there. {Faults} faults.'],a15:['Stopped.'],a16:['No. {He} has stopped.']
 }),
 ...caller('back',{
  a1:['{Last} comes round again.',{stops:1}],a2:['And the clock’s still running.',{stops:1}],a3:['Back to {nat}. {Faults} faults already.',{stops:1}],a4:['They have to go back to the first part of the combination.',{stops:1,stood:[2,3]}],a5:['One more stop and that’s it.',{stops:1}],a6:['Second try at {nat}.',{stops:1}],a7:['So, round again.',{stops:1}],a8:['Four for the stop, and it’s costing time as well.',{stops:1,faults:4}]
 }),
 ...expert('back',{
  b1:['Just come straight back round, leg on.',{stops:1}],b2:['Get a proper canter first and don’t turn in too short.',{stops:1}],b3:['Give {him} a good ride to it this time.',{stops:1}],b4:['Take a second, then go again.',{stops:1}],b5:['Come on, leg, and keep it on.',{stops:1}],b6:['{He\'ll} jump it this time, I think.',{stops:1}]
 }),
 // --- Kinds that come with the new rides -----------------------------------------
 ...caller('deep',{
  a1:['Deep.'],a2:['Right underneath it.'],a3:['Close to that one, but over.',{fell:false}],a4:['Bit deep, but it’s fine.',{fell:false}]
 }),
 ...expert('deep',{
  b1:['Got a bit close there.'],b2:['Clever horse, {he} got {himself} out of that.',{fell:false,touched:false}],b3:['Too close, and {he\'s} sorted it out for {her}.',{fell:false,saved:true}],b4:['Bit deep, but safe enough.',{fell:false}]
 }),
 ...caller('long',{
  a1:['Off a long one.'],a2:['Whoa, long.'],a3:['Long way off that.'],a4:['Stood right off that one.',{fell:false}]
 }),
 ...expert('long',{
  b1:['Brave.',{fell:false}],b2:['From there? And clear. Wow.',{fell:false,touched:false}],b3:['Long one, and {he} just went with {her}.',{fell:false}],b4:['Don’t want to do that again at the next.',{fell:false}],b5:['{He\'s} saved {her} there.',{fell:false,saved:true}]
 }),
 ...caller('stumble',{
  a1:['Stumble.'],a2:['Pecks a bit on landing.',{ago:[0,1.5]}],a3:['Oh, nearly down there.',{force:[.6,1]}],a4:['{Horse} trips.'],a5:['On {his} nose, and up again.',{force:[.7,1]}],a6:['Oh, careful. {Last} is still on.',{force:[.5,1]}]
 }),
 ...expert('stumble',{
  b1:['Just give {him} the rein, let {him} find {his} feet.'],b2:['Sat that really well.',{force:[.5,1]}]
 }),
 ...caller('slip',{
  a1:['Slips in the turn.'],a2:['Ooh, lost a foot there.'],a3:['Bit of a slip.'],a4:['Hind end went for a second, but {he\'s} all right.',{force:[.4,1]}]
 }),
 ...expert('slip',{
  b1:['I wonder what studs {he\'s} got in today.',{sand:false,indoor:false}],b2:['{He\'ll} be a bit careful in the next turn now.']
 }),
 ...caller('spook',{
  a1:['Oh, jumps sideways.'],a2:['Didn’t like something there.'],a3:['{Horse} has seen something.'],a4:['Shies to the {side}.'],a5:['{Last} did well to sit that.',{force:[.5,1]}]
 }),
 ...expert('spook',{
  b1:['There’s nothing there, just put your leg on.'],b2:['Bit fresh, isn’t {he}.']
 }),
 ...caller('look',{
  a1:['{He\'s} having a look.'],a2:['Ears right up.'],a3:['{Horse} isn’t sure about that.'],a4:['Not sure about this one.']
 }),
 ...expert('look',{
  b1:['Leg on. Now.'],b2:['{He\'s} backing off.',{force:[.4,1]}],b3:['Having a look, that’s fine.',{force:[0,.4]}]
 }),
 ...caller('runout',{
  a1:['Out to the {side}.'],a2:['Past it.'],a3:['Run out at {nat}.'],a4:['Oh, {he\'s} gone round it.']
 }),
 ...caller('stirrup',{
  a1:['{Last} has lost a stirrup.'],a2:['Lost the {side} stirrup.'],a3:['There’s a stirrup gone.'],a4:['One foot out.']
 }),
 ...expert('stirrup',{
  b1:['Just leave it and jump.'],b2:['Oh, that’s horrible, over these.'],b3:['Don’t look down for it.']
 }),
 ...caller('found',{a1:['Foot back in.'],a2:['Got the stirrup back.'],a3:['And it’s back.']}),
 // Most of the time only the seat was lost for a stride. Nobody is nearly off then.
 ...caller('unseated',{
  a5:['Bit loose in the saddle there.',{force:[0,.33]}],a6:['A bump in the saddle.',{force:[0,.33]}],
  a1:['Nearly off.',{force:[.33,1]}],a2:['{Last} is right up {his} neck.',{force:[.5,1]}],a3:['Hanging on there.',{force:[.33,1]}],a4:['Oh. No, still on.',{force:[.33,1]}]
 }),
 ...expert('unseated',{
  b3:['Sit down, shoulders back.',{force:[0,.33]}],b4:['Got left behind a touch there.',{force:[0,.33]}],
  b1:['Hold on to the mane.',{force:[.33,1]}],b2:['How {is} {she} still on.',{force:[.33,1]}]
 }),
 ...caller('fall',{
  a1:['Oh, {last} is off.'],a2:['{Last} is off. The horse is fine.',{cause:'rider'}],a3:['Oh, that’s a fall.'],a4:['A fall, so let’s give them a moment.']
 }),
 ...caller('buck',{a1:['A buck.'],a2:['{Horse} is enjoying that.'],a3:['Big buck, that.'],a4:['Oh, hello.']}),
 ...expert('buck',{b1:['Just sit still.'],b2:['Pleased with {himself}, isn’t {he}.']}),
 ...caller('broke',{
  a1:['Oh, into trot.'],a2:['Broken into trot there.'],a3:['Lands, and trots.',{ago:[0,1.4]}],a4:['{Horse} is trotting.'],a5:['Lost the canter on landing.',{ago:[0,1.4]}],
  a6:['Trotting towards {nat}.',{to:[1.6,5]}],a7:['Trotting again.',{trots:[2,20]}],a8:['And that’s a trot.'],a9:['Back in trot, {last} has to start again.',{to:[2.5,9]}]
 }),
 ...expert('broke',{
  b1:['Leg. {He} needs the leg as soon as {he} lands.',{ago:[0,2.6]}],
  b2:['Nothing left in that canter when {he} landed.',{ago:[0,2.6]}],
  b3:['{She} took the leg off over the fence. Happens to everybody.',{ago:[0,2.6],trots:1}],
  b4:['Get the canter back first, the fence can wait.',{to:[2.2,9]}],
  b5:['{He\'s} tired, it’s hard work to keep {him} going now.',{cause:'tired'}],
  b6:['{He} isn’t in front of the leg today.',{trots:[3,20]}],
  b7:['That’ll cost them time.',{stage:['jumpoff','only']}],
  b8:['{She} need{s} to ride away from the fences, {he} won’t do it on {his} own.',{trots:[2,20],ago:[0,2.6]}]
 }),
 ...caller('neat',{t1:['Out of a trot.',{trot:true,fell:false},'',6],t2:['Over it from a trot.',{trot:true,fell:false},'',6]}),
 ...expert('neat',{t1:['You can jump it out of a trot, I just wouldn’t choose to.',{trot:true,fell:false},'',6],t2:['Trotted in and jumped it. Good horse.',{trot:true,fell:false,touched:false},'',6]}),
 ...caller('empty',{a1:['{Horse} is getting tired.'],a2:['Looking tired now.'],a3:['Running out of puff.']}),
 ...expert('empty',{b1:['There’s nothing left, just help {him} home.'],b2:['You can see the canter going, {he\'s} tired.'],b3:['Look after {him} now.']})
]
