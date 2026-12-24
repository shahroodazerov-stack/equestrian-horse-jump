import survey from './grounds.json'

// A show ground set out from a survey. Sides run ahead, left, behind and
// right of the entry gate. A stand has seats, an open side only its rail.
export type Side={rows?:number,roof?:'canopy'|'canvas'|'timber',open?:boolean,club?:boolean,stand?:string}
export type Ground={place:string,like:number,region:string,sides:Side[],sky:number,murk:number,flag:string,screen?:number|{x:number,y:number,z:number},footing?:number[]}
export type Survey={lat:number,lon:number,bearing:number,sun:number[]}
export const surveyed=(place:string)=>(survey as unknown as Record<string,Survey>)[place]
const open={open:true}
type Entry=Ground&{city:string,name:string,scene:string,seat:number,trim:number,gold:number,light:string,sand:boolean,description:string}
export const grounds:Entry[]=[
 {city:'Hickstead',name:'The International Arena',scene:'survey',place:'hickstead',screen:{x:-34.5,y:-.35,z:-69},like:3,region:'weald',flag:'gb',sky:1,murk:2.0,sides:[open,{roof:'canopy'},{},open],
  seat:0x24456b,trim:0x173a63,gold:0xe3c26b,light:'Sussex summer',sand:false,description:'Turf on the Sussex Weald, hedgerows on every side and the South Downs along the sky.'},
 {city:'Versailles',name:'Étoile Royale',scene:'survey',place:'versailles',screen:{x:-37,y:.2,z:-67},footing:[221,197,157],like:5,region:'ile',flag:'fr',sky:18,murk:1.7,sides:[open,{roof:'canvas'},{},{roof:'canvas'}],
  seat:0xe6e2d8,trim:0x21407a,gold:0xd8b45c,light:'Summer morning',sand:true,description:'Avenues of clipped trees and the Grand Canal, with the palace at the end of the water.'},
 {city:'Chantilly',name:'The Great Stables',scene:'survey',place:'chantilly',screen:{x:-37,y:.2,z:-67},footing:[219,192,150],like:4,region:'oise',flag:'fr',sky:14,murk:1.8,sides:[open,{roof:'canvas'},{},open],
  seat:0xece6d6,trim:0x6b2436,gold:0xd9b663,light:'June light',sand:true,description:'In front of the longest stable front in France, across the turf from the château.'},
 {city:'La Baule',name:'Stade François André',scene:'survey',place:'labaule',screen:{x:-55,y:-.2,z:-67.5},like:1,region:'atlantic',flag:'fr',sky:26,murk:1.6,sides:[open,{roof:'canvas'},{},open],
  seat:0x2f6d9b,trim:0x1c5a86,gold:0xf0c969,light:'Atlantic afternoon',sand:false,description:'Sea air, white villas and maritime pines a short walk from the bay.'},
 {city:'Hamburg',name:'Derby Park Klein Flottbek',scene:'survey',place:'hamburg',screen:{x:69,y:.2,z:-70},like:1,region:'elbe',flag:'de',sky:18,murk:2.0,sides:[open,{roof:'canopy'},{},open],
  seat:0xb9302f,trim:0x8c1f27,gold:0xe9c776,light:'Summer morning',sand:false,description:'The old derby field between tall oaks and the villas above the Elbe.'},
 {city:'Stockholm',name:'Olympic Stadium',scene:'survey',place:'stockholm',screen:{x:0,y:12.6,z:-82.2},footing:[207,180,141],like:9,region:'stockholm',flag:'se',sky:9,murk:1.6,sides:[{},{roof:'timber'},{},{roof:'timber'}],
  seat:0x2f5f96,trim:0x1d4680,gold:0xf2c640,light:'Northern morning',sand:true,description:'A ring of dark brick and granite from 1912, its towers above the stands.'},
 {city:'St. Gallen',name:'Gründenmoos',scene:'survey',place:'stgallen',screen:{x:-37,y:-.2,z:-67},like:8,region:'alps',flag:'ch',sky:1,murk:1.5,sides:[open,{roof:'timber'},{},open],
  seat:0x4b7a4a,trim:0xa32b2b,gold:0xe8c46a,light:'Clear foothills',sand:false,description:'Meadows below wooded hills, with the Alpstein behind them.'},
 {city:'Rotterdam',name:'Kralingse Bos',scene:'survey',place:'rotterdam',screen:{x:-49,y:-.2,z:-67},like:3,region:'maas',flag:'nl',sky:14,murk:2.1,sides:[open,{roof:'timber'},{},open],
  seat:0xd9722c,trim:0x23456e,gold:0xf1a24a,light:'Dutch sky',sand:false,description:'A turf ring between beech woods and the open water of the Kralingse Plas.'},
 {city:'Falsterbo',name:'Skanör Heath',scene:'survey',place:'falsterbo',screen:{x:-37,y:-.2,z:-67},like:9,region:'skane',flag:'se',sky:14,murk:1.5,sides:[open,{roof:'timber'},{},open],
  seat:0x2d6d9d,trim:0x134b7c,gold:0xf4cf5a,light:'Baltic morning',sand:false,description:'Pines, heath and beach light on the last spit of land before the Baltic.'},
 {city:'Wellington',name:'Equestrian Village',scene:'survey',place:'wellington',screen:{x:-47,y:-.2,z:-68.5},footing:[217,194,157],like:6,region:'florida',flag:'us',sky:9,murk:1.6,sides:[open,{roof:'timber'},{},open],
  seat:0xf0ece2,trim:0x1e5a45,gold:0xe9c46b,light:'Winter morning',sand:true,description:'Royal palms and lagoons in the first sun, in the middle of the Florida season.'},
 {city:'Miami Beach',name:'Collins Park Beach',scene:'survey',place:'miami',screen:{x:47,y:-.2,z:-68},footing:[241,223,191],like:6,region:'miami',flag:'us',sky:1,murk:1.2,sides:[open,{roof:'canvas'},{},open],
  seat:0xf2f0ea,trim:0x1f8f9c,gold:0xf3c36a,light:'Florida morning',sand:true,description:'White sand between the hotels of Collins Avenue and the Atlantic surf.'},
 {city:'New York',name:'Governors Island',scene:'survey',place:'newyork',screen:{x:-34,y:.2,z:-67.5},footing:[217,191,151],like:3,region:'harbour',flag:'us',sky:15,murk:1.5,sides:[open,{roof:'canvas'},{},open],
  seat:0x2b3f5c,trim:0x1c2f4a,gold:0xd9b25f,light:'Harbour autumn',sand:true,description:'The parade ground in New York Harbor, with Lower Manhattan across the water.'},
 {city:'Mexico City',name:'Campo Marte',scene:'survey',place:'mexico',footing:[214,186,145],like:2,region:'anahuac',flag:'mx',sky:14,murk:2.4,sides:[open,{roof:'canvas'},{},{roof:'canopy'}],
  seat:0xefe9dc,trim:0x0f5c46,gold:0xe6b651,light:'High altitude sun',sand:true,description:'A military riding field in the woods of Chapultepec, 2,250 metres above the sea.'},
 {city:'Rio de Janeiro',name:'Lagoa',scene:'survey',place:'rio',footing:[223,202,166],like:6,region:'guanabara',flag:'br',sky:14,murk:2.2,sides:[open,{roof:'canopy'},{},open],
  seat:0xf1eee4,trim:0x136b4c,gold:0xf2c94b,light:'Tropical afternoon',sand:true,description:'Beside the lagoon, under the green wall of the Tijuca mountains and Corcovado.'},
 {city:'Shanghai',name:'Expo Park',scene:'survey',place:'shanghai',screen:{x:38.3,y:-.2,z:-68},footing:[217,192,154],like:7,region:'huangpu',flag:'cn',sky:14,murk:3.4,sides:[open,{roof:'canvas'},{},{roof:'canvas'}],
  seat:0xc9c4ba,trim:0xa3262a,gold:0xe2b65a,light:'Golden haze',sand:true,description:'Towers along the Huangpu and the great red pavilion of the world exhibition.'},
 {city:'Tokyo',name:'Baji Koen',scene:'survey',place:'tokyo',screen:{x:-46,y:-.2,z:-69},footing:[209,186,150],like:8,region:'setagaya',flag:'jp',sky:2,murk:2.2,sides:[open,{roof:'timber'},{},{roof:'timber'}],
  seat:0x4d5f7c,trim:0x2a3650,gold:0xd2574a,light:'Winter blue',sand:true,description:'The city’s own riding park, walled by keyaki trees and quiet Setagaya streets.'},
 {city:'Sydney',name:'Horsley Park',scene:'survey',place:'sydney',screen:{x:-37,y:-.2,z:-67.5},footing:[215,184,141],like:2,region:'cumberland',flag:'au',sky:26,murk:1.4,sides:[open,{roof:'timber'},{},open],
  seat:0x3f6f8c,trim:0x1f4f6b,gold:0xe8b653,light:'Southern light',sand:true,description:'Gum trees and dry gold grass on the Cumberland Plain.'},
 {city:'AlUla',name:'Winter Park',scene:'survey',place:'alula',footing:[219,172,128],like:7,screen:{x:33,y:-.2,z:-68},region:'hejaz',flag:'sa',sky:9,murk:1.3,sides:[open,{roof:'canvas'},{},open],
  seat:0xe8d9bd,trim:0x7c3b25,gold:0xe0ab5c,light:'Desert gold',sand:true,description:'Sand among red sandstone walls and date palms, at the hour the rock begins to glow.'},
 {city:'Saint-Tropez',name:'Pampelonne Beach',scene:'survey',place:'ramatuelle',screen:{x:-51,y:-.2,z:-66.8},footing:[233,209,169],like:6,region:'maures',flag:'fr',sky:19,murk:1.2,sides:[open,{roof:'canvas'},{},open],
  seat:0xf4efe4,trim:0x1c6e9e,gold:0xf0c672,light:'Riviera morning',sand:true,description:'A ring on the sand at Ramatuelle, vines behind it and turquoise water in front.'},
 {city:'Cascais',name:'Hipódromo da Marinha',scene:'survey',place:'cascais',screen:{x:-57,y:-.2,z:-67.5},like:4,region:'estoril',flag:'pt',sky:19,murk:1.4,sides:[open,{roof:'canvas'},{},open],
  seat:0x31657f,trim:0x1f4e6a,gold:0xefb84f,light:'Atlantic morning',sand:false,description:'Umbrella pines, white villas and the ocean a few streets away.'},
 {city:'Vejer',name:'Dehesa Montenmedio',scene:'survey',place:'vejer',screen:{x:-47,y:-.2,z:-68.6},footing:[220,194,154],like:4,region:'gades',flag:'es',sky:18,murk:1.5,sides:[open,{roof:'canvas'},{},open],
  seat:0xe9dfc8,trim:0x8a3a22,gold:0xe7b04e,light:'Andalusian sun',sand:true,description:'Cork oaks, olive slopes and white houses on the hill above the Costa de la Luz.'},
 {city:'Barcelona',name:'Real Club de Polo',scene:'survey',place:'barcelona',screen:{x:-41,y:-.2,z:-66.6},like:4,region:'pedralbes',flag:'es',sky:1,murk:1.9,sides:[open,{roof:'canopy'},{},{roof:'canopy'}],
  seat:0xa23d3a,trim:0x7a1f2b,gold:0xecc15c,light:'Catalan summer',sand:false,description:'The nations’ final turf on the Diagonal, below Collserola and Tibidabo.'}
]
