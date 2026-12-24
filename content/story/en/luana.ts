import type {Texts} from '../text'
// Trash talk by phone. Keeps the score, wrongly when it suits her. Borrows
// spurs and does not bring them back.
export const luana:Texts={
 onenil:[
  {lines:['1–0 to you. I’m Luana. We started the same week, so I’m keeping score.']},
  {lines:['{You}–{they} to you. I’m Luana, and you can stop smiling.']},
  {lines:['1–0 to me. I’m Luana. You started the same week as me, right?']},
  {lines:['{They}–{you} to me. I’m Luana. I’m keeping score, so you don’t have to.']},
  {lines:['{You} all. I’m Luana. The next one counts double.']}],
 score:[
  {lines:['{They} all. {Place} doesn’t count, there was something wrong with the timing.']},
  {lines:['{They} all, because {place} was only a warm-up for me.']},
  {lines:['I make it {they} all this year.']},
  {lines:['It’s {they} to {you} for me this year.']},
  {lines:['{They}–{you}. I’ve told my mother it’s {more}–{you}.']}],
 postcard:[
  {lines:['Won {inplace} with {ride}. Where were you?']},
  {lines:['{Ride} won {inplace}. I’ve sent you the video. Watch the last turn, it’s really good.']}],
 favour:[
  {lines:['Can I have the practice fence first? Mine won’t stand still.'],answers:[
   {say:'Go on.',reply:['Thank you, I’m really quick.']},
   {say:'No, I’m next.',reply:['Wow. Okay.']}]},
  {lines:['Can I have the oxer for two minutes, please, I’m so late?'],answers:[
   {say:'Take it.',reply:['I owe you one.']},
   {say:'Wait like everybody else.',reply:['Fine. I’ll remember that.']}]}],
 rein:[
  {lines:['Can you lend me your spare spurs until Sunday? Mine are at home.'],answers:[
   {say:'Take mine. (€140)',reply:['You’re the best, I’ll bring them back after the class.']},
   {say:'I need them.',reply:['Both pairs? Sure.']}]},
  {lines:['Can I borrow your spurs? The steward has just taken mine, they’re too long.'],answers:[
   {say:'Here. (€140)',reply:['You get them back tonight, or tomorrow morning.']},
   {say:'No.',reply:['You’re so mean.']}]}],
 quits:[
  {lines:['{A} to {b}, do {yours} with yours. That’s for the practice fence {inplace}.']},
  {lines:['I walked {a} to {b} for you. It’s {yours}, not {theirs}. Now we’re even.']},
  {lines:['{A} to {b} is {yours} for you. And no, I haven’t got your spurs with me.']},
  {lines:['Your spurs are in the other lorry. But {a} to {b}, do {yours}, really.']}]
}
