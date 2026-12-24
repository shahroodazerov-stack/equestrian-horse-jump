import type {Texts} from '../text'
// Thirty years of it and good company, until he is on the same start list. Then
// what he tells you about a line is what suits his horse.
export const halvard:Texts={
 buckets:[
  {lines:['Halvard Nesset. You retired {inplace}, I saw that. I’ve done it often enough.']},
  {lines:['Halvard Nesset, hello. {Horse} went nicely {inplace}.']},
  {lines:['You’re the one with {horse}. Clear at {tall}, I read that. I’m Halvard.']}],
 apple:[
  {lines:['{Horse} helped you out at {fence}. Give {him} a carrot.']},
  {lines:['What happened at {fence}? I thought you were off.']},
  {lines:['Halvard Nesset, I’m in the next box. {Horse} saved you there, at {fence}.']}],
 line:[
  {lines:['Number {a} to {b}, I’m doing {less}. You can too, just keep the canter going.']},
  {lines:['{A} to {b} is {metres} metres. I do {less}. With yours I think it’s {yours}.']},
  {lines:['{A} to {b}, {metres} metres. {Less} strides, for yours as well.']},
  {lines:['It’s {less} from {a} to {b}. Don’t add one, there’s no time.']}],
 askme:[
  {lines:['You saw Nattergal go today. How did he look?'],answers:[
   {say:'Old. He’s {years}.',reply:['Yes, I thought so too. I’ll tell you the same about yours one day.']},
   {say:'He looked good.',reply:['Good. Thanks.']}]},
  {lines:['{Pos} today, and {inwas} he won. What did you see?'],answers:[
   {say:'He’s {years}. He’s slower.',reply:['My wife says that too. You’ll listen when I say it about yours?']},
   {say:'He had a bad day.',reply:['Maybe. Do you want a coffee?']}]},
  {lines:['Watch Nattergal trot up, will you? Is he short in front?'],answers:[
   {say:'A bit. He’s {years}.',reply:['I see it as well. Remind me I said thanks.']},
   {say:'No, he looks fine.',reply:['Okay. I’ll keep looking.']}]}],
 told:[
  {lines:['I told my wife what you said about Nattergal {inplace}. She agrees with you.']},
  {lines:['What you said about Nattergal {inplace} was right. I was angry with you for about a week.']},
  {lines:['You said Nattergal looked good {inplace}. I’ve seen the video now. He didn’t.']},
  {lines:['I asked you about Nattergal {inplace} and you were being polite. Don’t do that.']}],
 screws:[
  {lines:['Nattergal is at home now. He’s out in the field and he’s getting fat.']},
  {lines:['I’ve stopped with Nattergal. You said it to me first, so I’m telling you.']}]
}
