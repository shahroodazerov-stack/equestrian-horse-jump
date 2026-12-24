// The two of them talking to each other. A line with a | in it is one unit: the
// first half is spoken by the voice of the table, the second by the other one.
import {caller,expert,type When} from '../../commentary'
const clean:When={fell:false,touched:false}

export const talk=[
 ...caller('later',{
  ta1:['What happened at {at}, Isolde? | The turn. {He} was still leaning when {he} took off.',{why:'turn'}],
  ta2:['What went wrong at {at}? | Bit too quick round the corner.',{why:'turn',tempo:['quick','even']}],
  ta3:['Unlucky at {at}? | Bit early with the leg, I thought.',{why:'early'}],
  ta4:['Was {at} the horse or the rider? | Rider, I think. Asked too soon.',{why:'early'}],
  ta5:['I thought {at} was all right. | Just needed a bit more canter to get across it.',{why:'slow',plane:1}],
  ta6:['Did you see {at}? | Yeah, {he} was on the forehand.',{why:['balance','turn']}],
  ta7:['Anything wrong at {at}? | No, not really.',{balanced:true,is:f=>f.why===undefined}],
  ta8:['{At} again. That’s {here} now. | Yeah, it’s the turn. They’re all doing the same thing.',{here:[3,30],why:'turn'}],
  ta9:['Too quick to {at}? | Yeah, a bit.',{why:['turn','balance'],tempo:'quick'}]
 }),
 ...caller('run',{
  ta1:['Looks good, this. | Yeah, really good.',{clean:true,rubs:0,air:[14,60]},'ask'],
  ta2:['You like this one, don’t you. | I do. I like the canter.',{clean:true,balanced:true,rubs:0,since:[4,18]},'ask'],
  ta3:['Makes it look easy. | It isn’t.',{clean:true,balanced:true,rubs:0,since:[5,18]},'ask'],
  ta4:['Just the one rail, otherwise very good. | Yeah, I’d be quite happy with that.',{rails:1,faults:4,since:[4,18]},'ask'],
  ta5:['Would you carry on here? | One more, maybe, then pull up.',{rails:[3,14],stage:'first',left:[3,12]},'ask'],
  ta6:['You all right there, Isolde? | No. I can’t watch.',{clean:true,left:[2,7],stage:'first'},'ask me!'],
  ta7:['{Left} to go. | Come on.',{clean:true,left:[2,8],stage:'first'},'ask state'],
  ta10:['Looks strong, the horse. | {He} is. {She} just need{s} to sit still.',{tempo:'quick',balanced:false},'ask'],
  ta11:['Couple of rattles in this round. | Yeah, {he\'s} a bit low behind.',{rubs:[2,3]},'ask'],
  ta12:['Eight faults, but plenty of good stuff. | Yeah, there is.',{faults:8,rails:2,since:[2,18]},'ask'],
  tj1:['Is it quick enough? | It’s close.',{stage:'jumpoff',clean:true,is:f=>(f.up??f.down??9)<.7,nturn:[80,300],left:[2,6]},'ask'],
  tj2:['Can you go inside here? | On this horse, yeah.',{stage:'jumpoff',clean:true,nturn:[90,300]},'ask']
 }),
 ...caller('time',{
  ta1:['{Ahead} up on the time. | Yeah, no need to rush.',{stage:'first',ahead:[5,40],nturn:[80,300]},'clock ask'],
  ta2:['{Last} is behind the clock now. | Got to turn quicker, then.',{pace:[-.5,20]},'clock ask'],
  ta3:['Is the time tight, Isolde? | It is. {Late} have been over it already.',{late:[2,40],stage:'first'},'late! ask'],
  ta4:['Nobody’s had a time fault yet. | No, there’s plenty.',{late:0,gone:[14,40],stage:'first'},'late! ask']
 }),
 ...caller('line',{
  ta1:['Was that one out? | Yeah, {strides}. It’s a {walked}.',{...clean,out:1},'strides'],
  ta2:['{Strides} there. Would you have done that? | In a jump-off, maybe.',{fell:false,out:1,stage:'first'},'strides'],
  ta3:['How many did you walk there? | {Walked}, same as {last}.',{fell:false,walked:[4,7],is:f=>f.strides===f.walked},'strides'],
  ta4:['Extra stride there. | Yeah, that’s fine.',{...clean,added:1},'strides']
 }),
 ...caller('next',{
  ta1:['The treble next. | Good canter, stay straight.',{nshape:'treble',nelem:1},'combo'],
  ta2:['What’s this double like? | Two strides. Pretty normal.',{nshape:'double',nelem:1,nin:2},'combo'],
  ta3:['Why’s everybody having {nat} down? | It’s that turn before it, I think.',{nmost:true,nturn:[80,300],nfell:[3,40]},'most why!'],
  ta4:['Water next. | Just keep going forward.',{nshape:'water'},'water'],
  ta6:['{Nat} coming up. That’s been the hard one. | Yeah. Get this turn right.',{nmost:true,nfell:[4,40],nturn:[80,300]},'most stands!'],
  ta7:['Round the end, then {left} jumps to finish. | Keep {him} together now.',{nturn:[60,300],is:f=>f.nline===f.left&&f.left!>1},'homeline']
 }),
 ...caller('turn',{
  ta1:['Can you save time on this turn? | Half a second, maybe. Not worth it today.',{nturn:[90,300],nradius:[0,12],stage:'first'},'bend'],
  ta2:['Long turn now. | Yeah, let {him} breathe a bit.',{nturn:[90,300],to:[7,20]},'bend'],
 }),
 ...caller('pair',{
  ta1:['{Horse} is {hage}. Is that old for this? | Not really, if they’re fit.',{hage:[14,16]},'hage'],
  ta2:['{Horse} is only {hage}. | Yeah, that’s young for this.',{hage:[7,8],tall:[150,170]},'hage'],
  ta3:['{Horse} is a mare. You’ve had a few of those. | Yeah. They know what they want.',{sex:'mare'},'sex mares!'],
  ta4:['And {he\'s} a stallion. | Yeah, well behaved though.',{sex:'stallion'},'sex stallion!'],
  ta5:['{Last} was clear in {lastCity}. | Yeah, good round, that.',{lastClear:true},'last'],
  ta7:['They were eliminated in {lastCity}. | Yeah, so just a nice start today.',{lastOut:true},'last'],
  ta8:['{Rank:th} in the world. | Yeah, had a good season.',{rank:[8,60],form:'up'},'rank belong!'],
 }),
 ...caller('task',{
  ta1:['Is it hard, going first? | It is. You haven’t seen anybody else do it.',{opener:true,stage:'first'},'plan'],
  ta2:['{Clears} clear so far. | Yeah, so you know you can do it.',{stage:'first',clears:[3,30]},'plan clears'],
  ta3:['Nobody clear yet. | No. It’s difficult, this.',{stage:'first',clears:0,gone:[4,40]},'plan clears'],
  ta4:['What does {last} need to do here? | Just start well. Nice first line.',{stage:'first'},'plan'],
  ta5:['Last one in. | Long wait, that.',{stage:'first',closer:true},'plan'],
  tj1:['Can {last} beat {leadT}? | I think so, yeah. Quick horse.',{stage:'jumpoff',leadClear:true,quick:true},'plan beat'],
  tj2:['Go for it, or just go clear? | I’d go for it.',{stage:'jumpoff',leadClear:true},'plan'],
  tj3:['First to go. What do you do? | Go clear, put a time up.',{stage:'jumpoff',opener:true},'plan'],
  tj4:['Last in, and it’s {leadT} to beat. | Got to go.',{stage:'jumpoff',closer:true,leadClear:true},'plan beat']
 }),
 ...caller('board',{
  ta1:['That’s {clears} clear from {gone}. | More than I thought, actually.',{stage:'first',gone:[10,40],is:f=>f.clears!/f.gone!>.28},'tally'],
  ta2:['{Clears} clear from {gone}. Too hard? | It’s big. But it’s fair.',{stage:'first',tall:[145,170],gone:[10,40],is:f=>f.clears!/f.gone!<.18},'tally'],
  ta3:['{Fallen} rails so far. | And {worstN} of them at {worst}.',{stage:'first',fallen:[12,300],worstN:[4,60]},'fallen most'],
  ta4:['What is it about {worst}? | Don’t know. I walked it and it looked fine.',{stage:'first',worstN:[4,60]},'most bring!'],
  tj1:['{Leader} leads. Safe? | No. {Togo} still to go.',{stage:'jumpoff',togo:[2,20],leadClear:true},'lead togo'],
  tj2:['Is {leadT} good enough? | It’s quick. But you could beat it.',{stage:'jumpoff',togo:[1,20],leadClear:true},'lead']
 }),
 ...caller('course',{
  ta1:['You walked it this morning. What did you think? | It’s big. Bigger than it looks from here.',{stage:'first',gone:[0,8],tall:[145,170]},'walked!'],
  ta2:['Where’s the first problem out there? | Three, four, round there. That’s when they start to get quick.',{stage:'first',gone:[0,14]},'question!'],
  ta3:['{Doubles} doubles. That’s a lot, isn’t it? | It is.',{stage:'first',doubles:[4,8]},'combos!'],
  ta5:['And the water? | It’s at {water}. They’ll have to get the canter back after it.',{stage:'first',water:[2,20],gone:[0,12]},'waterat!'],
  ta6:['{Homeline} in the last line there. | Yeah, that’s hard when they’re tired.',{stage:'first',homeline:[3,9]},'homeline!'],
  ta7:['{Efforts} jumps altogether. | Got to be fit for that.',{stage:'first',efforts:[14,30]},'big!']
 }),
 ...expert('jump',{
  ta1:['Oh, did you see that? {Air} centimetres. | I did.',{...clean,air:[1,4]},'air'],
  ta3:['I’d have this horse. | You say that every week.',{...clean,balanced:true,since:[6,18],rubs:0},'buy!']
 }),
 ...caller('sum',{
  ta1:['That looked good. | It was. Really good.',{clean:true,rubs:0,stage:'first'}],
  ta2:['Just the one rail. | Yeah, {railAt}. Shame.',{onlyRail:true,stage:'first'}],
  ta3:['Got away from {last} a bit, that. | It did, yeah.',{faults:[12,70],stage:'first'}],
  ta4:['{Under} seconds inside the time. | Yeah, big stride, this horse. That’ll help in the jump-off.',{clean:true,under:[8,40],stage:'first'},'endtime'],
  ta5:['Hard to watch, that. | Yeah. Brought {him} home, though.',{time:[1,999],faults:[16,70],stage:'first'}],
  ta7:['No rails, just the time. | Yeah, just missed it.',{timeOnly:true,stage:'first'}],
  tj1:['Is that good enough? | It might be, you know.',{stage:'jumpoff',clean:true,leads:true,togo:[1,20]}],
  tj2:['{OffBy} slower. | That’s one turn, isn’t it.',{stage:'jumpoff',clean:true,leads:false,offBy:[.1,1.5]},'gap'],
  tj3:['Shame about the rail. | Yeah, but {she} went for it.',{stage:'jumpoff',faults:4,rails:1}]
 })
]
