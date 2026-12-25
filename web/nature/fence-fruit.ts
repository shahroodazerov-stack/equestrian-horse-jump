// What lies in the crates of a market stand. A fruit is one square that always looks at the lens; web/nature/crafted.ts
// draws the round of it, with its own light, stalk and streaks. So each is as round as an apple and costs two triangles,
// and there can be as many as a crate holds.
import {type C,type P} from '../wild-houses'
import {H,form,solidOf} from './crafted'
import {bump,type Bench} from './fence-bench'
const {sin,cos,PI,abs,hypot,sqrt,max,min,floor}=Math
const dim=(c:C,k:number):C=>[c[0]*k,c[1]*k,c[2]*k],mix=(a:C,b:C,t:number):C=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
// The square is kept smaller than the fruit, so that its shadow is no square.
const share=.62,look:P=[0,.34,.9404],up:P=[0,.9404,-.34]
export const skin={apple:0,orange:1,mango:2,lemon:3,olive:4} as const
export function ball(b:Bench,c:P,R:number,t:C,seed:number,kind:number){
 const {k}=b,solid=solidOf(k);for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){const e=R*share;k.p.push(c[0]+u*e,c[1]+v*e*up[1],c[2]+v*e*up[2]);k.n.push(...look);k.m.push(u,v,H.fruit);k.c.push(...t);solid.push(R,seed,kind)}
}
// A crate full of them: the lowest have rolled against each other, the next ones lie in the hollows between.
export function heap(b:Bench,at:(u:number,v:number,t:number)=>P,W:number,d:number,lip:number,what:string,pick:()=>C,left:number){
 const {r}=b,small=what==='olives',kind=what==='apples'?skin.apple:what==='citrus'?skin.orange:small?skin.olive:what==='lemons'?skin.lemon:skin.mango,R0=small?.0165:what==='tropic'?.043:.0375,X=W*.485,Z=d*.5-.012,list:{x:number,z:number,y:number,R:number}[]=[]
 const n=floor(4*X*Z*.80*left/(PI*R0*R0))
 for(let i=0;i<n;i++){const R=R0*(.88+.26*r());list.push({x:(2*r()-1)*(X-R),z:(2*r()-1)*(Z-R)*(left<1?.9:1),y:R,R})}
 for(let step=0;step<(small?10:26);step++)for(let i=0;i<n;i++){const a=list[i];for(let j=i+1;j<n;j++){const q=list[j],x=q.x-a.x,z=q.z-a.z,s=a.R+q.R;if(abs(x)>s||abs(z)>s)continue;const l=hypot(x,z)||1e-4,o=(s-l)*.5;if(o<=0)continue;a.x-=x/l*o;a.z-=z/l*o;q.x+=x/l*o;q.z+=z/l*o}
  a.x=min(X-a.R,max(a.R-X,a.x));a.z=min(Z-a.R,max(a.R-Z,a.z))}
 // On top: each slides down until it touches three.
 const m=left<1?0:floor(n*(small?.45:.62))
 for(let i=0;i<m;i++){const R=R0*(.88+.26*r()),q={x:(2*r()-1)*(X-R)*.92,z:(2*r()-1)*(Z-R)*.90,y:0,R}
  const over=(x:number,z:number)=>{let y=R,by=-1;for(let j=0;j<list.length;j++){const a=list[j],s=(a.R+R)*(a.R+R)-(a.x-x)**2-(a.z-z)**2;if(s>0&&a.y+sqrt(s)*.93>y){y=a.y+sqrt(s)*.93;by=j}}return [y,by] as const}
  for(let s=0;s<14;s++){const [y,by]=over(q.x,q.z);q.y=y;if(by<0)break;const a=list[by],x=q.x-a.x,z=q.z-a.z,l=hypot(x,z)||1e-3,e=R*.12,[y1]=over(q.x+x/l*e,q.z+z/l*e);if(y1>=y)break;q.x=min(X-R,max(R-X,q.x+x/l*e));q.z=min(Z-R,max(R-Z,q.z+z/l*e))}
  q.y=over(q.x,q.z)[0];if(q.y<4.4*R0)list.push(q)}
 // Deep in the crate there is little light.
 list.forEach((o,i)=>{const p=at(o.x/(W/2),.5-o.z/d,.045+o.y+(small?lip*.35:lip*.12)),deep=i<n&&m?.66+.34*min(1,o.y/(2*R0)):1;ball(b,p,o.R,dim(pick(),(.84+.30*r())*deep),i*.173+r(),kind)})
}
// A pumpkin sits on its own weight: flat, ribbed, the stalk in a hollow, one side paler where it lay on the ground.
export function pumpkin(b:Bench,c:P,R:number,t:C,seed:number,behind=false){
 const {k}=b,n=11+floor(5*abs(sin(seed*7.3))),lean=.10*sin(seed*3.1),turn=seed*5.7,rib=(A:number)=>{const q=abs(((A*n/(2*PI)+bump(seed,A,1)*.10)%1+1)%1-.5)*2;return q**2.4}
 const at=(A:number,B:number):P=>{const groove=rib(A),s=sin(B)**.86,m=(1-.13*groove*min(1,s*1.4))*(1+.05*bump(seed+2,A*1.0,B)),Y=R*(.76*cos(B)-.24*Math.exp(-((B/.42)**2))+.10*Math.exp(-(((PI-B)/.4)**2)))*(1-.05*groove),X=R*s*m
  return [c[0]+X*cos(A+turn)+Y*lean,c[1]+Y,c[2]+X*sin(A+turn)]}
 form(k,n*(behind?3:4),behind?7:10,(u,v)=>at(u*2*PI,.02+v*(PI*.93-.02)),25,(u,v)=>{const A=u*2*PI,g=rib(A),B=v*PI,sun=.5+.5*sin(A+turn+seed),patch=max(0,bump(seed+5,A*1.3,B*2.1));let q=mix(t,[t[0]*1.12,t[1]*1.45,t[2]*2.2],.45*sun*(1-g));q=mix(q,[t[0]*.62,t[1]*.46,t[2]*.6],.70*g+.25*max(0,1-B/.5));q=mix(q,[.62,.46,.20],B>2?.5*min(1,(B-2)/.7):0);return dim(q,(.90+.16*patch)*(B<2.1?1:.72))})
 // The stalk: five edges, wide where it grew on, bent and cut.
 const s0=at(0,.02),bent=.05*sin(seed*9),wood:C=[.235,.215,.095]
 form(k,10,6,(u,v)=>{const A=u*2*PI,q=R*(.20*Math.exp(-v*7)+.085-.012*v)*(1+.20*cos(5*A+v*1.6)),h=R*(.50*v-.05);return [c[0]+lean*R*.5+q*cos(A)+R*.32*v*v*cos(seed*4)+bent*v,s0[1]+h,c[2]+q*sin(A)+R*.20*v*v]},25,(u,v)=>dim(mix(wood,[.36,.31,.19],v**3),.62+.5*abs(cos(2.5*u*2*PI))))
 const T:P=[c[0]+lean*R*.5+R*.32*cos(seed*4)+bent,s0[1]+R*.45,c[2]+R*.20];for(let i=0;i<7;i++){const a=i/7*2*PI,e=(i+1)/7*2*PI,q=R*.070;k.tri([T[0],T[1]+.002,T[2]],[T[0]+q*cos(e),T[1],T[2]+q*sin(e)],[T[0]+q*cos(a),T[1],T[2]+q*sin(a)],25,[.40,.35,.23])}
}
