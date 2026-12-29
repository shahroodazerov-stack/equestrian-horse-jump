import {challenges} from './challenge'
import {world} from './world'
import {finals} from './masters'
import {variant} from './classes'
import {tour} from './tour'
import {dashes,drawnAt,drawnForField,nightsAt} from './drawn'
import {opened} from './opening'
import {Course,ring,schooling} from './courses'
import {grounds,type Crew,type Ground} from './grounds'
import type {Conditions} from '../web/light/conditions'
import {hallName} from './hall-name'

// Where the first ten really stand. Two of them are halls. See docs/arenas.md.
const open={open:true},terrace={open:true,stand:'terrace'}
// Stable order in stored replays. Every stop uses the same 90 × 120 m rideable footprint.
// `hall` names the settings of a hall that is built as it really is (web/arena/places.ts). `was` is the
// venue of the same show before it moved: its rounds stay in the game, and they are shown where they were ridden.
// `grit` is how much its sand crumbles, 0 to 1: dark feet under the crumbs, as a lens sees them (web/nature/arena-sand.ts).
type Stop={city:string,name:string,scene:string,seat:number,trim:number,gold:number,light:string,sand:boolean,hall?:string,was?:number,grit?:number,crew?:Crew}&Partial<Ground>
export const stops:Stop[]=[
 {city:'Athens',name:'Markopoulo',scene:'survey',place:'athens',real:true,crew:{top:0x3a78b8,legs:0xc3b08a,cap:[0x2a5f9e,0xf0efea],caps:.6,passes:.6},seat:0x62b4ce,trim:0x0865ac,gold:0xffc044,light:'Attica sun',sand:false,region:'attica',murk:1.25,flag:'athens',sides:[{},{},{},{stand:'markopoulo'}]},
 {city:'Aachen',name:'Hauptstadion',crew:{top:0x1f2a44,legs:0xb3a07f,cap:[0x1f2a44,0x1f2a44],caps:.30,passes:.8},scene:'cable',screen:{x:-43,y:5.6,z:-84},seat:0x2a55b8,trim:0x174c44,gold:0xd2b366,light:'Summer noon',sand:false,place:'aachen',real:true,region:'soers',murk:1.7,flag:'cable',sides:[{},{stand:'soers'},{},{stand:'soers'}]},
 {city:'Calgary',name:'Spruce Meadows',crew:{top:0x1c4a34,legs:0xb9a884,cap:[0x1c4a34,0xe8e6dc],caps:.55,passes:.4},scene:'alpine',seat:0x1f4b39,trim:0x0d4a36,gold:0xdcc77e,light:'Late sun',sand:false,place:'calgary',real:true,region:'foothills',murk:.9,flag:'alpine',screen:{x:0,y:15.4,z:-80},sides:[open,{stand:'spruce'},{},{stand:'spruce'}]},
 {city:'Dublin',name:'RDS Main Arena',crew:{top:0xe9e8e2,legs:0x1c1d22,cap:[0x14623c,0x14623c],caps:.92,passes:.35},scene:'iron',seat:0x26304f,trim:0x1d2845,gold:0xefb958,light:'Irish summer',sand:false,place:'dublin',real:true,region:'ballsbridge',murk:1.7,flag:'iron',sky:18,screen:{x:-39,y:.2,z:-69},sides:[terrace,{stand:'anglesea'},{},{stand:'iron'}]},
 {city:'Rome',name:'Piazza di Siena',scene:'villa',seat:0xd3b499,trim:0x74313a,gold:0xe1af66,light:'Golden hour',sand:false,place:'rome',region:'borghese',murk:1.6,flag:'villa',sky:25,real:true,sides:[{},{},{},{}]},
 {city:'Paris',name:'Grand Palais',scene:'glass',seat:0x486966,trim:0x2f5f56,gold:0xd9ac5d,light:'Glass daylight',sand:true,screen:{x:-27,y:8.3,z:-58.2}},
 {city:'Monaco',name:'Port Hercule',crew:{top:0x17191f,legs:0x5c6a80,cap:[0x17191f,0x17191f],caps:.6,passes:.5},scene:'harbour',seat:0xe7d5cd,trim:0xaf2936,gold:0xf5cb91,light:'Riviera sun',sand:true,place:'monaco',region:'riviera',real:true,murk:1.25,flag:'harbour',screen:{x:36,y:.2,z:-68},sides:[open,open,{},{roof:'canopy'}]},
 {city:'Doha',name:'Al Shaqab',scene:'crescent',real:true,seat:0x7f8a80,trim:0x552a70,gold:0x9d8adb,light:'Night in February',sand:true,place:'doha',region:'rayyan',murk:1.8,flag:'crescent',footing:[214,203,180],grit:.8},
 {city:'Geneva',name:'Palexpo',scene:'hall',hall:'palexpo',real:true,seat:0x243b33,trim:0x33363b,gold:0xc9a24a,light:'Indoor final',sand:true,footing:[224,209,184],crew:{top:0xa8141c,legs:0x3a4c6c},grit:.7},
 {city:'London',name:'Royal Hospital',crew:{top:0x1c2a52,legs:0xb7a27c,cap:[0x1c2a52,0xe9e7e0],caps:.55,passes:.7},scene:'royal',real:true,seat:0x223b6e,trim:0x1b2650,gold:0xc2a56a,light:'London summer',sand:true,place:'london',region:'chelsea',murk:1.9,flag:'royal',footing:[205,176,128],grit:.9},
 // Built from surveys of the real places. See tools/assets/places.
 ...grounds,
 // The hall in Bercy as it is set up for the Horse Grand Prix of Paris. It took the place of the Grand Palais.
 {city:'Paris',name:hallName,scene:'hall',hall:'bercy',real:true,was:5,like:5,seat:0x33363b,trim:0x121315,gold:0xc8371f,light:'Indoor final',sand:true,footing:[196,186,167],crew:{top:0x141518,legs:0x1b1c20},grit:.8}
]
// Footing, turf and acoustics of a newer venue follow one of the first ten.
export const like=(site:number)=>stops[site].like??site
// How the atlas of venues is divided in the menu. Some belong twice.
export const zones:[string,number[]][]=[
 ['Europe',[0,1,3,4,32,8,9,10,11,12,13,14,15,16,17,18,31]],
 ['Americas',[2,19,20,21,22,23]],
 ['Asia & Pacific',[7,24,25,26,27]],
 ['Coast & beach',[6,13,18,20,23,28,29,30]]
]
export const mounts=[
 ['Thalia','Dark bay'],['Orion','Black'],['Sienna','Chestnut'],
 ['Selene','Dapple grey'],['Mistral','Buckskin'],['Vesper','Seal brown · white socks']
]
export const builds=[
 'Even build with a balanced rise and fall at canter.',
 'Full neck and long quarters. Reaches low late in the stride.',
 'Compact build. Lifts the head early and bends readily.',
 'Broad quarters and deep barrel. Keeps a steady head.',
 'Long, lean build with a sweeping neck at canter.',
 'Broad chest and high croup. Bends deeply into turns.'
]
export const tracks=[...ring,schooling]
export function coursesAt(site:number):Course[]{
 if(!Number.isInteger(site)||!stops[site])throw Error('Invalid Grand Prix venue')
 return drawnAt(site)??kinder(site)
}
const begins=new Map<number,Course[]>()
const kinder=(site:number)=>{let list=begins.get(site);if(!list)begins.set(site,list=formerly(site).map((c,i)=>i<4?opened(c):c));return list}
// Venues that got courses of their own after the ones that begin more kindly had been ridden there.
const later=[0,2,3,4,6,7,9,10,11,12,13,14,15,16,17,18,19,20,22,23,24,25,26,27,28,29,30,31]
// All that a venue has offered, one after the other: the last list is that of today. A career keeps what it
// has ridden (web/career/laid.ts), so a list that was once in the game stays here.
export function groundsAt(site:number):Course[][]{
 const was=stops[site]?.was;if(was!==undefined)return [...groundsAt(was),coursesAt(site)]
 const first=formerly(site),now=coursesAt(site),field=drawnForField(site),list=[first,...(later.includes(site)?[kinder(site)]:[]),...(field?[field]:[]),now]
 return list.filter((l,k)=>!k||l.some((c,i)=>c!==list[k-1][i]))
}
// What a venue offered before its own courses were drawn or began more kindly. In a ring that has become
// smaller since then nobody can ride them again, but a saved ride still finds them.
export function formerly(site:number):Course[]{
 site=stops[site]?.was??site
 if(site>=finals.length)return [...world[site-finals.length].courses,...tracks]
 return [finals[site],tour[site][1],tour[site][0],challenges[site],...tracks]
}
// The times of day a venue can be ridden at, in their order. The two halls and the night class in
// Doha have one light only, and these have a night class under floodlights.
export type Hour='morning'|'day'|'evening'|'night'
export const lit=['athens','wellington','calgary','mexico','rio','sydney','rome','tokyo','shanghai','monaco','cascais','barcelona']
// Rome is over by the time it is dark: its last class of the week begins at half past six. A night that somebody has
// ridden there before keeps its light, but nobody is offered another.
const overByDark=['rome']
export const floodlit=(site:number)=>lit.includes(stops[site]?.place??'')&&!overByDark.includes(stops[site].place!)
export const hours=(site:number):Hour[]=>stops[site].scene==='crescent'?['night']:!stops[site].place?['day']:floodlit(site)?['day','evening','night']:['day','evening']
// This one is best known in its last light, so it is offered in it first. A place that
// has the low sun in its day already does not stand here.
const byEvening=['ramatuelle','alula']
// The Grand Prix of Cascais begins at nine in the evening, that of Monaco a little before, when the lamps are lit and the sky is still blue.
// In Tokyo the finals of 2021 began at seven, and in August that is after dark.
// The Grand Prix of Wellington has its name from Saturday night.
const byNight=['cascais','barcelona','monaco','tokyo','wellington']
export const firstHour=(site:number):Hour=>byNight.includes(stops[site]?.place??'')?'night':byEvening.includes(stops[site]?.place??'')?'evening':hours(site)[0]
// Any course of a venue by its name, whether as planned or built to the
// height of a career class.
const named=(id:string,list:readonly Course[])=>list.find(c=>c.id===id)??variant(id,list)
export const courseAt=(site:number,id:string):Course|undefined=>named(id,coursesAt(site))??named(id,[...dashes(site),...nightsAt(site),...drawnForField(site)??[]])??(stops[site]?.was!==undefined?courseAt(stops[site].was!,id):named(id,formerly(site))??(later.includes(site)?named(id,kinder(site)):undefined))
// What the time of a ride is. Doha was a night class before there was a choice, so there the night is
// what an old ride has without a word, and everywhere else the day.
const plain=(site:number):Hour=>stops[site].scene==='crescent'?'night':'day'
export const hourOf=(at:NonNullable<Course['circuit']>):Hour=>at.floodlights?'night':at.hour??plain(at.site)
// The time is a word, or as it was before: under floodlights or not, and in the evening or not.
export function visit(c:Course,site:number,mount:number,sand:boolean,time:Hour|boolean=false,evening=false,conditions?:Conditions):Course{
 if(courseAt(site,c.id)!==c||!stops[site]||!Number.isInteger(mount)||!mounts[mount]||typeof sand!=='boolean')throw Error('Invalid Grand Prix entry')
 const hour:Hour=typeof time==='string'?time:time?'night':evening?'evening':plain(site),floodlights=hour==='night'&&plain(site)!=='night'
 if(time!==undefined&&!['string','boolean'].includes(typeof time)||typeof evening!=='boolean'||evening&&time||time===true&&!floodlights||!hours(site).includes(hour)&&!(hour==='night'&&lit.includes(stops[site].place??'')))throw Error('No class at this time here')
 const place=stops[site]
 const circuit={site,mount,sand,...(floodlights?{floodlights:true as const}:{}),...(hour!=='night'&&hour!==plain(site)?{hour}:{})}
 return {...c,circuit,night:hour==='night'||place.scene==='hall',name:place.city+' · '+c.name,...(conditions?{conditions}:{})}
}
