import type {Texts} from '../text'
// Makes offers, for the horse and for the groom. Complains to the steward.
// Whole sentences, and always a price in them.
export const valentin:Texts={
 price:[
  {lines:['I would like to buy {horse}. I have looked at {count} results this year.','€{money}. I can pay on Monday.'],answers:[
   {say:'Okay. {He}’s yours. (€{money})',reply:['Good. My driver comes on Monday morning.']},
   {say:'No. {He} isn’t finished yet.',reply:['I will ask again when {he} is.']},
   {say:'Ask your father for another one.',reply:['That was not necessary.']}]},
  {lines:['What about {horse}? I would pay €{money}, and I take over the insurance.'],answers:[
   {say:'All right. (€{money})',reply:['Thank you. I need the passport and the last X-rays.']},
   {say:'I’m keeping {him}.',reply:['As you wish, you have my number.']},
   {say:'You can’t buy everything.',reply:['It was a normal offer.']}]}],
 question:[
  {lines:['€{money} for {horse}. One question first. Does {he} stop?'],answers:[
   {say:'At water, {times} so far. (€{less})',reply:['Thank you, then it is €{less}.']},
   {say:'Every horse stops once. (€{money})',reply:['I will have that put in the contract.']},
   {say:'{He} isn’t for sale.',reply:['You could have said so before I drove here.']}]},
  {lines:['I would pay €{money} for {horse} if the vet finds nothing.','Is there anything the vet cannot see?'],answers:[
   {say:'Yes. {He} stops at water. (€{less})',reply:['Good that you say it, then I pay €{less}.']},
   {say:'No, nothing. (€{money})',reply:['Good. I rely on that.']},
   {say:'I’m not selling.',reply:['A pity.']}]}],
 corrected:[
  {lines:['{Horse} has won {wins} since I asked. I would pay €{less} now, and not €{money}.']},
  {lines:['My offer for {horse} was €{money} {when} and today it is €{less}.']},
  {lines:['{Horse} is worth €{less} now. You should have taken the €{money}.']},
  {lines:['{When} I said €{money} for {horse}. Now I would say €{less}, if you still want to sell.']}],
 ditch:[
  {lines:['{Horse} stops at water. I asked you about that before I paid.']},
  {lines:['{Horse} does not jump water. You knew that. I have told the others as well.']},
  {lines:['We have built a water jump at home for {horse}, because of what you told me.']},
  {lines:['{Horse} still stops at water. I paid less for that, so I can’t complain.']}],
 ridden:[
  {lines:['{Horse} is very easy to ride, and I only paid you for the jump.']},
  {lines:['{Horse} came with your hands, and my riders hate it.']}],
 looked:[
  {lines:['I have bought {horse}. You looked at {him} too, I heard. You were too slow.']},
  {lines:['{Horse} is in my stable now. What was it that you did not like about {him}?']}],
 poach:[
  {lines:['I have asked your groom to work for me, for a third more than you pay.'],answers:[
   {say:'He gets a bonus from me. (€600)',reply:['Then I will have to think about my offer.']},
   {say:'He can decide that himself.',reply:['I will tell him that you said so.']}]},
  {lines:['Your Tomek is very good. I need somebody from the first of the month.'],answers:[
   {say:'I give him €600 extra and he stays.',reply:['Fine. I had to try.']},
   {say:'Ask him.',reply:['I have asked him already, and I wanted you to know.']}]}]
}
