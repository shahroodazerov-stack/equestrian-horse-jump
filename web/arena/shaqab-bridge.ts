// The covered way at Al Shaqab: it comes over from the stables on a white deck, passes the far left corner of the ring and goes down
// behind the wall of stars. Photographs 0641 (its ribs, posts, glass and the blue lamps, from the sand with a long lens), 0748 (the
// same in violet, two years on, with the wall beside it), 0566 and 1133 (how much of it one sees from the seats).
//
// It is lit by itself, from below: a flood at the foot of every post thrown up against the roof, one more on the pier. What they do
// to the concrete is worked out here once for every corner, so it costs nothing afterwards.
import type {Body,P3} from './body'
import type {Stage} from './real/stage'
import type {Glow} from './shaqab-roof'
import {guests} from './shaqab-house'
import {paint} from './surfaces'

const {PI,sin,cos,min,max,hypot,floor,abs}=Math
// Its middle line, how high the deck and the edge of the roof lie, metres along it from the end over the avenue.
const long=74,at=(s:number)=>{const t=s/long,a=2.62-.50*t,R=118;return {x:-67+R*(cos(a)-cos(2.62))*.80+4*t,z:-66-R*(sin(a)-sin(2.62))*1.12-6*t,deck:5.25-3.3*max(0,(t-.36)/.64)**1.75-1.0*max(0,(.36-t)/.36)**2,a}}
const way=(s:number)=>{const p=at(s-.5),q=at(s+.5),l=hypot(q.x-p.x,q.z-p.z);return [(q.x-p.x)/l,(q.z-p.z)/l] as const}
// Its middle line for those who walk over it, and how high they go.
export const deck={way:Array.from({length:22},(_,i)=>{const p=at(4+i*2.7);return [p.x,p.z] as const}),y:(x:number,z:number)=>{let y=0,k=1e9;for(let s=2;s<66;s+=.5){const p=at(s),d=hypot(p.x-x,p.z-z);if(d<k)k=d,y=p.deck}return y+.02}}
export function bridge(st:Stage,b:Body,g:Glow){
 const {low}=st,{r,guest}=guests(st,5519),bay=5.3,bays=floor((long-3)/bay)
 // A point of the bridge: s along it, o across it (towards the ring is more), h over its deck.
 const P=(s:number,o:number,h:number):P3=>{const p=at(s),[ax,az]=way(s);return [p.x-az*o*side,p.deck+h,p.z+ax*o*side]}
 const side=(()=>{const p=at(30),[ax,az]=way(30);return (-az*(0-p.x)+ax*(0-p.z))>0?1:-1})()
 type Lamp={at:P3,k:number,to:P3}
 const lamps:Lamp[]=[];for(let i=0;i<=bays;i++){const s=1.6+i*bay,q=.75+.5*r();lamps.push({at:P(s+1.5,.5,.25),k:15*q,to:P(s+2.7,2.0,4.6)});if(i%2===1)lamps.push({at:P(s+1.2,1.0,-3.3),k:9*q,to:P(s+.2,1.2,-.6)});if(i%3===1)lamps.push({at:P(s+3.4,-1.5,.3),k:3.5*q,to:P(s+3.6,-2,4.4)})}
 // Violet lamps, the white of the ring from the front, and a little of the town from everywhere.
 const hue:P3=[.26,.050,.92],ring:P3=[.112,.112,.124],town:P3=[.010,.0095,.014]
 const shade=(p:P3,n:P3,c:number,through=0):P3=>{
  let e=0;for(const l of lamps){const d=[l.at[0]-p[0],l.at[1]-p[1],l.at[2]-p[2]],k=hypot(d[0],d[1],d[2]);if(k>11)continue;const f=(d[0]*n[0]+d[1]*n[1]+d[2]*n[2])/k,w=[l.to[0]-l.at[0],l.to[1]-l.at[1],l.to[2]-l.at[2]],m=hypot(w[0],w[1],w[2]),c_=max(0,-(d[0]*w[0]+d[1]*w[1]+d[2]*w[2])/k/m);e+=l.k*max(.05,f)*(.018+.98*c_**11)/(k*k+.9)}
  const l=hypot(p[0]-14,p[1]-26,p[2]-6)||1,v=max(0,((14-p[0])*n[0]+(26-p[1])*n[1]+(6-p[2])*n[2])/l),x=1+through
  return [c*(hue[0]*e*x+ring[0]*v+town[0]),c*(hue[1]*e*x+ring[1]*v+town[1]),c*(hue[2]*e*x+ring[2]*v+town[2])]}
 const cross=(a:P3,b_:P3,c:P3):P3=>{const u=[b_[0]-a[0],b_[1]-a[1],b_[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n:P3=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=hypot(...n)||1;return [n[0]/l,n[1]/l,n[2]/l]}
 // A sheet between two lines, cut into n by m, its light worked out at every corner. `face` says which way it looks: to the ring, away
 // from it, up, down, on along the bridge or back.
 type Face='ring'|'out'|'up'|'down'|'on'|'back'
 const look=(k:Face,s:number):P3=>{const [x,z]=way(s);return k==='up'?[0,1,0]:k==='down'?[0,-1,0]:k==='ring'?[-z*side,0,x*side]:k==='out'?[z*side,0,-x*side]:k==='on'?[x,0,z]:[-x,0,-z]}
 const sheet=(s:number,f:(u:number,v:number)=>P3,n:number,m:number,c:number|((u:number,v:number)=>number),face:Face,through=0)=>{
  const L=look(face,s)
  const at_:P3[][]=[],k:P3[][]=[];for(let i=0;i<=n;i++){at_.push([]);k.push([]);for(let j=0;j<=m;j++){const u=i/n,v=j/m,p=f(u,v),e=.01,q=f(u<1?u+e:u-e,v),w=f(u,v<1?v+e:v-e);let N=cross(p,q,w);if(N[0]*L[0]+N[1]*L[1]+N[2]*L[2]<0)N=[-N[0],-N[1],-N[2]];at_[i].push(p);k[i].push(shade(p,N,typeof c==='number'?c:c(u,v),through))}}
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)g.quad([at_[i][j],at_[i+1][j],at_[i+1][j+1],at_[i][j+1]],[k[i][j],k[i+1][j],k[i+1][j+1],k[i][j+1]])}
 // A beam from p to q whose section changes on the way: half its width along the bridge, its height; four faces of concrete.
 const beam=(s:number,o:(t:number)=>number,y:(t:number)=>number,w:(t:number)=>number,h:(t:number)=>number,n:number,c:number,along:(t:number)=>number=()=>0)=>{
  const e=(t:number,u:number,v:number):P3=>P(s+along(t)+u*w(t),o(t),y(t)-v*h(t))
  sheet(s,(u,v)=>e(u,-1,v),n,2,c,'back');sheet(s,(u,v)=>e(u,1,v),n,2,c,'on');sheet(s,(u,v)=>e(u,-1+2*v,1),n,1,c,'down')}
 const front=4.9,back=-3.9,head=4.35,top=(o:number)=>o>0?head+.95*(o/front)**1.1:head-.35*(o/back)
 // ---- The roof: thin panels between the ribs, a long joint down the middle, bright where a lamp stands under them. Its front edge is
 // a pale rim with a joint over every rib.
 const steps=low?2:9
 for(let i=0;i<bays;i++){
  const s0=1.6+i*bay,s1=s0+bay
  for(const [o0,o1] of [[back,-.18],[.18,front]] as const){
   const k=o0>0?.62+.25*r():.28+.2*r();sheet(s0,(u,v)=>P(s0+(s1-s0)*u,o0+(o1-o0)*v,top(o0+(o1-o0)*v)+.10),steps,low?2:5,(u,v)=>k*(1-.10*((floor(u*6)+floor(v*4))%2)),'down',.55)
   // Slats let into the front panels carry the lamps' light along the bay as four fine lines.
   if(!low&&o0>0)for(let q=0;q<4;q++){const o=2.5+q*.20,a=s0+.9+.25*q,c=s1-.7+.2*q;for(let j=0;j<5;j++){const p=a+(c-a)*j/5,w=a+(c-a)*(j+1)/5,B=(s:number):P3=>{const t=shade(P(s,o,top(o)-.02),[0,-1,0],1.9,.6);return [t[0]+.004,t[1]+.003,t[2]+.006]};g.quad([P(p,o-.035,top(o)+.03),P(w,o-.035,top(o)+.03),P(w,o+.035,top(o)+.03),P(p,o+.035,top(o)+.03)],[B(p),B(w),B(w),B(p)])}}
  }
  const n=low?1:4;for(let j=0;j<n;j++){const a=s0+(s1-s0)*j/n,c=s0+(s1-s0)*(j+1)/n,y=top(front),w=.93+.12*r()
   sheet(a,(u,v)=>P(a+(c-a)*u,front+.14,y-.04+.34*v),1,1,1.0*w,'ring');sheet(a,(u,v)=>P(a+(c-a)*u,front+.14-.30*v,y-.04),1,1,.8*w,'down');sheet(a,(u,v)=>P(a+(c-a)*u,front+.14-1.1*v,y+.30+.02*v),1,1,.35*w,'up')
   // The deck: a rim of half a metre, the walk itself, and under it a trough between two edges.
   sheet(a,(u,v)=>P(a+(c-a)*u,2.15-.16*v,.10-.58*v),1,2,.92*w,'ring');sheet(a,(u,v)=>P(a+(c-a)*u,-2.15+4.3*v,-.02),1,3,.40,'up')
   sheet(a,(u,v)=>P(a+(c-a)*u,1.99-.75*v,-.48),1,1,.75*w,'down');sheet(a,(u,v)=>P(a+(c-a)*u,1.24-2.6*v,-.48+.30*sin(PI*min(1,v*1.6)*.5)-.42*v),low?1:2,3,.70*w,'down')}
  g.quad([P(s0-.05,front+.15,top(front)-.05),P(s0+.07,front+.15,top(front)-.05),P(s0+.07,front+.15,top(front)+.36),P(s0-.05,front+.15,top(front)+.36)],[[.10,.10,.115]])
 }
 for(let i=0;i<=bays;i++){
  const s=1.6+i*bay,m=low?2:6
  // A rib: over a metre deep at the post, a hand at the edge, where it meets the rim.
  beam(s,t=>.05+(front-.05)*t,t=>top((front-.05)*t)+.06,t=>.23-.07*t,t=>.62-.44*t,m,.74);beam(s,t=>-.05+(back+.05)*t,t=>top(back*t)+.06,t=>.23-.06*t,t=>.62-.46*t,m,.60)
  // The post stands behind the glass, twice as broad at its foot, and leans with the bridge.
  {const F=(t:number,u:number,v:number):P3=>{const w=(.60-.24*t)*u,d=.21*v,q=P(s-.62+.62*t+w,.55-.5*t+d,-.02+(head-.45)*t);return q};const n=low?3:8;sheet(s,(u,v)=>F(v,-1+2*u,1),2,n,.80,'ring');sheet(s,(u,v)=>F(v,1,1-2*u),1,n,.72,'on');sheet(s,(u,v)=>F(v,-1,-1+2*u),1,n,.72,'back');sheet(s,(u,v)=>F(v,1-2*u,-1),1,n,.6,'out')}
  // The beam from head to head.
  if(i<bays)sheet(s,(u,v)=>P(s+bay*u,.24-.06*v,top(0)+.02-.42*v),low?2:6,1,.72,'ring'),sheet(s,(u,v)=>P(s+bay*u,.20-.40*v,top(0)-.40),low?2:6,1,.70,'down')
  // Under every second bay a pier, a broad blade that leans the other way, and the haunch on it.
  if(i%2===1){const y0=-P(s,0,0)[1]-.1,F=(t:number,u:number,v:number):P3=>{const w=(1.15+.10*t)*u;return P(s+1.0-1.0*t+w,1.05*v+.1,y0+(-.62-y0)*t)};const n=low?2:7;sheet(s,(u,v)=>F(v,-1+2*u,1),4,n,.80,'ring');sheet(s,(u,v)=>F(v,1,1-2*u),2,n,.7,'on');sheet(s,(u,v)=>F(v,-1,-1+2*u),2,n,.7,'back')
   for(const e of [-1,1])sheet(s,(u,v)=>P(s+e*(.6+2.4*u),1.3-.02*u,-.46-.80*(1-u)**1.4*v),4,2,.74,'ring')}
 }
 // ---- Glass along the walk, on steel that leans outwards; a line of lamps under its handrail, one here and there is out.
 const steel=paint('zinc',0x7c8288),dark=paint('steel',0x24262b)
 for(let s=2;s<long-4;s+=low?5.3:1.32){b.bar(steel,P(s,2.02,.05),P(s-.18,2.34,1.12),.05,.09,false);if(!low)b.slab(steel,...P(s,2.0,.10),.16,.10,.16)}
 for(let s=2;s<long-4;s+=low?5.3:2.64){const e=min(s+(low?5.3:2.64),long-4);b.bar(dark,P(s-.18,2.35,1.13),P(e-.18,2.35,1.13),.07,.05,false)
  const G=(u:number,h:number):P3=>P(u,2.02+.30*h,.12+.96*h);if(!low)g.quad([G(s,1),G(e,1),G(e,.94),G(s,.94)],[[.035,.034,.060]])
  if(r()<.72){const a=s+.2+.5*r(),n=low?1:1+floor(2.6*r());for(let j=0;j<n;j++){const c=a+j*.62;g.quad([P(c,2.36,1.045),P(c+.46,2.36,1.045),P(c+.46,2.36,1.085),P(c,2.36,1.085)],[[.85,.22,2.6]])}}}
 // Who crosses it at this hour: guests on their way to the restaurant, two at the glass who look down at the ring.
 for(let i=0;i<(low?7:19);i++){const s=5+r()*46,o=-1.3+2.4*r(),p=P(s,o,.0),[ax,az]=way(s),e=r()<.5?1:-1,watch=r()<.35,q=watch?P(s,1.62,0):p;guest(q[0],q[1],q[2],watch?Math.atan2(-q[0]*.6,-q[2]):Math.atan2(ax*e,az*e),.16+.12*r(),false)}
 // The stairs and the lift at the avenue: a plain shaft, so that the walk does not begin in the air.
 {const p=P(.2,-.6,0);b.slab(paint('concrete',0x6f6c66),p[0]-3.2,p[1]/2+2.4,p[2]+1.4,5.2,p[1]+4.8,5.6)}
}
// The wall of stars beside it: three lozenges to every hexagon, and of the lozenges less than half are open (0748).
export function stars(b:Body,g:Glow,low:boolean,x0:number,x1:number,z:number,h:number){
 const pale=paint('concrete',0xaaa6a8),deep=paint('concrete',0x7a7678),R=low?.62:.40,dx=R*Math.sqrt(3),dy=R*1.5
 b.slab(pale,(x0+x1)/2,h/2,z-.16,x1-x0,h,.30);b.slab(deep,(x0+x1)/2,h+.03,z-.16,x1-x0+.06,.06,.36)
 const lot=(i:number,j:number,k:number)=>{const v=sin(i*127.1+j*311.7+k*74.7)*43758.5453;return v-floor(v)}
 if(low&&abs(x1-x0)<1)return
 for(let j=0;j*dy<h+R;j++)for(let i=0;i*dx<x1-x0+dx;i++){
  const X=x0+i*dx+(j%2)*dx/2,Y=.1+j*dy,at=(k:number):[number,number]=>[X+R*sin(k*PI/3),Y+R*cos(k*PI/3)]
  for(let k=0;k<3;k++){if(lot(i,j,k)>.56)continue
   const q=[[X,Y],at(2*k),at(2*k+1),at(2*k+2)],cx=(q[0][0]+q[2][0])/2,cy=(q[0][1]+q[2][1])/2,s=.70
   const p=q.map(([a,c])=>[cx+(a-cx)*s,cy+(c-cy)*s] as const);if(p.some(([a,c])=>a<x0+.05||a>x1-.05||c<.1||c>h-.08))continue
   // The hole, and on two of its sides the thickness of the concrete, which catches the light of the ring.
   g.quad(p.map(([a,c])=>[a,c,z+.03] as P3),[[.010,.008,.013]])
   if(!low)for(const [m,n] of [[0,1],[1,2],[2,3],[3,0]] as const){const A=p[m],B=p[n],lower=(A[1]+B[1])/2<cy;const w=.16,I=(t:readonly [number,number]):P3=>[cx+(t[0]-cx)*(1-w),cy+(t[1]-cy)*(1-w),z+.05];g.quad([[A[0],A[1],z+.05],[B[0],B[1],z+.05],I(B),I(A)],[lower?[.13,.125,.135]:[.030,.028,.034]])}
  }}
}
