// Lavender in rows. Close to the ride stand single plants (flora.ts), each a
// dome of stems on a grey cushion. Under and behind them lies this field: low
// rounded rows with raked earth between. Where the plants end the rows take
// over their height and their purple. Here and there a plant has died.
import * as T from 'three'
import {noise,type Relief} from './wild-relief'
import {noiseShader} from './wild-ground'
import {rowGap,type Field} from './wild-homes'
import {breath,windShader} from './nature/wind'
import {oneCall} from './venue/gather'

export type Spot={x:number,v:number,r:number,field?:boolean}
const place=(f:Field,a:number,b:number):readonly [number,number]=>[f.x+a*f.c-b*f.s,f.v+a*f.s+b*f.c]
const own=(f:Field)=>(Math.abs(f.x*7.13+f.v*3.71)%97)
// A gap in a row: one plant in fifteen is missing, sometimes two side by side.
export const missing=(f:Field,row:number,a:number)=>noise(a*.80+row*17.3+own(f),row*5.31+.5)>.80
// How near to the ride a row may come.
export const berth=7.0
// The fields as they were laid out keep twelve metres from the ride. Bring their
// near edge to where a rider can smell it, and tell the woods to stay away from it.
export function widened(r:Relief,fields:readonly Field[],keep:Spot[],more=4.4):Field[]{
 return fields.map(f=>{
  const near=(b:number)=>[-.7,-.35,0,.35,.7].reduce((m,a)=>m+r.near(...place(f,a*f.l,b)),0),side=near(f.w)<near(-f.w)?1:-1,[x,v]=place(f,0,side*more/2)
  // An avenue may run through a field, so its places are marked.
  for(const k of keep)if(Math.abs(-(k.x-f.x)*f.s+(k.v-f.v)*f.c)<.01&&Math.abs(k.r-f.w-2)<.01)k.field=true
  for(let a=-f.l;a<=f.l;a+=6){const [px,pv]=place(f,a,side*(f.w+more/2));keep.push({x:px,v:pv,r:more/2+1.2,field:true})}
  return {...f,x,v,w:f.w+more/2}
 })
}
// Where the ride goes through the lavender and not past it (`sown` in nature/rooms.ts): rows on both hands that turn with
// the way, in short fields one behind the other.
export function through(r:Relief,list:readonly (readonly [number,number,number,number])[],point:(m:number,off:number,out:[number,number,number])=>void,keep:Spot[]):(Field&{berth:number})[]{
 const out:(Field&{berth:number})[]=[],p:[number,number,number]=[0,0,0]
 for(const [from,to,near,deep] of list)for(const side of [-1,1])for(let m=from;m<to-1;m+=9){const l=4.75,w=deep/2;point(m+4.5,side*(near+w-.4),p);out.push({x:p[0],v:p[1],c:Math.cos(p[2]),s:Math.sin(p[2]),w,l,berth:near-.35});keep.push({x:p[0],v:p[1],r:w+1.4,field:true})}
 void r;return out
}
// Bushes were planted one by one, not quite a metre apart along the row, and each has grown into a dome of its own.
export const pitch=.94
// The nearest row to a place inside a field, and whether a plant stands there. Three or four tufts make one bush.
export function rowAt(fields:readonly Field[],x:number,v:number):readonly [number,number,boolean]|undefined{
 for(const f of fields){
  const a=(x-f.x)*f.c+(v-f.v)*f.s,b=-(x-f.x)*f.s+(v-f.v)*f.c;if(Math.abs(a)>=f.l||Math.abs(b)>=f.w)continue
  const row=Math.round(b/rowGap),k=Math.round(a/pitch),e=a/pitch-k,A=(k+e*.42+.18*(noise(k*3.7+row*9.1,own(f))-.5))*pitch,[u,o]=place(f,Math.max(-f.l,Math.min(f.l,A)),row*rowGap+(b-row*rowGap)*.10);return [u,o,!missing(f,row,k*pitch)]
 }
}
// Where nothing else may grow: half inside, half outside at the rim, in steps of two metres.
export function tilled(r:Relief,fields:readonly Field[]){
 const {cx,cz,x0,z0}=r,data=new Uint8Array(cx*cz)
 for(const f of fields){
  const R=Math.hypot(f.w,f.l)+5
  for(let j=Math.max(0,Math.floor((-f.v-R-z0)/2));j<=Math.min(cz-1,(-f.v+R-z0)/2);j++)for(let i=Math.max(0,Math.floor((f.x-R-x0)/2));i<=Math.min(cx-1,(f.x+R-x0)/2);i++){
   const x=x0+2*i,v=-(z0+2*j),a=Math.abs((x-f.x)*f.c+(v-f.v)*f.s)-f.l,b=Math.abs(-(x-f.x)*f.s+(v-f.v)*f.c)-f.w,d=Math.max(a,b)-.5
   data[j*cx+i]=Math.max(data[j*cx+i],Math.min(255,Math.max(0,127-d*32)))
  }
 }
 const t=new T.DataTexture(data,cx,cz,T.RedFormat);t.minFilter=t.magFilter=T.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;return t
}
// Across one row: from the middle of the earth on one side to the middle on the other.
const side:readonly (readonly [number,number,number])[]=[[-.925,0,0],[-.50,.02,-.9],[-.43,.25,-2.6],[-.23,.46,-1.0],[0,.52,0],[.23,.46,1.0],[.43,.25,2.6],[.50,.02,.9],[.925,0,0]]
// The same rows for whoever stands more than a hundred metres away: every second step along the row and six faces across it in
// place of eight. A row is five points of the picture high there. Nine tenths of what is planted lie so far off.
const kept=[0,1,2,4,6,7,8]
function fromAfar(p:number[],n:number[],h:number[],w:number[],spans:readonly number[][]){
 const P:number[]=[],N:number[]=[],H:number[]=[],W:number[]=[],idx:number[]=[],K=kept.length
 for(const span of spans){let old=-1;for(let i=0;i<span.length;i+=i+2>=span.length&&i+1<span.length?1:2){
  const k=P.length/3;for(const j of kept){const a=span[i]+j;P.push(p[3*a],p[3*a+1],p[3*a+2]);N.push(n[3*a],n[3*a+1],n[3*a+2]);H.push(h[4*a],h[4*a+1],h[4*a+2],h[4*a+3]);W.push(w[3*a],w[3*a+1],w[3*a+2])}
  if(old>=0)for(let j=0;j<K-1;j++){const a=old+j,b=k+j;idx.push(a,b,a+1,a+1,b,b+1)}old=k}}
 if(!idx.length)return
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('hump',new T.Float32BufferAttribute(H,4));g.setAttribute('across',new T.Float32BufferAttribute(W,3));g.setIndex(idx);g.computeBoundingSphere();return g
}
export function lavender(root:T.Object3D,r:Relief,fields:readonly (Field&{berth?:number})[],clock:T.IUniform,low:boolean,sun=new T.Vector3(-.7,.67,-.2)){
 const old=root.getObjectByName('Lavender rows') as T.Mesh|undefined;if(old){old.removeFromParent();old.geometry.dispose();(old.material as T.Material).dispose()}
 if(!fields.length)return
 const m=new T.MeshLambertMaterial(),group=new T.Group();group.name='Lavender';root.add(group)
 // Where the single plants end, see `far` in wild.ts.
 const from=low?8:27,to=low?14:43
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{clock,breath,sunAt:{value:sun}})
  s.vertexShader='attribute vec4 hump;attribute vec3 across;uniform float clock;varying vec4 hump_;varying vec3 across_;varying vec3 at3;varying float far_,gust_;\n'+windShader+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;hump_=hump;across_=across;
   {float d=distance(cameraPosition.xz,position.xz);far_=smoothstep(${from.toFixed(1)},${to.toFixed(1)},d);gust_=gustAt(position.xz,clock);
   transformed.y+=hump.x*mix(.17,1.12,far_)+.02+d*.0011-.11*across.z;transformed.xz+=breath.xy*gust_*hump.x*hump.x*.42*far_;gust_/=max(breath.z,.05);}at3=transformed;`)
  s.fragmentShader='uniform vec3 sunAt;varying vec4 hump_;varying vec3 across_;varying vec3 at3;varying float far_,gust_;vec3 nap_=vec3(0.);float lee_=1.;'+noiseShader+s.fragmentShader.replace('#include <color_fragment>',`{
   vec2 q=at3.xz;float px=max(length(dFdx(q)),length(dFdy(q))),up=hump_.x/.45,plant=smoothstep(.015,.09,up)*hump_.w;
   // Every pattern fades into its mean before it gets as small as a pixel.
   float n1=mix(noise(q*6.3),.5,smoothstep(.05,.15,px)),n2=mix(noise(q*17.+at3.y*22.),.5,smoothstep(.02,.055,px)),n3=mix(noise(q*2.1+7.),.5,smoothstep(.16,.45,px)),row=floor(hump_.z/137.+.5),slow=noise(q*.09+row*1.7),
    // One plant after the other: round on top, dark where it meets its neighbour.
    dome=mix(pow(abs(sin(3.1416*(hump_.z*.86+.95*noise(vec2(hump_.z*.43,row*3.1))))),.55),.74,smoothstep(.20,.55,px)*.8);up*=mix(.80,1.09,dome);
   // Pale earth full of limestone, raked, with the track of the machine in the middle. Between two rows the sun reaches it
   // for part of its width; the rest lies in the shade of the row that stands towards the sun.
   vec3 soil=vec3(.375,.300,.205)*(.60+.34*n1+.42*n2)*mix(1.06,.90,smoothstep(.62,.92,abs(hump_.y)));
   {vec2 c_=floor(q*7.);float s_=fract(sin(dot(c_,vec2(12.9898,78.233)))*43758.5453);soil=mix(soil,vec3(.50,.455,.375)*(.75+.4*n1),step(.74,s_)*smoothstep(.42,.20,length(fract(q*7.)-.5))*(1.-smoothstep(.02,.07,px)));}
   {float s_=dot(sunAt.xz,across_.xy),te=sunAt.y/max(.12,abs(s_)),w_=hump_.y*sign(s_),y_=hump_.x*step(.5,plant+.5),own_=(-w_-.40)*te,next_=(1.85-w_-.40)*te;float shade_=smoothstep(.62,.30,own_+.10*(n1-.5))*step(w_,-.30)+smoothstep(.56,.24,next_+y_+.10*(n1-.5));lee_=1.-min(1.,shade_)*smoothstep(.05,.30,abs(s_))*mix(.35,.92,far_);}
   // Dead stems and fallen flowers lie along the foot of a row.
   soil=mix(soil,vec3(.190,.165,.130)*(.6+.8*n2),.55*smoothstep(.35,.7,n3)*smoothstep(.9,.55,abs(hump_.y)));
   vec3 leaf=vec3(.098,.122,.082)*(.40+.90*n2)*mix(.62,1.,far_),flower=mix(vec3(.112,.068,.262),vec3(.300,.205,.560),clamp(.16+.55*n1+.42*(n2-.5)+.30*(n3-.5),0.,1.));
   // The shoulder towards the sun is lit through and almost pink, the other one lies in the blue of the sky.
   {float turn_=clamp(hump_.y*sign(dot(sunAt.xz,across_.xy))/.42,-1.,1.);flower*=mix(vec3(1.),turn_>0.?vec3(1.30,1.16,1.06):vec3(.50,.56,.80),abs(turn_)*mix(.45,.95,far_));leaf*=mix(1.,turn_>0.?1.15:.55,abs(turn_)*far_);}
   // Seen from the side a row shows stems, seen from above only flowers. Some rows bloom earlier.
   float bloom=smoothstep(.34,.78,up+.35*(n1-.5))*mix(.10,.93,far_);flower=mix(flower,flower*vec3(1.16,.98,.86),smoothstep(.45,.7,slow));
   vec3 c=mix(leaf,flower${low?'*vec3(.80,.74,.84)':''},bloom)*mix(.30,1.06,smoothstep(.12,.95,up))*mix(.56,1.14,dome)*(1.+${low?'.12':'.24'}*(gust_-.75)*far_);
   // The field has no rim: grass comes in between the last stones.
   if(across_.z+.7*(n3-.5)+.5*(n1-.5)+.2*(n2-.5)>.15)discard;
   // Near the lens the plants stand themselves. What lies under them is grey old wood, dead leaves and their shade.
   {float old_=smoothstep(.30,.62,.5*n1+.3*n3+.2*n2);c=mix(mix(soil*vec3(.62,.60,.58),vec3(.120,.112,.080)*(.35+1.2*n2),old_),c,smoothstep(.0,.55,far_));}
   diffuseColor.rgb=mix(soil*mix(.92,.70,far_),c,plant);
   // Heads of flowers catch the light one by one, so a row is rough and never a tube.
   float rough_=1.-smoothstep(.09,.24,px);if(rough_>0.){vec3 g1=pn(q*4.1),g2=pn(q*11.);nap_=vec3(g1.y+.55*g2.y*(1.-smoothstep(.03,.09,px)),0.,g1.z+.55*g2.z*(1.-smoothstep(.03,.09,px)))*rough_*plant*.95;}}`)
   .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directDiffuse*=lee_;')
   .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n   normal=normalize(normal-mat3(viewMatrix)*nap_);')
 }
 m.customProgramCacheKey=()=>'lavender field in rows '+low
 const beds:T.BufferGeometry[]=[],afar:(T.BufferGeometry|undefined)[]=[]
 for(const f of fields){
  const p:number[]=[],n:number[]=[],h:number[]=[],w_:number[]=[],idx:number[]=[],spans:number[][]=[],gap=low?1.7:1.15,rows=Math.floor((f.w-.4)/rowGap),part='berth' in f
  for(let row=-rows;row<=rows;row++){
   const o=row*rowGap,N=Math.ceil(2*f.l/gap);let old_=-1,span:number[]=[]
   for(let i=0;i<=N;i++){
    const a=-f.l+2*f.l*i/N,[mx,mv]=place(f,a,o);if(r.near(mx,mv)<(f.berth??berth)){old_=-1;if(span.length>1)spans.push(span);span=[];continue}
    const k0=p.length/3,end=i<1||i===N?.35:1,alive=missing(f,row,a)?.12:1,big=(.78+.46*noise(a*1.1+row*9.7,row*3.3))*end*alive,e=.10*(noise(a*.5+row*3.1,row*7.7)-.5)
    for(const [w,y,s] of side){const [x,v]=place(f,a,o+w+(y?e:0));p.push(x,r.height(x,v),-v);h.push(y*big,w,a+row*137,alive);w_.push(-f.s,-f.c,Math.abs(w)>.9&&Math.abs(row+Math.sign(w))>rows||!part&&(i<1||i===N)||r.near(x,v)<(f.berth??berth)-.35?1:0);const nx=-f.s*s,nz=-f.c*s,l=Math.hypot(1,s);n.push(nx/l,1/l,nz/l)}
    if(old_>=0)for(let j=0;j<side.length-1;j++){const a0=old_+j,b0=k0+j;idx.push(a0,b0,a0+1,a0+1,b0,b0+1)}
    old_=k0;span.push(k0)
   }
   if(span.length>1)spans.push(span)
  }
  if(!idx.length)continue
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('hump',new T.Float32BufferAttribute(h,4));g.setAttribute('across',new T.Float32BufferAttribute(w_,3));g.setIndex(idx);g.computeBoundingSphere();m.side=T.DoubleSide
  beds.push(g);afar.push(low?undefined:fromAfar(p,n,h,w_,spans))
 }
 if(beds.length)group.add(oneCall(beds,m,'Lavender field',Infinity,low?undefined:{from:105,list:afar}))
}
