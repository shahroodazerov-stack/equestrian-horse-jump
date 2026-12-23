// The two of them talking to each other. A line with a | in it is one unit: the
// first half is spoken by the voice of the table, the second by the other one.
import {caller,expert,type When} from '../../commentary'
const clean:When={fell:false,touched:false}

export const talk=[
 ...caller('later',{
  ta1:['Isolde, what happened at {at}? | The turn happened. {He} was still leaning when {he} left the ground.',{why:'turn'}],
  ta2:['Where did {at} go wrong? | In the corner. {She} had too much pace and {he} had no shoulder.',{why:'turn',tempo:['quick','even']}],
  ta3:['Bad luck at {at}? | No. The leg came a stride early and the jump went flat.',{why:'early'}],
  ta4:['And {at}, was that the horse or the rider? | The rider, that one. {She} asked before {he} was there.',{why:'early'}],
  ta5:['{At} looked all right to me. | To me too, until the back bar. There was not enough canter for the width.',{why:'slow',plane:1}],
  ta6:['What did you see at {at}? | A horse on {his} forehand. {He} never got {his} shoulder up to it.',{why:['balance','turn']}],
  ta7:['Anything to say about {at}? | Nothing. It was a good jump with a noise at the end of it.',{balanced:true,is:f=>f.why===undefined}],
  ta8:['{At} again. That is {here} now. | They are all making the same mistake, and they are all making it in the turn.',{here:[3,30],why:'turn'}],
  ta9:['Was that the pace, at {at}? | Pace, yes. Ten metres a minute less and we would not be talking about it.',{why:['turn','balance'],tempo:'quick'}]
 }),
 ...caller('run',{
  ta1:['How is {he} going, Isolde? | Better than {he} looks. There is a lot of jump there and nobody is wasting it.',{clean:true,rubs:0,air:[14,60]},'ask'],
  ta2:['You like this one. | I like the canter. The jumps are only what comes out of it.',{clean:true,balanced:true,rubs:0,since:[4,18]},'ask'],
  ta3:['This looks easy. | Try it.',{clean:true,balanced:true,rubs:0,since:[5,18]},'ask'],
  ta4:['One rail, and a very good round apart from it. | That is what the results will not tell you.',{rails:1,faults:4,since:[4,18]},'ask'],
  ta5:['Would you go on from here? | One more to give {him} a good feeling, and then I would think about it.',{rails:[3,14],stage:'first',left:[3,12]},'ask'],
  ta6:['Are you nervous, watching this? | Always. I ride every one of them from up here. My legs are finished by the evening.',{clean:true,left:[2,7],stage:'first'},'ask me!'],
  ta7:['{Left} to go. | And they are the {left} that matter. Everybody can jump the first half of this.',{clean:true,left:[4,8],stage:'first'},'ask state'],
  ta8:['What is {she} thinking now? | Nothing, I hope. If you are thinking you are late.',{clean:true,done:[5,14]},'ask think!'],
  ta10:['The horse seems strong. | {He} is. {She} {has} a choice now, fight {him} or sit still, and I know which one I would do.',{tempo:'quick',balanced:false},'ask'],
  ta11:['There is a bit of a rattle to this round. | Two or three touches, yes. {He} is not picking up behind.',{rubs:[2,3]},'ask'],
  ta12:['Eight faults, but there is a lot to like. | There is. Take two moments out of it and it is a clear round.',{faults:8,rails:2,since:[2,18]},'ask'],
  ta13:['We have not said much. | No. It is that sort of round.',{clean:true,rubs:0,done:[8,16],balanced:true},'ask quiet!'],
  tj1:['Is this quick enough? | It is close. The next turn will tell us.',{stage:'jumpoff',clean:true,is:f=>(f.up??f.down??9)<.7,nturn:[80,300],left:[2,6]},'ask'],
  tj2:['Would you take the inside here? | On this horse, yes. On mine I would have gone round and prayed.',{stage:'jumpoff',clean:true,nturn:[90,300]},'ask']
 }),
 ...caller('time',{
  ta1:['{Ahead} seconds up. Does {she} need that? | No. I would spend half of it on the next turn.',{stage:'first',ahead:[5,40],nturn:[80,300]},'clock ask'],
  ta2:['The clock is against {last} now. | Then it has to be the turns. If you find the time over the fences you pay for it.',{pace:[-.5,20]},'clock ask'],
  ta3:['Is the time tight, Isolde? | It was tight when I walked it, and {late} riders have proved it since.',{late:[2,40],stage:'first'},'late! ask'],
  ta4:['The time looks generous today. | {Gone} rounds and not one time fault. They might take a second off next time.',{late:0,gone:[14,40],stage:'first'},'late! ask']
 }),
 ...caller('line',{
  ta1:['Was that a stride out? | It was. {Strides} instead of {walked}, and {he} made nothing of it.',{...clean,out:1},'strides'],
  ta2:['{Strides} there. Would you have done that? | In a jump-off. Not today.',{fell:false,out:1,stage:'first'},'strides'],
  ta3:['How many did you walk there? | {Walked}. The same as {last}.',{fell:false,walked:[4,7],is:f=>f.strides===f.walked},'strides'],
  ta4:['An extra stride. Was that a mistake? | No, that was a decision. Better one too many than half of one.',{...clean,added:1},'strides']
 }),
 ...caller('next',{
  ta1:['The treble next. How do you ride it? | Into the middle. If the first part is good, the other two are a consequence.',{nshape:'treble',nelem:1},'combo'],
  ta2:['Tell me about this double. | Two strides, and it is a normal two. All they have to do is not interfere.',{nshape:'double',nelem:1,nin:2},'combo'],
  ta3:['Why is everybody having {nat} down? | Look at the turn in front of it. They come out of it tired and there is a big fence in the way.',{nmost:true,nturn:[80,300],nfell:[3,40]},'most why!'],
  ta4:['What do you want to see at the water? | Forward. Hand down, leg on, and no looking at it.',{nshape:'water'},'water'],
  ta6:['{Nat} coming up. That has been the hard one. | It is a perfectly fair fence. It is just in a very unfair place.',{nmost:true,nfell:[4,40],nturn:[80,300]},'most stands!'],
  ta7:['Round the end, and then {left} jumps in one line. | And tired legs. Keep the shoulders up and count.',{nturn:[60,300],is:f=>f.nline===f.left&&f.left!>1},'homeline']
 }),
 ...caller('turn',{
  ta1:['How much can you save on this turn? | Half a second, if you are lucky. I would not be paying for it in the first round.',{nturn:[90,300],nradius:[0,12],stage:'first'},'bend'],
  ta2:['A long turn. What do you do with it? | Very little. You sit up, you breathe, and you find {nat} early.',{nturn:[90,300],to:[7,20]},'bend'],
 }),
 ...caller('pair',{
  ta1:['{Horse} is {hage}. Is that old for this? | Not if they have looked after {him}. The good ones go on until they tell you.',{hage:[14,16]},'hage'],
  ta2:['{Hage} years old, {horse}. Early for this height? | A year early, some people would say. The horse does not know that.',{hage:[7,8],tall:[150,170]},'hage'],
  ta3:['{Horse} is a mare. You have ridden a few. | I have been told off by a few.',{sex:'mare'},'sex mares!'],
  ta4:['A stallion. Does that change anything? | Before the ring, everything. In the ring, nothing at all.',{sex:'stallion'},'sex stallion!'],
  ta5:['{Last} was clear in {lastCity}. | I know. I would leave everything the way it was, down to the socks.',{lastClear:true},'last'],
  ta7:['They were eliminated in {lastCity}. | Then this is about the first three fences. If those go well, it is forgotten.',{lastOut:true},'last'],
  ta8:['{Rank:th} in the world. Is that where {she} belong{s}? | Ask me at the end of the round.',{rank:[8,60]},'rank belong!'],
 }),
 ...caller('task',{
  ta1:['Does going first cost you anything? | It costs you the chance to steal somebody else’s plan.',{opener:true,stage:'first'},'plan'],
  ta2:['{Clears} clear so far. What does that do to you in the saddle? | It tells you there is no room for a rail. You knew that already.',{stage:'first',clears:[3,30]},'plan clears'],
  ta3:['Nobody clear yet. Does that make it easier? | No. It makes it lonelier.',{stage:'first',clears:0,gone:[4,40]},'plan clears'],
  ta4:['What would you tell {last} now? | Nothing. It is too late, and {she} know{s}.',{stage:'first'},'plan'],
  ta5:['How would you ride this if you were last to go? | With my eyes on the fences and my hands in my lap. It is just another round, until you believe it is not.',{stage:'first',closer:true},'plan'],
  tj1:['{LeadT}. Can {last} beat that? | On paper, yes. The horse has the stride for it. It depends on two turns.',{stage:'jumpoff',leadClear:true,quick:true},'plan beat'],
  tj2:['Do you go for it here, or do you go clear? | If I am honest, you decide when you land over the second.',{stage:'jumpoff',leadClear:true},'plan'],
  tj3:['First to go in a jump-off. What do you do? | Go fast enough to make them sweat, and not one bit faster.',{stage:'jumpoff',opener:true},'plan'],
  tj4:['Last in. What do you need to know? | One number, {leadT}. And then you try to forget it.',{stage:'jumpoff',closer:true,leadClear:true},'plan beat']
 }),
 ...caller('board',{
  ta1:['{Clears} clear from {gone}. Is that what you expected? | A few less, to be honest. They are riding it well.',{stage:'first',gone:[10,40],is:f=>f.clears!/f.gone!>.28},'tally'],
  ta2:['{Clears} clear from {gone}. Is it too hard? | It is big and it is square. That is what this class is for.',{stage:'first',tall:[145,170],gone:[10,40],is:f=>f.clears!/f.gone!<.18},'tally'],
  ta3:['{Fallen} rails down so far. | And I would say {worstN} of those were the same mistake.',{stage:'first',fallen:[12,300],worstN:[4,60]},'fallen most'],
  ta4:['What is it about {worst}? | You get there with the canter you deserve.',{stage:'first',worstN:[4,60]},'most bring!'],
  ta5:['Where would you like to see it changed? | Nowhere. If they all jumped it we would be here until Monday.',{stage:'first',gone:[8,40]},'changed!'],
  tj1:['{Leader} leads. Safe? | Nobody is safe in a jump-off. {Togo} still have a go at it.',{stage:'jumpoff',togo:[2,20],leadClear:true},'lead togo'],
  tj2:['Is {leadT} good enough to win? | It is good enough to be beaten by somebody who is very brave.',{stage:'jumpoff',togo:[1,20],leadClear:true},'lead']
 }),
 ...caller('course',{
  ta1:['You walked it this morning. What did you think? | I thought, I am glad I am up here.',{stage:'first',gone:[0,8]},'walked!'],
  ta2:['What is the first real question out there? | Whatever you have after fence three, that is your canter for the day. So, that one.',{stage:'first',gone:[0,14]},'question!'],
  ta3:['{Doubles} doubles. Is that a lot? | It is, and they come when you do not want them. A course like that keeps you honest.',{stage:'first',doubles:[4,8]},'combos!'],
  ta5:['And the water? | At {water}. They have to open up for it and then put it all back in the box.',{stage:'first',water:[2,20],gone:[0,12]},'waterat!'],
  ta6:['{Homeline} jumps in the last line. | Yes. If you are clear when you turn into it, it is the longest line in the world.',{stage:'first',homeline:[3,9]},'homeline!'],
  ta7:['Is it a course for a big horse or a small one? | For a fit one. {Efforts} jumps is a lot of getting up and coming down.',{stage:'first',efforts:[16,30]},'big!']
 }),
 ...expert('jump',{
  ta1:['Did you see that? {Air} centimetres. | I shut my eyes, Isolde.',{...clean,air:[1,4]},'air'],
  ta3:['I would buy that horse. | You say that every week.',{...clean,balanced:true,since:[6,18],rubs:0},'buy!']
 }),
 ...caller('sum',{
  ta1:['Was that as good as it looked? | It was better. You do not see from here how little {she} had to do.',{clean:true,rubs:0,stage:'first'}],
  ta2:['One rail. Anything you would change? | The canter to {railAt}. Nothing else.',{onlyRail:true,stage:'first'}],
  ta3:['That got away from {last}. | It did, and it started a good while before the first rail.',{faults:[12,70],stage:'first'}],
  ta4:['{Under} seconds under the time. Did {she} rush it? | No. {He} covers the ground, that is all. That is money in the jump-off.',{clean:true,under:[8,40],stage:'first'},'endtime'],
  ta5:['Hard to watch. | Harder to ride. {She} kept {him} together and brought {him} home. That counts for something.',{time:[1,999],faults:[16,70],stage:'first'}],
  ta7:['Is that harder to take than a rail? | It is. A rail you can hear.',{timeOnly:true,stage:'first'}],
  tj1:['Is that going to be good enough? | It will take somebody very quick, or somebody very clever.',{stage:'jumpoff',clean:true,leads:true,togo:[1,20]}],
  tj2:['Where did {she} lose it? | {OffBy}. Take your pick. One turn, one landing.',{stage:'jumpoff',clean:true,leads:false,offBy:[.1,1.5]},'gap'],
  tj3:['A pity. | No, no. {She} went to win it. You do not come back for a jump-off to finish fifth.',{stage:'jumpoff',faults:4,rails:1}]
 })
]
