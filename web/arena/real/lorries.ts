// What stands on the lorry of a ring as it really is: every fence a set of its own, with its wings, its
// poles and what goes under them, as the course builder of that show had it. No drawing here, because
// the physics of the poles asks as well. The drawings are in sets.ts, in the same order.
import type {Kind} from '../fence-style'
export type Piece={kind:Kind,
 // Poles over each other in the front plane, as many as there is room for.
 rails:number,
 // Boards that hang in flat cups under them, from the top.
 boards?:readonly number[],
 // Height and depth of what stands on the ground under the poles.
 room?:number,deep?:number,
 // Only from this height of the front pole on, and only over a spread.
 least?:number,wide?:boolean}
export const lorries:Partial<Record<number,readonly Piece[]>>={
 // Baji Koen, August 2021.
 25:[
  {kind:'sign',rails:2,room:.50,deep:.06},             // the skyline of the city in black
  {kind:'poles',rails:4},                              // green bamboo
  {kind:'sign',rails:2,room:.56,deep:.14,least:.95},   // a parapet with an arch, water under it
  {kind:'sign',rails:3,room:.16,deep:.05},             // columns in yellow and green cloth
  {kind:'sign',rails:3,room:.16,deep:.05},             // columns in red and indigo
  {kind:'sign',rails:3,room:.30,deep:.04},             // one red thread on white boards
  {kind:'poles',rails:4},                              // red and white pales
  {kind:'sign',rails:2,room:.52,deep:.10,least:1},     // blue jars, three white discs
  {kind:'poles',rails:4},                              // dark timber, red poles
  {kind:'planks',rails:2,boards:[.20,.20],least:.80},  // navy checks on white
  {kind:'sign',rails:3,room:.13,deep:.05},             // birch
  {kind:'poles',rails:3},                              // yellow bows over a blue sheet
  {kind:'flowers',rails:2,room:.40,deep:.40}           // white slats, a bed of blue flowers
 ],
 // The centre in Shanghai, May 2024 and 2025.
 24:[
  {kind:'sign',rails:3,room:.42,deep:.04},             // luck in gold on red, the name of the city on a plank
  {kind:'poles',rails:4},                              // dark horses with white manes
  {kind:'poles',rails:4},                              // the skyline in white frames
  {kind:'poles',rails:4},                              // the door of a lane house
  {kind:'sign',rails:1,room:1.05,deep:.05,least:1.20}, // Pudong from pillar to pillar
  {kind:'sign',rails:2,room:.66,deep:.03,least:1.05},  // a red disc, a plank that sags
  {kind:'poles',rails:3},                              // a dial, a blue sheet on the ground
  {kind:'sign',rails:3,room:.30,deep:.04},             // turned legs in red lacquer
  {kind:'poles',rails:4},                              // orange
  {kind:'sign',rails:3,room:.38,deep:.26},             // six green drums
  {kind:'poles',rails:4},                              // grey windows in brown frames
  {kind:'poles',rails:3}                               // black fretwork on ivory
 ]
}
