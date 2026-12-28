// The fences a real show brings: plain wings of painted board as the big rings of today have them, one
// set for each firm that pays for a fence, with the name on it, its colour on the poles and a board of the same
// paint under them. A row for a place replaces what fence-style.ts deals out there: the wing with the
// monument of the town, the sculpture, the paints. What hangs in a fence and how high, stays as it was.
//
//   lorries[site]=[{wing:'tomb',body:0x0f5a34,edge:0xf2cf1d,name:'...',poles:[0x0f5a34,0xf2cf1d],lay:117}, ...]
// No drawing here, so that the physics of the poles can ask as well. The wings are drawn in lorry.ts.
import type {Design} from '../fence-style'
import {grass,type Grass} from './lots-grass'
export type Form=Grass|
 'tomb'|    // two boards with round heads, one behind the other, an edge in the second colour
 'panel'|   // one square board in a frame
 'gable'|   // a board with a pointed head, the name written up its edge
 'temple'|  // columns under a pediment
 'tower'|   // a tower with battlements
 'curve'|   // a board that swings out to a broad foot
 'arch'|    // a pier of brick with an opening, as it stands beside a wall of arches
 'slats'    // upright slats, the lowest outside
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
  {wing:'panel',body:0x101d49,edge:0xd9b45a,ink:0xe2c478,name:'Banca Orsatti',mark:2,face:3,poles:[0xf4efe0,0x101d49],lay:113}]
}
export const lotOf=(d:Design):Lot|undefined=>{const l=lorries[d.site];return l?.[(d.num??1)-1<0?0:((d.num??1)-1)%l.length]}
// How its poles are divided, for pole() in web/poles.ts.
export const layOf=(d:Design)=>{const n=lotOf(d)?.lay;return n===undefined?undefined:-n}
export const lotPole=(l:Lot,a:number,turn:boolean)=>{const k=Math.abs(a-4)+(turn?1:0),p=l.poles;return p.length>2&&!turn&&k===0?p[2]:p[k%2]}
// Body, what is light beside it, and the edge.
export const lotTones=(l:Lot):[number,number,number]=>[l.body,l.poles.find(c=>(c&255)+(c>>8&255)+(c>>16)>500)??0xf6f1e2,l.edge]
