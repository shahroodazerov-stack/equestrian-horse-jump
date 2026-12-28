// How real people stand and sit while nothing happens: a minute and a half of each, taken from recordings (tools/assets/people/restless.py).
// Everybody is somewhere else in it, some a little slower, half of them the other way round. A function of the clock, so
// a replay finds the same people doing the same.
import * as T from 'three'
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

// The same for those further off, who are pictures: the graphics card reads the recording and works out where in it each of
// them is. Four numbers a line of the sheet, how the trunk leans and tips, how it turns and how the head does.
const wide=1200
let sheet:T.DataTexture|undefined
export function fidgets(){
 if(sheet)return sheet
 const data=new Float32Array(wide*2*4)
 for(const [row,{most,data:raw}] of [stands,sits].entries()){const s=atob(raw);for(let i=0;i<s.length/signals;i++)for(let k=0;k<4;k++)data[(row*wide+i)*4+k]=(s.charCodeAt(i*signals+k+1)<<24>>24)*most[k+1]/127}
 sheet=new T.DataTexture(data,wide,2,T.RGBAFormat,T.FloatType);sheet.needsUpdate=true;return sheet
}
const lengths=[stands,sits].map(q=>atob(q.data).length/signals)
// `ease` is how much of it is left once they clap or hold their breath. What comes back: how far the picture tips forwards and
// to the right for every metre it is high, and what trunk and head turn to the right. The bones of the figures take as much
// (`at_ease` in crowd-figures.ts), so nobody jerks where the one becomes the other.
export const fidgetGL=`
 uniform sampler2D fidgets;
 float bent(float x,float most){return x/sqrt(1.+x*x/(most*most));}
 vec4 fidget(float sits,float ease,float flip){
  float n=mix(${lengths[0]}.,${lengths[1]}.,sits),f=trait.y,u=mod(ride.y*${rate}.*(.85+.3*fract(f*53.17))+fract(f*17.31)*n,n),i=floor(u),over=fract(f*29.7)<.5?-1.:1.;int row=int(sits+.5);
  vec4 r=mix(texelFetch(fidgets,ivec2(int(i),row),0),texelFetch(fidgets,ivec2(int(mod(i+1.,n)),row),0),u-i)*vec4(1.,over,over,over);
  return ease*vec4(bent(.7*r.x,.10)*mix(.40,.61,sits),bent(r.y,.09)*mix(.40,.61,sits),-bent(.8*r.z,.22)*flip,-bent(.75*r.w,.65)*flip);}
 float easy(float leans){return leans*(1.-.6*mood.x)*(pose_<.5?1.:.3);}`
