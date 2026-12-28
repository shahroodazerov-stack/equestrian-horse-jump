// The masts of a ring that is built as it really stands, for its night class: where each bank of lamps hangs
// and what it looks at. The place draws the masts from the same list (web/arena/real/masts.ts), nightfall.ts lights the
// ring with them, and so the light comes from where one sees it. Two of them throw the shadow of the pair and the fences,
// all of them together are a rig of lamps (web/engine/render/lamps.ts), which ends where their beams end: the
// stands have what spills over the rail, and the car park behind has nothing.
import type {LampOf} from '../engine/render/lamps'

export type Flood={x:number,z:number,h:number,aim:readonly [number,number],share?:number,kelvin?:number}
// `key` and `rim` are places in the list. `ground` is the light on level sand from the rig, and `strength` that of the two with a shadow.
export type Floods={list:readonly Flood[],key:number,rim:number,strength:readonly [number,number],ground:number,beam:number,field:number,
 sand?:[number,number,number],near?:readonly LampOf[],aim?:[number,number],open?:number}   // the sand under these lamps, the small lamps under a roof beside the ring, and how far the lens is open (web/light/moods.ts)
const mast=(x:number,z:number,h:number,tx:number,tz:number,share=1,kelvin=5600):Flood=>({x,z,h,aim:[tx,tz],share,kelvin})
export const floods:Record<string,Floods>={
 // Eight masts of 27 m round the International Arena, from the air and from pictures of its Saturday nights. The two behind
 // the hall do most, since the cameras stand under its roof. Their lamps have been changed at different times: some are a little greener.
 wellington:{key:2,rim:6,strength:[5.2,3.0],ground:1.7,beam:48,field:86,sand:[.755,.762,.665],aim:[.34,.90],open:.66,list:[
  mast(-27,-62,27,-12,-22,.9,5300),mast(30,-62.2,27.5,14,-24,.9),mast(75.5,-23,27,16,-12,1.25,5900),mast(76.5,26,27,14,14,1.25),
  mast(31,75.5,27,12,30,.9,5200),mast(-24,77,27,-14,32,.9),mast(-69,37.2,27,-16,18,1.05,5500),mast(-72.5,-20,25.6,-15,-10,1.05,5800)]},
 // The club at the lagoon: four lattice masts with 24 lamps each at the corners of the eastern ring and two more at the western
 // one. Those behind the clubhouse shine over its roof, so the front of the sheets stays in the dark.
 rio:{key:1,rim:2,strength:[4.2,2.7],ground:.95,beam:46,field:80,sand:[.70,.77,.62],aim:[.34,.74],open:.52,
  // Straw shades with a yellow bulb under the sheets, in twos. They reach the tables and no farther.
  near:Array.from({length:7},(_,i)=>({at:[-37.4-.5*(i%2),2.85,7+6.1*i] as [number,number,number],power:.0021,kelvin:2350,size:.35,reach:9,soft:true})),list:[
  mast(-40.7,64.4,30,-8,28,1.1,5300),mast(25.9,71.9,30,2,30,1.15,5600),mast(-33.8,-17,30,-6,4,1.05,5100),mast(19.4,-34.8,30,2,-6,1.1,5700),
  mast(-61,101,30,-14,112,.8,5200),mast(44.6,112,30,8,116,.8)]}
}
// From the ground under the horse to the lamps, for a light that follows it. It turns a little on the way, as the
// mast stands where it stands, so this is taken from the middle of the ring.
export const floodAxis=(f:Flood)=>({x:f.x*.9,y:f.h,z:f.z*.9})
// The cameras of the night are set to the lamps, and in their pictures the sand is still the colour of sand: a little warmer than the lamp says.
export const lampsOf=(f:Floods):LampOf[]=>[...f.list.map((m):LampOf=>({at:[m.x,m.h,m.z],aim:[m.aim[0],0,m.aim[1]],power:m.share??1,beam:f.beam,field:f.field,spill:.012,kelvin:(m.kelvin??5600)-800,size:3.6,reach:190})),...f.near??[]]
