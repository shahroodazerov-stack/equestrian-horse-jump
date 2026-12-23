import {see,type Texts} from '../text'
// Whole sentences, a little too formal for a stable. Names a price without
// lowering his voice. Asks exact questions and remembers the answers. When he
// is hurt he becomes exact.
export const valentin:Texts={
 price:[
  {lines:[
   'I have read {count} results of {horse} this year. I would like to buy {him}.',
   'I would pay {money}. That is more than {he} is worth. I am aware of that.',
   'You may think about it until Sunday.'],
   answers:[
    {say:'You can have {him}.',reply:['Thank you. I shall have {him} collected on Monday, before seven.','It is easier for everybody when it is early.']},
    {say:'No. {He} isn’t finished yet.',reply:[see('He puts his gloves back on, one finger at a time.'),'That is a reason. People usually tell me a number.']},
    {say:'Does your father buy them by the dozen?',reply:[see('He straightens his cuff. It was straight.'),'He has never asked me what they are called.']}]},
  {lines:[
   'I would like to make an offer for {horse}. You should hear it from me, and not from your groom.',
   '{Money}.',
   see('He doesn’t lower his voice. Two people turn round.')],
   answers:[
    {say:'All right. {He}’s yours.',reply:['Then I shall send the lorry at seven and not at six.','You will want to say goodbye to {him}.']},
    {say:'I’m keeping {him}. I want to see how far {he} goes.',reply:['So do I. That is why I asked.']},
    {say:'With you everything has a price.',reply:['Yes. It makes it hard to find out what things are worth.']}]}],
 question:[
  {lines:[
   'I would pay {money} for {horse}. Before you answer, I would like to ask you one thing.',
   'Does {he} stop?'],
   answers:[
    {say:'Yes. At water. {Times} so far.',reply:['Then it is {less}.','I would rather have {him} at that price than at the other one.']},
    {say:'Every horse stops once.',reply:['I see.',see('He writes it down. It takes him longer than it took you to say it.')]},
    {say:'{He} isn’t for sale.',reply:['Then the question was free of charge.']}]},
  {lines:[
   '{Money}, for {horse}. I have {his} results. They don’t tell me everything.',
   'What would you ask, if you were in my place?'],
   answers:[
    {say:'Whether {he} jumps water. {He} doesn’t.',reply:[see('He puts the pencil away.'),'{Less}, then. And I shall know what I am doing.']},
    {say:'Whether {he} eats well. {He} does.',reply:['I see.','I shall write down that you said so.']},
    {say:'Whether {he} is for sale. {He} isn’t.',reply:['I ought to have started with that one.']}]}],
 corrected:[
  {lines:[
   '{When} I offered you {money} for {horse}.',
   '{He} has won {wins} since. Today I would have to say {less}.',
   'I am not going to say it. I only wanted you to know that I have worked it out.']},
  {lines:[
   'I offered you {money} for {horse} {when}. You said no.',
   'I have corrected my notes.',
   see('He shows you the page. There is one neat line through the old number.')]},
  {lines:[
   '{When} I offered you {money} for {horse}.',
   'Today it would be {less}. I mention it because nobody else will.',
   'I don’t think that you were wrong.']},
  {lines:[
   'I still have you in my book with {money}, for {horse}. That was {when}.',
   'I shall not cross it out. It was a fair offer, and it was the better answer.']}],
 ditch:[
  {lines:[
   '{Horse} does not jump water. I had asked you.',
   'Please write down for me what else I ought to have asked.',
   see('The letter is typed. The signature is by hand, and very small.')]},
  {lines:[
   'I asked you about {horse}, and you gave me an answer.',
   'I have now also met the water. It cost me a pair of boots and a morning.',
   'Is there anything else?']},
  {lines:[
   'You told me about the water, so we have dug a ditch at home.',
   'I stand in it every morning with a bucket of carrots. My groom finds that strange.',
   '{Horse} finds it less strange every day.']},
  {lines:[
   'I have had a ditch dug for {horse}, two metres by one.',
   'Without you I would not have known on the tenth day why we fell into it on the first.',
   'I wanted to thank you for that in writing.']}],
 sixoclock:[
  {lines:[
   '{Horse} is well. I thought that you would want to know and would not ask.',
   '{He} looks over the door at six every morning.',
   'Who used to come at six?']},
  {lines:[
   '{Horse} does not eat while anybody is watching. Was that so with you?',
   see('You tell him that it was. He writes it down.'),
   'Thank you. I had thought that it was me.']}],
 list:[
  {lines:[
   'You are among the first {rank} now. I was looking for myself and came past you.',
   'One is recognised from about a hundred onwards. It is not always pleasant.']},
  {lines:[
   'Among the first {rank}. My father’s office cuts the list out for me, every Monday.',
   'This week they have underlined you as well. I did not ask them to.']}],
 looked:[
  {lines:[
   'I have bought {horse}. The seller told me three times that you had been there.',
   'I believe that the price went up each time.',
   'I paid it. I should like to know what you saw.']},
  {lines:[
   'You looked at {horse}, and I bought {him}. My father calls that a division of labour.',
   see('Valentin does up a button that was done up.'),
   'I don’t think that it was meant kindly. To either of us.']},
  {lines:[
   '{Horse} bites, on the left side. Did you know that?',
   see('You didn’t.'),
   'Then we have both learnt something, and I have paid for it.']}],
 centimetres:[
  {lines:[
   '{Gap}.',
   'At your pace that is {cm} centimetres. I have worked it out.',
   'I should like to know where I left them.']},
  {lines:[
   'Congratulations. {Horse} was better than mine by {gap}.',
   see('He folds one glove into the other.'),
   'Mine cost considerably more. I say it before the others do.']}],
 notforsale:[
  {lines:[
   'My father has asked what {horse} would bring. {He} is {age}.',
   'I said that {he} was not for sale.',
   'I had never said that before. It was quite pleasant.']},
  {lines:[
   '{Horse} has the box by the door now, because of six o’clock.',
   'My groom asked me why. I told him that it was a matter of ventilation.']}]
}
