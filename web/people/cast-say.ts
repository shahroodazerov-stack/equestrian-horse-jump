// The numbers of the moods of a face (cast-pack.ts), and a mouth that says something.
import {moodsOfFace} from './cast-pack'
export const [Joy,Worry,Warm,Cold,Hurt,Blink]=moodsOfFace.map((_,i)=>i)
const {sin,abs,max,min}=Math
// Syllables, four and a half a second, no two alike, from a second on and for so long. There is no movement
// for the jaw alone: a trace of joy and of hurt opens it, one with the corners up and one with them down.
export function talks(f:Float32Array|number[],t:number,from:number,long:number,seed=0){
 const u=t-from;if(u<=0||u>=long)return
 const on=min(1,u/.12,(long-u)/.15),beat=abs(sin(14.1*u+seed)),word=.5+.5*sin(8.2*u+seed*2)*sin(5.2*u+1)
 f[Joy]=max(f[Joy],f[Joy]*.6+on*.42*beat*word);f[Hurt]=max(f[Hurt],on*.30*(1-beat)*word)
}
