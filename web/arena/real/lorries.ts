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
 // Markopoulo, the festivals of 2019 to 2023.
 0:[
  {kind:'planks',rails:3,boards:[.20],least:.80},      // white boards in a hollow sweep, brown moulding
  {kind:'sign',rails:3,room:.30,deep:.04},             // two white frames, a striped pole over them, short pales
  {kind:'poles',rails:4},                              // brown huts with a board roof
  {kind:'sign',rails:3,room:.36,deep:.05},             // baskets behind dark posts, a crossed gate
  {kind:'poles',rails:4},                              // silver coins
  {kind:'sign',rails:2,room:.52,deep:.05,least:.90},   // blue boxes with a head, a picket fence
  {kind:'poles',rails:4},                              // fishing boats over a blue sheet
  {kind:'sign',rails:3,room:.26,deep:.05},             // clocks on navy
  {kind:'poles',rails:3},                              // blue boards, yellow poles
  {kind:'sign',rails:3,room:.38,deep:.20},             // stones in white mortar
  {kind:'poles',rails:4},                              // harbour lights
  {kind:'sign',rails:3,room:.24,deep:.05}              // purple boxes
 ],
 // Horsley Park, the shows of 2023 to 2025.
 26:[
  {kind:'sign',rails:3,room:.44,deep:.06},             // coloured discs on navy
  {kind:'sign',rails:4,room:.24,deep:.04},             // orange, a zebra in the frames
  {kind:'sign',rails:3,room:.34,deep:.18},             // black boards like bricks
  {kind:'poles',rails:4},                              // medals of plywood on white sickles
  {kind:'sign',rails:3,room:.36,deep:.05},             // a disc on a mustard scroll, a gull under it
  {kind:'poles',rails:4},                              // quarter wheels in blue and yellow
  {kind:'sign',rails:3,room:.50,deep:.05},             // green posts under a grey hood
  {kind:'sign',rails:3,room:.42,deep:.04},             // wine red wedges, white poles
  {kind:'sign',rails:3,room:.34,deep:.05},             // red waves
  {kind:'sign',rails:1,room:1.05,deep:.05,least:1.20}, // the flag on four planks
  {kind:'sign',rails:4,room:.26,deep:.04},             // red rays on white cards
  {kind:'poles',rails:4},                              // turquoise scrolls
  {kind:'poles',rails:4},                              // one upright yellow, one green
  {kind:'sign',rails:3,room:.30,deep:.04},             // white shells
  {kind:'poles',rails:4},                              // mauve
  {kind:'sign',rails:2,room:.44,deep:.04,least:.95},   // white boxes with a red stripe
  {kind:'poles',rails:4}                               // black and white, a shield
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
 ],
 // AlUla: the lorry of the big shows of the country, 2020 to 2025.
 27:[
  {kind:'poles',rails:4},                              // white pillars with the paint of the Najd
  {kind:'sign',rails:2,room:.50,deep:.05},             // yellow tubes in knots and waves
  {kind:'poles',rails:4},                              // portals of sand colour, a blue basin
  {kind:'sign',rails:2,room:.44,deep:.04,least:.90},   // white nets, half wheels
  {kind:'poles',rails:3},                              // red nets, blue rings on the ground
  {kind:'sign',rails:3,room:.34,deep:.04},             // half moons in green and black
  {kind:'sign',rails:3,room:.36,deep:.04},             // hoops in green and pink
  {kind:'poles',rails:4},                              // four leaves on a board
  {kind:'sign',rails:3,room:.30,deep:.05},             // blue doors
  {kind:'sign',rails:3,room:.24,deep:.05},             // black boards, one gold line
  {kind:'sign',rails:3,room:.32,deep:.05},             // white heads of horses
  {kind:'poles',rails:4},                              // two peaks
  {kind:'poles',rails:4},                              // crossed laths in brown frames
  {kind:'sign',rails:2,room:.62,deep:.14,least:1}      // black boxes with the name of the village
 ]
}
