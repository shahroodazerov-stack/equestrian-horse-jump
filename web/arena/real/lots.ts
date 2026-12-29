// The fences a real show brings: plain wings of painted board as the big rings of today have them, one
// set for each firm that pays for a fence, with the name on it, its colour on the poles and a board of the same
// paint under them. A row for a place replaces what fence-style.ts deals out there: the wing with the
// monument of the town, the sculpture, the paints. What hangs in a fence and how high, stays as it was.
//
//   lorries[site]=[{wing:'tomb',body:0x0f5a34,edge:0xf2cf1d,name:'...',poles:[0x0f5a34,0xf2cf1d],lay:117}, ...]
// No drawing here, so that the physics of the poles can ask as well. The wings are drawn in lorry.ts.
import type {Design} from '../fence-style'
import type {French} from '../versailles-fences'
import type {Domaine} from '../chantilly-fences'
import type {Baulois} from '../labaule-fences'
import type {Maas} from '../rotterdam-fences'
import {grass,type Grass} from './lots-grass'
export type Form=
 Grass|     // the ones of the six grass shows, drawn in wings-grass.ts
 French|    // the ones of Versailles, drawn in versailles-fences.ts
 Domaine|   // the ones of Chantilly, drawn in chantilly-fences.ts
 Baulois|   // the ones of La Baule, drawn in labaule-fences.ts
 Maas|      // the ones of Rotterdam, drawn in rotterdam-fences.ts
 WestForm|  // the ones of Wellington, New York, Miami, Mexico City and Rio, drawn in lorry-west.ts
 'tomb'|    // two boards with round heads, one behind the other, an edge in the second colour
 'panel'|   // one square board in a frame
 'gable'|   // a board with a pointed head, the name written up its edge
 'temple'|  // columns under a pediment
 'tower'|   // a tower with battlements
 'curve'|   // a board that swings out to a broad foot
 'arch'|    // a pier of brick with an opening, as it stands beside a wall of arches
 'slats'    // upright slats, the lowest outside
// The tour's own wings and those of Wellington, lorry-west.ts.
export type WestForm=
 'disc'|    // a narrow board under a cap and a broad disc beside it
 'head'|    // two posts, a box with the name over them and a shield
 'fret'|    // one board, sawn in curves and cut through
 'gate'|    // a frame with laths, like a garden gate
 'plank'|   // one deep dark box, the name written up on it
 'shoe'|    // a horseshoe as high as a man in a white board
 'shells'|  // scales of white laths that fall away like a fan
 'medal'|   // a disc over a name board on a trestle
 'sweep'|   // a sail of coloured board in a white frame
 'slab'|    // one broad board with a round head
 'dial'|    // a waisted board with a disc in its middle and a name over and under it
 'agave'|   // two fans of pointed leaves
 'surf'|    // three waves that fall away from the poles
 'fin'|     // a dark box with a quarter of a white disc on it
 'knight'|  // the head and the neck of a horse, sawn out of one board
 'lattice'| // squares within squares, cut through one board
 'letter'|  // N on the left, Y on the right, sawn out and bolted into a white frame
 'house'|   // the front of a brick house in Chelsea with its cornice and what climbs up it
 'cab'      // three yellow cabs, one on top of the other
export type Lot={wing:Form,body:number,edge:number,ink?:number,
 // What the name is painted on where that is not the body, how many sides a pillar has, light and dark the other way round.
 paper?:number,sides?:number,turned?:boolean,
 name:string,mark?:number,face?:0|1|2|3,
 // Colours of the poles from the middle outwards in turn, and how they are divided: 100 and the number of
 // equal fields, or 200 and the number of broad fields with a narrow ring between two of them.
 poles:readonly number[],lay?:number,
 // What is written on the frieze of a temple.
 frieze?:string}
export const lorries:Record<number,readonly Lot[]>={...grass,
 // Rome, 2023 to 2026: the green boards with a yellow edge, the navy ones in a pale frame, the temple fronts
 // of the villa, the aqueduct of brick, white boards with a pointed head, the orange ones.
 4:[
  {wing:'tomb',body:0x0b5a36,edge:0xf0c81e,ink:0xf0c81e,name:'Vivai Sabatini',mark:1,face:1,poles:[0x0b5a36,0xf0c81e],lay:117},
  {wing:'panel',body:0x101d49,edge:0xd9b45a,ink:0xe2c478,name:'Banca Orsatti',mark:2,face:3,poles:[0x101d49,0xe9dcae],lay:209},
  {wing:'temple',body:0xe3d4ad,edge:0xcdbb90,name:'Villa Borghese',frieze:'VILLA·BVRGHESIA',poles:[0xe8dcbc,0xe8dcbc,0xb99a5c],lay:109},
  {wing:'gable',body:0xf4f2ec,edge:0x1a1c1f,ink:0x1a1c1f,name:'Selleria Bonanni',mark:0,face:0,poles:[0xf6f4ee,0x1a1c1f],lay:109},
  {wing:'arch',body:0xb9703a,edge:0x8e4f28,name:'Acquedotto',poles:[0xf3ead6,0xa9542b],lay:111},
  {wing:'tomb',body:0x0b5a36,edge:0xf0c81e,ink:0xf0c81e,name:'Vivai Sabatini',mark:1,face:1,poles:[0xf0c81e,0x0b5a36],lay:109},
  {wing:'curve',body:0xe0691c,edge:0xf7efe0,ink:0xf7efe0,name:'Forno Petrucci',mark:3,face:1,poles:[0xe0691c,0xf7efe0,0x8c2f1d],lay:111},
  {wing:'panel',body:0x101d49,edge:0xd9b45a,ink:0xe2c478,name:'Banca Orsatti',mark:2,face:3,poles:[0xf4efe0,0x101d49],lay:113}],
 // Versailles, the summer of 2024. Every fence was another small piece of France. In the order in which they are jumped here.
 11:[
  {wing:'heart',body:0xf6f5f1,edge:0x5a2a8c,name:'Versailles',poles:[0x5a2a8c,0xe2702c,0xf2ede6],lay:211},
  {wing:'parterre',body:0x169043,edge:0xe6dc6a,name:'Versailles',poles:[0x169043,0xf1efe4],lay:111},
  {wing:'cabins',body:0x6d62b5,edge:0xf4f1ea,name:'Versailles',poles:[0xd9b888,0xf4f1ea],lay:105},
  {wing:'trellis',body:0x6a5646,edge:0x9c948a,name:'Versailles',poles:[0x7a6654,0xb9a58c],lay:203},
  {wing:'triomphe',body:0xc6b79a,edge:0x2a3f86,name:'Versailles',poles:[0x8d8d8a,0xb5b4ae,0xf0eee8],lay:213},
  {wing:'poster',body:0x1a8a34,edge:0xd8261e,name:'Versailles',poles:[0xe2801f,0xf1a63a],lay:107},
  {wing:'kiosk',body:0x1f4d4a,edge:0x2aa3cf,name:'Versailles',poles:[0xf1e3c0,0x2aa3cf],lay:213},
  {wing:'stone',body:0xd9cdb2,edge:0x3a55b8,name:'Versailles',poles:[0xe6d8bd,0x4a56b0],lay:109},
  {wing:'baroque',body:0xe9e1cd,edge:0xc89a3c,name:'Versailles',poles:[0xb99b62,0xe9e1cd],lay:207},
  {wing:'field',body:0x5d4a9a,edge:0xb9a5e2,name:'Versailles',poles:[0x7a62b8,0xe9e4f2],lay:109},
  {wing:'torch',body:0x4fa08c,edge:0xe6b043,name:'Versailles',poles:[0x4fa08c,0xd9e4dc],lay:211},
  {wing:'balloon',body:0x2f78b4,edge:0xe6b63a,name:'Versailles',poles:[0xe6b63a,0x2f78b4],lay:107},
  {wing:'sweets',body:0xe8579a,edge:0xf3b6cf,name:'Versailles',poles:[0xe8579a,0xf8d5e2],lay:109},
  {wing:'oval',body:0xf5f4ef,edge:0x1c3f94,name:'Versailles',poles:[0x1c3f94,0xe6c869,0xf5f4ef],lay:213},
  {wing:'cards',body:0xc4211d,edge:0x16181b,name:'Versailles',poles:[0xc4211d,0xf5f3ec],lay:109}],
 // Chantilly, 2022 to 2026, after the photographs of the show. The three parts of the treble are the timber frames.
 12:[
  {wing:'post',body:0xb01f2e,edge:0xf5f5f2,name:'Chantilly',poles:[0xf5f5f2,0xb01f2e],lay:109},
  {wing:'discs',body:0xf5f5f2,edge:0x5d6467,name:'Chantilly',poles:[0x5d6467,0xf5f5f2],lay:107},
  {wing:'rosette',body:0x18284e,edge:0xdcc9a2,name:'Chantilly',poles:[0x18284e,0xf3efe4],lay:211},
  {wing:'boards',body:0x1c78ae,edge:0xee7a26,name:'Chantilly',poles:[0x3f9fd0,0xf3efe4],lay:109},
  {wing:'ladder',body:0xd08a35,edge:0xf3ead6,name:'Chantilly',poles:[0xd8923c,0xf5f1e6],lay:107},
  {wing:'pillar',body:0x17181c,edge:0x9ad7d0,name:'Chantilly',poles:[0x7fccc4,0xf5f5f2],lay:111},
  {wing:'ecurie',body:0x46618a,edge:0xd9c69c,name:'Chantilly',poles:[0x46618a,0xe9dcba],lay:109},
  {wing:'glow',body:0xd9541c,edge:0xf39a34,name:'Chantilly',poles:[0xe06a1e,0x3a4148],lay:205},
  {wing:'dancers',body:0x1f5fa8,edge:0xf2f1ec,name:'Chantilly',poles:[0x1f5fa8,0xf5f5f2],lay:113},
  {wing:'planks',body:0x8a4a2a,edge:0xefe2c8,name:'Chantilly',poles:[0x8a4a2a,0xefe2c8],lay:107},
  {wing:'carved',body:0x14382c,edge:0x35a79c,name:'Chantilly',poles:[0x14382c,0x8fcfc4],lay:209},
  {wing:'mare',body:0xf5f5f2,edge:0xc22430,name:'Chantilly',poles:[0xf5f5f2,0xc22430],lay:111},
  {wing:'monogram',body:0x5b3a24,edge:0xe9dcc4,name:'Chantilly',poles:[0xe9dcc4,0x5b3a24],lay:209},
  {wing:'discs',body:0xf5f5f2,edge:0x5d6467,name:'Chantilly',poles:[0xf5f5f2,0x5d6467],lay:109},
  {wing:'rosette',body:0x18284e,edge:0xdcc9a2,name:'Chantilly',poles:[0xf3efe4,0x18284e],lay:109}],
 // La Baule, 2022 to 2026, after the photographs of the show. The three parts of the treble are the green boards.
 13:[
  {wing:'wicket',body:0xf5f5f1,edge:0xc22c33,name:'La Baule',poles:[0xc22c33,0xf5f5f1],lay:109},
  {wing:'blade',body:0xf5f5f1,edge:0xc8202a,name:'La Baule',poles:[0xc8202a,0xf5f5f1,0x17191d],lay:209},
  {wing:'roundel',body:0xf5f5f1,edge:0xb08d45,name:'La Baule',poles:[0xf5f5f1,0xb08d45],lay:213},
  {wing:'trestles',body:0x1d4b3b,edge:0x1d4b3b,name:'La Baule',poles:[0x1d4b3b,0xe8e4d6],lay:107},
  {wing:'plinth',body:0xc6cac9,edge:0x24509a,name:'La Baule',poles:[0xf5f5f1,0xc22c33,0xf5f5f1,0x24509a],lay:111},
  {wing:'boat',body:0xf0c02a,edge:0x1f62b8,name:'La Baule',poles:[0x1f62b8,0xf0c02a,0xf5f5f1,0xd6332b],lay:109},
  {wing:'keel',body:0xf5f5f1,edge:0x2a86c8,name:'La Baule',poles:[0x2a86c8,0xf5f5f1,0xf2c935],lay:109},
  {wing:'loops',body:0xf5f5f1,edge:0x6b35b5,name:'La Baule',poles:[0x6b35b5,0xf5f5f1],lay:211},
  {wing:'louvre',body:0xf5f5f1,edge:0x1d2c57,name:'La Baule',poles:[0xf5f5f1,0x24509a],lay:209},
  {wing:'lozenge',body:0x16233f,edge:0xf4f4f0,name:'La Baule',poles:[0x16233f,0xf4f4f0],lay:109},
  {wing:'hut',body:0x5a3a28,edge:0x1d4b3b,name:'La Baule',poles:[0x6b4630,0x6b4630,0xb9a98c],lay:205},
  {wing:'keel',body:0xf5f5f1,edge:0x2c9f86,name:'La Baule',poles:[0x2c9f86,0xf2c935],lay:107},
  {wing:'beacon',body:0x1c3f66,edge:0x35c3c0,name:'La Baule',poles:[0x35c3c0,0xf5f5f1,0x1c3f66],lay:109},
  {wing:'clockface',body:0x12161f,edge:0xf5f5f1,name:'La Baule',poles:[0xf5f5f1,0x12161f,0xf2c935],lay:113},
  {wing:'sailcloth',body:0xa8202b,edge:0xf4f2ee,name:'La Baule',poles:[0xa8202b,0xf4f2ee],lay:109},
  {wing:'stake',body:0x7a3a2b,edge:0xe9e0d0,name:'La Baule',poles:[0x7a3a2b,0xe9e0d0],lay:107}],
 // Rotterdam, 2019 to 2026. The green pales of the show open and close the course, the timekeeper has a third of the rest.
 17:[
  {wing:'pales',body:0x1f4a42,edge:0xf3f4f2,name:'Rotterdam',poles:[0x1f4a42,0xf1f0dc],lay:103},
  {wing:'tulip',body:0xf5f5f1,edge:0xe9a22b,name:'Rotterdam',poles:[0xe8c53a,0xb05a9a,0xe8c53a,0xe07f2a],lay:105},
  {wing:'bracket',body:0xee7a22,edge:0xf5f5f1,name:'Rotterdam',poles:[0xee7a22,0xf5f5f1],lay:205},
  {wing:'boxes',body:0x14233f,edge:0xf5f5f1,name:'Rotterdam',poles:[0xf5f5f1,0x1b1d20],lay:203},
  {wing:'watch',body:0x142a4a,edge:0xf3f4f2,name:'Rotterdam',poles:[0xf5f5f1,0x142a4a],lay:207},
  {wing:'column',body:0x0d6a4a,edge:0xe9d83a,name:'Rotterdam',poles:[0xf3f4ee,0x0d6a4a,0xe9d83a],lay:213},
  {wing:'comb',body:0xc4202b,edge:0xf5f5f1,name:'Rotterdam',poles:[0xf5f5f1,0xf5f5f1,0xc4202b],lay:203},
  {wing:'pylon',body:0xf4f5f3,edge:0x4e86a8,name:'Rotterdam',poles:[0x4e9ac8,0xf4f5f3],lay:109},
  {wing:'dialboard',body:0x142a4a,edge:0xf3f4f2,name:'Rotterdam',poles:[0x142a4a,0xf5f5f1],lay:209},
  {wing:'placard',body:0xee7a22,edge:0x142a4a,name:'Rotterdam',poles:[0xee7a22,0x142a4a],lay:111},
  {wing:'sluice',body:0x21409a,edge:0xf5f5f1,name:'Rotterdam',poles:[0x21409a,0xf5f5f1],lay:109},
  {wing:'hoop',body:0x47566a,edge:0xf5f5f1,name:'Rotterdam',poles:[0x142a4a,0xf5f5f1],lay:205},
  {wing:'pales',body:0x1f4a42,edge:0xf3f4f2,name:'Rotterdam',poles:[0x1f4a42,0x1f4a42,0xf1f0dc],lay:203},
  {wing:'dialboard',body:0x142a4a,edge:0xf3f4f2,name:'Rotterdam',poles:[0x142a4a,0xf5f5f1],lay:207}],
 // Wellington, the winters of 2024 to 2026: the narrow green boards with a yellow edge that stand at the last fence, the dark
 // boxes, the white scales, the blue sail, the round heads in white and the green sun.
 19:[
  {wing:'shells',body:0xf4f4f1,edge:0xf4f4f1,ink:0x2f7fc0,name:'Sandridge Hay Co.',poles:[0xf4f4f1,0x2f7fc0],lay:113},
  {wing:'plank',body:0x23272f,edge:0x3a3f49,ink:0xf2f3f4,name:'PIERSON & LYLE',face:0,poles:[0xf2f2ef,0xc9ccd0],lay:103},
  {wing:'slab',body:0xf5f5f2,edge:0xd9dcdc,ink:0x2b5aa6,name:'Dr. Ruth Feldman',mark:4,face:2,poles:[0xf5f5f2,0x2b5aa6,0x14181c],lay:111},
  {wing:'sweep',body:0x1f83c4,edge:0xf4f5f4,ink:0xf4f5f4,name:'Loxahatchee Marine',face:2,poles:[0x2a8dcb,0xf6f6f3],lay:117},
  {wing:'medal',body:0x12a24a,edge:0xf5f6f3,ink:0xf5f6f3,name:'Okeechobee Feed',face:3,poles:[0xf5f6f3,0x18a34c],lay:211},
  {wing:'tomb',body:0x0a5a43,edge:0xe8cf1a,ink:0xe8cf1a,name:'WELLINGTON',mark:6,face:1,poles:[0x0a5a43,0xe8cf1a],lay:117},
  {wing:'panel',body:0xe4674c,edge:0xe9ded2,ink:0xf8efe6,name:'Sunny’s Diner',mark:3,face:3,poles:[0xf4efe6,0xe4674c],lay:109},
  {wing:'shoe',body:0xf4f4f0,edge:0xb4b3ab,ink:0x23272f,name:'WELLINGTON',face:0,poles:[0xf4f4f0,0x17191c,0xf4f4f0,0x9c9ea0],lay:109}],
 // New York, 2019 and 2022: what the tour had brought over in its containers.
 21:[
  {wing:'disc',body:0x17233f,edge:0xf3f4f3,ink:0xf3f4f3,name:'Holloway & Stern',mark:2,face:1,poles:[0xf4f4f1,0x17233f],lay:209},
  {wing:'head',body:0xf5f5f3,edge:0xd8263a,ink:0xd8263a,name:'NEW YORK',face:0,poles:[0xf5f5f3,0xd8263a],lay:113},
  {wing:'fret',body:0x74c9bd,edge:0x74c9bd,ink:0xf6f7f4,name:'Buttermilk Ferry Co.',poles:[0xf4f3ee,0x1c1e21,0x74c9bd],lay:211},
  {wing:'house',body:0x8a4433,edge:0x23262b,ink:0xf3efe6,name:'Schaefer & Wong',poles:[0xf4f4f0,0x4f8f3c,0x1f3d2a],lay:209},
  {wing:'gate',body:0xe52a86,edge:0xe52a86,ink:0xf7f3ee,name:'Tompkins Stables',poles:[0xf5f4f0,0xe52a86],lay:113},
  {wing:'letter',body:0x3b3e42,edge:0xf3f4f2,ink:0x2e3134,name:'GOVERNORS ISLAND',face:0,poles:[0xf4f4f1,0xe4e6e5],lay:103},
  {wing:'plank',body:0x1b1d21,edge:0x33363c,ink:0xe9e4d6,name:'DELUCA IRON WORKS',face:0,poles:[0x1b1d21,0xf3f3f0],lay:111},
  {wing:'cab',body:0xf2c21a,edge:0x1d1f22,ink:0x1d1f22,name:'Buttermilk Ferry Co.',poles:[0xf2c21a,0xf6f3e4],lay:109}],
 // Miami Beach, 2024 and 2026: the white boards with a dial, leaves in green and gold, a sawn board in turquoise and one in
 // pink, blue waves, the dark boxes with a white fin, white heads of horses, laths in black with silver poles.
 20:[
  {wing:'dial',body:0x17233f,edge:0xf4f5f4,ink:0xf4f5f4,name:'Holloway & Stern',mark:2,face:1,poles:[0xf4f4f1,0x17233f],lay:209},
  {wing:'agave',body:0x1c8a50,edge:0xd5bd63,name:'Alvarez Tile & Stone',poles:[0x1f9150,0xe6dfae],lay:105},
  {wing:'surf',body:0x1f8fd2,edge:0xf2f6f7,ink:0xf2f6f7,name:'Captain Ray’s',poles:[0x2a97d6,0xf4f6f5],lay:111},
  {wing:'fin',body:0x1b2438,edge:0xf4f5f4,ink:0xf4f5f4,name:'Pelican Watch Co.',mark:0,face:1,poles:[0x1b2438,0xf4f4f1],lay:211},
  {wing:'fret',body:0x33b3ae,edge:0x33b3ae,ink:0xf6f7f4,name:'Marisol Café',poles:[0xf4f4f0,0x33b3ae],lay:113},
  {wing:'slats',body:0x24262b,edge:0xaab0b4,name:'Hialeah Feed',poles:[0x24262b,0xc9cdcf],lay:107},
  {wing:'knight',body:0xf4f5f3,edge:0x1f3f86,ink:0x1f3f86,name:'MIAMI BEACH',face:0,poles:[0xf4f4f1,0x1f3f86],lay:209},
  {wing:'lattice',body:0xd8318f,edge:0xd8318f,ink:0xf7f3ee,name:'Marisol Café',poles:[0xf5f4f0,0xd8318f],lay:113}],
 // Mexico City, April 2026: navy posts with a name board on each, black squares with a disc, blue and white leaves of agave, a sawn
 // board in turquoise and one in yellow, the red box of the bakery, laths in green, a dark box in a frame of raw timber.
 22:[
  {wing:'head',body:0x1c2f7a,edge:0xf4f5f4,ink:0xf4f5f4,name:'CASA VILLASEÑOR',face:1,poles:[0xf4f4f1,0x1c2f7a],lay:211},
  {wing:'disc',body:0x17181b,edge:0xe9eae8,ink:0xf1efe9,name:'Talabartería Ordóñez',face:0,poles:[0x17181b,0xe9e9e4],lay:113},
  {wing:'agave',body:0x2a7fc0,edge:0xf2f4f3,name:'Forrajes del Ajusco',poles:[0xf4f4f0,0x2a7fc0],lay:109},
  {wing:'panel',body:0xcf2433,edge:0xf6f3ee,ink:0xf8f4ee,name:'La Esperanza',face:3,poles:[0xcf2433,0xf6f4ef],lay:117},
  {wing:'fret',body:0x25a9a4,edge:0x25a9a4,ink:0xf6f7f4,name:'Forrajes del Ajusco',poles:[0xf4f4f0,0x25a9a4],lay:113},
  {wing:'dial',body:0xf0bf1f,edge:0x17181b,ink:0x17181b,name:'Barragán',mark:5,face:1,poles:[0xf0bf1f,0x17181b],lay:209},
  {wing:'slats',body:0x1f6b46,edge:0xf3f3f0,name:'Forrajes del Ajusco',poles:[0x1f6b46,0xf3f3f0],lay:111},
  {wing:'plank',body:0x1b1c20,edge:0xa8733f,ink:0xe9c46b,name:'TALABARTERÍA ORDÓÑEZ',face:0,poles:[0x1b1c20,0xd9b25f],lay:107}],
 // Rio de Janeiro, shows of 2024 and 2025 in the eastern ring: round arches in blue filled with white laths, black boxes with cream
 // lettering, the green heads of the federation, white boards with a blue sail, a dial in navy, red heads that have been there for years.
 23:[
  {wing:'lattice',body:0x24479c,edge:0xf4f5f3,ink:0xf4f5f3,name:'Hípica',poles:[0xf4f4f0,0x24479c],lay:211},
  {wing:'plank',body:0x17181a,edge:0x2b2d30,ink:0xe9dd8f,name:'SELARIA MEIRELLES',face:0,poles:[0xe9dd8f,0x17181a],lay:109},
  {wing:'head',body:0x0f6b4b,edge:0xf3f5f1,ink:0xf3f5f1,name:'RIO DE JANEIRO',face:1,poles:[0xf4f4f0,0x0f6b4b],lay:209},
  {wing:'sweep',body:0x2f7fc4,edge:0xf4f5f4,ink:0xf4f5f4,name:'Barcos da Lagoa',face:2,poles:[0xf3cf2f,0x2b7fc4],lay:113},
  {wing:'dial',body:0x1c2a50,edge:0xf4f5f4,ink:0xf4f5f4,name:'Rações Boa Vista',mark:3,face:1,poles:[0xf4f4f0,0x1c2a50],lay:111},
  {wing:'knight',body:0xa8202b,edge:0xf4f2ec,ink:0xf4f2ec,name:'Pista Roberto Marinho',face:0,poles:[0xf4f4f0,0xb8242f],lay:117},
  {wing:'fret',body:0x0f8f86,edge:0x0f8f86,ink:0xf6f7f4,name:'Padaria do Jardim',poles:[0xf4f4f0,0x0f8f86],lay:113},
  {wing:'slats',body:0xf1f1ec,edge:0x24479c,name:'Rações Boa Vista',poles:[0x24479c,0xf4f4f0],lay:107}]
}
export const lotOf=(d:Design):Lot|undefined=>{const l=lorries[d.site];return l?.[(d.num??1)-1<0?0:((d.num??1)-1)%l.length]}
// How its poles are divided, for pole() in web/poles.ts.
export const layOf=(d:Design)=>{const n=lotOf(d)?.lay;return n===undefined?undefined:-n}
export const lotPole=(l:Lot,a:number,turn:boolean)=>{const k=Math.abs(a-4)+(turn?1:0),p=l.poles;return p.length>2&&!turn&&k===0?p[2]:p[k%2]}
// Body, what is light beside it, and the edge.
export const lotTones=(l:Lot):[number,number,number]=>[l.body,l.poles.find(c=>(c&255)+(c>>8&255)+(c>>16)>500)??0xf6f1e2,l.edge]
// Two fences of one house need not have the same paint: every pair of colours has a cell of its own on the sheet of names, as far as
// its eight cells go. Nothing is written where the ink is the paint of the board: a clean patch on a board with mud on it is no name.
const own=new Set([11,12,13,17]),colours=(l:Lot)=>[l.paper??l.body,l.ink??l.edge] as const,named=new Map<Lot,string>()
export const unwritten=(l:Lot)=>colours(l)[0]===colours(l)[1]
for(const [site,list] of Object.entries(lorries)){
 if(own.has(+site))continue
 const cells=new Set<string>(),key=(l:Lot)=>l.name+' '+colours(l).map(c=>c.toString(16)).join(' '),first=new Map<string,string>()
 for(const l of list)if(!first.has(l.name)){const l_=list.find(o=>o.name===l.name&&!unwritten(o))??l;first.set(l.name,key(l_));cells.add(key(l_))}
 for(const l of list){if(!unwritten(l)&&cells.size<8)cells.add(key(l));named.set(l,cells.has(key(l))?key(l):first.get(l.name)!)}
}
export const nameOf=(l:Lot)=>named.get(l)??l.name
