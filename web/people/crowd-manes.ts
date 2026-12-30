// Long hair, worn loose. The people of the public near by (crowd-public.ts) were photographed with a plait, a tail or a
// bob, for that is easier to build, and a stand of them looks like a stand of soldiers: on photographs of a real one, most
// of the women under fifty have it over their shoulders. Here it is put over what they came with, in the same colour, and
// it turns with the head as a hat does (crowd-hats.ts): one draw for everybody far away and one for those who are figures.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {headwear,type Worn} from './crowd-hats'
import type {Guest} from './crowd-parties'
import type {ScanName} from './crowd-scans'
import {placeOf} from './crowd-wardrobe'

const {sin,cos,max,min,hypot,floor,PI}=Math
const part=(x:number)=>x-floor(x)
type P3=[number,number,number]
// From the crown down: how high, how far it reaches behind, in front and to the side, and how wide it stands open there
// for the face, in degrees to each side. Metres from the joint of the head.
type Ring=[number,number,number,number,number]
const long:Ring[]=[[.178,0,0,0,0],[.163,.062,.060,.056,1],[.121,.106,.101,.090,13],[.062,.123,.109,.102,49],[-.005,.126,.109,.107,64],[-.070,.120,.107,.110,63],[-.135,.113,.110,.113,55],[-.200,.124,.120,.112,47],[-.265,.136,.126,.104,43]]
// To the collar, and fuller at the sides.
const half:Ring[]=[[.180,0,0,0,0],[.165,.064,.062,.058,1],[.124,.109,.103,.093,16],[.070,.126,.110,.103,52],[.020,.129,.110,.108,64],[-.025,.127,.109,.111,63],[-.070,.120,.108,.113,58],[-.112,.109,.107,.110,54],[-.150,.095,.103,.103,51]]
const mid=-.008
function at(rings:Ring[],t:number,q:number):P3{
 const k=min(rings.length-1.0001,max(0,t)*(rings.length-1)),i=floor(k),f=k-i,[y,back,front,side,open]=rings[i].map((v,e)=>v+(rings[i+1][e]-v)*f)
 // The edge beside the face is no knife: it turns in towards the cheek.
 const a=open/180*PI,w=a+q/(2*PI)*(2*PI-2*a),e=max(0,1-min(q,2*PI-q)/.5),c=cos(w),r=1-.13*e*e*min(1,max(0,(t-.3)/.12))
 return [mid+(c>0?front:back)*c*r,y,side*sin(w)*r]
}
function shell(n:number,rings:number[]){
 const g=new T.InstancedBufferGeometry(),index:number[]=[],zone:number[]=[]
 for(let i=0;i<rings.length;i++)for(let j=0;j<=n;j++){zone.push(rings[i],j/n*2*PI);if(i&&j<n){const a=(i-1)*(n+1)+j,b=a+1,c=a+n+1,d=c+1;if(i>1)index.push(a,c,b);index.push(b,c,d)}}
 for(const [k,kind] of [long,half].entries()){
  const p:number[]=[],m:number[]=[]
  for(const t of rings)for(let j=0;j<=n;j++){
   const q=j/n*2*PI,e=.02,o=at(kind,t,q);p.push(...o)
   const a=at(kind,t-e,q),b=at(kind,min(1,t+e),q),l=at(kind,max(t,.04),max(0,q-.08)),r=at(kind,max(t,.04),min(2*PI,q+.08)),x=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],y=[r[0]-l[0],r[1]-l[1],r[2]-l[2]]
   let u=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],f=hypot(...u);if(f<1e-9||t===0){u=[0,1,0];f=1}
   const sign=u[0]*(o[0]-mid)+u[2]*o[2]+u[1]*(t<.3?.1:0)<0?-1:1;m.push(...u.map(v=>sign*v/f))
  }
  g.setAttribute(k?'shapeB':'position',new T.Float32BufferAttribute(p,3));g.setAttribute(k?'turnB':'turnA',new T.Float32BufferAttribute(m,3))
 }
 g.setAttribute('zone',new T.Float32BufferAttribute(zone,2));g.setIndex(index);return g
}

// ---------------------------------------------------------------- who wears it so
// How large it is on the head of each, so that a tail or a knot has room beneath it. Who has it loose already, short, or under
// a scarf is not here.
const heads:Partial<Record<ScanName,number>>={f01:1.03,f02:1.04,f07:1.03,f09:1.02,f12:1.03,f14:1.04,f17:1.02,s02:1.04,w02:1.04,w03:1.05,w04:1.02,f05:1.04}
const years=new Set<ScanName>(['f09','f14','w02','w04'])
// In linear light, as hair is in a hall and in the shade: hardly anybody is as fair as the bottle promises.
const black=0x1a1412,dark=0x2c1f18,brown=0x433024,chestnut=0x563f2f,fair=0x786046,blond=0x967e5a
const north=[brown,brown,dark,chestnut,fair,blond,fair,brown],mixed=[dark,brown,brown,chestnut,dark,fair,black,blond],south=[black,dark,dark,brown,black]
// Where it has been out in the sun all week it is a step fairer than it grew: on the photograph of the end stand at Collins Park hardly one
// head in four is as dark as ours were, and with the sun from the side brown hair is a light red brown.
// Blond stays nearly grey here: the sun and the film make straw of it by themselves, and with more yellow in it it was brass.
const faded=new Map([[black,dark],[dark,brown],[brown,0x6a4a34],[chestnut,0x80603f],[fair,0x937f64],[blond,0xa89579]])
// Has to come before the figures are made, for what is under it takes its colour.
export function loosen(list:Guest[],c?:Course){
 const p=placeOf(c),share=p.long??.5,deep=p.dark??.3
 for(const g of list){
  const size=g.scan&&!g.job&&!g.gear&&!g.pair?heads[g.scan]:undefined;if(!size||g.sheet==='rail'&&g.pair)continue
  const own=part(sin(g.phase*71.3+g.x*5.3+g.z*2.3)*27183.1828),r=(k:number)=>part(own*(13.7+k*7.3)+k*.41),old=years.has(g.scan!)
  if(r(1)>share*(old?.55:1))continue
  const hues=r(2)<deep?south:deep<.2?north:mixed,hue=hues[floor(hues.length*r(3))];g.mane=p.faded&&r(5)<p.faded?faded.get(hue)??hue:hue;g.loose=r(4)<(old?.7:.26)?2:1
 }
}
const hangs=`
 // Nobody has it cut like the next one: longer or shorter, flat or full, straight or in waves, and every other one has a side of it behind the shoulder.
 vec3 bent(vec3 p){
  float a=fract(dyeB.w*7.31),b=fract(dyeB.w*3.77),c=fract(dyeB.w*11.9),low_=smoothstep(.05,-.12,p.y),side=zone.y<3.14159?1.:-1.,front=1.-smoothstep(.9,1.8,min(zone.y,6.28318-zone.y));
  if(p.y<.02)p.y=.02+(p.y-.02)*mix(.62,1.12,a);
  p.xz*=1.+(.18*b-.07)*low_;
  if(c<.5&&side*(c<.25?1.:-1.)>0.){float k=front*smoothstep(.0,-.11,p.y);p.x-=.12*k;p.z*=1.-.08*k;}
  float w=low_*(b>.45?.011:.004);p.x+=w*sin(p.y*47.+zone.y*2.+a*30.);p.z+=w*cos(p.y*41.+zone.y*3.+b*30.);
  // The parting is seldom in the middle.
  p.z+=(fract(dyeB.w*5.13)-.5)*.045*smoothstep(.10,.17,p.y);return p;}`
const strands=`
   // Locks two fingers wide, strands in them, single hairs: none as wide as the one beside it, and none that runs from the crown to the end. Rows of
   // even waves, as it had them, are what a wig of plastic has.
   float who_=dyeB_.w*40.,u_=on_.y,far_=fwidth(u_),x_=u_+.16*(lump(vec2(t_*3.1+who_,u_*1.7))-.5)*smoothstep(.2,.8,t_)+.045*(lump(vec2(t_*8.+who_*3.,u_*4.3))-.5);
   vec2 A_=vec2(x_*5.3+who_,t_*1.1),B_=vec2(x_*17.+who_*2.3,t_*2.3),C_=vec2(x_*58.+who_*5.,t_*4.7);
   float s2_=1.-smoothstep(.03,.075,far_),s3_=1.-smoothstep(.010,.024,far_),l1_=lump(A_),l2_=lump(B_),l3_=lump(C_),l_=.5+.62*(l1_-.5)+.52*s2_*(l2_-.5)+.46*s3_*(l3_-.5);
   // It ends in single locks, and beside the cheek some of them have come loose.
   float end_=.62*lump(vec2(x_*9.+who_,2.))+.38*lump(vec2(x_*27.+who_,5.)),edge_=min(u_,6.28318-u_);
   if(far_<.12&&(t_>.86&&(t_-.86)/.14>.25+end_||t_>.42&&edge_<.16*lump(vec2(t_*9.+who_,7.))*smoothstep(.42,.55,t_)))discard;
   bool away=dot((viewMatrix*vec4(n_,0.)).xyz,vViewPosition)<0.;if(away)n_=-n_;
   vec3 side_=normalize(cross(vec3(0.,1.,0.),n_)+vec3(1e-4));n_=normalize(n_+side_*(1.5*(lump(A_+vec2(.3,0.))-lump(A_-vec2(.3,0.)))+.95*s2_*(lump(B_+vec2(.3,0.))-lump(B_-vec2(.3,0.)))+.6*s3_*(lump(C_+vec2(.3,0.))-l3_)));
   // Sun and lamps have bleached the ends. The line of the parting is dark, and so is what one sees of the inside.
   diffuseColor.rgb=dyeA_.rgb*(.42+.98*l_)*mix(.88,1.20,smoothstep(.3,1.,t_)*(.55+.9*l1_))*(away?.30:1.)*mix(.55,1.,smoothstep(.0,.10,edge_+smoothstep(.25,.34,t_)));`
export function manes(sc:T.Object3D,all:Guest[],course:Course|undefined,low:boolean,live:Record<string,{value:unknown}>,acting:string,necks:()=>T.DataTexture,seen:{stage?:{value:T.DataTexture}}){
 const worn:Worn[]=all.filter(g=>g.loose&&!g.hatted).map(guest=>({guest,kind:guest.loose!-1,a:guest.mane!,b:0}));if(!worn.length)return
 const tone=new T.Color()
 return headwear(sc,all,course,low,live,acting,necks,seen,{name:'Long hair',key:'manes',worn,far:shell(5,[0,.42,1]),near:()=>shell(11,[0,.125,.25,.375,.5,.64,.8,1]),
  size:g=>heads[g.scan!]??1,dye:({guest:g,a},A,B)=>{tone.setHex(a);A.push(tone.r*g.shade,tone.g*g.shade,tone.b*g.shade,0);B.push(0,0,0,g.phase)},
  bent:hangs,paint:strands,rests:'.85*smoothstep(-.02,-.19,local.y)',rough:.56,
  // A head of hair is thousands of threads and no polished ball: under a dozen lamps black hair went grey.
  matt:'material.specularF90=.18;material.specularColor*=mix(.35,.9,l_);'})
}
