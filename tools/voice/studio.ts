// The name of a sentence on the way from a studio into the game:
//   fergal_rail_c3.wav, isolde_pair_eb1_mare.wav, fergal_time_b2_41-7.wav
// Who, on what occasion, which line, and what changes in it. A second take has
// _take2 at the end. tools/voice/pack.py finds the words by this name.
import type {Call} from '../../web/show/ring/lines'
import type {Voice} from '../../web/show/voice/shelf'
export const people:Record<Voice,string>={caller:'fergal',expert:'isolde',ring:'announcer',trainer:'hanneke'}
const spelt:Record<string,string>={ß:'ss',ø:'o',æ:'ae',ł:'l',œ:'oe'}
export const plain=(s:string)=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g,'').replace(/[ßøæłœ]/g,c=>spelt[c]).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
export function fileOf(voice:Voice,id:string,...change:string[]){
 const [group,...rest]=id.split('.')
 return [people[voice],group,plain(rest.join('.').replace('/2','b')),...change.map(plain).filter(Boolean)].join('_')
}
// What a line is for, as one tells it to somebody who stands at a microphone: when
// it comes, how it is said, and how much voice it takes, from 1 (aside) to 5 (a
// rail in the last line). The day is recorded from the quiet ones to the loud ones.
export const moments:Record<string,[when:string,how:string,voice:number]>={
 court:['A dressage test, while it is ridden.','Low, close to the microphone. The ring is quiet and the horse can hear you.',1],
 place:['Before the first rider. The camera shows the arena.','Unhurried. You like being here.',2],
 course:['Before the first rider, walking through the course.','To somebody who knows the sport. Matter of fact.',2],
 who:['A pair rides in.','A name is a name: clear, warm, no hurry.',2],
 pair:['They canter to the start. About the horse or the rider.','Chatting. Said to the other one, not to the crowd.',2],
 task:['Just before the start: what they need today.','Matter of fact.',2],
 board:['The result is on the board.','For the record. The last word goes down.',2],
 start:['Through the start, to the first fence.','Now it counts. Short.',3],
 jump:['A fence has just gone well or not so well.','Straight after landing. You saw it, you say it.',3],
 line:['In a line, on the way to a related fence.','Quick and low, before he takes off.',3],
 turn:['In a turn, looking for the next fence.','Quiet, with the eyes on the line.',2],
 next:['On the way to the next fence.','Low and short. Leave room for the jump.',3],
 why:['After a mistake: the reason.','Explaining, not judging. You have done it yourself.',2],
 later:['A few seconds after a mistake.','Thinking aloud.',2],
 time:['The clock, somewhere in the round.','In passing.',2],
 run:['Between two lines, with room to talk.','Chatting, half a voice.',1],
 rail:['A rail falls. Now.','Out before you have thought about it. Up, and down with the pole. Never sad.',5],
 recap:['Several rails are down.','Plain. No drama left.',2],
 rub:['The rail moved and stayed up.','Breath held, then let go.',4],
 home:['The last fences of a round that is still clear.','Low, close to the microphone and tense. It has to stay up.',4],
 split:['The display has just shown the gap to the leader.','Quick and exact, and pleased or worried about it.',3],
 lost:['He has ridden past the line and has to find it again.','Kind. It happens to everybody.',1],
 beside:['Two horses in the ring at once, and this is how they lie.','Quick, eyes on both of them. You enjoy this more than anything.',4],
 theirs:['A pole falls under the other horse.','Turning your head to it. Quick, no malice.',4],
 still:['Ten seconds later he is still looking for it.','Calm and helpful. No hurry in the voice.',1],
 neat:['Something was ridden really well.','Two or three words. You mean it.',3],
 wet:['A foot in the water.','A fact, a bit of a pity.',3],
 again:['After the round. Everybody sees the fence again in slow motion.','Pointing at something. Relaxed, you have all the time there is.',2],
 rival:['The last one who can still change the result is in the ring.','The hall holds its breath, and so do you. Then it breaks, one way or the other.',5],
 foot:['A foot slips or a rail is touched on the way.','Short, a little alarmed.',3],
 stop:['He stops at a fence.','Surprised.',4],
 back:['After the stop they come round again.','Calming down.',2],
 deep:['He got too close to the fence.','Short. You felt it in your own back.',3],
 long:['He took off from too far away.','Short, breath in.',4],
 stumble:['He stumbles on landing.','Alarmed, then relieved.',4],
 slip:['A leg slides away in the turn.','Alarmed.',4],
 spook:['He jumps sideways from something.','Amused if nothing happens.',3],
 look:['He looks at something and hesitates.','Low, watching.',3],
 runout:['He runs past the fence.','Surprised.',4],
 stirrup:['The foot is out of the stirrup.','You have seen it before the others.',3],
 found:['The foot is back in the stirrup.','Relieved, small.',2],
 unseated:['The rider is nearly off and stays on.','Loud, then relieved.',4],
 fall:['The rider falls.','Quiet at once. Never excited. People are watching over them.',3],
 buck:['He bucks.','Amused.',3],
 empty:['The horse is getting tired.','Concerned, low.',2],
 end:['Through the finish.','A clear round lifts. With faults it is level and kind.',4],
 out:['The round is over early.','Nobody enjoys saying it.',2],
 sum:['After the round, looking back on it.','Winding down. One thought.',2],
 part:['A piece of a number, in the middle of anything.','Plain, as in a time that you read out.',2],
 more:['A piece of a number, in the middle of anything.','Plain, as in a time that you read out.',2]
}
// The same for the man at the loudspeakers. He does not comment. He reads out what
// everybody in the ground has to know, for people who sit far away from him.
// The trainer in the lessons, by when it comes.
export const rail:Record<'ride'|'now'|'after'|'lane',[when:string,how:string,voice:number]>={
 ride:['In the lesson, while somebody rides.','From the middle of the ring to a rider on a horse. Clear, friendly, no hurry. You have said it ten thousand times and it still matters.',3],
 now:['In the lesson, about this one stride, or right after a mistake.','Straight away, short, never cross.',4],
 lane:['In the dark lane behind the gate, on foot beside the horse, seconds before they ride in.','Close, low and quite calm. You say one thing and then you let them go.',2],
 after:['After the round, standing beside the horse.','Quiet, to one person. You say what you saw. You are hard to please, and you like them.',2]
}
export const calls:Record<Call,[when:string,how:string,voice:number]>={
 open:['The class begins.','A welcome. Every word has to reach the last row.',3],
 ground:['Before the first rider.','A notice. The numbers clearly.',2],
 single:['Before the first rider, in a class of one round.','A notice. The numbers clearly.',2],
 through:['After the numbers, in a class with a jump-off.','Still a notice, a little warmer.',2],
 decider:['Before the jump-off.','A notice, but everybody has waited for it.',3],
 ride:['A pair comes into the ring.','The same every time, like the name of a station.',3],
 last:['The last pair comes in.','As before. The crowd does the rest.',3],
 again:['A pair comes back for the jump-off.','As before, a little more awake.',3],
 clear:['The result: no faults.','Clear is good news. The time is a number.',3],
 lead:['The result: no faults, and the best so far.','Lift it. The crowd wants to shout.',4],
 off:['The result: no faults in the first round.','Good news, and what happens next.',3],
 faults:['The result with faults.','Level. No pity.',2],
 over:['The result: too slow.','Level.',2],
 one:['The result: a second too slow.','Level.',2],
 out:['Eliminated.','Quiet and plain.',2],
 gone:['The rider gives up.','Quiet and plain.',2],
 five:['The start box of a cross-country ride. One word a second.','You stand beside the horse with a watch. Quiet, no hall around you.',2],
 four:['A second later.','The same.',2],
 three:['A second later.','The same.',2],
 two:['A second later.','The same.',2],
 ones:['A second later.','The same.',2],
 go:['The horse may go.','Friendly and short. You have said it forty times today and you mean it.',3],
 third:['The prize-giving, the first name.','Festive. A stop before the name.',3],
 second:['The prize-giving, the second name.','A step more than the third.',4],
 winner:['The prize-giving. This is the one.','Take your time, and then give the name everything.',5],
 shared:['The prize-giving, two at the top.','Like a winner, twice.',4],
 thirdTeam:['The prize-giving of a team class.','Festive.',3],
 secondTeam:['The prize-giving of a team class.','A step more than the third.',4],
 winnerTeam:['The prize-giving of a team class.','Take your time, and then give the country everything.',5]
}
