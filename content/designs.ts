// What the courses of the Grand Palais ask, line by line. See drawn.ts for the words.
import type {Design,Fence} from './drawn'
import {nearer,official,realCourses,relaid} from './real-courses'
const up=(drop:number,style:number,more:Partial<Fence>={}):Fence=>({drop,style,...more})
const ox=(drop:number,l:number,style:number,more:Partial<Fence>={}):Fence=>({drop,l,style,...more})
const water=(more:Partial<Fence>={}):Fence=>({drop:0,l:2.75,style:6,water:true,...more})
export const designs:Record<number,Design[]>={5:[
 {id:'masters105',question:'Four quiet strides to the double, six or five on the curve to 7. The treble comes last of the hard ones, when he is tired.',name:'Crystal Cup',lines:[
  // A kind start: an oxer that invites, then five even strides.
  [ox(20,.8,1),up(6,4,{strides:5})],
  // The widest fence stands alone after the first turn. Nobody helps with the canter to it.
  [ox(0,1.1,6)],
  // Four quiet strides to a double with the spread in front.
  [up(3,5),ox(10,1,0,{strides:4,more:-.3,part:1}),up(12,3,{strides:1,part:2})],
  // A curve that can be ridden in six or, with more canter, in five.
  [up(2,1)],[ox(4,1.04,2,{bend:6})],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:2,part:2}),up(12,2,{strides:1,part:3})],
  // Planks after the shortest turn, then five strides that want to be ridden forward.
  [up(0,0),ox(2,1.04,4,{strides:5,more:.45})],
  // Home: a curve that asks him to wait, and the last one is an oxer.
  [up(3,3)],[ox(3,1.04,6,{bend:5})]]},
 {id:'gp105s',question:'Two short turns, after 3 and after 8. Whoever keeps the canter through them wins.',name:'Vault sprint',mode:3,lines:[
  [ox(12,.95,3)],
  [up(6,1),ox(5,1,5,{strides:4})],
  [up(2,0)],
  [up(8,4,{part:1}),ox(12,.95,4,{strides:1,part:2})],
  [up(3,6)],[ox(4,1,2,{bend:5})],
  [up(0,3)],
  [ox(3,1.04,1)]]},
 {id:'gp105m',question:'An even track. Ride forward to the double at 8, and be patient on the four strides to 11.',name:'Grand Nave',lines:[
  [up(12,2)],
  [ox(8,.95,5),up(4,1,{strides:5})],
  // From the oxer one lands late, and an even distance is 34 cm too short for the upright on riding 30.
  [ox(10,.95,3,{part:1}),up(12,3,{strides:1,part:2,more:.35})],
  [ox(4,1.04,0)],[up(4,6,{bend:6})],
  [up(3,4),up(8,2,{strides:6,part:1}),ox(11,1,2,{strides:2,part:2})],
  [ox(0,1.08,1)],
  [up(0,5),ox(4,1.04,0,{strides:4})],
  [up(0,3)]]},
 {id:'challenge105',question:'Three combinations and a steady four from 7 to 8. Save something for the wide oxer at the end.',name:'Seine Crossing',home:9,lines:[
  [up(12,0),ox(8,1,3,{strides:6})],
  [up(8,5,{part:1}),ox(10,1,5,{strides:2,part:2})],
  [up(3,1)],[ox(4,1.04,4,{bend:5})],
  [ox(10,.95,6,{part:1}),up(11,6,{strides:1,part:2,more:.35}),up(9,6,{strides:2,part:3})],
  [up(2,0),up(1,3,{strides:4,more:-.35})],
  [up(8,1,{part:1}),ox(12,1,1,{strides:1,part:2})],
  [ox(3,1.04,5)],[up(3,4,{bend:6})],
  [ox(1,1.1,6)]]},
 // Sunday, for whoever has no horse for the Grand Prix. Even distances everywhere:
 // the question is only whether he stays in front of the leg and on his line.
 {id:'masters105s',question:'Every distance is even. Keep the canter and your line on the two curves.',name:'Crystal Cup',lines:[
  [up(14,3)],
  [ox(8,.95,1),up(5,4,{strides:5})],
  [up(6,0)],[ox(5,1,5,{bend:6})],
  [ox(12,.95,2,{part:1}),up(12,2,{strides:1,part:2})],
  [up(3,1),ox(4,1.04,4,{strides:4})],
  [up(2,6)],[ox(3,1.04,3,{bend:6})]]}
,
 // The first evening of a player: eight fences, and nothing is decided before the last.
 {id:'nights105',question:'Eight fences. Three of them stand in one line up the hall, and the widest comes last.',name:'First night',home:12,lines:[
  [ox(25,.75,1)],
  [up(16,4),ox(14,.85,2,{strides:5})],
  // The line to remember: up the hall towards the great clock, four strides and four. From a good canter
  // over 4 he arrives a little close, so the wide one stands half a metre further on.
  [up(12,0),ox(10,.9,5,{strides:4,more:.5}),up(8,6,{strides:4,more:-.5})],
  [up(8,3)],
  [ox(0,.95,1)]]},
 // As it stood on the first day: rides on it are saved.
 {id:'night105',question:'Eight fences. Three of them stand in one line up the hall, and the widest comes last.',name:'First night',home:12,lines:[
  [ox(25,.75,1)],
  [up(16,4),ox(14,.85,2,{strides:5})],
  [up(12,0),ox(10,.9,5,{strides:4}),up(8,6,{strides:4})],
  [up(8,3)],
  [ox(0,.95,1)]]},
 {id:'dash105',question:'Six fences, two turns with a way inside: from 3 to 4 and round the end from 5 to 6. Dare both and you win three seconds.',name:'Nave dash',mode:3,home:10,lines:[
  [ox(12,.95,1)],
  [up(6,4),ox(6,1,6,{strides:4})],
  [ox(5,1,5),up(2,1,{strides:5})],
  [ox(3,1.04,6)]]}],32:[
 // Paris since it moved to Bercy. The Grand Prix of 2 December 2026 had thirteen fences with seventeen jumps
 // on 37 by 75 m, and most of its lines ran up and down the hall.
 {id:'masters332',question:'The thirteen fences of the Grand Prix of 2 December 2026, on 37 by 75 m. The treble comes at 8, and from 9 to 11 everything hangs together: three strides over the water, then seven.',name:'Grand Prix de Paris',home:7.2,wide:3,lines:[
  // A vertical on the slant, then a long curve to the first oxer.
  [up(15,0)],
  [ox(8,1,2)],
  // Back out of the gate end into the double, and on past the planks to the white one over water.
  [up(8,0,{part:1}),ox(8,1,5,{strides:1,part:2})],
  [up(2,4)],
  // Up the right side in six.
  [ox(6,1.04,1),ox(4,1.04,6,{strides:6})],
  // Round the end to the wall, and straight on into the treble.
  [up(2,3)],
  [up(9,1,{part:1}),ox(10,1,1,{strides:2,part:2}),ox(8,1,1,{strides:2,part:3})],
  // Planks, three strides to the liverpool, seven on a slight curve to the red one before the stage.
  [up(4,5),ox(4,1.04,4,{strides:3})],
  [up(2,2,{bend:7})],
  // Home along the boards: a double and five strides to the last.
  [ox(8,1,6,{part:1}),up(6,0,{strides:1,part:2}),ox(0,1.1,3,{strides:5})]]},
 // The other classes of the evening go over the same fences where they stand, as they do at a real show: some
 // are taken away, others are ridden from behind. The gate end is short: from fourteen metres a horse that is no
 // Grand Prix horse has the first pole down in most rounds. So the first fence of these moves up the hall towards
 // the second, three strides in front of it, and he gets a proper canter to it.
 {id:'gp332s',question:'Up the right side in three, round the end to the wall, and two strides in the double. Whoever turns short in front of 5 wins.',name:'Prix de Bercy',mode:3,home:7.2,wide:3,lines:[
  [up(12,1),ox(6,1,6,{strides:3})],
  [up(4,3)],
  [up(9,1,{part:1}),ox(10,.95,1,{strides:2,part:2})],
  [up(4,5),ox(6,1,4,{strides:3})],
  [up(3,2,{bend:7})],
  [up(3,0),ox(0,1.04,3,{strides:5})]]},
 {id:'gp332m',question:'The left side is ridden from behind. Three strides to the double at 2, and six down to the last.',name:'Prix du Quai',home:12,wide:3,lines:[
  [up(12,3),up(9,0,{strides:3,part:1}),ox(10,.95,6,{strides:1,part:2})],
  [up(5,2)],
  [ox(6,1,4),up(4,5,{strides:3})],
  [ox(10,1,1,{part:1}),up(8,1,{strides:2,part:2})],
  [ox(4,1,2)],
  [up(6,4)],
  [ox(4,1.04,1),ox(1,1.04,6,{strides:6})]]},
 {id:'challenge332',question:'Three combinations, and the treble comes late, at 9. After it there is still the double at 11.',name:'Prix de la Seine',home:9.5,wide:3,lines:[
  [up(12,5),ox(9,1,4,{strides:3})],
  [up(6,2,{bend:7})],
  [ox(9,1,6,{part:1}),up(9,0,{strides:1,part:2}),ox(4,1.04,3,{strides:5})],
  [ox(5,1.04,1),ox(4,1.04,6,{strides:6})],
  [up(1,3)],
  [up(10,1,{part:1}),ox(10,1,1,{strides:2,part:2}),ox(8,1,1,{strides:2,part:3})],
  [ox(2,1.04,2)],
  [up(6,0,{part:1}),ox(4,1.04,5,{strides:1,part:2})]]},
 {id:'masters332s',question:'The first half of the Grand Prix, and the double of the treble at the end. Keep the canter in the long curve from 1 to 2.',name:'Grand Prix de Paris',home:12,wide:3,lines:[
  [up(14,0)],
  [ox(9,.95,2)],
  [up(6,0)],
  [up(5,4)],
  [ox(5,1,1),ox(4,1.04,6,{strides:6})],
  [up(2,3)],
  [up(8,1,{part:1}),ox(5,1,1,{strides:2,part:2})]]},
 {id:'night332',question:'Eight fences with room to look at each. The last one is the widest, and it brings you back to the middle.',name:'First night',home:12,wide:3,lines:[
  [up(25,1),ox(18,.8,6,{strides:3})],
  [up(15,0),ox(14,.85,3,{strides:5})],
  [up(12,4)],
  [ox(10,.9,2),up(8,5,{strides:6})],
  [ox(0,.95,1)]]},
 {id:'dash332',question:'Six fences, two turns with a way inside: from 3 to 4 and round the end from 5 to 6. Dare both and you win three seconds.',name:'Bercy dash',mode:3,home:10,wide:3,lines:[
  [up(12,0)],
  [up(6,0),ox(6,1,3,{strides:5})],
  [ox(5,1,1),ox(4,1,6,{strides:6})],
  [up(2,3)]]}],8:[
 // Geneva in the ring it really has, 55 by 95 m with the pond in it. Every course here was built in December
 // 2026 by Gérard Lachat and Gregory Bodo, and stands where their plans have it (tools/courses/measured.ts).
 // The Grand Prix of 13 December: fourteen fences, eighteen jumps, 490 m.
 {id:'masters308',question:'The fourteen fences of the Grand Prix of 13 December 2026. Two of them lie over the water beside the bridge, at 9. The narrow one at 4 comes three strides after an oxer, and the treble at 11 is still ahead of you then.',name:'Grand Prix de Genève',home:7,wide:3.5,lines:[
  [ox(9,1,1)],
  [up(4,0)],
  // Round the far end: an oxer and three strides to a fence that is no wider than a gate.
  [ox(4,1.04,6),up(5,2,{strides:3,wide:2.6})],
  // Two oxers with one stride between them, then on a slight curve to the pots.
  [ox(8,.95,5,{part:1}),ox(8,.95,5,{strides:1,part:2})],
  [up(2,2,{bend:7})],
  // The wall, five strides across the ring, and a curve down to the water.
  [up(1,3),ox(4,1.04,1,{strides:5})],
  [up(5,4,{bend:6,part:1}),up(4,4,{strides:2,part:2})],
  [ox(3,1.04,6)],
  // The treble slants towards the corner where the gate is.
  [up(8,1,{part:1}),ox(8,1,1,{strides:1,part:2}),up(6,1,{strides:2,part:3})],
  [up(1,5)],
  // Home along the stand: six strides from oxer to oxer.
  [ox(3,1.04,0),ox(0,1.1,6,{strides:6})]]},
 // 11 December, the riders under 25 against the clock.
 {id:'gp308s',question:'A double in two strides at 4, the water at 6, then up along the stand in six to the double at 9. The way round the pond to 10 costs the most time.',name:'Coupe des moins de 25 ans',mode:3,home:6,wide:3.5,lines:[
  [up(12,0)],
  [ox(10,.95,1)],
  [up(8,2)],
  [ox(10,.95,5,{part:1}),up(8,5,{strides:2,part:2})],
  [ox(6,1,6,{bend:7})],
  [up(4,4)],
  [ox(6,1,1)],
  [up(4,0),up(8,2,{strides:6,part:1}),ox(8,1,2,{strides:1,part:2})],
  [up(2,5)],
  [ox(4,1.04,6)],
  [up(0,0)]]},
 // 10 December, thirteen fences at 1.60.
 {id:'gp308m',question:'The treble at 6 opens with one stride and goes on with two. After it the pots, four strides, and round the pond to the water at 9.',name:'Trophée de Genève',home:7,wide:3.5,lines:[
  [ox(12,1,1)],
  [up(9,0)],
  [ox(8,1,6),up(4,5,{strides:5})],
  [ox(6,1,2)],
  [up(10,1,{part:1}),ox(10,1,1,{strides:1,part:2}),ox(8,1,1,{strides:2,part:3})],
  [up(4,2),ox(4,1.04,0,{strides:4})],
  [up(3,4)],
  [ox(7,1,5,{part:1}),up(6,5,{strides:1,part:2})],
  [ox(2,1.04,6)],
  [up(2,0),ox(0,1.1,4,{strides:7})]]},
 // 11 December, first round of the final of the ten best riders of the world.
 {id:'challenge308',question:'Three combinations of three kinds: a wide one and two strides at 3, the wall and five strides at 5, and the treble at 10 with one stride and one.',name:'Finale du Top 10',home:7,wide:3.5,lines:[
  [ox(12,1,1)],
  [up(8,0)],
  [ox(8,1.04,6,{part:1}),up(6,6,{strides:2,part:2})],
  [ox(4,1.04,2)],
  [up(2,3),ox(4,1.04,1,{strides:5})],
  [ox(3,1.04,6)],
  [up(4,5,{bend:7}),ox(2,1.04,0,{strides:4})],
  [up(9,1,{part:1}),up(8,1,{strides:1,part:2}),ox(7,1,1,{strides:1,part:3})],
  [ox(2,1.04,4)],
  [up(0,0,{bend:6})]]},
 // 11 December, the class for teams.
 {id:'masters308s',question:'Nine fences with room between them. Behind the pond waits the double at 5, and from there eight strides up the long side to 6.',name:'Prix des familles',home:8,wide:3.5,lines:[
  [up(14,0)],
  [ox(8,1,1)],
  [up(6,2)],
  [ox(4,1,6)],
  [ox(8,1,0,{part:1}),up(6,0,{strides:2,part:2}),ox(3,1.04,5,{strides:7,more:3.65})],
  [up(3,5)],
  [ox(2,1.04,4)],
  [up(0,2)]]},
 // 10 December, the second phase.
 {id:'dash308',question:'Six jumps. Seven strides across the whole ring to the double, and after it the turn at the far end decides.',name:'Prix des deux phases',mode:3,home:8,wide:3.5,lines:[
  [up(10,0)],
  [ox(8,1,1),ox(8,1,6,{strides:7,part:1}),up(6,6,{strides:1,part:2})],
  [up(4,5)],
  [ox(0,1.04,2)]]},
 // What was ridden here before the ring had its real size.
 {id:'masters108',question:'Planks after the first turn, and the treble already at 4. Then a short four and a long five on one line.',name:'Alpine Medal',lines:[
  [ox(12,.95,4)],
  // The careful fence comes early here: planks off the first turn, then six strides to a wide one.
  [up(3,5),ox(4,1.04,1,{strides:6})],
  // The treble is the fourth question, uphill for the eye: two strides and then one.
  [up(9,2,{part:1}),ox(12,.95,2,{strides:2,part:2}),up(12,2,{strides:1,part:3})],
  [up(2,0)],[ox(3,1.04,6,{bend:5})],
  // Nobody helps with the canter to the widest one.
  [ox(0,1.1,3)],
  // Four strides that are short, then five that are long: first wait, then go.
  [up(3,4),ox(5,1,5,{strides:4,more:-.35}),up(3,1,{strides:5,more:.4})],
  [ox(10,.95,0,{part:1}),up(12,0,{strides:2,part:2})],
  [ox(2,1.08,4)]]},
 {id:'gp108s',question:'Short lines and three turns inside. The last oxer wants pace, so keep some.',name:'Lac sprint',mode:3,lines:[
  [ox(12,.95,1)],
  [up(6,2)],[ox(6,1,3,{bend:5})],
  [up(8,5,{part:1}),ox(12,.95,5,{strides:1,part:2})],
  [up(3,0),ox(5,1,4,{strides:4})],
  [up(1,6)],
  [ox(3,1.04,2)]]},
 {id:'gp108m',question:'Curves on both hands. Six quiet strides are always better than five hurried ones.',name:'Palexpo Masters',home:12,lines:[
  [up(12,3)],
  [ox(8,.95,2),up(5,2,{strides:6})],
  [ox(5,1,0)],[up(4,4,{bend:6})],
  [up(10,5,{part:1}),ox(12,.95,5,{strides:2,part:2})],
  [ox(1,1.08,1),up(1,1,{strides:5})],
  [ox(10,.95,6,{part:1}),up(12,6,{strides:1,part:2,more:.35})],
  [up(3,3)],[ox(1,1.08,4,{bend:5})]]},
 {id:'challenge108',question:'Sixteen jumps with hardly a rest. The treble stands at the end, so the horse has to be fresh there.',name:'Lac Léman',home:9,lines:[
  [ox(12,.95,6),up(8,6,{strides:5})],
  [up(3,3)],[ox(5,1,1,{bend:6})],
  [ox(10,.95,2,{part:1}),up(12,2,{strides:1,part:2})],
  [up(4,0),ox(4,1.04,0,{strides:4})],
  [up(8,4,{part:1}),ox(12,1,4,{strides:2,part:2})],
  [up(2,5)],[ox(3,1.04,3,{bend:5})],
  [up(10,1,{part:1}),up(14,1,{strides:1,part:2}),ox(16,.9,1,{strides:2,part:3})],
  [ox(1,1.1,2)]]},
 {id:'masters108s',question:'Kind distances. Sit still on the six strides from 2 to 3, and look early for 7.',name:'Alpine Medal',home:9,lines:[
  [ox(14,.9,4)],
  [up(8,2),ox(7,.95,2,{strides:6})],
  [up(5,5)],[ox(5,1,1,{bend:6})],
  [up(12,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [up(3,0),up(4,0,{strides:5})],
  [ox(4,1,6)]]},
 // A long gallop to the first turn, for a hall that is otherwise all corners.
 {id:'dash108',question:'Up the hall, back, and up again. Turn short to 5, and shorter still to the last.',name:'Palexpo dash',mode:3,lines:[
  [up(12,2)],
  [ox(8,.95,1),up(5,4,{strides:5})],
  [up(3,5)],
  [up(6,3)],
  [ox(4,1.04,6)]]}
],4:[
 // Piazza di Siena is an oval between two slopes of pines, a place for races before there were
 // fences. So here the way bends: from fence to fence on a curve, right after left, and the
 // strides on it are the rider's to choose.
 {id:'masters104',question:'The curves decide, and they begin at once: 1 to 3 is half a circle. From 4 to 6 the way bends one way and back again, six strides and five.',name:'Pincio Trophy',lines:[
  // Off on a curve: seven strides and then six, all on the same hand.
  [ox(20,.85,1)],[up(8,4,{bend:7})],[ox(5,1,5,{bend:6})],
  // The serpentine: three fences, two curves.
  [up(3,1)],[ox(4,1.04,2,{bend:6})],[up(2,3,{bend:5})],
  [ox(9,.95,3,{part:1}),up(11,3,{strides:1,part:2,more:.35})],
  // The widest one alone, with the whole bank of people behind it.
  [ox(0,1.1,6)],
  [up(8,2,{part:1}),up(11,2,{strides:1,part:2}),ox(11,.95,2,{strides:2,part:3})],
  // A straight line at last, and it wants to be ridden forward.
  [up(1,0),ox(3,1.04,4,{strides:5,more:.35})],
  [up(0,5)]]},
 {id:'gp104s',question:'Hurry to 5 and there is a way inside at every corner. Then comes the curve from 6 to 7: six strides are safe, five win.',name:'Borghese sprint',mode:3,lines:[
  [ox(12,.95,3)],
  [up(6,1),ox(5,1,5,{strides:4})],
  [up(3,4)],
  [ox(9,.95,6,{part:1}),up(12,6,{strides:1,part:2,more:.35})],
  [up(4,0)],[ox(4,1.04,1,{bend:6})],
  [up(1,2)]]},
 {id:'gp104m',question:'One long curve over three fences, from 4 to 6. Find a canter for it and do not touch it again.',name:'Pine Terrace',lines:[
  [up(12,2)],
  [ox(8,.95,1),up(5,5,{strides:5})],
  // Twice six on the curve, both on the same hand where the plan has room for it.
  [up(5,3)],[ox(5,1.04,4,{bend:6})],[up(3,0,{bend:6})],
  [up(8,6,{part:1}),ox(11,.95,6,{strides:2,part:2})],
  [ox(1,1.08,6)],
  [up(8,2,{part:1}),up(11,2,{strides:1,part:2})],
  [up(3,1),ox(4,1.04,3,{strides:4})],
  [up(1,4)]]},
 // Seven hills, seven questions, each by itself.
 {id:'challenge104',question:'Seven questions, one for each hill: two curves, two doubles, a treble, a long gallop, and a tall upright to end on.',name:'Seven Hills',lines:[
  [ox(16,.9,1)],
  [up(6,3)],[ox(5,1,0,{bend:6})],
  [up(8,5,{part:1}),ox(10,1,5,{strides:2,part:2})],
  [up(3,2),ox(4,1.04,4,{strides:7})],
  [up(3,1)],[ox(3,1.04,6,{bend:5})],
  [ox(9,.95,3,{part:1}),up(11,3,{strides:1,part:2,more:.35})],
  [ox(0,1.1,5)],
  [ox(9,.95,2,{part:1}),up(11,2,{strides:2,part:2}),up(11,2,{strides:1,part:3})],
  [up(2,3),ox(2,1.04,0,{strides:4})],
  [up(0,0)]]},
 {id:'masters104s',question:'Curves with room in them. Look at the next fence while you are over this one, and he bends by himself.',name:'Pincio Medal',lines:[
  [up(14,4)],
  [ox(8,.9,1)],[up(6,2,{bend:6})],
  [ox(6,1,0),up(3,1,{strides:5})],
  [up(4,3)],[ox(5,1,5,{bend:6})],
  [up(10,6,{part:1}),ox(12,.95,6,{strides:2,part:2})],
  [ox(3,1.04,4)]]},
 // In the ring as it is, and below it the one from before that.
 {id:'dash304',question:'Two turns back. Inside to the double and inside to the last is faster. Outside you see them coming.',name:'Pincio dash',mode:3,lines:[
  [up(10,1),ox(8,.95,3,{strides:6})],
  [up(6,5,{part:1}),up(8,5,{strides:1,part:2})],
  [up(2,0)],
  [ox(4,1.04,4)]]},
 {id:'dash104',question:'Two turns back. Inside to the double and inside to the last is faster. Outside you see them coming.',name:'Pincio dash',mode:3,lines:[
  [up(10,1),ox(8,.95,3,{strides:6})],
  [up(6,5,{part:1}),up(8,5,{strides:1,part:2})],
  [up(2,0)],
  [ox(4,1.04,4)]]}
],0:[
 // Markopoulo lies where the runners of the marathon come from. So these courses are ridden like one: the
 // first half gives, the second half takes, and whoever has spent everything early has nothing left.
 {id:'masters100',question:'A marathon. Up to 7 everything is kind, and it is tempting to hurry. The double, the wide one and the treble all wait after 8.',name:'Olive Crown',lines:[
  // Kind: two fences straight ahead with six even strides between them, and one open curve.
  [ox(18,.85,1),up(10,4,{strides:6})],
  [ox(7,.95,5)],
  [up(5,1)],[ox(5,1,2,{bend:6})],
  [up(3,3),ox(4,1.04,0,{strides:6})],
  // From here on it is paid for: planks after a turn, the double, and nobody helps to the widest.
  [up(1,0)],
  [ox(9,.95,3,{part:1}),up(11,3,{strides:1,part:2,more:.35})],
  [ox(0,1.1,6)],
  [up(9,2,{part:1}),ox(11,.95,2,{strides:2,part:2}),up(13,2,{strides:1,part:3,more:.35})],
  // The last one is an upright: a tired horse hangs, and has to be waited for.
  [up(0,4)]]},
 {id:'gp100s',question:'Four strides, five, four: three lines to gallop. Each ends in a turn, and there the seconds lie.',name:'Laurel sprint',mode:3,lines:[
  [ox(12,.95,1),up(8,3,{strides:4})],
  [ox(6,1,5),up(4,0,{strides:5})],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:1,part:2})],
  [up(3,4),ox(4,1.04,6,{strides:4})],
  [up(1,1)]]},
 {id:'gp100m',question:'Two oxers stand alone, 4 and the last. Nobody helps you to the canter for them, and everything between is even.',name:'Attica Cup',lines:[
  [up(14,2),ox(9,.95,1,{strides:5})],
  [up(5,4)],
  [ox(5,1,5)],
  [up(4,3)],[ox(4,1.04,0,{bend:6})],
  [up(9,6,{part:1}),ox(12,.95,6,{strides:1,part:2})],
  [up(2,1),ox(2,1.04,3,{strides:6})],
  [ox(10,.95,2,{part:1}),up(11,2,{strides:2,part:2})],
  [ox(1,1.08,4)]]},
 {id:'challenge100',question:'No water and no trick, only a long way: seventeen jumps, and the treble stands at 12, where the wall of a marathon is.',name:'Attica Marathon',lines:[
  [ox(16,.9,1)],
  [up(9,3),ox(6,1,5,{strides:6})],
  [up(4,1)],[ox(5,1,4,{bend:6})],
  [up(9,2,{part:1}),ox(10,1,2,{strides:2,part:2})],
  [up(3,0),ox(4,1.04,0,{strides:5})],
  [ox(1,1.08,6)],
  [up(2,3)],[ox(3,1.04,1,{bend:5})],
  [ox(9,.95,5,{part:1}),up(11,5,{strides:1,part:2,more:.35}),up(11,5,{strides:2,part:3})],
  [ox(0,1.1,4)],
  [up(1,2)]]},
 // Sunday, and for many the first course abroad: one question at a time, and each with room.
 {id:'masters100s',question:'Start slower than you want to. Only the double at 7 asks for anything, and by then you know your horse.',name:'Olive Medal',home:20,lines:[
  [up(14,4)],
  [ox(8,.9,1),up(6,2,{strides:6})],
  [ox(6,1,0)],
  [up(4,3)],[ox(5,1,5,{bend:6})],
  [up(10,6,{part:1}),ox(12,.95,6,{strides:2,part:2})],
  [up(3,0),ox(3,1.04,4,{strides:6})]]},
 {id:'dash100',question:'Four fences to gallop at, then two turns: inside to 5, inside to the last. All of it is won in the last fifteen seconds.',name:'Markopoulo dash',mode:3,lines:[
  [ox(12,.95,1)],
  [up(7,2)],
  [ox(6,1,5),up(3,3,{strides:6})],
  [up(3,4)],
  [ox(4,1.04,0)]]}
],1:[
 // The meadow of the Soers: grass, room and open water. The only ring where a horse has to
 // gallop first, and the question is how quickly he comes back from it.
 {id:'masters101',question:'Gallop to the water at 5, then bring him back: six strides later stands an upright. The treble waits at 11.',name:'Soers Grand Medal',lines:[
  [ox(20,.85,1)],
  // Six forward strides, as the meadow invites him to.
  [up(6,2),ox(5,1,5,{strides:6})],
  // Planks, alone. Whoever still gallops has them down.
  [up(3,5)],
  // Open water, and then the careful fence. Everybody rides for the first, few remember the second.
  [water(),up(4,4,{strides:6})],
  [up(8,2,{part:1}),ox(11,.95,2,{strides:2,part:2})],
  [ox(0,1.1,6)],
  // Five that ask for a longer stride, off the widest fence of the course.
  [up(3,1),ox(3,1.04,0,{strides:5,more:.35})],
  [ox(11,.95,3,{part:1}),up(11,3,{strides:1,part:2,more:.15}),ox(9,.95,3,{strides:2,part:3})],
  // Home on a curve towards the stand.
  [up(0,4)],[ox(1,1.08,6,{bend:6})]]},
 {id:'gp101s',question:'A gallop on every line and a short turn after it. The clock runs on the grass, and it is lost in the corners.',name:'Kaiser sprint',mode:3,lines:[
  [ox(12,.95,3)],
  [up(6,1),ox(5,1,5,{strides:6})],
  [up(3,4)],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:2,part:2})],
  [ox(4,1.04,0),up(3,3,{strides:5})],
  [ox(3,1.04,6)]]},
 {id:'gp101m',question:'Seven strides from 1 to 2 and six on the curve to 6. Let him go, but keep him together for the double at 10.',name:'Emperor’s Trophy',lines:[
  [up(14,2),ox(9,.95,5,{strides:7})],
  [up(5,1)],
  [up(8,3,{part:1}),ox(11,.95,3,{strides:1,part:2})],
  [ox(4,1.04,0)],[up(3,6,{bend:6})],
  [water()],
  [up(2,4),ox(3,1.04,1,{strides:4})],
  [ox(10,.95,2,{part:1}),up(11,2,{strides:2,part:2})],
  [up(1,5),ox(2,1.04,3,{strides:5})],
  [up(0,0)]]},
 {id:'challenge101',question:'The longest course of the year. Water at 6, three combinations, and an oxer at the end that wants a horse with something left.',name:'Kaiserpark Run',home:11,lines:[
  [up(12,0),ox(8,1,3,{strides:6})],
  [up(8,5,{part:1}),ox(10,1,5,{strides:2,part:2})],
  [up(3,1)],[ox(4,1.04,4,{bend:6})],
  [water()],
  [up(9,6,{part:1}),up(10,6,{strides:1,part:2}),ox(10,.95,6,{strides:2,part:3})],
  [up(2,2),ox(2,1.04,0,{strides:5})],
  [ox(1,1.1,1)],
  [up(8,3,{part:1}),ox(11,1,3,{strides:1,part:2})],
  [up(2,5),up(1,4,{strides:4,more:-.3})],
  [ox(1,1.1,6)]]},
 // Sunday: no water. Even distances with room round every turn.
 {id:'masters101s',question:'Room everywhere, and every distance is even. Find a canter in the first line and keep it to the last.',name:'Soers Grand Medal',lines:[
  [up(14,3)],
  [ox(8,.95,1),up(5,4,{strides:6})],
  [up(6,0)],[ox(5,1,5,{bend:6})],
  [up(10,2,{part:1}),ox(12,.95,2,{strides:2,part:2})],
  [up(3,1),ox(4,1.04,4,{strides:5})],
  [up(2,6)],
  [ox(3,1.04,3)]]},
 // Grass and room: the only one with a gallop, six strides on a line, before it asks for a turn.
 // In the ring as it is, and below it the one from before that.
 {id:'dash301',question:'Gallop the long line, then sit up. There is a way inside to 2 and one to the last.',name:'Soers dash',mode:3,lines:[
  [ox(12,.95,1)],
  [up(6,2),ox(5,1,5,{strides:6})],
  [up(3,4)],
  [up(6,0)],
  [ox(3,1.04,3)]]},
 {id:'dash101',question:'Gallop the long line, then sit up. There is a way inside to 5 and one to the last.',name:'Soers dash',mode:3,lines:[
  [ox(12,.95,1)],
  [up(6,2),ox(5,1,5,{strides:6})],
  [up(3,4)],
  [up(6,0)],
  [ox(3,1.04,3)]]}
],2:[
 // Spruce Meadows, on the plain under the Rockies: grass, room, and the biggest fences of the year. So here
 // the courses ask for width. A spread needs canter, and the canter has to be there before the turn is over.
 {id:'masters102',question:'Width. Fence 1 is a metre wide already, and every line ends on an oxer that is wider than the one before. Come out of the turns with canter, or the last one is too far.',name:'Prairie Gold',lines:[
  // Straight at the people from the middle of the ring.
  [ox(16,1,1)],
  [up(8,4),ox(8,.95,5,{strides:6})],
  // The spreads grow: a metre, four centimetres more, then a metre fifteen, and a metre twenty at the end.
  [up(5,1),ox(5,1,2,{strides:5})],
  [up(3,3)],[ox(3,1.04,0,{bend:6})],
  [up(9,2,{part:1}),ox(11,1,2,{strides:2,part:2})],
  [ox(1,1.15,6)],
  [up(9,5,{part:1}),up(11,5,{strides:1,part:2}),ox(12,.95,5,{strides:2,part:3})],
  // After all the width one thing that is only high, and then the widest.
  [up(0,4),ox(2,1.2,3,{strides:6,more:.35})]]},
 {id:'gp102s',question:'Gallop. The lines are long and the turns are wide, and the one that takes a stride less from 6 to 7 has won.',name:'Spruce sprint',mode:3,lines:[
  [ox(12,.95,1)],
  [up(6,3),ox(5,1,5,{strides:6})],
  [ox(8,.95,2,{part:1}),up(11,2,{strides:1,part:2,more:.35})],
  [up(4,0)],
  [up(3,4),ox(3,1.04,6,{strides:7})],
  [ox(1,1.08,1)]]},
 {id:'gp102m',question:'Gallop to the water at 4, then collect him: a double comes next. Two oxers stand by themselves, at 7 and at the end.',name:'Foothills Classic',lines:[
  // A long gallop to something wide.
  [ox(14,.95,1)],
  [up(8,4),ox(6,1,2,{strides:6})],
  [water()],
  [up(9,3,{part:1}),ox(11,.95,3,{strides:2,part:2})],
  [up(3,0)],
  [ox(1,1.08,6)],
  [up(2,1),up(8,2,{strides:5,part:1}),up(11,2,{strides:1,part:2})],
  [ox(1,1.08,4)]]},
 {id:'challenge102',question:'From the plain up to the summit: the fences grow all the way round, and the biggest of all is the last.',name:'Foothills Cup',lines:[
  [ox(22,.85,1)],
  [up(18,3),ox(16,.9,5,{strides:6})],
  [up(14,1)],[ox(12,.95,4,{bend:6})],
  [up(11,2,{part:1}),ox(11,.95,2,{strides:2,part:2})],
  [ox(8,1,0),up(7,0,{strides:6})],
  [ox(10,.95,6,{part:1}),up(11,6,{strides:1,part:2,more:.35})],
  [up(4,3)],[ox(4,1.04,1,{bend:6})],
  [up(9,5,{part:1}),up(10,5,{strides:1,part:2}),ox(11,.95,5,{strides:2,part:3})],
  [up(1,2)],
  [ox(0,1.1,4)]]},
 {id:'masters102s',question:'Oxers, and time to look at them. Keep him in front of your leg, and they jump themselves.',name:'Prairie Medal',lines:[
  [up(14,4)],
  [ox(9,.9,1)],
  [up(6,2),ox(6,1,0,{strides:6})],
  [ox(5,1,5)],
  [up(11,6,{part:1}),ox(12,.95,6,{strides:2,part:2})],
  [up(4,3)],[ox(4,1.04,4,{bend:6})],
  [up(3,1)]]},
 // In the ring as it is, and below it the one from before that.
 {id:'dash302',question:'Six strides from 1 to 2, or five at a gallop. Then inside to 4. The widest turn is the one to the last, and most of the time is lost there.',name:'Prairie dash',mode:3,lines:[
  [up(12,1),ox(8,.95,5,{strides:6})],
  [ox(6,1,3)],
  [up(3,4),up(3,2,{strides:5})],
  [ox(4,1.04,0)]]},
 {id:'dash102',question:'Six strides from 1 to 2, or five at a gallop. Then inside to 4. The widest turn is the one to the last, and most of the time is lost there.',name:'Prairie dash',mode:3,lines:[
  [up(12,1),ox(8,.95,5,{strides:6})],
  [ox(6,1,3)],
  [up(3,4),up(3,2,{strides:5})],
  [ox(4,1.04,0)]]}
],3:[
 // The Royal Dublin Society, where the Aga Khan is ridden among banks and stone walls. Nothing here is wide.
 // It is high, and it falls from a look: uprights, planks and walls, and the rider has to wait for them.
 {id:'masters103',question:'Uprights. Eight of twelve fences are only height, and they fall when you hurry. The first is one, and 2 is two of them with one stride between.',name:'Shamrock Plate',lines:[
  // Height from the first stride: an upright, then two of them close together.
  [up(16,1)],
  [up(12,3,{part:1}),up(12,3,{strides:1,part:2})],
  // Oxer, then five strides that want to be ridden as six.
  [ox(8,.95,5),up(4,3,{strides:5,more:-.35})],
  [up(3,0)],[up(2,4,{bend:6})],
  [ox(4,1.04,2),up(1,1,{strides:4})],
  [up(9,3,{part:1}),up(10,3,{strides:1,part:2}),ox(12,.95,3,{strides:2,part:3})],
  // The planks, alone, on flat cups, off the tightest turn.
  [up(0,0)],
  [ox(2,1.04,5),up(0,4,{strides:6})]]},
 {id:'gp103s',question:'Fast and careful at once. After 3 and after 6 you meet an upright out of a short turn, and there the clock tempts you.',name:'Clover sprint',mode:3,lines:[
  [ox(12,.95,3)],
  [up(7,1),ox(6,1,5,{strides:5})],
  [up(2,0)],
  [up(9,2,{part:1}),ox(12,.95,2,{strides:1,part:2})],
  [up(4,6),ox(4,1.04,4,{strides:4})],
  [up(1,3)]]},
 {id:'gp103m',question:'Behind every oxer stands an upright, and behind the water at 8 as well. Land, sit up, and count: five, one, six.',name:'Liffey Challenge',lines:[
  [ox(14,.9,1),up(9,2,{strides:5})],
  [up(5,4)],
  [up(4,3)],[ox(4,1.04,0,{bend:6})],
  [ox(9,.95,6,{part:1}),up(10,6,{strides:1,part:2,more:.35})],
  [up(1,5)],
  [water(),up(4,1,{strides:6})],
  [up(9,2,{part:1}),ox(11,.95,2,{strides:2,part:2})],
  [up(0,0)]]},
 {id:'challenge103',question:'Walls, planks and two trebles. The first treble opens on an upright, the second on an oxer, and they are not ridden alike.',name:'Liffey Chase',lines:[
  [ox(16,.9,1)],
  [up(8,4),up(5,3,{strides:6})],
  [ox(5,1,5)],
  [up(9,2,{part:1}),ox(11,.95,2,{strides:2,part:2}),up(12,2,{strides:1,part:3,more:.35})],
  [up(2,0)],[up(3,1,{bend:6})],
  [ox(4,1.04,4),up(3,3,{strides:5})],
  [ox(9,.95,6,{part:1}),up(11,6,{strides:1,part:2,more:.35}),up(11,6,{strides:2,part:3})],
  [ox(1,1.08,5)],
  [up(0,0),ox(3,1.04,1,{strides:6})]]},
 {id:'masters103s',question:'Look up, and wait for each upright. Whoever waits is clear.',name:'Shamrock Medal',home:20,lines:[
  [ox(14,.9,1)],
  [up(8,4),up(6,3,{strides:6})],
  [ox(6,1,5)],
  [up(4,0)],[up(4,2,{bend:6})],
  [up(10,6,{part:1}),ox(12,.95,6,{strides:2,part:2})],
  [ox(4,1,4),up(3,1,{strides:6})]]},
 // The double stands in the middle of the round, so the short way to it is the bold one.
 {id:'dash303',question:'The double decides. Turn short to it and short again to 4, or go round and see it early.',name:'Ballsbridge dash',mode:3,lines:[
  [up(12,3)],
  [ox(8,.95,1)],
  [up(6,5,{part:1}),up(7,5,{strides:1,part:2})],
  [ox(5,1,2),up(2,4,{strides:4})],
  [ox(4,1.04,6)]]},
 {id:'dash103',question:'The double decides. Turn short to it and short again to 4, or go round and see it early.',name:'Ballsbridge dash',mode:3,lines:[
  [up(12,3)],
  [ox(8,.95,1)],
  [up(6,5,{part:1}),up(7,5,{strides:1,part:2})],
  [ox(5,1,2),up(2,4,{strides:4})],
  [ox(4,1.04,6)]]}
],21:[
 // Governors Island. The city has one street that cuts through all the others, and so has
 // each course here: a long line with four or five fences on it, and corners all round.
 {id:'masters121',question:'The avenue decides: from 4 to 6 four fences in one line towards the city, five strides, one, and four. What you give away at 4 you miss at 6.',name:'Hudson Masters',home:12,lines:[
  [ox(20,.85,1)],
  [up(6,4),ox(5,1,5,{strides:5})],
  // The avenue, up the ring with Manhattan in front of him. The double begins with the
  // spread, so he lands long and has to wait for 6.
  [up(3,1),ox(9,.98,2,{strides:5,part:1}),up(10,2,{strides:1,part:2,more:.35}),ox(3,1.04,0,{strides:4})],
  // Planks after the turn, alone.
  [up(3,3)],
  [ox(0,1.1,6)],
  [up(2,5)],[ox(3,1.04,3,{bend:6})],
  [ox(11,.95,4,{part:1}),up(11,4,{strides:2,part:2}),up(10,4,{strides:1,part:3})],
  // Home over a tall one: the last rail of the day lies loosest.
  [ox(4,1.04,1),up(0,0,{strides:5,more:-.3})]]},
 {id:'gp121s',question:'A way inside at every corner. Ride the avenue from 3 to 5 as fast as you dare.',name:'Upper Bay sprint',mode:3,home:12,lines:[
  [ox(12,.95,3)],
  [up(6,1)],
  [up(4,4),ox(6,1,0,{strides:4}),up(3,2,{strides:5})],
  [ox(5,1,5)],
  [ox(8,.95,6,{part:1}),up(11,6,{strides:1,part:2,more:.35})],
  [ox(3,1.04,1)]]},
 {id:'gp121m',question:'Two curves, one on each hand, and an avenue of three fences at the end. Keep something for it.',name:'Liberty Classic',home:12,lines:[
  [up(13,2)],
  [ox(8,.95,1),up(5,5,{strides:6})],
  [up(5,0)],[ox(4,1.04,4,{bend:5})],
  [up(9,3,{part:1}),ox(11,.95,3,{strides:2,part:2})],
  [ox(1,1.08,6)],
  [up(3,1)],[ox(4,1.04,2,{bend:6})],
  [up(3,4),ox(9,.95,5,{strides:4,part:1}),up(11,5,{strides:1,part:2,more:.35}),ox(2,1.04,0,{strides:5})]]},
 {id:'challenge121',question:'Three combinations, the treble at 10 in the middle of the avenue. After it comes the widest oxer, and nobody has breath to spare.',name:'Manhattan Marathon',home:12,lines:[
  [ox(16,.9,1)],
  [up(6,3),ox(5,1,0,{strides:5})],
  [up(8,5,{part:1}),ox(10,1,5,{strides:2,part:2})],
  [up(3,2)],[ox(4,1.04,4,{bend:6})],
  [ox(9,.98,6,{part:1}),up(10,6,{strides:1,part:2,more:.35})],
  [ox(1,1.1,1)],
  [up(2,3),up(8,2,{strides:5,part:1}),ox(11,.95,2,{strides:2,part:2}),up(11,2,{strides:1,part:3,more:.35})],
  [ox(0,1.1,5)],
  [up(1,0),ox(3,1.04,4,{strides:5})]]},
 {id:'masters121s',question:'One fence at a time, then the avenue: 3, 4 and 5 stand in one line, five strides and five.',name:'Hudson Medal',home:12,lines:[
  [up(14,4)],
  [ox(8,.9,1)],
  [up(6,2),ox(6,1,0,{strides:5}),up(3,1,{strides:5})],
  [up(4,3)],[ox(5,1,5,{bend:6})],
  [up(10,6,{part:1}),ox(12,.95,6,{strides:2,part:2})],
  [ox(3,1.04,4)]]},
 // Down the avenue and home: one long line that wants to be ridden on, and then a corner at every fence.
 {id:'dash121',question:'Ride the avenue from 2 to 3 in five strides. Then turn inside to 4. The bold way to the last saves most, and it is the last thing you do.',name:'Harbor dash',mode:3,home:12,lines:[
  [ox(12,.95,1)],
  [up(8,2),ox(7,1,5,{strides:5})],
  [up(5,3)],
  [up(3,4)],
  [ox(4,1.04,0)]]}
],6:[
 // Port Hercule, between the quay and the houses. A ring that feels small, and the street circuit next to it:
 // the courses are all corners. A long canter is no use here, a short one that stays alive wins.
 {id:'masters106',question:'Corners, like the race that is driven round the harbour. From 1 to 2 you are on a curve already, and no line is longer than five strides. Keep the canter short and alive.',name:'Riviera Masters',lines:[
  // The first corner comes before he has found his canter.
  [up(16,1)],[ox(8,.95,5,{bend:5})],
  [up(6,4)],
  [up(3,1),ox(4,1.04,2,{strides:4})],
  [up(1,0)],
  [ox(9,.95,3,{part:1}),up(10,3,{strides:1,part:2,more:.35})],
  [up(2,3)],[ox(3,1.04,6,{bend:5})],
  [up(9,2,{part:1}),up(11,2,{strides:1,part:2}),ox(11,.95,2,{strides:2,part:3})],
  [ox(0,1.08,4)],
  [up(1,5)]]},
 {id:'gp106s',question:'Eight fences and seven corners. Whoever looks at the next one in the air is already turning.',name:'Marina sprint',mode:3,lines:[
  [ox(12,.95,3)],
  [up(7,1)],
  [ox(6,1,5),up(4,4,{strides:4})],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:1,part:2})],
  [up(3,0)],
  [ox(4,1.04,6)],
  [up(1,3)]]},
 {id:'gp106m',question:'Left, right, left, from the first fence on. After each one the way changes its hand, so land on the lead you need next.',name:'Yacht Club Cup',lines:[
  // One way and back again, before he has settled.
  [up(14,2)],[ox(9,.95,1,{bend:5})],[up(6,4,{bend:5})],
  [up(4,3),ox(4,1.04,0,{strides:4})],
  [up(9,6,{part:1}),ox(12,.95,6,{strides:2,part:2})],
  [up(2,1)],[ox(3,1.04,3,{bend:5})],
  [ox(10,.95,2,{part:1}),up(11,2,{strides:1,part:2,more:.35})],
  [ox(1,1.08,4)]]},
 {id:'challenge106',question:'Twice round the harbour. The second time everything stands closer together, and the treble is out of the tightest corner.',name:'Harbour Circuit',lines:[
  [ox(16,.9,1)],
  [up(9,3),ox(7,1,5,{strides:5})],
  [up(9,2,{part:1}),ox(11,1,2,{strides:2,part:2})],
  [up(3,1)],[ox(4,1.04,4,{bend:5})],
  [ox(2,1.08,6)],
  [up(3,0),up(2,0,{strides:4})],
  [ox(9,.95,5,{part:1}),up(11,5,{strides:1,part:2,more:.35})],
  [up(2,3)],
  [up(9,2,{part:1}),ox(11,.95,2,{strides:2,part:2}),up(12,2,{strides:1,part:3,more:.35})],
  [ox(1,1.08,1)]]},
 {id:'masters106s',question:'Six corners and not one of them sharp. Turn your head first, then the horse.',name:'Riviera Medal',lines:[
  [up(14,4)],
  [ox(8,.9,1)],
  [up(6,2),ox(6,1,0,{strides:4})],
  [up(4,3)],
  [up(11,6,{part:1}),ox(12,.95,6,{strides:2,part:2})],
  [ox(5,1,5)],
  [up(3,1)]]}
],7:[
 // The Longines Arena of Al Shaqab, 120 by 80 m. Every course here was built by Uliano Vezzani for the CHI of
 // February 2026 and stands where the drawings of his plans have it (tools/courses/measured.ts).
 // The Grand Prix of 21 February: thirteen fences, sixteen jumps, 520 m.
 {id:'masters307',question:'The Grand Prix of 21 February 2026. Seven strides to the first oxer, then two turns to the water at 4. The treble at 6 comes eight strides after the second water, and the narrow one at 10 follows the double on a curve.',name:'CHI Al Shaqab Grand Prix',home:7,wide:3.5,lines:[
  [up(10,0),ox(8,1,1,{strides:7})],
  // The wall, and round it to the oxer over the water at the boards.
  [up(4,3)],
  [up(2,4)],
  // Over the second water straight at the treble: eight strides, then one, then two.
  [ox(6,1.04,4),up(6,2,{strides:7,more:3.65,part:1}),ox(6,1,2,{strides:1,part:2}),ox(6,1,2,{strides:2,part:3})],
  // The planks stand beside the gate, with the way home behind them.
  [up(4,5)],
  [ox(4,1,1)],
  [ox(8,.95,6,{part:1}),up(6,6,{strides:1,part:2})],
  // Six strides on a curve to a fence that is as wide as a door.
  [up(3,2,{bend:6,wide:2.6})],
  [ox(2,1.04,1),up(1,0,{strides:7})],
  [ox(0,1.1,6)]]},
 // The same evening, three hours before: the Grand Prix of the three stars.
 {id:'gp307s',question:'The first fence turns you up to the oxer on the long side. The treble at 9 lies along the boards, two strides and then one, and nobody gets help with the canter before it.',name:'Grand Prix, three stars',mode:3,home:7,wide:3.5,lines:[
  [ox(12,1,1)],
  [ox(8,1,0)],
  [up(8,2)],
  [up(5,4)],
  [ox(6,1,1),up(6,6,{strides:5,part:1}),up(6,6,{strides:1,part:2})],
  [ox(5,1.04,4),up(3,5,{strides:6})],
  [ox(8,1,2,{part:1}),up(8,2,{strides:2,part:2}),ox(8,1,2,{strides:1,part:3})],
  [up(3,3),ox(2,1.04,1,{strides:7})],
  [ox(1,1.04,6),up(0,0,{strides:5})]]},
 // 19 February, 1.55 with a jump-off.
 {id:'gp307m',question:'Every line in this one bends or slants. The double at 6 comes out of a long turn, and the treble at 11 is uphill for the eye, straight through the middle of the ring.',name:'Prize of Al Shaqab',home:7,wide:3.5,lines:[
  [ox(12,1.2,1)],
  [ox(8,1,2)],
  [up(8,0)],
  [up(5,3)],
  [ox(6,1,1)],
  [ox(8,1,6,{part:1}),up(6,6,{strides:1,part:2})],
  [up(3,2,{bend:6})],
  [ox(4,1.04,4),up(3,5,{strides:4})],
  [ox(4,1,1),up(6,2,{strides:7,more:3.65,part:1}),up(6,2,{strides:2,part:2}),ox(6,1,2,{strides:1,part:3})],
  [up(1,4),ox(0,1.1,0,{strides:6})]]},
 // 20 February, the class against the clock.
 {id:'challenge307',question:'Two doubles in a row: oxer to upright at 8, and out of the curve upright to oxer at 9. Between 6 and 8 lies the longest turn of the ring.',name:'Speed of Doha',home:7,wide:3.5,lines:[
  [up(14,0)],
  [ox(8,1.2,1)],
  [ox(6,1,4)],
  [up(6,4)],
  [ox(4,1,2),up(4,3,{strides:7,more:3.65})],
  [up(3,5)],
  [ox(6,1,6,{part:1}),up(6,6,{strides:2,part:2})],
  [up(6,2,{part:1}),ox(6,1,2,{strides:1,part:2})],
  [up(2,0)],
  [ox(2,1.04,1)],
  [ox(0,1.1,0)]]},
 // 19 February, twelve fences for the three stars.
 {id:'masters307s',question:'Fences with room between them, most on slanting lines. The double at 7 takes you into the far corner, the one at 10 brings you home along the boards.',name:'Prize of the visitors',home:8,wide:3.5,lines:[
  [up(14,0),ox(8,1,1,{strides:7,more:3.65})],
  [ox(8,1,2)],
  [up(5,3)],
  [up(6,5)],
  [ox(5,1,0),ox(8,1,6,{strides:7,part:1}),up(6,6,{strides:1,part:2})],
  [up(4,2)],
  [ox(4,1.04,1)],
  [up(6,4,{part:1}),ox(6,1,4,{strides:1,part:2})],
  [ox(2,1.04,2)],
  [up(0,0)]]},
 // The jump-off of the Grand Prix, 320 m, with the two fences that stood there for nothing else.
 {id:'dash307',question:'The jump-off of the Grand Prix as it was built. Turn back over the water, take the oxer out of the treble alone, and hold him together for the double before you ride home.',name:'The eleven who were clear',mode:3,home:9,wide:3.5,lines:[
  [up(10,0)],
  [up(6,3)],
  [ox(4,1.04,4)],
  [ox(3,1,2)],
  [up(4,5)],
  [ox(8,.95,6,{part:1}),up(6,6,{strides:1,part:2})],
  [ox(0,1.1,1)]]},
 // What was ridden here before the ring had its real size.
 // Al Shaqab by night, under a roof like a dune. The light is even, the ground is even, and the distances are
 // not: each line lies between two numbers, and the rider has to decide before he is in it.
 {id:'masters107',question:'No line is even. From 1 to 2 wait, from 4 to 5 ride on, from 10 to 11 wait again. Decide in the turn, not in the line.',name:'Desert Pearl',lines:[
  // The first question is asked at the first fence.
  [up(16,4),ox(9,.95,5,{strides:5,more:-.4})],
  [ox(7,1,1)],
  [up(4,3),ox(4,1.04,0,{strides:6,more:.45})],
  [ox(9,.95,3,{part:1}),up(11,3,{strides:1,part:2,more:.35})],
  [up(2,2)],[ox(3,1.04,6,{bend:6})],
  [up(9,2,{part:1}),up(11,2,{strides:1,part:2}),ox(11,.95,2,{strides:2,part:3})],
  [up(1,0),up(0,4,{strides:5,more:-.4})],
  [ox(0,1.1,5)]]},
 {id:'gp107s',question:'From 2 to 3 it is six strides, or five if you gallop the whole of it. Choose at the first fence.',name:'Moonlit sprint',mode:3,lines:[
  [ox(12,.95,3)],
  [up(6,1),ox(6,1,5,{strides:6,more:-.45})],
  [up(3,0)],
  [ox(9,.95,2,{part:1}),up(12,2,{strides:1,part:2,more:.35})],
  [up(3,4),ox(4,1.04,6,{strides:5,more:.35})],
  [up(1,3)]]},
 {id:'gp107m',question:'Two lines ask you to ride on and two to wait, by turns. Walk the course on the map before you ride it.',name:'Pearl Classic',lines:[
  [ox(14,.9,1),up(9,4,{strides:6,more:.4})],
  [up(5,2)],
  [up(4,3),ox(4,1.04,0,{strides:6,more:-.35})],
  [up(9,6,{part:1}),ox(12,.95,6,{strides:2,part:2})],
  [ox(4,1.04,5),up(2,1,{strides:4,more:.35})],
  [ox(10,.95,2,{part:1}),up(11,2,{strides:1,part:2,more:.35})],
  [up(2,3),ox(2,1.08,4,{strides:5,more:-.4})]]},
 {id:'challenge107',question:'Seven strides across the sand from 7 to 8. Six are faster, and leave you nothing for the treble.',name:'Falcon Trophy',lines:[
  [ox(16,.9,1)],
  [up(8,3),ox(6,1,5,{strides:5,more:.35})],
  [up(9,2,{part:1}),ox(11,1,2,{strides:2,part:2})],
  [up(3,1)],[ox(4,1.04,4,{bend:6})],
  [up(3,0),ox(3,1.04,6,{strides:7,more:-.4})],
  [ox(2,1.08,1)],
  [ox(9,.95,3,{part:1}),up(11,3,{strides:1,part:2,more:.35}),up(11,3,{strides:2,part:3})],
  [up(2,2),up(1,1,{strides:4,more:-.3})],
  [ox(0,1.1,4)]]},
 {id:'masters107s',question:'One line is a little short and one a little long. Everything else is even.',name:'Desert Medal',lines:[
  [up(14,4)],
  [ox(8,.9,1),up(6,2,{strides:6,more:-.25})],
  [ox(6,1,0)],
  [up(4,3),ox(5,1,5,{strides:5,more:.25})],
  [up(10,6,{part:1}),ox(12,.95,6,{strides:2,part:2})],
  [ox(3,1.04,4)]]}
],9:[
 // The ring at the Royal Hospital, forty-seven metres by seventy-eight, with the fences where they stood on one afternoon in August.
 {id:'masters309',question:'The treble at 9 lies across the whole ring, one stride and then two, and it comes out of the shortest turn. After it the double at 10 stands with its back to the tent.',name:'Grand Prix of London',home:7,wide:3.5,lines:[
  [up(10,0)],
  [ox(8,1.04,1)],
  // Up the side of the guests, five strides, and across in front of the gate.
  [up(6,2),ox(6,1,3,{strides:5})],
  [up(4,4)],
  // Six strides on a slant through the middle.
  [ox(6,1,5),up(4,6,{strides:6})],
  [ox(4,1.04,0)],
  [up(6,1,{part:1}),ox(6,1,1,{strides:1,part:2}),up(6,1,{strides:2,part:3})],
  [ox(6,1,2,{part:1}),up(5,2,{strides:1,part:2})],
  [ox(2,1.08,3)],
  [up(1,4)],
  [ox(0,1.1,5)]]},
 {id:'gp309s',question:'Eleven fences against the clock, and only one line where you may gallop: from 5 to 6, slantwise through the middle. Everything else is a turn.',name:'Ranelagh Stakes',mode:3,home:7,wide:3.5,lines:[
  [ox(12,1,5)],
  [up(8,0)],
  [ox(8,1,3)],
  [up(6,4)],
  [ox(6,1,5),up(5,6,{strides:6})],
  [up(4,0)],
  [ox(7,1,1,{part:1}),up(7,1,{strides:1,part:2}),up(6,1,{strides:2,part:3})],
  [ox(6,1,2,{part:1}),up(6,2,{strides:1,part:2})],
  [ox(2,1.04,3)],
  [ox(0,1.04,2)]]},
 {id:'gp309m',question:'Five right turns in a row and then two to the left. The treble at 7 is ridden towards the river end: two strides first, then one.',name:'Chelsea Trophy',home:7,wide:3.5,lines:[
  [up(12,5)],
  [up(8,6)],
  [ox(8,1,0)],
  [up(7,2,{part:1}),ox(7,1,2,{strides:1,part:2})],
  [up(4,3)],
  [ox(5,1,5)],
  [up(6,1,{part:1}),ox(6,1,1,{strides:2,part:2}),up(6,1,{strides:1,part:3})],
  [ox(4,1.04,3)],
  [up(2,4)],
  [up(2,2),ox(0,1.08,3,{strides:5})]]},
 {id:'challenge309',question:'The double at 3 and the treble at 4 come out of one long turn, two strides first and then one. After them the slanted line from 6 to 7 gives time to breathe: six strides, all of them even.',name:'South Grounds Stakes',home:7,wide:3.5,lines:[
  [up(14,2)],
  [ox(10,1,3)],
  [up(8,2,{part:1}),ox(8,1,2,{strides:1,part:2})],
  [up(7,1,{part:1}),ox(7,1,1,{strides:2,part:2}),up(6,1,{strides:1,part:3})],
  [up(4,0)],
  [ox(6,1,5),up(5,6,{strides:6})],
  [ox(4,1,4)],
  [up(3,3)],
  [ox(2,1,0)],
  [ox(0,1.06,5)]]},
 // Two days before, for everybody who is not among the best thirty yet.
 {id:'masters309s',question:'Ten fences, one double, no treble. Round the outside there is room to find the canter again after each of them.',name:'Thursday Cup',home:8,wide:3.5,lines:[
  [up(14,0)],
  [ox(12,.95,3)],
  [up(9,6)],
  [ox(8,.95,0)],
  [up(6,5)],
  [ox(6,.95,2)],
  [up(9,2,{part:1}),up(9,2,{strides:1,part:2})],
  [ox(5,1,3)],
  [up(3,3)],
  [ox(0,1,4)]]},
 {id:'dash309',question:'Seven fences, every turn to the left. Inside from 1 to 2 and inside from 6 to 7 there are two strides to be had.',name:'Jump-off at the Hospital',mode:3,home:8,wide:3.5,lines:[
  [up(10,0)],
  [ox(8,1,3)],
  [up(6,4)],
  [ox(5,1,5)],
  [ox(7,.95,2,{part:1}),up(7,2,{strides:1,part:2})],
  [ox(2,1.04,3)],
  [up(0,2)]]},
 // What was ridden here before the ring had its real size.
 // The Royal Hospital in Chelsea, brick house beside brick house. So the fences stand in rows here:
 // doubles and trebles, and in between hardly anything.
 {id:'masters109',question:'Four combinations: 4, 6, 8 and 10. The way out of one is the way into the next, so never stop riding between them.',name:'Serpentine Stakes',lines:[
  [up(16,1)],
  // Four strides across the ring, off a turn that is short for a second fence.
  [ox(8,.95,5),up(7,4,{strides:4})],
  [up(9,3,{part:1}),ox(11,.95,3,{strides:2,part:2})],
  [up(2,1)],
  [ox(10,.95,2,{part:1}),up(11,2,{strides:1,part:2,more:.35})],
  [ox(2,1.08,6)],
  [up(9,0,{part:1}),up(11,0,{strides:1,part:2}),ox(11,.95,0,{strides:2,part:3})],
  [up(0,0)],
  [up(9,5,{part:1}),ox(11,.95,5,{strides:1,part:2})],
  [ox(1,1.08,4)]]},
 {id:'gp109s',question:'Two doubles, at 3 and at 6. Meet them straight and you can gallop everything else.',name:'Thames sprint',mode:3,lines:[
  [ox(12,.95,1),up(7,3,{strides:5})],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:1,part:2})],
  [up(3,0)],
  [ox(5,1.04,5)],
  [ox(10,.95,6,{part:1}),up(11,6,{strides:1,part:2,more:.35})],
  [up(1,4)]]},
 {id:'gp109m',question:'One stride in the first double, two in the second, one in the third. Count before you jump in.',name:'Chelsea Trophy',lines:[
  [up(12,2)],
  [ox(8,.95,1),up(5,4,{strides:5})],
  [ox(10,.95,3,{part:1}),up(11,3,{strides:1,part:2,more:.35})],
  [ox(4,1.04,0)],
  [up(9,6,{part:1}),ox(12,.95,6,{strides:2,part:2})],
  [up(2,1)],[ox(3,1.04,3,{bend:6})],
  [up(9,2,{part:1}),up(11,2,{strides:1,part:2})],
  [ox(1,1.08,4)]]},
 {id:'challenge109',question:'Five combinations and nineteen jumps. A rail or two will fall. Keep the canter, and ride at the next one as if it were the first.',name:'Hyde Park Chase',lines:[
  [ox(16,.9,1)],
  [up(9,3),ox(7,1,5,{strides:5})],
  [up(9,2,{part:1}),ox(11,.95,2,{strides:2,part:2})],
  [up(3,1)],
  [ox(10,.95,4,{part:1}),up(11,4,{strides:1,part:2,more:.35})],
  [up(3,0),ox(4,1.04,0,{strides:5})],
  [up(9,6,{part:1}),up(11,6,{strides:2,part:2}),ox(12,.95,6,{strides:1,part:3})],
  [ox(2,1.08,3)],
  [up(9,5,{part:1}),up(11,5,{strides:1,part:2})],
  [up(9,2,{part:1}),ox(12,.95,2,{strides:2,part:2})],
  [ox(1,1.1,4)]]},
 {id:'masters109s',question:'Two easy doubles, two strides in each. The second is the first one over again.',name:'Serpentine Medal',lines:[
  [up(14,4)],
  [ox(8,.9,1),up(6,2,{strides:5})],
  [up(11,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(5,1,0)],
  [up(4,1)],
  [up(10,6,{part:1}),ox(12,.95,6,{strides:2,part:2})],
  [up(3,0),ox(3,1.04,5,{strides:5})]]}
],10:[
 // Hickstead, where the ground itself is a fence and three of them stand in one dyke. The question is the third
 // fence of a line: whoever only looks at the second one has no plan for it.
 {id:'masters110',question:'Three fences on one line, twice: from 4 to 6 and from 10 to 12. Jump the second one with your eyes on the third.',name:'South Downs Cup',lines:[
  [up(16,1),ox(9,.95,5,{strides:5})],
  [ox(5,1.04,4)],
  [up(6,2),ox(4,1.04,1,{strides:4}),up(3,3,{strides:5})],
  [water()],
  [up(9,0,{part:1}),up(11,0,{strides:1,part:2}),ox(11,.95,0,{strides:2,part:3})],
  [ox(10,.95,6,{part:1}),up(11,6,{strides:1,part:2,more:.35})],
  [ox(3,1.04,4),up(2,5,{strides:6}),ox(0,1.1,2,{strides:4})]]},
 {id:'gp110s',question:'Three in a row from 3 to 5, four strides and four. Come out of the turn straight, or you are late at the last of them.',name:'Dyke sprint',mode:3,lines:[
  [up(12,3)],
  [ox(6,1,5)],
  [up(5,1),ox(5,1,4,{strides:4}),up(4,0,{strides:4})],
  [ox(4,1.04,6)],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:1,part:2})],
  [ox(3,1.04,3)]]},
 {id:'gp110m',question:'One line of three, from 6 to 8, five strides and five. Everything before it is there to give you the canter for it.',name:'All England Classic',lines:[
  [up(12,2)],
  [ox(8,.95,1),up(5,4,{strides:5})],
  [ox(4,1.04,5)],
  [up(9,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [up(4,0),ox(4,1.04,6,{strides:5}),up(2,1,{strides:5})],
  [ox(10,.95,2,{part:1}),up(11,2,{strides:1,part:2,more:.35})],
  [ox(1,1.08,4)]]},
 {id:'challenge110',question:'Water at 5, three on one line from 6 to 8, a double, the treble. The middle of the way is the hard part, and nobody can help you through it.',name:'Devil’s Dyke Derby',lines:[
  [ox(16,.9,1)],
  [up(8,3),ox(6,1,5,{strides:5})],
  [up(9,2,{part:1}),ox(11,1,2,{strides:2,part:2})],
  [water()],
  [up(4,1),ox(4,1.04,4,{strides:4}),up(3,0,{strides:5})],
  [ox(9,.95,6,{part:1}),up(11,6,{strides:1,part:2,more:.35})],
  [ox(2,1.08,3)],
  [up(9,5,{part:1}),up(11,5,{strides:1,part:2}),ox(11,.95,5,{strides:2,part:3})],
  [up(2,1),ox(0,1.1,4,{strides:5})]]},
 {id:'masters110s',question:'At the end three fences stand on one line, six strides and five. Look at the last one from the turn on.',name:'Weald Medal',lines:[
  [up(14,4)],
  [ox(9,.9,3)],
  [ox(8,.9,1),up(6,2,{strides:5})],
  [up(10,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(5,1,0)],
  [up(4,1),ox(4,1.04,6,{strides:6}),up(3,5,{strides:5})]]}
],11:[
 // Versailles. An avenue that seems to grow shorter the longer one looks along it: each line has one stride less.
 {id:'masters111',question:'Six strides, five, four, three: every line is one stride shorter than the one before. His canter has to grow shorter too, and nobody tells you when.',name:'Apollo Trophy',lines:[
  [up(16,1),ox(9,.95,5,{strides:6})],
  [ox(5,1.04,4)],
  [up(4,3),ox(4,1.04,1,{strides:5})],
  [up(9,2,{part:1}),ox(12,.95,2,{strides:2,part:2})],
  [ox(2,1.04,6),up(2,5,{strides:4})],
  [up(9,0,{part:1}),up(11,0,{strides:1,part:2}),ox(13,.9,0,{strides:2,part:3})],
  [ox(1,1.1,4)],
  [up(2,3),ox(3,1.04,2,{strides:3})]]},
 {id:'gp111s',question:'Five strides from 2 to 3, four from 6 to 7. Whoever takes the canter of the first line into the second is too fast.',name:'Parterre sprint',mode:3,lines:[
  [ox(12,.95,3)],
  [up(6,1),ox(6,1,5,{strides:5})],
  [up(3,0)],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:1,part:2})],
  [ox(4,1.04,6),up(3,4,{strides:4})],
  [ox(3,1.04,3)]]},
 {id:'gp111m',question:'Six strides from 2 to 3, five from 5 to 6, four from 9 to 10. Take one out each time, in the turn before.',name:'Trianon Classic',lines:[
  [up(12,2)],
  [ox(8,.95,1),up(5,4,{strides:6})],
  [up(9,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(4,1.04,0),up(3,5,{strides:5})],
  [ox(4,1.04,6)],
  [ox(10,.95,2,{part:1}),up(11,2,{strides:1,part:2,more:.35})],
  [up(3,3),ox(1,1.08,4,{strides:4})]]},
 {id:'challenge111',question:'The avenue grows shorter all the way: seven strides, six, five, four. Three combinations stand between them to make you forget it.',name:'Le Nôtre Derby',lines:[
  [ox(16,.9,1)],
  [up(8,3),ox(6,1,5,{strides:7})],
  [up(9,2,{part:1}),ox(11,1,2,{strides:2,part:2})],
  [up(3,1),ox(4,1.04,4,{strides:6})],
  [up(3,0)],
  [ox(9,.95,6,{part:1}),up(11,6,{strides:1,part:2,more:.35})],
  [ox(3,1.04,3),up(3,5,{strides:5})],
  [up(9,2,{part:1}),up(11,2,{strides:1,part:2}),ox(11,.95,2,{strides:2,part:3})],
  [up(2,1),ox(0,1.1,4,{strides:4})]]},
 {id:'masters111s',question:'Six strides from 3 to 4, and five from 7 to 8. That is the whole secret.',name:'Avenue Medal',lines:[
  [up(14,4)],
  [ox(9,.9,3)],
  [up(8,1),ox(7,.95,2,{strides:6})],
  [up(10,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(5,1,0)],
  [up(4,1),ox(4,1.04,6,{strides:5})],
  [up(3,5)]]}
],12:[
 // Chantilly, on the racecourse in front of the stables. Lace is made of holes: here the lines are left out, and
 // most fences stand alone.
 {id:'masters112',question:'Eight fences stand alone. Nobody gives you a distance to them: what you bring out of the turn is what he jumps from.',name:'Dôme Trophy',lines:[
  [up(14,2)],
  [ox(8,1,1)],
  [up(4,3)],
  [up(9,2,{part:1}),ox(12,.95,2,{strides:2,part:2})],
  [ox(3,1.04,4)],
  [up(2,0)],
  [ox(2,1.08,6)],
  [up(9,5,{part:1}),up(11,5,{strides:1,part:2}),ox(14,.9,5,{strides:2,part:3,more:-.25})],
  [up(1,1)],
  [ox(2,1.04,3),up(3,4,{strides:5,more:.2})],
  [ox(0,1.1,0)]]},
 {id:'gp112s',question:'Five fences stand alone, and to each of them there is a way inside. Dare it once or twice, and not five times.',name:'Ribbon sprint',mode:3,lines:[
  [ox(12,.95,3)],
  [up(6,1)],
  [ox(6,1,5)],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:1,part:2})],
  [up(4,0)],
  [ox(4,1.04,6)],
  [up(3,4),ox(3,1.04,3,{strides:4})]]},
 {id:'gp112m',question:'There is one line, from 6 to 7. To all the others you find the way by yourself.',name:'Sylvie Classic',lines:[
  [up(12,2)],
  [ox(8,.95,1)],
  [up(5,4)],
  [up(9,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(4,1.04,0)],
  [up(3,5),ox(4,1.04,6,{strides:5})],
  [ox(10,.95,2,{part:1}),up(11,2,{strides:1,part:2,more:.35})],
  [up(2,3)],
  [ox(1,1.08,4)]]},
 {id:'challenge112',question:'Seven fences by themselves and three combinations. His canter is the only line you have. Keep it the same from 1 to 12.',name:'Derby de l’Oise',lines:[
  [ox(16,.9,1)],
  [up(8,3)],
  [ox(6,1,5)],
  [up(9,2,{part:1}),ox(11,1,2,{strides:2,part:2})],
  [up(4,1)],
  [ox(4,1.04,4)],
  [ox(9,.95,6,{part:1}),up(11,6,{strides:1,part:2,more:.35})],
  [up(3,0),ox(3,1.04,3,{strides:5})],
  [up(9,5,{part:1}),up(11,5,{strides:1,part:2}),ox(11,.95,5,{strides:2,part:3})],
  [up(2,1)],
  [ox(0,1.1,4)]]},
 {id:'masters112s',question:'Nothing to count, but for one line of five strides. Look for the next fence early, and let him come to it.',name:'Lawn Medal',lines:[
  [up(14,4)],
  [ox(9,.9,3)],
  [up(7,1)],
  [up(10,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(6,1,0)],
  [up(5,2),ox(5,1,6,{strides:5})],
  [ox(4,1.04,5)]]}
],13:[
 // La Baule lies behind nine kilometres of beach. The lines go out and come back like the water does: a long
 // distance and a short one behind it, on the same line.
 {id:'masters113',question:'Like the tide. From 4 to 6 ride out and then come back, from 10 to 12 come back first and then ride out. Know which one it is before you turn.',name:'Côte d’Amour Cup',lines:[
  [up(16,1),ox(9,.95,5,{strides:5})],
  [ox(5,1.04,4)],
  [up(5,3),ox(4,1.04,1,{strides:5,more:.3}),up(3,2,{strides:4,more:-.25})],
  [up(9,6,{part:1}),ox(11,1,6,{strides:2,part:2})],
  [water()],
  [up(9,0,{part:1}),up(11,0,{strides:1,part:2}),ox(14,.9,0,{strides:2,part:3,more:-.25})],
  [ox(3,1.04,4),up(2,5,{strides:4,more:-.25}),ox(1,1.08,3,{strides:5,more:.25})]]},
 {id:'gp113s',question:'Ride out from 2 to 3, come back from 6 to 7. The other way round costs a rail.',name:'Tide sprint',mode:3,lines:[
  [ox(12,.95,3)],
  [up(6,1),ox(6,1,5,{strides:5,more:.4})],
  [up(3,0)],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:1,part:2})],
  [ox(4,1.04,6),up(3,4,{strides:4,more:-.25})],
  [ox(3,1.04,3)]]},
 {id:'gp113m',question:'Out, back, and out again: ride on from 2 to 3, wait from 5 to 6, ride on from 9 to 10.',name:'Salt Marsh Classic',lines:[
  [up(12,2)],
  [ox(8,.95,1),up(5,4,{strides:5,more:.4})],
  [up(9,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(4,1.04,0),up(4,5,{strides:5,more:-.3})],
  [ox(4,1.04,6)],
  [ox(10,.95,2,{part:1}),up(11,2,{strides:1,part:2,more:.35})],
  [up(3,3),ox(1,1.08,4,{strides:6,more:.4})]]},
 {id:'challenge113',question:'Three waves: long from 2 to 3, long and then short from 6 to 8, short from 12 to 13. The water at 5 is only water.',name:'Grand Large Derby',lines:[
  [ox(16,.9,1)],
  [up(8,3),ox(6,1,5,{strides:5,more:.35})],
  [up(9,2,{part:1}),ox(11,1,2,{strides:2,part:2})],
  [water()],
  [up(4,1),ox(4,1.04,4,{strides:5,more:.4}),up(3,0,{strides:4,more:-.25})],
  [ox(9,.95,6,{part:1}),up(11,6,{strides:1,part:2,more:.35})],
  [ox(2,1.08,3)],
  [up(9,5,{part:1}),up(11,5,{strides:1,part:2}),ox(11,.95,5,{strides:2,part:3})],
  [up(2,1),ox(1,1.08,4,{strides:5,more:-.3})]]},
 {id:'masters113s',question:'One line is a little long, from 3 to 4, and one a little short, from 7 to 8. Let him go, and get him back.',name:'Pinède Medal',lines:[
  [up(14,4)],
  [ox(9,.9,3)],
  [up(8,1),ox(7,.95,2,{strides:5,more:.25})],
  [up(10,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(5,1,0)],
  [ox(5,1,6),up(4,1,{strides:5,more:-.2})],
  [up(3,5)]]}
],14:[
 // Hamburg, where a derby is lost at its last fences. Everything that counts stands at the end.
 {id:'masters114',question:'It is decided at the end: the widest fence at 10, the treble at 11, and a tall upright behind it. Bring a horse that still has something to give.',name:'Elbchaussee Cup',lines:[
  [ox(16,.85,1),up(9,4,{strides:6})],
  [ox(6,1,5)],
  [ox(5,1.04,3),up(4,1,{strides:5})],
  [water()],
  [ox(10,.95,2,{part:1}),up(11,2,{strides:1,part:2,more:.35})],
  [up(3,3),ox(3,1.04,6,{strides:6})],
  [ox(1,1.1,4)],
  [up(9,0,{part:1}),up(11,0,{strides:1,part:2}),ox(11,.95,0,{strides:2,part:3})],
  [up(0,5)]]},
 {id:'gp114s',question:'Six fences are easy to ride fast. The double comes at 7, when you have forgotten how to wait.',name:'Jenisch sprint',mode:3,lines:[
  [up(12,3)],
  [ox(7,1,5)],
  [up(5,1),ox(6,1,4,{strides:5})],
  [ox(5,1.04,6)],
  [up(3,0)],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:1,part:2})],
  [ox(3,1.04,3)]]},
 {id:'gp114m',question:'Everything is kind up to 7. Then two doubles come, one behind the other, and a tall upright. Keep him fresh for them.',name:'Speicherstadt Classic',lines:[
  [ox(12,.9,1)],
  [up(7,2),ox(7,.95,4,{strides:5})],
  [up(5,0)],
  [ox(5,1,5),up(4,1,{strides:5})],
  [ox(4,1.04,6)],
  [up(9,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(10,.95,2,{part:1}),up(11,2,{strides:1,part:2,more:.35})],
  [up(1,4)]]},
 {id:'challenge114',question:'The three hardest questions are the last three: a double, the treble and a wide oxer. What you save on the way is all you have there.',name:'Klein Flottbek Derby',lines:[
  [ox(16,.9,1)],
  [up(8,3),ox(6,1,5,{strides:5})],
  [up(4,1)],
  [ox(4,1.04,4),up(4,0,{strides:6})],
  [water()],
  [up(9,2,{part:1}),ox(11,1,2,{strides:2,part:2})],
  [up(3,1),ox(3,1.04,3,{strides:5})],
  [ox(9,.95,6,{part:1}),up(11,6,{strides:1,part:2,more:.35})],
  [up(9,5,{part:1}),up(11,5,{strides:1,part:2}),ox(11,.95,5,{strides:2,part:3})],
  [ox(0,1.1,4)]]},
 {id:'masters114s',question:'The double stands at 8, last but one. Ride to it as you rode to the first fence.',name:'Alster Medal',lines:[
  [up(14,4)],
  [ox(9,.9,3)],
  [ox(8,.9,1),up(6,2,{strides:5})],
  [ox(5,1,0)],
  [up(5,1),ox(4,1.04,6,{strides:5})],
  [up(10,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [up(3,5)]]}
],17:[
 // Rotterdam, in the wood of Kralingen. A double is never the end of a line: something stands behind it.
 {id:'masters117',question:'No double is over when you are through it: five strides behind it stands the next fence, at 5 and at 8. Land, and ride on.',name:'Maas Cup',lines:[
  [up(16,1),ox(9,.95,5,{strides:5})],
  [ox(5,1.04,4)],
  [up(9,2,{part:1}),ox(12,.95,2,{strides:2,part:2}),up(4,0,{strides:5})],
  [ox(4,1.04,6)],
  [ox(10,.95,3,{part:1}),up(11,3,{strides:1,part:2,more:.35}),ox(3,1.04,1,{strides:5})],
  [up(2,5)],
  [up(9,0,{part:1}),up(11,0,{strides:1,part:2}),ox(13,.9,0,{strides:2,part:3,more:-.25})],
  [ox(0,1.1,4)]]},
 {id:'gp117s',question:'Behind the double at 3 come four strides and an upright. Whoever is glad to be through is too late for it.',name:'Delfshaven sprint',mode:3,lines:[
  [ox(12,.95,3)],
  [up(6,1)],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:1,part:2}),up(4,0,{strides:4})],
  [ox(5,1.04,5)],
  [up(4,4),ox(4,1.04,6,{strides:5})],
  [up(3,3)]]},
 {id:'gp117m',question:'Two doubles, and five strides behind each of them one more fence. Ride them as lines of three.',name:'Erasmus Classic',lines:[
  [up(12,2)],
  [ox(8,.95,1),up(5,4,{strides:5})],
  [ox(4,1.04,5)],
  [up(9,3,{part:1}),ox(12,.95,3,{strides:2,part:2}),up(4,0,{strides:5})],
  [ox(4,1.04,6)],
  [ox(10,.95,2,{part:1}),up(11,2,{strides:1,part:2,more:.35}),ox(2,1.04,1,{strides:5})],
  [up(2,3)]]},
 {id:'challenge117',question:'The doubles at 4 and at 8 both go on: five strides, and another fence. At 11 comes the treble, and after it he may breathe for one turn.',name:'Kinderdijk Derby',lines:[
  [ox(16,.9,1)],
  [up(8,3),ox(6,1,5,{strides:5})],
  [up(9,2,{part:1}),ox(11,.95,2,{strides:2,part:2}),up(4,0,{strides:5})],
  [ox(4,1.04,4)],
  [up(3,1)],
  [ox(9,.95,6,{part:1}),up(11,6,{strides:1,part:2,more:.35}),ox(3,1.04,3,{strides:5})],
  [up(2,5)],
  [up(9,2,{part:1}),up(11,2,{strides:1,part:2}),ox(13,.9,2,{strides:2,part:3,more:-.25})],
  [ox(2,1.04,4),up(1,1,{strides:5})]]},
 {id:'masters117s',question:'The double at 6 has an upright five strides behind it. That is the only trick of the course.',name:'Plas Medal',lines:[
  [up(14,4)],
  [ox(9,.9,3)],
  [ox(8,.9,1),up(6,2,{strides:5})],
  [ox(5,1,0)],
  [up(10,3,{part:1}),ox(12,.95,3,{strides:2,part:2}),up(5,5,{strides:5})],
  [ox(4,1.04,6)]]},
 // Two lines and nothing else to count: five strides up, five strides back. The second one is from before the ring had its real size.
 {id:'dash317',question:'Two lines of five strides, with one way back between them. All the time lies in the turns to 4 and to the last.',name:'Kralingen dash',mode:3,lines:[
  [ox(12,.95,4)],
  [up(6,1),ox(6,1,1,{strides:5})],
  [up(4,3),up(3,5,{strides:5})],
  [ox(4,1.04,2)]]},
 {id:'dash117',question:'Two lines of five strides, with one way back between them. All the time lies in the turns to 4 and to the last.',name:'Kralingen dash',mode:3,lines:[
  [ox(12,.95,4)],
  [up(6,1),ox(6,1,1,{strides:5})],
  [up(4,3),up(3,5,{strides:5})],
  [ox(4,1.04,2)]]}
],31:[
 // The Real Club de Polo, where the Nations Cups of a whole year are decided. After each wide fence stands a high
 // one: he has to open up and to close again, over and over.
 {id:'masters131',question:'Open and close. Three oxers have an upright four strides behind them. Land, sit up, and be shorter before he has noticed.',name:'Copa Montjuïc',lines:[
  [ox(14,.95,1),up(9,4,{strides:4})],
  [ox(5,1.04,5)],
  [ox(9,.95,3,{part:1}),up(11,3,{strides:1,part:2,more:.35})],
  // The water stands alone in the middle: he has to stretch, and the next oxer wants him round again.
  [water()],
  [ox(1,1.1,6),up(1,1,{strides:4})],
  [up(9,2,{part:1}),up(11,2,{strides:1,part:2}),ox(11,.95,2,{strides:2,part:3})],
  [up(1,3)],
  [ox(1,1.1,5),up(0,4,{strides:4})],
  [ox(0,1.1,0)]]},
 {id:'gp131s',question:'Oxer, four strides, upright. Twice. In three strides nobody is short enough for the second.',name:'Diagonal sprint',mode:3,lines:[
  [up(12,3)],
  [ox(6,1,5),up(5,1,{strides:4})],
  [up(3,0)],
  [ox(8,.95,2,{part:1}),up(11,2,{strides:1,part:2,more:.35})],
  [ox(4,1.04,6),up(3,4,{strides:4})],
  [ox(3,1.04,3)]]},
 {id:'gp131m',question:'Wide and then high, three times. The first double turns it round: there it is high and then wide.',name:'Trofeu Pedralbes',lines:[
  [up(12,2)],
  [ox(8,.95,1),up(5,4,{strides:4})],
  [up(9,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(3,1.04,0),up(3,5,{strides:4})],
  [ox(4,1.04,6)],
  [ox(10,.95,2,{part:1}),up(11,2,{strides:1,part:2,more:.35})],
  [up(3,3)],
  [ox(1,1.08,4)]]},
 {id:'challenge131',question:'Eight oxers, and behind almost every one of them something high. It is won by the rider who can shorten him on the last line too.',name:'Gran Derbi de Barcelona',lines:[
  [ox(16,.9,1)],
  [ox(7,1,5),up(7,3,{strides:4})],
  [up(9,2,{part:1}),ox(11,1,2,{strides:2,part:2})],
  [up(3,1)],
  [ox(3,1.04,4),up(3,0,{strides:5})],
  [ox(9,.95,6,{part:1}),up(11,6,{strides:1,part:2,more:.35})],
  [ox(2,1.08,3)],
  [up(9,5,{part:1}),up(11,5,{strides:1,part:2}),ox(11,.95,5,{strides:2,part:3})],
  [up(2,1)],
  [ox(1,1.1,2),up(1,4,{strides:4})]]},
 {id:'masters131s',question:'After each oxer five quiet strides. Use the first two of them to sit up.',name:'Polo Medal',lines:[
  [up(14,4)],
  [ox(9,.9,3)],
  [ox(8,.9,1),up(6,2,{strides:5})],
  [ox(6,1,0)],
  [up(10,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(4,1.04,6),up(4,5,{strides:5})],
  [ox(3,1.04,1)]]},
 // No line at all. Every fence has its own turn, right and left in changing order.
 {id:'dash331',question:'Six fences and no line between them. From 2 to 3 and from 4 to 5 there is a way inside.',name:'Pedralbes dash',mode:3,lines:[
  [up(12,5)],
  [ox(8,.95,2)],
  [up(5,1)],
  [ox(6,1,4)],
  [up(2,6)],
  [ox(4,1.04,3)]]},
 {id:'dash131',question:'Six fences and no line between them. From 2 to 3 and from 4 to 5 there is a way inside.',name:'Pedralbes dash',mode:3,lines:[
  [up(12,5)],
  [ox(8,.95,2)],
  [up(5,1)],
  [ox(6,1,4)],
  [up(2,6)],
  [ox(4,1.04,3)]]}
],15:[
 // Stockholm, the Olympic Stadium of 1912. Four courses as Uliano Vezzani built them there in 2019, 2021 and 2022, off his plans.
 {id:'masters315',question:'The Grand Prix of 18 June 2022. Along the tent from 4 to the double at 5, five forward strides from the water at 6 to 7, and the treble at 9 on the long slant. At the end a short five to the oxer over the water.',name:'Grand Prix of Stockholm',home:7,wide:3.6,lines:[
  [ox(12,1.1,1)],
  [up(6,2)],
  [ox(6,1.04,1)],
  // Along the tent, with the tables beside him.
  [ox(6,1.04,3),up(6,3,{strides:5,more:.8,part:1}),ox(5,1.04,3,{strides:1,part:2})],
  [up(4,4),ox(5,1.04,5,{strides:5,more:.8})],
  [up(3,6)],
  [ox(6,1.04,0,{part:1}),up(5,0,{strides:1,part:2}),up(5,0,{strides:2,part:3})],
  // A triple bar out of the shortest turn of the day.
  [ox(3,1.3,2)],
  [up(2,1)],
  [up(1,5),ox(0,1.1,4,{strides:5,more:-.8})]]},
 // The teams, the afternoon before the Grand Prix, against the clock.
 {id:'gp315s',question:'The second round of the teams, June 2022. The treble at 6 lies along the tent, one stride and then two, and the whole ring is crossed twice on the slant: from 8 to 9, and from the water at 10 to the double.',name:'Team Prize, second round',mode:3,home:7,wide:3.6,lines:[
  [up(12,2)],
  [ox(8,1.04,1,{bend:7})],
  [ox(6,1.04,3),up(6,5,{strides:5,more:-.7})],
  [ox(5,1.04,0)],
  [up(6,3,{part:1}),ox(6,1,3,{strides:1,part:2}),up(5,3,{strides:2,part:3})],
  [ox(4,1.04,1)],
  [ox(4,1.04,6)],
  [up(3,4)],
  [up(4,2),ox(5,1.04,2,{strides:6,more:-.8,part:1}),up(4,2,{strides:1,part:2})],
  [ox(1,1.08,0)],
  [up(0,5)]]},
 {id:'gp315m',question:'The Grand Prix of 19 June 2021. From the triple bar at 3 four strides to the water, a double on the bow under the clock, and the treble along the tent comes when he is no longer fresh.',name:'Valhallavägen Prize',home:7,wide:3.6,lines:[
  [up(12,2)],
  [ox(8,1.04,1)],
  [ox(5,1.3,3),up(5,4,{strides:4})],
  [ox(5,1.04,0)],
  [up(6,5,{part:1}),ox(6,1.04,5,{strides:1,part:2})],
  [up(3,6)],
  [up(3,2)],
  [ox(4,1.04,1,{bend:7})],
  [ox(6,1.04,3,{part:1}),up(5,3,{strides:1,part:2}),up(5,3,{strides:2,part:3})],
  [ox(2,1.08,0)],
  [ox(2,1.04,4)],
  [up(0,2)]]},
 {id:'challenge315',question:'The Grand Prix of 15 June 2019. The treble at 7 hangs in the bow, two strides and then one to the oxer. The line at 11 and 12 along the tent is four strides, and forward.',name:'Lidingövägen Challenge',home:7,wide:3.6,lines:[
  [ox(12,1.04,1)],
  [ox(8,1.04,5)],
  [up(5,4)],
  [up(5,2),ox(5,1.04,0,{strides:5,more:.8})],
  [ox(4,1.3,3)],
  [up(6,5,{part:1}),up(6,5,{strides:2,part:2}),ox(5,1.04,5,{strides:1,part:3})],
  [up(3,6)],
  [up(3,2)],
  [ox(6,1.04,1,{bend:7,part:1}),up(5,1,{strides:1,part:2})],
  [ox(3,1.04,0),up(2,3,{strides:4,more:.6})],
  [ox(0,1.1,4)]]},
 // Friday, for everybody who is here for the first time. Our own.
 {id:'masters315s',question:'Nine fences and a double at the very end, under the clock. The first half goes to the right, the second to the left, and every turn has room for a canter that is found again.',name:'Friday Prize',home:8,wide:3.8,lines:[
  [up(14,2)],
  [ox(12,.95,1)],
  [up(10,3),ox(10,.95,3,{strides:5,more:.8})],
  [up(8,4)],
  [ox(8,.95,0),up(8,5,{strides:5})],
  [up(8,6)],
  [ox(8,.95,5,{part:1}),up(8,5,{strides:1,part:2})]]},
 // The five from before the ring had its real size. Nobody is offered them any more; rides saved on them still open.
 // Stockholm, in the brick stadium of 1912. The same double stands there again and again, and each time a horse
 // comes to it who has done more.
 {id:'masters115',question:'One double, three times: at 4, at 8 and at 11. The fences are the same, and he is not: fresh, then strong, then tired.',name:'Three Crowns Trophy',lines:[
  [up(14,1)],
  [ox(8,1,4),up(6,2,{strides:5})],
  [up(9,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(4,1.04,6)],
  [up(4,5),ox(3,1.04,1,{strides:5})],
  [up(9,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [up(2,0)],
  [ox(1,1.1,4)],
  [up(9,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(0,1.1,2)]]},
 {id:'gp115s',question:'The double at 3 comes back at 6. The first time take the outside way, and the second time dare the inside.',name:'Midsummer sprint',mode:3,lines:[
  [up(12,3)],
  [ox(6,1,5)],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:1,part:2})],
  [up(4,1),ox(4,1.04,4,{strides:5})],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:1,part:2})],
  [ox(3,1.04,3)]]},
 {id:'gp115m',question:'The same double at 4 and at 8. What went right the first time is your plan for the second.',name:'Valhalla Classic',lines:[
  [up(12,2)],
  [ox(8,.95,1),up(5,4,{strides:5})],
  [up(9,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(4,1.04,0)],
  [up(3,5),ox(4,1.04,6,{strides:5})],
  [up(9,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [up(2,1)],
  [ox(1,1.08,4)]]},
 {id:'challenge115',question:'The same double three times, and a treble before the last of them. Whoever still jumps it well at 12 has ridden the rest well too.',name:'Skerries Derby',lines:[
  [ox(16,.9,1)],
  [up(8,3),ox(6,1,5,{strides:5})],
  [up(9,2,{part:1}),ox(12,.95,2,{strides:2,part:2})],
  [up(3,1)],
  [ox(4,1.04,4),up(3,0,{strides:5})],
  [up(9,2,{part:1}),ox(12,.95,2,{strides:2,part:2})],
  [ox(3,1.04,3)],
  [up(9,5,{part:1}),up(11,5,{strides:1,part:2}),ox(13,.9,5,{strides:2,part:3,more:-.25})],
  [up(2,1)],
  [up(9,2,{part:1}),ox(12,.95,2,{strides:2,part:2})],
  [ox(0,1.1,4)]]},
 {id:'masters115s',question:'The double at 3 and the double at 7 are twins. Ride them alike.',name:'Djurgården Medal',lines:[
  [up(14,4)],
  [ox(9,.9,3)],
  [up(10,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(8,.9,1),up(6,2,{strides:5})],
  [ox(5,1,0)],
  [up(10,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [up(4,5)]]}
],16:[
 // St. Gallen, under the mountains. The way up is all hairpins: there is little room between a landing and the
 // next fence, and he has to land turning.
 {id:'masters116',question:'Four short turns: to 3, to 4, to 8 and to the last. Land looking where you want to go, for there is no room to think.',name:'Alpstein Trophy',lines:[
  [up(16,1),ox(9,.95,5,{strides:5})],
  [up(5,3)],
  [ox(5,1.04,4)],
  [up(9,2,{part:1}),ox(12,.95,2,{strides:2,part:2})],
  [up(4,1),ox(4,1.04,6,{strides:4})],
  [up(3,0)],
  [ox(10,.95,3,{part:1}),up(11,3,{strides:1,part:2,more:.35})],
  [up(9,5,{part:1}),up(11,5,{strides:1,part:2}),ox(13,.9,5,{strides:2,part:3,more:-.25})],
  [up(1,4)]]},
 {id:'gp116s',question:'Short turns, one after the other. The inside way is always there, and not always worth it.',name:'Stickerei sprint',mode:3,lines:[
  [up(12,3)],
  [ox(7,1,5)],
  [up(5,1)],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:1,part:2})],
  [ox(5,1.04,6)],
  [up(4,0)],
  [ox(4,1.04,4),up(3,3,{strides:4})]]},
 {id:'gp116m',question:'Short turns to 4, to 6 and to the last. Sit up over the fence before, and not after it.',name:'Abbey Classic',lines:[
  [up(12,2)],
  [ox(8,.95,1),up(5,4,{strides:5})],
  [ox(4,1.04,5)],
  [up(9,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [up(3,0)],
  [ox(4,1.04,6),up(3,1,{strides:5})],
  [ox(10,.95,2,{part:1}),up(11,2,{strides:1,part:2,more:.35})],
  [ox(1,1.08,4)]]},
 {id:'challenge116',question:'Up the mountain in hairpins: short turns to 4, 6, 10 and 12. In between he may gallop, but never for long.',name:'Säntis Derby',lines:[
  [ox(16,.9,1)],
  [up(8,3),ox(6,1,5,{strides:5})],
  [up(4,1)],
  [up(9,2,{part:1}),ox(11,.95,2,{strides:2,part:2})],
  [ox(4,1.04,4)],
  [up(3,0),ox(3,1.04,3,{strides:5})],
  [ox(9,.95,6,{part:1}),up(11,6,{strides:1,part:2,more:.35})],
  [up(2,5)],
  [up(9,1,{part:1}),up(11,1,{strides:1,part:2}),ox(13,.9,1,{strides:2,part:3,more:-.25})],
  [up(1,2)],
  [ox(0,1.1,4)]]},
 {id:'masters116s',question:'Two short turns, to 3 and to the last. Everywhere else there is time.',name:'Gallus Medal',lines:[
  [up(14,4)],
  [ox(9,.9,3)],
  [up(7,1)],
  [ox(8,.9,5),up(6,2,{strides:5})],
  [up(10,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(5,1,0)],
  [up(4,6)]]}
],18:[
 // Falsterbo, on the heath between two seas. Nothing stops him there: he gallops a long way, and at the end of it
 // stands a wide oxer all by itself.
 {id:'masters118',question:'Four wide oxers stand by themselves at the end of a gallop: 3, 6, 8 and the last. Keep the gallop and wait for the fence. Do not ride at it.',name:'Baltic Trophy',lines:[
  [up(14,1),ox(9,.95,5,{strides:6})],
  [ox(4,1.06,4)],
  [up(5,3),up(4,2,{strides:5})],
  [ox(3,1.08,6)],
  [ox(10,.95,3,{part:1}),up(11,3,{strides:1,part:2,more:.35})],
  [ox(2,1.08,1)],
  [up(9,0,{part:1}),up(11,0,{strides:1,part:2}),ox(13,.9,0,{strides:2,part:3,more:-.25})],
  [up(2,5),ox(3,1.04,2,{strides:5})],
  [ox(0,1.1,4)]]},
 {id:'gp118s',question:'Two long gallops, to 2 and to the last. The time lies there, and not in the turns.',name:'Sand Martin sprint',mode:3,lines:[
  [up(12,3)],
  [ox(6,1,5)],
  [up(5,1),ox(5,1,4,{strides:5})],
  [ox(4,1.04,6)],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:1,part:2})],
  [up(3,0)],
  [ox(3,1.04,3)]]},
 {id:'gp118m',question:'Long ways to 2, to 6 and to the last, and each ends at a wide oxer. He will come fast. See that he comes round as well.',name:'Heather Classic',lines:[
  [up(12,2)],
  [ox(8,1,1)],
  [up(5,4),ox(4,1.04,5,{strides:5})],
  [up(9,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(4,1.06,0)],
  [up(3,1),ox(3,1.04,6,{strides:5})],
  [ox(10,.95,2,{part:1}),up(11,2,{strides:1,part:2,more:.35})],
  [ox(1,1.08,4)]]},
 {id:'challenge118',question:'Out over the heath and home again: long gallops to 4, to 7 and to the last. The water at 6 is the easiest fence of the day.',name:'Two Seas Derby',lines:[
  [ox(16,.9,1)],
  [up(8,3),ox(6,1,5,{strides:5})],
  [ox(5,1.04,4)],
  [up(9,2,{part:1}),ox(11,.95,2,{strides:2,part:2})],
  [water()],
  [ox(3,1.06,6)],
  [ox(9,.95,3,{part:1}),up(11,3,{strides:1,part:2,more:.35})],
  [up(3,0),ox(3,1.04,1,{strides:5})],
  [up(9,5,{part:1}),up(11,5,{strides:1,part:2}),ox(13,.9,5,{strides:2,part:3,more:-.25})],
  [ox(0,1.1,4)]]},
 {id:'masters118s',question:'One long gallop, to 5. Let him go, take a breath, and wait for the fence.',name:'Skanör Medal',lines:[
  [up(14,4)],
  [ox(9,.9,3)],
  [ox(8,.9,1),up(6,2,{strides:5})],
  [ox(5,1,0)],
  [up(10,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [up(4,5)],
  [ox(4,1.04,6)]]}
],23:[
 // Rio, by the lagoon. The doubles have a beat, two strides and one stride by turns, and he has to know it before
 // he comes in.
 {id:'masters123',question:'Two strides, one stride, two strides, one: the doubles at 3, 5, 8 and 10 have a beat of their own. Know it before you come in.',name:'Guanabara Cup',lines:[
  [up(16,1),ox(9,.95,5,{strides:5})],
  [up(9,3,{part:1}),ox(14,.9,3,{strides:2,part:2})],
  [ox(5,1.04,4)],
  [ox(10,.95,2,{part:1}),up(14,2,{strides:1,part:2,more:.35})],
  [ox(3,1.04,6),up(3,0,{strides:5})],
  [up(9,5,{part:1}),ox(14,.9,5,{strides:2,part:2})],
  [up(2,1)],
  [ox(10,.95,3,{part:1}),up(14,3,{strides:1,part:2,more:.35})],
  [ox(2,1.06,4)]]},
 {id:'gp123s',question:'One stride at 2, two at 5. Remember which is which while the clock is running.',name:'Carnival sprint',mode:3,lines:[
  [ox(12,.95,3)],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:1,part:2})],
  [up(5,1)],
  [ox(5,1,5)],
  [up(9,4,{part:1}),ox(12,.95,4,{strides:2,part:2})],
  [up(3,0)],
  [ox(3,1.04,6)]]},
 {id:'gp123m',question:'Two strides at 4, one at 6, and two again at 9. The middle one is the quick one.',name:'Ipanema Classic',lines:[
  [up(12,2)],
  [ox(8,.95,1),up(5,4,{strides:5})],
  [up(9,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(4,1.04,0)],
  [ox(10,.95,5,{part:1}),up(11,5,{strides:1,part:2,more:.35})],
  [up(3,1),ox(3,1.04,6,{strides:5})],
  [up(9,2,{part:1}),ox(12,.95,2,{strides:2,part:2})]]},
 {id:'challenge123',question:'Two strides at 4, one at 6, and at 10 both of them in one treble. At 12 it begins again.',name:'Derby da Lagoa',lines:[
  [ox(16,.9,1)],
  [up(8,3),ox(6,1,5,{strides:5})],
  [up(9,2,{part:1}),ox(11,.95,2,{strides:2,part:2})],
  [up(3,1)],
  [ox(9,.95,6,{part:1}),up(11,6,{strides:1,part:2,more:.35})],
  [ox(4,1.04,4)],
  [up(3,0),ox(3,1.04,3,{strides:5})],
  [up(9,5,{part:1}),up(11,5,{strides:1,part:2}),ox(13,.9,5,{strides:2,part:3,more:-.25})],
  [up(2,1)],
  [up(9,2,{part:1}),ox(12,.95,2,{strides:2,part:2})],
  [ox(0,1.1,4)]]},
 {id:'masters123s',question:'Two strides at 3, one at 6. Say the number before you turn.',name:'Flamengo Medal',lines:[
  [up(14,4)],
  [ox(9,.9,3)],
  [up(10,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(7,.95,1),up(5,2,{strides:5})],
  [ox(9,.95,5,{part:1}),up(12,5,{strides:1,part:2,more:.35})],
  [ox(4,1.04,6)]]}
],24:[
 // Shanghai lies on the bend of a river. One long bend runs through the middle of each course, with fences on it.
 {id:'masters124',question:'A river runs through the middle: from 5 to 8 four fences stand on one long bend, five strides, six, and five. Let him flow. Do not steer from one to the next.',name:'Bund Trophy',lines:[
  [up(16,1),ox(9,.95,5,{strides:5})],
  [up(5,3)],
  [up(9,2,{part:1}),ox(12,.95,2,{strides:2,part:2})],
  [ox(4,1.04,4)],
  [up(4,1,{bend:5})],
  [ox(3,1.04,6,{bend:6})],
  [up(3,0,{bend:5})],
  [ox(10,.95,3,{part:1}),up(11,3,{strides:1,part:2,more:.35})],
  [up(9,5,{part:1}),up(11,5,{strides:1,part:2}),ox(13,.9,5,{strides:2,part:3,more:-.25})],
  [ox(0,1.1,4)]]},
 {id:'gp124s',question:'Two curves of five strides, from 2 to 3 and from 5 to 6. The inside line is shorter, and it asks him to jump at an angle.',name:'Neon sprint',mode:3,lines:[
  [ox(12,.95,3)],
  [up(6,1)],
  [ox(6,1,5,{bend:5})],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:1,part:2})],
  [up(4,0)],
  [ox(4,1.04,6,{bend:5})],
  [up(3,4)],
  [ox(3,1.04,3)]]},
 {id:'gp124m',question:'One bend over three fences, from 5 to 7. Find the canter for it at 5, and do not touch it before 7.',name:'Lotus Classic',lines:[
  [up(12,2)],
  [ox(8,.95,1),up(5,4,{strides:5})],
  [up(9,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(4,1.04,0)],
  [up(4,5,{bend:6})],
  [ox(3,1.04,6,{bend:5})],
  [ox(10,.95,2,{part:1}),up(11,2,{strides:1,part:2,more:.35})],
  [up(2,1)],
  [ox(1,1.08,4)]]},
 {id:'challenge124',question:'The river comes early, three fences on one bend from 5 to 7. After it everything stands straight, and that is harder than it sounds.',name:'Yangtze Derby',lines:[
  [ox(16,.9,1)],
  [up(8,3),ox(6,1,5,{strides:5})],
  [up(9,2,{part:1}),ox(11,.95,2,{strides:2,part:2})],
  [up(4,1)],
  [ox(4,1.04,4,{bend:5})],
  [up(3,0,{bend:6})],
  [ox(9,.95,6,{part:1}),up(11,6,{strides:1,part:2,more:.35})],
  [ox(3,1.04,3)],
  [up(3,5),ox(3,1.04,1,{strides:5})],
  [up(9,2,{part:1}),up(11,2,{strides:1,part:2}),ox(13,.9,2,{strides:2,part:3,more:-.25})],
  [ox(0,1.1,4)]]},
 {id:'masters124s',question:'One curve of six strides, from 3 to 4. Look at 4 while he jumps 3.',name:'Pudong Medal',lines:[
  [up(14,4)],
  [ox(9,.9,3)],
  [ox(8,.9,1)],
  [up(6,2,{bend:6})],
  [up(10,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(5,1,0)],
  [up(4,5),ox(4,1.04,6,{strides:5})]]}
],25:[
 // Tokyo, in the park of Baji Koen. There one practises a thing until it is right: the same line comes again and
 // again, and only the way to it is another one.
 {id:'masters125',question:'One line, three times: five strides from 2 to 3, from 6 to 7 and from 10 to 11. A short turn leads to it, an ordinary one and a long gallop, and each time it has to feel the same.',name:'Sakura Trophy',lines:[
  [ox(14,.95,1)],
  [up(6,4),ox(5,1.04,4,{strides:5})],
  [up(9,2,{part:1}),ox(12,.95,2,{strides:2,part:2})],
  [ox(4,1.04,6)],
  [up(5,4),ox(4,1.04,4,{strides:5})],
  [up(9,0,{part:1}),up(11,0,{strides:1,part:2}),ox(13,.9,0,{strides:2,part:3,more:-.25})],
  [up(2,5)],
  [up(4,4),ox(3,1.04,4,{strides:5})],
  [ox(0,1.1,1)]]},
 {id:'gp125s',question:'Four strides from 2 to 3, and the same four from 6 to 7. Be quick between the two lines, and not in them.',name:'Shinjuku sprint',mode:3,lines:[
  [ox(12,.95,3)],
  [up(6,1),ox(5,1,1,{strides:4})],
  [up(4,5)],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:1,part:2})],
  [up(5,1),ox(4,1.04,1,{strides:4})],
  [ox(3,1.04,6)]]},
 {id:'gp125m',question:'The same line twice, from 2 to 3 and from 6 to 7. The first comes out of a short turn, and the second at the end of a gallop.',name:'Zen Garden Classic',lines:[
  [up(12,2)],
  [ox(8,.95,1),up(5,1,{strides:5})],
  [up(9,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(4,1.04,0)],
  [ox(5,1,1),up(3,1,{strides:5})],
  [ox(10,.95,2,{part:1}),up(11,2,{strides:1,part:2,more:.35})],
  [up(2,5)],
  [ox(1,1.08,4)]]},
 {id:'challenge125',question:'Three times the same five strides: fresh from 2 to 3, busy from 6 to 7, tired from 11 to 12. Whoever rides all three alike has learned the trade.',name:'Fuji Derby',lines:[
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
 {id:'masters125s',question:'Five strides from 3 to 4, and the same from 7 to 8. The first line is the rehearsal for the second.',name:'Zelkova Medal',lines:[
  [up(14,4)],
  [ox(9,.9,3)],
  [up(8,1),ox(7,.95,1,{strides:5})],
  [up(10,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(5,1,0)],
  [up(6,1),ox(5,1,1,{strides:5})],
  [up(3,5)]]}
],26:[
 // Sydney, among the gum trees. There is room to gallop, and at the end of each gallop stands not a fence but a
 // combination.
 {id:'masters126',question:'Three times a long gallop ends at a combination: at 3, at 7 and at the treble. He comes to it big and happy. Make him small again before the first rail.',name:'Blue Mountains Trophy',lines:[
  [up(16,1),ox(9,.95,5,{strides:5})],
  [up(9,2,{part:1}),ox(12,.95,2,{strides:2,part:2})],
  [ox(5,1.04,4)],
  [up(4,1),ox(4,1.04,6,{strides:5})],
  [ox(10,.95,3,{part:1}),up(11,3,{strides:1,part:2,more:.35})],
  [up(3,0)],
  [up(9,5,{part:1}),up(11,5,{strides:1,part:2}),ox(13,.9,5,{strides:2,part:3,more:-.25})],
  [up(2,1)],
  [ox(0,1.1,4)]]},
 {id:'gp126s',question:'A gallop to the double at 2 and a gallop to the double at 6. Fly, and land in time.',name:'Harbour Bridge sprint',mode:3,lines:[
  [up(12,3)],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:1,part:2})],
  [ox(6,1,5)],
  [up(5,1),ox(5,1,4,{strides:5})],
  [up(8,6,{part:1}),ox(12,.95,6,{strides:1,part:2})],
  [ox(3,1.04,3)]]},
 {id:'gp126m',question:'Long ways to both doubles, at 4 and at 8. What he wins in the gallop he can lose in two strides.',name:'Bondi Classic',lines:[
  [up(12,2)],
  [ox(8,.95,1),up(5,4,{strides:5})],
  [up(9,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(4,1.04,0)],
  [up(3,5),ox(4,1.04,6,{strides:5})],
  [ox(10,.95,2,{part:1}),up(11,2,{strides:1,part:2,more:.35})],
  [up(2,1)],
  [ox(1,1.08,4)]]},
 {id:'challenge126',question:'Three gallops through the gum trees, and each one ends at a combination: two fences, two fences, three. He has to hear you before he sees them.',name:'Outback Derby',lines:[
  [ox(16,.9,1)],
  [up(8,3),ox(6,1,5,{strides:5})],
  [up(9,2,{part:1}),ox(11,.95,2,{strides:2,part:2})],
  [up(3,1)],
  [ox(4,1.04,4)],
  [ox(9,.95,6,{part:1}),up(11,6,{strides:1,part:2,more:.35})],
  [up(3,0),ox(3,1.04,3,{strides:5})],
  [up(9,5,{part:1}),up(11,5,{strides:1,part:2}),ox(13,.9,5,{strides:2,part:3,more:-.25})],
  [up(2,1)],
  [ox(0,1.1,4)]]},
 {id:'masters126s',question:'One long gallop, and the double at 5 stands at the end of it. Sit up halfway, and not at the fence.',name:'Koala Medal',lines:[
  [up(14,4)],
  [ox(9,.9,3)],
  [ox(8,.9,1),up(6,2,{strides:5})],
  [up(10,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(5,1,0)],
  [up(4,5)],
  [ox(4,1.04,6)]]}
],27:[
 // AlUla, an oasis between the rocks. The fences stand in groups like palms round a well, and open sand lies
 // between them.
 {id:'masters127',question:'From well to well. The fences stand in small groups with open sand between them. Use it to breathe, for the next group comes all at once.',name:'Caravan Trophy',lines:[
  [up(16,1),ox(9,.95,5,{strides:4})],
  [ox(5,1.04,4)],
  [up(5,3),ox(4,1.04,1,{strides:4})],
  [up(3,0)],
  [up(9,2,{part:1}),ox(12,.95,2,{strides:2,part:2})],
  [up(9,5,{part:1}),up(11,5,{strides:1,part:2}),ox(13,.9,5,{strides:2,part:3,more:-.25})],
  [up(2,1)],
  [ox(2,1.04,6),up(1,4,{strides:4})],
  [ox(0,1.1,2)]]},
 {id:'gp127s',question:'Two groups with open sand between them. Be quick on the sand, and neat among the fences.',name:'Canyon sprint',mode:3,lines:[
  [ox(12,.95,3)],
  [up(6,1),ox(6,1,5,{strides:4})],
  [up(4,0)],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:1,part:2})],
  [ox(5,1.04,4)],
  [up(3,1),ox(3,1.04,6,{strides:4})]]},
 {id:'gp127m',question:'Three quick fences from 2 to 4, then a long breath before the double at 5. Take it, for after that there is none.',name:'Elephant Rock Classic',lines:[
  [up(12,2)],
  [ox(8,.95,1),up(5,4,{strides:4})],
  [ox(4,1.04,5)],
  [up(9,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [up(3,0)],
  [ox(4,1.04,6),up(3,1,{strides:5})],
  [ox(10,.95,2,{part:1}),up(11,2,{strides:1,part:2,more:.35})],
  [ox(1,1.08,4)]]},
 {id:'challenge127',question:'Seventeen jumps in groups, with open sand between them. Whoever rests there is fresh at the treble. Whoever hurries there is not.',name:'Hegra Derby',lines:[
  [ox(16,.9,1)],
  [up(8,3),ox(6,1,5,{strides:4})],
  [up(4,1)],
  [up(9,2,{part:1}),ox(11,.95,2,{strides:2,part:2})],
  [ox(4,1.04,4)],
  [up(3,0),ox(3,1.04,3,{strides:5})],
  [ox(9,.95,6,{part:1}),up(11,6,{strides:1,part:2,more:.35})],
  [ox(3,1.04,1)],
  [up(9,5,{part:1}),up(11,5,{strides:1,part:2}),ox(13,.9,5,{strides:2,part:3,more:-.25})],
  [up(2,4)],
  [ox(0,1.1,2)]]},
 {id:'masters127s',question:'3, 4 and 5 come quickly, one behind the other. Then there is time before the double.',name:'Palm Grove Medal',lines:[
  [up(14,4)],
  [ox(9,.9,3)],
  [ox(8,.9,1),up(6,2,{strides:4})],
  [ox(5,1,0)],
  [up(10,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [up(4,5)],
  [ox(4,1.04,6)]]}
],28:[
 // Saint-Tropez, where nobody comes alone. The oxers stand in pairs: behind a wide fence waits another wide one.
 {id:'masters128',question:'Twins: from 1 to 2, from 4 to 5 and from 8 to 9 an oxer stands behind an oxer. He needs canter for the first, and some of it has to be left for the second.',name:'Tahiti Beach Cup',lines:[
  [ox(16,.85,1),ox(9,.95,1,{strides:5})],
  [up(9,2,{part:1}),ox(12,.95,2,{strides:2,part:2})],
  [ox(4,1.04,4),ox(3,1.04,4,{strides:5})],
  [up(3,0)],
  [ox(10,.95,3,{part:1}),up(11,3,{strides:1,part:2,more:.35})],
  [ox(3,1.04,6),ox(2,1.04,6,{strides:6})],
  [up(9,5,{part:1}),up(11,5,{strides:1,part:2}),ox(13,.9,5,{strides:2,part:3,more:-.25})],
  [up(1,1)]]},
 {id:'gp128s',question:'Two pairs of oxers, from 2 to 3 and from 6 to 7. Go, and keep going: a pull on the rein costs you the second one.',name:'Pampelonne sprint',mode:3,lines:[
  [up(12,3)],
  [ox(7,1,5),ox(6,1,5,{strides:5})],
  [up(4,1)],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:1,part:2})],
  [ox(5,1.04,4),ox(4,1.04,4,{strides:5})],
  [up(3,0)]]},
 {id:'gp128m',question:'Two pairs of oxers, and nothing high behind them. Ride forward, and stay quiet with your hands.',name:'Parasol Classic',lines:[
  [up(12,2)],
  [ox(8,.95,1),ox(6,1,1,{strides:5})],
  [up(9,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [up(3,0)],
  [ox(4,1.04,5),ox(3,1.04,5,{strides:5})],
  [ox(10,.95,2,{part:1}),up(11,2,{strides:1,part:2,more:.35})],
  [up(2,4)],
  [ox(1,1.08,6)]]},
 {id:'challenge128',question:'Three pairs of oxers, and the last pair comes at the very end. Width costs strength. Spend it slowly.',name:'Derby du Golfe',lines:[
  [ox(16,.9,1)],
  [ox(8,1,5),ox(6,1,5,{strides:5})],
  [up(9,2,{part:1}),ox(11,.95,2,{strides:2,part:2})],
  [up(3,1)],
  [ox(4,1.04,4),ox(4,1.04,4,{strides:6})],
  [ox(9,.95,6,{part:1}),up(11,6,{strides:1,part:2,more:.35})],
  [up(3,0)],
  [up(9,3,{part:1}),up(11,3,{strides:1,part:2}),ox(13,.9,3,{strides:2,part:3,more:-.25})],
  [up(2,1)],
  [ox(2,1.04,5),ox(0,1.1,5,{strides:5})]]},
 {id:'masters128s',question:'An oxer behind an oxer, from 3 to 4. Come out of the turn with canter, and the rest happens by itself.',name:'Cabanon Medal',lines:[
  [up(14,4)],
  [ox(9,.9,3)],
  [ox(8,.9,1),ox(7,.95,1,{strides:5})],
  [up(10,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [up(5,0)],
  [ox(5,1,5),up(4,6,{strides:5})]]}
],99:[
 {id:'dash199',question:'From 1 to 2 and to the last there is a way inside. Learn it here, and use it at a show.',name:'Home dash',mode:3,lines:[
  [up(12,2)],
  [ox(8,.95,1),up(5,1,{strides:4})],
  [up(3,5)],
  [ox(4,1.04,3)]]}
],19:[
 // The winter circuit: twelve weeks on the same sand, and all the room there is to gallop. The lines are
 // long, and all of them can be ridden with a stride less by a horse that is already going.
 {id:'masters119',question:'Long lines, and the first begins at fence 1. Whoever carries the canter out of the turn rides each of them a stride shorter. Whoever finds it halfway is too deep.',name:'Palm Trophy',lines:[
  [ox(16,.85,1),up(8,4,{strides:7,more:.4})],
  [ox(4,1.04,5)],
  [up(1,3),up(0,0,{strides:7,more:-.5})],
  [ox(9,.95,2,{part:1}),up(11,2,{strides:1,part:2,more:.35})],
  [ox(1,1.08,6)],
  [up(7,4,{part:1}),up(9,4,{strides:1,part:2}),ox(11,.95,4,{strides:2,part:3})],
  [up(1,1),ox(1,1.08,3,{strides:7,more:-.3})],
  [up(0,5)],
  [ox(0,1.1,0)]]},
 {id:'gp119s',question:'Six strides from 2 to 3 and seven from 6 to 7. Every one that you leave out is half a second.',name:'Lagoon sprint',mode:3,lines:[
  [ox(12,.95,3)],
  [up(6,1),ox(6,1,5,{strides:6})],
  [up(3,0)],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:1,part:2})],
  [up(3,4),ox(4,1.04,6,{strides:7})],
  [up(1,3)]]},
 {id:'gp119m',question:'Ride forward to the first of each line and sit still to the second. The two doubles come out of the turn.',name:'Everglades Classic',lines:[
  [up(12,2)],
  [ox(8,.95,1),up(5,4,{strides:6})],
  [ox(10,.95,3,{part:1}),up(11,3,{strides:1,part:2,more:.35})],
  [up(1,0),ox(2,1.08,5,{strides:7,more:-.45})],
  [up(9,6,{part:1}),ox(12,.95,6,{strides:2,part:2})],
  [ox(3,1.04,1)],
  [up(0,2),ox(0,1.1,4,{strides:6,more:.4})]]},
 {id:'challenge119',question:'Four long lines in a ring with room for all of them. Count the strides on the first, for the last is the same one the other way.',name:'Royal Palm Derby',lines:[
  [ox(16,.9,1)],
  [up(8,3),ox(6,1,5,{strides:6})],
  [up(9,2,{part:1}),ox(11,1,2,{strides:2,part:2})],
  [up(3,1),ox(4,1.04,4,{strides:7})],
  [ox(9,.95,0,{part:1}),up(11,0,{strides:1,part:2,more:.35})],
  [up(3,6),up(2,3,{strides:6})],
  [ox(2,1.08,5)],
  [up(9,2,{part:1}),up(11,2,{strides:1,part:2}),ox(11,.95,2,{strides:2,part:3})],
  [up(1,1),ox(0,1.1,4,{strides:6})]]},
 {id:'masters119s',question:'Two long lines of six strides. Keep him going between them, and there is nothing to change.',name:'Palm Medal',lines:[
  [up(14,4)],
  [ox(9,.9,3)],
  [ox(8,.9,1),up(6,2,{strides:6})],
  [up(10,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(5,1,0)],
  [up(4,5),ox(3,1.04,6,{strides:6})],
  [up(3,1)]]}
],20:[
 // On the beach, between the hotels and the sea. A course like a picture and its mirror: what stands on the left
 // rein in the first half stands on the right rein in the second.
 {id:'masters120',question:'The double comes out of a left turn, the treble out of a right one. Which of his reins is the better one? You will know after 8.',name:'Ocean Drive Cup',lines:[
  [ox(16,.85,1)],
  [up(6,4),ox(6,1,5,{strides:5})],
  [up(9,2,{part:1}),ox(11,.95,2,{strides:2,part:2})],
  [up(3,3)],
  [ox(2,1.08,6)],
  [up(1,1)],
  [up(9,0,{part:1}),up(11,0,{strides:1,part:2}),ox(11,.95,0,{strides:2,part:3})],
  [up(2,4),ox(2,1.08,5,{strides:5})],
  [up(1,3)],
  [ox(0,1.1,2)]]},
 {id:'gp120s',question:'After 3 every turn goes to the left. Keep him on that lead, and you never have to wait for him.',name:'South Beach sprint',mode:3,lines:[
  [ox(12,.95,3)],
  [up(6,1),ox(6,1,5,{strides:5})],
  [up(3,0)],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:1,part:2})],
  [up(3,4)],
  [ox(4,1.04,6)],
  [up(1,3)]]},
 {id:'gp120m',question:'A double on the left rein, a double on the right. The second one is the first one from the other side.',name:'Collins Classic',lines:[
  [up(14,2),up(9,4,{strides:4})],
  [ox(7,.95,1)],
  [up(9,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(4,1.04,0)],
  [up(4,5)],
  [up(9,6,{part:1}),ox(12,.95,6,{strides:2,part:2})],
  [ox(3,1.04,1),up(2,2,{strides:5})],
  [ox(1,1.08,4)]]},
 {id:'challenge120',question:'Out to the sea and back again. What you learned on the way out is what you need on the way home.',name:'Art Deco Derby',lines:[
  [ox(16,.9,1)],
  [up(8,3),ox(6,1,5,{strides:5})],
  [up(9,2,{part:1}),ox(11,1,2,{strides:2,part:2})],
  [up(3,1),up(4,4,{strides:4})],
  [ox(3,1.04,0)],
  [up(9,6,{part:1}),up(11,6,{strides:1,part:2}),ox(11,.95,6,{strides:2,part:3})],
  [ox(2,1.08,3)],
  [up(2,4),up(3,1,{strides:4})],
  [up(9,2,{part:1}),ox(11,1,2,{strides:2,part:2})],
  [up(1,3),ox(0,1.1,5,{strides:5})]]},
 {id:'masters120s',question:'The same line twice, five strides, first on one rein and then on the other.',name:'Ocean Medal',lines:[
  [up(14,4)],
  [ox(9,.9,3)],
  [ox(8,.9,1),up(6,2,{strides:5})],
  [ox(6,1,0)],
  [up(10,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [up(4,5)],
  [ox(4,1.04,6),up(3,1,{strides:5})]]}
],22:[
 // Campo Marte, 2,200 metres above the sea, where a horse has less air. So the hard part stands at the
 // beginning, while he still has all of it, and the end is long and honest.
 {id:'masters122',question:'Fence 4 is already the treble. There is no time to settle in: ride the first fence as if it were the tenth.',name:'Gran Premio del Bosque',lines:[
  [ox(14,.9,1),up(9,4,{strides:4})],
  [ox(5,1.04,5)],
  [up(9,2,{part:1}),up(11,2,{strides:1,part:2}),ox(11,.95,2,{strides:2,part:3})],
  [ox(0,1.1,6)],
  [ox(9,.95,3,{part:1}),up(11,3,{strides:1,part:2,more:.35})],
  [up(1,0),up(1,1,{strides:4})],
  [ox(2,1.08,4)],
  [up(3,5),ox(3,1.04,0,{strides:6})],
  [up(3,3)]]},
 {id:'gp122s',question:'Everything that costs time stands before 5. From there on it is a race.',name:'Chapultepec sprint',mode:3,lines:[
  [ox(12,.95,3)],
  [up(7,2,{part:1}),ox(11,.95,2,{strides:1,part:2})],
  [up(3,1)],
  [ox(4,1.04,5)],
  [up(4,0),ox(5,1,6,{strides:6})],
  [up(3,4)]]},
 {id:'gp122m',question:'Two doubles among the first five. Get them behind you, let him breathe on the long way to 6, and ride home.',name:'Copa Marte',lines:[
  [up(12,2)],
  [ox(9,.95,3,{part:1}),up(11,3,{strides:1,part:2,more:.35})],
  [up(3,1),ox(3,1.04,5,{strides:4})],
  [up(9,6,{part:1}),ox(11,.95,6,{strides:2,part:2})],
  [up(3,0)],
  [ox(3,1.04,4),up(4,1,{strides:6})],
  [ox(2,1.08,2)]]},
 {id:'challenge122',question:'The hardest fences come first. He tires after them in this air, and the last line still wants a canter.',name:'Derby de las Jacarandas',lines:[
  [ox(14,.9,1)],
  [up(9,2,{part:1}),up(11,2,{strides:1,part:2}),ox(11,.95,2,{strides:2,part:3})],
  [up(4,4),ox(4,1.04,5,{strides:4})],
  [ox(9,.95,3,{part:1}),up(11,3,{strides:1,part:2,more:.35})],
  [up(1,0)],
  [up(9,6,{part:1}),ox(11,.95,6,{strides:2,part:2})],
  [up(2,1),ox(2,1.08,4,{strides:5})],
  [up(3,3)],
  [ox(4,1.04,5),up(4,0,{strides:6})],
  [ox(3,1.04,1)]]},
 {id:'masters122s',question:'The double comes early. After it there are two easy lines, and room to breathe before each.',name:'Bosque Medal',lines:[
  [up(14,4)],
  [ox(9,.9,3)],
  [up(10,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(6,1,0)],
  [up(5,1),ox(5,1,5,{strides:5})],
  [up(5,2)],
  [ox(5,1,6),up(4,1,{strides:6})]]}
],29:[
 // The ring behind the dunes at Cascais, with the wind off the sea. Out on the long ways he gets faster by himself,
 // and at the end of each of them stand two fences close together.
 {id:'masters129',question:'Three strides from 2 to 3, from 6 to 7 and from 10 to 11. He gallops to them with the wind behind him: collect him first.',name:'Atlantic Grand Prix',lines:[
  [ox(16,.85,1)],
  [ox(4,1.04,5),up(3,4,{strides:3,more:-.45})],
  [up(0,3)],
  [ox(8,1,2,{part:1}),up(9,2,{strides:1,part:2,more:.3})],
  [up(1,1),ox(2,1.08,0,{strides:3,more:.4})],
  [ox(1,1.1,6)],
  [up(9,4,{part:1}),up(11,4,{strides:1,part:2}),ox(11,.95,4,{strides:2,part:3})],
  [ox(2,1.08,5),up(0,3,{strides:3,more:-.45})],
  [ox(0,1.1,2)]]},
 {id:'gp129s',question:'Gallop, and then three strides. Gallop, and then three strides. The clock runs on the way, the rail falls in the line.',name:'Guincho sprint',mode:3,lines:[
  [ox(12,.95,3)],
  [up(6,1),ox(6,1,5,{strides:3})],
  [up(3,0)],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:1,part:2})],
  [ox(4,1.04,6),up(4,4,{strides:3})],
  [ox(3,1.04,3)]]},
 {id:'gp129m',question:'Seven strides at a gallop from 1 to 2, and then short lines at the ends of the ring. Whoever only gallops arrives too fast at 4 and at 8.',name:'Estoril Classic',lines:[
  [up(14,2),ox(9,.95,1,{strides:7})],
  [up(3,4),ox(3,1.04,5,{strides:3,more:.35})],
  [ox(10,.95,3,{part:1}),up(11,3,{strides:1,part:2,more:.35})],
  [ox(4,1.04,0)],
  [ox(3,1.08,6),up(1,1,{strides:3,more:-.4})],
  [up(9,2,{part:1}),ox(12,.95,2,{strides:2,part:2})],
  [up(0,4)]]},
 {id:'challenge129',question:'Seventeen jumps and three short lines. Between them you have the whole ring to let him go, and to get him back.',name:'Cabo da Roca Derby',lines:[
  [ox(16,.9,1)],
  [up(8,3),ox(7,1,5,{strides:3})],
  [up(9,2,{part:1}),ox(11,1,2,{strides:2,part:2})],
  [ox(4,1.04,4),up(3,1,{strides:3})],
  [water()],
  [ox(9,.95,6,{part:1}),up(11,6,{strides:1,part:2,more:.35})],
  [up(3,3),ox(3,1.04,5,{strides:3})],
  [up(2,4)],
  [up(9,2,{part:1}),up(11,2,{strides:1,part:2}),ox(11,.95,2,{strides:2,part:3})],
  [ox(2,1.08,1)]]},
 {id:'masters129s',question:'One line of three strides in each half. Come to it in a round canter, and it rides itself.',name:'Atlantic Medal',lines:[
  [up(14,4)],
  [ox(9,.9,3)],
  [ox(8,.9,1),up(7,2,{strides:3})],
  [ox(6,1,0)],
  [up(10,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [up(4,5)],
  [ox(4,1.04,6),up(4,1,{strides:3})],
  [ox(3,1.04,4)]]}
],30:[
 // The Sunshine Tour, where young horses are taught their trade among the pines. One number for everything:
 // whoever has found the canter for the first line keeps it to the last.
 {id:'masters130',question:'Every line is five strides, and the first one begins at the first fence. The canter that is right from 1 to 2 is right everywhere. Do not touch it.',name:'Montenmedio Grand Prix',lines:[
  [up(16,1),ox(9,.95,5,{strides:5})],
  [ox(6,1,4)],
  [up(3,3)],
  [up(9,2,{part:1}),ox(11,.95,2,{strides:2,part:2})],
  [ox(3,1.04,6),up(2,1,{strides:5})],
  [ox(1,1.08,4)],
  [up(9,0,{part:1}),up(11,0,{strides:1,part:2}),ox(11,.95,0,{strides:2,part:3})],
  [up(1,3),ox(0,1.1,5,{strides:5})],
  [up(0,1)]]},
 {id:'gp130s',question:'Two lines of five. In four they are faster, but only if both of them are.',name:'Pinewood sprint',mode:3,lines:[
  [ox(12,.95,3)],
  [up(6,1),ox(6,1,5,{strides:5})],
  [up(3,0)],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:1,part:2})],
  [ox(4,1.04,6),up(3,4,{strides:5})],
  [ox(3,1.04,3)]]},
 {id:'gp130m',question:'Five strides, three times. Between them two doubles, and both have two strides inside.',name:'Copa del Sol',lines:[
  [up(12,2)],
  [ox(8,.95,1),up(5,4,{strides:5})],
  [up(9,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [up(4,0),ox(4,1.04,5,{strides:5})],
  [up(9,6,{part:1}),ox(12,.95,6,{strides:2,part:2})],
  [up(2,1)],
  [ox(3,1.04,2),up(1,4,{strides:5})]]},
 {id:'challenge130',question:'Four lines of five strides and three combinations. A horse that keeps his rhythm for so long is a grown-up one.',name:'Derby de la Dehesa',lines:[
  [ox(16,.9,1)],
  [up(8,3),ox(6,1,5,{strides:5})],
  [up(9,2,{part:1}),ox(11,1,2,{strides:2,part:2})],
  [up(3,1),ox(4,1.04,4,{strides:5})],
  [up(3,0)],
  [ox(9,.95,6,{part:1}),up(11,6,{strides:1,part:2,more:.35})],
  [ox(3,1.04,3),up(3,5,{strides:5})],
  [up(9,2,{part:1}),up(11,2,{strides:1,part:2}),ox(11,.95,2,{strides:2,part:3})],
  [up(2,1),ox(0,1.1,4,{strides:5})]]},
 {id:'masters130s',question:'Two lines of five strides. Count them aloud if it helps.',name:'Sunshine Medal',lines:[
  [up(14,4)],
  [ox(9,.9,3)],
  [ox(8,.9,1),up(6,2,{strides:5})],
  [up(10,3,{part:1}),ox(12,.95,3,{strides:2,part:2})],
  [ox(5,1,0)],
  [up(4,1),ox(4,1.04,6,{strides:5})],
  [up(3,5)]]}
]}
// Where the ring has its real size, its own courses come first: new ones, or what was asked in the field
// before, laid out over the whole of the real ring. The Grand Prix of four of them is the one that was ridden there.
for(const site of relaid)realCourses[site]=(designs[site]??[]).filter(d=>/^(?:masters|gp|challenge)1/.test(d.id)).map(d=>{const id=d.id.replace(/1(?=\d\d)/,'3');return official.find(q=>q.id===id)??(nearer[id]?{...d,id,home:nearer[id]}:{...d,id})})
for(const [site,list] of Object.entries(realCourses))designs[+site]=[...list,...designs[+site]??[]]
