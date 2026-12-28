// The courses for the rings that stand in the game in their real size (floors in small.ts). The
// number in an id is that of the venue plus 300. Grand Prix, speed class, classic and derby in this order,
// and the Small Grand Prix behind them. See drawn.ts for the words and tools/courses/draw.ts for the plans.
// The names are those that stand on a start list there.
import type {Design,Fence} from './drawn'
export const up=(drop:number,style:number,more:Partial<Fence>={}):Fence=>({drop,style,...more})
export const ox=(drop:number,l:number,style:number,more:Partial<Fence>={}):Fence=>({drop,l,style,...more})
export const realCourses:Record<number,Design[]>={6:[
 // Port Hercule: 77 m along the water, and nowhere wider than 32. A ring that is all corners. A long canter
 // is no use here, a short one that stays alive wins.
 {id:'masters306',short:true,question:'Seventy-seven metres, and the water on one side. From 1 to 2 you are on a curve already, and there is no long line to breathe on. Keep the canter short and alive.',name:'Riviera Masters',lines:[
  [up(16,1)],[ox(8,.95,5,{bend:5})],
  [up(3,1),ox(4,1.04,2,{strides:4})],
  [ox(9,.95,3,{part:1}),up(10,3,{strides:1,part:2,more:.35})],
  [up(1,0)],
  [up(9,2,{part:1}),up(11,2,{strides:1,part:2}),ox(11,.95,2,{strides:2,part:3})],
  [ox(0,1.08,4)]]},
 {id:'gp306s',short:true,question:'Seven fences and six corners. Whoever looks at the next one in the air is already turning.',name:'Marina sprint',mode:3,lines:[
  [ox(12,.95,3)],
  [up(7,1)],
  [up(8,2,{part:1}),ox(12,.95,2,{strides:1,part:2})],
  [up(3,0)],
  [ox(4,1.04,6)],
  [up(4,4)],
  [ox(1,1,3)]]},
 {id:'gp306m',short:true,question:'Left, right, left, from the first fence on. After each one the way changes its hand, so land on the lead you need next.',name:'Yacht Club Cup',lines:[
  [up(14,2)],[ox(9,.95,1,{bend:5})],
  [up(4,3),ox(4,1.04,0,{strides:4})],
  [up(9,6,{part:1}),ox(12,.95,6,{strides:2,part:2})],
  [ox(10,.95,2,{part:1}),up(11,2,{strides:1,part:2,more:.35})],
  [up(6,4)],
  [ox(1,1.08,4)]]},
 {id:'challenge306',short:true,question:'Twice along the harbour. The second time everything stands closer together, and the treble is out of the tightest corner.',name:'Harbour Circuit',lines:[
  [ox(16,.9,1)],
  [up(9,3),ox(7,1,5,{strides:4})],
  [up(9,2,{part:1}),ox(11,1,2,{strides:2,part:2})],
  [ox(2,1.08,6)],
  [up(3,0)],
  [up(9,2,{part:1}),ox(11,.95,2,{strides:2,part:2}),up(12,2,{strides:1,part:3,more:.35})],
  [ox(1,1.08,1)]]},
 {id:'masters306s',short:true,question:'Five corners and not one of them sharp. Turn your head first, then the horse.',name:'Riviera Medal',lines:[
  [up(14,4)],
  [ox(8,.9,1)],
  [up(6,2),ox(6,1,0,{strides:4})],
  [up(4,3)],
  [up(11,6,{part:1}),ox(12,.95,6,{strides:2,part:2})],
  [ox(5,1,5)]]}
],28:[
 // Pampelonne: a plain rectangle, 74 m by 32, the shape of the field between the road and the reeds. Two oxers stand one behind the other
 // again and again, as they do there every June.
 {id:'masters328',short:true,question:'Seventy-four metres long and thirty-two wide. From 1 to 2 and from 4 to 5 an oxer stands behind an oxer. He needs canter for the first and there is no room to find it again.',name:'Tahiti Beach Cup',lines:[
  [ox(15,.9,1)],[ox(9,.95,3,{bend:5})],
  [up(4,2)],
  [ox(8,1,5),ox(5,1.04,0,{strides:4})],
  [up(9,6,{part:1}),ox(11,.95,6,{strides:1,part:2})],
  [up(1,3)],
  [up(9,2,{part:1}),ox(12,.95,2,{strides:2,part:2}),up(11,2,{strides:1,part:3,more:.35})],
  [ox(0,1.08,4)]]},
 {id:'gp328s',short:true,question:'Down the road side, back along the tent. The turns are short, so sit up two strides before each of them and then leave him alone.',name:'Pampelonne sprint',mode:3,lines:[
  [up(12,0)],
  [ox(8,.95,2)],
  [ox(10,.95,5,{part:1}),up(9,5,{strides:1,part:2,more:.35})],
  [up(3,3)],
  [ox(4,1,1)],
  [up(5,6)],
  [ox(1,1,4)]]},
 {id:'gp328m',short:true,question:'Two pairs of oxers and nothing high behind them. Ride forward, stay quiet with your hands, and look for the next line early.',name:'Parasol Classic',lines:[
  [up(14,3)],[ox(9,.95,6,{bend:5})],
  [ox(7,1,1),ox(4,1.04,2,{strides:4})],
  [up(10,0,{part:1}),ox(12,.95,0,{strides:2,part:2})],
  [up(3,5)],
  [ox(10,.95,4,{part:1}),up(11,4,{strides:1,part:2,more:.35})],
  [ox(1,1.08,3)]]},
 {id:'challenge328',short:true,question:'Longer than the others by a whole turn. The treble comes when he is tired, and the last oxer when you are.',name:'Derby du Golfe',lines:[
  [ox(16,.9,5)],
  [up(9,1),ox(7,1,3,{strides:4})],
  [ox(11,.95,2,{part:1}),up(10,2,{strides:1,part:2,more:.35})],
  [ox(2,1.08,0)],
  [up(3,4)],
  [up(10,6,{part:1}),ox(12,.95,6,{strides:2,part:2}),up(12,6,{strides:1,part:3,more:.35})],
  [ox(1,1.08,2)]]},
 {id:'masters328s',short:true,question:'An oxer behind an oxer, from 3 to 4. Come out of the turn with canter, and the rest happens by itself.',name:'Cabanon Medal',lines:[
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
]}
