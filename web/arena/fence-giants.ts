// One fence in every ring is a sculpture with poles, as long as a horsebox. Which one it is; what
// stands there is drawn in fence-giants-all.ts. No drawing here, fence-style.ts asks.
import type {Course,Gate} from '../../content/courses'
import type {Kind} from './fence-style'
// The places that have one, and what its designer would like to hang it on, best first.
export const wants:Partial<Record<number,Kind[]>>={1:[],2:['wall','brush'],3:[],4:[],5:[],7:[],8:[],9:[],10:[],11:[],21:[],25:[]}
type Look={kind:Kind,room:number}
// The last single fence with nothing on the ground between its uprights: there the figure is
// seen from head to foot, and the stand has the whole round to look forward to it. A course may
// name its own. Never the first fence, never a part of a combination, never over water.
export function giantOf(c:Course,look:(g:Gate)=>Look|undefined):Gate|undefined{
 const own=wants[c.circuit?.site??0];if(!own||c.mode===2)return
 const jumps=c.g.filter(g=>g.k===1),named=jumps.find(g=>(g as Gate&{giant?:boolean}).giant);if(named)return named
 let best:Gate|undefined,least=99
 for(const g of jumps){
  if(g.part||g.alt||g.corner||g.num===jumps[0].num)continue
  const d=look(g);if(!d||d.kind==='water'||d.kind==='cross')continue
  const i=own.indexOf(d.kind),r=i>=0?i:d.room?d.kind==='box'||d.kind==='flowers'?20:30:10;if(r<=least){least=r;best=g}
 }
 return best
}
