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
    float foot_=smoothstep(.30,.62,-lay.a+.30*(groundNoise(q*.9+17.)-.5)+.12*(groundNoise(q*4.1)-.5));diffuseColor.rgb*=1.+${apron.toFixed(3)}*foot_*vec3(.18,.24,.31);`:''}}`

// THE PRINTS THEMSELVES, FROM A SEAT IN THE STAND. Ten to fifty metres away a lens still sees every one that is fresh (photographs 1298, 1153 and
// 0471 of the Kralingse Bos): the side towards the sun a dark sickle, the far rim pale, crumbs as large as a walnut thrown out behind it, and in
// front of the fences, where thirty horses took off and landed, ground torn dark. Most have half run full again. Around the lens
// they lie as relief (closeUp in arena-sand.ts), and this sheet gives way there.
const grain=.05
export function marks(c:Course,bed:Bed,from:(c:Course,press:Press)=>void,[x0,x1,z0,z1]:readonly number[]){
 const wide=x1-x0,long=z1-z0,w=Math.round(wide/grain),h=Math.round(long/grain),dark=new Float32Array(w*h),pale=new Float32Array(w*h),r=rand(7127)
 const s=bed.sun,flat=s?Math.hypot(s.x,s.z)||1:1,sx=s?s.x/flat:0,sz=s?s.z/flat:0
 // A soft oval, `a` along (ax,az) and `b` across, in metres.
 const oval=(page:Float32Array,x:number,z:number,ax:number,az:number,a:number,b:number,much:number)=>{
  const R=Math.max(a,b)+grain*.5,u=(x-x0)/grain-.5,v=(z-z0)/grain-.5,q=R/grain,aa=a+grain*.4,bb=b+grain*.4
  for(let j=Math.max(0,Math.ceil(v-q));j<=Math.min(h-1,v+q);j++)for(let i=Math.max(0,Math.ceil(u-q));i<=Math.min(w-1,u+q);i++){
   const dx=(i-u)*grain,dz=(j-v)*grain,p=(dx*ax+dz*az)/aa,o=(dx*az-dz*ax)/bb,f=1-p*p-o*o
   if(f>0)page[j*w+i]+=much*Math.min(1,f*1.7)
  }
 }
 let left=0,strong=1
 const press:Press=(x,z,fx,fz,depth,_,landing)=>{
  // Each horse for some lengths: here on ground that holds the print, there on some where it runs full at once.
  if(--left<0){left=10+34*r();const k=r();strong=.10+1.25*k*k}
  const own=strong*(.35+.9*r()),e=Math.min(1.25,own*(.45+.9*depth))
  if(e>.05){
   const t=6.283*r(),far=.03+.05*r()
   oval(dark,x+sx*.030,z+sz*.030,fx,fz,.060+.045*r(),.045+.028*r(),e*1.05);oval(dark,x+sx*.035+far*Math.cos(t),z+sz*.035+far*Math.sin(t),Math.cos(t),Math.sin(t),.055,.026,e*.95)
   oval(pale,x-sx*.085,z-sz*.085,-sz||1,sx,.075,.030,e*.8)
  }
  // What the hoof threw out lies behind it, and a little to the sides.
  const bits=Math.floor((.35+own)*(1+5*depth)*(landing?1.2:.9)*r()*1.6)
  for(let i=0;i<bits;i++){const back=.10+.85*r()*r(),side=(r()-.5)*.55,k=.016+.034*r()*r(),px=x-fx*back-fz*side,pz=z-fz*back+fx*side;oval(dark,px,pz,1,0,k,k,.75*Math.min(1,(k/.034)**2)*(.5+.6*own));if(k>.030)oval(pale,px+sx*.045,pz+sz*.045,1,0,.02,.02,.35)}
  if(depth>.5)oval(dark,x+(r()-.5)*.3,z+(r()-.5)*.3,fx,fz,.28+.16*r(),.20+.12*r(),.055+.065*r())
 }
 from(c,press)
 // The classes of the morning went other ways: single strides cross the whole ring, some bows of twenty metres, some straight to a fence that is gone.
 for(let k=0,all=Math.round((x1-x0)*(z1-z0)/21);k<all;k++){
  let x=x0+2+(x1-x0-4)*r(),z=z0+2+(z1-z0-4)*r(),a=6.283*r(),bend=(r()-.5)*.16
  const stride=2.1+1.5*r(),lead=r()<.5?-1:1,many=4+Math.floor(9*r()*r()+3*r());left=0
  for(let i=0;i<many;i++){
   const fx=Math.sin(a),fz=-Math.cos(a)
   for(const [along,side] of [[0,-.10],[.62,.13],[.95,-.16],[1.62,.07]] as const){const px=x+fx*along*stride*.5-fz*side*lead,pz=z+fz*along*stride*.5+fx*side*lead;if(px>x0+.8&&px<x1-.8&&pz>z0+.8&&pz<z1-.8&&r()<.86)press(px,pz,fx,fz,.18+.42*r(),0,false)}
   x+=fx*stride;z+=fz*stride;a+=bend*stride*.5+(r()-.5)*.07;bend=Math.max(-.12,Math.min(.12,bend+(r()-.5)*.03))
  }
 }

 const data=new Uint8Array(w*h*2)
 for(let k=0;k<w*h;k++){if(dark[k])data[2*k]=Math.round(255*(1-Math.exp(-1.35*dark[k])));if(pale[k])data[2*k+1]=Math.round(255*(1-Math.exp(-1.1*pale[k])))}
 const map=new T.DataTexture(data,w,h,T.RGFormat)
 map.unpackAlignment=1;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.generateMipmaps=true;map.anisotropy=8;map.needsUpdate=true;map.name='Prints of the horses before, from the stands'
 return map
}
export const marksShader=([x0,x1,z0,z1]:readonly number[],much:number)=>`
   {vec2 t_=texture2D(sandMarks,(q-vec2(${x0.toFixed(2)},${z0.toFixed(2)}))/vec2(${(x1-x0).toFixed(2)},${(z1-z0).toFixed(2)})).rg*(1.-.8*sandWin*(1.-smoothstep(.0025,.009,px)))*(.66+.80*groundNoise(q*23.));
    diffuseColor.rgb*=mix(vec3(1.),vec3(.47,.43,.38),min(1.,${much.toFixed(3)}*t_.x))*(1.+${(much*.16).toFixed(3)}*t_.y*(1.-t_.x));}`
