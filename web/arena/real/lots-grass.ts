// What the lorries of the six grass shows bring: Aachen, Calgary, Dublin, Hickstead, Hamburg and St. Gallen, from
// photographs of their Grand Prix since 2021. The form and the colours are those of the real fences; the firms on
// them are ours. See lots.ts for how a row is read, wings-grass.ts for the drawing.
import type {Lot} from './lots'
export type Grass=
 'disc'|    // a board with a waist, the name above and below and a round plate between
 'coin'|    // a drum on its edge
 'blocks'|  // three square pillars with a cap of another colour
 'mono'|    // one flat pillar, the name written up it, a lower one beside it
 'cutout'|  // a board sawn out until only struts are left
 'hoops'|   // three hoops of tube, each lower than the one before
 'fanlight'|// a lattice with a round head
 'rings'|   // hoops stacked like a net
 'rungs'|   // the plain white wing that every stable has
 'picket'|  // a white garden fence
 'turret'|  // painted blocks under a roof of shingles
 'trellis'| // a white lattice with a cloth hung on it
 'cubes'|   // two boxes on top of each other
 'bricks'|  // the red wall with white joints
 'booth'|   // the green telephone box
 'whorl'|   // a ring of stone with three turns of gold in it
 'splay'|   // a board on a broad foot
 'loco'|    // the front of a diesel
 'drum'|    // a round pillar
 'hung'|    // white boards with a sign hung before them
 'pier'|    // brick and a slab of stone
 'fan'|     // a quarter of a wheel in oak with marigolds on its rim
 'rock'|    // boulders of plaster
 'trestle'  // beams of ochre
const green=0x0b5636,gold=0xf0c81e,navy=0x14234a,white=0xf5f4ef
export const grass:Record<number,readonly Lot[]>={
 1:[
  {wing:'tomb',body:green,edge:gold,ink:gold,name:'ARNSBECK',mark:1,face:3,poles:[green,gold,white],lay:113},
  {wing:'hoops',body:white,edge:white,name:'CHIO',poles:[white,0x2f7d4a],lay:109},
  {wing:'panel',body:0x1c3f95,edge:white,ink:white,name:'WURM & INDE BANK',mark:0,face:2,poles:[0x1c3f95,white],lay:109},
  {wing:'fan',body:0xb47a3c,edge:0x7d4c22,ink:0xf2e6c8,paper:0x5e3818,name:'Soers',face:1,poles:[gold,gold,0x7d4c22],lay:209},
  {wing:'mono',body:0x121417,edge:0xb9bdc0,ink:0xe9eaea,name:'AUTOHAUS KRAPOLL',mark:4,face:2,poles:[0x121417,white],lay:111},
  {wing:'cutout',body:0x57b946,edge:0x2f7d33,ink:0xffffff,paper:0x2f7d33,name:'Soers',face:1,poles:[0x57b946,white],lay:109},
  {wing:'tomb',body:green,edge:gold,ink:gold,name:'ARNSBECK',mark:1,face:3,poles:[gold,green],lay:109},
  {wing:'panel',body:0xc3141f,edge:white,ink:white,name:'PRINTEN KLINKENS',mark:1,face:2,poles:[0xc3141f,white],lay:211},
  {wing:'disc',body:0x14306e,edge:white,ink:white,name:'WESTSTADT NETZ',mark:2,face:2,poles:[white,0x14306e],lay:113}],
 2:[
  {wing:'tomb',body:green,edge:gold,ink:gold,name:'ARNSBECK',mark:1,face:3,poles:[green,gold,white],lay:113},
  {wing:'loco',body:0xc51230,edge:0x17181b,ink:white,name:'STRATHLINE',face:2,poles:[0xc51230,white],lay:109},
  {wing:'hung',body:0x1a4fb0,edge:white,ink:0xf3c61c,name:'MIDNAPORE TRUST',mark:2,face:3,poles:[white,0x1a4fb0],lay:211},
  {wing:'pier',body:0x9a5a42,edge:0xcfc8ba,name:'Spruce Meadows',poles:[white,0x9a1f2b],lay:109},
  {wing:'panel',body:0x24549f,edge:0xd7dadb,ink:white,name:'TURNER VALLEY TOOL',mark:3,face:2,poles:[0x24549f,0xe08a1e,white],lay:111},
  {wing:'rungs',body:white,edge:0xb01c2c,name:'Spruce Meadows',poles:[0xb01c2c,white],lay:105},
  {wing:'drum',body:0x1c2946,edge:0xb8bcbf,ink:0xf2b81c,name:'DE WINTON DRILLING',mark:0,face:2,poles:[white,gold],lay:213},
  {wing:'blocks',body:0xc51230,edge:0xc51230,ink:white,name:'STRATHLINE',face:2,poles:[white,0xc51230],lay:109},
  {wing:'tomb',body:green,edge:gold,ink:gold,name:'ARNSBECK',mark:1,face:3,poles:[gold,green],lay:109}],
 3:[
  {wing:'tomb',body:green,edge:gold,ink:gold,name:'ARNSBECK',mark:1,face:3,poles:[gold,green],lay:113},
  {wing:'whorl',body:0xa9aaa4,edge:0xc79a3c,name:'RDS',poles:[white,0xc79a3c,0x8f9293],lay:209},
  {wing:'booth',body:0x0f4a33,edge:0xece8da,paper:0xf0eee4,ink:0x15241d,name:'TELEFÓN',face:1,poles:[gold,0x0f4a33],lay:109},
  {wing:'disc',body:0x17233f,edge:white,ink:white,name:'RATHMORE',mark:4,face:3,poles:[white,0x17233f],lay:213},
  {wing:'bricks',body:0xc4261d,edge:white,ink:white,paper:0x1c4a33,name:'Tullow Feeds',face:1,poles:[white,0xc4261d],lay:109},
  {wing:'splay',body:0x8fbfe0,edge:0x1d3f86,ink:0x1d3f86,name:'KILCOOLE HOUSE',mark:2,face:1,poles:[white,0x4f8fc4],lay:111},
  {wing:'rungs',body:white,edge:0x0f4a33,name:'RDS',poles:[0xd9a64a,white],lay:113},
  {wing:'blocks',body:0x1d2f55,edge:white,ink:0x1d2f55,paper:white,name:'BRANNIGAN’S 1871',face:3,poles:[white,0x1d2f55],lay:211}],
 10:[
  {wing:'turret',body:0x5b6166,edge:0xc9a24a,ink:0xa8342b,name:'HICKSTEAD',paper:0xb0202c,face:2,poles:[white,0x5b6166],lay:109},
  {wing:'cubes',body:0x47277f,edge:0x35a4d8,ink:white,name:'HARROWAY',mark:3,face:3,poles:[white,0x47277f,0x35a4d8],lay:213},
  {wing:'picket',body:white,edge:white,name:'Weald & Downland',poles:[0x9d1d2a,white],lay:109},
  {wing:'turret',body:0xe0ad3a,edge:0xf4ead0,ink:0xb0303a,name:'HICKSTEAD',paper:0xb0202c,sides:8,face:2,poles:[0xb0202c,white],lay:107},
  {wing:'disc',body:0x14234a,edge:white,ink:white,name:'HOLLET',mark:4,face:3,turned:true,poles:[white,0x14234a],lay:213},
  {wing:'trellis',body:0xf1ecda,edge:0x191a1c,ink:0xf1ecda,paper:0x191a1c,name:'J. PELLING, SADDLERS',mark:1,face:3,poles:[white,0xf1ecda],lay:105},
  {wing:'turret',body:0x2c4a35,edge:0xd9cb96,ink:0xa8342b,name:'Ouse Valley',face:1,poles:[white,0x2c4a35],lay:109},
  {wing:'rungs',body:0xa89a86,edge:0xa89a86,name:'Weald & Downland',poles:[0xf1c94e,white],lay:109}],
 14:[
  {wing:'coin',body:0x152a52,edge:0xe9edf0,ink:0x152a52,name:'Halden',mark:4,face:3,poles:[white,0x152a52],lay:213},
  {wing:'fanlight',body:0xcfe3c4,edge:0xcfe3c4,name:'DERBY-PARK',poles:[white,0x2f8a4a],lay:213},
  {wing:'trestle',body:0xc07c2c,edge:0x7c4a1a,name:'DERBY-PARK',poles:[0x3a2c22,0xb99a68],lay:109},
  {wing:'disc',body:0x14234a,edge:white,ink:white,name:'Halden',mark:4,face:3,poles:[white,0x14234a],lay:211},
  {wing:'mono',body:0x1b2f6e,edge:0x1b2f6e,ink:white,name:'Büsing & Sohn',face:3,poles:[white,0x1b2f6e],lay:109},
  {wing:'rungs',body:white,edge:0xb3202b,name:'DERBY-PARK',poles:[white,0xb3202b],lay:213},
  {wing:'rock',body:0x8b9298,edge:0x6a7076,name:'DERBY-PARK',poles:[white,0x6a7076],lay:109},
  {wing:'panel',body:0x2c9bd6,edge:white,ink:white,name:'Alster Privatbank',mark:0,face:2,poles:[0x2c9bd6,white],lay:109},
  {wing:'picket',body:white,edge:white,name:'DERBY-PARK',poles:[white,0x2f6a44],lay:109}],
 16:[
  {wing:'disc',body:0x1a2740,edge:white,ink:white,name:'Steinachbank',mark:4,face:3,poles:[white,0x1a2740],lay:213},
  {wing:'cutout',body:0xe24a17,edge:0x17181a,ink:white,name:'Gründenmoos',face:1,poles:[white,0xe24a17,0x1c1d1f],lay:111},
  {wing:'blocks',body:0x18339a,edge:0xf1f2ee,ink:0x18339a,paper:0xf1f2ee,name:'Loher Logistik',face:0,poles:[0x18339a,white,0xc8332b],lay:215},
  {wing:'mono',body:0xf4f5f1,edge:0x3aa648,ink:0x1c1e1c,name:'stallundweide',mark:3,face:0,poles:[white,0x3aa648],lay:109},
  {wing:'fanlight',body:white,edge:white,name:'Gründenmoos',poles:[white,0x9aa2a8],lay:109},
  {wing:'mono',body:0x17191a,edge:0xb8cf2a,ink:0xf2f3ee,name:'Brägger Holzbau',face:3,poles:[0xb8cf2a,0x17191a],lay:109},
  {wing:'rings',body:0xf0bd1a,edge:0xf0bd1a,name:'Gründenmoos',poles:[0xf0bd1a,white],lay:105},
  {wing:'slats',body:0x2fa5a8,edge:0x2fa5a8,name:'Mühlegg Textil',poles:[white,0x2fa5a8],lay:109},
  {wing:'disc',body:0x1a2740,edge:white,ink:white,name:'Steinachbank',mark:4,face:3,turned:true,poles:[0x1a2740,white],lay:211}]
}
