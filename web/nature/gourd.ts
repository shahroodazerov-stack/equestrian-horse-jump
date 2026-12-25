// Pumpkins as they lie on a show bench: no two lobes alike, heavier on one side,
// pale where the sun never came, with a ribbed stalk that dried as it was cut.
import {L,type C,type Kit,type P} from '../wild-houses'
import {noise} from '../wild-relief'
import {mix3,tone} from './place-kit'

const {sin,cos,PI,abs,max,min,floor,exp}=Math,tau=2*PI
const chance=(i:number,j:number)=>{const v=sin(i*12.9898+j*78.233)*43758.5453;return v-Math.floor(v)}
// r half its width in metres, y the ground it lies on. `fine` is 0 far away, 1 on a small machine, 2 close by.
export function gourd(k:Kit,r:number,t:C,seed:number,fine:0|1|2=k.far?0:2){
 const q=(j:number)=>chance(seed+3.7,j),lobes=9+floor(4*q(1)),per=[2,4,8][fine],n=lobes*per,m=[8,12,22][fine],tall=.70+.12*q(2)
 // Lobes of unequal width and depth, one after the other round the stalk.
 const wide=Array.from({length:lobes},(_,i)=>.70+.65*q(i+10)),sum=wide.reduce((a,b)=>a+b),edge=[0];for(const w of wide)edge.push(edge[edge.length-1]+w/sum*tau)
 const deep=wide.map((_,i)=>.075+.075*q(i+40)),cut=(i:number)=>.5*(deep[i%lobes]+deep[(i+lobes-1)%lobes])
 const at=(i:number)=>{const l=floor(i/per)%lobes,f=(i%per)/per;return {a:edge[l]+(edge[l+1]-edge[l])*f,f,d:(1-f)*cut(l)+f*cut(l+1)}}
 const point=(i:number,j:number):{p:P,c:C}=>{
  const {a,f,d}=at(i),b=j/m*PI,top=exp(-((b-PI)**2)*4.2),s=max(0,sin(b))**.74,arch=sin(PI*f)**.62,rib=1-d*(1-arch)*(.55+.45*s),side=1+.075*cos(a+q(3)*tau)+.035*cos(2*a+q(4)*tau)
  const uneven=1+.028*(noise(cos(a)*3.1+seed,sin(a)*3.1+b*2.3)-.5)+.012*(noise(a*9.+seed,b*7.)-.5),w=s*rib*side*uneven*r
  let y=r*tall*(1-cos(b))*(1-.17*top)*(.94+.06*rib)*(1+.05*cos(a+q(5)*tau)*s);y=max(y,.045*r+.25*y)-.085*r
  const high=y/(2*r*tall),groove=(1-arch)**1.6,lay=min(1,max(0,.5-high*1.9)+max(0,cos(a+q(6)*tau)-.55)*.9*(1-high)),blot=noise(cos(a)*2.3+seed*3,sin(a)*2.3+b*1.7)
  let c=mix3(tone(t,.92+.22*blot),[t[0]*.72,t[1]*.46,t[2]*.5],.75*groove);c=mix3(c,[t[0]*1.04,t[1]*1.42+.03,t[2]*2.4+.03],.42*arch*(1-groove)*blot);c=mix3(c,[.60,.41,.15],.62*lay);c=mix3(c,[.24,.22,.05],.55*top*top*q(7))
  return {p:[w*sin(a),y,w*cos(a)],c}
 }
 const from=k.p.length/3,grid=Array.from({length:n+1},(_,i)=>Array.from({length:m+1},(_,j)=>point(i%n,j))),ink:C[]=[]
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  const A=grid[i][j],B=grid[i+1][j],D=grid[i+1][j+1],E=grid[i][j+1],u0=i/n*tau*r,u1=(i+1)/n*tau*r,v0=j/m*PI*r,v1=(j+1)/m*PI*r
  if(j){k.tri(A.p,B.p,D.p,L.gourd,t,[u0,v0],[u1,v0],[u1,v1]);ink.push(A.c,B.c,D.c)}if(j<m-1){k.tri(A.p,D.p,E.p,L.gourd,t,[u0,v0],[u1,v1],[u0,v1]);ink.push(A.c,D.c,E.c)}
 }
 // Every corner has its own colour and the way out that the round body has there. Two faces of no size may be left out.
 if(ink.length===k.p.length/3-from)ink.forEach((c,i)=>{k.c[3*(from+i)]=c[0];k.c[3*(from+i)+1]=c[1];k.c[3*(from+i)+2]=c[2]})
 round(k,from)
 // The stalk: five ridges, wide where it grew out of the fruit, bent, and sawn off.
 const y0=2*r*tall*(1-.17)*.985-.085*r,turn=q(8)*tau,bend=.55+.5*q(9),steps=fine?7:3,sides=fine?10:5,long=r*(.36+.12*q(20)),ring=(u:number,i:number):P=>{const a=i/sides*tau+u*.5,w=r*(.075+.12*(1-u)**4+.012*u)*(fine&&i%2?.74:1),h=long*u*(1-.22*bend*u),o=long*bend*u*u*.8;return [o*cos(turn)+w*cos(a)*(1-.2*u*abs(cos(turn)*bend)),y0+h,-o*sin(turn)+w*sin(a)]},stem=k.p.length/3
 for(let j=0;j<steps;j++)for(let i=0;i<sides;i++){const a=j/steps,b=(j+1)/steps;k.tri(ring(a,i+1),ring(a,i),ring(b,i),L.thatch,[.150,.150,.060],[(i+1)*.03,a*long],[i*.03,a*long],[i*.03,b*long],.75+.35*(i%2?0:1)*b);k.tri(ring(a,i+1),ring(b,i),ring(b,i+1),L.thatch,[.150,.150,.060],[(i+1)*.03,a*long],[i*.03,b*long],[(i+1)*.03,b*long],.75+.35*(i%2?1:0)*b)}
 round(k,stem,.55);const top=ring(1,0).map((_,j)=>Array.from({length:sides},(_,i)=>ring(1,i)[j]).reduce((a,b)=>a+b)/sides) as P
 for(let i=0;i<sides;i++)k.tri(top,ring(1,i+1),ring(1,i),L.cut,[.36,.30,.16],[0,0],[.04*cos((i+1)/sides*tau),.04*sin((i+1)/sides*tau)],[.04*cos(i/sides*tau),.04*sin(i/sides*tau)])
}
// One normal for all corners that meet in a place, as long as they do not turn away from each other.
export function round(k:Kit,from:number,edge=.2){
 const m=new Map<string,number[]>(),n=k.n.slice(from*3),key=(i:number)=>[0,1,2].map(j=>Math.round(k.p[3*i+j]*2000)).join()
 for(let i=from;i<k.p.length/3;i++){const a=key(i),l=m.get(a);if(l)l.push(i);else m.set(a,[i])}
 for(const l of m.values())for(const i of l){let x=0,y=0,z=0;const o=3*(i-from);for(const j of l){const p=3*(j-from);if(n[o]*n[p]+n[o+1]*n[p+1]+n[o+2]*n[p+2]>edge){x+=n[p];y+=n[p+1];z+=n[p+2]}}const w=Math.hypot(x,y,z)||1;k.n[3*i]=x/w;k.n[3*i+1]=y/w;k.n[3*i+2]=z/w}
}
