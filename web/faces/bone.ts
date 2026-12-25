// Bone, and two halves that differ. The heads come out of the scans even to half a millimetre, and beside
// photographs that gave them away before the skin did: no nose stands upright, one brow is higher, the mouth
// hangs to one side, and a grown jaw has a corner. Here every head is moved by a few millimetres when it is
// loaded. Whatever lies on it, single hairs, strap and buckles, goes along, and the lids stay on the eye.
import * as T from 'three'
const {exp,abs,hypot,max,min,atan2,sin,cos}=Math
const smooth=(a:number,b:number,x:number)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
// All in millimetres. Of two numbers the first is his left side.
//  nose   the tip to his right, and how far the bridge bends against it
//  mouth  to his right, and how much lower its right corner hangs
//  chin   to his right
//  brow   higher or lower, cheek the bone below the eye, hollow under it, jaw the corner below the ear
export type Bone={nose:readonly [number,number],mouth:readonly [number,number],chin:number,brow:readonly [number,number],cheek:readonly [number,number],hollow:readonly [number,number],jaw:readonly [number,number]}
export const bones:readonly Bone[]=[
 {nose:[1.7,-.7],mouth:[-.9,1.0],chin:-1.5,brow:[1.7,-.5],cheek:[1.5,2.2],hollow:[1.9,2.6],jaw:[3.4,2.5]},
 {nose:[-2.0,1.1],mouth:[1.0,-1.2],chin:1.5,brow:[-.6,1.6],cheek:[1.3,.6],hollow:[1.3,.7],jaw:[.7,1.6]},
 {nose:[-1.8,.9],mouth:[1.0,-.9],chin:1.6,brow:[-.5,1.9],cheek:[2.3,1.6],hollow:[2.7,2.0],jaw:[2.6,3.7]},
 {nose:[2.2,1.3],mouth:[-.8,1.4],chin:-1.2,brow:[1.3,-.8],cheek:[.6,1.2],hollow:[.8,1.4],jaw:[1.4,.4]},
 {nose:[1.4,.5],mouth:[-1.0,-1.2],chin:-1.4,brow:[-.6,1.6],cheek:[2.0,1.3],hollow:[2.2,1.6],jaw:[3.1,2.2]},
 {nose:[-1.7,-.8],mouth:[1.1,1.2],chin:1.6,brow:[1.6,-.4],cheek:[1.0,1.7],hollow:[1.1,1.8],jaw:[1.0,2.0]}]
// Where a place on the head goes. x to the front, y up and z to his right, in metres from the middle between the eyes.
export function moved(b:Bone,x:number,y:number,z:number,worn:boolean,out:number[]){
 out[0]=out[1]=out[2]=0;if(y>.050||y<-.125||x<-.095)return out
 const a=abs(z),s=z<0?-1:1,r=smooth(-.007,.007,z),of=(q:readonly [number,number])=>q[0]+(q[1]-q[0])*r
 const spot=(cx:number,cy:number,cz:number,rx:number,ry:number,rz:number)=>exp(-(((x-cx)/rx)**2+((y-cy)/ry)**2+((a-cz)/rz)**2))
 // The lower face hangs a little to one side, from the lips down. The neck does not know of it.
 const low=smooth(-.052,-.092,y)*smooth(-.075,-.015,x);out[2]+=b.chin*low
 const cheek=of(b.cheek)*spot(.006,-.027,.054,.024,.012,.016),hollow=of(b.hollow)*spot(-.006,-.058,.052,.022,.013,.017)
 // The corner stands out, and right below it the skin goes in under the bone.
 const jaw=of(b.jaw),corner=jaw*spot(-.050,-.077,.055,.021,.013,.018),under=.55*jaw*spot(-.040,-.101,.046,.030,.011,.018)
 out[0]+=.45*cheek-.35*hollow-.15*corner;out[1]+=.10*cheek-.25*corner+.45*under;out[2]+=s*(.88*cheek-.90*hollow+.95*corner-.75*under)
 if(!worn){
  const front=smooth(-.005,.015,x),nose=front*smooth(.033,.013,a)*smooth(-.062,-.047,y);out[2]+=nose*(b.nose[0]*smooth(.004,-.034,y)+b.nose[1]*exp(-(((y+.017)/.011)**2)))
  const lips=front*smooth(.050,.024,a)*exp(-(((y+.070)/.017)**2));out[2]+=b.mouth[0]*lips;out[1]-=b.mouth[1]*lips*max(-1,min(1,z/.024))
  // Between lid and helmet there is little room, and the middle of the forehead stays.
  out[1]+=of(b.brow)*front*smooth(.0095,.018,y)*smooth(.045,.033,y)*smooth(.004,.016,a)*smooth(.062,.046,a)
 }
 for(let i=0;i<3;i++)out[i]*=.001
 return out
}
type Rest={turn:number,at:readonly [number,number]}
// How the head sits on the model: turned about the axis from ear to ear, and where the middle between the eyes is.
export function sitting(skin:T.BufferGeometry):Rest{
 const p=skin.attributes.position,q=skin.attributes._rest;let n=0,ax=0,ay=0,bx=0,by=0
 const on:number[]=[];for(let i=0;i<p.count;i+=3){const x=2*q.getX(i),y=2*q.getY(i);if(hypot(x,y,2*q.getZ(i))<.08){on.push(i);n++;ax+=x;ay+=y;bx+=p.getX(i);by+=p.getY(i)}}
 ax/=n;ay/=n;bx/=n;by/=n;let c=0,d=0
 for(const i of on){const x=2*q.getX(i)-ax,y=2*q.getY(i)-ay,u=p.getX(i)-bx,v=p.getY(i)-by;c+=x*u+y*v;d+=x*v-y*u}
 const turn=atan2(d,c);return {turn,at:[bx-ax*cos(turn)+ay*sin(turn),by-ax*sin(turn)-ay*cos(turn)]}
}
// Moves the points of one part and turns its light with them. worn: something that lies on the skin.
export function boned(g:T.BufferGeometry,b:Bone,{turn,at}:Rest,worn=false){
 const p=g.attributes.position,n=g.attributes.normal,c=cos(turn),s=sin(turn),o=[0,0,0],q=[0,0,0],e=.0008
 for(let i=0;i<p.count;i++){
  const u=p.getX(i)-at[0],v=p.getY(i)-at[1],x=c*u+s*v,y=c*v-s*u,z=p.getZ(i);if(hypot(x,y,z)>.16)continue
  moved(b,x,y,z,worn,o);if(!o[0]&&!o[1]&&!o[2])continue
  p.setXYZ(i,p.getX(i)+c*o[0]-s*o[1],p.getY(i)+s*o[0]+c*o[1],z+o[2])
  // The light goes against the slope of the way: n - (dw/dp)' n, for steps this small.
  const nu=n.getX(i),nv=n.getY(i),l=[c*nu+s*nv,c*nv-s*nu,n.getZ(i)],m=[0,0,0]
  for(let k=0;k<3;k++){moved(b,x+(k===0?e:0),y+(k===1?e:0),z+(k===2?e:0),worn,q);m[k]=l[k]-((q[0]-o[0])*l[0]+(q[1]-o[1])*l[1]+(q[2]-o[2])*l[2])/e}
  const w=1/hypot(m[0],m[1],m[2]);n.setXYZ(i,w*(c*m[0]-s*m[1]),w*(s*m[0]+c*m[1]),w*m[2])
 }
 p.needsUpdate=n.needsUpdate=true
}
// What lies on the skin comes with it. Glove and rein are in the same parts, and too far away to be moved.
export function boneAll(which:number,part:(name:string)=>T.BufferGeometry|undefined){
 const skin=part('skin');if(!skin)return
 const rest=sitting(skin);for(const name of ['skin','strand','hide','hard']){const g=part(name);if(g)boned(g,bones[which],rest,name==='hide'||name==='hard')}
}
