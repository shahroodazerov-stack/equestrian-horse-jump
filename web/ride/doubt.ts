// How much he doubts the fence that he is ridden to, 0 to 1, for everything that shows it, sounds it or lets it be felt.
// The core works it out for the fence he has in sight (20), and on the way round a turn that is often one he has jumped
// already: he passes it slanting and from twenty metres, and would not go there. Nobody asked him to. So it counts only for
// the one whose turn it is (24), or for one so near that somebody who has lost his way really rides to it.
import {St} from '../../content/ride-events'
import {clip} from '../mesh'
const near=8        // metres
const fades=2/120   // the core lets a doubt go by at least this much in every tick
// What is left of a doubt about another fence. It runs out after he has seen the right one. In the tick in which his eye
// goes over to the right one the core has still added to the doubt about the one before, so that belongs to the rest.
const rests=new WeakMap<Float32Array,{tick:number,left:number,other:boolean}>()
export function doubtOf(s:Float32Array){
 const now=clip(s[St.Wavers]||0)
 let r=rests.get(s);if(!r)rests.set(s,r={tick:s[0],left:0,other:false})
 const ticks=s[0]-r.tick;r.tick=s[0];r.left=ticks<0?0:Math.max(0,r.left-fades*ticks)
 const other=s[20]!==s[24]&&s[21]>=near
 if(other||r.other&&ticks>=0)r.left=Math.max(r.left,now)
 r.other=other
 return now>r.left+.02?now:0
}
