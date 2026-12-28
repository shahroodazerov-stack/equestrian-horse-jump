// The courses for the rings that stand in the game in their real size (floors in small.ts). The
// number in an id is that of the venue plus 300. Grand Prix, speed class, classic and derby in this order,
// and the Small Grand Prix behind them. See drawn.ts for the words and tools/courses/draw.ts for the plans.
// The names are those that stand on a start list there.
import type {Design,Fence} from './drawn'
export const up=(drop:number,style:number,more:Partial<Fence>={}):Fence=>({drop,style,...more})
export const ox=(drop:number,l:number,style:number,more:Partial<Fence>={}):Fence=>({drop,l,style,...more})
export const realCourses:Record<number,Design[]>={
4:[
 // Piazza di Siena. Twice as long as it is wide, and round at the far end: long lines down the lawn, a wide
 // half circle under the clock house and a short one before the judges.
 {id:'masters304',question:'The lawn is long and pulls every horse forward. Six strides from 2 to 3 come at a gallop; the five from 9 to 10 come after the triple, and he is still pulling.',name:'Grand Prix of Rome',lines:[
  [ox(15,.95,0)],
  [up(6,3),ox(5,1.04,6,{strides:6})],
  [up(4,1)],
  [ox(8,.95,2,{part:1}),up(11,2,{strides:1,part:2,more:.35})],
  [ox(3,1.04,0)],
  [up(5,7),ox(4,1,7,{strides:5})],
  [up(8,4,{part:1}),ox(12,.95,4,{strides:2,part:2}),up(10,4,{strides:1,part:3,more:.35})],
  [up(4,3),ox(2,1.04,1,{strides:5})],
  [up(3,6)],
  [ox(0,1.1,0)]]},
 {id:'gp304s',question:'There is room to gallop from 3 to 4 and again from 8 to 9. The time is won there, and lost in the double.',name:'Speed class',mode:3,lines:[
  [ox(12,.95,5)],
  [up(6,1)],
  [up(7,2),ox(6,1,2,{strides:6})],
  [ox(10,.95,6,{part:1}),up(11,6,{strides:1,part:2,more:.35})],
  [up(4,4)],
  [ox(5,1,1)],
  [up(6,7),ox(5,1.04,3,{strides:5})],
  [ox(3,1.04,0)]]},
 {id:'gp304m',question:'Open water with a white pole over it, and an upright four strides later. Whoever has opened him up for the water has little time to close him again.',name:'Nations Cup',lines:[
  [ox(12,.9,1)],
  [up(6,7)],
  [up(8,3),ox(6,1,3,{strides:5})],
  [{drop:0,l:3.8,style:0,water:true}],
  [up(9,4,{part:1}),ox(12,.95,4,{strides:2,part:2})],
  [ox(4,1.04,6)],
  [ox(6,1,2),up(4,2,{strides:6})],
  [ox(10,.95,1,{part:1}),up(11,1,{strides:1,part:2,more:.35})],
  [ox(1,1.08,0)]]},
 {id:'challenge304',question:'Twelve fences down and up the lawn. The six strides from 2 to 3 come back from 8 to 9, when he is tired and the line leads home.',name:'Grand Prix qualifier',lines:[
  [ox(15,.9,0)],
  [up(7,1),ox(6,1,1,{strides:6})],
  [up(4,3)],
  [up(9,2,{part:1}),ox(12,.95,2,{strides:2,part:2})],
  [ox(3,1.04,6)],
  [up(5,5)],
  [up(6,1),ox(5,1,1,{strides:6})],
  [up(9,4,{part:1}),up(11,4,{strides:1,part:2}),ox(13,.9,4,{strides:2,part:3,more:-.25})],
  [up(3,7)],
  [ox(0,1.1,0)]]},
 {id:'masters304s',question:'Five strides from 3 to 4 and five from 8 to 9. Between them the ring gives you all the room you want.',name:'Small Grand Prix',lines:[
  [up(14,3)],
  [ox(9,.9,1)],
  [up(8,7),ox(7,.95,7,{strides:5})],
  [up(10,2,{part:1}),ox(12,.95,2,{strides:2,part:2})],
  [ox(5,1,6)],
  [up(6,5)],
  [up(6,0),ox(5,1,0,{strides:5})],
  [ox(3,1,4)]]}
],
11:[
 // Versailles, 2024. The rail is close on three sides, and at the far end lies the pool. Short lines that begin out of a
 // turn, two combinations, and the last fence towards the stand where the noise comes from.
 {id:'masters311',question:'Five strides from 3 to 4 ride forward, the double comes six seconds later. Then the triple, where the second and third part want him short again.',name:'Grand Prix of Versailles',lines:[
  [ox(14,.95,0)],
  [up(6,1)],
  [ox(6,1,2),up(4,3,{strides:5})],
  [up(8,4,{part:1}),ox(12,.95,4,{strides:1,part:2})],
  [ox(3,1.04,6)],
  [up(5,5),ox(4,1.04,5,{strides:6})],
  [ox(10,.9,2,{part:1}),up(11,2,{strides:2,part:2}),up(11,2,{strides:1,part:3,more:.35})],
  [ox(2,1.08,1),up(2,3,{strides:4})],
  [ox(0,1.1,0)]]},
 {id:'gp311s',question:'The turn from 4 to 5 runs along the pool. Whoever trusts it saves two seconds there, and has the double in front of him at once.',name:'Speed class',mode:3,lines:[
  [ox(12,.95,3)],
  [up(6,1),ox(6,1,5,{strides:5})],
  [up(4,0)],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:1,part:2})],
  [ox(4,1.04,6),up(3,4,{strides:4})],
  [ox(3,1.04,3)]]},
 {id:'gp311m',question:'Six strides from 2 to 3 and five from 5 to 6, both towards the great stand. He looks up at it, and forgets the pole in front of him.',name:'Nations Cup',lines:[
  [up(12,2)],
  [ox(8,.95,1),up(5,4,{strides:6})],
  [up(9,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(4,1.04,0),up(3,5,{strides:5})],
  [ox(4,1.04,6)],
  [ox(10,.95,2,{part:1}),up(11,2,{strides:1,part:2,more:.35})],
  [up(3,3),ox(1,1.08,4,{strides:4})]]},
 {id:'challenge311',question:'Three combinations in thirteen fences. Between the first two he has time to breathe, between the last two he has none.',name:'Grand Prix qualifier',lines:[
  [ox(15,.9,1)],
  [up(8,3),ox(6,1,5,{strides:6})],
  [up(9,2,{part:1}),ox(11,1,2,{strides:2,part:2})],
  [up(3,1),ox(4,1.04,4,{strides:5})],
  [up(3,0)],
  [ox(9,.95,6,{part:1}),up(11,6,{strides:1,part:2,more:.35})],
  [ox(3,1.04,3)],
  [up(9,2,{part:1}),up(11,2,{strides:1,part:2}),ox(11,.95,2,{strides:2,part:3})],
  [ox(0,1.1,4)]]},
 {id:'masters311s',question:'Six strides from 3 to 4 and five from 7 to 8. Ride the first of them as if it were five, and the second one waits for you.',name:'Small Grand Prix',lines:[
  [up(14,4)],
  [ox(9,.9,3)],
  [up(8,1),ox(7,.95,2,{strides:6})],
  [up(10,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(5,1,0)],
  [up(4,1),ox(4,1.04,6,{strides:5})],
  [up(3,5)]]}
]}
