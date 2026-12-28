// The courses for the rings that stand in the game in their real size (floors in small.ts). The
// number in an id is that of the venue plus 300. Grand Prix, speed class, classic and derby in this order,
// and the Small Grand Prix behind them. See drawn.ts for the words and tools/courses/draw.ts for the plans.
// The names are those that stand on a start list there.
import type {Design,Fence} from './drawn'
export const up=(drop:number,style:number,more:Partial<Fence>={}):Fence=>({drop,style,...more})
export const ox=(drop:number,l:number,style:number,more:Partial<Fence>={}):Fence=>({drop,l,style,...more})
export const realCourses:Record<number,Design[]>={19:[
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
