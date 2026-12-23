// The stud book. Every stallion and every ancestor is invented, and so are the
// books they are registered in. A stallion is written down as breeders say it:
// by whom, out of a mare by whom, her dam by whom, and hers. That line, read
// again for each sire in it, gives the whole pedigree. As in northern Germany
// a colt takes the first letter of his sire's name.
import type {Kind} from './coat-genes'

// --- What is inherited besides colour ----------------------------------------
// Mean and spread of each quality in ordinary riding horse mares, and the share
// of the differences that comes from the blood. Field tests of Polish warmblood
// mares give 0.60 for free jumping, 0.47 to 0.50 for the gaits and 0.32 for the
// opinion of the test rider, with a warning that such figures are too high,
// because the judges have read the papers. The same authors quote 0.37 as the
// European mean for jumping. Strength and technique take the higher figure, so
// that one good mare is not a dead end: with a stallion who suits her, a mare
// for 1.60 m has about three foals in ten for 1.55 m and one in twelve for
// 1.60 m. Height is 0.53 in German warmbloods. For how easily a young horse
// takes fright we saw 0.17 with a wide margin. Character is set higher than
// that, so that it can be felt in one lifetime. The means and spreads are ours.
export type Quality={key:string,mean:number,spread:number,herits:number}
export const heredity:readonly Quality[]=[
 {key:'strength',mean:60,spread:14,herits:.60},
 {key:'stamina',mean:58,spread:12,herits:.40},
 {key:'supple',mean:59,spread:13,herits:.48},
 {key:'rideable',mean:57,spread:13,herits:.35},
 {key:'technique',mean:60,spread:14,herits:.60},
 {key:'courage',mean:57,spread:13,herits:.35},
 {key:'calm',mean:52,spread:15,herits:.35},
 {key:'bold',mean:51,spread:15,herits:.35},
 {key:'careful',mean:51,spread:15,herits:.40},
 {key:'friendly',mean:56,spread:15,herits:.25},
 {key:'quick',mean:52,spread:15,herits:.30},
 {key:'stride',mean:50,spread:17,herits:.40},
 {key:'size',mean:67,spread:4,herits:.53}   // centimetres above one metre
]
export const heredityFrom:[string,string][]=[
 ['Lewczuk: Heritability estimates of traits assessed in field performance tests of Polish warmblood mares, Genes 2026, 17, 148','https://pmc.ncbi.nlm.nih.gov/articles/PMC12940987/'],
 ['Reich and others: Genomic analyses of withers height and linear conformation traits in German warmblood horses, 2024','https://pmc.ncbi.nlm.nih.gov/articles/PMC11177368/'],
 ['Reactivity 0.17, 323 Danish warmbloods, search summary only','https://test01.ku.dk/:obvius/pureproxy/3974268/da/publications/a-note-on-the-heritability-of-reactivity-assessed-at-field-tests-']
]

// --- The books ----------------------------------------------------------------
export const books:Record<string,{name:string,kind:Kind}>={
 geest:{name:'Geest and Marsh Book',kind:'warmblood'},
 weser:{name:'Weser Warmblood',kind:'warmblood'},
 polder:{name:'Polder Sport Horse',kind:'warmblood'},
 bocage:{name:'Bocage Saddle Horse',kind:'warmblood'},
 liffey:{name:'Liffey Sport Horse',kind:'warmblood'},
 belt:{name:'Great Belt Riding Horse',kind:'warmblood'},
 turf:{name:'Turf Register',kind:'thoroughbred'},
 tagus:{name:'Tagus Stud Book',kind:'iberian'},
 slieve:{name:'Slieve Pony Book',kind:'pony'},
 mesa:{name:'Mesa Stock Horse',kind:'american'}
}
// Those who are gone and live on in the papers: name, book, sire, and the
// sires of the dam, her dam and hers. Founders have no papers before them.
export const elders:Record<string,[name:string,book:string,by:string,...out:string[]]>={
 // Founders
 tide:['Tidewarden','geest',''],helle:['Hellebard','geest',''],klab:['Klabautermann','weser',''],sturm:['Sturmglas','weser',''],
 bour:['Bourdaine','bocage',''],vend:['Vendémiaire','bocage',''],wadd:['Waddenstorm','polder',''],liff:['Liffey Lad','liffey',''],
 ninth:['Ninth Wave','turf',''],quarrel:['Old Quarrel','turf',''],lantern:['Paper Lantern','turf',''],gale:['Gale Warning','turf',''],
 duque:['Duque do Tejo','tagus',''],zibo:['Zibelino','tagus',''],slieve:['Slieve Mist','slieve',''],dust:['Dust Ledger','mesa',''],
 // Their sons
 thorn:['Thornmark','geest','tide','ninth','helle'],torf:['Torfstecher','geest','tide','helle','klab'],holm:['Holmgang','geest','helle','quarrel','tide'],
 kest:['Kestermond','weser','klab','ninth','sturm'],salz:['Salzwedler','weser','sturm','klab','quarrel'],belc:['Belcastel','bocage','bour','lantern','vend'],
 vald:['Val Dormant','bocage','vend','bour','quarrel'],wierd:['Wierdenland','polder','wadd','tide','gale'],lough:['Loughrea Boy','liffey','liff','gale','quarrel'],
 dour:['Dourado Velho','tagus','duque','zibo'],gull:['Slieve Ember','slieve','slieve','liff'],cinch:['Cinch Buckle','mesa','dust','ninth'],
 noon:['Noonday Gun','turf','ninth','lantern'],quill:['Quill and Ink','turf','quarrel','gale'],
 // Their sons again, the great names of twenty years ago
 tall:['Tallgeest','geest','thorn','helle','quarrel','klab'],trom:['Trommelwirbel','geest','torf','kest','tide','ninth'],hart:['Hartholz','geest','holm','thorn','lantern','helle'],
 korn:['Kornrade','weser','kest','salz','noon','klab'],silb:['Silberdistel','weser','salz','thorn','klab','ninth'],bris:['Brisemer','bocage','belc','vald','ninth','bour'],
 verj:['Verjus Vert','bocage','vald','belc','noon','vend'],wolk:['Wolkenveld','polder','wierd','kest','thorn','wadd'],lark:['Larkhill Lad','liffey','lough','noon','liff','quarrel'],
 wild:['Wildemanse','polder','wierd','hart','salz','tide']
}

// --- The stallions of today -------------------------------------------------------
export type Stallion={
 key:string,name:string,book:string
 by:string,dam:string,out:[string,string,string]   // sire, name of the dam, then the sires of her line
 age:number                                        // in the first season of a career
 genes:string,shades:string                        // colour, as in web/yard/genes
 size:number,frame:number,stride:number
 can:[number,number,number,number,number,number]   // strength, stamina, supple, rideable, technique, courage
 nature:[number,number,number,number,number]       // calm, bold, careful, friendly, quick
 gives:Partial<Record<string,number>>              // how his foals differ from what he is himself
 fee:number,fertile:number                         // chance of a foal compared with a good stallion
 known:string,fault:string
}
export const stallions:readonly Stallion[]=[
 {key:'tarn',name:'Tarnwater',book:'geest',by:'tall',dam:'Hagebutte',out:['bris','kest','ninth'],age:14,
  genes:'EE Aa nn dd nn nW nn nn nn nn',shades:'6240505058',size:170,frame:1,stride:72,can:[91,70,74,58,82,76],nature:[56,72,48,52,44],gives:{strength:6,rideable:-6,stride:4},fee:6500,fertile:.95,
  known:'Quarters like a barn door. A foal by him clears the standing rail before it is weaned.',fault:'They grow late, and they know their own strength. Plan a year more under saddle.'},
 {key:'troll',name:'Trollblume',book:'geest',by:'trom',dam:'Heidelerche',out:['holm','salz','klab'],age:14,
  genes:'ee AA nn dd nn WW nn nf nn nP',shades:'4850505071',size:167,frame:2,stride:31,can:[78,66,86,72,88,70],nature:[38,58,86,60,74],gives:{careful:7,technique:5,calm:-6},fee:4200,fertile:1,
  known:'Knees to the chin. His daughters would rather stop than touch a pole, and rarely do either.',fault:'Hot, and hotter with every fence. He carries WFFS: test your mare.'},
 {key:'hallig',name:'Halligmond',book:'geest',by:'hart',dam:'Tidenhub',out:['lough','noon','helle'],age:17,
  genes:'EE aa nn dd Gn nn nn nn nn nn',shades:'5055504036',size:169,frame:3,stride:52,can:[84,74,70,78,76,80],nature:[76,66,58,72,50],gives:{calm:7,courage:4},fee:3800,fertile:.88,
  known:'Sensible greys that anybody can ride home on a loose rein after winning.',fault:'Not many of them jump the biggest class. He gives steadiness, not wings.'},
 {key:'kobold',name:'Koboldstern',book:'weser',by:'korn',dam:'Silberfuchs',out:['silb','tall','quarrel'],age:11,
  genes:'Ee AA nn du nn nn nn nn nn nn',shades:'3062505044',size:165,frame:5,stride:24,can:[76,64,84,80,84,68],nature:[60,52,74,68,82],gives:{rideable:7,quick:5,strength:-3},fee:3400,fertile:1,
  known:'Turns on a plate. Horses for the jump-off, and for riders with small children.',fault:'Short in the stride. In a long distance they must be ridden forward.'},
 {key:'kranich',name:'Kranichzug',book:'weser',by:'korn',dam:'Bernsteinfrau',out:['bris','lantern','sturm'],age:7,
  genes:'Ee Aa nn dd nn nW nn nn nn nn',shades:'5550505052',size:172,frame:4,stride:80,can:[82,78,72,60,74,78],nature:[48,70,46,50,56],gives:{stride:6,size:2,careful:-4},fee:1900,fertile:.97,
  known:'Young, tall and covers the ground like a deer. The first foals are the best walkers of their year.',fault:'Nobody has seen his children jump yet. You would be early, or wrong.'},
 {key:'silen',name:'Silentium',book:'weser',by:'silb',dam:'Kornmuhme',out:['lark','torf','ninth'],age:19,
  genes:'ee Aa nn dd nn nn nn ff nn nn',shades:'4445505062',size:166,frame:0,stride:50,can:[74,68,78,88,76,62],nature:[84,46,60,82,66],gives:{rideable:6,calm:6,courage:-5},fee:1500,fertile:.84,
  known:'The kindest horse in the book. His foals put their heads into the halter.',fault:'They ask you what to do at the water. If you do not know, they stop.'},
 {key:'brume',name:'Brumaire',book:'bocage',by:'bris',dam:'Verveine',out:['hart','noon','gale'],age:14,
  genes:'Ee Aa nn dd nn nW nn nn nn nn',shades:'6650505050',size:168,frame:1,stride:70,can:[86,76,80,54,86,90],nature:[36,88,64,34,58],gives:{bold:6,courage:6,friendly:-6},fee:7800,fertile:.93,
  known:'The bravest blood of his time. They land over the last fence looking for another.',fault:'Proud in the stable and strong in the hand. Not for everybody, and they tell you so.'},
 {key:'bise',name:'Bise Noire',book:'bocage',by:'bris',dam:'Valériane',out:['tall','lantern','quarrel'],age:10,
  genes:'Ee aa nn dd nn nn nn nn nn nn',shades:'7050505038',size:167,frame:0,stride:60,can:[80,82,76,64,78,74],nature:[44,68,62,46,62],gives:{stamina:7},fee:2800,fertile:1,
  known:'Lungs. The third round of a final is as good as the first.',fault:'Narrow feet. Keep the farrier on friendly terms.'},
 {key:'gris',name:'Vert-de-Gris',book:'bocage',by:'verj',dam:'Brise Lame',out:['silb','quill','vend'],age:15,
  genes:'Ee AA nn dd nn nn nn nn nn nP',shades:'3850505040',size:169,frame:4,stride:70,can:[88,72,82,66,90,72],nature:[52,64,80,48,60],gives:{technique:-6,careful:-5,strength:-4},fee:7200,fertile:.9,
  known:'He won everything himself. Three hundred foals, and people still wait for the one like him.',fault:'What he had he kept. He carries WFFS: test your mare.'},
 {key:'volant',name:'Volubile',book:'bocage',by:'verj',dam:'Bergeronnette',out:['wild','gale','ninth'],age:8,
  genes:'ee aa nn dd nn WW nn nn nn nn',shades:'7250505074',size:166,frame:2,stride:30,can:[74,66,90,70,82,66],nature:[42,60,72,64,78],gives:{supple:6},fee:2100,fertile:1,
  known:'Bends like a willow. Liver chestnuts with a white face and four white boots.',fault:'Light behind. Do not ask for a wide oxer before they are seven.'},
 {key:'wilg',name:'Wilgenroos',book:'polder',by:'wolk',dam:'Hazelaar',out:['hart','tall','kest'],age:14,
  genes:'EE AA nn dd nn nW nn nn nn nn',shades:'4650505046',size:168,frame:3,stride:54,can:[85,74,78,76,84,78],nature:[66,70,68,62,60],gives:{},fee:5600,fertile:1,
  known:'No weak side. What you put in comes out a little better.',fault:'Every second yard uses him. Look at both pedigrees before you do.'},
 {key:'wester',name:'Westerstorm',book:'polder',by:'wild',dam:'Korenbloem',out:['korn','bour','thorn'],age:16,
  genes:'Ee AA nn dd nn nT nn nn nn nn',shades:'4850505050',size:170,frame:3,stride:56,can:[84,68,66,70,74,76],nature:[70,72,44,74,48],gives:{strength:3,careful:-5},fee:2300,fertile:.92,
  known:'Half of his foals are coloured, and all of them are strong enough to carry your uncle.',fault:'A pole is a pole to them. They have knocked down a great many.'},
 {key:'waag',name:'Waagstuk',book:'polder',by:'wolk',dam:'Zilverschoon',out:['silb','bris','helle'],age:6,
  genes:'Ee Aa nn dd nn nn nn nn nn nn',shades:'5250505050',size:171,frame:4,stride:74,can:[89,70,80,56,80,82],nature:[34,80,70,50,66],gives:{strength:2,technique:2},fee:3900,fertile:1,
  known:'The most exciting six-year-old in the country, says the country.',fault:'Six years old. He has eleven foals on the ground, and nobody has ridden one.'},
 {key:'lisf',name:'Lisfannon Lad',book:'liffey',by:'lark',dam:'Bog Cotton',out:['quill','helle','gale'],age:18,
  genes:'Ee Aa nn dd Gn nn nn nf nn nn',shades:'4850455050',size:166,frame:3,stride:44,can:[78,84,74,72,72,88],nature:[62,82,60,76,64],gives:{courage:7,stamina:4},fee:1800,fertile:.86,
  known:'Fifth leg. When you are wrong they find one more, and forgive you for it.',fault:'Plain in the canter, and small. The judges will not turn their heads.'},
 {key:'lime',name:'Limestone Wall',book:'liffey',by:'lark',dam:'Half a Crown',out:['trom','gale','liff'],age:10,
  genes:'ee AA nn dd nn nW nn nf nn nn',shades:'5450505060',size:165,frame:5,stride:28,can:[70,80,78,74,74,80],nature:[50,78,64,70,72],gives:{quick:5,size:-2},fee:900,fertile:1,
  known:'Quick feet, quick mind, cheap to use. Good ponies grow up to be like this.',fault:'Few of them grow past sixteen hands, and few jump past 1.45 m.'},
 {key:'skerry',name:'Sundskerry',book:'belt',by:'silb',dam:'Vestervig',out:['wolk','trom','klab'],age:11,
  genes:'Ee aa nn dd nn nn nn nn nn nP',shades:'5850505042',size:170,frame:0,stride:64,can:[80,72,86,82,82,64],nature:[68,50,72,66,70],gives:{supple:4,rideable:4,bold:-4},fee:3100,fertile:.98,
  known:'Black, rideable and pretty. The foal to show to people who do not jump.',fault:'Look before they leap. He carries WFFS: test your mare.'},
 {key:'havn',name:'Havmåge',book:'belt',by:'hart',dam:'Trækfugl',out:['bris','silb','noon'],age:13,
  genes:'EE Aa nn dd GG nn nn nn nn nn',shades:'5055655045',size:169,frame:3,stride:58,can:[82,70,76,68,80,74],nature:[54,62,76,54,56],gives:{careful:4},fee:3300,fertile:.94,
  known:'Every foal turns grey, and most leave the rails where they are. White early, some at seven.',fault:'Pink noses burn in the sun. Watch for lumps under the tail when they are old.'},
 {key:'ember',name:'Ember Days',book:'turf',by:'noon',dam:'Slow Candle',out:['gale','quill','lantern'],age:14,
  genes:'ee Aa nn dd nn nW nn nn nn nn',shades:'4850505055',size:164,frame:4,stride:82,can:[62,92,66,50,58,82],nature:[30,74,54,42,68],gives:{stamina:4,technique:-3},fee:1200,fertile:.97,
  known:'Blood. One spoonful for a heavy mare, and the grandchildren gallop.',fault:'Thin skin and a hot head. Not a jumper himself, and he does not pretend.'},
 {key:'rook',name:'Quarter to Nine',book:'turf',by:'quill',dam:'White Lie',out:['noon','ninth','quarrel'],age:9,
  genes:'Ee Aa nn dd nn WW nn nn nO nn',shades:'5050505070',size:165,frame:4,stride:76,can:[68,88,70,58,64,76],nature:[42,70,62,56,64],gives:{},fee:1100,fertile:1,
  known:'More jump than a racehorse needs. White face, wide awake.',fault:'He carries the frame gene. Never to a mare that has it too: the test costs less than a tank of petrol.'},
 {key:'ouro',name:'Zagaio do Tejo',book:'tagus',by:'dour',dam:'Zibelina',out:['','duque',''],age:12,
  genes:'Ee AA Cn uu nn nn nn nn nn nn',shades:'4650505030',size:161,frame:2,stride:20,can:[66,62,92,90,66,72],nature:[64,68,58,86,88],gives:{quick:4,strength:-4,size:-2},fee:1300,fertile:.96,
  known:'Learns a thing on Monday and shows it to you on Tuesday. Half of the foals are golden.',fault:'Built to sit, not to stretch. Over 1.40 m it becomes work.'},
 {key:'mist',name:'Slieve Harbour',book:'slieve',by:'gull',dam:'Turf Smoke',out:['wierd','slieve',''],age:15,
  genes:'Ee Aa Cn dd Sn nn nn nn nn nn',shades:'5060505040',size:148,frame:5,stride:18,can:[72,76,76,74,78,86],nature:[66,80,74,72,80],gives:{size:-2,careful:3},fee:700,fertile:1,
  known:'A pony who does not know it. The slow kind of grey: his children are dappled at fifteen.',fault:'The foals stay small. Put him to a big mare, or have a child.'},
 {key:'ledger',name:'Dry Creek Ledger',book:'mesa',by:'cinch',dam:'Copper Kettle',out:['quarrel','dust',''],age:10,
  genes:'Ee Aa nn Dd nn nn nn nn nn nn',shades:'5050505038',size:158,frame:5,stride:26,can:[78,64,80,86,62,74],nature:[82,66,42,84,78],gives:{calm:5},fee:800,fertile:1,
  known:'A stripe down his back and nothing on his mind. Half of the foals are dun, all of them sleep well.',fault:'He would rather go under it than over it.'},
 {key:'gate',name:'Rusty Gate',book:'mesa',by:'dust',dam:'Tin Roof',out:['quill','gale',''],age:14,
  genes:'ee AA nn dd nn nR nn nf nn nn',shades:'5250505052',size:160,frame:2,stride:32,can:[80,66,76,78,64,70],nature:[70,64,48,74,70],gives:{strength:2},fee:650,fertile:.93,
  known:'Roan as a frosty field, and as honest. They age well.',fault:'Straight in the shoulder. The fifth jump of a combination is not theirs.'},
 {key:'hearth',name:'Winterhearth',book:'belt',by:'wild',dam:'Tin Whistle',out:['silb','klab','sturm'],age:9,
  genes:'Ee aa nn dd nn nn nZ nf nn nn',shades:'5070505048',size:165,frame:3,stride:48,can:[74,70,74,78,72,70],nature:[72,60,58,80,62],gives:{friendly:5},fee:1400,fertile:1,
  known:'Chocolate with a silver mane. You will not lose him in the warm-up.',fault:'People buy the colour. Under it stands an honest horse for 1.40 m.'}
]

// What is said of a stallion who has just been licensed, by the best and by
// the weakest thing that the judges saw. No two in one book get the same line.
export const newcomer:{known:Record<string,string[]>,fault:Record<string,string[]>}={
 known:{
  strength:['Licensed for his hind leg. The judges stood up when he left the ground.','Left the lane with so much room that they measured the fence again.','A hind leg like a crossbow, and he knows when to let go.'],
  stamina:['Never blew once in seventy days of testing.','Came back from the gallop as if he had been to the letterbox.','The last of the group to sweat, every single day.'],
  supple:['Uses his back like a cat on a fence.','Turned on a tablecloth in the second round, without being asked twice.','A canter that you could pour into a jug.'],
  rideable:['The test rider asked whether he was for sale.','Three strange riders on one morning, and he was polite to all of them.','Goes in a thread, and the thread stays slack.'],
  technique:['Folds his forelegs as if they were on hinges.','Knees level, back round, and nobody had taught him yet.','Photographed over the last fence, and the picture hangs in the office of the stud book.'],
  courage:['Walked past the brass band and asked for more.','Saw water for the first time on the day of the test, and jumped it twice.','Took the double from an impossible distance and looked pleased.'],
  calm:['Fell asleep between the judges.','Ate his hay through the fire alarm.','Loaded, driven, unloaded, tested, and yawned.'],
  bold:['Jumped the wall of the lane as well. Nobody had asked him to.','Went first into the dark hall, and eleven others followed him.','Pulled towards every fence with his ears forward.'],
  careful:['Rubbed a pole once, in March, and still thinks about it.','Jumped a hand higher after his only mistake, and for the rest of the week.','Lifts his feet over the painted line on the road.'],
  friendly:['Has to be led away from the children.','His groom would not let anybody else brush him.','Puts his head under the arm of whoever stands still.'],
  quick:['Learned the test in a week and began to improve on it.','Knew the way to the ring after one visit, and the way to the oats after none.','Counts strides better than two of the test riders.']},
 fault:{
  strength:['Light in the quarters. He needs a mare with an engine.','Has to work for his height, and it shows on the third day.'],stamina:['Stops for breath. Give him blood.','A horse for one round. The jump-off is another matter.'],
  supple:['Stiff in the back, and it takes a long warm-up.','Turns in two pieces.'],rideable:['Has ideas of his own about where to turn.','Strong in the hand, and stronger on the way home.'],
  technique:['Lets a foreleg hang when he is tired.','Jumps with his neck like a giraffe and gets away with it.'],courage:['Looked twice at every ditch.','Needs a lead past the flower boxes.'],
  calm:['Sweats at the sound of a loudspeaker.','Walked his box all night before the test.','Hot. Breed him to a mare that sleeps well.','Two people to lead him, and one of them is tired.'],bold:['Waits for somebody else to go first.','Goes where he is told and not a step further.','Stood at the door of the hall and thought about it.'],
  careful:['Touches a pole and does not mind.','Rattles the cups and goes on.','Brave enough to leave a leg.'],friendly:['Bites the brush.','Pins his ears at the feed trolley.','Keeps people at the distance of one hind leg.','Wants to be admired and not touched.'],
  quick:['Needs to be told three times.','Forgets on Monday what he knew on Friday.','Kind and slow. Bring patience.']}
}

// --- The six horses of the game -----------------------------------------------------
// Written by hand from the way they ride. Same order as `mounts` and `stock`.
// `can` leans towards one quality or another, and the height the horse is
// known to jump sets the rest.
export type Known={
 name:string,by:string,dam:string,out:[string,string,string],stride:number,size:number
 lean:[number,number,number,number,number,number]
 nature:[number,number,number,number,number]
 likes:[string,string,string],fears:[string,string,string],says:string
}
export const six:readonly Known[]=[
 {name:'Thalia',by:'wilg',dam:'Seerose',out:['kest','hart','ninth'],stride:50,size:167,
  lean:[-1,6,4,24,1,8],nature:[63,52,66,74,68],likes:['scratch','peppermint','company'],fears:['clippers','umbrella','bag'],
  says:'Waits for you to finish the sentence. Half a halt is enough, and she remembers where the brush should go.'},
 {name:'Orion',by:'tarn',dam:'Nachtviole',out:['kest','quarrel','helle'],stride:86,size:172,
  lean:[8,-2,-7,-10,-2,16],nature:[57,74,38,42,36],likes:['apple','roll','rain'],fears:['lorry','farrier','clippers'],
  says:'A big black house with a slow door. He needs three strides to come back to you, and nothing on earth to go.'},
 {name:'Sienna',by:'troll',dam:'Kamille',out:['silb','tall','klab'],stride:22,size:164,
  lean:[-6,-1,9,3,6,2],nature:[29,59,80,54,82],likes:['peppermint','roll','scratch'],fears:['umbrella','bag','water'],
  says:'Thinks faster than you do. Turns before you have looked, and tells the whole yard when supper is late.'},
 {name:'Selene',by:'hallig',dam:'Moonwort',out:['lough','torf','gale'],stride:52,size:168,
  lean:[5,10,-6,12,-2,14],nature:[84,55,58,66,44],likes:['company','apple','rain'],fears:['farrier','bag','clippers'],
  says:'Nothing hurries her. She looks at a full stadium the way a cow looks at a train.'},
 {name:'Mistral',by:'ember',dam:'Gingembre',out:['verj','duque','lantern'],stride:82,size:169,
  lean:[-3,22,2,-6,-1,6],nature:[36,66,48,62,60],likes:['rain','peppermint','company'],fears:['bag','lorry','umbrella'],
  says:'Goes like his name. On a still day a pleasure, on a windy one an argument about every tree.'},
 {name:'Vesper',by:'brume',dam:'Veilchen',out:['korn','salz','noon'],stride:27,size:167,
  lean:[3,0,3,-4,2,26],nature:[58,82,64,27,56],likes:['apple','rain','roll'],fears:['clippers','lorry','water'],
  says:'Turns his back when you come in and gives you everything when the bell rings. Do not mention it afterwards.'}
]
