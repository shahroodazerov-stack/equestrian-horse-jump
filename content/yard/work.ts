// The ten kinds of work, one for each day of the week. A save holds the numbers
// (Life.plan), so the order never changes and new kinds go to the end.
//
// What is known and what is ours:
// - Fitness grows slowly and is lost slowly, tiredness comes and goes quickly,
//   and what a horse can do on a day is the one less the other. This is the
//   model of Banister. It was made for people and we found no study that fitted
//   it to horses. People were fitted with 36 to 38 days for fitness and with 2
//   to 23 for tiredness, so our 42 and 5 lie at the edge of what is published
//   for the first and inside it for the second.
// - Five days fit what is known of horses: the sugar in the muscle is back only
//   after 48 to 72 hours, and a horse that has done too much for a short time is
//   itself again after a few days to two weeks.
// - Wind and muscle answer within weeks, bone and tendon much more slowly. After
//   racing the inside of a tendon is out of order for up to 72 hours. So two hard
//   days need two easy ones between them.
// - Of 263 show jumpers in four countries those with the most variety in their
//   work lost a tenth of the days that the others lost. Resting on more than a
//   quarter of the days went with more injuries, not fewer.
// - All points, loads and the days after which each work is felt are ours.
import {say,tr} from '../text'
import type {Skill} from '../../web/yard/life'

export const trainedIn:[string,string][]=[
 ['Egenvall, Tranquille, Lönnell and others: Days-lost to training and competition in relation to workload in 263 elite show-jumping horses, 2013, summary','https://madbarn.com/research/days-lost-to-training-and-competition-in-relation-to-workload-in-263-elite-show-jumping-horses-in-four-european-countries'],
 ['The model of Banister with 38 and 1.9 days, 2025','https://arxiv.org/html/2505.20859v1'],
 ['The same family of models fitted to athletes with 36, 23 and 5 days, 2022','https://pmc.ncbi.nlm.nih.gov/articles/PMC8799698'],
 ['Logan, Nielsen: Training young horses, review, 2021: bone, tendon up to 72 hours, layoffs','https://pmc.ncbi.nlm.nih.gov/articles/PMC7916178'],
 ['Overreaching and overtraining in horses, Merck Veterinary Manual','https://www.merckvetmanual.com/en-us/veterinary/metabolic-disorders/fatigue-and-exercise-in-horses/overtraining-syndrome-in-horses'],
 ['Peak fitness: wind first, bone and tendon later','https://thehorse.com/14042/peak-fitness/'],
 ['Glycogen is back after 48 to 72 hours, review, search summary only','https://resolve.cambridge.org/core/journals/equine-and-comparative-exercise-physiology/article/carbohydrate-metabolism-in-exercising-horses/A63B6AEB491E15A87CFCB1FA4454EA5A'],
 ['Ten weeks at pasture cost young Thoroughbreds little wind, search summary only','https://madbarn.com/research/effect-of-detraining-on-cardiorespiratory-variables-in-young-thoroughbred-horses']
]
// In days. How long fitness stays, how long tiredness stays.
export const slow=42,quickly=5

// What the ride can feel of the days before. `heat` is temper, the rest are
// qualities of the horse on that day.
export type Felt='strength'|'supple'|'rideable'|'technique'|'stamina'|'courage'|'care'|'heat'
export type Work={
 key:string,name:string,says:string
 load:number      // for heart and muscle, a quiet hour of flatwork being 40
 limb:number      // for tendon and bone. From 1.5 on it is a hard day
 mends:number     // what the legs get back
 builds:Partial<Record<Skill,number>>   // points a day for a horse with room to grow
 sour:number      // what it does to the mood
 calms?:number    // what it takes off a hot horse for good, in tiny steps
 felt:Partial<Record<Felt,readonly number[]>>   // yesterday, the day before, and so on
}
export const work:readonly Work[]=[
 {key:'field',name:'Field',says:'A day out with the others. Nothing is asked.',load:12,limb:.2,mends:2.1,builds:{},sour:-2.4,felt:{heat:[-2,-1],strength:[1]}},
 {key:'walk',name:'Hand walk',says:'Half an hour at your shoulder. Good for legs that have worked.',load:8,limb:.1,mends:2.4,builds:{},sour:-.4,felt:{supple:[1.5,.5]}},
 {key:'flat',name:'Flatwork',says:'Straight, soft, forward, back. The part nobody films.',load:40,limb:.8,mends:1.3,builds:{supple:.09,rideable:.11,strength:.02},sour:.8,felt:{rideable:[3,2,1],supple:[1,2,1],heat:[-1]}},
 {key:'gallop',name:'Gallop',says:'Two canters and one that is more than that. Wind, and a smile.',load:75,limb:3,mends:1,builds:{stamina:.21,strength:.06},sour:-.4,felt:{stamina:[-4,-1.5,1,2,2,1],strength:[-4,-1.5,1,2,1],heat:[3,2,1]}},
 {key:'poles',name:'Poles and grids',says:'Low, exact, in a row. Knees and eyes.',load:50,limb:2,mends:1.1,builds:{technique:.20,supple:.07,strength:.06},sour:.4,felt:{technique:[1,3,2.5,1.5,1],care:[1,3,2,1],strength:[-1.5],supple:[-1,1,1]}},
 {key:'hill',name:'Hill',says:'Trot up, walk down, again. The engine is built here.',load:60,limb:1.5,mends:1.2,builds:{strength:.24,stamina:.08},sour:-.2,felt:{strength:[-4,-1.5,1.5,2.5,2,1],stamina:[-2,-.5,1,1]}},
 {key:'course',name:'A course at home',says:'Eight fences in one go. The nearest thing to Saturday, for head and for legs.',load:65,limb:3.4,mends:.9,builds:{technique:.16,courage:.20,rideable:.05},sour:1,felt:{technique:[-1,1,1.5,1.5,1],care:[-1,.5,1,1,.5],courage:[.5,1.5,2,1.5,1],strength:[-4,-2,-1.5],heat:[2,1]}},
 {key:'lunge',name:'Lunge',says:'Nobody on its back. Look at it for once instead of sitting on it.',load:30,limb:1.3,mends:1.3,builds:{supple:.07,rideable:.04},sour:.7,felt:{supple:[1,1],heat:[-2.5,-1],rideable:[.5]}},
 {key:'hack',name:'Hack',says:'Lanes, puddles, a long rein. It counts as work, only the horse does not know.',load:30,limb:.7,mends:1.6,builds:{stamina:.05,courage:.05,rideable:.02},sour:-1.6,calms:.03,felt:{heat:[-4,-2.5,-1],courage:[1,1,.5],rideable:[1,.5]}},
 {key:'box',name:'A day off in the box',says:'Dry feet and four walls. The legs rest. The head does not.',load:0,limb:0,mends:1.7,builds:{},sour:2.6,felt:{supple:[-3,-1],heat:[4,2,1],strength:[1]}},
 // Not for a plan: a day with rounds at a show.
 {key:'round',name:'At a show',says:'',load:52,limb:3.3,mends:.9,builds:{technique:.10,courage:.09,rideable:.03},sour:.5,felt:{strength:[-5,-3,-1],stamina:[-5,-3,-1],courage:[1,1],care:[.5,1,.5],heat:[1]}}
]
export const kinds=work.slice(0,10),round=10
export const workOf=(key:string)=>work.findIndex(w=>w.key===key)
// The three plans of the career as seven days. They are what the groom makes of
// one word from you: nothing goes wrong with them, and nothing is made for this
// horse or for the week after.
export type Seven=[number,number,number,number,number,number,number]
export const presets:readonly Seven[]=[[0,0,1,0,0,1,0],[0,2,2,0,3,2,0],[0,2,4,0,2,4,0]]
// Weeks that a trainer would write on the board: some to bring a horse on, some
// to have it right on the last evening, some to give it back. `Light` is for a
// horse that comes tired from one show and goes to the next.
export const boards:readonly {key:string,name:string,for:'build'|'show'|'rest',days:Seven}[]=[
 {key:'engine',name:'For the engine',for:'build',days:[0,5,2,8,3,2,0]},
 {key:'all',name:'A bit of everything',for:'build',days:[0,2,5,8,2,4,0]},
 {key:'knees',name:'For the knees',for:'build',days:[0,4,2,8,4,2,0]},
 {key:'head',name:'For the head',for:'build',days:[0,8,6,2,0,8,2]},
 {key:'small',name:'Small steps',for:'build',days:[0,4,8,0,2,5,0]},
 {key:'lanes',name:'Out of the arena',for:'build',days:[0,4,8,2,8,5,8]},
 {key:'soft',name:'Nothing for the tendons',for:'build',days:[0,4,8,2,8,4,2]},
 {key:'pieces',name:'First the pieces, then the whole',for:'build',days:[0,4,8,6,0,2,8]},
 {key:'new',name:'Never the same twice',for:'build',days:[0,5,7,8,4,2,0]},
 {key:'breath',name:'A week to digest it',for:'build',days:[0,2,8,0,2,8,0]},
 {key:'sharp',name:'Sharp',for:'show',days:[5,2,0,2,4,0,1]},
 {key:'awake',name:'Wake it up',for:'show',days:[8,2,0,3,1,2,9]},
 {key:'quiet',name:'Take the edge off',for:'show',days:[2,8,0,0,4,2,8]},
 {key:'brave',name:'For the nerve',for:'show',days:[4,0,1,6,8,2,1]},
 {key:'engine2',name:'Early hill, late peace',for:'show',days:[2,8,3,0,0,2,1]},
 {key:'curious',name:'Keep it curious',for:'show',days:[4,8,7,5,0,2,1]},
 {key:'exact',name:'Exact',for:'show',days:[2,8,0,1,2,4,1]},
 {key:'light',name:'Light',for:'show',days:[1,0,2,0,2,8,1]},
 {key:'mend',name:'Legs up',for:'rest',days:[0,1,8,0,1,0,1]},
 {key:'grass',name:'Grass',for:'rest',days:[0,0,0,0,0,0,0]}
]

// --- How ready it is, in one sentence ---------------------------------------------
type Line=(name:string)=>string
export const states:Record<'right'|'fair'|'dull'|'fresh'|'rusty'|'flat'|'over'|'sore'|'soft',Line>={
 right:n=>tr`${n} is right. Loose in the back, awake in the eye, and something left in the tank.`,
 fair:n=>tr`${n} is well. Neither more nor less.`,
 dull:n=>tr`${n} is not at its best. Nothing is wrong, and nothing is easy.`,
 rusty:n=>tr`${n} is rested and out of practice. The first three fences will be a conversation.`,
 fresh:n=>tr`${n} is fresh. Expect a buck before the first fence and a fight after it.`,
 flat:n=>tr`${n} is flat. The work of the last days is still in the legs.`,
 over:n=>tr`${n} is over the top. The work was good and there was too much of it. Grass would give you the horse back.`,
 sore:n=>tr`${n} is sore. Not a horse to take anywhere.`,
 soft:n=>tr`${n} is soft. Willing for six fences, and there are twelve.`
}
// The same again in other words, so that a good spell is not one sentence ten
// times. The first word is always the state itself.
export const others:Partial<Record<keyof typeof states,readonly Line[]>>={
 right:[n=>tr`${n} is right. One sees it from the gate: a long neck, and air under the stride.`,n=>tr`${n} is right. The groom says nothing, which is how he says it.`,n=>tr`${n} is right. Do not touch anything now.`],
 fair:[n=>tr`${n} is well. It would jump a clear round, if somebody rode one.`,n=>tr`${n} is fine. Fine wins small classes.`],
 rusty:[n=>tr`${n} is rested and has forgotten half of it. The other half comes back at the fourth fence.`],
 dull:[n=>tr`${n} is dull. It will do what you ask, and you will have to ask.`],
 flat:[n=>tr`${n} is flat. Everything is there, only a stride late.`]
}
// How it is on this morning, in a few words.
export const mornings:Record<keyof typeof states,Line>={
 right:n=>tr`${n} is right today.`,fair:n=>tr`${n} is well today.`,dull:n=>tr`${n} is a little dull today.`,rusty:n=>tr`${n} is rested today, and a little out of practice.`,
 fresh:n=>tr`${n} is fresh today, and the whole yard has heard it.`,flat:n=>tr`${n} is flat today.`,over:n=>tr`${n} is over the top today. Grass, not plans.`,sore:n=>tr`${n} is sore today.`,soft:n=>tr`${n} is soft today, and wants work.`
}
// Where it comes from, for whoever wants to know. By the kind of work, first
// what it gave and then what it cost.
export const whys:Record<string,[good:Line,bad:Line]>={
 field:[n=>tr`A day in the field let the steam out.`,n=>tr`Too many days in the field.`],
 walk:[n=>tr`Walked in hand, and the back is loose.`,n=>tr`Walked, and no more than that.`],
 flat:[n=>tr`Listens since the flatwork.`,n=>tr`Bored with the arena.`],
 gallop:[n=>tr`The gallop is behind it by just enough days.`,n=>tr`The gallop is still in the legs.`],
 poles:[n=>tr`Quick in front since the grid.`,n=>tr`The grid was too near.`],
 hill:[n=>tr`Something behind the saddle since the hill.`,n=>tr`The hill is still in the quarters.`],
 course:[n=>tr`Has seen a course this week and knows what is coming.`,n=>tr`Has jumped its course already, at home.`],
 lunge:[n=>tr`The lunge took the edge off.`,n=>tr`Round in circles once too often.`],
 hack:[n=>tr`Comes from the lanes with a long neck.`,n=>tr`Has done nothing but look at hedges.`],
 box:[n=>tr`Rested, and wants out.`,n=>tr`A day between four walls, and it shows in the back.`],
 round:[n=>tr`Still knows the way from last week.`,n=>tr`The last show is still in the legs.`],
 spring:[n=>tr`Rested at the right moment.`,n=>tr`One hard day too many.`],
 sign:[n=>tr`Better than it was.`,n=>tr`The groom has seen something. Ask him.`],
 rust:[n=>tr`Rested.`,n=>tr`Nobody has sat on it for days.`],
 legs:[n=>tr`Four cold legs.`,n=>tr`The legs have not had their rest.`],
 weeks:[n=>tr`A quiet week was due, and came.`,n=>tr`Too many hard weeks behind one another.`],
 unseen:[n=>tr`Has seen a course.`,n=>tr`Has not seen a course for a week, and asks whether there are still any.`],
 change:[n=>tr`Something new nearly every day, and both ears forward.`,n=>tr`Knows this week by heart.`],
 mood:[n=>tr`Glad to go.`,n=>tr`Has had enough of you all.`]
}
export const nameOfWork=(i:number)=>say(work[i]?.name??'')
