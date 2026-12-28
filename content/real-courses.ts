// The courses for the rings that stand in the game in their real size (floors in small.ts). The
// number in an id is that of the venue plus 300. Grand Prix, speed class, classic and derby in this order,
// and the Small Grand Prix behind them. See drawn.ts for the words and tools/courses/draw.ts for the plans.
// The names are those that stand on a start list there.
import type {Design,Fence} from './drawn'
export const up=(drop:number,style:number,more:Partial<Fence>={}):Fence=>({drop,style,...more})
export const ox=(drop:number,l:number,style:number,more:Partial<Fence>={}):Fence=>({drop,l,style,...more})
export const realCourses:Record<number,Design[]>={0:[
 // Markopoulo. The rails are bent, so the long sides are five metres wider in the middle than at the ends: a line along the stand can run
 // straight, and whoever follows the rail is late for it.
 {id:'masters300',question:'Seven strides from 3 to 4 along the stand, then a double on the other hand.',name:'Grand Prix of Athens',lines:[
  [ox(14,.95,1)],
  [up(6,4)],
  [ox(6,1,2),up(4,2,{strides:7})],
  [up(9,0,{part:1}),ox(12,.95,0,{strides:1,part:2})],
  [ox(4,1.06,6)],
  [up(5,3),ox(4,1.04,3,{strides:5})],
  [ox(11,.9,5,{part:1}),up(11,5,{strides:1,part:2}),up(12,5,{strides:2,part:3})],
  [up(3,1)],
  [up(2,4),ox(0,1.1,4,{strides:6})]]},
 {id:'gp300s',question:'Six strides from 3 to 4 and five from 7 to 8. A bold horse leaves one out in both.',name:'Speed class',mode:3,lines:[
  [ox(12,.95,6)],
  [up(6,3)],
  [ox(6,1,1),up(5,1,{strides:6})],
  [up(8,4,{part:1}),ox(12,.95,4,{strides:2,part:2})],
  [up(4,0)],
  [ox(5,1.04,2),up(4,2,{strides:5})],
  [ox(3,1.06,5)]]},
 {id:'gp300m',question:'Five strides from 3 to 4, then right round the end of the ring to a double with two strides.',name:'Team competition',lines:[
  [up(12,5)],
  [ox(8,.95,3)],
  [up(6,1),ox(5,1.02,1,{strides:5})],
  [ox(10,.95,2,{part:1}),up(11,2,{strides:2,part:2})],
  [up(4,6)],
  [ox(5,1.04,4)],
  [up(9,0,{part:1}),ox(12,.95,0,{strides:1,part:2})],
  [up(2,3),ox(1,1.08,3,{strides:6})]]},
 {id:'challenge300',question:'A double at 4 and a treble at 9. The four fences between them all come out of a turn.',name:'National championship',lines:[
  [ox(16,.9,2)],
  [up(7,6),ox(6,1,6,{strides:6})],
  [up(9,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(4,1.04,4)],
  [up(4,1)],
  [ox(5,1.02,0)],
  [up(4,2)],
  [ox(10,.95,5,{part:1}),up(11,5,{strides:1,part:2}),ox(13,.9,5,{strides:2,part:3})],
  [up(3,6)],
  [ox(0,1.1,1)]]},
 {id:'masters300s',question:'Six strides from 2 to 3 towards the judges, five from 6 to 7 going away from them.',name:'Small Grand Prix',lines:[
  [up(14,1)],
  [ox(9,.9,5),up(7,5,{strides:6})],
  [ox(7,.95,3)],
  [up(10,4,{part:1}),ox(12,.95,4,{strides:1,part:2})],
  [up(5,2),ox(5,1,2,{strides:5})],
  [up(3,0)],
  [ox(2,1.05,6)]]}
],24:[
 // The centre in the Expo Culture Park. Sixty metres are narrow for a field and wide for a hall: a line over the diagonal has room for
 // six strides, and every other way ends in a turn before the boards.
 {id:'masters324',question:'Six strides from 3 to 4, then a short turn left to the double. At 7 it is five, and the treble comes out of the far corner.',name:'Grand Prix of Shanghai',lines:[
  [ox(14,.95,1)],
  [up(6,4)],
  [ox(6,1,2),up(4,2,{strides:6})],
  [up(9,0,{part:1}),ox(12,.95,0,{strides:1,part:2})],
  [ox(4,1.06,6)],
  [up(5,3),ox(4,1.04,3,{strides:5})],
  [ox(11,.9,5,{part:1}),up(11,5,{strides:2,part:2}),up(12,5,{strides:1,part:3})],
  [up(2,1)],
  [ox(0,1.1,4)]]},
 {id:'gp324s',question:'Four strides from 3 to 4 and from 7 to 8. Leave one out in the first and there is a wall behind it.',name:'Speed class',mode:3,lines:[
  [ox(12,.95,6)],
  [up(6,3)],
  [ox(6,1,1),up(5,1,{strides:4})],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:2,part:2})],
  [up(4,5)],
  [ox(5,1.04,0),up(4,0,{strides:4})],
  [ox(3,1.06,4)]]},
 {id:'gp324m',question:'Five strides to the double at 4 and six away from it to 5, all on one line.',name:'Team competition',lines:[
  [up(12,4)],
  [ox(8,.95,1)],
  [up(6,3)],
  [up(9,2,{part:1}),ox(12,.95,2,{strides:1,part:2})],
  [ox(5,1.02,6),up(4,6,{strides:6})],
  [ox(10,.95,5,{part:1}),up(11,5,{strides:2,part:2})],
  [up(2,0)],
  [ox(1,1.08,1)]]},
 {id:'challenge324',question:'The treble stands at 5, earlier than most riders like it.',name:'Championship of the centre',lines:[
  [ox(16,.9,4)],
  [up(7,1),ox(6,1,1,{strides:5})],
  [up(4,3)],
  [up(9,0,{part:1}),up(11,0,{strides:1,part:2}),ox(13,.9,0,{strides:2,part:3,more:-.25})],
  [ox(5,1.02,6)],
  [up(6,2),ox(5,1,2,{strides:6})],
  [ox(10,.95,5,{part:1}),up(11,5,{strides:1,part:2,more:.35})],
  [up(3,4)],
  [ox(0,1.1,1)]]},
 {id:'masters324s',question:'Five strides from 2 to 3 and five from 6 to 7, once across the ring in each direction.',name:'Small Grand Prix',lines:[
  [up(14,3)],
  [ox(8,.95,2),up(7,2,{strides:5})],
  [ox(6,1,4)],
  [up(10,5,{part:1}),ox(12,.95,5,{strides:2,part:2})],
  [up(6,1),ox(5,1,1,{strides:5})],
  [up(3,0)],
  [ox(2,1.05,6)]]}
],25:[
 // Baji Koen. The ring is nearly square, so two long lines never lie behind each other: it turns all the time.
 {id:'masters325',question:'Five strides, three times: from 2 to 3, from 6 to 7 and from 10 to 11. The turn before each of them is different.',name:'Individual final',lines:[
  [ox(14,.95,1)],
  [up(6,4),ox(5,1.04,4,{strides:5})],
  [up(9,2,{part:1}),ox(12,.95,2,{strides:2,part:2})],
  [ox(4,1.04,6)],
  [up(5,4),ox(4,1.04,4,{strides:5})],
  [up(9,0,{part:1}),up(11,0,{strides:1,part:2}),ox(13,.9,0,{strides:2,part:3,more:-.25})],
  [up(2,5)],
  [up(4,4),ox(3,1.04,4,{strides:5})],
  [ox(0,1.1,1)]]},
 {id:'gp325s',question:'Four strides from 2 to 3 and four from 6 to 7. The time is won between the two lines.',name:'Speed class',mode:3,lines:[
  [ox(12,.95,3)],
  [up(6,1),ox(5,1,1,{strides:4})],
  [up(4,5)],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:1,part:2})],
  [up(5,1),ox(4,1.04,1,{strides:4})],
  [ox(3,1.04,6)]]},
 {id:'gp325m',question:'The same line twice, from 2 to 3 and from 6 to 7. The first comes out of a short turn, the second at the end of a gallop.',name:'Team qualifier',lines:[
  [up(12,2)],
  [ox(8,.95,1),up(5,1,{strides:5})],
  [up(9,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(4,1.04,0)],
  [ox(5,1,1),up(3,1,{strides:5})],
  [ox(10,.95,2,{part:1}),up(11,2,{strides:1,part:2,more:.35})],
  [up(2,5)],
  [ox(1,1.08,4)]]},
 {id:'challenge325',question:'Three times the same five strides: from 2 to 3, from 6 to 7 and from 11 to 12.',name:'Team final',lines:[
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
 {id:'masters325s',question:'Five strides from 3 to 4, and five again from 7 to 8.',name:'Small Grand Prix',lines:[
  [up(14,4)],
  [ox(9,.9,3)],
  [up(8,1),ox(7,.95,1,{strides:5})],
  [up(10,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(5,1,0)],
  [up(6,1),ox(5,1,1,{strides:5})],
  [up(3,5)]]}
],26:[
 // Horsley Park. Nearly a field, only ten metres narrower: long gallops down both sides, and the stand all along one of them.
 {id:'masters326',question:'Six strides from 3 to 4 and seven from 7 to 8, both down the long side. After the first of them the double comes at once.',name:'Grand Prix of Sydney',lines:[
  [ox(14,.95,1)],
  [up(6,4)],
  [ox(6,1,2),up(4,2,{strides:6})],
  [up(9,0,{part:1}),ox(12,.95,0,{strides:1,part:2})],
  [up(4,3)],
  [ox(4,1.04,6),up(5,6,{strides:7})],
  [ox(11,.9,5,{part:1}),up(11,5,{strides:2,part:2}),up(12,5,{strides:1,part:3})],
  [up(2,1)],
  [ox(3,1.06,4)],
  [ox(0,1.1,2)]]},
 {id:'gp326s',question:'Seven strides from 3 to 4. Six is possible.',name:'Speed class',mode:3,lines:[
  [ox(12,.95,3)],
  [up(6,1)],
  [ox(6,1,4),up(5,4,{strides:7})],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:2,part:2})],
  [up(4,5)],
  [ox(5,1.04,0),up(4,0,{strides:4})],
  [ox(3,1.06,6)]]},
 {id:'gp326m',question:'Six strides from 2 to 3, then a double with one stride at 4. At 7 it is two strides, on the way home.',name:'Team competition',lines:[
  [up(12,2)],
  [ox(8,.95,1),up(5,1,{strides:6})],
  [up(9,3,{part:1}),ox(12,.95,3,{strides:1,part:2})],
  [ox(5,1.02,0)],
  [up(4,6)],
  [ox(10,.95,2,{part:1}),up(11,2,{strides:2,part:2})],
  [up(2,5),ox(4,1.04,5,{strides:5})],
  [ox(1,1.08,4)]]},
 {id:'challenge326',question:'Seven fences to settle a horse, and the treble at 8.',name:'State championship',lines:[
  [ox(16,.9,1)],
  [up(7,3)],
  [ox(6,1,2),up(5,2,{strides:5})],
  [up(9,4,{part:1}),ox(11,.95,4,{strides:2,part:2})],
  [ox(4,1.04,0)],
  [up(4,6)],
  [up(9,5,{part:1}),ox(12,.95,5,{strides:1,part:2}),up(11,5,{strides:2,part:3})],
  [ox(4,1.04,3),up(4,3,{strides:6})],
  [ox(0,1.1,1)]]},
 {id:'masters326s',question:'Five strides from 2 to 3 out of the corner by the terrace. The same corner comes back before 7, from the other hand.',name:'Small Grand Prix',lines:[
  [up(14,4)],
  [ox(9,.9,3),up(7,3,{strides:5})],
  [ox(7,.95,1)],
  [up(10,2,{part:1}),ox(12,.95,2,{strides:2,part:2})],
  [up(5,0)],
  [ox(5,1,6),up(5,6,{strides:6})],
  [ox(3,1.04,5)]]}
],27:[
 // The sand of the equestrian village. A hundred and twenty metres long and only forty-five wide: the lines run up and down, and every
 // turn is at an end, between the boards.
 {id:'masters327',home:10.5,question:'Six strides from 1 to 2 at once, up the whole side. The double at 4 stands on the way back, and from 8 to 9 it is five after the treble.',name:'Grand Prix of AlUla',lines:[
  [ox(14,.95,1),up(7,4,{strides:6})],
  [ox(6,1,2)],
  [up(9,0,{part:1}),ox(12,.95,0,{strides:1,part:2})],
  [up(4,3),ox(5,1.04,3,{strides:5})],
  [ox(4,1.06,6)],
  [ox(11,.9,1,{part:1}),up(11,1,{strides:1,part:2}),up(12,1,{strides:2,part:3})],
  [up(3,5),ox(4,1.04,5,{strides:5})],
  [ox(0,1.1,4)]]},
 {id:'gp327s',question:'Seven strides from 2 to 3 and six from 6 to 7. Both can be ridden in one less, and in a ring this narrow nobody gets the time back in the turns.',name:'Speed class',mode:3,lines:[
  [ox(12,.95,3)],
  [ox(8,.95,6),up(6,6,{strides:7})],
  [up(8,4,{part:1}),ox(12,.95,4,{strides:1,part:2})],
  [ox(5,1,0)],
  [up(4,2),ox(5,1.04,2,{strides:6})],
  [ox(3,1.06,5)]]},
 {id:'gp327m',home:10.5,question:'Three lines on the long sides: five strides, then five, then six.',name:'Team competition',lines:[
  [up(12,2)],
  [ox(8,.95,4),up(6,4,{strides:5})],
  [up(9,5,{part:1}),ox(12,.95,5,{strides:2,part:2})],
  [ox(5,1.02,1),up(4,1,{strides:5})],
  [ox(4,1.04,6)],
  [up(4,3),ox(3,1.06,3,{strides:6})],
  [up(2,0)]]},
 {id:'challenge327',question:'The treble stands at 4, before anybody has settled, and the double at 9 on the way home.',name:'Village championship',lines:[
  [ox(16,.9,5)],
  [up(7,3),ox(6,1,3,{strides:6})],
  [up(9,1,{part:1}),ox(12,.95,1,{strides:1,part:2}),up(12,1,{strides:2,part:3})],
  [ox(5,1.02,4)],
  [up(4,2),ox(4,1.04,2,{strides:5})],
  [up(3,6)],
  [ox(10,.95,0,{part:1}),up(11,0,{strides:1,part:2})],
  [ox(0,1.1,5)]]},
 {id:'masters327s',question:'Six strides from 2 to 3 up one side, five from 5 to 6 down the other.',name:'Small Grand Prix',lines:[
  [up(14,4)],
  [up(8,2),ox(7,.95,2,{strides:6})],
  [up(10,3,{part:1}),ox(12,.95,3,{strides:1,part:2})],
  [up(5,5),ox(5,1,5,{strides:5})],
  [up(3,0)],
  [ox(2,1.05,6)]]}
]}
