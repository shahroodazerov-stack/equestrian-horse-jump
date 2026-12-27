// How the round goes into him. The last fence was ridden on the same horse as the first one: his flanks went a little deeper and he
// was wet, and that was all anybody could see. Now what he has done is counted, and it lies in his neck. At the first
// fence nothing of it, half way one notices, at the last it is plain:
//  the neck  six degrees lower, the nose farther out: he has made himself long, and lies a little on the hand
//  the nod   goes deeper with every stride
//  the ears  stand wider apart and are slower at the fence
// Counted are the strides (what the core says he has spent, state 12), how warm it is there, and every fence by its height. Nothing in
// the ride changes. How empty the core itself has him (St.Tank) is only the end of it, and few rounds come there.
import {clip} from '../mesh'
import {Happens as H} from '../../content/ride-events'
import type {Course} from '../../content/courses'
import type {Mood,Rode} from './reactions'
import {warmth} from './sweat'

export const since=26
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
const known=new WeakMap<Course,{warm:number,round:number}>()
export function wearyOf(events:Rode['events'],s:Float32Array,c:Course){
 // A long round is ridden with what it takes: whoever goes fifteen fences is not empty after eight.
 let o=known.get(c);if(!o)known.set(c,o={warm:warmth(c),round:Math.max(8,.9*c.g.filter(g=>g.k).length)})
 let work=0
 for(const e of events){
  if(e.tick>s[0])break
  // What a fence costs him comes over him in the strides after it. A small round tires as well, only less.
  if(e.type===H.Landing)work+=(c.g[e.index??-1]?.h??1.1)/1.35*smooth((s[0]-e.tick)/300)
 }
 const all=.5*clip(s[12]*o.warm/.28)+.5*clip(work/o.round)
 return clip((all-.10)/.72)
}
// near is how ready he is for a take-off, 0 to 1: he still pulls himself together for it, only not all the way any more.
// empty is how far the core itself has him empty: wears() in ring-form.ts has let neck and nose down for that already, and only what is left comes on top.
export function wearies(m:Mood,weary:number,w:number,near:number,empty=0){
 const on=w*weary*(1-.30*near);if(on<=0)return
 m.neck-=Math.max(0,.115*on-.150*w*empty);m.head+=Math.max(0,.070*on-.058*w*empty);m.nod+=.42*on;m.crest-=.006*on;m.lid+=.10*on;m.mane+=.25*on
}
