// What the leg help costs the horse over high fences.
import {atHome} from '../../content/home'
import type {Course} from '../../content/courses'
import type {Mount} from '../../content/horse'

// The leg help of 26 brings a rider who only steers round any course, and he won a third of the
// five-star Grands Prix. A horse that nobody but the help drives gets careless over high fences:
// from 1.35 m on it takes less care of its legs, and a little less still the higher they are. The
// player is told before the first of these classes. A class that began on an older riding and
// the ring at home have nothing of it.
export const carries=130
const tallest=(c:Course)=>Math.round(100*Math.max(0,...c.g.map(g=>g.k?g.h:0)))
export const high=(c:Course)=>(c.mode===0||c.mode===3)&&!atHome(c)&&tallest(c)>carries+2
export const led=(m:Mount,c:Course):Mount=>high(c)?{...m,care:Math.max(5,Math.round(m.care-40-(tallest(c)-carries)/3))}:m
