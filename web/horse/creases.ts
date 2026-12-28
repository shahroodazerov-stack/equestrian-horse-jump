// Skin that moves. It is a size too large for the horse, and at every stride it folds
// where a joint closes and is drawn smooth where one opens: at the throat when he brings
// his nose in, on the inside of the neck in a turn, before the shoulder and behind the
// elbow when the foreleg goes back, between flank and stifle when the hind leg comes
// under, over hock and knee. This file reads the angles from the joints as they stand,
// whoever has set them, and lays soft folds of skin there. Nothing here in a horse that
// stands. The pose does not know of it, and nothing remembers the last picture.
import type * as T from 'three'
import {clip} from '../mesh'

const smooth=(x:number,a:number,b:number)=>{const t=clip((x-a)/(b-a));return t*t*(3-2*t)}
// Each has two numbers, left and right.
export const joints=['throat','bend','elbow','flank','web','hock','knee'] as const
export type Joint=typeof joints[number]
export const count=2*joints.length
export const at=(j:Joint,right:boolean)=>2*joints.indexOf(j)+ +right
export const smoothSkin=()=>new Float32Array(count)
const deg=180/Math.PI
type Turn={x:number,y:number}
// How far joint b is turned against joint a since the horse stood at rest: about the axis
// across him, forward and up above nought, and about the upright one, to the right.
export function turned(a:T.Bone|undefined,b:T.Bone|undefined,out:Turn){
 out.x=out.y=0;if(!a||!b)return out
 const p=a.matrixWorld.elements,q=b.matrixWorld.elements,m=(i:number,j:number)=>p[4*i]*q[4*j]+p[4*i+1]*q[4*j+1]+p[4*i+2]*q[4*j+2]
 out.x=deg*Math.atan2(m(1,0)-m(0,1),m(0,0)+m(1,1));out.y=-deg*Math.atan2(m(0,2)-m(2,0),m(0,0)+m(2,2));return out
}
const known=new WeakMap<T.Skeleton,Map<string,T.Bone>>(),t:Turn={x:0,y:0}
export function fold(skeleton:T.Skeleton,out:Float32Array){
 let names=known.get(skeleton);if(!names)known.set(skeleton,names=new Map(skeleton.bones.map(b=>[b.name,b])))
 const of=(n:string)=>names!.get(n),chest=of('Chest')??of('Spine')
 const nose=-turned(of('Neck'),of('Poll'),t).x,aside=turned(chest,of('Neck'),t).y+.35*turned(of('Neck'),of('Poll'),t).y
 for(let i=0;i<2;i++){
  const s=i?'R':'L',put=(j:Joint,v:number)=>{out[at(j,!!i)]=v}
  put('throat',smooth(nose,16.5,31))
  put('bend',smooth(i?aside:-aside,2,14))
  put('elbow',smooth(-turned(of('Spine'),of(s+'FUpper'),t).x,6,25))
  const hind=turned(of('Spine'),of(s+'HUpper'),t).x,stifle=-turned(of(s+'HUpper'),of(s+'HLower'),t).x
  put('flank',smooth(hind+.25*Math.max(0,stifle),6,32));put('web',smooth(-hind,14,52))
  put('hock',smooth(turned(of(s+'HLower'),of(s+'HCannon'),t).x,16,48))
  put('knee',smooth(-turned(of(s+'FLower'),of(s+'FCannon'),t).x,22,70))
 }
 return out
}

// Middle ahead and up, how far it reaches ahead and up, the way across the folds in degrees
// from straight ahead, millimetres from one fold to the next, how deep, and how the folds
// bow: above nought they bend forward at their ends.
export type Fold=readonly [Joint,number,number,number,number,number,number,number,number]
export const folds:readonly Fold[]=[
 // behind the jaw, along its edge and round under the throat
 ['throat',.985,1.655,.070,.150,24,27,5.4,3.5],
 // the root of the neck before the shoulder, and higher up two or three long ones
 ['bend',.665,1.500,.120,.190,38,47,6.6,1.2],
 ['bend',.900,1.735,.110,.150,42,46,4.0,1.0],
 // what the blade pushes before it when the foreleg goes back
 ['elbow',.700,1.390,.075,.170,30,36,6.0,1.4],
 // behind the elbow, against the girth
 ['elbow',.420,1.045,.060,.120,8,26,6.8,-2.4],
 // from the flank down to the stifle
 ['flank',-.430,1.090,.085,.120,-16,31,8.0,2.2],
 // in the bend of the hock, and behind the knee
 ['hock',-.792,.590,.050,.052,64,13,2.6,0],
 ['knee',.590,.575,.045,.055,78,13,2.4,0]
]
const f=(n:number)=>{const s=n.toFixed(5).replace(/0+$/,'');return s==='-0.'?'0.':s}
const glsl=([j,x,y,w,h,turn,every,deep,bow]:Fold,i:number)=>{
 const a=turn/deg;return `  fold_(R,vec2(${f(x)},${f(y)}),vec2(${f(1/w)},${f(1/h)}),vec2(${f(Math.cos(a))},${f(Math.sin(a))}),${f(1e3/every)},${f(.001*deep)}*mix(bend_[${at(j,false)}],bend_[${at(j,true)}],right),${f(bow)},${f(i*7.3)},wave);\n`
}
// For the coat: foldUp is how high the skin stands here in metres, foldIn how deep in a
// groove this place lies, 0 to 1. A fold is round on top and narrow below, each has a
// height of its own, and none is straight.
const one=`float foldUp,foldIn,foldPx;
 void fold_(vec3 R,vec2 c,vec2 k,vec2 way,float every,float high,float bow,float seed,float wave){
  // Gone before one fold is narrower than three pixels.
  high*=smoothstep(.42,.16,foldPx*every);if(high<.00004)return;
  vec2 d=R.xy-c,q=d*k;float e=dot(q,q);if(e>4.)return;
  float along=dot(d,vec2(-way.y,way.x)),u=(dot(d,way)+bow*along*along)*every+.85*wave+seed,n=floor(u),s=sin(3.14159*u);
  float own=h1(vec3(n,seed,3.));own=.12+.88*own*own;float g=exp(-1.25*e)*smoothstep(4.,2.6,e)*own;s=sqrt(s*s+.09)-.30;
  float low=1.-s/.744;foldUp+=high*g*(1.-low*low);foldIn+=high*190.*g*low*low;}
`
// In the coat they stand in a table and one line goes through it. Windows builds a line that is written eight times eight times,
// and a loop of eight as well, unless its length is a number the compiler cannot know: rounds, always 1 (horse/soil.ts).
const table=(name:string,row:(q:Fold,i:number)=>string)=>` const vec4 ${name}[${folds.length}]=vec4[${folds.length}](${folds.map((q,i)=>`vec4(${row(q,i)})`).join(',')});\n`
export const creases=`
 uniform float bend_[${count}];${one}
${table('foldAt',([,x,y,w,h])=>[x,y,1/w,1/h].map(f).join(','))}${table('foldWay',([,,,,,turn,every,deep])=>[Math.cos(turn/deg),Math.sin(turn/deg),1e3/every,.001*deep].map(f).join(','))}${table('foldOwn',([j,,,,,,,,bow],i)=>[bow,i*7.3,at(j,false),at(j,true)].map(f).join(','))}
 void creased(vec3 R,float wave,float px){
  foldUp=foldIn=0.;foldPx=px;float right=step(0.,R.z);
  for(int i=0;i<${folds.length}*rounds;i++){vec4 a=foldAt[i],b=foldWay[i],c=foldOwn[i];
   fold_(R,a.xy,a.zw,b.xy,b.z,b.w*mix(bend_[int(c.z)],bend_[int(c.w)],right),c.x,c.y,wave);}
  foldIn=min(foldIn,1.);}
`
// The same folds for the body itself, before the bend: at the throat, behind the elbow and
// at the stifle they stand up from the outline and are not only a shade upon it. The skin
// has a point every seven millimetres there, enough for four to a fold.
export const foldsOut=`
 float h1(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
 float cloud3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   vec4 s=(i.x+vec4(0,1,0,1))*127.1+(i.y+vec4(0,0,1,1))*311.7,a=fract(sin(s+i.z*74.7)*43758.5453),b=fract(sin(s+(i.z+1.)*74.7)*43758.5453);
   a=mix(a,b,f.z);a.xy=mix(a.xz,a.yw,f.x);return mix(a.x,a.y,f.y);}
${one}
 float foldOut(vec3 R,vec3 own){
  foldUp=foldIn=foldPx=0.;float right=step(0.,R.z);
  if(R.x>.25?mix(bend_[${at('throat',false)}]+bend_[${at('elbow',false)}],bend_[${at('throat',true)}]+bend_[${at('elbow',true)}],right)<=.01||R.x>1.16:mix(bend_[${at('flank',false)}],bend_[${at('flank',true)}],right)<=.01||R.x<-.62)return 0.;
  float wave=cloud3(R*9.+own)-.5;
${folds.map((q,i)=>/throat|elbow|flank/.test(q[0])?glsl(q,i):'').join('')}  return foldUp;}
`
// A strap does not go down into a fold, it lies across their tops and presses them: how far what lies on the shoulder is carried
// where the blade pushes the skin before it. The highest fold is as high as this, and most are lower.
const blade=folds.find(q=>q[0]==='elbow'&&q[1]>.6)!
export const overFolds=`
 uniform float bend_[${count}];
 float carried_(vec3 R){vec2 q=(R.xy-vec2(${f(blade[1])},${f(blade[2])}))*vec2(${f(1/blade[3])},${f(1/blade[4])});float e=dot(q,q);
  return e>4.?0.:${f(.001*blade[7]*.85)}*mix(bend_[${at('elbow',false)}],bend_[${at('elbow',true)}],step(0.,R.z))*exp(-1.25*e)*smoothstep(4.,2.6,e);}
`
// The web of skin from flank to stifle, for the body itself: it is drawn tight as the hind
// leg goes back and stands out as one broad ridge. In the vertex shader, before the bend.
export const web=`
 uniform float bend_[${count}];
 float webbed(vec3 R){
  float work=mix(bend_[${at('web',false)}],bend_[${at('web',true)}],step(0.,R.z));if(work<=0.||R.x>-.2||R.x<-.75)return 0.;
  // From the last rib to the knee-cap.
  const vec2 a=vec2(-.330,1.190),b=vec2(-.545,.960);vec2 d=b-a,p=R.xy-a;float t=clamp(dot(p,d)/dot(d,d),0.,1.),far=length(p-t*d);
  return .011*work*exp(-far*far/.0016)*smoothstep(0.,.35,t)*smoothstep(1.,.70,t);}
`
