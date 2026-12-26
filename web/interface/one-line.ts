// One line of advice at a time while he rides, and never one before a fence. In the last five strides and
// in the air only the horse speaks, and for a second after the landing nobody does. Then one line stands
// there: first what he has to do now, then what the last fence was, then the hint about a key.
import {St} from '../../content/ride-events'
// In the air, or so many strides before it.
export const near=(s:ArrayLike<number>,within:number)=>s[19]>=0||s[St.Left]>=0&&s[St.Left]<=within&&s[6]>=2
export type Line='note'|'word'|'cue'|''
export const strides=5,breath=1 // before the take-off, and seconds after the landing
// `teaches`: the trainer of a lesson says how a fence is ridden, and that belongs before it.
// `jump`: the white key at the place to take off, for whoever has asked for it in his aids.
// `wrong`: he is at another fence than the next one, and has to hear it before he jumps.
export type Asked={note:boolean,word:boolean,cue:boolean,teaches?:boolean,jump?:boolean,wrong?:boolean}
export function quiet(s:ArrayLike<number>,landed:number){return near(s,strides)?'before':landed<breath&&!s[29]?'after':''}
export function lineOf(q:Asked,still:ReturnType<typeof quiet>):Line{
 if(still==='before'&&q.jump)return 'cue'
 if(q.note&&(q.teaches||q.wrong))return 'note'
 if(still)return ''
 return q.note?'note':q.word?'word':q.cue?'cue':''
}
// In the first lesson only the first fence has its line, before it and after it. From then on it is quiet there as in every ride.
export const trains=(lesson:number,next:number,still:ReturnType<typeof quiet>)=>lesson===0?next<=1||next===2&&still==='after':lesson>0&&still==='before'
