import type {Texts,Answer} from '../text'
// Philippa's horses: the date for Dublin, the leg, the lorry that comes for one.
const dublin:Answer[]=[
 {say:'We go to Dublin.',reply:['Then ice twice a day, and we drive at night.']},
 {say:'We leave Dublin out, I’ll ring Philippa.',reply:['Good. Do it today.']},
 {say:'No Dublin, and please don’t tell Philippa.',reply:['She rings me every week. What do I say?']}]
const know:Answer[]=[
 {say:'Tomek will write him a list.',reply:['Good. Put it in with the passport.']},
 {say:'No. He’ll find out.',reply:['Fine. Have {him} ready at ten.']}]
export const owner:Texts={
 condition:[
  {lines:['I’ve got another one, an eight-year-old called {second}.','I want him clear at {tall} in Dublin this August, and another man says he can do it.'],answers:[
   {say:'Yes. This August.',reply:['Good. If it’s no by September he goes to the other man.']},
   {say:'Give him to the other man.',reply:['All right, that was quick.']}]},
  {lines:['{Horse} is {age} now, there was no Dublin, and somebody else wants to try.','Is it this August with you, or do I send the lorry?'],answers:[
   {say:'This August, with me.',reply:['Right. But this is the last time.']},
   {say:'Send the lorry.',reply:['Tomek can have {him} ready on Thursday at ten.']}]},
  {lines:['{Second} is eight and costs me money every month, so I want Dublin, {tall}, this summer.','I’ve got an offer for him, so I’m asking you first.'],answers:[
   {say:'Yes. August.',reply:['Put it in an email, please.']},
   {say:'No. Take the offer.',reply:['Okay. I’ll ring him now.']}]}],
 legs:[
  {lines:['There’s heat in {horse}’s left front, that’s {outs} shows since {month}.','Dublin is in {togo}. What do we do?'],answers:dublin},
  {lines:['{Horse}’s left front is warm. I’ve had it under the hose for half an hour.','{Outs} shows since {month}, and Dublin is in {togo}.'],answers:dublin}],
 bill:[
  {lines:['Clear in Dublin, and now {he}’s lame, the vet says {off}.']},
  {lines:['{Horse}’s lame on the left front. The vet says {off}. Walking in hand till then.']},
  {lines:['The leg’s cold. We were lucky. Don’t do that to me again.']}],
 trot:[
  {lines:['{Off} of walking in hand. I trotted {him} up this morning and {he}’s sound.']},
  {lines:['{Horse} is sound, the vet has been. You can ride {him} again. Walk first.']}],
 thecost:[
  {lines:['I got my clear round and a vet’s bill for {off}, and {horse} stays with you.']},
  {lines:['{Off} off and no clear round. The other man doesn’t want {him} now, so {he} stays.']},
  {lines:['The vet rang me. {Off}. Did you know about that leg?']}],
 waits:[
  {lines:['I’ve told the other man it’s not this August and he wasn’t pleased.']},
  {lines:['Thanks for ringing. Next August, then. How’s the leg?']}],
 thelorry:[
  {lines:['It’s {now} and that was that. The lorry comes for {horse} on Thursday.','Is there anything the new man needs to know?'],answers:know},
  {lines:['I had to hear about the leg from Tomek.','The lorry comes on Thursday. Is there anything else I should know?'],answers:know},
  {lines:['August is over, so the lorry takes {horse} to the other man on Thursday.','Do I have to tell him anything?'],answers:know}],
 inthelist:[
  {lines:['{Horse} was {pos} {inplace}, with Valentin.']},
  {lines:['Did you see {horse} {inplace}? Valentin was {pos} with {him}. {He} had the wrong boots on.']}],
 sentback:[
  {lines:['{Mare} is back. The other man couldn’t do anything with her.','I’d send her to you, and I won’t ask for a date.'],answers:[
   {say:'Yes. We split the hay. (€2\u00a0400)',reply:['Good. She comes on Thursday.']},
   {say:'I haven’t got time for her.',reply:['Okay. I had to ask.']}]},
  {lines:['That mare of mine, {mare}. She’s been with somebody else since {month} and it’s no good.','Can she come to you?'],answers:[
   {say:'Yes. We split the hay. (€2\u00a0400)',reply:['Thursday’s fine.']},
   {say:'No.',reply:['You said that the first time as well.']}]}],
 nodate:[
  {lines:['I’ve got one more, {third}. He’s five and nobody has done anything with him.'],answers:[
   {say:'Send him. We split the hay. (€2\u00a0400)',reply:['Good. No date this time.']},
   {say:'Not this year.',reply:['Fine. He can eat grass.']}]},
  {lines:['There’s still {third}. He’s five and the last one I’ve got.'],answers:[
   {say:'Yes. We split the hay. (€2\u00a0400)',reply:['I’ll put him on the Thursday lorry.']},
   {say:'Not this year.',reply:['Okay.']}]}]
}
