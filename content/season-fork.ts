// The one question of a Sunday evening: what somebody asks, the two answers with what each of them costs, and what is
// said about it at the next show. The rules are in web/career/fork.ts. Story texts are English.
export const forks=['lesson','lift','paper','leg','higher','guests','wedding','girl','bet','lorry','night','film','groom'] as const
export type Fork=typeof forks[number]
export type Asker='foe'|'hanneke'|'tomek'
// `low` and `high` are heights as they are written, `n` money, `she` and the like belong to the horse.
export type Bits={own:string,she:string,her:string,foe:string,theirs:string,city:string,n:string,low:string,high:string}
type Answer={say:string,note:string,after:string,later:string,by:Asker}
// `went` is for an answer that can go two ways: what is said if it went wrong. `paid` is said on the evening a bet is settled.
export type Words={who:Asker,text:string,yes:Answer,no:Answer,went?:string,paid?:[string,string]}
const cap=(s:string)=>s[0].toUpperCase()+s.slice(1)
export function words(k:Fork,o:Bits):Words{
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
   paid:[`${o.foe} pays you ${o.n}, in fives and coins.`,`${o.foe} holds out a hand. ${o.n}.`]}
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
