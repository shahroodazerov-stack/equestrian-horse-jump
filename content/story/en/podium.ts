import type {Stand} from '../podium'
// The speaker reads names and numbers off a sheet and nothing else. One person
// at most has a word to say, and on many days nobody has. Nobody here says where the time
// went or what was wrong with the round: that is measured, and the page before has said it.
export const podium:Stand={
 call:s=>[s.event,s.team?`${s.place}, ${s.nation??'the team'}`:`${s.place}, ${s.name}${s.nation?', '+s.nation:''}, on ${s.horse}`,s.owner?'Owner, '+s.owner:'',[s.faults,s.time?s.time+' seconds':''].filter(Boolean).join(', ')].filter(Boolean).map(t=>t[0].toUpperCase()+t.slice(1)+'.').join(' '),
 line:{
  maiden:[
   ['hanneke','That is the first one. I look at {horse}’s legs, then we eat.'],
   ['hanneke','First win. Get the vet card back from the office before you do anything else.']],
  aachen:[
   ['hanneke','You won the Grand Prix of Aachen. I have to sit down, where is Tomek.'],
   ['tomek','Hanneke is behind the horsebox and doesn’t want to be seen.']],
  big:[
   ['philippa','I had it on in the car and missed my exit.'],
   ['tomek','They want {horse} for the photo again. Ten minutes, then {he} goes in the ice boots.'],
   ['hanneke','Dope test for the winner, box four. Take {his} passport and our own bucket.']],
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
   ['tomek','First one since {he} was lame. No bandages before nine, I want to feel the leg.'],
   ['hanneke','Good. {He} has one easy week now, I don’t care what is on.']],
  tenth:[['tomek','That’s {n} wins. No room for ribbons on the lorry door, they’re in the feed bin.']],
  firstgp:[
   ['hanneke','First Grand Prix you win. From tomorrow they ask you what {horse} costs.'],
   ['tomek','Grand Prix. The money should come in six weeks, last time it was eleven.']],
  hisfirst:[
   ['tomek','First one for {horse}. Hold on in the lap of honour, {he} hasn’t done one.'],
   ['hanneke','{Horse} can do more than this height, next season maybe.']],
  luana:[
   ['luana','{Gap}. I had the wrong studs in, ask anybody.'],
   ['luana','You turned inside there? I was going to do that and then I didn’t.'],
   ['luana','You pay for the drinks. Winner pays, that’s the rule since today.']],
  halvard:[
   ['halvard','I took one more to the last, that was the {gap}.'],
   ['halvard','Yes. Good.'],
   ['halvard','I saw your round and I should have gone inside too.'],
   ['halvard','My wife will laugh. She said on the phone it would be you.'],
   ['halvard','{Gap}. I looked for it all the way round and didn’t find it.']],
  valentin:[
   ['valentin','I asked the steward about your first oxer and he says it stayed in the cups.'],
   ['valentin','Name me a price for {horse}. I mean today, before you call Philippa.'],
   ['valentin','{Gap}. My horse stumbled at three, you can see it on the video.']],
  there:[
   ['hanneke','That’s better than last year, it was {was} then.'],
   ['tomek','We had the same box as last time, the one with the bad door, and then it was {was}.']],
  third_:[['tomek','{Nth} time first {inhere}. The man at the gate still wants to see my pass.']],
  old:[
   ['tomek','{Years} years old and {he} wins. Mash tonight, no hay net, {his} teeth are due.'],
   ['hanneke','{He} is {years}. Two classes a show is enough, not three.']],
  close:[
   ['hanneke','{Gap}. I counted with you, and I had you second.'],
   ['tomek','It was {gap} on the board, and I had already started to pack.']],
  sunday:[
   ['hanneke','That was a good jump-off. I never look at the first two fences.'],
   ['tomek','We are loaded in an hour. If you want to talk to people, do it now.'],
   ['hanneke','Ja, okay. Walk {him} for twenty minutes, not ten.'],
   ['tomek','Bring the rug back after the lap, it’s the sponsor’s and they count them.'],
   ['philippa','I saw it on the phone. The picture stopped at the last fence, so I had to call Tomek.']],
  win:[
   ['hanneke','Good. {Fence} was the best one. Do that at home too, please.'],
   ['tomek','I need {him} back in ten minutes, the farrier waits.'],
   ['hanneke','Ja, okay.'],
   ['tomek','You have to sign for the prize money in the office.'],
   ['hanneke','Fine. Leave the class tomorrow out, {he} has done enough.'],
   ['tomek','{He} lost a stud in the ring, right hind, and I only have two left of that size.'],
   ['hanneke','You won, so I say it quietly. Your left leg was in Belgium again.']],
  firstplaced:[
   ['tomek','That’s a ribbon. They’ll want your number bib back, it’s a ten euro deposit.'],
   ['hanneke','Placed. Good. The first ribbon stays in the lorry, not in your kitchen.']],
  bigplaced:[
   ['hanneke','{Posn}. With this start list I take that.'],
   ['philippa','{Posn}, is that with money or only the ribbon?']],
  behindluana:[
   ['luana','{Gap}. Put that on the lorry.'],
   ['luana','I’m going out first in the lap, you eat my dust.']],
  behindhalvard:[
   ['halvard','I think we had the same plan, but I’d walked it twice.'],
   ['halvard','Are you driving tonight? The road over the pass is shut until six.'],
   ['halvard','I stood at the gate for your round, and I didn’t enjoy it.'],
   ['halvard','Stay next to me in the lap, because mine is calm.']],
  behindvalentin:[
   ['valentin','Thank you for leaving it open on the left. The table is on me, and bring Tomek too.'],
   ['valentin','Second is fine. That horse needs a stronger rider at the end, I say it as a friend.']],
  second:[
   ['hanneke','{Gap}. We look for that at home.'],
   ['tomek','Second. The whole yard knows, I’ve texted them already.'],
   ['hanneke','Second is okay. Now eat something, you’ve had nothing since six.'],
   ['luana','I watched from the bar. The sound was off, so I only saw your face.']],
  third:[
   ['hanneke','Third. Shake {who}’s hand, and take your glove off first.'],
   ['tomek','Third. {He} is dripping, so quick with the photo.'],
   ['hanneke','{Fence} was good. I have it on my phone, if you want to see.'],
   ['philippa','Third? Out of how many? Then that’s good, no?']]
 }
}
