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
}
export const stallions:readonly Stallion[]=[
 {key:'tarn',name:'Tarnwater',book:'geest',by:'tall',dam:'Hagebutte',out:['bris','kest','ninth'],age:14,
  genes:'EE Aa nn dd nn nW nn nn nn nn',shades:'6240505058',size:170,frame:1,stride:72,can:[91,70,74,58,82,76],nature:[56,72,48,52,44],gives:{strength:6,rideable:-6,stride:4},fee:6500,fertile:.95},
 {key:'troll',name:'Trollblume',book:'geest',by:'trom',dam:'Heidelerche',out:['holm','salz','klab'],age:14,
  genes:'ee AA nn dd nn WW nn nf nn nP',shades:'4850505071',size:167,frame:2,stride:31,can:[78,66,86,72,88,70],nature:[38,58,86,60,74],gives:{careful:7,technique:5,calm:-6},fee:4200,fertile:1},
 {key:'hallig',name:'Halligmond',book:'geest',by:'hart',dam:'Tidenhub',out:['lough','noon','helle'],age:17,
  genes:'EE aa nn dd Gn nn nn nn nn nn',shades:'5055504036',size:169,frame:3,stride:52,can:[84,74,70,78,76,80],nature:[76,66,58,72,50],gives:{calm:7,courage:4},fee:3800,fertile:.88},
 {key:'kobold',name:'Koboldstern',book:'weser',by:'korn',dam:'Silberfuchs',out:['silb','tall','quarrel'],age:11,
  genes:'Ee AA nn du nn nn nn nn nn nn',shades:'3062505044',size:165,frame:5,stride:24,can:[76,64,84,80,84,68],nature:[60,52,74,68,82],gives:{rideable:7,quick:5,strength:-3},fee:3400,fertile:1},
 {key:'kranich',name:'Kranichzug',book:'weser',by:'korn',dam:'Bernsteinfrau',out:['bris','lantern','sturm'],age:7,
  genes:'Ee Aa nn dd nn nW nn nn nn nn',shades:'5550505052',size:172,frame:4,stride:80,can:[82,78,72,60,74,78],nature:[48,70,46,50,56],gives:{stride:6,size:2,careful:-4},fee:1900,fertile:.97},
 {key:'silen',name:'Silentium',book:'weser',by:'silb',dam:'Kornmuhme',out:['lark','torf','ninth'],age:19,
  genes:'ee Aa nn dd nn nn nn ff nn nn',shades:'4445505062',size:166,frame:0,stride:50,can:[74,68,78,88,76,62],nature:[84,46,60,82,66],gives:{rideable:6,calm:6,courage:-5},fee:1500,fertile:.84},
 {key:'brume',name:'Brumaire',book:'bocage',by:'bris',dam:'Verveine',out:['hart','noon','gale'],age:14,
  genes:'Ee Aa nn dd nn nW nn nn nn nn',shades:'6650505050',size:168,frame:1,stride:70,can:[86,76,80,54,86,90],nature:[36,88,64,34,58],gives:{bold:6,courage:6,friendly:-6},fee:7800,fertile:.93},
 {key:'bise',name:'Bise Noire',book:'bocage',by:'bris',dam:'Valériane',out:['tall','lantern','quarrel'],age:10,
  genes:'Ee aa nn dd nn nn nn nn nn nn',shades:'7050505038',size:167,frame:0,stride:60,can:[80,82,76,64,78,74],nature:[44,68,62,46,62],gives:{stamina:7},fee:2800,fertile:1},
 {key:'gris',name:'Vert-de-Gris',book:'bocage',by:'verj',dam:'Brise Lame',out:['silb','quill','vend'],age:15,
  genes:'Ee AA nn dd nn nn nn nn nn nP',shades:'3850505040',size:169,frame:4,stride:70,can:[88,72,82,66,90,72],nature:[52,64,80,48,60],gives:{technique:-6,careful:-5,strength:-4},fee:7200,fertile:.9},
 {key:'volant',name:'Volubile',book:'bocage',by:'verj',dam:'Bergeronnette',out:['wild','gale','ninth'],age:8,
  genes:'ee aa nn dd nn WW nn nn nn nn',shades:'7250505074',size:166,frame:2,stride:30,can:[74,66,90,70,82,66],nature:[42,60,72,64,78],gives:{supple:6},fee:2100,fertile:1},
 {key:'wilg',name:'Wilgenroos',book:'polder',by:'wolk',dam:'Hazelaar',out:['hart','tall','kest'],age:14,
  genes:'EE AA nn dd nn nW nn nn nn nn',shades:'4650505046',size:168,frame:3,stride:54,can:[85,74,78,76,84,78],nature:[66,70,68,62,60],gives:{},fee:5600,fertile:1},
 {key:'wester',name:'Westerstorm',book:'polder',by:'wild',dam:'Korenbloem',out:['korn','bour','thorn'],age:16,
  genes:'Ee AA nn dd nn nT nn nn nn nn',shades:'4850505050',size:170,frame:3,stride:56,can:[84,68,66,70,74,76],nature:[70,72,44,74,48],gives:{strength:3,careful:-5},fee:2300,fertile:.92},
 {key:'waag',name:'Waagstuk',book:'polder',by:'wolk',dam:'Zilverschoon',out:['silb','bris','helle'],age:6,
  genes:'Ee Aa nn dd nn nn nn nn nn nn',shades:'5250505050',size:171,frame:4,stride:74,can:[89,70,80,56,80,82],nature:[34,80,70,50,66],gives:{strength:2,technique:2},fee:3900,fertile:1},
 {key:'lisf',name:'Lisfannon Lad',book:'liffey',by:'lark',dam:'Bog Cotton',out:['quill','helle','gale'],age:18,
  genes:'Ee Aa nn dd Gn nn nn nf nn nn',shades:'4850455050',size:166,frame:3,stride:44,can:[78,84,74,72,72,88],nature:[62,82,60,76,64],gives:{courage:7,stamina:4},fee:1800,fertile:.86},
 {key:'lime',name:'Limestone Wall',book:'liffey',by:'lark',dam:'Half a Crown',out:['trom','gale','liff'],age:10,
  genes:'ee AA nn dd nn nW nn nf nn nn',shades:'5450505060',size:165,frame:5,stride:28,can:[70,80,78,74,74,80],nature:[50,78,64,70,72],gives:{quick:5,size:-2},fee:900,fertile:1},
 {key:'skerry',name:'Sundskerry',book:'belt',by:'silb',dam:'Vestervig',out:['wolk','trom','klab'],age:11,
  genes:'Ee aa nn dd nn nn nn nn nn nP',shades:'5850505042',size:170,frame:0,stride:64,can:[80,72,86,82,82,64],nature:[68,50,72,66,70],gives:{supple:4,rideable:4,bold:-4},fee:3100,fertile:.98},
 {key:'havn',name:'Havmåge',book:'belt',by:'hart',dam:'Trækfugl',out:['bris','silb','noon'],age:13,
  genes:'EE Aa nn dd GG nn nn nn nn nn',shades:'5055655045',size:169,frame:3,stride:58,can:[82,70,76,68,80,74],nature:[54,62,76,54,56],gives:{careful:4},fee:3300,fertile:.94},
 {key:'ember',name:'Ember Days',book:'turf',by:'noon',dam:'Slow Candle',out:['gale','quill','lantern'],age:14,
  genes:'ee Aa nn dd nn nW nn nn nn nn',shades:'4850505055',size:164,frame:4,stride:82,can:[62,92,66,50,58,82],nature:[30,74,54,42,68],gives:{stamina:4,technique:-3},fee:1200,fertile:.97},
 {key:'rook',name:'Quarter to Nine',book:'turf',by:'quill',dam:'White Lie',out:['noon','ninth','quarrel'],age:9,
  genes:'Ee Aa nn dd nn WW nn nn nO nn',shades:'5050505070',size:165,frame:4,stride:76,can:[68,88,70,58,64,76],nature:[42,70,62,56,64],gives:{},fee:1100,fertile:1},
 {key:'ouro',name:'Zagaio do Tejo',book:'tagus',by:'dour',dam:'Zibelina',out:['','duque',''],age:12,
  genes:'Ee AA Cn uu nn nn nn nn nn nn',shades:'4650505030',size:161,frame:2,stride:20,can:[66,62,92,90,66,72],nature:[64,68,58,86,88],gives:{quick:4,strength:-4,size:-2},fee:1300,fertile:.96},
 {key:'mist',name:'Slieve Harbour',book:'slieve',by:'gull',dam:'Turf Smoke',out:['wierd','slieve',''],age:15,
  genes:'Ee Aa Cn dd Sn nn nn nn nn nn',shades:'5060505040',size:148,frame:5,stride:18,can:[72,76,76,74,78,86],nature:[66,80,74,72,80],gives:{size:-2,careful:3},fee:700,fertile:1},
 {key:'ledger',name:'Dry Creek Ledger',book:'mesa',by:'cinch',dam:'Copper Kettle',out:['quarrel','dust',''],age:10,
  genes:'Ee Aa nn Dd nn nn nn nn nn nn',shades:'5050505038',size:158,frame:5,stride:26,can:[78,64,80,86,62,74],nature:[82,66,42,84,78],gives:{calm:5},fee:800,fertile:1},
 {key:'gate',name:'Rusty Gate',book:'mesa',by:'dust',dam:'Tin Roof',out:['quill','gale',''],age:14,
  genes:'ee AA nn dd nn nR nn nf nn nn',shades:'5250505052',size:160,frame:2,stride:32,can:[80,66,76,78,64,70],nature:[70,64,48,74,70],gives:{strength:2},fee:650,fertile:.93},
 {key:'hearth',name:'Winterhearth',book:'belt',by:'wild',dam:'Tin Whistle',out:['silb','klab','sturm'],age:9,
  genes:'Ee aa nn dd nn nn nZ nf nn nn',shades:'5070505048',size:165,frame:3,stride:48,can:[74,70,74,78,72,70],nature:[72,60,58,80,62],gives:{friendly:5},fee:1400,fertile:1}
]

// --- The six horses of the game -----------------------------------------------------
// Written by hand from the way they ride. Same order as `mounts` and `stock`.
// `can` leans towards one quality or another, and the height the horse is
// known to jump sets the rest.
export type Known={
 name:string,by:string,dam:string,out:[string,string,string],stride:number,size:number
 lean:[number,number,number,number,number,number]
 nature:[number,number,number,number,number]
 likes:[string,string,string],fears:[string,string,string]
}
export const six:readonly Known[]=[
 {name:'Thalia',by:'wilg',dam:'Seerose',out:['kest','hart','ninth'],stride:50,size:167,
  lean:[-1,6,4,24,1,8],nature:[63,52,66,74,68],likes:['scratch','peppermint','company'],fears:['clippers','umbrella','bag']},
 {name:'Orion',by:'tarn',dam:'Nachtviole',out:['kest','quarrel','helle'],stride:86,size:172,
  lean:[8,-2,-7,-10,-2,16],nature:[57,74,38,42,36],likes:['apple','roll','rain'],fears:['lorry','farrier','clippers']},
 {name:'Sienna',by:'troll',dam:'Kamille',out:['silb','tall','klab'],stride:22,size:164,
  lean:[-6,-1,9,3,6,2],nature:[29,59,80,54,82],likes:['peppermint','roll','scratch'],fears:['umbrella','bag','water']},
 {name:'Selene',by:'hallig',dam:'Moonwort',out:['lough','torf','gale'],stride:52,size:168,
  lean:[5,10,-6,12,-2,14],nature:[84,55,58,66,44],likes:['company','apple','rain'],fears:['farrier','bag','clippers']},
 {name:'Mistral',by:'ember',dam:'Gingembre',out:['verj','duque','lantern'],stride:82,size:169,
  lean:[-3,22,2,-6,-1,6],nature:[36,66,48,62,60],likes:['rain','peppermint','company'],fears:['bag','lorry','umbrella']},
 {name:'Vesper',by:'brume',dam:'Veilchen',out:['korn','salz','noon'],stride:27,size:167,
  lean:[3,0,3,-4,2,26],nature:[58,82,64,27,56],likes:['apple','rain','roll'],fears:['clippers','lorry','water']}
]
