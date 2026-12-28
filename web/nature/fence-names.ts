// Which body each cross-country fence has, by name. The bodies themselves are in fence-bodies.ts and which land builds them how in
// fence-list.ts. Here is only what the ride has to know as well, and it draws nothing.
import type {Course,Gate} from '../../content/courses'
const {hypot,min,round}=Math
// In the order in which they are jumped: straight way only, without ditches, steps and corners.
const order:Record<string,string>={
 alps:'blankets wood stockade trout trough wagon snake hung tubs poles casks wedge coop storm blankets wood hedge bothy gate boat dory stockade hung casks turf_ bales hurdle',
 jungle:'canoe bamboo fruit palm basket reed boat caiman dory hurdle storm bamboo sacks citrus tubs basket hedge wagon stockade canoe hung sacks trough caiman wedge_ casks stones turf',
 shore:'seal dory fish groyne basket pots boat hurdle tubs groyne tan pots hung crates stones blue casks reed',
 autumn:'fox hampers wagon apples basket hurdle hung - wood bothy lunch skeps birch rails sleepers stones hedge wedge tubs casks storm plain pumpkins stockade yew turf',
 blossom:'koi sake tea reed bamboo stones hung basket farm hurdle bamboo sake hedge cedar wedge citrus stones tubs storm poles plain trough dory basket turf',
 lavender:'wine lemons roman tubs stones cart hung wine poles lunch basket yellow wedge hurdle olives trough wood bales storm plain basket hedge sleepers turf',
 heather:'whisky peat tartan stones salmon hurdle hung tubs peat wood wedge storm snake sleepers stones boat dory creel turf birch plain whisky stockade bothy trough',
 bluegrass:'hound bourbon hens boards tubs trough wagon honey basket bourbon white gate storm bales hedge lunch honey wood turf sleepers snake wedge hurdle'
}
// Those whose body is an idea: not on the longer way, not a ditch, a step or a corner.
export const main=(g:Gate)=>!!g.num&&g.k>=3&&g.k<6&&!g.alt&&!g.corner
export function nameOf(c:Course,g:Gate){
 const l=order[c.land??'']?.split(' ');if(!l||!main(g))return undefined
 const i=c.g.filter(main).indexOf(g);return i<0?undefined:l[i%l.length]
}
// What a hanging log costs in points when it gives way, by the rules of the sport.
export const logCosts=11
// The hanging logs lie in clips that break under a hard blow, as the sport asks for wherever a log can give way. In metres: how
// thick and how long it is, how high its top lies and how far behind the front its middle.
export function hangOf(c:Course|undefined,g:Gate){
 if(!c||nameOf(c,g)!=='hung'||c.steps?.some(q=>hypot(q.p[0]-g.p[0],q.p[1]-g.p[1])<2.6))return
 const high=g.k===5?g.h-.30:g.h,thick=2*.965*min(.40,g.l/2+.24,high*.37);return {thick,wide:g.w+.52,high,deep:g.l/2}
}
// The same for the ride and its save, in centimetres. An empty row for a fence that does not give way.
export const hangsOf=(c:Course):number[][]=>c.g.map(g=>{const q=hangOf(c,g);return q?[q.thick,q.wide,q.high,q.deep].map(v=>round(100*v)):[]})
