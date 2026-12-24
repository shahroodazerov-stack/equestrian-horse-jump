// Who is seen in the round of somebody else: the horse as the simulation knows it, and
// the name, the nation and the clothes that the pair wears whenever it comes.
import {dice} from '../../../content/people'
import type {Mount} from '../../../content/horse'
import {natureOf,type Mount as Listed} from '../../rivals'

// A horse of the list has one number and what it is good at. The list counts from the
// beginner's horse to the Olympic one, the simulation from a decent national horse at 50,
// and nobody is entered who can't jump the height. Whoever rides it knows it well.
export function mountOf(h:Listed):Mount{
 const n=natureOf(h),q=h[2],r=dice('mount',h[0]),of=(x:number)=>Math.round(Math.min(98,42+.56*x))
 return {power:of(n.power),scope:of(q+4),care:of(n.care),courage:of(n.courage),temper:Math.round(38+24*r()),stamina:of(n.stamina),stride:Math.round(38+24*r()),strength:of(q),suppleness:of(q),rideability:of(n.rideability),technique:of(q),trust:of(q+4)}
}
