// What a drag with spring teeth leaves in a sand ring, as one sees it from the stands and from the saddle.
// A tractor drives the long passes first, turns in a loop at each end, and goes round along the rail last, so the
// lines lie in ovals, in circles over straight ones, and break off where the next pass has covered them. Between two
// passes stays a crumbling seam. Read from photographs of Shanghai, Tokyo, Horsley Park and the desert rings.
import type {RailBox} from './rail-box'

type Rake={x:number,z:number,width:number,spacing:number}
const f=(v:number,d=3)=>v.toFixed(d)
const hash=(a:number,b:number)=>{const s=Math.sin(a*12.9898+b*78.233)*43758.5453;return s-Math.floor(s)}
// `combOf(place, aside)`: metres across the lines, metres along them, and the way they run.
export function combOf(rake:Rake,box:RailBox,seed:number){
 const {half,long,mid}=box,loops:string[]=[],r=Math.min(half*.42,9.5)
 for(const end of [-1,1])for(let i=0;i<2;i++){
  const x=(i?1:-1)*half*(.30+.22*hash(seed+i,end)),z=end*(long-r-1.5-5*hash(seed+7,i+end)),R=r*(.78+.3*hash(seed+i*3,end+5))
  loops.push(`{vec2 o=p-vec2(${f(x,2)},${f(z,2)});float d=length(o)+.18*sin(atan(o.y,o.x)*3.+${f(i*2+end)});if(d<${f(R,2)}){s=d+${f(40+17*i+9*end,1)};run=atan(o.y,o.x)*d;way=vec2(o.x,o.y)/max(d,.1);}}`)
 }
 return `
 vec4 combOf(vec2 q,float aside){
  vec2 p=q-vec2(0.,${f(mid,1)}),way=vec2(${f(rake.x,6)},${f(rake.z,6)});float s=dot(p,way)+aside,run=way.y*p.x-way.x*p.y;
  ${loops.join('\n  ')}
  vec2 k=abs(p)-vec2(${f(half-14,1)},${f(long-14,1)});float rail=14.-length(max(k,0.))-min(max(k.x,k.y),0.)+.30*sin(p.x*.21+${f(seed%7)})*sin(p.y*.17);
  if(rail<${f(rake.width*2.5,2)}){s=rail+90.;bool turn=k.x>0.&&k.y>0.;run=turn?atan(k.y,k.x)*14.+60.:k.x>k.y?p.y:p.x;way=turn?-sign(p)*normalize(k):k.x>k.y?vec2(-sign(p.x),0.):vec2(0.,-sign(p.y));}
  return vec4(s,run,way);}
 `
}
// Darker feet and paler backs of the lines. `keep` says how much of them no horse has trodden down yet. Farther off
// several teeth become one line, as in a lens, so the ground never turns into a flat colour.
// `relief`: near the lens the furrows stand up by themselves (web/nature/sand-rows.ts), and paint would only double them.
export const lines=(rake:Rake,much:number,relief=false)=>`
   {vec4 c_=comb_;float wide_=max(fwidth(c_.x),.002),keep=clamp(1.15-1.25*worn,.12,1.)*${f(much)}${relief?'*(.12+.88*smoothstep(.010,.034,px))':''};
    if(wide_<1.2){
     float lv=log2(max(wide_*2.7/${f(rake.spacing)},1.)),lo=floor(lv),sum=0.;
     for(int i=0;i<2;i++){float gap=${f(rake.spacing)}*exp2(lo+float(i)),u=c_.x/gap+.35*(groundNoise(vec2(c_.x*.7,c_.y*.45)+3.)-.5),ti=floor(u),v=abs(fract(u)-.5)*2.;
      float own=smoothstep(.22,.78,groundNoise(vec2(ti*7.31,c_.y*(1.1/(1.+lo))))*.65+groundNoise(vec2(ti*3.7+40.,c_.y*4.7/(1.+lo)))*.35);
      sum+=(smoothstep(.42,.94,v)*(.25+1.1*own)-.27)*(i==0?1.-(lv-lo):lv-lo);}
     float edge=abs(fract(c_.x/${f(rake.width)}+.5)-.5)*${f(rake.width)},broad_=max(.045,wide_*.8),seam=exp(-edge*edge/(broad_*broad_))*.045/broad_;
     seam*=smoothstep(.36,.66,groundNoise(vec2(floor(c_.x/${f(rake.width)}+.5)*9.1,c_.y*.55))*.42+groundNoise(q*6.1+9.)*.33+groundNoise(q*17.+4.)*.25)*1.25;
     float ragged=.55+.9*groundNoise(q*(1./max(.022,px*1.4)));
     diffuseColor.rgb*=1.-keep*ragged*(.21*sum*(1.-.45*smoothstep(1.,4.,lv))+.42*seam);}}
`
