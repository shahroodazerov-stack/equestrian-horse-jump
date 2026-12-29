// THE LINES OF EVERYBODY WHO RODE BEFORE, seen from the stands. A lens on the balcony of the Kralingse Bos (photograph 2245) sees no
// single print at forty metres. It sees thin lines, a hand or two wide, that come out of a turn side by side, draw together in front of
// a fence and open again behind it: some dark, where damp sand has been turned up, some pale, where it has been brushed dry.
// They are laid from the very prints that lie there, so that a line on the ground is a horse of the start list.
import * as T from 'three'
import {rand} from '../mesh'
import type {Course} from '../../content/courses'
import type {Bed,Press} from './arena-sand'

const texel=.1
export function rides(c:Course,bed:Bed,from:(c:Course,press:Press)=>void){
 const w=Math.round(bed.width/texel),h=Math.round(bed.length/texel),sum=[new Float32Array(w*h),new Float32Array(w*h)],r=rand(4409)
 let left=0,kind=0,strong=1
 from(c,(x,z,fx,fz,depth)=>{
  // For some lengths a horse goes on damp sand, for some on dry, and between them it hardly leaves a line.
  if(--left<0){left=24+60*r();kind=r()<.62?0:1;strong=.25+1.1*r()*r()}
  const page=sum[kind],much=strong*(.35+depth),long=.62,wide=.085,R=long+wide,u=(x+bed.width/2)/texel-.5,v=(z-bed.mid+bed.length/2)/texel-.5,q=R/texel
  for(let j=Math.max(0,Math.ceil(v-q));j<=Math.min(h-1,v+q);j++)for(let i=Math.max(0,Math.ceil(u-q));i<=Math.min(w-1,u+q);i++){
   const a=(i-u)*texel,b=(j-v)*texel,along=Math.abs(a*fx+b*fz)/long,off=(a*fz-b*fx)/wide,f=1-off*off*.45
   if(along<1&&f>0)page[j*w+i]+=much*f*f*(1-along*along)
  }
 })
 const data=new Uint8Array(w*h*2),[dark,pale]=sum
 for(let k=0;k<w*h;k++){data[2*k]=Math.round(255*(1-Math.exp(-.9*dark[k])));data[2*k+1]=Math.round(255*(1-Math.exp(-.9*pale[k])))}
 const map=new T.DataTexture(data,w,h,T.RGFormat)
 map.unpackAlignment=1;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.generateMipmaps=true;map.anisotropy=8;map.needsUpdate=true;map.name='Lines of the horses before'
 return map
}
// Beside the lens the prints themselves lie there, and the line fades into them.
export const ridesShader=(bed:Bed,[dark,pale]:readonly [number,number],apron:number)=>`
   {vec2 t_=texture2D(sandRides,vec2(q.x/${bed.width.toFixed(1)},(q.y-(${bed.mid.toFixed(1)}))/${bed.length.toFixed(1)})+.5).rg*(.62+.76*groundNoise(q*3.7+61.))*(.30+.70*smoothstep(.006,.030,px));
    diffuseColor.rgb*=(1.-${dark.toFixed(3)}*t_.x*vec3(.225,.24,.27))*(1.+${pale.toFixed(3)}*.17*t_.y);${apron?`
    // Round the foot of a fence the drag never comes: there the sand of the first morning lies, dry and nearly white.
    float foot_=smoothstep(.22,.62,-lay.a+.34*(groundNoise(q*1.3+17.)-.5)+.22*(groundNoise(q*4.1)-.5));diffuseColor.rgb*=1.+${apron.toFixed(3)}*foot_*vec3(.20,.23,.27);`:''}}`
