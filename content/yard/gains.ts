// What a week is worth in the ring. Only two things are
// true enough to be said with a number: how high a horse is ready to go, which
// the career reads from the same scale, and what tiredness costs in rails.
import {counted,tr} from '../text'

// Rails a round at 1.30 m by how tired a horse starts, 0 to 1. Measured with the
// riding of the career (revision 21) and always the same hand: 36 rounds each on
// eight courses, tools/yard/rails.ts. Beyond .4 nobody has measured.
export const rails:readonly (readonly [tired:number,down:number])[]=[[0,0],[.05,.06],[.1,.14],[.15,.42],[.2,.58],[.3,.86],[.4,1.19]]

const m=(cm:number)=>(cm/100).toFixed(2)
export const worth={
 up:(_:string,cm:number)=>tr`Four weeks like this: +${cm} cm.`,
 soon:(tall:number,weeks:number)=>tr`${m(tall)} m in ${counted(weeks,'week')}.`,
 down:(_:string,cm:number)=>tr`Four weeks like this: −${cm} cm.`,
 even:(_:string)=>tr`Four weeks like this: no change in height.`,
 age:(_:string,tall:number)=>tr`${m(tall)} m is the limit at this age.`,
 born:(_:string,tall:number)=>tr`${m(tall)} m is its limit.`,
 home:(tall:number)=>tr`Above ${m(tall)} m only at shows: the arena is too small.`,
 // What is still in the legs on Sunday.
 rested:()=>tr`Starts rested.`,
 every:()=>tr`Starts tired: one more rail a round.`,
 some:(rounds:number)=>tr`Starts tired: one more rail down in ${counted(rounds,'round')}.`
}
