// Letters from the people who have one of ours now. Short, about this one horse
// and about nothing else, in the hand of somebody who has muck on their boots.
// {n} is the name, {he}, {his} and {him} follow the horse. Nobody in here is a
// real person, and nobody asks for anything.
import {say,tr} from '../text'

export type Hand='round'|'steep'|'plain'
// Who bought it. `for` is how high somebody like that wants to jump: a child
// does not write about 1.50 m. `ends` stands above the name.
export const people:readonly {who:string,where:string,ends:string,hand:Hand,tall:[number,number]}[]=[
 {who:'Greet Vermaas',where:'Behind the dyke',ends:'With a carrot from us both',hand:'round',tall:[100,130]},
 {who:'Aldous Finch',where:'The old forge',ends:'Yours, in a hurry, as ever',hand:'steep',tall:[100,140]},
 {who:'The Holm sisters',where:'Upper farm, second gate',ends:'All four of us, and the dog',hand:'round',tall:[100,125]},
 {who:'Dr. Imke Sandvoss',where:'The practice, back door',ends:'Best regards, and forgive the coffee stain',hand:'plain',tall:[115,165]},
 {who:'Teun, for the riding school',where:'Hall two',ends:'The children have signed on the back',hand:'round',tall:[100,125]},
 {who:'Marguerite Oyelaran',where:'The yard by the canal',ends:'Come and see. There is always soup',hand:'steep',tall:[125,165]},
 {who:'Piet Hollander',where:'Stable block C',ends:'Kindly, and with cold fingers',hand:'plain',tall:[130,165]},
 {who:'Rosalind Quay',where:'The house with the blue door',ends:'You were right about the left rein',hand:'steep',tall:[120,165]}
]
export const opens:readonly string[]=['You said I should write if anything was the matter. Nothing is. I am writing all the same.','I found your address on the hay net.','It is raining, so there is time for a letter.','I promised you a letter after a year, and I am only three weeks late.','You will not remember me, but you will remember {n}.','The farrier says you like to know how it went on.']
// After a year: what it is like to have {him} at home. First much, then little.
export const year:Record<'calm'|'bold'|'careful'|'friendly'|'quick',[readonly string[],readonly string[]]>={
 calm:[['A tree came down across the fence in the storm in March. In the morning {n} was standing among the branches, eating the leaves.','{n} was clipped, loaded and vaccinated on one Tuesday. {He} yawned twice, and once it was the vet.'],['{n} has worn a track round the field that you can see from the church tower. The oats are long gone from the menu. The track is not.','We have had to move the washing line. {He} was right about it, I suppose. One shirt did look like somebody.']],
 bold:[['{n} went missing for an hour in June. {He} was in the kitchen. Nothing was broken, and the cake had been on the table.','They are digging up our road. {n} has inspected the digger from both sides and has no objections.'],['It took {n} five weeks to go past the milk churn by the gate. In the sixth week we painted it. We have learned from that.','{n} still sends the pony ahead. The pony is eleven hands high and has begun to charge for it.']],
 careful:[['{n} has not touched a pole since Easter. My trainer wanted to see what happens if {he} does, so he rolled one in front of {him}. {He} jumped it, him and the wheelbarrow.','I left the hose lying across the yard. {n} stopped, looked at me until I had rolled it up, and then came along.'],['The fence builder comes on Thursdays now. He has asked whether you have any more like {n}. I think he meant it for his own sake.','{n} takes the poles with {him}. All of them, to the end of the line, and brings them back in a manner of speaking.']],
 friendly:[['My father has not left the house much since the winter. {n} has found out which window is his. That is all I wanted to say, really.','{n} has let three people learn to plait on {him} since Sunday. {He} looks like a sofa, and is proud of it.'],['In all this time {n} has let me kiss {his} nose once. It was a Wednesday. I have told nobody but you.','{n} does {his} work, says thank you to nobody and wants the light off at nine. We get on very well.']],
 quick:[['The bolt, the second bolt, the chain, the clip on the chain. We have a padlock now. {n} watches where I put the key.','{n} knows the way to the woods, the way home, and since last week the way home that is shorter.'],['{n} has learned to give the right forefoot when asked for the left. We have agreed on it. It is quicker that way round.','I had to show {n} the ditch forty-one times. The forty-second time {he} showed it to the others.']]
}
// Grown. By how high it goes, from the top.
export const grown:readonly [from:number,lines:readonly string[]][]=[
 [155,['On Sunday {n} was clear over 1.55 m. I have the ribbon here and do not know where to put it, because by rights it hangs with you.','They asked me at the in-gate where I had found {n}. I told them. You may get some telephone calls.']],
 [140,['{n} jumps the national classes now, and jumps them as if they had been {his} idea. Two clear in the wet last week, and {he} pulled on the way home.','We were third in the Grand Prix of our county. It is not a large county. But {n} was the only one who looked at the cup.']],
 [120,['{n} and I have done a metre twenty all summer. I shall never ride higher and {he} never asks why not.','My daughter rides {n} now. She came back from her first round and said nothing for ten minutes. Then she said: again.']],
 [0,['{n} does not jump much, as you told us. {He} takes my mother round the lake on Sundays, and she has not been that way since the operation.','{n} won the class for the best-kept horse and the one for the egg and the spoon. We hold {him} in high regard.']]
]
export const grownOpens:readonly string[]=['{n} is a grown horse now, and I thought you ought to have it in writing.','You asked me then what would become of {n}. Now I can tell you.','There is a photograph with this. The thumb is mine, the rest is {n}.','I have just come in from the stable, so excuse the paper.']
// Seldom, and never without somebody who looks after it.
export const sad:readonly string[]=['It is not a good letter this time. {n} came in on three legs in the autumn, and the vet was honest with us. {He} will not be ridden again. {He} has the field by the stream and an old pony who tells {him} what to do, and I bring the bread myself.','I had to give {n} away. The hands do not do it any more, the doctor says. {He} is with a girl two villages on who gets up at five for {him}. I went to look. {He} came to the fence, was kind about it, and went back to her.']
const spoken=(s:string,n:string,her:boolean)=>{const w:Record<string,string>={n,he:her?'she':'he',his:her?'her':'his',him:her?'her':'him'};return s.replace(/\{(\w+)\}/g,(_,k:string)=>{const low=k.toLowerCase(),v=w[low]??k;return k==='n'?n:k===low?v:v[0].toUpperCase()+v.slice(1)})}
export const told=(s:string,n:string,her:boolean)=>spoken(say(s),n,her)
export const page={
 way:(n:string)=>tr`A letter about ${n}`,
 list:()=>tr`Letters`,
 none:()=>tr`No letters. People only write once they have something of yours.`,
 about:(n:string,when:string)=>tr`${n}, ${when}`,
 season:(n:number)=>tr`season ${n}`,
 keep:()=>tr`Pin it up`,
 next:()=>tr`The one before`
}
