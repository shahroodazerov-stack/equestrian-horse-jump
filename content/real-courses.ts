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
 {id:'gp311m',question:'Six strides from 2 to 3 and five from 5 to 6, both towards the big stand. Horses look up at the crowd there and touch the pole in front.',name:'Nations Cup',lines:[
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
],
12:[
 // Chantilly, in July. A hundred metres by a hundred and fifty of old turf before the Great Stables: the long
 // side pulls him along, the ground is hard, and the triple of timber stands across the middle.
 {id:'masters312',question:'Six strides from 3 to 4 along the stables, and at the end of them the triple. He comes to it long and fast, and the last part is an upright.',name:'Grand Prix of Chantilly',lines:[
  [up(14,3)],
  [ox(8,.95,0)],
  [up(5,1),ox(4,1.04,2,{strides:6})],
  [ox(8,.95,4,{part:1}),ox(9,.95,4,{strides:2,part:2}),up(10,4,{strides:1,part:3,more:.35})],
  [up(4,6)],
  [ox(4,1.04,5),up(3,7,{strides:5})],
  [ox(2,1.1,1)],
  [up(7,2,{part:1}),ox(11,.95,2,{strides:1,part:2})],
  [up(3,3)],
  [up(2,0),ox(0,1.1,0,{strides:6})]]},
 {id:'gp312s',question:'From 6 to 7 one can gallop the whole length of the stables. Turn inside the flower bed after 7 and you have won.',name:'Speed class',mode:3,lines:[
  [ox(12,.95,1)],
  [up(6,3)],
  [up(7,0),ox(6,1,5,{strides:5})],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:1,part:2})],
  [up(4,6)],
  [ox(4,1,1)],
  [up(6,7),ox(5,1.04,3,{strides:6})],
  [ox(3,1.04,0)]]},
 {id:'gp312m',question:'The open water lies on the diagonal, and four strides behind it stands a white upright on thin cups.',name:'Prix of the Domaine',lines:[
  [ox(12,.9,0)],
  [up(6,1),ox(6,1,3,{strides:6})],
  [up(7,5)],
  [{drop:0,l:3.8,style:0,water:true}],
  [ox(10,.95,2,{part:1}),up(11,2,{strides:2,part:2})],
  [ox(4,1.04,6)],
  [up(6,7),ox(5,1,7,{strides:5})],
  [up(9,4,{part:1}),up(10,4,{strides:1,part:2,more:.35})],
  [ox(1,1.08,0)]]},
 {id:'challenge312',question:'Thirteen fences. The five strides from 8 to 9 lead away from the gate, and he would rather go the other way.',name:'Grand Prix qualifier',lines:[
  [ox(14,.9,1)],
  [up(7,0)],
  [ox(6,1,3),up(5,3,{strides:5})],
  [up(9,2,{part:1}),ox(12,.95,2,{strides:2,part:2})],
  [ox(4,1.04,5)],
  [up(5,6)],
  [ox(4,1.04,1),up(4,7,{strides:5})],
  [ox(10,.9,4,{part:1}),up(11,4,{strides:1,part:2}),ox(12,.9,4,{strides:2,part:3,more:-.25})],
  [up(3,3)],
  [ox(0,1.1,0)]]},
 {id:'masters312s',question:'Six strides from 3 to 4 and five from 7 to 8, both down the long side. The grass is dry, so keep him together in the last turn.',name:'Small Grand Prix',lines:[
  [up(13,1)],
  [ox(9,.9,3)],
  [up(7,2),ox(7,.95,2,{strides:6})],
  [up(9,4,{part:1}),ox(12,.95,4,{strides:1,part:2})],
  [ox(5,1,0)],
  [up(6,6)],
  [up(6,5),ox(5,1,5,{strides:5})],
  [ox(3,1,1)]]}
],
13:[
 // La Baule. The Grand Prix is the one of 9 June 2024, fence by fence from the map that Grégory Bodo hung out: fourteen
 // fences and seventeen jumps, with the wall at 3, the treble at 6 and the water at 9 beside the pond. Where they stood is
 // written in tools/courses/measured.ts. The Nations Cup has the water where it always lies.
 {id:'masters313',question:'The water at 9 comes after a turn and an upright, so he sees it late. From 11 to 12 he has four strides to close again after the widest fence, and 12 is narrow.',name:'Grand Prix of La Baule',home:12,lines:[
  [ox(12,1.1,0)],
  [up(5,3)],
  [up(6,5)],
  [ox(4,1.1,1)],
  [ox(5,1.15,2)],
  [up(9,4,{bend:7,part:1,more:-.5}),up(9,4,{strides:1,part:2}),ox(10,1,4,{strides:1,part:3})],
  [up(2,6)],
  [up(1,7)],
  [{drop:0,l:3.8,style:0,water:true}],
  [ox(3,1.15,5)],
  [ox(4,1.3,3),up(6,1,{strides:4,more:.3})],
  [ox(6,1.1,0,{part:1}),ox(8,1,0,{strides:1,part:2}),ox(2,1.15,6,{strides:5,more:.4})]]},
 {id:'gp313s',question:'3 and 4 run down the big stand, away from the gate, and he gets long there. The turn to the double at 5 is where the second is won or lost.',name:'Speed class',mode:3,lines:[
  [ox(12,.95,2)],
  [up(6,1)],
  [up(7,3),ox(6,1,3,{strides:5})],
  [up(9,4,{part:1}),ox(12,.95,4,{strides:2,part:2})],
  [up(4,6)],
  [ox(4,1.04,0),up(5,5,{strides:6})],
  [ox(2,1.04,1)]]},
 {id:'gp313m',question:'Behind the upright at 3 lies the water, and he lands from it galloping. Get him back before 5: from there you turn to the double under the big stand.',name:'Nations Cup',lines:[
  [ox(13,.95,3)],
  [up(7,1)],
  [up(5,7)],
  [{drop:0,l:3.8,style:0,water:true}],
  [ox(6,1.04,5)],
  [up(9,2,{part:1}),ox(12,.95,2,{strides:1,part:2,more:.3}),ox(4,1.04,0,{strides:5,more:.4})],
  [up(4,6)],
  [up(5,5)],
  [ox(4,1.04,1)],
  [up(10,4,{part:1}),up(9,4,{strides:1,part:2}),ox(12,.95,4,{strides:1,part:3})],
  [up(1,6)]]},
 {id:'challenge313',question:'Thirteen fences round the pond. After the treble at 8 the way is long enough to breathe once, and then 9 and 10 want him awake.',name:'Grand Prix qualifier',lines:[
  [ox(15,.9,0)],
  [up(8,1),ox(6,1,1,{strides:6})],
  [up(4,3)],
  [up(9,5,{part:1}),ox(12,.95,5,{strides:2,part:2})],
  [ox(3,1.04,6)],
  [up(5,7)],
  [ox(9,.95,4,{part:1}),up(10,4,{strides:1,part:2,more:.35}),ox(12,.95,4,{strides:2,part:3})],
  [up(5,2),ox(4,1.04,2,{strides:5})],
  [up(3,6)],
  [ox(2,1.08,3)],
  [up(1,0)]]},
 {id:'masters313s',question:'Five strides from 4 to 5 in front of the boxes, six from 7 to 8 under the big stand. Horses look up at both.',name:'Small Grand Prix',lines:[
  [up(14,1)],
  [ox(9,.9,3)],
  [up(6,5)],
  [up(8,6),ox(7,.95,6,{strides:5})],
  [up(10,2,{part:1}),ox(12,.95,2,{strides:2,part:2})],
  [ox(5,1,4),up(5,0,{strides:6})],
  [ox(3,1,3)]]}
],
17:[
 // Rotterdam. The Grand Prix is that of 25 June 2023, thirteen fences and sixteen jumps by Quintin Maertens and Louis Konickx, the Nations Cup that
 // of 20 June 2025 by Bart Vonck, both off the plans of the builders. Where they stood is written in tools/courses/measured.ts.
 {id:'masters317',question:'The treble at 6 runs along the tent with nobody behind you, and then the ring is suddenly full. From 7 to 9 you turn twice under the big stand, and only the horse who waits for you there jumps 12 without a rub.',name:'Grand Prix of Rotterdam',home:11,lines:[
  [up(12,1)],
  [ox(9,1.1,0)],
  [ox(5,1.15,2)],
  [up(6,5),ox(5,1.1,3,{strides:4})],
  [up(9,4,{part:1}),up(8,4,{strides:2,part:2}),ox(8,1.05,4,{strides:1,part:3})],
  [up(3,6)],
  [ox(4,1.15,7),up(4,0,{strides:6})],
  [ox(4,1.15,5)],
  [up(3,3),ox(9,1.1,6,{strides:6,part:1}),up(6,6,{strides:1,part:2,more:.3})],
  [ox(1,1.15,1)]]},
 {id:'gp317s',question:'Everything turns left until the double, and then the clock wants a turn to the right in front of the island. The brave cut it, and the island is closer than it looks.',name:'Speed class',mode:3,lines:[
  [ox(12,.95,2)],
  [up(6,1)],
  [up(7,3),ox(6,1,3,{strides:5})],
  [up(9,4,{part:1}),ox(12,.95,4,{strides:2,part:2})],
  [up(4,6)],
  [ox(4,1.04,0)],
  [up(4,5)],
  [ox(2,1.04,1)]]},
 {id:'gp317m',question:'Seven strides from 3 to 4 across the middle, then a wide turn to the water. The treble at 11 comes last but one, along the tent, when he is tired and the poles are light.',name:'Nations Cup',lines:[
  [ox(12,1.0,3)],
  [up(6,1)],
  [up(6,5),ox(5,1.1,7,{strides:7})],
  [{drop:0,l:3.8,style:0,water:true}],
  [up(4,6)],
  [ox(4,1.15,0)],
  [ox(8,1.05,2,{part:1}),ox(8,1.1,2,{strides:2,part:2,more:.3})],
  [up(3,3)],
  [ox(4,1.15,6)],
  [up(8,4,{part:1}),ox(8,1.05,4,{strides:1,part:2,more:.3}),up(7,4,{strides:1,part:3,more:.3})],
  [ox(2,1.15,1)]]},
 {id:'challenge317',question:'Twelve fences in a ring with five corners. There is less room than it seems from the saddle, and each corner is a different one.',name:'Grand Prix qualifier',lines:[
  [ox(15,.9,0)],
  [up(8,1)],
  [ox(6,1,1)],
  [up(4,3)],
  [up(9,5,{part:1}),ox(12,.95,5,{strides:2,part:2})],
  [ox(3,1.04,6)],
  [up(5,7),ox(4,1.04,2,{strides:5})],
  [ox(9,.95,4,{part:1}),up(10,4,{strides:1,part:2,more:.35})],
  [up(3,6)],
  [ox(2,1.08,3)],
  [up(1,0)]]},
 {id:'masters317s',question:'Five strides from 4 to 5 under the big stand. The row of heads above the rail moves, and he sees it.',name:'Small Grand Prix',lines:[
  [up(14,1)],
  [ox(9,.9,3)],
  [up(6,5)],
  [up(8,6),ox(7,.95,6,{strides:5})],
  [up(10,2,{part:1}),ox(12,.95,2,{strides:2,part:2})],
  [ox(5,1,4)],
  [up(5,0)],
  [ox(3,1,3)]]}
],
6:[
 // Port Hercule: 77 m along the water, and nowhere wider than 32. A ring that is all corners. A long canter
 // is no use here, a short one that stays alive wins.
 {id:'masters306',short:true,question:'Seventy-seven metres, and the water on one side. From 1 to 2 you are on a curve already, and there is no long line to breathe on. Keep the canter short and alive.',name:'Grand Prix de Monaco',lines:[
  [up(16,1)],[ox(8,.95,5,{bend:5})],
  [up(3,1),ox(4,1.04,2,{strides:4})],
  [ox(9,.95,3,{part:1}),up(10,3,{strides:1,part:2,more:.35})],
  [up(1,0)],
  [up(9,2,{part:1}),up(11,2,{strides:1,part:2}),ox(11,.95,2,{strides:2,part:3})],
  [ox(0,1.08,4)]]},
 {id:'gp306s',short:true,question:'Seven fences and six corners. Whoever looks at the next one in the air is already turning.',name:'Prix du Port Hercule',mode:3,lines:[
  [ox(12,.95,3)],
  [up(7,1)],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:1,part:2})],
  [up(3,0)],
  [ox(4,1.04,6)],
  [up(4,4)],
  [ox(1,1,3)]]},
 {id:'gp306m',short:true,question:'Left, right, left, from the first fence on. After each one the way changes its hand, so land on the lead you need next.',name:'Prix du Yacht Club',lines:[
  [up(14,2)],[ox(9,.95,1,{bend:5})],
  [up(4,3),ox(4,1.04,0,{strides:4})],
  [up(9,6,{part:1}),ox(12,.95,6,{strides:2,part:2})],
  [ox(10,.95,2,{part:1}),up(11,2,{strides:1,part:2,more:.35})],
  [up(6,4)],
  [ox(1,1.08,4)]]},
 {id:'challenge306',short:true,question:'Twice along the harbour. The second time everything stands closer together, and the treble is out of the tightest corner.',name:'Prix du Quai Albert Ier',lines:[
  [ox(16,.9,1)],
  [up(9,3),ox(7,1,5,{strides:4})],
  [up(9,2,{part:1}),ox(11,1,2,{strides:2,part:2})],
  [ox(2,1.08,6)],
  [up(3,0)],
  [up(9,2,{part:1}),ox(11,.95,2,{strides:2,part:2}),up(12,2,{strides:1,part:3,more:.35})],
  [ox(1,1.08,1)]]},
 {id:'masters306s',short:true,question:'Five corners and not one of them sharp. Turn your head first, then the horse.',name:'Prix de la Condamine',lines:[
  [up(14,4)],
  [ox(8,.9,1)],
  [up(6,2),ox(6,1,0,{strides:4})],
  [up(4,3)],
  [up(11,6,{part:1}),ox(12,.95,6,{strides:2,part:2})],
  [ox(5,1,5)]]}
],28:[
 // Pampelonne: a plain rectangle, 74 m by 32, the shape of the field between the road and the reeds. Two oxers stand one behind the other
 // again and again, as they do there every June.
 {id:'masters328',short:true,question:'Seventy-four metres long and thirty-two wide. From 1 to 2 and from 4 to 5 an oxer stands behind an oxer. He needs canter for the first and there is no room to find it again.',name:'Grand Prix de Saint-Tropez',lines:[
  [ox(15,.9,1)],[ox(9,.95,3,{bend:5})],
  [up(4,2)],
  [ox(8,1,5),ox(5,1.04,0,{strides:4})],
  [up(9,6,{part:1}),ox(11,.95,6,{strides:1,part:2})],
  [up(1,3)],
  [up(9,2,{part:1}),ox(12,.95,2,{strides:2,part:2}),up(11,2,{strides:1,part:3,more:.35})],
  [ox(0,1.08,4)]]},
 {id:'gp328s',short:true,question:'Down the road side, back along the tent. The turns are short, so sit up two strides before each of them and then leave him alone.',name:'Prix de Pampelonne',mode:3,lines:[
  [up(12,0)],
  [ox(8,.95,2)],
  [ox(10,.95,5,{part:1}),up(9,5,{strides:1,part:2,more:.35})],
  [up(3,3)],
  [ox(4,1,1)],
  [up(5,6)],
  [ox(1,1,4)]]},
 {id:'gp328m',short:true,question:'Two pairs of oxers and nothing high behind them. Ride forward, stay quiet with your hands, and look for the next line early.',name:'Prix de Ramatuelle',lines:[
  [up(14,3)],[ox(9,.95,6,{bend:5})],
  [ox(7,1,1),ox(4,1.04,2,{strides:4})],
  [up(10,0,{part:1}),ox(12,.95,0,{strides:2,part:2})],
  [up(3,5)],
  [ox(10,.95,4,{part:1}),up(11,4,{strides:1,part:2,more:.35})],
  [ox(1,1.08,3)]]},
 {id:'challenge328',short:true,question:'Longer than the others by a whole turn. The treble comes when he is tired, and the last oxer when you are.',name:'Prix du Golfe de Saint-Tropez',lines:[
  [ox(16,.9,5)],
  [up(9,1),ox(7,1,3,{strides:4})],
  [ox(11,.95,2,{part:1}),up(10,2,{strides:1,part:2,more:.35})],
  [ox(2,1.08,0)],
  [up(3,4)],
  [up(10,6,{part:1}),ox(12,.95,6,{strides:2,part:2}),up(12,6,{strides:1,part:3,more:.35})],
  [ox(1,1.08,2)]]},
 {id:'masters328s',short:true,question:'An oxer behind an oxer, from 3 to 4. Come out of the turn with canter, and the rest happens by itself.',name:'Prix de l’Escalet',lines:[
  [up(14,1)],
  [ox(8,.9,4)],
  [ox(7,.95,3),ox(6,1,5,{strides:4})],
  [up(4,0)],
  [up(11,2,{part:1}),ox(12,.95,2,{strides:2,part:2})],
  [ox(5,1,6)]]}
],29:[
 // Hipodromo Manuel Possolo: the old grass of Cascais, round at both ends. No corner to wait in: he canters round the
 // ends and lands on the next line before he has been collected.
 {id:'masters329',question:'The ends of this ring are round. He comes out of them galloping, and 2, 5 and 8 stand right behind the curve. Sit up while you are still turning.',name:'Grande Prémio de Cascais',lines:[
  [ox(16,.85,1)],
  [up(3,4),ox(4,1.04,5,{strides:5})],
  [ox(8,1,2,{part:1}),up(9,2,{strides:1,part:2,more:.3})],
  [up(1,3)],
  [ox(2,1.08,0),up(1,1,{strides:4,more:-.4})],
  [ox(1,1.1,6)],
  [up(9,4,{part:1}),up(11,4,{strides:1,part:2}),ox(11,.95,4,{strides:2,part:3})],
  [up(0,2)],
  [ox(0,1.1,1)]]},
 {id:'gp329s',question:'Up along the stand, down along the white tent. On grass one can turn on one hind leg, if the studs hold.',name:'Prémio Guincho',mode:3,lines:[
  [ox(12,.95,3)],
  [up(6,1),ox(6,1,5,{strides:5})],
  [up(3,0)],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:1,part:2})],
  [ox(4,1.04,6)],
  [up(4,4)],
  [ox(3,1.04,3)]]},
 {id:'gp329m',question:'Six strides from 1 to 2, five from 3 to 4, four from 6 to 7. The distances get shorter while he gets longer.',name:'Prémio Cidadela',lines:[
  [up(14,2),ox(9,.95,1,{strides:6})],
  [up(3,4),ox(3,1.04,5,{strides:5})],
  [ox(10,.95,3,{part:1}),up(11,3,{strides:1,part:2,more:.35})],
  [ox(3,1.08,6),up(1,1,{strides:4})],
  [up(9,2,{part:1}),ox(12,.95,2,{strides:2,part:2})],
  [ox(1,1.08,0)]]},
 {id:'challenge329',question:'Fifteen jumps on grass that has been ridden on since Thursday. Keep off the worn ground in front of the oxers and he will find his feet.',name:'Prémio Boca do Inferno',lines:[
  [ox(16,.9,1)],
  [up(8,3),ox(7,1,5,{strides:5})],
  [up(9,2,{part:1}),ox(11,1,2,{strides:2,part:2})],
  [ox(4,1.04,4)],
  [ox(9,.95,6,{part:1}),up(11,6,{strides:1,part:2,more:.35})],
  [up(3,3),ox(3,1.04,5,{strides:4})],
  [up(2,0)],
  [up(9,2,{part:1}),up(11,2,{strides:1,part:2}),ox(11,.95,2,{strides:2,part:3})],
  [ox(2,1.08,1)]]},
 {id:'masters329s',question:'Two half circles and four straight lines. Ride the half circles, and the lines are there.',name:'Prémio Marechal Carmona',lines:[
  [up(14,4)],
  [ox(9,.9,3)],
  [ox(8,.9,1),up(7,2,{strides:5})],
  [ox(6,1,0)],
  [up(10,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [up(4,5)],
  [ox(3,1.04,4)]]}
],30:[
 // The Sunshine Tour on its great lawn. The field is as long as a street: whole lines at a gallop, then a turn round the ditches.
 {id:'masters330',question:'A hundred and sixty metres of lawn. Gallop where it is empty, and be back in your canter five strides before the next line.',name:'Gran Premio de Montenmedio',lines:[
  [up(15,1)],
  [ox(8,.95,5),up(8,3,{strides:6})],
  [ox(5,1.04,4)],
  [up(9,2,{part:1}),ox(11,.95,2,{strides:2,part:2})],
  [ox(3,1.04,6),up(2,1,{strides:5})],
  [ox(1,1.1,4)],
  [up(9,0,{part:1}),ox(11,.95,0,{strides:1,part:2}),up(11,0,{strides:2,part:3})],
  [up(1,3),ox(0,1.1,5,{strides:6})]]},
 {id:'gp330s',question:'One long line of seven. In six he is faster, and flat at the double that follows.',name:'Premio Montenmedio',mode:3,lines:[
  [ox(12,.95,3)],
  [up(6,1),ox(6,1,5,{strides:7})],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:1,part:2})],
  [up(3,0)],
  [ox(4,1.04,6),up(3,4,{strides:5})],
  [ox(3,1.04,3)]]},
 {id:'gp330m',question:'Two related distances, five strides and six. Walk both of them twice.',name:'Premio Ciudad de Barbate',lines:[
  [up(12,2)],
  [ox(8,.95,1),up(5,4,{strides:6})],
  [up(9,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(4,1.04,5)],
  [up(9,6,{part:1}),ox(12,.95,6,{strides:2,part:2})],
  [up(2,1),ox(3,1.04,2,{strides:5})],
  [up(1,4)]]},
 {id:'challenge330',question:'Sixteen efforts once round the whole field. He needs his breath at the last three.',name:'Premio Ciudad de Vejer',lines:[
  [ox(16,.9,1)],
  [up(8,3),ox(6,1,5,{strides:6})],
  [up(9,2,{part:1}),ox(11,1,2,{strides:2,part:2})],
  [ox(4,1.04,4)],
  [up(3,1),up(3,0,{strides:5})],
  [ox(9,.95,6,{part:1}),up(11,6,{strides:1,part:2,more:.35})],
  [ox(3,1.04,3)],
  [up(9,2,{part:1}),up(11,2,{strides:1,part:2}),ox(11,.95,2,{strides:2,part:3})],
  [up(2,1),ox(0,1.1,4,{strides:6})]]},
 {id:'masters330s',question:'Two lines of six strides. The lawn makes them look like five.',name:'Premio Costa de la Luz',lines:[
  [up(14,4)],
  [ox(9,.9,3)],
  [ox(8,.9,1),up(6,2,{strides:6})],
  [up(10,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(5,1,0)],
  [up(4,1),ox(4,1.04,6,{strides:6})],
  [up(3,5)]]}
],31:[
 // The Olympic ring of the Real Club de Polo, 119 m by 72 of pale sand with a hedge round it. Here the Nations Cups of a
 // whole year are decided. After each wide fence stands a high one: he has to open up and to close again, over and over.
 {id:'masters331',question:'Open and close. Three oxers have an upright four strides behind them. Land, sit up, and be shorter before he has noticed.',name:'Copa Ciutat de Barcelona',lines:[
  [ox(14,.95,1),up(9,4,{strides:4})],
  [ox(5,1.04,5)],
  [ox(9,.95,3,{part:1}),up(11,3,{strides:1,part:2,more:.35})],
  [ox(1,1.1,6),up(1,1,{strides:4})],
  [up(9,2,{part:1}),up(11,2,{strides:1,part:2}),ox(11,.95,2,{strides:2,part:3})],
  [up(1,3)],
  [ox(1,1.1,5),up(0,4,{strides:4})],
  [ox(0,1.1,0)]]},
 {id:'gp331s',question:'Oxer, four strides, upright. Twice. In three strides nobody is short enough for the second.',name:'Premi Diagonal',mode:3,lines:[
  [up(12,3)],
  [ox(6,1,5),up(5,1,{strides:4})],
  [up(3,0)],
  [ox(8,.95,2,{part:1}),up(11,2,{strides:1,part:2,more:.35})],
  [ox(4,1.04,6),up(3,4,{strides:4})],
  [ox(3,1.04,3)]]},
 {id:'gp331m',question:'Wide and then high, three times. The first double turns it round: there it is high and then wide.',name:'Premi Pedralbes',lines:[
  [up(12,2)],
  [ox(8,.95,1),up(5,4,{strides:4})],
  [up(9,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(3,1.04,0),up(3,5,{strides:4})],
  [ox(4,1.04,6)],
  [ox(10,.95,2,{part:1}),up(11,2,{strides:1,part:2,more:.35})],
  [up(3,3)]]},
 {id:'challenge331',question:'Eight oxers, and behind almost every one of them something high. It is won by the rider who can shorten him on the last line too.',name:'Final de la Copa de les Nacions',lines:[
  [ox(16,.9,1)],
  [ox(7,1,5),up(7,3,{strides:4})],
  [up(9,2,{part:1}),ox(11,1,2,{strides:2,part:2})],
  [ox(3,1.04,4),up(3,0,{strides:5})],
  [ox(9,.95,6,{part:1}),up(11,6,{strides:1,part:2,more:.35})],
  [ox(2,1.08,3)],
  [up(9,5,{part:1}),up(11,5,{strides:1,part:2}),ox(11,.95,5,{strides:2,part:3})],
  [up(2,1)],
  [ox(1,1.1,2),up(1,4,{strides:4})]]},
 {id:'masters331s',question:'After each oxer five quiet strides. Use the first two of them to sit up.',name:'Premi Reial Club de Polo',lines:[
  [up(14,4)],
  [ox(9,.9,3)],
  [ox(8,.9,1),up(6,2,{strides:5})],
  [ox(6,1,0)],
  [up(10,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(4,1.04,6),up(4,5,{strides:5})],
  [ox(3,1.04,1)]]}
],18:[
 // Falsterbo. All five are courses of the show itself, by Frank Rothenberger and his crew, read in metres off the
 // plans that were pinned up for the riders in July 2025 and 2026. docs/venues/falsterbo.md has the table.
 {id:'masters318',question:'The fourteen fences of the Grand Prix of 12 July 2026. The open water comes at 5 and the treble straight after it, one stride and two. From 9 to the double at 10 it is seven short strides or six long ones.',name:'Falsterbo Grand Prix',lines:[
  [ox(14,.95,1)],
  [up(6,3)],
  [ox(5,1.04,4)],
  [up(4,2)],
  [water()],
  [ox(10,.9,3,{part:1}),ox(9,.9,3,{strides:1,part:2}),up(7,3,{strides:2,part:3,more:-.25})],
  [up(2,5)],
  [ox(4,1.06,6)],
  [up(3,0),up(8,2,{strides:7,more:-.7,part:1}),ox(9,.9,2,{strides:1,part:2})],
  [up(2,1)],
  [up(4,4),ox(1,1.1,5,{strides:6,more:.3})],
  [up(0,3)]]},
 {id:'gp318s',question:'The course against the clock from 2025. Four forward strides from 2 to 3, and at 5 you come round the hedges into six long ones. The turn back to 9 decides it.',name:'Stiftelsen Prize',mode:3,lines:[
  [ox(14,.95,2)],
  [up(8,1),ox(6,1,5,{strides:4,more:.5})],
  [up(8,3,{part:1}),up(7,3,{strides:1,part:2,more:.2})],
  [ox(4,1.02,4),up(4,0,{strides:6,more:.7})],
  [ox(9,.95,6,{part:1}),up(9,6,{strides:1,part:2,more:.2}),ox(5,1.02,1,{strides:6,more:.7})],
  [up(3,3)],
  [up(2,5)],
  [ox(2,1.06,4)]]},
 {id:'gp318m',question:'The course of the Nations Cup of 2026. A narrow fence at 2, the water at 6 out of a short turn, and at the end the whole long side: a triple bar, two strides, and six more to the last.',name:'Falsterbo Nations Cup',home:10,lines:[
  [ox(14,.95,3)],
  [up(9,1,{wide:2.5})],
  [ox(7,1,4),ox(5,1.02,5,{strides:5,more:.5})],
  [up(5,2)],
  [water()],
  [up(4,0),ox(4,1.04,1,{strides:4,more:.5})],
  [up(8,3,{part:1}),up(7,3,{strides:1,part:2,more:.1}),ox(8,.95,3,{strides:1,part:3})],
  [up(2,6)],
  [ox(8,1.1,4,{part:1}),up(6,4,{strides:2,part:2,more:.2}),ox(1,1.08,2,{strides:6,more:.4})]]},
 {id:'challenge318',question:'The first qualifier for the Grand Prix, 2025. The double at 4 rides in two strides and is followed by six short ones. From 11 the way opens, and the last oxer stands forty metres on along the guests.',name:'Grand Prix qualifier',lines:[
  [ox(14,.95,5)],
  [up(8,2)],
  [ox(6,1,1)],
  [ox(9,.95,3,{part:1}),up(9,3,{strides:2,part:2,more:.3}),ox(5,1.02,4,{strides:6,more:-.6})],
  [up(4,0)],
  [up(5,6,{wide:2.6})],
  [ox(4,1.04,2)],
  [ox(4,1.04,1)],
  [up(8,3,{part:1}),ox(9,.9,3,{strides:1,part:2})],
  [up(2,5)],
  [ox(0,1.1,4)]]},
 {id:'masters318s',question:'The 1.45 m class of 2026. Both doubles have time in front of them. From 9 to 10 it is five quiet strides along the stand.',name:'Falsterbo Small Grand Prix',lines:[
  [ox(14,.9,1)],
  [up(10,0)],
  [ox(8,.95,5)],
  [ox(10,.9,3,{part:1}),up(10,3,{strides:2,part:2,more:.2})],
  [ox(6,1,4)],
  [up(5,2)],
  [up(10,6,{part:1}),ox(9,.9,6,{strides:1,part:2})],
  [up(4,1)],
  [ox(5,1.02,5),up(3,3,{strides:5,more:-.8})],
  [ox(0,1.06,2)]]}
],19:[
 // The International Arena at Wellington, 79 by 110 metres, with its two bandstands in the long axis. Whoever
 // builds here has to go round them, so the lines lie along the sides and across the ends, and the middle is a turn.
 {id:'masters319',question:'Six strides from 2 to 3 with the gate behind you, five from 8 to 9 with the crowd before you. The treble stands between, and it wants neither of the two canters.',name:'Saturday Night Grand Prix',lines:[
  [up(13,4)],
  [ox(8,.95,1),up(4,2,{strides:6,more:.2})],
  [ox(2,1.04,5)],
  [up(5,3,{part:1}),ox(9,.95,3,{strides:2,part:2})],
  [up(0,0)],
  [ox(9,.95,4,{part:1}),up(8,4,{strides:1,part:2}),up(10,4,{strides:2,part:3})],
  [ox(1,1.08,6),up(1,1,{strides:5,more:.45})],
  [up(0,5)],
  [ox(0,1.1,0)]]},
 {id:'gp319s',question:'Five strides from 2 to 3 or four, and nobody has seen the four yet. It is made up in the turn to 6, or it is not made up.',name:'Speed Class 1.45 m',mode:3,lines:[
  [ox(12,.95,3)],
  [up(6,1),ox(7,1,5,{strides:5})],
  [up(3,0)],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:1,part:2})],
  [ox(4,1.04,6)],
  [up(3,4),up(2,3,{strides:6})]]},
 {id:'gp319m',question:'The first line asks for a steady hand and the last one for leg. In between two doubles, one from each rein.',name:'Championship Jumper Classic',lines:[
  [up(12,2)],
  [ox(8,.95,1),up(5,4,{strides:6,more:.6})],
  [ox(10,.95,3,{part:1}),up(11,3,{strides:1,part:2,more:.35})],
  [ox(2,1.08,5)],
  [up(1,0)],
  [up(9,6,{part:1}),ox(12,.95,6,{strides:2,part:2})],
  [ox(3,1.04,1)],
  [up(0,2),ox(0,1.1,4,{strides:5,more:.4})]]},
 {id:'challenge319',question:'Twice round both bandstands. After the treble he is tired and the way to 9 is long: let him breathe there, and nowhere else.',name:'Winter Derby',lines:[
  [ox(16,.9,1)],
  [up(8,3),ox(6,1,5,{strides:6})],
  [up(9,2,{part:1}),ox(11,1,2,{strides:2,part:2})],
  [ox(4,1.04,4)],
  [up(3,1)],
  [up(9,2,{part:1}),up(11,2,{strides:1,part:2}),ox(11,.95,2,{strides:2,part:3})],
  [up(3,6),up(2,3,{strides:5})],
  [ox(2,1.08,5)],
  [up(1,1)],
  [ox(0,1.1,4)]]},
 {id:'masters319s',question:'One line of six strides and one double. Everything else is a single fence with room before it.',name:'Small Grand Prix',lines:[
  [up(14,4)],
  [ox(9,.9,3)],
  [ox(8,.9,1),up(6,2,{strides:6})],
  [up(10,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(5,1,0)],
  [up(4,5)],
  [ox(3,1.04,6)],
  [up(3,1)]]}
],21:[
 // The lawn of Governors Island, 40 by 83 metres. The first is built after the plan of September 2022: two long lines beside
 // the tent, the treble out of the short turn and the way home before the stands. In a ring so narrow every line ends in a turn.
 {id:'masters321',question:'Five strides to the double at 5 along the tent, and then the treble out of the short turn. The last line runs home before the stands.',name:'Grand Prix of New York',home:12,lines:[
  [ox(12,.95,1)],
  [up(7,4)],
  [ox(5,1,0),ox(9,.95,2,{strides:5,part:1}),up(6,2,{strides:1,part:2,more:.35})],
  [ox(3,1.04,6)],
  [up(8,2,{part:1}),up(7,2,{strides:2,part:2}),ox(9,.95,2,{strides:1,part:3})],
  [up(2,5),ox(1,1.08,4,{strides:4})],
  [ox(0,1.08,0),up(1,3,{strides:4})]]},
 {id:'gp321s',question:'The four strides from 2 to 3 ride like three and a half. The turn to 6 is where the class is won.',name:'Speed Class 1.45 m',mode:3,home:12,lines:[
  [ox(12,.95,2)],
  [up(6,1),ox(6,1,5,{strides:4})],
  [up(3,0)],
  [up(8,3,{part:1}),ox(11,.95,3,{strides:1,part:2})],
  [ox(4,1.04,6)],
  [up(2,4)]]},
 {id:'gp321m',question:'Two related lines and a double that comes up quickly out of the corner by the gate.',name:'Two Phases 1.45 m',home:12,lines:[
  [ox(13,.9,4)],
  [up(6,1),ox(8,.95,3,{strides:5})],
  [up(3,5)],
  [ox(10,.95,2,{part:1}),up(11,2,{strides:1,part:2,more:.35})],
  [ox(3,1.04,0)],
  [up(1,6),ox(0,1.08,1,{strides:4})]]},
 {id:'challenge321',question:'Thirteen efforts in a ring this small are a test of the brakes. Bring him back before the treble, not in it.',name:'Governors Island Derby',home:12,lines:[
  [up(14,3)],
  [ox(8,.95,1),up(5,5,{strides:5})],
  [up(9,2,{part:1}),ox(11,1,2,{strides:2,part:2})],
  [ox(4,1,4)],
  [up(9,6,{part:1}),up(11,6,{strides:1,part:2}),ox(11,.95,6,{strides:2,part:3})],
  [ox(2,1.04,3)],
  [up(1,1),ox(0,1.08,5,{strides:4})]]},
 {id:'masters321s',question:'One double and one line of five. The rest are single fences with a turn between them.',name:'Small Grand Prix',home:12,lines:[
  [ox(13,.9,4)],
  [up(8,3)],
  [up(9,2,{part:1}),ox(11,.95,2,{strides:2,part:2})],
  [ox(6,.95,1),up(5,1,{strides:5})],
  [up(4,5)],
  [ox(3,1.04,0)]]},
 {id:'dash321',question:'Five fences and four short turns. There is a wide way round each of them and one inside the fence before, and the inside one at 4 is worth the most.',name:'Governors Island Sprint',mode:3,home:12,lines:[
  [ox(12,.95,1)],
  [up(8,2),ox(7,1,5,{strides:4})],
  [up(5,3)],
  [ox(4,1.04,0)]]}
],20:[
 // The beach between 21st and 22nd Street, 40 by 83 metres. The long tent stands on one side and the sea on the other, and the gate is
 // next to the water. The lines run along both sides, the combinations across, as in the pictures of April 2026.
 {id:'masters320',question:'Five strides from 2 to 3 and four from 6 to 7, both with the tent beside you. The treble at 8 comes straight out of the turn after that.',name:'Grand Prix of Miami Beach',home:12,lines:[
  [up(13,4)],
  [ox(9,.95,1),up(6,2,{strides:5})],
  [ox(5,1,5)],
  [up(8,3,{part:1}),ox(9,.95,3,{strides:1,part:2,more:.35})],
  [up(3,0),ox(2,1.04,6,{strides:4})],
  [ox(9,.95,2,{part:1}),up(8,2,{strides:2,part:2}),up(8,2,{strides:1,part:3})],
  [up(1,4),ox(0,1.08,1,{strides:4})]]},
 {id:'gp320s',question:'The turn from 4 to the double can go inside the third fence. Whoever does that has to be straight again in three strides.',name:'Speed Class 1.45 m',mode:3,home:12,lines:[
  [up(12,2)],
  [ox(8,.95,5)],
  [up(6,1),ox(6,1,3,{strides:5})],
  [up(3,0)],
  [ox(11,.95,3,{part:1}),up(8,3,{strides:2,part:2})],
  [ox(3,1.04,6)]]},
 {id:'gp320m',question:'A double early, a double late and four strides from 5 to 6. The last oxer is jumped towards the gate and he will want to run at it.',name:'Two Phases 1.45 m',home:12,lines:[
  [ox(13,.95,2)],
  [up(9,6,{part:1}),up(10,6,{strides:1,part:2,more:.35})],
  [ox(4,1.04,5)],
  [up(5,3),ox(4,1,1,{strides:4})],
  [up(2,0)],
  [ox(10,.95,4,{part:1}),up(8,4,{strides:1,part:2})],
  [ox(1,1.08,1)]]},
 {id:'challenge320',question:'A double and a treble, both after a short turn. Keep something for the five strides at the end.',name:'Miami Beach Derby',home:12,lines:[
  [up(14,1)],
  [ox(9,.95,5)],
  [up(8,3),ox(7,1,0,{strides:4})],
  [up(9,2,{part:1}),ox(11,1,2,{strides:1,part:2})],
  [ox(4,1.04,6)],
  [ox(11,.95,3,{part:1}),up(10,3,{strides:1,part:2}),up(10,3,{strides:2,part:3})],
  [up(2,5),ox(1,1.08,1,{strides:5})]]},
 {id:'masters320s',question:'The double at 4 is short for a big horse. After it there is room to put him back together.',name:'Small Grand Prix',home:12,lines:[
  [up(13,4)],
  [ox(9,.9,3)],
  [up(7,2)],
  [ox(8,.95,1,{part:1}),up(10,1,{strides:1,part:2,more:-.2})],
  [ox(5,1,0)],
  [up(4,6),ox(3,1.04,5,{strides:5})]]},
 {id:'dash320',question:'Five fences. At 2 and at 5 one can turn inside the fence before, everywhere else the wide way is as quick.',name:'Collins Park Sprint',mode:3,home:12,lines:[
  [up(12,1)],
  [ox(9,.95,5)],
  [up(6,3),ox(6,1,2,{strides:4})],
  [up(3,0)]]}
],22:[
 // The grass of Campo Marte, 82 by 117 metres. The timber kiosk with its flower beds stands where a builder would like to have his
 // middle, so the lines go round it; the gate lies in the corner behind the last fence, and horses draw towards it.
 {id:'masters322',question:'Five strides from 2 to 3 on the kiosk side, six from 9 to 10 under the tents. The treble comes off a long gallop and the grass there runs a little downhill.',name:'Gran Premio de la Ciudad de México',home:12,lines:[
  [ox(15,.9,3)],
  [up(7,1),ox(7,1,5,{strides:5,more:.3})],
  [up(8,4,{part:1}),ox(11,.95,4,{strides:2,part:2})],
  [up(2,0)],
  [ox(3,1.06,2)],
  [ox(9,.95,6,{part:1}),up(9,6,{strides:1,part:2}),up(10,6,{strides:2,part:3})],
  [ox(2,1.08,5)],
  [up(1,3),ox(1,1.04,1,{strides:6})],
  [up(0,4)]]},
 {id:'gp322s',question:'After 4 there are two ways to the double, round the kiosk or in front of it. In front saves a second and costs the straight approach.',name:'Speed Class 1.45 m',mode:3,home:12,lines:[
  [up(12,2)],
  [ox(8,.95,5)],
  [up(5,1),ox(6,1,3,{strides:6})],
  [up(9,4,{part:1}),ox(11,.95,4,{strides:1,part:2,more:.3})],
  [up(3,0)],
  [ox(4,1.04,6)],
  [up(2,5)]]},
 {id:'gp322m',question:'Two doubles from opposite reins and seven strides at the end. Count them on the course walk, on grass they ride short.',name:'Two Phases 1.45 m',home:12,lines:[
  [ox(13,.95,1)],
  [up(8,3,{part:1}),ox(11,.95,3,{strides:2,part:2})],
  [up(4,0),ox(5,1,5,{strides:5})],
  [ox(3,1.04,2)],
  [ox(10,.95,6,{part:1}),up(8,6,{strides:1,part:2})],
  [up(2,4)],
  [up(1,1),ox(0,1.08,5,{strides:7})]]},
 {id:'challenge322',question:'The air is thin at 2,200 metres. Whoever rides the first half slowly has a horse for the second.',name:'Campo Marte Derby',home:12,lines:[
  [ox(16,.9,1)],
  [up(9,3)],
  [ox(7,1,5),up(6,5,{strides:6})],
  [up(9,2,{part:1}),ox(11,1,2,{strides:2,part:2})],
  [ox(4,1.04,4)],
  [up(3,0)],
  [up(9,6,{part:1}),up(11,6,{strides:1,part:2}),ox(11,.95,6,{strides:2,part:3})],
  [ox(3,1.06,1)],
  [up(2,3),ox(2,1,5,{strides:5})],
  [ox(0,1.1,4)]]},
 {id:'masters322s',question:'A course for a young horse that has never seen a kiosk. The only double is wide and everything after it is single.',name:'Small Grand Prix',home:12,lines:[
  [up(14,4)],
  [ox(9,.9,1)],
  [up(7,2),ox(8,.95,5,{strides:6})],
  [up(10,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(5,1,0)],
  [up(4,6)],
  [ox(3,1.04,1)],
  [up(3,5)]]}
],23:[
 // The eastern ring at the lagoon, 102 by 66 metres, narrow and round at the far end. Its gate is in the corner by the avenue, where the
 // pair comes over from the other ring, and the clubhouse with everybody at their tables is on the left the whole way.
 {id:'masters323',question:'Six strides from 2 to 3 straight at the tables, and a horse looks at them instead of the fence. The treble comes back towards the gate, so he draws on, and 8 needs him back at once.',name:'Grande Prêmio Cidade do Rio de Janeiro',home:12,lines:[
  [ox(14,.9,4)],
  [up(6,2),ox(7,1,5,{strides:6})],
  [up(9,1,{part:1}),ox(11,.95,1,{strides:2,part:2})],
  [ox(3,1.06,3)],
  [up(1,6)],
  [ox(9,.95,5,{part:1}),up(9,5,{strides:1,part:2}),up(10,5,{strides:2,part:3})],
  [up(2,0)],
  [ox(2,1.06,2),up(1,4,{strides:5})],
  [ox(0,1.1,1)]]},
 {id:'gp323s',question:'The turn back to 5 is short only for those who land from 4 already looking at it. Under the lamps the double at the rail comes up late.',name:'Prova de Velocidade 1,45 m',mode:3,home:12,lines:[
  [ox(12,.95,3)],
  [up(7,5)],
  [up(9,1,{part:1}),ox(11,.95,1,{strides:1,part:2,more:.3})],
  [ox(4,1,4)],
  [up(3,2),ox(5,1,6,{strides:5})],
  [up(2,0)],
  [ox(3,1.04,3)]]},
 {id:'gp323m',question:'Seven clear, and then the clock runs. The double at 7 stands in the round end of the ring: ride deep into it, or the second part comes too soon.',name:'Prova em Duas Fases 1,45 m',home:12,lines:[
  [up(12,4)],
  [ox(8,.95,1),up(6,3,{strides:5})],
  [up(9,5,{part:1}),ox(11,.95,5,{strides:2,part:2})],
  [ox(4,1.04,2)],
  [up(3,6)],
  [ox(10,.95,0,{part:1}),up(9,0,{strides:1,part:2})],
  [up(2,3),ox(1,1.06,5,{strides:6})]]},
 {id:'challenge323',question:'Twelve numbers in a ring this narrow means turning, and turning takes the canter out of a horse. Keep some of it for the treble at 8.',name:'Derby da Sociedade Hípica',home:12,lines:[
  [ox(15,.9,2)],
  [up(8,5)],
  [ox(6,1,1),up(6,3,{strides:5})],
  [up(9,4,{part:1}),ox(11,1,4,{strides:2,part:2})],
  [up(3,6)],
  [ox(4,1.04,0)],
  [up(9,2,{part:1}),up(11,2,{strides:1,part:2}),ox(11,.95,2,{strides:2,part:3})],
  [ox(3,1.06,5)],
  [up(2,1),ox(2,1,3,{strides:5})],
  [ox(0,1.1,5)]]},
 {id:'masters323s',question:'Friendly distances, but the tables are close to the rail at 3 and plates make a noise. A young horse looks at them, not at the fence.',name:'Small Grand Prix',home:12,lines:[
  [up(13,3)],
  [ox(9,.9,5)],
  [up(7,1),ox(8,.95,3,{strides:5})],
  [up(10,6,{part:1}),ox(12,.95,6,{strides:2,part:2})],
  [ox(5,1,2)],
  [up(4,4)],
  [ox(3,1.04,0)],
  [up(3,5)]]}
]}
