// Which riding a round of the career is ridden with. The other riders of a class
// were measured against one version of the simulation (tools/career/balance.ts),
// so the career names that version itself and does not follow the newest one.
// When Riding brings out the next: ride the balance again, set content/strength.ts
// and `rough` in web/rivals.ts, then raise `measured`.
import {atHome} from '../../content/home'
import type {Course} from '../../content/courses'
import type {Mount} from '../../content/horse'
export const measured=26
// The championships of the main menu. Their field is measured against this one, see `others`
// in web/competition.ts, and stays on it until tools/career/medals.ts has been ridden again.
export const rated=25
// Dressage and the country, and every class that was started before.
export const older=21
export const versionFor=(mode:number)=>mode===1||mode===2?older:measured
// How tired a horse starts, from what the career says (0 to .85) into what the new
// riding calls it. There a tenth of the strength gone is felt over every high
// fence, so a horse that had an ordinary week starts as good as fresh, and one
// that was started twice too often does not.
export const strain=(fatigue:number)=>Math.round(Math.min(.85,1.1*Math.max(0,fatigue)**1.6)*1000)/1000

// The leg help of 26 brings a rider who only steers round any course, and he won a third of the
// five-star Grands Prix. A horse that nobody but the help drives gets careless over high fences:
// from 1.35 m on it takes less care of its legs, and a little less still the higher they are. The
// player is told before the first of these classes. A class that began on an older riding and
// the ring at home have nothing of it.
export const carries=130
const tallest=(c:Course)=>Math.round(100*Math.max(0,...c.g.map(g=>g.k?g.h:0)))
export const high=(c:Course)=>(c.mode===0||c.mode===3)&&!atHome(c)&&tallest(c)>carries+2
export const led=(m:Mount,c:Course):Mount=>high(c)?{...m,care:Math.max(5,Math.round(m.care-40-(tallest(c)-carries)/3))}:m
