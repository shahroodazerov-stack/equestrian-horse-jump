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
]}
