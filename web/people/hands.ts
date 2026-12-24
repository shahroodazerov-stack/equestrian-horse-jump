// The hands in their gloves. Five states of one hand lie over the same points: flat, half
// open, opened as when one gives the rein, the soft fist of every stride, closed hard. The
// shader of the suit goes from one to the next. Made by tools/assets/people/gloves.py.
import * as T from 'three'
import {clip,mix} from '../mesh'

const WIDE=1024
export type Hands={points:number,states:number,table:T.DataTexture,place(id:number,state:number,out:T.Vector3):T.Vector3}
// The soft fist is the one that lies in the model, so nothing is asked for it.
export const SOFT=3
// closed: 0 the fingers are open, .5 the soft fist, 1 closed hard. flat: the hand has let go and is straight.
export const stateOf=(closed:number,flat:number)=>mix(2+2*clip(closed),0,clip(flat))

export function readHands(data:ArrayBuffer):Hands{
 const [points,states]=new Uint32Array(data,0,2),box=new Float32Array(data,8,6),n=points*states,at=new Int16Array(data,32,3*n),way=new Int8Array(data,32+6*n,2*n)
 const high=Math.ceil(n/WIDE),list=new Float32Array(4*WIDE*high)
 for(let i=0;i<n;i++){
  for(let c=0;c<3;c++)list[4*i+c]=box[c]+box[3+c]*at[3*i+c]/32767
  // Two halves of twelve bits hold the direction.
  list[4*i+3]=Math.round((way[2*i]/127*.5+.5)*4095)*4096+Math.round((way[2*i+1]/127*.5+.5)*4095)
 }
 const table=new T.DataTexture(list,WIDE,high,T.RGBAFormat,T.FloatType);table.needsUpdate=true
 const place=(id:number,state:number,out:T.Vector3)=>{
  const k=Math.min(states-1,Math.floor(state)),t=state-k,a=4*(k*points+id),b=4*(Math.min(states-1,k+1)*points+id)
  return out.set(mix(list[a],list[b],t),mix(list[a+1],list[b+1],t),mix(list[a+2],list[b+2],t))
 }
 return {points,states,table,place}
}
export const handPars=`
 uniform highp sampler2D hands_;uniform int points_;uniform vec2 open_;
 vec4 held(int id,int s){int i=s*points_+id;return texelFetch(hands_,ivec2(i&${WIDE-1},i/${WIDE}),0);}
 vec3 facing(float w){vec2 o=vec2(floor(w/4096.),mod(w,4096.))/4095.*2.-1.;vec3 n=vec3(o,1.-abs(o.x)-abs(o.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x<0.?-1.:1.,n.y<0.?-1.:1.);return normalize(n);}
`
