// The masts of a ring that is built as it really stands, for its night class: where each bank of lamps hangs
// and what it looks at. The place draws the masts from the same list (web/arena/real/masts.ts), nightfall.ts lights the
// ring with them, and so the light comes from where one sees it. Two of them throw the shadow of the pair and the fences,
// all of them together are a rig of lamps (web/engine/render/lamps.ts), which ends where their beams end: the
// stands have what spills over the rail, and the car park behind has nothing.
import type {LampOf} from '../engine/render/lamps'
import {evening,path} from './monaco-lamps'

// `fan`: a dozen lamps on one mast do not all look at the same spot. Two or three points on the sand and how much of the light goes there,
// worked out so that the ring is as even as in the photographs. With one beam a mast, the sand had a bright pool with an edge across it.
export type Flood={x:number,z:number,h:number,aim:readonly [number,number],share?:number,kelvin?:number,fan?:readonly Beam[]}
type Beam=readonly [x:number,z:number,share:number]
// `key` and `rim` are places in the list. `ground` is the light on level sand from the rig, and `strength` that of the two with a shadow.
export type Floods={list:readonly Flood[],key:number,rim:number,strength:readonly [number,number],ground:number,beam:number,field:number,shade?:number,   // `shade`: how much of the light of `key` the shadow of a fence takes, .6 where nothing is said
 sand?:[number,number,number],near?:readonly LampOf[],aim?:[number,number],open?:number,most?:number,white?:number,balance?:[number,number,number],star?:number,heads?:readonly (readonly [number,number,number])[],tint?:[number,number,number],shut?:true|'bowl',wood?:[number,number],/* Trees that stand in a beam: x, z, how far it reaches round there, and by how many times more light. */lit?:readonly (readonly [number,number,number,number])[],/* Old yellow lamps along a path through a wood: x, y, z, how far each one reaches, how strong it is. */street?:readonly (readonly [number,number,number,number,number])[],plants?:[number,number,number],leaf?:[number,number,number],folk?:number,box?:[number,number,number],
 // `bowl`: where the lamps hang on a roof and look down at the sand, the seats behind the wall have only what comes back from it: the ring by half its width,
 // half its length and where its middle lies, over how many metres the light goes, below what height, and what is left of it.
 // `houses`: tents and boxes beside the ring. The masts look down at the sand, so a front has only part of their light and the tables behind it hardly
 // any. From here to there along the front in metres of the ring, with the house on the left of whoever goes that way (x to the right, z towards one), how deep it is,
 // what is left at its front, and what is left of that six metres in.
 // `rest`: what a town far off keeps of the day that is over, .035 where nothing is said.
 rest?:number,
 // `yard`: the middle of the schooling ring behind the gate, x and z, where that has lamps of its own.
 yard?:readonly [number,number],
 houses?:readonly (readonly [x0:number,z0:number,x1:number,z1:number,deep:number,front:number,inside:number,/* The ceiling: so many times more than what stands under it. */below?:number])[],
 bowl?:{ring:readonly [number,number,number],over:number,under:number,left:readonly [number,number,number],/* whether the houses of the town are dimmed over that height as well */town?:true}}   // `star`: how much of a star the lens draws round a head, 1 the plain one. `heads`: where the heads are seen, if they do not hang where the list has them. `tint`: colour of the two lights with a shadow, for lamps whiter than the plain ones. `shut`: the lamps are aimed so well that the first boards behind the rail have half the light of the sand and the roofs next to none (air.ts, with the ring of Baji Koen). The sand under these lamps, the small lamps under a roof beside the ring, how far the lens is open, how far the meter opens it when half of the picture is black, and what turns white (web/light/moods.ts), and what the crowns behind the rail get: the share beside it and after how many metres nothing is left. `plants`: times the colour of leaves and petals at the fences, where the lamps make them glow yellow, `leaf` times that for the leaves alone. `folk`: what is left of the light on people who stand under the masts and not under a roof. `box`: the same for the clipped balls and trees in pots alone, whose flowers stay white.
const mast=(x:number,z:number,h:number,tx:number,tz:number,share=1,kelvin=5600,...fan:Beam[]):Flood=>({x,z,h,aim:[tx,tz],share,kelvin,...(fan.length?{fan}:{})})
export const floods:Record<string,Floods>={
 // Eight masts of 27 m round the International Arena, from the air and from pictures of its Saturday nights. The two behind
 // the hall do most, since the cameras stand under its roof. Their lamps have been changed at different times: some are a little greener.
 wellington:{yard:[2,93],folk:.74,plants:[.80,.82,.84],leaf:[.67,.67,.32],key:2,rim:6,strength:[6.0,3.7],ground:1.6,wood:[.42,46],beam:48,field:86,sand:[1.09,1.075,.80],aim:[.58,1.25],most:1.34,open:.64,white:.855,balance:[.955,1.02,1.085],
  // Under the rafters of Central Park, over the tables.
  near:([[-61.5,-5.4],[-61.5,1.8],[-69,-5.4],[-69,1.8],[-77.4,-5.2],[-77.4,1.2]] as const).map(([x,z])=>({at:[x,x<-75?4.7:6.1,z] as [number,number,number],power:x<-75?.030:.012,kelvin:2900,size:.5,reach:13})),list:[
  mast(-27,-62,27,-12,-22,.9,5800),mast(30,-62.2,27.5,14,-24,.9,6100),mast(75.5,-23,27,16,-12,1.25,6400),mast(76.5,26,27,14,14,1.25,6100),
  mast(31,75.5,27,12,30,.9,5700),mast(-24,77,27,-14,32,.9,6100),mast(-69,37.2,27,-16,18,1.05,6000),mast(-72.5,-20,25.6,-15,-10,1.05,6300)]},
 // The club at the lagoon: four lattice masts with 24 lamps each at the corners of the eastern ring and two more at the western
 // one. Those behind the clubhouse shine over its roof, so the front of the sheets stays in the dark.
 rio:{yard:[18,86],plants:[.52,.56,.66],leaf:[.68,.70,.30],key:1,rim:2,strength:[5.0,3.2],ground:.74,beam:46,field:80,sand:[.60,.625,.43],aim:[.41,.64],open:.52,wood:[.62,64],lit:[/* palms and crowns behind the house, by what they are against the black in the pictures of 2019 to 2025 */[-73,14,12,17],[-72,36,10,11],[-62,-8,9,14],[-58,69,8,10]],
  // Straw shades with a yellow bulb under the sheets, in twos. They reach the tables and no farther.
  // Under the canvas of the terrace hang the straw lamps, and on evenings of a show strips of blue light on the beam behind them, turned up into the last sheet.
  near:[...Array.from({length:7},(_,i)=>({at:[-37.4-.5*(i%2),2.85,7+6.1*i] as [number,number,number],power:.0021,kelvin:2350,size:.35,reach:9})),
   ...Array.from({length:6},(_,i)=>({at:[-41.3,3.5,17.5+5*i] as [number,number,number],power:.010,tint:[.16,.22,1] as [number,number,number],size:.5,reach:7}))],list:[
  mast(-40.7,64.4,30,-8,28,1.1,5300,[4,-36,.81],[-12,36,.71],[28,52,.47]),mast(25.9,71.9,30,2,30,1.15,5600,[-12,-44,.36],[28,-44,.60],[12,36,.65]),
  mast(-33.8,-17,30,-6,4,1.05,5100,[4,-44,.30],[-12,28,.58],[-12,-20,.37]),mast(19.4,-34.8,30,2,-6,1.1,5700,[-12,-28,.48],[28,-4,.59],[-4,60,.70]),
  mast(-61,101,30,-14,112,.8,5200),mast(44.6,112,30,8,116,.8)]},
 // The four masts of the town's own ground, 24.5 m, three rows of five on each. The Grand Prix is ridden under them at nine
 // in the evening: grass bright green, and behind the stand nothing but the flags.
 // The pines behind the short sides and round the club take what spills: (15, 18, 11) to (27, 32, 22) on 0378 and 0335, and a branch in the beam much more.
 cascais:{wood:[.62,72],lit:[[-61.4,3.4,6.4,80],[-57.2,15,4.5,34],[-57,-3.6,3,29],[-57.6,29,3,27],[-57.8,40.4,3,31],/* the close row behind the park end, 31, 36, 21 in 0335, and the tall ones at the corner */[-19,68,15,8],[3,68,13,8],[31,66,10,8],[-61,-36,15,7]],key:0,rim:2,strength:[2.9,2.0],ground:1.85,beam:50,field:94,list:[
  
  mast(-40.4,-28.6,24,-4,-16,1.5,5300,[-12,-28,.47],[4,36,.87],[28,-36,.46]),mast(-39.6,51.4,24,-6,34,1.5,5500,[-12,36,.32],[4,-12,.80],[28,36,.59]),
  mast(44.6,-31.6,24,6,-16,1.5,5200,[-28,-36,.66],[-4,28,.73],[12,-20,.41]),mast(47.4,57.2,24,10,38,1.45,5600,[-20,12,.90],[12,-12,.26],[20,36,.46])]},
 // The four poles of the International Ring: behind the south stand, beside the clock tower, at the corner of the clubhouse and behind the
 // little north stand. They stand where they are seen from the air, and one side of every fence has more light than the other.
 // The cottonwoods in the middle have the beams from all sides, and in the lens they are still darker than the lawn.
 calgary:{wood:[.30,72],key:1,rim:3,strength:[3.0,2.0],ground:1.75,beam:54,field:96,list:[
  mast(64.5,43.4,15,-12,0,1.4,5200,[-28,-52,.92],[-28,52,.76]),mast(-42.5,81.4,24,10,0,1.6,5600,[28,-52,.92],[28,52,.80],[-28,-52,.78]),
  mast(-90,43.4,20,-20,-40,1.5,5400,[-28,-48,.95],[-12,-52,.95]),mast(66,-34.6,15,-20,0,1.3,5100,[-28,-52,.90],[-28,44,.74])]},
 // Six pairs of leaning poles between the hedge and the stands, 22 m high, twelve lamps on each. The Grand Prix of the city begins
 // at eight in the evening: sand nearly yellow under them, the hedge bright, black behind the roofs.
 // The poplars behind the stand on the left and the pines at the short sides stand in what spills, a dim green one can count the branches in (0001, 0010, 0041).
 barcelona:{box:[.60,.54,1.6],houses:[[37,-56.5,30.8,60,30,.80,.62]],wood:[.55,80],lit:[/* the poplars along the lane, one by one against the dark in 0004 and 0009 */[-40,20,8,30],[-40,34,9,32],[-40,48,9,30],[-50,-8,13,16],[-10,-74,20,12],[24,-76,20,12],[8,82,24,9]],key:1,rim:4,strength:[2.9,2.0],ground:1.9,beam:50,field:94,list:[
  mast(37.4,-36,22,8,-26,1.2,4900,[12,-12,.68],[20,-52,.43],[28,-44,.21]),mast(36.4,-11.6,22,8,-6,1.2,5000,[-28,20,.44],[-20,-28,.50],[20,12,.39]),
  mast(33.9,45,22,8,32,1.2,4800,[-20,44,.33],[12,-4,.58],[20,44,.44]),mast(-32.7,-56.6,22,-8,-30,1.2,4900,[-12,-44,.57],[-4,4,.31],[28,-28,.49]),
  mast(-36.6,6,22,-8,4,1.2,5100,[-20,-12,.36],[-20,20,.51],[-4,-28,.48]),mast(-38.4,50.5,22,-10,34,1.2,4900,[-20,44,.49],[-4,-4,.26],[28,36,.57])]},
 // The four leaning masts of the stadium at Markopoulo, fifty metres up, six lamps across and nine high. They stand outside the
 // corners and look over the ring to the far side. web/arena/athens-yard.ts draws them.
 athens:{star:.4,key:2,rim:0,strength:[5.0,2.7],ground:1.15,aim:[.43,.66],open:.58,white:.86,beam:50,field:94,
  // Behind the gate the masts do not reach: three lamps on the high wall and a mast on wheels light the lane from the stables.
  near:[...[85.4,94.6,104.2].map(z=>({at:[30.25,3.35,z] as [number,number,number],power:.0062,kelvin:3600,size:.3,reach:16})),{at:[35.6,6.9,91.4],aim:[32.6,0,92.2],power:.026,beam:96,field:150,kelvin:5200,size:.8,reach:34}],list:[
  mast(-45,70.3,50,-14,20,1.3,6700,[-28,-44,.76],[-20,-44,.17],[28,44,.36]),mast(-43.5,-73.2,48.2,-14,-20,1.6,6500,[-28,44,.92],[28,-44,.66]),
  mast(45,-69.2,47.8,14,-20,1.5,6900,[-28,-44,.48],[28,44,1]),mast(40,81.9,50,14,20,1.6,6400,[-28,44,.67],[20,44,.09],[28,-44,.89])]},
 // Baji Koen: eight steel poles of 33.5 m round the main ring, put up for the summer of 2021, when the finals were jumped from seven in
 // the evening. White light from all sides, the sand as bright as by day. web/arena/tokyo.ts draws the poles.
 tokyo:{star:.22,shut:true,bowl:{ring:[40.9,59.5,9],over:3.4,under:30,left:[.36,.31,.33],town:true},key:1,rim:5,strength:[4.8,3.0],ground:1.4,aim:[.62,.90],open:.53,white:.88,beam:39,field:68,sand:[.70,.725,.70],list:[
  mast(54.4,-65,33.5,0,8,1,5700,[-28,-44,.54],[-28,44,.30],[28,-44,.18]),mast(74,-42.6,33.5,0,8,1.3,5600,[-28,44,.99],[28,-44,.33]),
  mast(71.5,57.4,33.5,0,8,1.2,5800,[20,-28,.91],[28,44,.34]),mast(37,70,33.5,0,8,1,5600,[-20,-44,.47],[-20,44,.33],[28,44,.19]),
  mast(-35.5,71.4,33.5,0,8,1,5500,[-28,44,.22],[4,-44,.44],[20,44,.38]),mast(-78.5,45.4,33.5,0,8,1.4,5700,[-28,44,.37],[4,-44,.78],[12,-44,.23]),
  mast(-80,-48.5,33.5,0,8,1.3,5600,[-28,-44,.33],[20,44,.72],[28,44,.30]),mast(-47.1,-71.2,33.5,0,8,1.1,5800,[-28,-44,.24],[28,-44,.54],[28,44,.30])]},
 // The bowl at Houtan: twenty-one black frames with seven lamps each, in the gaps of the roof's edge, all aimed down at the sand. The seats lie
 // under that edge and behind it, and have a fifth of its light (photographs 287, 505 and 974). Here they hang over the edge itself, five metres before
 // their frames, or the roof would be in the way of a light that goes through its gaps. web/arena/shanghai-roof.ts draws the frames.
 shanghai:{star:.30,tint:[1,1,1.02],shut:'bowl',bowl:{ring:[30.6,45.5,15],over:7,under:12.5,left:[.36,.48,.64]},key:1,rim:12,strength:[2.95,2.15],ground:1.25,aim:[.60,.90],open:.53,white:.87,beam:70,field:122,sand:[.66,.70,.655],heads:[
  [31.8,21.4,-18.6],[29.1,22.1,-7.1],[27.3,22.4,3.6],[26.7,22.4,15.0],[27.3,22.4,26.4],[29.1,22.1,37.1],[31.8,21.4,48.6],[20.1,23.4,63.2],[9.0,23.3,63.0],[-3.3,23.4,62.7],[-17.8,23.5,58.8],[-27.7,23.9,48.3],
  [-31.2,24.1,35.2],[-31.6,24.2,22.6],[-31.5,24.3,10.8],[-30.8,24.2,-0.6],[-28.6,24.1,-13.1],[-20.7,23.8,-26.6],[-7.6,23.4,-33.1],[5.5,23.3,-34.0],[17.7,23.3,-33.5]],list:[
  mast(24.7,-18.9,21.3,26,4,1.03,6700),mast(21.9,-7.8,21.9,26,24,0.88,7100),mast(20.1,3.5,22.2,-24,-23,1.51,6800),mast(19.5,15.0,22.3,-22,14,0.78,6800),
  mast(20.1,26.5,22.2,-16,51,1.25,6700),mast(21.9,37.8,21.9,26,1,1.05,6800),mast(24.7,48.9,21.3,26,23,1.20,7100),mast(20.5,55.9,22.8,25,55,1.21,6800),
  mast(8.7,55.9,22.8,-5,56,0.85,7000),mast(-3.0,55.5,22.9,-8,2,1.00,6700),mast(-14.0,52.7,23.0,4,56,0.42,6700),mast(-21.5,44.5,23.4,-26,56,1.34,7000),
  mast(-24.2,33.3,23.6,-26,25,0.88,6700),mast(-24.4,21.7,23.7,25,32,0.63,7000),mast(-24.2,10.7,23.8,26,2,0.79,6900),mast(-23.7,0.0,23.7,-26,22,0.67,7100),
  mast(-21.7,-11.0,23.6,-26,2,0.94,6700),mast(-15.7,-21.5,23.3,-26,-26,1.10,6700),mast(-5.2,-26.3,22.9,6,18,0.74,7100),mast(6.6,-26.8,22.9,-9,-26,1.18,6700),
  mast(18.4,-26.3,22.8,22,-26,1.30,7100)]},
 // Port Hercule: no masts, only what hangs on truss for the week, eleven metres up. Five short towers on the wall in front of
 // the guests, the beam over the big screen, two towers at the harbour end, one behind the pagodas and a bar over the judges.
 monaco:{star:.28,box:[.60,.54,1.6],houses:[/* the white gable of the restaurant stands in the light of four masts: 187 on 0059 */[27.2,61.9,5.8,61.9,22,1,.25,2.6],[-24.6,-9.2,-5.6,-18.2,14.4,.27,.80,2.8],[20.6,-9.6,39.4,43.4,16.5,.70,.62],[-12.7,20.6,-24.2,-6.6,6.4,.34,.80,2],[7.33,-19.75,17.47,-23.45,6.5,.32,.80,1.8]],rest:.052,key:2,rim:6,strength:[5.6,1.6],ground:.75,shade:.8,beam:66,field:118,near:evening(),street:path,list:[
  mast(21.1,-3.5,10.9,1,-6,.9,6300,[-12,-4,.28],[-12,4,.64]),mast(24.7,6.7,10.9,-3,5,.7,6100,[-12,4,.19],[-4,12,.51]),mast(28.3,16.9,10.9,-4,14,.75,6300,[-4,20,.75]),
  mast(31.9,27.1,10.9,-2,24,.7,6600,[-4,28,.55],[-4,36,.16]),mast(35.5,37.3,10.9,3,34,.8,6300),mast(-12.2,27,10.8,6,20,1.3,6200,[4,-4,.70],[4,36,.65]),
  mast(-26.9,4.1,11.2,-6,4,1.3,6300,[-12,-12,.55],[4,4,.76]),mast(4.4,-25.2,8.7,-3,-6,1.1,6300,[-12,-4,1.12]),mast(1.4,61.6,11.5,8,40,1.1,6100,[12,36,.51],[20,28,.59]),mast(30.4,58.2,11.5,14,40,1.1,6300,[4,44,.81],[4,52,.28])]},
}
// From the ground under the horse to the lamps, for a light that follows it. It turns a little on the way, as the
// mast stands where it stands, so this is taken from the middle of the ring.
export const floodAxis=(f:Flood)=>({x:f.x*.9,y:f.h,z:f.z*.9})
// The space whose lamps are looked up place by place: the ring and its stands, and as far behind them as the last small lamp under a roof shines. The back
// of a hall that lay outside had none of the light that hangs before it.
export function lampBox(f:Floods):[[number,number,number],[number,number,number]]{
 const lo:[number,number,number]=[-60,0,-70],hi:[number,number,number]=[60,16,76]
 for(const l of f.near??[])for(const i of [0,2]){lo[i]=Math.min(lo[i],l.at[i]-4);hi[i]=Math.max(hi[i],l.at[i]+4)}
 return [lo,hi]
}
// The cameras of the night are set to the lamps, and in their pictures the sand is still the colour of sand: a little warmer than the lamp says.
export const lampsOf=(f:Floods):LampOf[]=>[...f.list.flatMap(m=>(m.fan??[[...m.aim,m.share??1] as const]).map(([x,z,power]):LampOf=>({at:[m.x,m.h,m.z],aim:[x,0,z],power,beam:f.beam,field:f.field,spill:.012,kelvin:(m.kelvin??5600)-800,size:3.6,reach:190}))),...f.near??[]]
