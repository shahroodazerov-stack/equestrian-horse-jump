// The holes that hoofs leave, as the physics has pressed them (sim/world/ground.h), for
// shaders. `readHole` turns one record into sixteen numbers for a moment of the ride,
// `holeAt` is the same shape as `shaped` there: a furrow along the slide, the sole, the toe
// that went in deeper, the wall and the rim.
import type {Ground} from '../physics/ground'
const ease=(t:number)=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
// out: place (x, z, toe x, toe z), then height it landed on, width of its wall, 2, 0, then
// depth, toe, scrape and rim as far as they have come, then the slide in the frame of the
// hoof (along, across, metres) and litres that flew. True when nothing will change any more.
export function readHole(g:Ground,k:number,tick:number,out:Float32Array){
 const p=g.print(k),into=p.most>p.from?ease((tick-p.from+1)/(p.most-p.from+1)):1,left=p.to?ease((tick-p.to)/5+.2):0
 out[0]=p.x;out[1]=-p.v;out[2]=p.ax;out[3]=-p.av
 out[4]=p.level;out[5]=p.edge;out[6]=2;out[7]=0
 out[8]=p.sink*into;out[9]=p.toe*left;out[10]=p.dig*left;out[11]=p.rim*into
 out[12]=p.sx*p.ax+p.sv*p.av;out[13]=p.sx*p.av-p.sv*p.ax;out[14]=p.slide*into;out[15]=p.litres*left
 return !!p.to&&tick>p.to+5
}
export const holeShader=`
 #ifndef HOLE_
 #define HOLE_
 // Height of the sole, how much of the ground it has cut away, distance in soles, rim.
 // d: ahead and across from the middle of the hoof.
 vec4 holeAt(vec2 d,float level,float edge,vec4 real,vec4 pull){
  float run=pull.z,t=clamp(-dot(d,pull.xy),0.,run),trail=t/.16;vec2 o=d+pull.xy*t;
  float along=o.x<0.?min(0.,o.x+real.z):o.x;vec2 u=vec2(along/.070,o.y/.064);float r=length(u),wall=edge/.064;
  float deep=real.x*(1.-.72*trail)+real.y*clamp(.35+o.x/.070,0.,1.1)*(1.-trail);
  // The iron stands deeper than the sole inside it, and the frog leaves a ridge.
  float iron=exp(-pow((r-.80)/.15,2.))*smoothstep(-.95,-.45,u.x),frog=smoothstep(.62,.18,length(vec2(u.x+.38,u.y*2.1)));
  deep*=1.+(.20*iron-.26*frog)*(1.-min(1.,trail*2.));
  float cut=1.-smoothstep(0.,1.,(r-1.)/wall),k=(r-(1.05+wall*.8))/.42,rim=0.;
  if(abs(k)<1.){float b=1.-k*k,to=(dot(o,pull.xy)*max(0.,run*18.)-o.x*real.z*22.)/(length(o)+1e-4);rim=real.w*b*b*max(.25,1.+to)*(1.-.6*trail);}
  return vec4(level-deep,cut,r,rim);
 }
 #endif
`
// Keeps a list of drawn holes in step with a ride. Every hole is written once, and again
// each tick while a hoof stands in it. After a jump back only what has changed is touched.
export type Holes={write(k:number,g:Ground,tick:number):boolean,drop(k:number):void,fresh():void}
export function trail(room:number,o:Holes){
 let ride:Ground|undefined,seen=NaN,shown=0;const open:number[]=[]
 return {
  get shown(){return shown},
  clear(){ride=undefined;seen=NaN;shown=0;open.length=0},
  follow(g:Ground,tick:number){
   if(g===ride&&tick===seen)return false
   if(g!==ride){ride=g;shown=0;open.length=0;o.fresh()}
   else if(tick<seen){
    while(shown&&(shown>g.count||g.print(shown-1).from>tick))o.drop(--shown)
    open.length=0;for(let k=0;k<shown;k++){const to=g.print(k).to;if(!to||to+6>tick)open.push(k)}
   }
   seen=tick
   for(let i=open.length-1;i>=0;i--)if(o.write(open[i],g,tick)){open[i]=open[open.length-1];open.pop()}
   for(;shown<g.count&&shown<room;shown++){if(g.print(shown).from>tick)break;if(!o.write(shown,g,tick))open.push(shown)}
   return true
  }
 }
}
