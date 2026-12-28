// What stands in the grass of Falsterbo the whole week, whatever is ridden: the obstacles of the derby. The course
// builder draws them grey on every plan and lays his way round them. A wall of field stones, two ditches and a slanting
// one with boards over them, and the long hollow before the timber stand with a ditch across its middle. At the end of
// each stand thujas, clipped once a year and yellow where the sun gets at them. The places: docs/venues/falsterbo.md.
import * as T from 'three'
import type {Body,P3} from '../body'
import {Face} from '../joinery'
import {lot,washed} from '../lived'
import type {Work} from '../parts'
import {Leaves} from '../planters-leaves'
import {paint} from '../surfaces'
import type {Stage} from './stage'
import {aside} from './yard'

const {PI,sin,cos,round,max,min}=Math
// One thuja. Broad at the knee, blunt at the top, and nowhere quite round: the wind comes from the left all year.
function thuja(k:Work,l:Leaves,x:number,z:number,h:number,w:number,seed:number){
 const low=k.low,r=(i:number)=>lot([seed,i,1811]),R=w/2,turn=6.3*r(1),lean=.06*(r(2)-.5),pale=.90+.18*r(3)
 const q=(b:number)=>R*sin(PI*min(1,.24+.76*b))**.55*(1-.20*b),fold=(a:number,b:number)=>1+.09*sin(a*2+turn+b*3)+.06*sin(a*5.1-b*13)+.05*sin(b*21+a)
 k.b.turn(paint('canvas',low?0x55682a:0x263314),x,z,[0,.12,.3,.5,.7,.86,.97].map((b,i)=>[i===6?0:q(b)*(low?.90:.80),h*b]),low?8:12)
 const s0=low?.32:.15,n=round((low?1.0:1.75)*PI*w*h*.92/(s0*s0*.57)*(low?.8:.62))
 for(let i=0;i<n;i++){
  // The mass of it: small sprays that lie on one another like tiles, dark where they lie deep.
  const b=(i+.5)/n,a=i*2.39996+turn,f=fold(a,b),m=q(b)*f,deep=r(i*4+5)**.6,out=.80+.20*deep,up=.10+.75*b*b,s=s0*(.80+.45*r(i*4+6)),t=pale*(.72+.42*deep)*(.9+.2*r(i*4+7)),gold=max(0,min(1,.25+2.6*(f-.93)+.35*b))
  l.card('boxT',x+lean*b*h+m*out*cos(a),.05+b*(h-.09),z+m*out*sin(a),s*.92,s*1.55,{yaw:Math.atan2(cos(a),sin(a))+(r(i*4+8)-.5)*1.1,pitch:-up*.8+(r(i*4+9)-.5)*.5,roll:(r(i*4+10)-.5)*.9,sway:.03+.05*b,ao:min(1,(.42+.58*deep)*(.80+.25*b)),n:[cos(a)*.85,up*.7+.2,sin(a)*.85],tint:new T.Color(t*(1.25+.55*gold),t*(1.16+.30*gold),t*.60)})
 }
 // What has grown since the shears: single plumes, most of them near the top.
 if(!low)for(let i=0,c=round(70*w*h/3);i<c;i++){const b=r(i*3+900)**.7,a=6.3*r(i*3+901),m=q(b)*fold(a,b),t=pale*(1.0+.4*r(i*3+902));l.twig('cypressT',x+lean*b*h+m*.84*cos(a),.02+b*(h-.16),z+m*.84*sin(a),[cos(a)*(.55-.3*b),1,sin(a)*(.55-.3*b)],.26+.16*r(i*3+903),(r(i*3+904)-.5)*2.6,{ao:.95,sway:.08+.1*b,n:[cos(a)*.9,.3,sin(a)*.9],tint:new T.Color(t*1.72,t*1.42,t*.58)})}
}
// A field stone, one of those that the frost lifts out of the ground here every spring: round at the edges, flat nowhere.
function boulder(b:Body,p:P3,rx:number,ry:number,rz:number,seed:number,m:T.Material,low:boolean){
 const r=(i:number)=>lot([seed,i,1812]),n=low?6:9,lat=low?[-.75,0,.75]:[-1.05,-.48,.08,.62,1.1],bump=(i:number,j:number)=>.90+.20*r(i*11+j)
 const at=(i:number,j:number):[P3,P3]=>{const a=2*PI*(i%n)/n+seed*1.7,e=lat[j],c=Math.sign(cos(a))*Math.abs(cos(a))**.72,d=Math.sign(sin(a))*Math.abs(sin(a))**.72,q=bump(i%n,j)*cos(e)**.6,y=Math.sign(sin(e))*Math.abs(sin(e))**.8*bump(i%n,j+7);return [[p[0]+rx*c*q,p[1]+ry*y,p[2]+rz*d*q],[cos(a)*cos(e),sin(e),sin(a)*cos(e)]]}
 for(let j=0;j<lat.length-1;j++)for(let i=0;i<n;i++){const A=at(i,j),B=at(i+1,j),C=at(i+1,j+1),D=at(i,j+1);b.tri(m,A[0],C[0],B[0],undefined,A[1],C[1],B[1]);b.tri(m,A[0],D[0],C[0],undefined,A[1],D[1],C[1])}
 const top:[P3,P3]=[[p[0],p[1]+ry*.98,p[2]],[0,1,0]],L=lat.length-1;for(let i=0;i<n;i++){const A=at(i,L),B=at(i+1,L);b.tri(m,A[0],top[0],B[0],undefined,A[1],top[1],B[1])}
}
const earth=[0xa89a86,0x8d8479,0xbdae93,0x7f7a72,0xaa9880,0x99907f,0xc4b9a4,0x76706a,0x9a8a78,0xb5a99a]
// The wall: dry stone in two faces with small ones pushed into the gaps, four metres long, ninety centimetres high.
function wall(k:Work,l:Leaves,f:Face){
 const {b,low}=k,H=.92,W=2.02,r=(i:number,j:number)=>lot([i,j,1813]),rows=[.27,.24,.22,.19];let id=0
 f.box(paint('stone',0x37332d),-W+.05,W-.05,0,H-.12,-.24,.24,'b')
 for(const e of [-1,1]){let y=0;rows.forEach((h,j)=>{let u=-W+(j%2?-.10:.02);while(u<W-.04){id++;const w=min(W-u+.05,(.19+.27*r(id,1)**1.4)*(j?1:1.22)),v=y+h/2+.035*(r(id,2)-.5);boulder(b,f.at(u+w/2,v,e*(.25+.035*r(id,3))),w*.545,h*(.55+.10*r(id,4)),.155+.03*r(id,5),id,paint('stone',earth[(r(id,6)*10)|0]),low)
  // In the corners between big ones sits a small one.
  if(!low&&r(id,7)<.55)boulder(b,f.at(u+.01,y+h*(r(id,8)<.5?.02:.98),e*.335),.05+.03*r(id,9),.035+.02*r(id,10),.05,id+700,paint('stone',earth[(r(id,11)*10)|0]),true);u+=w-.012}y+=h-.01})}
 for(let u=-W;u<W-.05;){id++;const w=.30+.28*r(id,1);boulder(b,f.at(min(W-w/2,u+w/2),H-.055+.03*(r(id,2)-.5),.04*(r(id,3)-.5)),w*.53,.085+.02*r(id,4),.29+.04*r(id,5),id,paint('stone',earth[(r(id,6)*10)|0]),low);u+=w-.02}
 // Posts of tarred oak at both ends. In the derby the poles hang on them.
 for(const e of [-1,1])for(const o of [-.42,.42])f.box(paint('timber',0x4a3b2d),e*(W+.10)-.06,e*(W+.10)+.06,0,1.56-.06*(o>0?1:0),o-.06,o+.06,'b')
 // The mower does not get this close.
 for(let i=0;i<(low?10:44);i++){const e=i%2?1:-1,p=f.at(-W-.1+(2*W+.2)*r(i,20),0,e*(.40+.10*r(i,21)));l.tuft('grass',p[0],p[1]-.02,p[2],.22+.12*r(i,22),.14+.14*r(i,23)**2,3,{tint:new T.Color(1.05+.3*r(i,24),1.05+.15*r(i,25),.55)})}
}
// A ditch that nobody jumps today: a frame of railway sleepers, and boards over it. They have been wet and dry so often that none lies flat.
function covered(k:Work,f:Face,l:number,w:number,seed:number){
 const {b,low}=k,r=(i:number,j:number)=>lot([i,j,1814+seed]),frame=paint('timber',0x443a30),n=round(l/(low?.7:.235))
 for(const e of [-1,1]){f.box(frame,-l/2-.12,l/2+.12,0,.115,e*w/2-.13,e*w/2+.13,'b');f.box(frame,e*(l/2+.02)-.11,e*(l/2+.02)+.11,0,.10,-w/2,w/2,'b')}
 for(let i=0;i<n;i++){const u=-l/2+l*(i+.5)/n,t=.74+.40*r(i,1),y=.078+.012*r(i,2),d=.010*(r(i,3)-.5);washed(b,[t,t*(.98+.04*r(i,4)),t*.97],()=>b.bar(paint('timber',0x8b8170),f.at(u,y+d,-w/2+.02+.05*r(i,5)),f.at(u,y-d,w/2-.02-.05*r(i,6)),l/n-.018,.045))}
}
// The hollow: a strip of low ground that one rides down into, over the ditch at the bottom, and out again. Seen from the
// stand two rows of short rails with a gap where the horses are led through, and bushes that hold the corners.
function hollow(k:Work,x:number,z:number,half:number,wide:number){
 const {b,low}=k,W=paint('timber',0x6b5a47),r=(i:number,j:number)=>lot([i,j,1816])
 for(const e of [-1,1]){const n=low?4:7;for(let i=0;i<n;i++){if(i===(n>>1))continue;const u0=x-half+1.0+(2*half-2)*i/n+.10,u1=x-half+1.0+(2*half-2)*(i+1)/n-.24,o=z+e*wide+.05*(r(i,e+2)-.5);b.pipe(W,[[u0,.34+.03*r(i,4),o],[u1,.34+.03*r(i,5),o+.03]],.062,low?5:8,.056,true);for(const u of [u0+.22,u1-.22])b.pipe(W,[[u,0,o+.09],[u,.46+.05*r(i,6),o+.09]],.05,low?4:6,.045,true)}}
 covered(k,new Face(b,x,0,z,PI/2),5.4,2.0,3)
}
export const lawn={wall:[-29.6,6.6],long:[27.8,-27.4],slant:[2.8,13.4],far:[4.2,-57.2],hollow:[13.3,44.2]} as const
export function derbyLawn(k:Work,s:Stage){
 const {b,low}=k,l=new Leaves(low,1810,low?.5:.62),r=(i:number)=>lot([i,0,1817]);let n=0
 // Two and two they stand, and no gardener ever planted a pair of the same size.
 const pair=(x:number,z:number,yaw:number,gap:number,h=2.15)=>{n++;for(const e of [-1,1])thuja(k,l,x+e*gap*cos(yaw)+.10*(r(n*4+e)-.5),z-e*gap*sin(yaw)+.10*(r(n*4+e+9)-.5),h*(.90+.20*r(n*7+e)),1.42*(.88+.24*r(n*7+e+3)),n*10+e)}
 const [wx,wz]=lawn.wall;wall(k,l,new Face(b,wx,0,wz,0));for(const e of [-1,1])pair(wx+e*2.95,wz,PI/2,.62,e<0?2.3:2.1)
 const [lx,lz]=lawn.long;covered(k,new Face(b,lx,0,lz,0),7.0,3.6,1);for(const e of [-1,1])pair(lx+e*4.15,lz,PI/2,1.15,2.0)
 const [sx,sz]=lawn.slant;covered(k,new Face(b,sx,0,sz,-PI/4),4.4,2.2,2);for(const e of [-1,1])pair(sx+e*2.05,sz+e*2.05,PI/4,.72,1.95)
 const [fx,fz]=lawn.far;covered(k,new Face(b,fx,0,fz,PI/2),4.0,2.2,4);for(const e of [-1,1])pair(fx,fz+e*2.6,0,.66,1.75)
 const [hx,hz]=lawn.hollow;hollow(k,hx,hz,10.6,3.3);for(const x of [-10.3,0,10.3])for(const e of [-1,1])pair(hx+x,hz+e*3.45,e*.2,x?.68:.75,x?2.0:1.8)
 aside(s).add(new T.Group().add(l.build()))
}
