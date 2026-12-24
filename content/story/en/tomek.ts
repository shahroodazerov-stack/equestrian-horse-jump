import type {Texts} from '../text'
// Legs, feed, the lorry, his money. Quick, and he says it to your face.
export const tomek:Texts={
 notebook:[
  {lines:['I call {him} {nick}. That’s Polish, it means {meaning}.']},
  {lines:['{Horse} is {nick} in my stable. It means {meaning}. Look at {him}, you’ll see it.']}],
 monday:[
  {lines:['{Horse}’s box is empty and {othercall} hasn’t touched {ohis} hay this morning.']},
  {lines:['I’ve cleaned out {horse}’s box. Next time tell me before the lorry’s in the yard.']},
  {lines:['I still have {horse}’s hay netted for the whole week. Who gets that now?']}],
 week:[
  {lines:['{Call} has done {count} shows in {span} weeks. {He} needs a week in the field.'],answers:[
   {say:'Okay, we skip {next}.',reply:['Good. I’ll get the field rug out.']},
   {say:'After {next}. I promise.',reply:['I’ve written that down.']}]},
  {lines:['{First}, {second}, {third}, and now {next}. When does {call} get a week off?'],answers:[
   {say:'Now. We skip {next}.',reply:['Thank you. Then I can take the lorry in for the gearbox.']},
   {say:'The week after {next}.',reply:['Okay. I’ll remind you.']}]}],
 phone:[
  {lines:['{Call}’s okay. But Mrs Adeyemi doesn’t know yet, somebody has to ring her.'],answers:[
   {say:'I’ll ring her now.',reply:['Three weeks off, she says? Fine by me.']},
   {say:'I’ll ring her on Monday.',reply:['The results are online tonight.']},
   {say:'She’ll see it in the results.',reply:['Then she rings me. I’m not lying for you.']}]},
  {lines:['Have you told Mrs Adeyemi? She always asks how it was.'],answers:[
   {say:'I’m doing it now.',reply:['And {he} gets three weeks at home? Good, I’ll plan the hay.']},
   {say:'On Monday.',reply:['I would do it tonight.']},
   {say:'No. She can read.',reply:['She’ll be angry. I’m only saying.']}]}],
 wages:[
  {lines:['We’re in the red, I saw the letter. Do I get my money on the first?']},
  {lines:['The feed man asked me when he gets paid. I’d like to know that about me too.']}]
}
