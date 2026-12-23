import {see,type Texts} from '../text'
// Slow, with pauses. Asks what you saw before he says what he saw. Gives away
// what others keep, and is dry about himself.
export const halvard:Texts={
 buckets:[
  {lines:[
   see('A very tall man is holding the stable door open for you and your two buckets.'),
   'You’re the one who retired {inplace}. That was well ridden.',
   see('He takes one of the buckets.'),
   'Halvard.']},
  {lines:[
   'You were clear {inplace}, with {horse}. I looked for a film of it, and there isn’t one.',
   see('He has folded his arms on the box door. He seems to have time.'),
   'So you’ll have to tell me. I’m Halvard.']},
  {lines:[
   see('A very tall man is reading the list on your box door with his head bent.'),
   '{Horse}. {Tall} {inplace}, clear.',
   'I read the small shows first. In the big ones I know how it ends. Halvard.']}],
 apple:[
  {lines:[
   'What happened at {fence}?',
   see('You tell him.'),
   'Yes. {He} got you out of that.',
   'Mine did that once in the first year. He’s had an apple for it every evening since.']},
  {lines:[
   'I closed my eyes at {fence}.',
   'When I opened them, {he} was on the other side and you were still on {him}.',
   'You should thank {him}. I don’t think you had much to do with it.']},
  {lines:[
   see('A very tall man is standing at {horse}’s box with an apple in his hand.'),
   'For {fence}. {He} knows what it’s for.',
   'I’m Halvard. The other half is for you, if you like.']}],
 clapped:[
  {lines:[
   see('Halvard is leaning on the gate. He isn’t riding this week.'),
   'I fell off {inplace} too. At number two, in front of my mother.',
   'She clapped. She thought it was part of it.',
   see('He opens the gate for you.')]},
  {lines:[
   'Forty-one. That’s how often I’ve left a ring on foot.',
   'With {place}, you’re at {count}.',
   'After ten, nobody asks if you’re all right.']}],
 quiet:[
  {lines:[
   'I asked the steward {inplace} what your round was like.',
   'He said: quiet.',
   'He has stood at that gate for twenty years. I’ve had it from him once.']},
  {lines:[
   'There is a film from {place}. Somebody’s uncle made it, from behind a tree.',
   'You can see {horse} at number three, at number seven and at number nine.',
   'I liked all three.']}],
 line:[
  {lines:[
   'What did you get from {a} to {b}?',
   see('You tell him. He nods, and looks along the line again.'),
   'I get {metres} metres. I’ll do {less}. You have a shorter horse, so {yours}.',
   'It won’t be slow. It’ll only feel slow.']},
  {lines:[
   see('Halvard has walked from {a} to {b} three times. He waits until you have done it once.'),
   '{Metres} metres. That’s {less} and a bit, and the bit is the trouble.',
   'Mine can swallow the bit. Yours is better off with {yours}.']},
  {lines:[
   '{A} to {b}. I’ll ride {less}, and it’ll look like a mistake until the last one.',
   'Yours can do the same.',
   'I thought you should know before I’ve shown everybody.']},
  {lines:[
   'What do you want to do from {a} to {b}?',
   see('He waits for the answer. He is in no hurry.'),
   'It’s {metres} metres. I’ll do {less}. If I’m wrong I’ll come and tell you.']},
  {lines:[
   'They’ve built {a} to {b} so that nobody is happy. {Metres} metres.',
   'I’ll do {less}, because mine has never waited for anybody in his life.',
   'You can wait for {yours}.']},
  {lines:[
   see('Halvard stands halfway between {a} and {b} and looks at his boots.'),
   'It’s {less} if you gallop and {yours} if you think.',
   'I’m going to gallop. I’m too old to start thinking.']}],
 lookedup:[
  {lines:[
   'I was walking Nattergal round when you came to {fence}.',
   'He looked up.',
   see('Halvard thinks about it.'),
   'He doesn’t, usually.']},
  {lines:[
   'What did it feel like, {fence}?',
   see('You tell him. He listens with his head on one side.'),
   'I’ve had two like that. One of them was at home, and nobody saw it.']},
  {lines:[
   'What did you see at {fence}?',
   see('You tell him.'),
   'I saw the other {others}.',
   'I’d have liked to jump those myself.']},
  {lines:[
   'You lost to me at {fence}.',
   'I’ve gone through the other {others}. I didn’t beat you at any of them.']}],
 askme:[
  {lines:[
   see('Halvard is standing in front of Nattergal’s box with his hands in his pockets.'),
   'You were at the rail. What did you see?',
   'Say it as if you didn’t like me.'],
   answers:[
    {say:'I saw a horse who is {years}.',reply:[see('He nods for longer than the sentence needs.'),'Thank you. Promise me you’ll listen when I say it about yours.']},
    {say:'He looked well.',reply:[see('He smiles, with one side first.'),'He always looks well. I asked what you saw.']}]},
  {lines:[
   '{Pos} today. {Inwas} he won.',
   'I have an explanation for every fence. That’s what worries me.',
   'What did you see?'],
   answers:[
    {say:'He’s {years}, and one could see it.',reply:['Yes. I wanted to hear it in somebody else’s voice.','When it’s yours, I’ll come and say it. Promise me you’ll let me.']},
    {say:'A bad day. Everybody has one.',reply:['Yes.','He’s been having everybody’s.']}]},
  {lines:[
   see('Halvard is leading Nattergal round in hand. He has only brought him along.'),
   'Watch him walk to the gate and back. What do you see?',
   'Say it as if you didn’t like me.'],
   answers:[
    {say:'A horse who is {years}.',reply:[see('He walks one more round before he says anything.'),'Thank you. Promise me you’ll listen when it’s about yours.']},
    {say:'He looks well.',reply:['He does. He has looked well for {years} years.',see('He strokes the neck and looks at the legs.')]}]}],
 told:[
  {lines:[
   'I told Nattergal what you said {inplace}.',
   'He went on eating.',
   see('Halvard looks at his hands.'),
   'I told my wife as well. She stopped.']},
  {lines:[
   'Since {place} I don’t explain his rounds any more.',
   'It’s quieter in the car.']},
  {lines:[
   '{Inplace} you told me he looked well.',
   'I went home and watched the film three times.',
   'The third time I turned the sound off.']},
  {lines:[
   'I’ve asked somebody else what I asked you {inplace}.',
   'She said what you didn’t want to say.',
   'It’s all right. I hadn’t wanted to hear it either.']}],
 screws:[
  {lines:[
   'Nattergal is at home. He has a field now, and a pony to be annoyed by.',
   see('Halvard shows you a picture. It is mostly field.'),
   'I still walk to the last box first.']},
  {lines:[
   'You said it before I did. So I knew what it sounds like.',
   'I took his name off the box door myself. It was only two screws.',
   see('He has one of them in his pocket.')]}]
}
