// A horse that has been clipped, from one number. The whole part says how: 1 blanket,
// 2 hunter, 3 trace. What is behind the point says how much of it has grown out again.
// The coat of every scene reads it (hide.ts), and the clipping in the yard draws its
// chalk line by the same rule. Nought is a horse in its own coat and costs nothing.
import {clip} from '../mesh'

const {min,max,hypot}=Math
export const styles=['none','blanket','hunter','trace'] as const
// In what a horse wears it stands as a word, with the share that has grown out behind it.
export const clipWord=(style:number,shows:number)=>!style||shows<=0?'none':styles[style]+(shows<1?':'+(1-shows).toFixed(2):'')
export const clipOf=(word:string|undefined)=>{const [name,grown]=(word??'none').split(':'),i=styles.indexOf(name as 'none');return i>0?i+min(.99,max(0,Number(grown)||0)):0}

// Which clip and how much of it still shows, so many weeks after it was made.
export const stillShows=(c:readonly [style:number,at:number]|undefined,at:number):[style:number,shows:number]=>{if(!c||at<c[1])return [0,0];const w=at-c[1];return w>12?[0,0]:[c[0],w<5?1:max(0,1-(w-5)/7)]}

// Metres to the line on the standing horse: above nought the coat comes off.
const soft=(x:number,a:number,b:number)=>{const u=clip((x-a)/(b-a));return u*u*(3-2*u)},mix=(a:number,b:number,u:number)=>a+(b-a)*u
const round=(a:number,b:number,r:number)=>hypot(max(a+r,0),max(b+r,0))+min(max(a+r,b+r),0)-r
export function toLine(style:number,x:number,y:number){
 const fore=mix(.40,.92+.15*clip((.80-x)/.40),soft(x,.30,.40)),hind=mix(.40,.97+.27*clip((-.40-x)/.52),soft(-x,.34,.44)),legs=y-max(fore,hind),head=1.105-.20*(y-1.70)-x
 const all=min(legs,head)
 if(style===1)return min(all,round(x-.42-.05*(y-1.3),1.215-y-.05*x,.10))
 if(style===2)return min(all,round(max(-.29-x,x-.33),1.235-y,.13))
 const low=1.205-.02*x+.62*max(0,x-.55)-y
 return min(all,low)
}
export const shornPars=`
 float roundOf(float a,float b,float r){return length(vec2(max(a+r,0.),max(b+r,0.)))+min(max(a+r,b+r),0.)-r;}
 float toLine(float style,vec2 p){
  float fore=mix(.40,.92+.15*clamp((.80-p.x)/.40,0.,1.),smoothstep(.30,.40,p.x)),hind=mix(.40,.97+.27*clamp((-.40-p.x)/.52,0.,1.),smoothstep(.34,.44,-p.x));
  float all_=min(p.y-max(fore,hind),1.105-.20*(p.y-1.70)-p.x);
  if(style<1.5)return min(all_,roundOf(p.x-.42-.05*(p.y-1.3),1.215-p.y-.05*p.x,.10));
  if(style<2.5)return min(all_,roundOf(max(-.29-p.x,p.x-.33),1.235-p.y,.13));
  return min(all_,1.205-.02*p.x+.62*max(0.,p.x-.55)-p.y);}
 // Under the long hair it is short, soft and has less red in it: a bay turns the brown of
 // a mouse, a black one browner, a grey one nearly white, a chestnut the colour of sand.
 vec3 mouse(vec3 dye){float v=dot(dye,vec3(.30,.58,.12)),dark_=smoothstep(.10,.012,v);return mix(mix(dye,vec3(v)*vec3(1.05,1.,.90),.34)*1.28,mix(dye,vec3(v)*vec3(1.10,1.,.82),.50)*2.45+vec3(.0170,.0137,.0092),dark_);}
`
// The piece of the coat's shader, in the middle of theirs: R is the place on the standing
// horse, px how much of it a pixel sees, dye the colour so far.
export const shornBody=`
    if(groomed.x>0.){
     float grown_=fract(groomed.x),d_=toLine(floor(groomed.x),R.xy)+(.0035*cloudB+.0030*tone+.0020*hideFine)*(1.+2.5*grown_);
     float soft_=max(px*.7,.0016+.012*grown_),cut_=smoothstep(-soft_,soft_,d_)*(1.-hideHorn),stays_=cut_*(1.-grown_*.92);
     hideShorn=stays_;
     // The long coat ends in a step: a dark line under the tips, and light on the tips themselves.
     float near_=smoothstep(.016,.0,abs(d_))*(1.-grown_)*(1.-smoothstep(.004,.016,px)*.6);
     dye=mix(dye,mouse(dye)*(1.+.07*tone+.05*cloudB),stays_*(1.-.85*hideWhite)*(1.-.35*dark));
     dye*=1.-near_*(.34*cut_*smoothstep(.016,.002,d_)-.10*(1.-cut_));
     hideFine*=1.-.66*stays_;tone*=1.-.6*stays_;
    }
`
