// The courses for the rings that stand in the game in their real size (floors in small.ts). The
// number in an id is that of the venue plus 300. Grand Prix, speed class, classic and derby in this order,
// and the Small Grand Prix behind them. See drawn.ts for the words and tools/courses/draw.ts for the plans.
// The names are those that stand on a start list there.
import type {Design,Fence} from './drawn'
export const up=(drop:number,style:number,more:Partial<Fence>={}):Fence=>({drop,style,...more})
export const ox=(drop:number,l:number,style:number,more:Partial<Fence>={}):Fence=>({drop,l,style,...more})
export const realCourses:Record<number,Design[]>={25:[
 // Baji Koen. The ring is nearly square, so two long lines never lie behind each other: it turns all the time.
 {id:'masters325',question:'One line, three times: five strides from 2 to 3, from 6 to 7 and from 10 to 11. A short turn leads to it, an ordinary one and a long gallop, and each time it has to feel the same.',name:'Individual final',lines:[
  [ox(14,.95,1)],
  [up(6,4),ox(5,1.04,4,{strides:5})],
  [up(9,2,{part:1}),ox(12,.95,2,{strides:2,part:2})],
  [ox(4,1.04,6)],
  [up(5,4),ox(4,1.04,4,{strides:5})],
  [up(9,0,{part:1}),up(11,0,{strides:1,part:2}),ox(13,.9,0,{strides:2,part:3,more:-.25})],
  [up(2,5)],
  [up(4,4),ox(3,1.04,4,{strides:5})],
  [ox(0,1.1,1)]]},
 {id:'gp325s',question:'Four strides from 2 to 3, and the same four from 6 to 7. Be quick between the two lines, and not in them.',name:'Speed class',mode:3,lines:[
  [ox(12,.95,3)],
  [up(6,1),ox(5,1,1,{strides:4})],
  [up(4,5)],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:1,part:2})],
  [up(5,1),ox(4,1.04,1,{strides:4})],
  [ox(3,1.04,6)]]},
 {id:'gp325m',question:'The same line twice, from 2 to 3 and from 6 to 7. The first comes out of a short turn, and the second at the end of a gallop.',name:'Team qualifier',lines:[
  [up(12,2)],
  [ox(8,.95,1),up(5,1,{strides:5})],
  [up(9,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(4,1.04,0)],
  [ox(5,1,1),up(3,1,{strides:5})],
  [ox(10,.95,2,{part:1}),up(11,2,{strides:1,part:2,more:.35})],
  [up(2,5)],
  [ox(1,1.08,4)]]},
 {id:'challenge325',question:'Three times the same five strides: fresh from 2 to 3, busy from 6 to 7, tired from 11 to 12. Whoever rides all three alike has learned the trade.',name:'Team final',lines:[
  [ox(16,.9,1)],
  [up(7,3),ox(6,1,3,{strides:5})],
  [up(9,2,{part:1}),ox(11,.95,2,{strides:2,part:2})],
  [up(3,1)],
  [up(6,3),ox(5,1,3,{strides:5})],
  [ox(9,.95,6,{part:1}),up(11,6,{strides:1,part:2,more:.35})],
  [ox(3,1.04,4)],
  [up(9,5,{part:1}),up(11,5,{strides:1,part:2}),ox(13,.9,5,{strides:2,part:3,more:-.25})],
  [up(4,3),ox(3,1.04,3,{strides:5})],
  [ox(0,1.1,4)]]},
 {id:'masters325s',question:'Five strides from 3 to 4, and the same from 7 to 8. The first line is the rehearsal for the second.',name:'Small Grand Prix',lines:[
  [up(14,4)],
  [ox(9,.9,3)],
  [up(8,1),ox(7,.95,1,{strides:5})],
  [up(10,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(5,1,0)],
  [up(6,1),ox(5,1,1,{strides:5})],
  [up(3,5)]]}
]}
