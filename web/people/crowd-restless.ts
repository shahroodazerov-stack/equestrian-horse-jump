// How real people stand and sit while nothing happens: a minute and a half of each, taken from recordings (tools/assets/people/restless.py).
// Everybody is somewhere else in it, some a little slower, half of them the other way round. A function of the clock, so
// a replay finds the same people doing the same.
import {rate,signals,sits,stands} from './crowd-recorded'
export {signals}
const read=({most,data}:{most:readonly number[],data:string})=>{const s=atob(data);return {most,n:s.length/signals,v:Int8Array.from(s,c=>c.charCodeAt(0)<<24>>24)}}
let kept:{stands:ReturnType<typeof read>,sits:ReturnType<typeof read>}|undefined
// Into `to`: metres that the hips are over to the left, radians that the trunk leans forward, tips to the left and turns to the left, and
// that the head turns to the left, goes up and tips to the right. All of it away from how this one is on the whole.
export function recorded(to:Float32Array,now:number,seed:number,seated:boolean){
 kept??={stands:read(stands),sits:read(sits)};const {most,n,v}=seated?kept.sits:kept.stands
 const own=seed*53.17%1,u=(now*rate*(.85+.3*own)+seed*17.31%1*n)%n,i=Math.floor(u),t=u-i,a=(i+n-1)%n*signals,b=i*signals,c=(i+1)%n*signals,d=(i+2)%n*signals,over=seed*29.7%1<.5?-1:1
 // Twelve a second, and a smooth line through them.
 const A=.5*t*(t*(2-t)-1),B=.5*(t*t*(3*t-5)+2),C=.5*t*(t*(4-3*t)+1),D=.5*t*t*(t-1)
 for(let k=0;k<signals;k++)to[k]=(A*v[a+k]+B*v[b+k]+C*v[c+k]+D*v[d+k])*most[k]/127*(k===1||k===5?1:over)
}
