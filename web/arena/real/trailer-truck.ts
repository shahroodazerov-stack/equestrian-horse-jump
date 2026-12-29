// An articulated lorry as it stands behind every show: a cab over the engine with a sloped screen and a rounded nose, five axles
// with tyres, rims and hubs, a trailer of smooth panels with aluminium along its edges, doors with rods, a rail against cyclists,
// a cooling set or a row of windows. The box with a slope on it that `lorry` of bits.ts draws is for places one sees from far away.
import type {P3} from '../body'
import {Face} from '../joinery'
import type {Work} from '../parts'
import {lot,washed} from '../lived'
import {paint} from '../surfaces'
import type * as T from 'three'
const {PI,cos,sin,round,max}=Math,grey=(v:number):P3=>[v,v*.99,v*.965]
type Ring=readonly [radius:number,out:number,m:T.Material]
// What turns about an axle: a list of rings from the inside to the hub. `e`: the side of the lorry, 1 or -1.
function lathe(f:Face,u:number,v:number,o:number,e:number,rings:readonly Ring[],n:number){
 const b=f.b,p=(i:number,a:number):P3=>f.at(u+e*rings[i][1],v+rings[i][0]*sin(a),o+rings[i][0]*cos(a))
 for(let i=1;i<rings.length;i++)for(let j=0;j<n;j++){const a=2*PI*j/n,c=2*PI*(j+1)/n,A=p(i-1,a),B=p(i-1,c),C=p(i,c),D=p(i,a),m=rings[i][2]
  if(rings[i][0]<.004){e>0?b.tri(m,D,B,A):b.tri(m,A,B,C);continue}
  e>0?b.quad(m,D,C,B,A):b.quad(m,A,B,C,D)}
}
function wheel(f:Face,o:number,e:number,n:number,steer:boolean){
 const R=paint('fibre',0x1b1c1e),W=paint('fibre',0x26272a),S=paint('steel',steer?0xb9bdc0:0xa3a8ab),D=paint('steel',0x3c4044),r=.505
 lathe(f,e*1.235,r,o,e,[[r*.95,-.31,R],[r,-.28,R],[r,-.03,R],[r*.95,.004,R],[r*.80,.012,W],[r*.60,0,W],[r*.57,-.012,S],[r*.52,-.05,S],...(steer?[[r*.40,.018,S],[r*.24,.045,S],[r*.20,.085,D],[0,.09,D]]:[[r*.50,-.17,D],[r*.30,-.17,S],[r*.27,-.05,S],[r*.20,-.02,D],[0,-.015,D]]) as Ring[]],n)
 // The nuts of a front wheel stand in a ring on it.
 if(steer&&n>12)for(let i=0;i<10;i++){const a=2*PI*i/10,q=f.turned(e*1.235+e*.036,r+r*.31*sin(a),o+r*.31*cos(a),e*PI/2);q.box(D,-.014,.014,-.014,.014,0,.026,'k')}
}
export type Lorry={c:number,cab:number,/* small windows high up, for horses */horses?:boolean,/* a second colour along the foot of the trailer */band?:number,long?:number}
export function truck(k:Work,x:number,y:number,z:number,yaw:number,q:Lorry){
 const {b,low}=k,f=new Face(b,x,y,z,yaw),r=(i:number)=>lot([x,z,i]),n=low?8:18,L=q.long??10.6,S=paint('steel',q.c),C=paint('steel',q.cab),A=paint('zinc',0xb4b9bb),K=paint('fibre',0x1d1f22),D=paint('steel',0x2b2e32),G=paint('glass',0x1a2329),white=paint('steel',0xe9ebea),red=paint('fibre',0xb3231d),amber=paint('fibre',0xd98a1f)
 // ---- the trailer
 const v0=1.14,v1=4.0,w=1.25
 f.box(S,-w,w,v0,v1,-L,0,'b');f.box(D,-.52,.52,.72,v0,-L+.3,.2,'');f.box(D,-w+.04,w-.04,v0-.10,v0,-L,0,'')
 for(const e of [-1,1]){
  const g=f.turned(e*w,0,-L/2,e*PI/2),h=L/2
  f.box(A,e>0?w-.02:-w-.012,e>0?w+.012:-w+.02,v1-.09,v1+.012,-L-.01,.01,'b');f.box(A,e>0?w-.02:-w-.016,e>0?w+.016:-w+.02,v0-.04,v0+.07,-L-.01,.01,'')
  if(low)continue
  // Panels a stride wide, no two washed alike, and the dirt of the road along their foot.
  const m=max(6,round(L/1.24));for(let i=1;i<m;i++){const u=-h+i*L/m;g.box(D,u-.006,u+.006,v0+.07,v1-.09,.001,.004,'klrtb')}
  washed(b,grey(.74+.10*r(e+3)),()=>g.sheet(S,-h+.03,v0+.07,h-.03,v0+.20+.10*r(e+5),.0045));washed(b,grey(.88),()=>g.sheet(S,-h+.03,v0+.30,h-.03,v0+.46+.12*r(e+7),.003))
  if(q.band!==undefined)g.sheet(paint('steel',q.band),-h+.02,v0+.62,h-.02,v0+1.06,.005)
  for(let i=0;i<=5;i++){const u=-h+.25+i*(L-.5)/5;g.box(amber,u-.05,u+.05,v0-.028,v0+.022,.017,.034,'k')}
  if(q.horses)for(let i=0;i<5;i++){const u=-h+1.3+i*(L-2.6)/4;g.box(D,u-.40,u+.40,2.86,3.34,.004,.020,'k');g.sheet(G,u-.36,2.90,u+.36,3.30,.023);g.box(A,u-.01,u+.01,2.90,3.30,.024,.032,'k')}
  // The rail between the axles, the legs it stands on without a tractor, a box for straps.
  const s=(o:number)=>o+L/2,sg=(o:number)=>e>0?-s(o):s(o),a0=Math.min(sg(-6.5),sg(-2.9)),a1=max(sg(-6.5),sg(-2.9));for(const v of [.56,.86])g.box(A,a0,a1,v,v+.10,-.06,-.03,'');for(let i=0;i<4;i++){const u=a0+.12+i*(a1-a0-.24)/3;g.box(D,u-.03,u+.03,.52,v0-.05,-.10,-.06,'t')}
  f.box(D,e*.86-.07,e*.86+.07,.20,v0-.1,-2.36,-2.22,'t');f.box(A,e*.86-.14,e*.86+.14,.16,.20,-2.43,-2.15,'')
 }
 // The doors at the back: two leaves, four rods with their handles, hinges, lights and a bar under them.
 {const g=f.turned(0,0,-L,PI);if(!low){g.box(D,-.008,.008,v0+.05,v1-.06,0,.006,'k');for(const u of [-.84,-.34,.34,.84]){b.pipe(A,[g.at(u,v0+.06,.045),g.at(u,v1-.10,.045)],.017,6);for(const v of [v0+.12,2.5,v1-.2])g.box(A,u-.05,u+.05,v,v+.07,0,.055,'k')}for(const u of [-.60,.60])g.box(A,u-.26,u+.26,1.72,1.76,.05,.075,'k');for(const e of [-1,1])for(let i=0;i<4;i++)g.box(A,e*1.17-.06,e*1.17+.06,v0+.35+i*.76,v0+.42+i*.76,0,.03,'k')}
  for(const e of [-1,1]){g.box(A,e*(w-.03)-.04,e*(w-.03)+.04,v0,v1,-.02,.03,'k');g.box(red,e*.98-.20,e*.98+.02,.86,.98,.02,.07,'k');g.box(amber,e*1.06-.03,e*1.06+.10,.86,.98,.02,.07,'k');g.box(K,e*.98-.26,e*.98+.26,.28,.80,-.72,-.70,'')}
  g.box(D,-1.2,1.2,.82,1.02,-.05,.02,'k');g.box(A,-1.15,1.15,.44,.58,-.06,0,'');g.box(white,-.26,.26,.66,.77,.02,.03,'k')}
 // The cooling set on the forehead of a box; on the lorry of a stable there is a shelf.
 if(!q.horses){f.box(white,-.98,.98,2.0,3.72,0,.40,'k');if(!low)for(let i=0;i<7;i++)f.box(D,-.80,.80,2.2+i*.12,2.25+i*.12,.40,.41,'k')}
 // ---- the tractor
 f.box(D,-.44,.44,.62,.92,-2.0,2.3,'');f.box(K,-.75,.75,.95,1.10,-1.5,-.7,'')
 for(const e of [-1,1]){b.pipe(A,[f.at(e*.92,.72,-.36),f.at(e*.92,.72,.60)],.30,low?8:16,.30,true);if(!low)for(const o of [-.16,.40])b.pipe(D,[f.at(e*.92,.72,o-.03),f.at(e*.92,.72,o+.03)],.308,16);f.box(K,e*1.1-.13,e*1.1+.13,1.10,1.15,-1.75,-.65,'')}
 // From the back foot of the cab over its roof and down its nose. The corners of the nose are cut off wide.
 const P:readonly (readonly [o:number,v:number])[]=[[.62,.92],[.62,3.02],[.70,3.86],[1.30,3.66],[2.06,3.26],[2.30,3.08],[2.60,1.96],[2.66,1.80],[2.68,1.02],[2.74,.98],[2.74,.60],[2.66,.40]],W=1.22,cut=.20
 const inner=(i:number)=>i<4?W-.03*(i>1?1:0):W-cut,o2=(i:number)=>i<4?P[i][0]:P[i][0]-cut*.92
 for(let i=1;i<P.length;i++){const [a,c]=[P[i-1],P[i]],m=i>9?K:C;b.quad(m,f.at(inner(i-1),a[1],a[0]),f.at(-inner(i-1),a[1],a[0]),f.at(-inner(i),c[1],c[0]),f.at(inner(i),c[1],c[0]))
  for(const e of [-1,1]){const A_=f.at(e*inner(i-1),a[1],a[0]),B_=f.at(e*W,a[1],o2(i-1)),C_=f.at(e*W,c[1],o2(i)),D_=f.at(e*inner(i),c[1],c[0]);if(i<4)continue;e>0?b.quad(m,B_,A_,D_,C_):b.quad(m,A_,B_,C_,D_)}}
 for(const e of [-1,1]){const mid=f.at(e*W,1.9,1.5),pt=(i:number)=>f.at(e*(i<4?inner(i):W),P[i][1],o2(i));for(let i=0;i<P.length;i++){const a=pt(i),c=pt((i+1)%P.length);e>0?b.tri(C,mid,a,c):b.tri(C,mid,c,a)}}
 // ---- glass, grille, lamps
 const t=(v:number,out=.012)=>2.30+(3.08-v)*.30/1.12+out,pane=(u0:number,u1:number,a:number,c:number,m:T.Material,out=.012)=>b.quad(m,f.at(u0,a,t(a,out)),f.at(u1,a,t(a,out)),f.at(u1,c,t(c,out)),f.at(u0,c,t(c,out)))
 pane(-1.0,1.0,2.0,2.98,K,.006);pane(-.96,.96,2.05,2.94,G);f.box(paint('fibre',0x24282d),-1.04,1.04,2.86,3.08,2.36,2.56,'k')
 f.box(K,-.80,.80,1.08,1.74,2.68,2.705,'k');if(!low){for(let i=0;i<5;i++)f.box(i%2?A:C,-.78,.78,1.13+i*.125,1.18+i*.125,2.705,2.725,'k');for(const e of [-1,1])b.pipe(K,[f.at(e*.12,2.03,t(2.03,.03)),f.at(e*.12+.55,2.16,t(2.16,.035))],.010,4)}
 f.box(white,-.26,.26,.66,.77,2.74,2.75,'k');for(const e of [-1,1]){f.box(paint('steel',0xdfe5e8),e*.84-.16,e*.84+.16,.72,.92,2.70,2.755,'k');f.box(K,e*.84-.19,e*.84+.19,.69,.95,2.69,2.748,'k');f.box(paint('fibre',0xe9eef0),e*.84-.13,e*.84+.13,.75,.89,2.75,2.76,'k')}
 for(const e of [-1,1]){const g=f.turned(e*W,0,1.5,e*PI/2),s=(o:number)=>-e*(o-1.5),sheet=(m:T.Material,p:readonly (readonly [number,number])[],out:number)=>{const c=p.map(([o,v])=>g.at(s(o),v,out));e>0?b.quad(m,c[1],c[0],c[3],c[2]):b.quad(m,c[0],c[1],c[2],c[3])}
  sheet(K,[[1.22,1.98],[2.36,1.98],[2.12,2.90],[1.22,2.90]],.006);sheet(G,[[1.27,2.03],[2.29,2.03],[2.08,2.85],[1.27,2.85]],.010)
  if(!low){const line=(o:number,a:number,c:number)=>g.box(D,s(o)-.006,s(o)+.006,a,c,.001,.006,'klr');line(1.16,.98,2.96);line(2.40,1.12,1.96);g.box(K,s(1.30)-.10,s(1.30)+.10,1.80,1.84,.01,.035,'k');for(const v of [.98,1.26])g.box(K,Math.min(s(2.02),s(2.44)),max(s(2.02),s(2.44)),v,v+.07,.002,.012,'k')
   // Two mirrors on their arms.
   b.pipe(K,[f.at(e*1.20,2.82,2.24),f.at(e*1.44,2.80,2.42)],.018,5);b.pipe(K,[f.at(e*1.20,2.10,2.36),f.at(e*1.44,2.12,2.42)],.018,5)}
  b.slab(K,...f.at(e*1.47,2.52,2.40),.20,.46,.10,'');b.slab(K,...f.at(e*1.47,2.16,2.40),.20,.20,.10,'')
  // The arch over the front wheel is dark inside.
  lathe(f,e*(W+.004),.505,1.70,e,[[.63,0,K],[.63,.012,K],[0,.012,K]],n)}
 for(const e of [-1,1]){wheel(f,1.70,e,n,true);for(const o of [-1.2,-L+3.1,-L+1.9,-L+.8])wheel(f,o,e,n,false)}
}
