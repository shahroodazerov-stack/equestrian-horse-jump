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
 {key:'field',name:'Field',says:'All day out with the others.',load:12,limb:.2,mends:2.1,builds:{},sour:-2.4,felt:{heat:[-2,-1],strength:[1]}},
 {key:'walk',name:'Hand walk',says:'30 minutes in hand.',load:8,limb:.1,mends:2.4,builds:{},sour:-.4,felt:{supple:[1.5,.5]}},
 {key:'flat',name:'Flatwork',says:'Straight lines, bends, transitions.',load:40,limb:.8,mends:1.3,builds:{supple:.09,rideable:.11,strength:.02},sour:.8,felt:{rideable:[3,2,1],supple:[1,2,1],heat:[-1]}},
 {key:'gallop',name:'Gallop',says:'Two canters and one gallop.',load:75,limb:3,mends:1,builds:{stamina:.21,strength:.06},sour:-.4,felt:{stamina:[-4,-1.5,1,2,2,1],strength:[-4,-1.5,1,2,1],heat:[3,2,1]}},
 {key:'poles',name:'Poles and grids',says:'Ground poles, then low fences in a row.',load:50,limb:2,mends:1.1,builds:{technique:.20,supple:.07,strength:.06},sour:.4,felt:{technique:[1,3,2.5,1.5,1],care:[1,3,2,1],strength:[-1.5],supple:[-1,1,1]}},
 {key:'hill',name:'Hill',says:'Trot up, walk down, repeat.',load:60,limb:1.5,mends:1.2,builds:{strength:.24,stamina:.08},sour:-.2,felt:{strength:[-4,-1.5,1.5,2.5,2,1],stamina:[-2,-.5,1,1]}},
 {key:'course',name:'Course at home',says:'Eight fences in one round.',load:65,limb:3.4,mends:.9,builds:{technique:.16,courage:.20,rideable:.05},sour:1,felt:{technique:[-1,1,1.5,1.5,1],care:[-1,.5,1,1,.5],courage:[.5,1.5,2,1.5,1],strength:[-4,-2,-1.5],heat:[2,1]}},
 {key:'lunge',name:'Lunge',says:'No rider, both reins.',load:30,limb:1.3,mends:1.3,builds:{supple:.07,rideable:.04},sour:.7,felt:{supple:[1,1],heat:[-2.5,-1],rideable:[.5]}},
 {key:'hack',name:'Hack',says:'Out on the lanes, long rein.',load:30,limb:.7,mends:1.6,builds:{stamina:.05,courage:.05,rideable:.02},sour:-1.6,calms:.03,felt:{heat:[-4,-2.5,-1],courage:[1,1,.5],rideable:[1,.5]}},
 {key:'box',name:'Box rest',says:'No work, no field.',load:0,limb:0,mends:1.7,builds:{},sour:2.6,felt:{supple:[-3,-1],heat:[4,2,1],strength:[1]}},
 // Not for a plan: a day with rounds at a show.
 {key:'round',name:'At a show',says:'',load:52,limb:3.3,mends:.9,builds:{technique:.10,courage:.09,rideable:.03},sour:.5,felt:{strength:[-5,-3,-1],stamina:[-5,-3,-1],courage:[1,1],care:[.5,1,.5],heat:[1]}}
]
export const kinds=work.slice(0,10),round=10
export const workOf=(key:string)=>work.findIndex(w=>w.key===key)
// The three plans of the career as seven days. They are what the groom makes of
// one word from you. They are the same for all horses.
export type Seven=[number,number,number,number,number,number,number]
export const presets:readonly Seven[]=[[0,0,1,0,0,1,0],[0,2,2,0,3,2,0],[0,2,4,0,2,4,0]]
// Weeks that a trainer would write on the board: some to bring a horse on, some
// to have it right on the last evening, some to give it back. `light` is for a
// horse that comes tired from one show and goes to the next.
export const boards:readonly {key:string,name:string,for:'build'|'show'|'rest',days:Seven}[]=[
 {key:'engine',name:'Hill and gallop',for:'build',days:[0,5,2,8,3,2,0]},
 {key:'all',name:'Mixed week',for:'build',days:[0,2,5,8,2,4,0]},
 {key:'knees',name:'Two grids',for:'build',days:[0,4,2,8,4,2,0]},
 {key:'head',name:'Course and two hacks',for:'build',days:[0,8,6,2,0,8,2]},
 {key:'small',name:'Grid and hill',for:'build',days:[0,4,8,0,2,5,0]},
 {key:'lanes',name:'Three hacks',for:'build',days:[0,4,8,2,8,5,8]},
 {key:'soft',name:'Two grids, two hacks',for:'build',days:[0,4,8,2,8,4,2]},
 {key:'pieces',name:'Grid, then a course',for:'build',days:[0,4,8,6,0,2,8]},
 {key:'new',name:'Hill, lunge, grid',for:'build',days:[0,5,7,8,4,2,0]},
 {key:'breath',name:'Easy week',for:'build',days:[0,2,8,0,2,8,0]},
 {key:'sharp',name:'Hill first, grid on Friday',for:'show',days:[5,2,0,2,4,0,1]},
 {key:'awake',name:'Gallop on Thursday',for:'show',days:[8,2,0,3,1,2,9]},
 {key:'quiet',name:'Grid on Friday, two hacks',for:'show',days:[2,8,0,0,4,2,8]},
 {key:'brave',name:'Course on Thursday',for:'show',days:[4,0,1,6,8,2,1]},
 {key:'engine2',name:'Gallop on Wednesday',for:'show',days:[2,8,3,0,0,2,1]},
 {key:'curious',name:'Hill on Thursday',for:'show',days:[4,8,7,5,0,2,1]},
 {key:'exact',name:'Grid on Saturday',for:'show',days:[2,8,0,1,2,4,1]},
 {key:'light',name:'Flatwork only',for:'show',days:[1,0,2,0,2,8,1]},
 {key:'mend',name:'Hand walks and field',for:'rest',days:[0,1,8,0,1,0,1]},
 {key:'grass',name:'Field all week',for:'rest',days:[0,0,0,0,0,0,0]}
]

// --- How ready it is --------------------------------------------------------------
// The state in a word or two, and what to do about it if it is not right.
export const states:Record<'right'|'fair'|'dull'|'fresh'|'rusty'|'flat'|'over'|'sore'|'soft',()=>string>={
 right:()=>tr`Ready to jump.`,
 fair:()=>tr`Fit.`,
 dull:()=>tr`Fit, a little dull.`,
 rusty:()=>tr`Rested, out of practice.`,
 fresh:()=>tr`Fresh. Warm up longer.`,
 flat:()=>tr`Tired. Give two easy days.`,
 over:()=>tr`Overworked, needs a week in the field.`,
 sore:()=>tr`Sore. No work, no show.`,
 soft:()=>tr`Not fit yet, build up slowly.`
}
// Where it comes from. By the kind of work, first what it gave and then what it cost.
export const whys:Record<string,[good:()=>string,bad:()=>string]>={
 field:[()=>tr`Calmer from the field`,()=>tr`Too many days in the field`],
 walk:[()=>tr`Loose from hand walks`,()=>tr`Only hand walks`],
 flat:[()=>tr`Listens after flatwork`,()=>tr`Too much flatwork`],
 gallop:[()=>tr`Fitter from the gallop`,()=>tr`Tired from the gallop`],
 poles:[()=>tr`Quicker in front from the grid`,()=>tr`Tired from the grid`],
 hill:[()=>tr`Stronger from the hill`,()=>tr`Tired from the hill`],
 course:[()=>tr`Jumped a course this week`,()=>tr`Tired from the course`],
 lunge:[()=>tr`Calmer from the lunge`,()=>tr`Too much lunge`],
 hack:[()=>tr`Calmer from hacking`,()=>tr`Only hacks`],
 box:[()=>tr`Rested in the box`,()=>tr`Stiff from box rest`],
 round:[()=>tr`In practice from the last show`,()=>tr`Tired from the last show`],
 spring:[()=>tr`Rested`,()=>tr`One hard day too many`],
 sign:[()=>tr`Better than last week`,()=>tr`Open note from the groom`],
 rust:[()=>tr`Rested`,()=>tr`Not ridden for days`],
 legs:[()=>tr`Legs cold`,()=>tr`Legs still filled`],
 weeks:[()=>tr`Had an easy week`,()=>tr`Too many hard weeks in a row`],
 unseen:[()=>tr`Jumped a course`,()=>tr`No course for a week`],
 change:[()=>tr`Varied work`,()=>tr`Same work all week`],
 mood:[()=>tr`Willing`,()=>tr`Ears back at work`]
}
export const nameOfWork=(i:number)=>say(work[i]?.name??'')
