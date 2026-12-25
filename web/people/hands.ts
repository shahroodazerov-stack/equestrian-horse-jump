// The hands in their gloves. Five states of one hand lie over the same points: flat, half
// open, opened as when one gives the rein, the soft fist of every stride, closed hard. The
// shader of the suit goes from one to the next. Made by tools/assets/people/gloves.py. Every point knows its finger
// (tools/assets/people/fingers.py), so that each finger can be in a state of its own.
import * as T from 'three'
import {clip,mix} from '../mesh'

const WIDE=1024
// of: from the first finger to the little one, 0 to 3, and how much of a point goes with the thumb.
export type Hands={points:number,states:number,table:T.DataTexture,place(id:number,state:number|ArrayLike<number>,out:T.Vector3):T.Vector3,of(id:number):[number,number]}
// The soft fist is the one that lies in the model, so nothing is asked for it.
export const SOFT=3
// closed: 0 the fingers are open, .5 the soft fist, 1 closed hard. flat: the hand has let go and is straight.
export const stateOf=(closed:number,flat:number)=>mix(2+2*clip(closed),0,clip(flat))

export function readHands(data:ArrayBuffer):Hands{
 const [points,states]=new Uint32Array(data,0,2),box=new Float32Array(data,8,6),n=points*states,at=new Int16Array(data,32,3*n),way=new Int8Array(data,32+6*n,2*n)
 const own=data.byteLength>=32+8*n+2*points?new Uint8Array(data,32+8*n,2*points):undefined,of=(id:number):[number,number]=>own?[own[2*id]/85,own[2*id+1]/255]:[1.2,0]
 const high=Math.ceil((n+points)/WIDE),list=new Float32Array(4*WIDE*high)
 for(let i=0;i<n;i++){
  for(let c=0;c<3;c++)list[4*i+c]=box[c]+box[3+c]*at[3*i+c]/32767
  // Two halves of twelve bits hold the direction.
  list[4*i+3]=Math.round((way[2*i]/127*.5+.5)*4095)*4096+Math.round((way[2*i+1]/127*.5+.5)*4095)
 }
 for(let i=0;i<points;i++)[list[4*(n+i)],list[4*(n+i)+1]]=of(i)
 const table=new T.DataTexture(list,WIDE,high,T.RGBAFormat,T.FloatType);table.needsUpdate=true
 // state: of the whole hand, or five of them, thumb first. The same as in the shader below.
 const place=(id:number,state:number|ArrayLike<number>,out:T.Vector3)=>{
  if(typeof state!=='number'){const [f,t]=of(id),k=Math.min(2,Math.floor(f));state=mix(mix(state[1+k],state[2+k],f-k),state[0],t)}
  const k=Math.min(states-2,Math.floor(state)),t=state-k,at=(q:number)=>4*(q*points+id),b=at(k),c=at(k+1),a=k?at(k-1):-1,d=k<states-2?at(k+2):-1
  const far=.5*Math.min(1,60*Math.hypot(list[c]-list[b],list[c+1]-list[b+1],list[c+2]-list[b+2]))
  const one=(i:number)=>{const p=list[b+i],q=list[c+i],m=far*(q-(a<0?2*p-q:list[a+i])),n=far*((d<0?2*q-p:list[d+i])-p);return (2*t**3-3*t*t+1)*p+(t**3-2*t*t+t)*m+(3*t*t-2*t**3)*q+(t**3-t*t)*n}
  // A little fuller on the way: flesh that is squeezed goes outwards.
  const wide=(o:number)=>{const w=list[o+3],x=Math.floor(w/4096)/4095*2-1,y=(w%4096)/4095*2-1,z=1-Math.abs(x)-Math.abs(y),n=z<0?[(1-Math.abs(y))*(x<0?-1:1),(1-Math.abs(x))*(y<0?-1:1),z]:[x,y,z],l=Math.hypot(...n);return n.map(v=>v/l)},p=wide(b),q=wide(c),way=p.map((v,i)=>mix(v,q[i],t)),swell=.0052*far*(t-t*t)/Math.hypot(...way)
  return out.set(one(0)+way[0]*swell,one(1)+way[1]*swell,one(2)+way[2]*swell)
 }
 return {points,states,table,place,of}
}
// open_: a state for each finger, thumb first, of the left hand and then of the right one. A finger that closes goes round its
// joints: a straight way from one state to the next would make it thinner half way, so it takes a curve through four of them.
export const handPars=`
 uniform highp sampler2D hands_;uniform int points_;uniform float open_[10];
 vec4 held(int id,int s){int i=s*points_+id;return texelFetch(hands_,ivec2(i&${WIDE-1},i/${WIDE}),0);}
 vec3 facing(float w){vec2 o=vec2(floor(w/4096.),mod(w,4096.))/4095.*2.-1.;vec3 n=vec3(o,1.-abs(o.x)-abs(o.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x<0.?-1.:1.,n.y<0.?-1.:1.);return normalize(n);}
 float bent(int id,int hand){vec2 f=held(id,5).xy;int k=min(2,int(f.x)),o=5*hand+1+k;return mix(mix(open_[o],open_[o+1],f.x-float(k)),open_[5*hand],f.y);}
 void closing(int id,float o,out vec3 at,out vec3 way){
  int k=min(3,int(o));float t=o-float(k),u=t*t,v=u*t;vec4 p=held(id,k),q=held(id,k+1);vec3 a=k>0?held(id,k-1).xyz:2.*p.xyz-q.xyz,d=k<3?held(id,k+2).xyz:2.*q.xyz-p.xyz;
  float g=min(1.,length(q.xyz-p.xyz)*60.);way=normalize(mix(facing(p.w),facing(q.w),t));at=(2.*v-3.*u+1.)*p.xyz+(v-2.*u+t)*.5*g*(q.xyz-a)+(3.*u-2.*v)*q.xyz+(v-u)*.5*g*(d-p.xyz)+way*.0026*(t-u)*g;
 }
`
