import {see,type Texts} from '../text'
// Fast. Keeps the score out loud, wrongly when it suits her and exactly when it
// hurts. Laughs at herself first. When something matters, she changes the subject.
export const luana:Texts={
 onenil:[
  {lines:[
   'One–nil, to you. Somebody has to keep count, and you didn’t look as if you were going to.',
   'Luana. One suitcase, one saddle.',
   'I’ve told them at home that I won, so don’t ring them.']},
  {lines:[
   '{You}–{they}, to you. I’m Luana, and from today I’m keeping the score.',
   'I should warn you that I’m not fair.']},
  {lines:[
   'One–nil, to me. I’m Luana. I’m not usually like this.',
   see('She thinks about it.'),
   'No, I am.']},
  {lines:[
   '{They}–{you}, and the first one is me. Luana.',
   'I ride the ones nobody can sell yet. If I’m on it, it’s a bargain or it bites.']},
  {lines:[
   '{You} all. I’m Luana. I came three weeks before you, so I’m the old one here.',
   'I’m keeping the score. You looked as if you’d be honest about it.']}],
 score:[
  {lines:[
   '{They} all.',
   see('She counts on her fingers and leaves one out.'),
   '{Place} was practice.']},
  {lines:[
   '{They} all. {Place} doesn’t count, I had hiccups.',
   'Don’t look at me like that. Who’s keeping the score, you or me?']},
  {lines:[
   '{They} all, if you only count the days with an R in them.',
   'Why an R? Because I went through all of them, and it works with an R.']},
  {lines:[
   '{They}–{you}. I’m only saying it because you didn’t ask.',
   'At home they think it’s {more}–{you}. I’d leave them that.']},
  {lines:[
   '{They}–{you}.',
   see('It is written on the inside of her glove, in biro.'),
   'I’d write it down the other way round too. I’d write smaller.']}],
 hundredths:[
  {lines:[
   '{Gap}.',
   see('For one second there is nothing in her face at all.'),
   'It takes longer to say it. {Gap}. There, I’d have been through the finish twice.',
   'Who does your plaits?']},
  {lines:[
   'Say it. I want to hear you say it.',
   see('You say it: {gap}.'),
   'No. It’s worse out loud.',
   'Are you hungry? I’m starving.']},
  {lines:[
   '{Gap}. I rang home and said it was a second.',
   'If my father ever asks you, it was a second.']},
  {lines:[
   see('Luana holds up a thumb and a finger with no light between them.'),
   '{Gap}. I’m going to be unbearable until Wednesday.',
   'After that you can have it back.']}],
 suitcase:[
  {lines:[
   'Sit down. It’s my suitcase, it holds two.',
   'I was out {inplace}, remember? At home I said the horse had a cough.',
   'What has yours got?']},
  {lines:[
   'Sit down. It’s my suitcase, it holds two.',
   see('She has a cheese roll. She breaks it, looks at both halves and gives you the bigger one.'),
   'I was going to say something funny. It’ll come to me.']}],
 postcard:[
  {lines:[
   'Won {inplace}. You weren’t there, so nobody can prove how good I was, so it counts double.',
   'The horse is called {ride}. I’m not getting fond of it.']},
  {lines:[
   see('A photograph: a rosette, and a hand in a mended glove. The horse is not in the picture.'),
   '{Place}. Don’t worry, it only counts when you’re there.',
   'They’ve already rung to ask what {ride} costs.']}],
 timers:[
  {lines:[
   'I know exactly where I’m standing. {Gap}, last {month}, right there at the timers.',
   'I’m over it.',
   see('She walks round the timers and not between them.')]},
  {lines:[
   'Do you remember what it was, last year, here?',
   see('You remember: {gap}. You say you would have to look it up.'),
   'You’re a terrible liar. Thank you.']}],
 favour:[
  {lines:[
   'Can I go before you at the practice fence? If this one has to stand, he starts to think.',
   'He isn’t good at it.'],
   answers:[
    {say:'Go on. We’ll wait.',reply:['That’s one I owe you. I won’t mention it, so please don’t forget it.']},
    {say:'No. Mine doesn’t like standing either.',reply:['Fine. Then we’re all four nervous. That’s only fair.']}]},
  {lines:[
   see('Luana’s horse comes past sideways. She looks the other way, as if it were somebody else’s.'),
   'That one isn’t mine until the bell goes. Could he have the practice fence first?'],
   answers:[
    {say:'He can have it.',reply:[see('On the way back she pulls a twisted rein straight on {horse}’s neck, and says nothing.')]},
    {say:'I was here first.',reply:['My father says that. About everything.']}]},
  {lines:[
   'I need ninety seconds and one fence. You’ve got both.',
   'I’m asking nicely. I’ve been practising.'],
   answers:[
    {say:'Ninety. I’m counting.',reply:[see('It takes her eighty-four. She holds the watch under your nose as she rides past.')]},
    {say:'Ask one of the others.',reply:['I have. They all said I should ask you.']}]}],
 rein:[
  {lines:[
   'Don’t laugh. That’s a bootlace.',
   see('It is. It is holding her left rein together.'),
   'You haven’t got a spare one, have you? I’ll bring it back.'],
   answers:[
    {say:'Take mine.',reply:['You’ll get it back. I’ve got one suitcase, where would I hide it?']},
    {say:'I need it myself.',reply:['Then it’s the bootlace. If I come past without steering, say hello.']}]},
  {lines:[
   'Quick question. How many rounds does a bootlace last?',
   see('She holds up the end of her left rein.'),
   'I’m asking for the horse.'],
   answers:[
    {say:'None. Take my spare rein.',reply:['I’ll bring it back on Sunday. I’m not saying which Sunday.']},
    {say:'Tell me afterwards.',reply:['You’ll hear it.']}]}],
 quits:[
  {lines:[
   'Come here. Not so that anybody sees.',
   '{A} to {b}. They’re all going to do {theirs}. On yours it’s {yours}.',
   'That was for the practice fence {inplace}. Now stop being nice to me, I can’t afford it.']},
  {lines:[
   '{A} to {b} is {yours} on yours, and not {theirs}. I walked it for you while you were having breakfast.',
   'So now we’re quits for {place}.',
   'Are those new boots?']},
  {lines:[
   '{A} to {b}: do {yours}. The others will do {theirs}, let them.',
   'So. That was for the rein.',
   see('She looks at the rein in her hand. It is yours.'),
   'No, I’ve still got the rein.']},
  {lines:[
   'I was going to bring your rein back today.',
   see('It is on her bridle. It has been cleaned.'),
   'Have this instead. {A} to {b}, {yours} strides, whatever the others do.']}],
 gloves:[
  {lines:[
   see('Luana turns a glove inside out. There is no room left in it.'),
   'That’s the {nth} one. I get through one a year because of you.',
   'I don’t throw them away. Somebody might want to check my sums.']},
  {lines:[
   'I’ve still only got the one suitcase.',
   see('It is a new one. It has all its wheels.'),
   'All right, it’s new. Don’t tell the old one.']}]
}
