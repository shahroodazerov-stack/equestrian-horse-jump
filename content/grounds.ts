import survey from './grounds.json'

// A show ground set out from a survey. Sides run ahead, left, behind and
// right of the entry gate. A stand has seats, an open side only its rail.
export type Side={rows?:number,roof?:'canopy'|'canvas'|'timber',open?:boolean,club?:boolean,stand?:string}
export type Ground={place:string,like:number,region:string,sides:Side[],sky:number,murk:number,flag:string,screen?:number|{x:number,y:number,z:number},footing?:number[],real?:true}
export type Survey={lat:number,lon:number,bearing:number,sun:number[]}
export const surveyed=(place:string)=>(survey as unknown as Record<string,Survey>)[place]
const open={open:true}
// What the ring crew of a place wears: shirt, trousers, cap with its peak, how many have one on and how many a pass.
export type Crew={top?:number,legs?:number,cap?:[number,number],caps?:number,passes?:number}
type Entry=Ground&{city:string,name:string,scene:string,seat:number,trim:number,gold:number,light:string,sand:boolean,crew?:Crew}
export const grounds:Entry[]=[
 {city:'Hickstead',name:'The International Arena',crew:{top:0xa3262c,legs:0x2a2c33,cap:[0x22304e,0x22304e],caps:.45,passes:.5},scene:'survey',place:'hickstead',real:true,screen:{x:-52.2,y:5.2,z:-13.6},like:3,region:'weald',flag:'gb',sky:1,murk:2.0,sides:[open,{roof:'canopy'},{},open],
  seat:0x24456b,trim:0x173a63,gold:0xe3c26b,light:'Sussex summer',sand:false},
 {city:'Versailles',name:'Étoile Royale',scene:'survey',place:'versailles',footing:[198,197,181],like:5,region:'ile',flag:'fr',sky:18,murk:1.8,real:true,sides:[{},{},{},{}],
  seat:0x2b4a7c,trim:0x0d5876,gold:0x7ccfd4,light:'Summer afternoon',sand:true},
 {city:'Chantilly',name:'The Great Stables',scene:'survey',place:'chantilly',like:4,region:'oise',flag:'fr',sky:14,murk:1.8,real:true,sides:[{},{},{},{}],
  seat:0xd9cdb0,trim:0x6b1a3a,gold:0xe9e4da,light:'July afternoon',sand:false},
 {city:'La Baule',name:'Stade François André',scene:'survey',place:'labaule',like:1,region:'atlantic',flag:'fr',sky:26,murk:1.6,real:true,sides:[{},{},{},{}],
  seat:0x2f6d9b,trim:0x1c5a86,gold:0xf0c969,light:'Atlantic afternoon',sand:false},
 {city:'Hamburg',name:'Derby Park Klein Flottbek',crew:{top:0x17181b,legs:0x3f5270,cap:[0x17181b,0x17181b],caps:.22,passes:.45},scene:'survey',place:'hamburg',real:true,screen:{x:-44.6,y:6.3,z:68.6},like:1,region:'elbe',flag:'de',sky:18,murk:2.0,sides:[open,{roof:'canopy'},{},open],
  seat:0xb9302f,trim:0x8c1f27,gold:0xe9c776,light:'Summer morning',sand:false},
 {city:'Stockholm',name:'Olympic Stadium',scene:'survey',place:'stockholm',real:true,footing:[200,187,172],like:9,region:'stockholm',flag:'se',sky:9,murk:1.6,sides:[{},{},{},{}],
  seat:0x8d8171,trim:0x1d3f94,gold:0xd2a63a,light:'June, a quarter to six',sand:true},
 {city:'St. Gallen',name:'Gründenmoos',crew:{top:0x141518,legs:0x1b1c20,cap:[0x141518,0x141518],caps:.72,passes:.3},scene:'survey',place:'stgallen',real:true,screen:{x:-55.6,y:5.2,z:67.5},like:8,region:'alps',flag:'ch',sky:1,murk:3.2,sides:[open,{roof:'timber'},{},open],
  seat:0xb7262c,trim:0xa32b2b,gold:0xe8c46a,light:'Clear foothills',sand:false},
 {city:'Rotterdam',name:'Kralingse Bos',scene:'survey',place:'rotterdam',footing:[208,191,168],like:3,region:'maas',flag:'nl',sky:14,murk:2.1,real:true,sides:[{},{},{},{}],
  seat:0x9a9fa1,trim:0x1f3d38,gold:0xe8843a,light:'June afternoon',sand:true},
 {city:'Falsterbo',name:'Hopparenan, Skanör',crew:{top:0x17463b,legs:0x8496ab,cap:[0x17362f,0x17362f],caps:.7,passes:.35},scene:'survey',place:'falsterbo',real:true,screen:{x:-48,y:-.2,z:-88},like:9,region:'skane',flag:'se',sky:14,murk:1.5,sides:[open,{roof:'timber'},{},open],
  seat:0x2d6d9d,trim:0x134b7c,gold:0xf4cf5a,light:'Baltic morning',sand:false},
 {city:'Wellington',name:'Wellington International',scene:'survey',place:'wellington',real:true,footing:[220,206,188],like:6,region:'florida',flag:'us',sky:9,murk:1.6,sides:[open,{roof:'timber'},{},open],
  seat:0xf0ece2,trim:0x1e5a45,gold:0xe9c46b,light:'Winter morning',sand:true},
 {city:'Miami Beach',name:'Collins Park Beach',crew:{top:0x2a3f66,legs:0xb9a888,cap:[0xf0efea,0x22365a],caps:.7,passes:.6},scene:'survey',place:'miami',real:true,footing:[208,196,180],like:6,region:'miami',flag:'us',sky:1,murk:1.2,sides:[open,{roof:'canvas'},{},open],
  seat:0xf2f0ea,trim:0x1f8f9c,gold:0xf3c36a,light:'Late afternoon',sand:true},
 {city:'New York',name:'Governors Island',crew:{top:0x191b21,legs:0x2a2c33,cap:[0x202b46,0x202b46],caps:.6,passes:.7},scene:'survey',place:'newyork',real:true,footing:[216,204,184],like:3,region:'harbour',flag:'us',sky:15,murk:1.5,sides:[open,{roof:'canvas'},{},open],
  seat:0x2b3f5c,trim:0x1c2f4a,gold:0xd9b25f,light:'Harbour autumn',sand:true},
 {city:'Mexico City',name:'Campo Marte',crew:{top:0x263049,legs:0xa8977a,cap:[0xe9e7df,0x263049],caps:.55,passes:.6},scene:'survey',place:'mexico',real:true,footing:[214,186,145],like:2,region:'anahuac',flag:'mx',sky:14,murk:1.6,sides:[open,{roof:'canvas'},{},{roof:'canopy'}],
  seat:0xd3d6cf,trim:0x1e2b4f,gold:0xe6b651,light:'April afternoon',sand:false},
 {city:'Rio de Janeiro',name:'Pista Roberto Marinho',crew:{top:0x252c42,legs:0x55647d,cap:[0x252c42,0xe6e3da],caps:.5,passes:.3},scene:'survey',place:'rio',real:true,footing:[222,197,163],like:6,region:'guanabara',flag:'br',sky:14,murk:2.2,sides:[open,{roof:'canopy'},{},open],
  seat:0xf1eee4,trim:0x1c2a50,gold:0xf3cf2f,light:'November morning',sand:true},
 {city:'Shanghai',name:'Expo Culture Park',scene:'survey',place:'shanghai',real:true,crew:{top:0x1a1b1e,legs:0x1c1d21,cap:[0x17181b,0x17181b],caps:.35,passes:.8},footing:[214,186,148],like:7,region:'huangpu',flag:'cn',sky:14,murk:2.6,sides:[{},{},{},{}],
  seat:0xc9c4ba,trim:0xa3262a,gold:0xe2b65a,light:'Golden haze',sand:true},
 {city:'Tokyo',name:'Baji Koen',scene:'survey',place:'tokyo',real:true,crew:{top:0x2f7fbe,legs:0x55585e,cap:[0xdcd6c8,0xdcd6c8],caps:.75,passes:.95},footing:[213,207,191],like:8,region:'setagaya',flag:'jp',sky:2,murk:2.2,sides:[open,open,{},open],
  seat:0x4d5f7c,trim:0x2a3650,gold:0xd2574a,light:'Winter blue',sand:true},
 {city:'Sydney',name:'Horsley Park',scene:'survey',place:'sydney',real:true,crew:{top:0x22355c,legs:0xb9a27c,cap:[0xcdbb94,0xcdbb94],caps:.7,passes:.4},footing:[214,190,158],like:2,region:'cumberland',flag:'au',sky:26,murk:.8,sides:[open,open,open,{}],
  seat:0x3f6f8c,trim:0x1f4f6b,gold:0xe8b653,light:'Southern light',sand:true},
 {city:'AlUla',name:'AlFursan Equestrian Village',scene:'survey',place:'alula',real:true,crew:{top:0x202226,legs:0xb7a07a,cap:[0x202226,0x202226],caps:.6,passes:.75},footing:[205,196,182],like:7,region:'hejaz',flag:'sa',sky:9,murk:0.7,sides:[{},{},{},{}],
  seat:0xe8d9bd,trim:0x7c3b25,gold:0xe0ab5c,light:'Desert gold',sand:true},
 {city:'Saint-Tropez',name:'Pampelonne Beach',crew:{top:0x1d2a45,legs:0xa99b7f,cap:[0x1d2a45,0xe9e7df],caps:.6,passes:.5},scene:'survey',place:'ramatuelle',real:true,screen:{x:-51,y:-.2,z:-66.8},footing:[233,209,169],like:6,region:'pampelonne',flag:'fr',sky:19,murk:1.2,sides:[open,{roof:'canvas'},{},open],
  seat:0xf4efe4,trim:0x1c6e9e,gold:0xf0c672,light:'Riviera morning',sand:true},
 {city:'Cascais',name:'Hipódromo Manuel Possolo',crew:{top:0x1b2238,legs:0x4b5059,cap:[0x1b2238,0x1b2238],caps:.18,passes:.4},scene:'survey',place:'cascais',real:true,screen:{x:-57,y:-.2,z:-67.5},like:4,region:'estoril',flag:'pt',sky:19,murk:1.4,sides:[open,{roof:'canvas'},{},open],
  seat:0x31657f,trim:0x1f4e6a,gold:0xefb84f,light:'Atlantic morning',sand:false},
 {city:'Vejer',name:'Dehesa Montenmedio',crew:{top:0x1f2c50,legs:0x5a6578,cap:[0x1f2c50,0xe9e7df],caps:.45,passes:.3},scene:'survey',place:'vejer',real:true,screen:{x:-60,y:-.2,z:-120},like:4,region:'gades',flag:'es',sky:18,murk:.55,sides:[open,{roof:'canvas'},{},open],
  seat:0xeceae2,trim:0x1f3f7e,gold:0xe7b04e,light:'Andalusian sun',sand:false},
 {city:'Barcelona',name:'Real Club de Polo',crew:{top:0x191f38,legs:0xa38f6c,cap:[0x191f38,0x191f38],caps:.45,passes:.35},scene:'survey',place:'barcelona',real:true,footing:[226,215,196],screen:{x:-57,y:-.2,z:-67.5},like:6,region:'pedralbes',flag:'es',sky:1,murk:1.9,sides:[open,{roof:'canopy'},{},{roof:'canopy'}],
  seat:0x2347a0,trim:0x18284a,gold:0xecc15c,light:'Catalan summer',sand:true}
]
