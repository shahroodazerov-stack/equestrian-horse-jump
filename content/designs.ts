// What the courses of the Grand Palais ask, line by line. See drawn.ts for the words.
import type {Design,Fence} from './drawn'
const up=(drop:number,style:number,more:Partial<Fence>={}):Fence=>({drop,style,...more})
const ox=(drop:number,l:number,style:number,more:Partial<Fence>={}):Fence=>({drop,l,style,...more})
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
 {id:'night105',question:'Eight fences. Three of them stand in one line up the hall, and the widest comes last.',name:'First night',home:12,lines:[
  [ox(25,.75,1)],
  [up(16,4),ox(14,.85,2,{strides:5})],
  // The line to remember: up the hall towards the great clock, four strides and four.
  [up(12,0),ox(10,.9,5,{strides:4}),up(8,6,{strides:4})],
  [up(8,3)],
  [ox(0,.95,1)]]},
 {id:'dash105',question:'Six fences, two turns with a way inside: from 1 to 2 and from 3 to 4. Dare both and you win two seconds.',name:'Nave dash',mode:3,home:10,lines:[
  [ox(12,.95,1)],
  [up(6,4),ox(6,1,6,{strides:4})],
  [ox(5,1,5),up(2,1,{strides:5})],
  [ox(3,1.04,6)]]}],8:[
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
 {id:'dash104',question:'Two turns back. Inside to the double and inside to the last is faster. Outside you see them coming.',name:'Pincio dash',mode:3,lines:[
  [up(10,1),ox(8,.95,3,{strides:6})],
  [up(6,5,{part:1}),up(8,5,{strides:1,part:2})],
  [up(2,0)],
  [ox(4,1.04,4)]]}
],1:[
 // Grass and room: the only one with a gallop, six strides on a line, before it asks for a turn.
 {id:'dash101',question:'Gallop the long line, then sit up. There is a way inside to 5 and one to the last.',name:'Soers dash',mode:3,lines:[
  [ox(12,.95,1)],
  [up(6,2),ox(5,1,5,{strides:6})],
  [up(3,4)],
  [up(6,0)],
  [ox(3,1.04,3)]]}
],3:[
 // The double stands in the middle of the round, so the short way to it is the bold one.
 {id:'dash103',question:'The double decides. Turn short to it and short again to 4, or go round and see it early.',name:'Ballsbridge dash',mode:3,lines:[
  [up(12,3)],
  [ox(8,.95,1)],
  [up(6,5,{part:1}),up(7,5,{strides:1,part:2})],
  [ox(5,1,2),up(2,4,{strides:4})],
  [ox(4,1.04,6)]]}
],17:[
 // Two lines and nothing else to count: five strides up, five strides back.
 {id:'dash117',question:'Two lines of five strides, with one way back between them. All the time lies in the turns to 4 and to the last.',name:'Kralingen dash',mode:3,lines:[
  [ox(12,.95,4)],
  [up(6,1),ox(6,1,1,{strides:5})],
  [up(4,3),up(3,5,{strides:5})],
  [ox(4,1.04,2)]]}
],31:[
 // No line at all. Every fence has its own turn, right and left in changing order.
 {id:'dash131',question:'Six fences and no line between them. From 2 to 3 and from 4 to 5 there is a way inside.',name:'Pedralbes dash',mode:3,lines:[
  [up(12,5)],
  [ox(8,.95,2)],
  [up(5,1)],
  [ox(6,1,4)],
  [up(2,6)],
  [ox(4,1.04,3)]]}
],99:[
 {id:'dash199',question:'From 1 to 2 and to the last there is a way inside. Learn it here, and use it at a show.',name:'Home dash',mode:3,lines:[
  [up(12,2)],
  [ox(8,.95,1),up(5,1,{strides:4})],
  [up(3,5)],
  [ox(4,1.04,3)]]}
]}
