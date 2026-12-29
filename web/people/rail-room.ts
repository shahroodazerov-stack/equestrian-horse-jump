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
 // Rome: the clipped hedges stand a good step behind the rail on both sides.
 4:[[[-60,44,.55,1.18]],[[-60,44,.46,1.12]]],
 // Monaco: between the rail and the frame of the stands is just room for one.
 6:[[[-6,20,.82,.88],[22,58,.82,1.6]],[[-10,59,.93,1.06]]],
 // Doha: the lamps on their feet and the tables on the right.
 7:[[[-58,-48,.42,2.8],[-42,-12,.42,2.8],[-8,6,.42,2.8],[20,59,.42,2.8]],[[-58,-48,.42,2.8],[-45,41,.42,.76],[45,59,.42,2.8]]],
 // Geneva: boxes right at the boards on the left, a walk on the right.
 8:[[],[[-21,56,.42,1.08]]],
 // London: a hedge along the rail before the seats, and on the right the tower with its sign and the gate.
 9:[[[-58,-19,.42,2.8],[-17.6,11.4,.86,1.86],[14.4,45,.86,1.86]],[[-58,-19,.42,2.8],[-15.6,2.8,1.04,2.5],[30.4,33.6,1.04,2.8],[38.4,45,1.04,2.8]]],
 // Hickstead: the boxes stand nearer on the right.
 10:[[[-98,17,1.24,1.96]],[[-83,-73,.72,1.6],[-66,-44,1.24,1.5],[-36,-28,.72,1.5],[29.6,33,.72,1.6]]],
 // La Baule: planting along both sides, the walk behind it.
 13:[[[-44,-31.4,1.62,2.3],[-5,3,.5,2.8],[5,49,.92,2]],[[-60,53,1.86,2.8]]],
 // Hamburg: benches along the whole left side, with the walk behind them.
 14:[[[-79,54,1.98,2.8]],[[-70,49,.72,2.8]]],
 // Stockholm: green cloth between the rail and the seats, with the cameras' stands on it and the cars at the bow. The side is straight from 12 on.
 15:[[[12,13.5,.76,2.8],[14,18,.6,1.8],[20,26,.76,2.8],[29,31,.42,1.5],[32,58,.76,2.8]],[[12,15,.42,2.8],[16,20,.76,1.5],[22,58,.76,2.8]]],
 // Falsterbo: the frame of the stands behind a walk that is wider here and narrower there.
 18:[[[-58.5,-53.2,.92,2.6],[-49.5,-43.2,.92,2.6],[-38,8,.92,2.6],[16,21,.84,1.1],[23.2,45,.84,1.3]],[[-59,22,.92,1.4],[25.4,38,.84,1.38],[40,58,.84,2]]],
 // Wellington: the ledge of the clubs is as deep as an arm behind the boards.
 19:[[[-43,38,1.02,2.8],[38,53,1.02,1.9]],[[-41,53,1.02,2.8]]],
 // Miami Beach: the tables of the tent begin right at the rail, so whoever stops does it on the beach or beyond the tent.
 20:[[[-60,-45,.4,2.8]],[[-22,59,1.02,2.8]]],
 // New York: tables along the pavilion on the right, a row of planters behind the rail of the lawn.
 21:[[[-59,-45,.4,2.8],[-43,-25,.4,2.8],[-23,59,.62,.98]],[[-57,-47,.4,2.8],[-23,59,.72,.9]]],
 // Mexico City: benches and flag poles before the tiled stand, the posts of the boxes across from it.
 22:[[[-60,59,1.42,2.8]],[[-32.6,-16.6,.42,.58],[-9.4,6.6,.42,.58],[7.9,46.8,.42,.58],[49,59,.72,2.8]]],
 // Rio: a hedge in planters before the terrace, the wall of the white house on the right.
 23:[[[-25,-13,.72,2.2],[-12.6,-9.4,1.42,2.8]],[[-20,-5,.72,1.9],[-4.4,42,.86,2.4],[45,57,.72,2]]],
 // Saint-Tropez: the platforms of the stands begin half a step behind the rail.
 28:[[[-13,59,1.92,2.3]],[[-14,59,.74,.86]]],
 // Cascais: the box hedge and the boards in the grass on the right stand askew to the rail.
 29:[[[-36,-1,1.58,1.9],[9.2,40,1.64,2.4]],[[-22,33,1.14,2.4],[44,52,.88,2.4]]],
 // Vejer: umbrella pines and hedges behind the rail, a walk of its own on the left.
 30:[[[-60,-12,1.14,2.4],[-5,11,.42,.84],[20.6,40,.86,2.2]],[[-59,-22.4,2.26,2.8],[-12,38,1.14,2.6]]],
 // Barcelona: a clipped hedge right behind the boards on both sides. The press kneels in front of it, on the sand.
 31:[[],[]],
 // Bercy: bar tables along the walk on the left, the panelled front of the stand on the right.
 32:[[[-12,3,.42,2.2],[5,13,.42,2.2],[15,25,.42,2.2],[27.4,33,.42,2.2],[35.4,57,.42,1.7]],[[-4,7,.42,1.5],[9,56,.42,1.26]]]
}
// Where the crew can't stand inside the rail either, because something else stands there: side, from, to.
const inner:Record<number,readonly (readonly [side:number,from:number,to:number])[]>={17:[[1,3.6,5.6]],30:[[1,-90,-80]]}
export const shut=(site:number,side:number,from:number,to:number)=>!!inner[site]?.some(([s,a,b])=>s===side&&to>a&&from<b)
// The places that have such a list.
export const roomed=(site:number)=>site in room
// Whether nobody can stand behind the rail anywhere on that side.
export const closed=(site:number,side:number)=>room[site]?.[side<0?0:1].length===0
// The strip that is free at one place, from and to in metres behind the rail, or nothing where the list doesn't say.
export const railStrip=(site:number,side:number,z:number)=>{const s=room[site]?.[side<0?0:1].find(([from,to])=>z>=from&&z<=to);return s&&[s[2],s[3]] as const}
// Where somebody stands who wants to be `d` metres behind the rail there, or nothing where he can't. `free` is how much room
// he needs beside him down the rail, `deep` how much towards it and away from it.
export function railSpot(site:number|undefined,f:Floor,side:number,z:number,d:number,free=0,deep=0):number|undefined{
 const list=room[site??-1]?.[side<0?0:1];if(!list)return flank(f,side,z,d)
 const s=list.find(([from,to,near,far])=>z-free>=from&&z+free<=to&&far-near>=2*deep);return s&&flank(f,side,z,Math.max(s[2]+deep,Math.min(s[3]-deep,d)))
}
