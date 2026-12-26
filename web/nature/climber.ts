// A climbing rose on a garden obelisk or a post: brown canes tied in as they grew, leaves that stand out from them on all
// sides, and roses in twos and threes, open below and still in bud towards the top.
import {L,type C,type Kit,type P} from '../wild-houses'
import {form} from './crafted'
import {limb,tone} from './place-kit'
const {sin,cos,PI,max,min,abs,hypot,round}=Math,tau=2*PI,hash=(a:number,b:number)=>{const v=sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v)}
const unit=(v:P):P=>{const w=hypot(...v)||1;return [v[0]/w,v[1]/w,v[2]/w]},cross=(a:P,b:P):P=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
// One garden rose, o its foot and n the way it looks: a heart that is still rolled up, three petals close round it, then those that have
// opened, each over the gap between the last two and folded back at the rim. open runs from bud 0 to full 1.
export function rose(k:Kit,o:P,n:P,r:number,t:C,seed:number,open=1){
 const N=unit([n[0],n[1]+.25,n[2]]),A=unit(cross(abs(N[1])>.8?[1,0,0]:[0,1,0],N)),B=cross(N,A),at=(a:number,R:number,h:number):P=>[0,1,2].map(i=>o[i]+(A[i]*cos(a)+B[i]*sin(a))*R*r+N[i]*h*r) as P
 const put=(p:P[],a:number,up:number,l:number[])=>{const from=k.p.length/3;k.tri(p[0],p[1],p[2],L.plain,t);const m=unit([0,1,2].map(i=>N[i]*up+A[i]*cos(a)+B[i]*sin(a)) as P);for(let i=0;i<3;i++){k.n.splice(3*(from+i),3,...m);k.c.splice(3*(from+i),3,t[0]*l[i],t[1]*l[i]**1.15,t[2]*l[i]**1.15)}}
 // a the middle of the petal, R how far its rim reaches, h how high it stands, w how broad it is, lit from the depth to the rim
 const petal=(a:number,R:number,h:number,w:number,fold:number,l0:number,l1:number)=>{const foot=at(a,R*.12,.10),bl=at(a-w*.85,R*.72,h*.96),br=at(a+w*.85,R*.72,h*.96),tl=at(a-w*.55,R*(1+fold*.1),h-fold),tr=at(a+w*.55,R*(1+fold*.1),h-fold),lm=(l0+l1)/2
  put([foot,bl,br],a,1.5,[l0,lm,lm]);put([bl,tr,br],a,1.1,[lm,l1,lm]);put([bl,tl,tr],a,1.1,[lm,l1,l1])}
 const turn=seed*2.4
 for(let i=0;i<3;i++){const a=turn+i*tau/3;put([at(a-1.1,.20,.55),at(a+1.1,.23,.55),at(a+.2,.04,.80)],a,1.2,[.62,.70,.88])}
 for(let i=0;i<4;i++)petal(turn+.5+i*tau/4,.34+.12*open,.70-.05*(i%2),.78,.02,.52,.92)
 if(open>.4)for(let i=0;i<5;i++)petal(turn+i*tau/5,.62+.16*open,.56-.10*open+.04*(i%2),.66,.06,.55,1.0)
 if(open>.7)for(let i=0;i<5;i++)petal(turn+.65+i*tau/5,.94+.08*hash(seed,i),.30+.05*(i%2),.62,.13,.52,.97)
}
// Leaves of a rose: three leaflets on one stalk, each folded a little along its rib, the outer one the longest. They hang from where
// they grow and hold their upper side to the light. at gives the place and the way out of the plant.
export function leaflets(k:Kit,many:number,at:(i:number,q:(j:number)=>number)=>[P,P],t:C,size:number,seed=0){
 for(let i=0;i<many;i++){
  const q=(j:number)=>hash(i*1.37+seed,j*3.1+1),[o,n]=at(i,q),N=unit([n[0]*.7+(q(12)-.5)*.5,abs(n[1])*.4+.55+.4*q(13),n[2]*.7+(q(14)-.5)*.5]),turn=q(15)*tau,a0=unit(cross(abs(N[1])>.9?[1,0,0]:[0,1,0],N)),b0=cross(N,a0),L_=size*(.65+.7*q(11)),old=.95+.75*q(16),c=tone(q(17)<.10?[t[0]*1.9,t[1]*1.25,t[2]*.9]:t,old)
  for(let g=-1;g<2;g++){
   const w=turn+g*1.05,D=[0,1,2].map(j=>a0[j]*cos(w)+b0[j]*sin(w)+n[j]*.35-(j===1?.18:0)) as P,S=cross(N,D),l=L_*(g?.80:1),b=l*.31,base=o.map((v,j)=>v+D[j]*l*(g?.16:.42)) as P
   const mid=(u:number,s:number,up:number):P=>[0,1,2].map(j=>base[j]+D[j]*l*u+S[j]*s*b+N[j]*l*up) as P,from=k.p.length/3,A=mid(0,0,0),T_=mid(1,0,-.10),l1=mid(.42,-1,.10),r1=mid(.42,1,.10)
   k.tri(A,l1,T_,L.plain,c,[0,0],[.4,1],[1,0],.92);k.tri(A,T_,r1,L.plain,c,[0,0],[1,0],[.4,1],1.08)
   for(let v=from;v<k.p.length/3;v++){const e=(v-from)<3?-.35:.35,m=unit([N[0]+S[0]*-e+n[0]*.3,N[1]+S[1]*-e+n[1]*.3,N[2]+S[2]*-e+n[2]*.3]);k.n[3*v]=m[0];k.n[3*v+1]=m[1];k.n[3*v+2]=m[2]}
  }
 }
}
// at(u) is the cane from the ground (0) to its tip (1), out(u) the way out of the thing it climbs on, thick how far the leaves stand off.
export function climber(k:Kit,at:(u:number)=>P,out:(u:number)=>P,long:number,thick:number,leaf:C,blooms:readonly C[],{low=false,seed=0,roses=9,full=170}:{low?:boolean,seed?:number,roses?:number,full?:number}={}){
 const wide=(u:number)=>thick*(1.05-.45*u)*(.80+.40*hash(Math.floor(u*long*2.3),seed)*(1-abs(2*(u*long*2.3%1)-1)))
 if(k.far){form(k,round(long*3),4,(u,v)=>{const p=at(u),n=unit(out(u)),s:P=unit(cross([0,1,0],n)),a=v*tau,w=wide(u)*.8;return [p[0]+n[0]*w*cos(a)+s[0]*w*sin(a)*.5,p[1]+w*sin(a),p[2]+n[2]*w*cos(a)+s[2]*w*sin(a)*.5]},L.hedge,tone(leaf,.9));return}
 const n=max(6,round(long*(low?2.5:6)));for(const e of low?[0]:[-1,1])limb(k,Array.from({length:n+1},(_,i)=>{const u=i/n,p=at(u),q=unit(out(u)),w=.018*sin(u*long*5+e*1.6+seed)+.012*e;return [p[0]+q[0]*w,p[1]+.02*e,p[2]+q[2]*w] as P}),e<0?.011:.017,.005,low?4:6,[.105,.072,.040],.15)
 // A leaf stands on the outside of its cane and turns to the light. Deep in the plant they are darker and older.
 const spot=(u:number,a:number,d:number):[P,P]=>{const p=at(u),n=unit(out(u)),s=unit(cross([0,1,0],n)),f=a*PI*1.25,w=wide(u)*d,o:P=[n[0]*cos(f)+s[0]*sin(f)*.6,.75*sin(f*1.7+seed),n[2]*cos(f)+s[2]*sin(f)*.6];return [[p[0]+o[0]*w,p[1]+o[1]*w,p[2]+o[2]*w],unit([o[0]+n[0]*.4,o[1]+.35,o[2]+n[2]*.4])]},many=round(long*full*(low?.3:1))
 leaflets(k,round(many*.42),(_,q)=>spot(q(0),2*q(1)-1,.10+.45*q(2)),tone(leaf,.55),.085,seed+3);leaflets(k,round(many*.58),(_,q)=>spot(q(0),2*q(1)-1,.55+.55*q(2)),leaf,.080,seed+5)
 for(let i=0,m=round(long*roses*(low?.5:1));i<m;i++){const g=Math.floor(i/3),u=min(.985,(g+.2+.6*hash(g,seed+1))/Math.ceil(m/3)+.016*(i%3-1)),[p,o]=spot(u,(hash(g,seed+2)-.5)*1.1+(i%3-1)*.16,1.05+.18*hash(i,seed)),age=max(0,1-u*.55-.55*hash(i,seed+4)**2);rose(k,p,o,(.050+.030*age)*(low?1.25:1),blooms[Math.floor(hash(seed,9)*7)%blooms.length],i+seed*3,age)}
}
