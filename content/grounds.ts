import type {Crew} from './circuit'
import survey from './grounds.json'

// A show ground set out from a survey. Sides run ahead, left, behind and
// right of the entry gate. A stand has seats, an open side only its rail.
export type Side={rows?:number,roof?:'canopy'|'canvas'|'timber',open?:boolean,club?:boolean,stand?:string}
export type Ground={place:string,like:number,region:string,sides:Side[],sky:number,murk:number,flag:string,screen?:number|{x:number,y:number,z:number},footing?:number[],real?:true}
export type Survey={lat:number,lon:number,bearing:number,sun:number[]}
export const surveyed=(place:string)=>(survey as unknown as Record<string,Survey>)[place]
const open={open:true}
type Entry=Ground&{crew?:Crew,city:string,name:string,scene:string,seat:number,trim:number,gold:number,light:string,sand:boolean}
export const grounds:Entry[]=[
 {city:'Hickstead',name:'The International Arena',scene:'survey',place:'hickstead',screen:{x:-34.5,y:-.35,z:-69},like:3,region:'weald',flag:'gb',sky:1,murk:2.0,sides:[open,{roof:'canopy'},{},open],
  seat:0x24456b,trim:0x173a63,gold:0xe3c26b,light:'Sussex summer',sand:false},
 {city:'Versailles',name:'Étoile Royale',scene:'survey',place:'versailles',screen:{x:-37,y:.2,z:-67},footing:[221,197,157],like:5,region:'ile',flag:'fr',sky:18,murk:1.7,sides:[open,{roof:'canvas'},{},{roof:'canvas'}],
  seat:0xe6e2d8,trim:0x21407a,gold:0xd8b45c,light:'Summer morning',sand:true},
 {city:'Chantilly',name:'The Great Stables',scene:'survey',place:'chantilly',screen:{x:-37,y:.2,z:-67},footing:[219,192,150],like:4,region:'oise',flag:'fr',sky:14,murk:1.8,sides:[open,{roof:'canvas'},{},open],
  seat:0xece6d6,trim:0x6b2436,gold:0xd9b663,light:'June light',sand:true},
 {city:'La Baule',name:'Stade François André',scene:'survey',place:'labaule',screen:{x:-55,y:-.2,z:-67.5},like:1,region:'atlantic',flag:'fr',sky:26,murk:1.6,sides:[open,{roof:'canvas'},{},open],
  seat:0x2f6d9b,trim:0x1c5a86,gold:0xf0c969,light:'Atlantic afternoon',sand:false},
 {city:'Hamburg',name:'Derby Park Klein Flottbek',scene:'survey',place:'hamburg',screen:{x:69,y:.2,z:-70},like:1,region:'elbe',flag:'de',sky:18,murk:2.0,sides:[open,{roof:'canopy'},{},open],
  seat:0xb9302f,trim:0x8c1f27,gold:0xe9c776,light:'Summer morning',sand:false},
 {city:'Stockholm',name:'Olympic Stadium',scene:'survey',place:'stockholm',screen:{x:0,y:12.6,z:-82.2},footing:[207,180,141],like:9,region:'stockholm',flag:'se',sky:9,murk:1.6,sides:[{},{roof:'timber'},{},{roof:'timber'}],
  seat:0x2f5f96,trim:0x1d4680,gold:0xf2c640,light:'Northern morning',sand:true},
 {city:'St. Gallen',name:'Gründenmoos',scene:'survey',place:'stgallen',screen:{x:-37,y:-.2,z:-67},like:8,region:'alps',flag:'ch',sky:1,murk:1.5,sides:[open,{roof:'timber'},{},open],
  seat:0x4b7a4a,trim:0xa32b2b,gold:0xe8c46a,light:'Clear foothills',sand:false},
 {city:'Rotterdam',name:'Kralingse Bos',scene:'survey',place:'rotterdam',screen:{x:-49,y:-.2,z:-67},like:3,region:'maas',flag:'nl',sky:14,murk:2.1,sides:[open,{roof:'timber'},{},open],
  seat:0xd9722c,trim:0x23456e,gold:0xf1a24a,light:'Dutch sky',sand:false},
 {city:'Falsterbo',name:'Skanör Heath',scene:'survey',place:'falsterbo',screen:{x:-37,y:-.2,z:-67},like:9,region:'skane',flag:'se',sky:14,murk:1.5,sides:[open,{roof:'timber'},{},open],
  seat:0x2d6d9d,trim:0x134b7c,gold:0xf4cf5a,light:'Baltic morning',sand:false},
 {city:'Wellington',name:'Equestrian Village',scene:'survey',place:'wellington',screen:{x:-47,y:-.2,z:-68.5},footing:[217,194,157],like:6,region:'florida',flag:'us',sky:9,murk:1.6,sides:[open,{roof:'timber'},{},open],
  seat:0xf0ece2,trim:0x1e5a45,gold:0xe9c46b,light:'Winter morning',sand:true},
 {city:'Miami Beach',name:'Collins Park Beach',scene:'survey',place:'miami',screen:{x:47,y:-.2,z:-68},footing:[241,223,191],like:6,region:'miami',flag:'us',sky:1,murk:1.2,sides:[open,{roof:'canvas'},{},open],
  seat:0xf2f0ea,trim:0x1f8f9c,gold:0xf3c36a,light:'Florida morning',sand:true},
 {city:'New York',name:'Governors Island',scene:'survey',place:'newyork',screen:{x:-34,y:.2,z:-67.5},footing:[217,191,151],like:3,region:'harbour',flag:'us',sky:15,murk:1.5,sides:[open,{roof:'canvas'},{},open],
  seat:0x2b3f5c,trim:0x1c2f4a,gold:0xd9b25f,light:'Harbour autumn',sand:true},
 {city:'Mexico City',name:'Campo Marte',scene:'survey',place:'mexico',footing:[214,186,145],like:2,region:'anahuac',flag:'mx',sky:14,murk:2.4,sides:[open,{roof:'canvas'},{},{roof:'canopy'}],
  seat:0xefe9dc,trim:0x0f5c46,gold:0xe6b651,light:'High altitude sun',sand:true},
 {city:'Rio de Janeiro',name:'Lagoa',scene:'survey',place:'rio',footing:[223,202,166],like:6,region:'guanabara',flag:'br',sky:14,murk:2.2,sides:[open,{roof:'canopy'},{},open],
  seat:0xf1eee4,trim:0x136b4c,gold:0xf2c94b,light:'Tropical afternoon',sand:true},
 {city:'Shanghai',name:'Expo Culture Park',scene:'survey',place:'shanghai',real:true,crew:{top:0x1a1b1e,legs:0x1c1d21,cap:[0x17181b,0x17181b],caps:.35,passes:.8},footing:[214,186,148],like:7,region:'huangpu',flag:'cn',sky:14,murk:2.6,sides:[{},{},{},{}],
  seat:0xa3abb2,trim:0x1c2f66,gold:0xc4603a,light:'May haze',sand:true},
 {city:'Tokyo',name:'Baji Koen',scene:'survey',place:'tokyo',real:true,crew:{top:0x2f7fbe,legs:0x55585e,cap:[0xdcd6c8,0xdcd6c8],caps:.75,passes:.95},footing:[214,206,193],like:8,region:'setagaya',flag:'jp',sky:2,murk:2.2,sides:[open,open,{},open],
  seat:0x2b3856,trim:0x4b2183,gold:0xa62a8c,light:'Winter blue',sand:true},
 {city:'Sydney',name:'Horsley Park',scene:'survey',place:'sydney',real:true,crew:{top:0x22355c,legs:0xb9a27c,cap:[0xcdbb94,0xcdbb94],caps:.7,passes:.4},footing:[214,190,158],like:2,region:'cumberland',flag:'au',sky:26,murk:.8,sides:[open,open,open,{}],
  seat:0xb6bfc6,trim:0x33383c,gold:0x6fb3d0,light:'Spring afternoon',sand:true},
 {city:'AlUla',name:'AlFursan Equestrian Village',scene:'survey',place:'alula',real:true,crew:{top:0x202226,legs:0xb7a07a,cap:[0x202226,0x202226],caps:.6,passes:.75},footing:[205,196,182],like:7,region:'hejaz',flag:'sa',sky:9,murk:0.7,sides:[{},{},{},{}],
  seat:0xe9e4d8,trim:0x5e2a2c,gold:0xc9a063,light:'January afternoon',sand:true},
 {city:'Saint-Tropez',name:'Pampelonne Beach',scene:'survey',place:'ramatuelle',screen:{x:-51,y:-.2,z:-66.8},footing:[233,209,169],like:6,region:'maures',flag:'fr',sky:19,murk:1.2,sides:[open,{roof:'canvas'},{},open],
  seat:0xf4efe4,trim:0x1c6e9e,gold:0xf0c672,light:'Riviera morning',sand:true},
 {city:'Cascais',name:'Hipódromo da Marinha',scene:'survey',place:'cascais',screen:{x:-57,y:-.2,z:-67.5},like:4,region:'estoril',flag:'pt',sky:19,murk:1.4,sides:[open,{roof:'canvas'},{},open],
  seat:0x31657f,trim:0x1f4e6a,gold:0xefb84f,light:'Atlantic morning',sand:false},
 {city:'Vejer',name:'Dehesa Montenmedio',scene:'survey',place:'vejer',screen:{x:-47,y:-.2,z:-68.6},footing:[220,194,154],like:4,region:'gades',flag:'es',sky:18,murk:1.5,sides:[open,{roof:'canvas'},{},open],
  seat:0xe9dfc8,trim:0x8a3a22,gold:0xe7b04e,light:'Andalusian sun',sand:true},
 {city:'Barcelona',name:'Real Club de Polo',scene:'survey',place:'barcelona',screen:{x:-41,y:-.2,z:-66.6},like:4,region:'pedralbes',flag:'es',sky:1,murk:1.9,sides:[open,{roof:'canopy'},{},{roof:'canopy'}],
  seat:0xa23d3a,trim:0x7a1f2b,gold:0xecc15c,light:'Catalan summer',sand:false}
]
