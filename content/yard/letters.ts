// Mails from the people who have one of ours now: what the horse has done, one
// detail, a greeting. {n} is the name, {he}, {his} and {him} follow the horse.
// Nobody in here is a real person.
import {say,tr} from '../text'

export type Hand='round'|'steep'|'plain'
// Who bought it, and how high somebody like that wants to jump.
export const people:readonly {who:string,where:string,ends:string,hand:Hand,tall:[number,number]}[]=[
 {who:'Greet Vermaas',where:'Assen',ends:'Regards',hand:'round',tall:[100,130]},
 {who:'Alan Finch',where:'Hexham',ends:'Best',hand:'steep',tall:[100,140]},
 {who:'Karen Holm',where:'Vejle',ends:'Best wishes',hand:'round',tall:[100,125]},
 {who:'Imke Sandvoss',where:'Verden',ends:'Best regards',hand:'plain',tall:[115,165]},
 {who:'Teun Bakker',where:'Zwolle',ends:'Greetings from all of us',hand:'round',tall:[100,125]},
 {who:'Claire Renard',where:'Angers',ends:'Kind regards',hand:'steep',tall:[125,165]},
 {who:'Piet Hollander',where:'Breda',ends:'Regards',hand:'plain',tall:[130,165]},
 {who:'Ruth Quinn',where:'Kildare',ends:'Thanks again',hand:'steep',tall:[120,165]}
]
// After a year, by what stands out most in the horse. First much, then little.
export const year:Record<'calm'|'bold'|'careful'|'friendly'|'quick',[readonly string[],readonly string[]]>={
 calm:[['Farrier, vet and lorry in one week, no fuss from {n}.','Fireworks next door at New Year. {n} went on eating.'],['{n} still walks the fence when the others come in. We bring {him} in first now.','{n} does not like the lorry yet. We practise on Sundays.']],
 bold:[['Took {n} to the beach in June. {He} went straight in.','{n} hacks out alone and passes tractors without looking.'],['{n} needs a lead past the bins. Better than in spring.','Took {n} to a show in May just to look round. The second day was fine.']],
 careful:[['{n} has not had a rail down since Easter.','Pole work with {n} twice a week. {He} does not touch one.'],['Eight faults with {n} at the first show, four at the second.','{n} is careless over small fences. From one metre up it gets better.']],
 friendly:[['{n} waits at the gate every morning. My daughter grooms {him}.','{n} is well and has put on 30 kilos.'],['{n} works well and wants to be left alone in the box. We leave {him} alone.','It took three months until {n} came to the gate.']],
 quick:[['{n} opens the box door. We have fitted a second bolt.','{n} learned the flying change in four weeks.'],['{n} needs time with new things. The contact is good now, changes come next year.','We started again from the beginning with {n} in March. It helped.']]
}
// Grown. By how high it goes, from the top.
export const grown:readonly [from:number,lines:readonly string[]][]=[
 [155,['{n} was clear over 1.55 m on Sunday.','First Grand Prix with {n}, one down, seventh place.']],
 [140,['National classes with {n} since spring. Two clear rounds last week in the rain.','Third with {n} in the county Grand Prix.']],
 [120,['1.20 m with {n} all summer, four ribbons.','My daughter rides {n} now. First clear round over 1.15 m in August.']],
 [0,['{n} jumps 90 cm with my son and hacks out with me.','{n} does not jump much, as you said. We do dressage, 67% at the last show.']]
]
// Seldom, and never without somebody who looks after it.
export const sad:readonly string[]=['{n} tore a tendon in the autumn and will not be ridden again. {He} is in the field with our old pony.','I had to sell {n}, my back is no longer up to it. {He} is with a girl in the next village now.']
const spoken=(s:string,n:string,her:boolean)=>{const w:Record<string,string>={n,he:her?'she':'he',his:her?'her':'his',him:her?'her':'him'};return s.replace(/\{(\w+)\}/g,(_,k:string)=>{const low=k.toLowerCase(),v=w[low]??k;return k==='n'?n:k===low?v:v[0].toUpperCase()+v.slice(1)})}
export const told=(s:string,n:string,her:boolean)=>spoken(say(s),n,her)
export const page={
 way:(n:string)=>tr`New letter: ${n}`,
 list:()=>tr`Letters`,
 none:()=>tr`No letters.`,
 season:(n:number)=>tr`season ${n}`
}
