// The one question of a Sunday evening: what somebody asks, the two answers with what each of them costs, and what is
// said about it at the next show. The rules are in web/career/fork.ts. Story texts are English.
export const forks=['lesson','lift','paper','leg','higher','guests','wedding','girl','bet','lorry','night','film','groom'] as const
export type Fork=typeof forks[number]
export type Asker='foe'|'hanneke'|'tomek'
// `low` and `high` are heights as they are written, `n` money, `she` and the like belong to the horse.
export type Bits={own:string,she:string,her:string,foe:string,theirs:string,city:string,n:string,low:string,high:string}
type Answer={say:string,note:string,after:string,later:string,by:Asker}
// `went` is for an answer that can go two ways: what is said if it went wrong. `paid` is what the rival says as soon as a bet is settled: when the rival has to pay, and when you have to.
export type Words={who:Asker,text:string,yes:Answer,no:Answer,went?:string,paid?:[string,string]}
const cap=(s:string)=>s[0].toUpperCase()+s.slice(1)
function first(k:Fork,o:Bits):Words{
 switch(k){
  case 'lesson':return {who:'foe',text:'I’ve got the ring on Thursday, with lights, and nobody to chase. Come over.',
   yes:{say:'I’ll come',note:`${o.own} nearer to ${o.high}, ${o.theirs} faster too`,after:`${o.own} is going to ${o.foe} on Thursday.`,later:'Thursday was good. I know how many strides you count now.',by:'foe'},
   no:{say:'Chase yourself',note:'Nobody gets better',after:`${o.foe} rides alone on Thursday.`,later:'The ring was lovely on Thursday. All that light and only me.',by:'foe'}}
  case 'lift':return {who:'foe',text:`Two empty places on my lorry to ${o.city}. You pay half the diesel and I pick the music.`,
   yes:{say:'We’re coming',note:`${o.n} less, and ${o.foe} watches you warm up`,after:`${o.own} travels beside ${o.theirs}.`,later:'You warm up over four fences. I always thought it was six.',by:'foe'},
   no:{say:'We drive ourselves',note:'Full price, no secrets',after:'Your own lorry, your own music.',later:'I overtook you before the border. I waved, you were eating.',by:'foe'}}
  case 'paper':return {who:'hanneke',text:`The paper rang. They ask if you can beat ${o.foe} this year.`,
   yes:{say:'Yes, write that down',note:`Sponsors read it. So does ${o.foe}`,after:'It is in on Wednesday, page nine.',later:'I read page nine. It hangs in my lorry, next to the fire extinguisher.',by:'foe'},
   no:{say:'Ask me in the autumn',note:'Nobody reads anything',after:'They print something about a marrow.',later:'The paper asked me about you as well. I gave them an answer.',by:'foe'}}
  case 'leg':return {who:'tomek',text:`${cap(o.her)} left fore is a bit warm. It was on Friday as well.`,
   yes:{say:'The vet, tonight',note:o.n,after:'A bruise. Two days at the walk.',later:'Both legs cold. I slept well this week.',by:'tomek'},
   no:{say:'We look on Tuesday',note:'1 in 4 is lame for three weeks',after:`Tomek puts a cold wrap on ${o.own}.`,later:'The leg is cold. I still get up at night and feel it.',by:'tomek'}}
  case 'higher':return {who:'hanneke',text:`${o.low} is easy for ${o.own}. On Thursday I would build one at ${o.high}. It can go wrong.`,
   yes:{say:'Build it',note:`Nearer to ${o.high}, or a fright, 1 in 3`,after:'Thursday at ten.',later:`${cap(o.she)} was over it twice on Thursday. Today ${o.low} looks small to ${o.her==='his'?'him':'her'}.`,by:'hanneke'},
   no:{say:'Not yet',note:`${o.own} stays at ${o.low}`,after:'Then we do circles.',later:'We did circles for a week. Now show me one.',by:'hanneke'},
   went:`${cap(o.she)} had the poles round ${o.her} knees on Thursday. Give ${o.her==='his'?'him':'her'} a quiet first fence.`}
  case 'guests':return {who:'hanneke',text:`A firm has eight guests on Wednesday who want to stroke ${o.own}. They pay ${o.n}.`,
   yes:{say:'Let them come',note:`${o.n}, and less fit for ${o.city}`,after:'Eight guests, eleven carrots.',later:`One of the guests sits in row two. He says ${o.own} knows him.`,by:'hanneke'},
   no:{say:'We train on Wednesday',note:`${o.own} a little fitter`,after:'No guests. The gallop track.',later:`Wednesday was good work. ${cap(o.she)} still has air left.`,by:'hanneke'}}
  case 'wedding':return {who:'tomek',text:`My sister gets married on the Thursday before ${o.city}. I’d be back on Friday at six.`,
   yes:{say:'Go and dance',note:`${o.n} for somebody in the yard`,after:'Tomek has ironed a shirt already.',later:'I danced until three. Please don’t ask me to plait today.',by:'tomek'},
   no:{say:'I need you here',note:'Tomek stays',after:'Tomek rings his sister from the lorry.',later:'They held the phone up when the cake came. It was very loud.',by:'tomek'}}
  case 'girl':return {who:'tomek',text:`There’s a letter for ${o.own}. Not for you. The girl is nine and wants to come and see ${o.her==='his'?'him':'her'}.`,
   yes:{say:'Send her a ticket',note:`${o.n} for the train`,after:'Tomek writes back, and signs with a hoof.',later:`Look at the rail by the gate. The sign has ${o.own} spelt wrong.`,by:'tomek'},
   no:{say:'After the season',note:'She waits',after:'The letter hangs on the box.',later:'The girl wrote again. This time only to me.',by:'tomek'}}
  case 'bet':return {who:'foe',text:`${o.n} says I’m in front of you in ${o.city}. First class we both ride.`,
   yes:{say:'You’re on',note:`${o.n}, one way or the other`,after:'You shake hands over a bucket.',later:`I’ve got your ${o.n} spent already.`,by:'foe'},
   no:{say:'I don’t bet',note:'Everybody hears about it',after:'The whole yard knows before you reach the lorry.',later:'Still not betting? The whole warm-up is asking.',by:'foe'},
   paid:['Here. Fives and coins, the tack stall had nothing bigger.','I’ll take it in tens.']}
  case 'lorry':return {who:'tomek',text:'The lorry makes a noise in third. A small noise. I don’t like it.',
   yes:{say:'Have it looked at',note:o.n,after:'The garage finds a bearing and a mouse nest.',later:'No noise the whole way. I missed it a little.',by:'tomek'},
   no:{say:'Turn the radio up',note:'1 in 4 it costs three times that',after:'Tomek turns the radio up.',later:'She made it. I drove the last hour in fourth.',by:'tomek'},
   went:'Two hours on the hard shoulder. The man with the tow truck breeds Shetlands.'}
  case 'night':return {who:'tomek',text:`Home tonight means four in the morning for ${o.own}. The box here is free until noon.`,
   yes:{say:'We stay the night',note:`${o.n}, and ${o.own} rests`,after:'You sleep in the lorry. Tomek snores.',later:`${cap(o.she)} slept lying down that night. You see it today.`,by:'tomek'},
   no:{say:'We drive',note:`${o.own} is tired on Monday`,after:'Home at ten past four.',later:`${cap(o.she)} yawned until Wednesday. Give ${o.her==='his'?'him':'her'} time today.`,by:'tomek'}}
  case 'film':return {who:'hanneke',text:`Television wants a day with ${o.own} at home. Drone, make-up, everything. That day is gone for training.`,
   yes:{say:'Let them film',note:`More people know you, ${o.own} less fit`,after:'They come on Tuesday with eleven people.',later:`They cut me out. ${o.own} eats a cable for two minutes.`,by:'hanneke'},
   no:{say:'We have work to do',note:`${o.own} a little fitter`,after:'They film somebody else.',later:`They filmed ${o.foe||'the others'} instead. The work was better.`,by:'hanneke'}}
  case 'groom':return {who:'foe',text:'My groom has broken her wrist. Can Tomek do mine as well next time? I’d pay him.',
   yes:{say:'Take him',note:`${o.n}, and ${o.theirs} is well looked after`,after:'Tomek asks for a second bucket.',later:'Your Tomek plaits better than anybody I ever had. You can’t have him back.',by:'foe'},
   no:{say:'He’s busy',note:`${o.theirs} slower next time`,after:`${o.foe} carries the water alone.`,later:'I did the plaits myself. Look at them. Go on, look.',by:'foe'}}
 }
}
// The second time and later nobody says it in the same words: what is asked, then what is said after it and at the next
// show for a yes, and the same for a no. What it costs is written as before.
type Turn=[text:string,yes:string,later:string,no:string,later:string,went?:string]
function turns(k:Fork,o:Bits):Turn[]{
 const him=o.her==='his'?'him':'her'
 switch(k){
  case 'lesson':return [
   [`I’ve built something nasty at home. ${o.theirs} hates it. Bring ${o.own}, I want to see ${him} hate it too.`,`${o.own} is going to ${o.foe} on Thursday.`,`I took that fence down again. ${o.theirs} thanks you.`,`${o.foe} shrugs and eats your crisps.`,'You missed the nasty one. It’s firewood now.'],
   ['My trainer has cancelled Thursday. I’d rather be shouted at by you than by nobody.','Thursday at five. You bring the shouting.','I can still hear you on Thursday. Heels, heels, heels.',`${o.foe} trains with the radio on.`,'Nobody shouted at me all week. I missed it a bit.'],
   [`Thursday, my place. We swap the two for a round. You sit on ${o.theirs}.`,'You lengthen the stirrups by two holes.',`${o.own} pulls like a tractor. How do you do that every week?`,'Everybody stays on what is theirs.','I’d have liked to know what yours feels like.']]
  case 'lift':return [
   [`${o.city} again, and my lorry is half empty again. Same deal, but this time you bring food.`,'You bring soup in a bucket. A clean one.','I’ve watched you walk a course now. You count out loud.',`${o.foe} takes a hay bale along for company.`,'A hay bale can’t read a map, I’ve learnt.'],
   [`Diesel to ${o.city} is a joke. Half each? ${o.own} knows the way up my ramp.`,`${o.own} walks up the ramp without a lead rope.`,'I counted your warm-up fences again. Still four.','Two lorries, the same road, the same traffic jam.','We stood in the same jam, didn’t we? I saw your roof.']]
  case 'leg':return [
   [`Feel this. Not there, lower. ${cap(o.she)} pulls the leg away when I press.`,'An abscess, nearly out by itself. The vet stays for coffee.','The foot is fine. The vet has forgotten his hat with us.','Tomek stands the foot in a bucket of warm water.',`I’ve had that foot in a bucket all week. ${cap(o.she)} likes it now.`],
   [`${cap(o.she)} took one short step at the trot-up. One. I may have dreamt it.`,'The vet has dreamt nothing. A loose nail.','New nails, straight steps. I count them anyway.','You both watch. The second time all four are even.','All even so far. Don’t ask me how often I looked.'],
   [`There’s a cut inside the hock, as long as a match. It has closed. I still don’t like the look.`,'Cleaned, two stitches, a very red bandage.','The stitches are out. I’ve kept one.','Tomek puts blue spray on it, and on his shirt.','It’s only a line now. My shirt is worse.']]
  case 'higher':return [
   [`I’ve put the poles up while you had your coffee. ${o.high}. We can also ride under it.`,'Thursday at ten. Nobody rides under it.',`${o.high}, twice, and then ${o.she} bucked for joy. I pretended not to see.`,'She takes the poles down and says nothing.',`The poles still lie there. ${o.low} today, and make it look boring.`,`${o.high} came down on Thursday, and so did the wing. Let ${him} look at the first one.`],
   [`You both get lazy at ${o.low}. I want one at ${o.high}, on a Thursday, when nobody watches.`,'Thursday, and the gate is shut.','Nobody watched on Thursday. A pity.',`Then ${o.low} it is, until it’s perfect.`,'Not lazy this week. I take that back.',`${cap(o.she)} hit it with both knees on Thursday. Ride forward to the first and be nice.`]]
  case 'bet':return [
   [`${o.n} again, for ${o.city}. First class we both ride. I need new tyres.`,`${o.foe} writes it on the back of the programme.`,'I’ve looked at tyres. Winter ones.',`${o.foe} puts the note back, slowly.`,'You can still say yes. No? The tyres can wait.'],
   [`I dreamt that you beat me in ${o.city}. ${o.n} says it was only a dream.`,'You shake hands, very seriously.','I slept badly. Don’t get your hopes up.',`${o.foe} looks almost relieved.`,'No bet, and I dreamt it again. That’s your fault.'],
   [`${o.city}. ${o.n}. You know how it goes.`,'You know how it goes.','Good morning. Have you got it in cash?',`${o.foe} draws a small chicken on your start list.`,'The chicken was a good likeness.']]
  case 'night':return [
   ['It has started to rain, and it’s six hours. They’ve left us the box and the light on.','Tomek finds a pizza at eleven at night.',`Dry road, dry horse. We should do that more often.`,'Six hours of wipers.',`I still hear the wipers. ${cap(o.she)} was stiff on Monday, watch the first turns.`],
   [`${o.own} is lying down. I haven’t the heart to load ${him} now.`,`Nobody wakes ${him}.`,`${cap(o.she)} snored that night. I’ve got it on my phone.`,`${cap(o.she)} gets up, and gives Tomek a look.`,`${cap(o.she)} hasn’t forgiven me the ramp at midnight. Bring sugar.`]]
  case 'lorry':return [
   ['The heater smells of something. Not of heater.','A cable, half melted. Lucky.','It smells of nothing now. It’s cold, but it smells of nothing.','You drive with the window open.','I drove in two coats. We’re here.','We stood outside in our coats and watched it smoke. All horses fine, all rugs wet.'],
   ['The left tyre at the back has a bald patch. A small one, like mine.','Two new tyres. Tomek pats them.','You can hear the new tyres. They’re proud.','Tomek turns the bald side to the wall.','I didn’t go over eighty. Everybody overtook us, also a tractor.','The tyre went in the tunnel. I’ve never changed one so fast.']]
  case 'film':return [
   [`The television people are back. This time they want ${o.own} at sunrise, and you with a cup of tea, looking far away.`,'You look far away until eleven.','I’ve seen it. You look as if you’d lost your keys.','They film a sunrise without you.','The sunrise was on Tuesday. Nobody in it. Very peaceful.']]
  case 'guests':return [
   [`The firm rang again, the one with the carrots. Twelve this time. They ask for ${o.own} by name.`,'Twelve guests, no carrot left in the village.',`One of them has bought a horse because of ${o.own}. He can’t ride.`,'The guests go to a bowling alley.','They went bowling. One of them broke a toe, so we were lucky.']]
  case 'groom':return [
   ['Mine has gone home for a funeral. Could Tomek hold my bucket as well next time? I’d pay him.','Tomek says he has two hands.',`Your Tomek talks to ${o.theirs} in Polish now. ${cap(o.theirs)} answers.`,`${o.foe} nods. It was only a question.`,'I forgot the girth. You saw that, didn’t you?']]
  case 'paper':return [
   [`The paper wants one sentence from you about ${o.foe}. They’d like a rude one.`,'It is short, and it is rude.','I had your sentence printed on a mug.','They get a polite one, and don’t print it.','You could have been rude. I was looking forward to it.']]
  default:return []
 }
}
// `n` is how often it has been asked before.
export function words(k:Fork,o:Bits,n=0):Words{
 const w=first(k,o),all=turns(k,o),t=n&&all.length?all[(n-1)%(all.length+1)]:undefined;if(!t)return w
 const [text,yes,done,no,left,went]=t;return {...w,text,yes:{...w.yes,after:yes,later:done},no:{...w.no,after:no,later:left},...(went?{went}:{})}
}
// The same bet a second, third and fourth time: what the rival says when it is settled, as `paid` above.
export const paidAgain:readonly [string,string][]=[
 ['Count it. I did, twice, and it doesn’t get more.','Tens or twenties, I’m not fussy today.'],
 ['So much for my sleep. Take it before I change my mind.','I dreamt it the other way round. This is better.'],
 ['I had it in this pocket all week. It was happy there.','You pay like my aunt, very slowly.']]
// What the groom says after a round that went badly wrong, where nobody else has a word for it. The page has the faults
// already, so nothing here counts them again.
export const consoles:readonly string[]=['Come here. Hold this bucket. You don’t have to say anything.','I’ve seen worse from better, and I’ve driven them home as well.','There’s soup. It’s bad soup, but it’s hot.','{own} has forgotten it already. Look at that face.','I’ll walk {her}. You go and shout at something behind the lorry.','We’ve all had this one. Mine was in front of my mother.','Boots off, sit down. We talk about it tomorrow or never.','Nobody was hurt, and the lorry starts. That’s a fine day, half of it.','I didn’t look. If anybody asks, I was filling the hay net.']
// And after the class that has brought more than any before it, bestYet in web/career/fork.ts. The page has the place and
// the money already.
export const delights:readonly string[]=['Give me {own}. You ring home.','{own} gets the carrots with the green still on tonight.','I walked {her} back past the big lorries. Slowly.','Somebody from the end lorry asked me what {own} eats. I said hay.','I’m keeping the start number. It goes over the kettle.','They spelled {own} right on the board. I took a picture.','Drink something. You look worse than {own} does.','I had my eyes shut from the last line on. Tell me on the way home.','Leave the boots, I’ll do them. Once.']
