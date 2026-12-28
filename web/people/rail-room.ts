// Behind the rail of a ring that is built as it really is stands what stands there: seats down to the rail, a bank
// of lawn, planting, benches. So somebody who works or stops there has no straight lane, but stretches of one. They were
// measured in the finished places, and tests/people/crowd-rail.test.ts looks after them.
import {flank,type Floor} from '../../content/small'

// From where to where down the side, and how near to the rail and how far from it somebody may stand there, in metres.
type Stretch=readonly [from:number,to:number,near:number,far:number]
const room:Record<number,readonly [left:readonly Stretch[],right:readonly Stretch[]]>={
 // Aachen: the frame of the stands comes to the rail where the bow begins.
 1:[[[-40.5,57,.36,2.8]],[[-39.5,57,.36,2.8]]],
 // Calgary: the seats of the grandstand on the right begin a step behind the rail, the bank of lawn on the left right at it.
 2:[[[-69.6,-66.6,.72,1.9],[-49.6,-40.6,.72,1.9],[38.9,42.4,.72,1.9]],[[-92.6,-29.6,.72,2],[-27.6,35.4,.72,.72],[37.4,44.4,.72,2]]],
 // Dublin: hydrangeas and box behind the rail before the stands, and the walk behind them.
 3:[[[-134,23,1.96,2.2],[24,31,1.96,2]],[[-129,-119,.72,2.2],[20,56,.72,2.2]]],
 // Hickstead: the boxes stand nearer on the right.
 10:[[[-98,17,1.24,1.96]],[[-83,-73,.72,1.6],[-66,-44,1.24,1.5],[-36,-27,.72,1.5],[25,33,.72,1.6]]],
 // Hamburg: benches along the whole left side, with the walk behind them.
 14:[[[-79,54,1.98,2.8]],[[-70,49,.72,2.8]]],
 // Wellington: the ledge of the clubs is as deep as an arm behind the boards.
 19:[[[-43,38,1.02,2.8],[38,53,1.02,1.9]],[[-41,53,1.02,2.8]]],
 // Miami Beach: the tables of the tent begin right at the rail, so whoever stops does it on the beach or beyond the tent.
 20:[[[-60,-45,.4,2.8]],[[-22,59,1.02,2.8]]],
 // New York: tables along the pavilion on the right, a row of planters behind the rail of the lawn.
 21:[[[-59,-45,.4,2.8],[-43,-25,.4,2.8],[-23,59,.62,.98]],[[-57,-47,.4,2.8],[-23,59,.72,.9]]],
 // Mexico City: benches and flag poles before the tiled stand, the posts of the boxes across from it.
 22:[[[-60,59,1.42,2.8]],[[-32.6,-16.6,.42,.58],[-9.4,6.6,.42,.58],[7.9,46.8,.42,.58],[49,59,.72,2.8]]],
 // Rio: a hedge in planters before the terrace, the wall of the white house on the right.
 23:[[[-25,-13,.72,2.2],[-12.6,-9.4,1.42,2.8]],[[-20,-5,.72,1.9],[-4.4,42,.86,2.4],[45,57,.72,2]]]
}
// The places that have such a list.
export const roomed=(site:number)=>site in room
// The strip that is free at one place, from and to in metres behind the rail, or nothing where the list doesn't say.
export const railStrip=(site:number,side:number,z:number)=>{const s=room[site]?.[side<0?0:1].find(([from,to])=>z>=from&&z<=to);return s&&[s[2],s[3]] as const}
// Where somebody stands who wants to be `d` metres behind the rail there, or nothing where he can't. `free` is how much room
// he needs beside him down the rail, `deep` how much towards it and away from it.
export function railSpot(site:number|undefined,f:Floor,side:number,z:number,d:number,free=0,deep=0):number|undefined{
 const list=room[site??-1]?.[side<0?0:1];if(!list)return flank(f,side,z,d)
 const s=list.find(([from,to,near,far])=>z-free>=from&&z+free<=to&&far-near>=2*deep);return s&&flank(f,side,z,Math.max(s[2]+deep,Math.min(s[3]-deep,d)))
}
