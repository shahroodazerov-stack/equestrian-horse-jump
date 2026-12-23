// Which words of the commentary stand on the screen at a given tick, and for how
// long. No page and no style in here, so that a test can ask the same.
import type {Said,Voice} from './commentary'

// Two rows of about forty letters are read in one look. A longer line is shown
// in pages, cut where a sentence or a half sentence ends.
export const row=42
export function pages(text:string,most=row*2):string[]{
 if(text.length<=most)return [text]
 let best=0,score=-Infinity
 for(const m of text.matchAll(/([.?,])? /g)){
  const at=m.index+(m[1]?1:0),rest=text.length-at-1;if(at>most)break
  const s=(m[1]==='.'||m[1]==='?'?60:m[1]===','?30:0)-Math.abs(at-Math.min(most*.8,text.length/2))-(rest<12?60:0);if(s>score){score=s;best=at}
 }
 return best?[text.slice(0,best),...pages(text.slice(best+1),most)]:[text]
}
// Seconds a page has to stand to be read, at fifteen letters a second and a
// moment to find it.
export const reading=(text:string)=>.5+text.length/15
export type Shown={said:Said,voice:Voice,text:string,from:number,to:number}
// What stands on the screen at this tick. A page stays as long as it is spoken,
// or until it can have been read, and goes when the next one starts or the
// voice is cut off.
export function shown(list:readonly Said[],tick:number,rate=120):Shown|undefined{
 let k=list.length-1;while(k>=0&&list[k].at>tick)k--
 for(;k>=0&&k<list.length;){
  const s=list[k],next=list[k+1]?.at??Infinity;if(s.until<=s.at){k--;continue}
  const p=pages(s.text),all=p.reduce((n,t)=>n+t.length,0);let from=s.at
  // The pages share the time of the voice by their length.
  for(const [i,text] of p.entries()){
   const spoken=(s.until-s.at)*text.length/all,last=i===p.length-1,to=last?Math.min(next,s.cut?s.until+.3*rate:Math.max(s.until+.35*rate,from+reading(text)*rate)):from+spoken
   if(tick<to)return tick>=from?{said:s,voice:s.voice,text,from,to}:undefined
   from=to
  }
  return undefined
 }
 return undefined
}
