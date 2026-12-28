// Across the country: over timber, brush, ditches and water, with a long gallop between
// them. The fences have names (content/country.ts), nothing falls, and there is time to
// say nothing. What a horse does with his feet is the same as in the ring, so those
// lines are shared.
import {caller,expert,type Line,type When} from '../../commentary'
import {trouble} from './trouble'
const well:When={fell:false,touched:false},home:When={clean:true}
const same=/^(stumble|slip|spook|look|stirrup|found|unseated|buck|empty|deep|long)\.|^stop\.c(a1|a3|a4|a7|a13|a15|a16)$|^why\.eq[12367]$|^runout\.c(a1|a2)$|^fall\.c(a1|a3|a4)$|^back\.eb[1-4]$/

export const woods:readonly Line[]=[
 ...trouble.filter(l=>same.test(l.id)&&l.id!=='deep.ca3'),
 // --- In the start box ---------------------------------------------------------------
 ...caller('who',{
  w1:['In the start box, {rider}, with {horse}.'],
  w2:['Next out on the course, {rider}, on {horse}.'],
  w3:['{Rider}, for {country}, and {horse}.'],
  w4:['And next, {rider}, on {horse}.'],
  w5:['Here’s {horse}, with {rider}.'],
  w6:['{Horse}, {rider}, and the whole course in front of them.'],
  w7:['Last out today, {rider}, on {horse}.',{closer:true,of:[4,80]},undefined,-1.5],
  w8:['And now {rider}, riding {horse}.']
 }),
 ...caller('start',{
  w1:['Out of the box.'],w2:['And off they go.'],w3:['Away they go.'],w4:['{Last} is on the way.'],w5:['{Horse} is out on the course.'],w6:['Out they come.']
 }),
 ...expert('start',{
  w1:['Forward to the first one, please.'],w2:['Just find your gallop.'],w3:['First couple are friendly.']
 }),
 // The log on its clips: the one thing out here that comes down.
 ...caller('rail',{
  l1:['That’s broken the clip.'],l2:['The log’s gone, and that’s eleven penalties.'],l3:['And the log comes down.'],l4:['Hit that hard, and the log has dropped.'],l5:['Down goes the log at {fence}.'],l6:['Eleven for the log.']
 }),
 ...expert('rail',{
  l1:['That’s what the clips are for, and everybody’s still upright.'],l2:['Hit it square on, and it gave the way it’s meant to.'],l3:['Eleven’s a lot, but a fall would have ended it.']
 }),
 // --- Over it ------------------------------------------------------------------------
 ...caller('neat',{
  w1:['Over {fence}.'],w2:['And over.'],w3:['{Fence}, no trouble.'],w4:['Up and over {fence}.'],w5:['Good over {fence}.'],w6:['Safely over.'],w7:['That’s them over {fence}.'],
  w8:['{Fence}, and away.'],w9:['Well jumped, {fence}.',{call:'right'}],w10:['Lovely jump.',{call:'right'}],w11:['Over it, and galloping on.',{to:[7,60]}],w12:['Clear of {fence}.'],
  w13:['In they go.',{ford:true},undefined,5],w14:['In with a splash.',{ford:true},undefined,5],w15:['Into the water, no trouble.',{ford:true},undefined,5],w16:['In, and through.',{ford:true},undefined,5],
  w17:['Straight over {fence}.',{narrow:true}],w18:['Hit that one right in the middle.',{narrow:true,centred:true}],w19:['Couldn’t be straighter.',{narrow:true,centred:true}],
  w20:['Over the ditch.',{kind:'ditch'}],w21:['Ditch, no problem.',{kind:'ditch'}],
  w22:['Long way round, and over.',{longer:true}],w23:['Takes the longer way.',{longer:true}],
  w24:['Straight through.',{direct:true}],w25:['Took the short way, and it worked.',{direct:true}],
  w27:['Through both of them.',{parts:2,elem:2}],w28:['All three parts of it.',{parts:3,elem:3}],w29:['One, two, three, and out.',{parts:3,elem:3}],
  w30:['Over the last.',{final:true}],w31:['That’s the first one.',{first:true}],
  w33:['Halfway round.',{midway:true}],w34:['Two left.',{left:2}],w35:['One left.',{left:1}],w36:['Good, yes.'],w37:['No trouble there.'],w38:['{At}, done.',{elem:0}]
 }),
 ...expert('neat',{
  w1:['That was lovely.',{call:'right'}],w2:['Dead straight, that.',{centred:true}],w3:['Good girl, well done.',{sex:'mare'}],w4:['Good boy, well done.',{sex:['gelding','stallion']}],w5:['Really nice, that.',{balanced:true}],
  w6:['Brave horse.',{narrow:true}],w7:['Held {him} to it, good.',{narrow:true}],w8:['Good distance.',{call:'right'}],w9:['Yeah, very good.'],w10:['Never looked down.',{kind:'ditch'}],
  w11:['Good, let {him} go on now.',{to:[8,60]}],w12:['Sit up.',{balanced:false}],w13:['Bit quick to that.',{tempo:'quick'}],w14:['Nice balance.',{balanced:true}],w15:['That’s the sensible way.',{longer:true}]
 }),
 ...caller('jump',{
  w1:['Good jump over {fence}, and on they go.',{...well}],
  w2:['{Horse} made that look small.',{...well,balanced:true}],
  w3:['Jumps so far, {done}.',{...well,done:[4,40]},'count'],
  w4:['{Done} jumped, {left} to go.',{...well,done:[5,40],left:[3,40]},'count'],
  w5:['They take the longer way at {at}.',{longer:true},'way'],
  w6:['Round to the right there, over {fence}, and no harm done.',{longer:true},'way'],
  w7:['{Last} goes straight on, over {fence}.',{direct:true},'way'],
  w8:['And they’re through the water.',{ford:true},'water',4],
  w9:['{Fence}, that’s number {num}, and it’s a good one.',{...well,call:'right',elem:0},'num'],
  w10:['Over {fence}, still going well.',{...well,clean:true,done:[5,40]}],
  w11:['A narrow one, {fence}, and straight over the middle of it.',{...well,narrow:true},'narrow'],
  w12:['Everything at {at}, and they’re out the other side.',{parts:[2,3],is:f=>f.elem===f.parts},'combo'],
  w13:['{Speed} metres a minute over that.',{...well,tempo:'quick',speed:[560,900]},'speed']
 }),
 ...expert('jump',{
  w1:['That’s how you do it, keep the same gallop and let the fence come to you.',{...well,balanced:true,tempo:'even',elem:0}],
  w2:['Those tables are so wide, and {he} just stood off it and went.',{...well,table:true,call:['right','long']},'table'],
  w3:['{She} sat up early for that, and that’s what the narrow ones need.',{...well,narrow:true,balanced:true},'narrow'],
  w4:['It’s only a couple of metres wide, that one, so you have to hold {him} to it.',{narrow:true},'narrow'],
  w5:['The longer way costs a second or two, but it’s a lot safer.',{longer:true},'way'],
  w6:['I’d have done the same there, go round and keep {him} happy.',{longer:true},'way'],
  w7:['Straight on is quicker, but you have to be sure of your horse.',{direct:true},'way'],
  w8:['{He} was listening there, you could see {him} wait for it.',{...well,balanced:true,tempo:['even','slow'],call:'right'},'listen'],
  w9:['Bit fast for me, that, I’d have wanted {him} back on {his} hocks.',{tempo:'quick',balanced:false},'fast'],
  w10:['You land in the water and everything goes slow for a second, it’s a funny feeling.',{ford:true},'water',5],
  w11:['There’s a lot of horse in front of {her} now, I like that.',{...well,balanced:true},'front'],
  w12:['You don’t want to pull {him} about in there, just stay straight.',{parts:[2,3],is:f=>f.elem===f.parts},'combo'],
  w13:['Nobody likes a ditch, but you ride it like it’s not there.',{kind:'ditch'},'ditch'],
  w14:['A brush fence like that you can jump through the top of, it doesn’t hurt them.',{kind:'brush',narrow:false},'brush'],
  w15:['Got there a bit slow, so {he} had to jump off {his} hocks.',{...well,tempo:'slow'},'slow']
 }),
 // --- The gallop to the next ------------------------------------------------------------
 ...caller('turn',{
  w1:['A bit of a gallop now, to {nfence}.',{to:[8,60]},'gallop'],
  w2:['Room to gallop here.',{to:[10,60]},'gallop'],
  w3:['Turning {nhand}, to {nfence}.',{nturn:[50,300]},'bend'],
  w4:['It bends to the {nhand} now.',{nturn:[60,300]},'bend'],
  w5:['Uphill from here.',{rise:[5,60]},'hill'],
  w6:['Downhill now, to {nfence}.',{rise:[-60,-5]},'hill'],
  w7:['Out into the open, and a long way to the next one.',{to:[13,60]},'gallop2'],
  w8:['It’s a long uphill pull, this.',{rise:[6,60],to:[12,60]},'hill2']
 }),
 ...expert('turn',{
  w1:['You can let {him} go on here, and get your own breath back.',{to:[11,60]},'breath'],
  w2:['This is where you make your time, not at the fences.',{to:[11,60]},'where'],
  w3:['Just sit still and let {him} gallop.',{to:[9,60]},'still'],
  w4:['Don’t chase {him} up the hill, {he\'ll} need that later.',{rise:[5,60]},'hill'],
  w5:['It’s downhill to this one, so {she} want{s} to sit up in good time.',{rise:[-60,-5]},'hill'],
  w6:['Your legs are burning by now, I can tell you.',{done:[14,40]},'legs!'],
  w7:['You count the minutes on your watch here, and hope you walked it right.',{to:[11,60]},'watch!']
 }),
 ...caller('next',{
  w1:['Next, {nfence}.'],
  w2:['{Nfence} next.'],
  w3:['Coming to {nfence}.',{to:[2,8]}],
  w4:['Number {nat}, {nfence}.'],
  w5:['Down to the water now.',{nford:true},'nwater',5],
  w6:['The water’s next.',{nford:true},'nwater',5],
  w7:['Then comes {tfence}, and that’s a narrow one.',{tnarrow:true},'nnarrow'],
  w8:['There’s a choice after this one, straight on or round to the right.',{tchoice:true},'nchoice'],
  w9:['Two parts to this one, {nat}.',{nshape:'double',nelem:1},'ncombo'],
  w10:['Three parts to {nat}, one after the other.',{nshape:'treble',nelem:1},'ncombo'],
  w11:['The ditch next.',{nkind:'ditch',nelem:0},'nditch'],
  w12:['Last one coming, {nfence}.',{nlast:true},'nlast'],
  w13:['Then a table, {nfence}, and it’s a wide one.',{nkind:'bank',nwide:[100,150]},'ntable'],
  w14:['A rail, a ditch and a narrow one, that’s {nat}.',{nshape:'treble',nelem:1,nditch:true},'ncombo'],
  w15:['One left to jump, {nfence}.',{nlast:true},'nlast']
 }),
 ...expert('next',{
  w1:['It’s what comes after this one that matters, because it’s narrow.',{tnarrow:true},'nnarrow'],
  w2:['Keep both legs on after this, it’s easy to run past a narrow one.',{tnarrow:true},'nnarrow'],
  w3:['Steady before the water, they can’t see how deep it is.',{nford:true},'nwater',5],
  w4:['Leg on for a ditch, and look up, not down into it.',{nkind:'ditch'},'nditch'],
  w5:['It’s big, but it’s friendly, you can just gallop at it.',{nkind:'bank',tchoice:false,nelem:0},'ntable'],
  w6:['If {he\'s} tired I’d go round to the right at the second one.',{tchoice:true,done:[10,40]},'nchoice'],
  w7:['The straight way’s quicker here, if {he\'s} listening.',{tchoice:true},'nchoice'],
  w8:['I walked this one three times, and I still didn’t love it.',{nshape:'treble',nelem:1},'ncombo'],
  w9:['You need a short bouncy canter for this, not a gallop.',{nelem:1},'ncombo'],
  w10:['Last fence, and everybody’s tired, so don’t throw it away now.',{nlast:true},'nlast'],
  w12:['Brush, so {he} can see through the top of it.',{nkind:'brush',nnarrow:false},'nbrush']
 }),
 // --- The clock and the way round -------------------------------------------------------
 ...caller('time',{
  w1:['{Mins} minutes gone.',{mins:[2,12]},'mins'],
  w2:['Bang on the time.',{pace:[-1.5,1.5]},'clock'],
  w3:['{Ahead} seconds up on the clock.',{ahead:[4,60]},'clock'],
  w4:['{Behind} seconds behind the time.',{behind:[4,90]},'clock'],
  w5:['Inside the time at the moment.',{pace:[-60,-3]},'clock2'],
  w6:['The clock’s getting away a bit.',{pace:[8,90]},'clock2'],
  w7:['One minute gone.',{mins:1},'mins'],
  w8:['{Last} needs to go a bit quicker than this.',{pace:[10,90],left:[4,30]},'clock3']
 }),
 ...expert('time',{
  w1:['{She} can afford to take a pull here.',{pace:[-60,-7]},'clock'],
  w2:['There’s time to make up, but do it between the fences.',{pace:[4,40]},'clock'],
  w3:['That’s a good pace for this, I’d keep it.',{pace:[-4,3]},'clock2'],
  w4:['Forget the clock, I’d take a slow clear home any day.',{pace:[12,90],stops:0},'clock3'],
  w5:['Bit too fast if anything, you pay for it on the last few.',{pace:[-60,-12],done:[4,16]},'clock3']
 }),
 ...caller('run',{
  w1:['Halfway round, and no trouble so far.',{...home,midway:true},'half'],
  w2:['Still clear, {last}.',{...home,done:[4,40]},'clear'],
  w3:['{Left} fences to go.',{left:[2,12]},'left'],
  w4:['No stops so far for {horse}.',{stops:0,done:[7,40]},'clear'],
  w5:['One stop on the card, and going again now.',{stops:1,ago:[0,40]},'card'],
  w6:['Past the halfway mark.',{midway:true},'half'],
  w7:['Nearly home now, {last}.',{left:[1,3]},'home'],
  w8:['{Horse} is still going well.',{...home,balanced:true,done:[12,40]},'well'],
  // For the second half, when most of the others have been said.
  w9:['It’s a long way back to the stables from out here.',{done:[14,30]},'far!'],
  w10:['The people at the ropes have waited all morning for this.',{done:[12,40],light:'day'},'ropes!'],
  w11:['The vet looks at every horse when they get in.',{done:[18,40]},'vet!'],
  w12:['Somebody’s standing at the finish now with a rug and a lot of water.',{done:[22,40]},'rug!'],
  w14:['You can hear the hooves before you see them.',{done:[10,40]},'hear!'],
  w15:['No noise from the crowd here, just the horse.',{done:[15,40]},'still!']
 }),
 ...expert('run',{
  w1:['{He\'s} really enjoying {himself} out here.',{...home,balanced:true},'joy'],
  w2:['This is a lovely round, nothing rushed.',{...home,balanced:true,pace:[-9,9],done:[6,40]},'lovely'],
  w3:['You get tired as well, you know. My legs always went first.',{done:[13,40]},'tired'],
  w4:['It’s a different job from the ring, you ride what’s in front of you.',{done:[3,40]},'job!'],
  w5:['I fell off at one like this once, right in front of my mother.',{done:[5,40]},'fell!'],
  w6:['{She\'has} let {him} get on with it, which is right.',{...home,balanced:true},'let'],
  w7:['Keep riding every one of them, it’s the easy ones that catch you.',{...home,done:[8,40]},'easy'],
  w8:['Good that {she} kept going after that stop.',{stops:1,done:[2,40],ago:[0,60]},'card'],
  w9:['They hear their own breathing out there and not much else.',{to:[8,60]},'quiet!'],
  w10:['That’s the hard part done, just be sensible now.',{left:[2,5]},'home'],
  w11:['This is where I used to talk to mine, all the way to the next fence.',{done:[12,40]},'chat!'],
  w12:['Your arms are longer at the end of this than when you started.',{done:[16,40]},'arms!'],
  w13:['He’s got to have something left for the last three, so don’t spend it here.',{done:[16,32],sex:['gelding','stallion']},'save!'],
  w14:['She’s got to have something left for the last three, so don’t spend it here.',{done:[16,32],sex:'mare'},'save!'],
  w15:['A tired horse jumps flat, so you sit up and you wait for him a bit.',{done:[20,40]},'flat!'],
  w16:['By now you’ve forgotten there’s anybody watching.',{done:[14,40]},'alone!'],
  w17:['You look for the next fence the second you land, that never stops.',{done:[10,40]},'eyes!'],
  w18:['Give the reins a bit between the fences and let the neck go, that’s his rest.',{done:[12,40]},'rest!'],
  w19:['I always counted the ones that were left, and I always got it wrong.',{done:[20,40]},'count2!'],
  w20:['This is what you get up at five in the morning for, all winter.',{...home,done:[15,40]},'winter!']
 }),
 // --- What the place is like ------------------------------------------------------------
 ...caller('course',{
  w1:['{Fences} fences on this course.',{},'count1'],
  w2:['The water comes twice, at {fordA}, and at {fordB}.',{},'waters'],
  w3:['{Lmin} minutes, {lsec}, that’s the time allowed.',{},'limit'],
  w4:['The narrow ones all have a longer way round them.',{city:['Kalispell','Deodoro','Stamford','Karuizawa','Pratoni del Vivaro','Blair Atholl','Lexington','Burnham Market']},'ways'],
  w5:['Seven questions on this course, and little room between them.',{city:'Deodoro'},'place'],
  w6:['Hedges along the sea here, and the dunes at the end.',{city:'Burnham Market'},'place'],
  w7:['The old house is over there behind the trees.',{city:'Stamford'},'place'],
  w8:['This is Kentucky, so there are horses behind every fence.',{city:'Lexington'},'place'],
  w9:['Cherry trees all the way round.',{city:'Karuizawa'},'place'],
  w10:['Lavender everywhere, you can smell it from here.',{city:'Pratoni del Vivaro'},'place'],
  w11:['Not much of this is level.',{city:'Blair Atholl'},'place'],
  w12:['Big timber tables here, and something narrow behind most of them.',{city:'Kalispell'},'place'],
  w13:['Dry hills all round, and the sea’s just behind them.',{city:'Athens'},'place']
 }),
 ...expert('course',{
  w1:['I walked it twice and it’s a proper course.',{},'walked!'],
  w2:['{Treble} is the one I’d be thinking about, three parts and the last one’s narrow.',{treble:[1,30]},'hard'],
  w3:['I like it here because there’s room before every question.',{city:'Lexington'},'like'],
  w4:['It’s all bending lines here, seven strides each, so count.',{city:'Karuizawa'},'like'],
  w5:['The sand’s fine to gallop on, it’s the soft bit by the dunes that costs you.',{city:'Burnham Market'},'like'],
  w6:['Everybody wants to get round Burghley once, and then they want to do it again.',{city:'Stamford'},'like'],
  w7:['The ditches here are deeper than they look on the plan.',{city:'Pratoni del Vivaro'},'like'],
  w8:['It’s up and down the whole way, so you ride with your hand and not your watch.',{city:'Blair Atholl'},'like'],
  w9:['It’s warm in there under the trees, they come home soaked.',{city:'Deodoro'},'like'],
  w10:['Everything here is built like a barn, so you want a brave horse.',{city:'Kalispell'},'like'],
  w11:['It gets hot on these hills, so you want to be quick early and kind late.',{city:'Athens'},'like']
 }),
 // --- A stop -----------------------------------------------------------------------------
 ...caller('stop',{
  w1:['Oh, stopped at {sfence}.'],w2:['{Horse} won’t have it, not this time.'],w3:['Refused, and that’s twenty.',{faults:20}],w4:['And another stop.',{stops:[2,3]}],w5:['No, not at {sfence}.']
 }),
 ...caller('back',{
  w1:['Round again, to {nfence}.',{stops:[1,2]}],w2:['{Last} has another go.',{stops:[1,2]}]
 }),
 ...expert('back',{
  w1:['Give {him} a second, there’s more time than you think.',{stops:1}],w2:['Go round to the right this time, I would.',{stops:[1,2],nchoice:true},undefined,1],w3:['One more and that’s it, so be sure.',{stops:2}]
 }),
 ...caller('rub',{
  w1:['Oh, brushed that one.'],w2:['Caught a leg, and still going.'],w3:['Touched {fence}, but it’s fine.'],w4:['Bit of a knock there.']
 }),
 ...expert('why',{
  wr1:['That stuff doesn’t fall down, so you do feel it.',{fell:false,touched:true,kind:['timber','bank']},'solid'],
  wr2:['{He\'ll} be all right, but you’d want to look at that leg tonight.',{fell:false,touched:true,kind:['timber','bank']},'leg'],
  wr3:['Too fast to it, {he} never got {his} legs out of the way.',{fell:false,touched:true,tempo:'quick'},'fast'],
  wr4:['Got too close, and {he} had to climb over it.',{fell:false,touched:true,why:'deep'},'deep']
 }),
 // --- Home, or not -------------------------------------------------------------------------
 ...caller('end',{
  w1:['Home, clear, and inside the time.',{clean:true}],
  w2:['Over the line, and that’s a clear round.',{clean:true}],
  w3:['{Tmin} minutes, {tsec}, and nothing to add.',{clean:true}],
  w4:['No stops, but over the time, by {over:gap}.',{timeOnly:true,over:[1,300]}],
  w5:['{Last} is home, a bit slow, but home.',{timeOnly:true}],
  w6:['Home with one stop.',{stops:1}],
  w7:['Through the finish, with two stops.',{stops:2}],
  w8:['{Last} is home, with {horse}.'],
  w9:['And they’re through the finish.',{},undefined,-1],
  w10:['{Last} goes into the lead.',{leads:true,of:[4,80]}],
  w11:['Clear, and that’s {place:th}.',{clean:true,place:[2,40]}],
  w12:['Home, and that’s {place:th}.',{clean:false,place:[2,40]}]
 }),
 ...caller('out',{
  w1:['And that’s the end of it for {last}.'],
  w2:['They’ve pulled up, and that’s enough for today.',{retired:true}],
  w3:['{Horse} has done enough, they’re walking home.',{retired:true}],
  w4:['One stop too many, I’m afraid.',{stops:[3,9]}],
  w5:['No finish today for {last}.']
 }),
 ...expert('sum',{
  w1:['That was really good, the same gallop all the way round.',{clean:true},'sum'],
  w2:['Clear and inside the time, you don’t get many days like that.',{clean:true},'sum'],
  w3:['A bit slow, but nobody minds when you’re home safe.',{timeOnly:true},'sum'],
  w4:['Just that one stop, everything else was good.',{stops:1},'sum'],
  w5:['Two stops, so there’s something to work on at home.',{stops:2},'sum'],
  w6:['Now you walk {him} till {he} stops blowing, and then you look at {his} legs.',{},'after'],
  w7:['You can’t talk for five minutes after that, I promise you.',{retired:false},'after2'],
  w8:['Give that horse whatever {he} wants tonight.',{clean:true},'after'],
  w9:['It happens, and it’s always the fence you didn’t worry about.',{stops:[1,3]},'sum2'],
  w10:['Pulling up is hard, but it’s the right thing to do.',{retired:true},'sum']
 }),
 ...caller('board',{
  w1:['{Rider} wins it, on {horse}.',{closer:true,leads:true,of:[4,80]},'top'],
  w2:['So the winner is {leader}.',{closer:true,leads:false,of:[4,80]},'top'],
  w3:['{Clears} got round clear and inside the time.',{closer:true,clears:[2,40],of:[4,80]},'clears'],
  w4:['That’s everybody home, or as far as they got.',{phase:'after',closer:true,of:[4,80]},'all']
 })
]
