// The courses for the rings that stand in the game in their real size (floors in small.ts). The
// number in an id is that of the venue plus 300. Grand Prix, speed class, classic and derby in this order,
// and the Small Grand Prix behind them. See drawn.ts for the words and tools/courses/draw.ts for the plans.
// The names are those that stand on a start list there.
import type {Design,Fence} from './drawn'
export const up=(drop:number,style:number,more:Partial<Fence>={}):Fence=>({drop,style,...more})
export const ox=(drop:number,l:number,style:number,more:Partial<Fence>={}):Fence=>({drop,l,style,...more})
// Venues that ask in the real ring what they asked in the field.
export const relaid:readonly number[]=[1,2,3,10,14,16]
const water=(more:Partial<Fence>={}):Fence=>({drop:0,l:2.75,style:6,water:true,...more})
export const realCourses:Record<number,Design[]>={}
// The Grand Prix itself is the one that was ridden there: fence after fence as the builder had it on his plan
// (tools/courses/measured-grass.ts), with the strides that the distances on the plan come to.
export const official:readonly Design[]=[
 {id:'masters301',name:'Großer Preis von Aachen',home:8,question:'The fourteen fences of 6 July 2025. The treble comes at 4 already. The two ditches at 6 lie right beside the pond, the open water is 11, and the last double stands in front of the finish.',lines:[
  [up(15,0)],[ox(10,1,1)],
  // Round at the gate end, up the middle, and on a long curve into the treble.
  [ox(8,1.04,2)],
  [up(8,0,{part:1}),up(9,0,{strides:2,part:2}),ox(9,1,1,{strides:1,part:3})],
  // Behind the long hedges, then along the pond.
  [ox(4,1.08,6)],
  [ox(9,1,4,{part:1}),ox(8,1,4,{strides:2,part:2})],
  [ox(5,1.04,2)],
  [up(1,5)],
  [ox(5,1.04,1),up(2,3,{strides:5})],
  [water(),ox(4,1.08,6,{strides:6})],
  // Home down the side of the west stand.
  [up(1,5)],[ox(7,1,2,{part:1}),up(3,0,{strides:2,part:2})]]},
 {id:'masters302',name:'The International',home:10,question:'The thirteen fences of 13 September 2026. Four strides from 2 to the ditch at 3, then round for the open water beside the judges. After the double at 7 come three short strides, and the treble waits at 12.',lines:[
  [up(15,0)],
  [ox(9,1,1),up(6,4,{strides:4})],
  [water(),ox(9,1,2,{strides:5,more:.4,part:1}),up(8,0,{strides:1,part:2})],
  [ox(4,1.08,6)],
  [up(8,3,{part:1}),ox(8,1,1,{strides:1,part:2}),ox(5,1.04,2,{strides:3})],
  // Round the old bank.
  [up(3,5),up(2,0,{strides:5})],
  [ox(4,1.1,6)],
  [ox(9,1,5,{part:1}),up(8,0,{strides:2,part:2}),ox(8,1,5,{strides:1,part:3})],
  [up(0,3)]]},
 {id:'masters314',name:'Großer Preis von Hamburg',home:8,question:'The fourteen fences of 16 May 2026. A long curve from the wall to 2, back through the middle to the double at 4, and over the water at 7. The treble at 11 runs on to 12 in six.',lines:[
  [ox(16,.95,1)],
  [up(7,5)],
  [ox(7,1.04,2)],
  [ox(9,1,5,{part:1}),up(8,0,{strides:2,part:2}),up(4,3,{strides:6})],
  [ox(5,1.04,1)],
  [water(),up(3,5,{strides:6})],
  [ox(4,1.04,4)],
  [ox(5,1.1,6)],
  [up(8,0,{part:1}),ox(9,1,2,{strides:1,part:2}),up(8,0,{strides:2,part:3}),ox(4,1.04,1,{strides:6})],
  [ox(3,1.08,6),up(0,3,{strides:5})]]},
 {id:'masters316',name:'Großer Preis der Schweiz',home:10,question:'The fourteen fences of 7 June 2026. Along the bank of the public from 3 to 4, round the corner of the gate into the treble at 5, and five strides from the red wall at 7 to 8. Seven strides after the ditch at 12 comes the double.',lines:[
  [up(15,0)],
  [ox(9,1,1)],
  [ox(6,1.1,6)],[up(4,5)],
  [ox(9,1,2,{part:1}),up(8,0,{strides:2,part:2}),ox(8,1,2,{strides:2,part:3})],
  [up(3,0)],
  [up(2,3),ox(5,1.04,1,{strides:5})],
  [water()],
  [ox(4,1.08,6)],
  [up(1,5)],
  [ox(5,1.04,4),up(7,0,{strides:7,part:1}),up(6,0,{strides:2,part:2})],
  [ox(2,1.1,2)]]}
]
