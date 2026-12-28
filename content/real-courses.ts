// The courses for the rings that stand in the game in their real size (floors in small.ts). The
// number in an id is that of the venue plus 300. Grand Prix, speed class, classic and derby in this order,
// and the Small Grand Prix behind them. See drawn.ts for the words and tools/courses/draw.ts for the plans.
// The names are those that stand on a start list there.
import type {Design,Fence} from './drawn'
export const up=(drop:number,style:number,more:Partial<Fence>={}):Fence=>({drop,style,...more})
export const ox=(drop:number,l:number,style:number,more:Partial<Fence>={}):Fence=>({drop,l,style,...more})
const water=(more:Partial<Fence>={}):Fence=>({drop:0,l:2.75,style:6,water:true,...more})
export const realCourses:Record<number,Design[]>={6:[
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
]}
