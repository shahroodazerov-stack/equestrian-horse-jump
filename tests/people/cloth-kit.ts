// What a lens would see of somebody who is posed: a small picture of every side of the figure, where each dot
// knows which triangle lies in front. With it a check can find skin that comes through a sleeve, or a hole in it.
import type {Star} from '../../web/people/cast-pack'
import {starUnit,faceUnit} from '../../web/people/cast-pack'
const {cos,sin,floor,ceil,max,min,hypot,PI}=Math
export const matter={cloth:0,skin:1,hair:2,leather:3,eye:4,thing:5} as const
// The points as the shader of cast-body.ts puts them, in the frame of the person.
export function posed(pack:Star,data:Float32Array,face?:Float32Array,out=new Float32Array(pack.points*3)){
 const {position:P,skin:S,face:M}=pack
 for(let i=0;i<pack.points;i++){
  let x=P[i*4]/starUnit,y=P[i*4+1]/starUnit,z=P[i*4+2]/starUnit
  if(face)for(let k=0;k<6;k++)if(face[k]){x+=M[i*18+k*3]*face[k]/faceUnit;y+=M[i*18+k*3+1]*face[k]/faceUnit;z+=M[i*18+k*3+2]*face[k]/faceUnit}
  let a=0,b=0,c=0,w=0,e=0,f=0,g=0,h=0
  for(let k=0;k<3;k++){const o=S[i*8+k]*8,u=S[i*8+4+k]/255;a+=data[o]*u;b+=data[o+1]*u;c+=data[o+2]*u;w+=data[o+3]*u;e+=data[o+4]*u;f+=data[o+5]*u;g+=data[o+6]*u;h+=data[o+7]*u}
  const l=1/Math.sqrt(a*a+b*b+c*c+w*w);a*=l;b*=l;c*=l;w*=l;e*=l;f*=l;g*=l;h*=l
  const p=b*z-c*y+w*x,q=c*x-a*z+w*y,r=a*y-b*x+w*z
  out[i*3]=x+2*(b*r-c*q)+2*(w*e-h*a+b*g-c*f);out[i*3+1]=y+2*(c*p-a*r)+2*(w*f-h*b+c*e-a*g);out[i*3+2]=z+2*(a*q-b*p)+2*(w*g-h*c+a*f-b*e)
 }
 return out
}
export type Seen={W:number,H:number,id:Int32Array,front:Uint8Array,deep:Float32Array,at(x:number,y:number):[number,number,number]}
// From a bearing and a height, without perspective, `mm` to a dot. `low` cuts off what lies below.
export function look(points:Float32Array,index:Uint16Array,az:number,el:number,mm=3,low=-9,high=9):Seen{
 // Towards the lens, to the right of the picture, up.
 const V=[cos(el)*cos(az),sin(el),cos(el)*sin(az)],R=[-sin(az),0,cos(az)],U=[-sin(el)*cos(az),cos(el),-sin(el)*sin(az)],n=points.length/3,A=new Float32Array(n),B=new Float32Array(n),D=new Float32Array(n);let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9
 for(let i=0;i<n;i++){const x=points[i*3],y=points[i*3+1],z=points[i*3+2];A[i]=x*R[0]+y*R[1]+z*R[2];B[i]=x*U[0]+y*U[1]+z*U[2];D[i]=x*V[0]+y*V[1]+z*V[2]}
 for(const i of index){if(points[i*3+1]<low||points[i*3+1]>high)continue;a0=min(a0,A[i]);a1=max(a1,A[i]);b0=min(b0,B[i]);b1=max(b1,B[i])}
 const s=mm/1000,W=ceil((a1-a0)/s)+3,H=ceil((b1-b0)/s)+3,id=new Int32Array(W*H).fill(-1),front=new Uint8Array(W*H),deep=new Float32Array(W*H).fill(-1e9)
 for(let t=0;t<index.length;t+=3){
  const i=index[t],j=index[t+1],k=index[t+2];if(points[i*3+1]<low||points[j*3+1]<low||points[k*3+1]<low||points[i*3+1]>high||points[j*3+1]>high||points[k*3+1]>high)continue
  const x0=(A[i]-a0)/s+1,y0=(b1-B[i])/s+1,x1=(A[j]-a0)/s+1,y1=(b1-B[j])/s+1,x2=(A[k]-a0)/s+1,y2=(b1-B[k])/s+1,q=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(!q)continue
  const l=max(0,ceil(min(x0,x1,x2))),r=min(W-1,floor(max(x0,x1,x2))),u=max(0,ceil(min(y0,y1,y2))),d=min(H-1,floor(max(y0,y1,y2)))
  for(let y=u;y<=d;y++)for(let x=l;x<=r;x++){const w1=((x-x0)*(y2-y0)-(x2-x0)*(y-y0))/q,w2=((x1-x0)*(y-y0)-(x-x0)*(y1-y0))/q;if(w1<0||w2<0||w1+w2>1)continue;const z=D[i]*(1-w1-w2)+D[j]*w1+D[k]*w2,o=y*W+x;if(z>deep[o]){deep[o]=z;id[o]=t/3;front[o]=q>0?1:0}}
 }
 return {W,H,id,front,deep,at(x,y){const a=a0+(x-1)*s,b=b1-(y-1)*s,c=deep[y*W+x];return [a*R[0]+b*U[0]+c*V[0],a*R[1]+b*U[1]+c*V[1],a*R[2]+b*U[2]+c*V[2]]}}
}
void hypot;void PI
