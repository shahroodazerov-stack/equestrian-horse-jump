// Lavender as it leaves the field: sheaves as thick as an arm, each tied once with
// straw, laid on the wagon in courses with their flowers outwards, the way a load is
// built so that it holds. x along the wagon, z towards the rider, metres.
import {L,type C,type Kit,type P} from '../wild-houses'
import {noise} from '../wild-relief'
import {mix3,tone} from './place-kit'

const {sin,cos,PI,abs,hypot,round}=Math,tau=2*PI
const chance=(i:number,j:number)=>{const v=sin(i*12.9898+j*78.233)*43758.5453;return v-Math.floor(v)}
// One sheaf from its cut end `o` along `d`.
function sheaf(k:Kit,o:P,d:P,long:number,seed:number,stalk:C,flower:C){
 const q=(j:number)=>chance(seed,j),w=hypot(...d)||1,D=d.map(v=>v/w) as P,side:P=abs(D[1])>.85?[1,0,0]:[0,1,0]
 const U0=[D[1]*side[2]-D[2]*side[1],D[2]*side[0]-D[0]*side[2],D[0]*side[1]-D[1]*side[0]],m=hypot(...U0)||1,U=U0.map(v=>v/m) as P,V:P=[D[1]*U[2]-D[2]*U[1],D[2]*U[0]-D[0]*U[2],D[0]*U[1]-D[1]*U[0]]
 const n=k.far?4:7,sag=.05*long,at=(t:number,r:number,a:number):P=>{const c=r*cos(a),s=r*sin(a);return [0,1,2].map(i=>o[i]+D[i]*t*long+U[i]*c+V[i]*s-(i===1?sag*t*t:0)) as P}
 const rows=[[0,.062,.55],[.36,.036,.75],[.64,.074,.85],[.70,.080,.60],[.90,.090,1],[1.01,.045,1.25]] as const,green=tone(stalk,.75+.5*q(1)),bloom=tone(flower,.70+.55*q(2)),turn=q(3)*tau
 for(let j=0;j<rows.length-1;j++){const [t0,r0]=rows[j],[t1,r1,s]=rows[j+1],head=j>2;if(k.far&&(j===0||j===2))continue
  for(let i=0;i<n;i++){const a=turn+i/n*tau,b=turn+(i+1)/n*tau,u=i/n*.30,x=.30/n;const [p0,p1,p2,p3]=[at(t0,r0,a),at(t0,r0,b),at(t1,r1,b),at(t1,r1,a)],l=head?L.hay:L.thatch,c=head?tone(bloom,.42):green,y0=t0*long,y1=t1*long
   k.tri(p0,p1,p2,l,c,[u,y0],[u+x,y0],[u+x,y1],s);k.tri(p0,p2,p3,l,c,[u,y0],[u+x,y1],[u,y1],s)}}
 if(!k.far)for(let i=0;i<n;i++){const a=turn+i/n*tau,b=turn+(i+1)/n*tau;k.face(at(.335,.040,a),at(.335,.040,b),at(.385,.040,b),at(.385,.040,a),L.thatch,[.50,.36,.15])}
 // The flowers stand out one by one, shorter at the rim, and catch the light on their tips.
 for(let i=0,m=k.far?5:24;i<m;i++){
  const a=i*2.39996+turn,f=Math.sqrt((i+.4)/m),r=.082*f,t0=.70+.20*(1-f*f)*(.5+q(i+9)),l=(.115+.075*q(i+40))/long,out=r+.045*f+.02*(q(i+70)-.5),b=k.far?.030:.024+.010*q(i+90),foot=at(t0,r,a),tip=at(t0+l+.05*(1-f),out,a+.3*(q(i+20)-.5)),z=q(i+120)*tau
  const S:P=[0,1,2].map(j=>b*(U[j]*cos(z)+V[j]*sin(z))) as P,mid=[0,1,2].map(j=>foot[j]+(tip[j]-foot[j])*.45) as P,c=tone(mix3(bloom,[.40,.32,.54],.35*q(i+150)),.8+.5*q(i+180))
  const l_:P=[mid[0]-S[0],mid[1]-S[1],mid[2]-S[2]],r_:P=[mid[0]+S[0],mid[1]+S[1],mid[2]+S[2]];k.tri(foot,r_,tip,L.plume,c,[0,0],[1,.42],[0,1],.75+.4*f);k.tri(foot,tip,l_,L.plume,c,[0,0],[0,1],[-1,.42],.75+.4*f)
 }
}
export function sheafload(k:Kit,half:number,deep:number,y0:number,seed:number,{stalk=[.21,.25,.125],flower=[.185,.120,.335]}:{stalk?:C,flower?:C}={}){
 const step=k.far?.30:.185,rise=k.far?.27:.165,rows=round((k.far?1.55:1.62)/rise);let id=seed*1000
 // What holds the middle is laid flat and seen by nobody.
 for(let j=0;j<rows;j++){const v=j/rows,w=1-.42*v**2.2;k.box(0,y0+j*rise,0,2*(half-.42)*w,rise*1.3,2*(deep-.42)*w,L.hay,tone(stalk,.35))}
 for(let j=0;j<rows;j++){
  const v=j/rows,w=1-.42*v**2.2,y=y0+j*rise,X=half*w,Z=deep*w,m=round(2*(X-.10)/step)
  const lay=(x:number,z:number,dx:number,dz:number)=>{const q=(n:number)=>chance(id,n)-.5,bulge=.10*(noise(x*1.7+seed,y*2.1+z)-.5),long=.50+.10*q(1);sheaf(k,[x-dx*(long*.80)+dx*bulge+.05*q(2)*abs(dz),y+.05*q(3),z-dz*(long*.80)+dz*bulge+.05*q(4)*abs(dx)],[dx+.55*q(5)*abs(dz),-.20+.34*q(6)+.25*v,dz+.55*q(7)*abs(dx)],long,id++,stalk,flower)}
  for(const e of [-1,1]){for(let i=0;i<m;i++)lay(-X+.10+(i+.5+.5*(j%2)-.25)*step,e*Z,0,e);const b=round(2*(Z-.12)/step);for(let i=0;i<b;i++)lay(e*X,-Z+.12+(i+.5)*step,e,0)}
 }
 // The last course lies along the ridge, flowers to either end and over the sides.
 const top=y0+rows*rise-.06,w=.58,n=round(2*half*w/(step*.95));for(let i=0;i<n;i++)for(const e of [-1,1]){const q=(j:number)=>chance(id,j)-.5,x=-half*w+(i+.5)*step*.95;sheaf(k,[x+.06*q(1),top+.05*q(2)+.05*(1-abs(x)/half),-e*.06],[.7*q(3),.02+.25*q(4),e],.56+.10*q(5),id++,stalk,flower)}
}
