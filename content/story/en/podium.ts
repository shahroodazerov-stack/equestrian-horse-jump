import type {Stand} from '../podium'
// The speaker reads names and numbers off a sheet and nothing else. One person
// at most has a word to say, and on many days nobody has.
export const podium:Stand={
 call:s=>[s.event,s.team?`${s.place}, ${s.nation??'the team'}`:`${s.place}, ${s.name}${s.nation?', '+s.nation:''}, on ${s.horse}`,s.owner?'Owner, '+s.owner:'',[s.faults,s.time?s.time+' seconds':''].filter(Boolean).join(', ')].filter(Boolean).map(t=>t[0].toUpperCase()+t.slice(1)+'.').join(' '),
 line:{
  maiden:[
   ['hanneke','That is the first one. {Horse} stays on the lorry until I have seen the legs, then we eat.'],
   ['hanneke','First win. Get the vet card back from the office before you do anything else.']],
  aachen:[
   ['hanneke','You won the Grand Prix of Aachen. I have to sit down, where is Tomek.'],
   ['tomek','Hanneke is crying behind the horsebox. Don’t go there now.']],
  big:[
   ['philippa','I had it on in the car and missed my exit. Did you win or did you win.'],
   ['tomek','They want {horse} for the photo again. Ten minutes, then {he} goes in the ice boots.'],
   ['hanneke','Dope test for the winner, box four. Take {his} passport and don’t let {him} drink from their bucket.']],
  team1:[
   ['luana','Your lot won? I had money on Brazil.'],
   ['tomek','Four horses in one lap of honour. Stay behind the grey, that one kicks.']],
  team2:[['hanneke','Second with the team. The chef wants all four of you at the lorry at six.']],
  team3:[['hanneke','Third with the team. They need your jacket back tonight, with the buttons on.']],
  owner:[
   ['philippa','{Horse} won. I’m telling the whole depot. What do I get, half?'],
   ['philippa','Is there a photo with {his} ears forward? My sister says they are always back.'],
   ['philippa','First. How much is it and when do they pay it?']],
  back:[
   ['tomek','First one since {he} was lame. I want to see the leg cold tonight, so no bandages before nine.'],
   ['hanneke','Good. {He} has one easy week now, I don’t care what is on.']],
  tenth:[['tomek','That’s {n} wins. The ribbons don’t fit on the lorry door any more, I put them in the feed bin.']],
  firstgp:[
   ['hanneke','First Grand Prix you win, and you still took off too deep at the second one.'],
   ['tomek','Grand Prix. The money should come in six weeks, last time it was eleven.']],
  hisfirst:[
   ['tomek','First one for {horse}. {He} doesn’t know about the lap of honour, so hold on when the music starts.'],
   ['hanneke','{Horse} can do more than this height. Not this month.']],
  luana:[
   ['luana','{Gap}. I had the wrong studs in, ask anybody.'],
   ['luana','You cut in front of the planks? I didn’t know that was allowed. I’d have done it.'],
   ['luana','You pay for the drinks. Winner pays, that’s the rule since today.']],
  halvard:[
   ['halvard','Well done. I took one more to the last, that was the {gap}.'],
   ['halvard','Yes. Good.'],
   ['halvard','I saw your round. I should have gone inside too.']],
  valentin:[
   ['valentin','I asked the steward about your first oxer. He says it stayed in the cups.'],
   ['valentin','What do you want for {horse}? I mean today, before you call Philippa.'],
   ['valentin','{Gap}. My horse stumbled at three, you can see it on the video.']],
  there:[
   ['hanneke','Last year here it was {was}. This was better.'],
   ['tomek','Same show, same box as last time, the one with the bad door. Then it was {was}.']],
  third_:[['tomek','{Nth} time first {inhere}. The man at the gate still wants to see my pass.']],
  old:[
   ['tomek','{Years} years old and {he} wins. I give {him} mash tonight and no hay net, {his} teeth are due.'],
   ['hanneke','{He} is {years}. Two classes a show is enough, not three.']],
  close:[
   ['hanneke','{Gap}. You lost more than that when you looked round for the clock.'],
   ['tomek','{Gap}, on the board. I had already started to pack.']],
  sunday:[
   ['hanneke','That was a good jump-off. The turn to the planks was too wide, but okay.'],
   ['tomek','We are loaded in an hour. If you want to talk to people, do it now.'],
   ['hanneke','Ja, okay. Walk {him} for twenty minutes, not ten.'],
   ['tomek','Bring the rug back after the lap, it’s the sponsor’s and they count them.'],
   ['philippa','I saw it on the phone. The picture stopped at the last fence, so I had to call Tomek.']],
  win:[
   ['hanneke','Good. The {fence} was the best one. The first line was still too fast.'],
   ['tomek','I need {him} back in ten minutes, the farrier waits.'],
   ['hanneke','Ja, okay.'],
   ['tomek','Prize money goes to the office, you have to sign. Bring your own pen.'],
   ['hanneke','Fine. Leave the class tomorrow out, {he} has done enough.'],
   ['tomek','He lost a stud in the ring, right hind. I have two left of that size.'],
   ['hanneke','You won, so I say it quietly. Your left leg was in Belgium again.']],
  firstplaced:[
   ['tomek','That’s a ribbon. They’ll want your number bib back, it’s a ten euro deposit.'],
   ['hanneke','Placed. Good. The time was in the corner after five, we do that at home on Tuesday.']],
  bigplaced:[
   ['hanneke','{Posn}. With this start list I take that.'],
   ['philippa','{Posn}, is that with money or only the ribbon?']],
  behindluana:[
   ['luana','{Gap}. Put that on the lorry.'],
   ['luana','I’m going out first in the lap, you eat my dust.']],
  behindhalvard:[
   ['halvard','You were quicker to the oxer. I had the last line.'],
   ['halvard','Are you driving tonight? The road over the pass is shut until six.']],
  behindvalentin:[
   ['valentin','You left it open on the left, thank you. The table is on me, bring Tomek.'],
   ['valentin','Second is fine. That horse needs a stronger rider at the end, I say it as a friend.']],
  second:[
   ['hanneke','{Gap}. It was the turn after the double, I showed you that on foot.'],
   ['tomek','Second pays the diesel and the tolls, I worked it out.'],
   ['hanneke','Second is okay. Don’t pull at the last one.'],
   ['luana','I watched from the bar. You waited at the wall, why?']],
  third:[
   ['hanneke','Third. {Who} did one less to the last, you had room for that.'],
   ['tomek','Third. {He} is dripping, so quick with the photo.'],
   ['hanneke','{Fence} was good. The rest was a bit in a hurry.'],
   ['philippa','Third? Out of how many? Then that’s good, no?']]
 }
}
