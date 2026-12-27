// Two of the course crew who stand with their backs to the lens at the lower edge of a picture from high up, as in every
// broadcast from a real ring: they say how large the ring is and that one stands behind somebody who works there.
// They are in the crowd from the start (web/crowd.ts) and wait under the ground until a picture asks for them.
import {PerspectiveCamera,Vector3} from 'three'
import type {Course} from '../../content/courses'
import {crewShown} from '../people/crowd-crew'
import type {Guest} from '../people/crowd-parties'
import {alone} from './ground'
import type {Eye} from './replay/shots'
import type {At} from './replay/stock'
const {abs,atan2,cos,hypot,min,sin,PI}=Math
type Spot={x:number,z:number}
let there:{at:[Spot,Spot],yaw:number}|undefined
// One picture of the shot, and what has to stay free in it: the hoofs and the backs of those it is about.
export type Frame={eye:Eye,keep:readonly At[]}
const p=new Vector3(),lens=new PerspectiveCamera(30,1,.04,1800)
const tall=1.86,apart=1.15
// Where the two stand, or nowhere: from the hips up at the lower edge, for a seventh of the shot at least while the
// lens goes past them, and never before a horse.
export function choose(c:Course,frames:readonly Frame[],aspect=innerWidth/innerHeight):[Spot,Spot]|undefined{
 const from=frames[0].eye.at,seen=frames.map(f=>{lens.aspect=aspect;lens.fov=f.eye.fov;lens.position.set(...f.eye.at);lens.lookAt(...f.eye.to);lens.updateProjectionMatrix();lens.updateMatrixWorld();return {eye:lens.matrixWorldInverse.clone(),pro:lens.projectionMatrix.clone(),keep:f.keep.map(q=>p.set(...q).applyMatrix4(lens.matrixWorldInverse).applyMatrix4(lens.projectionMatrix).clone())}})
 const mid=frames[frames.length>>1].eye.to,ahead=atan2(mid[0]-from[0],mid[2]-from[2]);let best:[Spot,Spot]|undefined,most=.14
 for(let turn=-46;turn<=46;turn+=2)for(let far=3.25;far<=27;far+=far<16?.5:1){
  const a=ahead+turn*PI/180,x=from[0]+far*sin(a),z=from[2]+far*cos(a),two:[Spot,Spot]=[{x:x-cos(a)*apart/2,z:z+sin(a)*apart/2},{x:x+cos(a)*apart/2+.3*sin(a),z:z-sin(a)*apart/2+.3*cos(a)}]
  if(two.some(q=>alone(c,q.x,-q.z)<.7||frames.some(f=>f.keep.some(k=>hypot(k[0]-q.x,k[2]-q.z)<2.6))))continue
  let good=0,bad=false
  for(const s of seen){
   const at=two.map(q=>{const head=p.set(q.x,tall,q.z).applyMatrix4(s.eye).applyMatrix4(s.pro).clone(),hip=p.set(q.x,.95,q.z).applyMatrix4(s.eye).applyMatrix4(s.pro).clone();return {x:head.x,top:head.y,hip:hip.y,behind:head.z>1}})
   const wide=.32/far/lens.aspect*s.pro.elements[5]
   if(at.some(q=>!q.behind&&q.top>-1&&s.keep.some(k=>abs(k.x-q.x)<wide+.10&&k.y<q.top+.16))){bad=true;break}
   // Cut off at the hips or a little above, and in the outer thirds rather than in the middle. The words
   // that are spoken stand at the lower right.
   const q=at[0];if(!q.behind&&abs(q.x)<.92&&q.top>-.82&&q.top<-.3&&q.hip<-.9)good+=.6+.3*min(1,abs(q.x)/.6)+(q.x<0?.1:0)
  }
  if(bad)continue
  const share=good/seen.length;if(share>most){most=share;best=two}
 }
 return best
}
export function stand(c:Course,frames:readonly Frame[]){
 const at=choose(c,frames);there=at&&{at,yaw:atan2(at[0].x-frames[0].eye.at[0],at[0].z-frames[0].eye.at[2])};return !!there
}
export const leave=()=>{there=undefined}
// The two of them for the crowd.
export const backs=(c:Course|undefined):Guest[]=>crewShown(c).map((g,i)=>{
 g.walk=()=>{const q=there?.at[i];g.y=q?0:-9;g.going=g.bends=0;if(q&&there){g.x=q.x;g.z=q.z;g.yaw=there.yaw+(i?-.22:.16)}}
 g.walk(0);return g
})
