// What a week is worth, said in the language of the ring. Only two things are
// true enough to be said with a number: how high a horse is ready to go, which
// the career reads from the same scale, and what tiredness costs in rails.
import {counted,tr} from '../text'

// Rails a round at 1.30 m by how tired a horse starts, 0 to 1. Measured with the
// riding of the career (revision 21) and always the same hand: 36 rounds each on
// eight courses, tools/yard/rails.ts. Beyond .4 nobody has measured.
export const rails:readonly (readonly [tired:number,down:number])[]=[[0,0],[.05,.06],[.1,.14],[.15,.42],[.2,.58],[.3,.86],[.4,1.19]]

const m=(cm:number)=>(cm/100).toFixed(2)
export const worth={
 up:(n:string,cm:number)=>tr`Four weeks like this one are worth ${cm} cm to ${n}.`,
 soon:(tall:number,weeks:number)=>tr`Ready for ${m(tall)} m in about ${counted(weeks,'week')}.`,
 down:(n:string,cm:number)=>tr`Four weeks like this one cost ${n} ${cm} cm.`,
 even:(n:string)=>tr`Four weeks like this one, and ${n} jumps as high as today.`,
 age:(n:string,tall:number)=>tr`More than ${m(tall)} m is not for this age. ${n} has time.`,
 born:(n:string,tall:number)=>tr`${n} jumps what it was born to jump, ${m(tall)} m. From here on it is about being right on the day.`,
 home:(tall:number)=>tr`Beyond ${m(tall)} m the arena at home is too small. That is learned at shows.`,
 // What is still in the legs on Sunday.
 rested:()=>tr`Starts rested: no rail will be down because of tired legs.`,
 every:()=>tr`Starts so tired that it costs a rail in every round.`,
 some:(rounds:number)=>tr`Starts tired: one more rail down in ${counted(rounds,'round')}.`
}
