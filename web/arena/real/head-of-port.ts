// The quay between the show of Monaco and Sainte-Dévote: a second ring of sand, the harbour pool with its diving tower, the horses' tents on the
// terrace of the boulevard, and the road of the race between them and the boats. Everything lies where it lay in the week of the show when the country
// was last photographed from above (BD ORTHO, IGN), how high it stands and what it looks like is from the picture the show took from the air.
import type {Corner} from '../../../content/small'
import {lot,washed} from '../lived'
import type {P3} from '../body'
import type {Work} from '../parts'
import {paint} from '../surfaces'
import {facing,lorry} from './bits'
import {hall,handrail,pagoda} from './marquee'
import {slabs} from './yard'
import type {Parked} from './cars'
import type {Lit} from './town-lamps'

const {sin,cos,PI,hypot,max,min,round,floor}=Math
const terrace=3.5
// The wall that carries the terrace, from the ring's end to the roundabout; the edge of the quay; the line of pines on the boulevard. All of them by z.
const wall:readonly Corner[]=[[37,134],[34.5,157],[36,178],[31,228],[24,250],[20,262],[14,300],[8,307],[3,325],[-5,343],[-17,362],[-32,383],[-50,404]]
const edge:readonly Corner[]=[[-9,134],[-15,144],[-19.7,180],[-20.5,206],[-26,240],[-30,284],[-26,295],[-18,302],[-7,304.5],[-12.6,325],[-19.6,343],[-29.2,362],[-47.7,389],[-64,406]]
const kerb:readonly Corner[]=edge.map(([x,z])=>[x+(z>205&&z<300?6.8:4.6),z])
const pines:readonly Corner[]=[[62,134],[62,150],[60,225],[55,262],[50,290],[34,330],[12,365],[-10,398],[-24,411]]
const foot:readonly Corner[]=[[30,134],[30.5,150],[1.5,152],[-1.5,180],[-9.5,240],[-3,248.5],[23,251]]
const at=(l:readonly Corner[],z:number)=>{if(z<=l[0][1])return l[0][0];for(let i=1;i<l.length;i++)if(z<=l[i][1]){const [a,c]=[l[i-1],l[i]];return a[0]+(c[0]-a[0])*(z-a[1])/(c[1]-a[1])}return l[l.length-1][0]}
// The survey reads the roofs of the tents and the trees as a slope. The quay is level, and so is the terrace, as far as the pines.
export const level=(x:number,z:number,y:number)=>{
 if(z<134||z>424||x>75)return y
 const w=at(wall,z),p=at(pines,z);if(x<at(edge,z)+5)return min(y,0)
 return x<w-1?min(y,-.3):min(y,terrace-.3+max(0,x-p)*.45)
}
const grey=(t:number):P3=>[t,t*.995,t*.985]
export function headOfPort(k:Work,night:boolean){
 const {b,low}=k,C=paint('concrete',0xc4bfb2),P=paint('precast',0xd8cbb2),A=paint('render',0x5f5f61),D=paint('steel',0x1b1d20),W=paint('steel',0xe9e9e4),far={...k,low:true}
 // ---- the ground: asphalt from the boats to the wall and on the terrace, pale slabs round the pool and along the edge of the quay
 const lay=(l:readonly Corner[],r:readonly Corner[],y:number,z0:number,z1:number,inset:number,m:typeof A,o:Parameters<typeof slabs>[4])=>{
  const zs=[...new Set([z0,z1,...l.map(q=>q[1]),...r.map(q=>q[1])].filter(z=>z>=z0&&z<=z1))].sort((a,c)=>a-c)
  for(let i=1;i<zs.length;i++){const a=zs[i-1],c=zs[i],L0=at(l,a)+inset,L1=at(l,c)+inset,R0=at(r,a),R1=at(r,c);if(L0>=R0&&L1>=R1)continue;slabs(b,m,[[L0,a],[min(L1,R1),c],[R1,c],[max(R0,L0),a]],y,o)}}
 const worn=(i:number,j:number,x:number,z:number)=>grey(.92+.12*lot([i,1,71])+.06*sin(z*.17+i)+(lot([i,j,72])<.12?-.2:lot([i,j,73])<.06?.24:0))
 const road={w:3.4,d:9.5,yaw:.1,tone:worn},stone={w:2.4,d:2.4,yaw:-.16,tone:(i:number,j:number):P3=>{const t=.84+.18*lot([i,j,74])-(lot([i,j,75])<.07?.16:0);return [t,t*.985,t*.95]}}
 lay(kerb,foot,.14,134,251,0,A,road);lay(kerb,wall,.14,251,404,0,A,road);lay(wall,pines,terrace,134,404,.2,A,road);lay(foot,wall,.16,152,250,0,P,stone)
 // White lines of the race track; it goes round the pool.
 const line=(pts:readonly Corner[],w=.18)=>{for(let i=1;i<pts.length;i++){const {f,L}=facing(b,pts[i-1],pts[i]);b.quad(W,f.at(0,.19,0),f.at(L,.19,0),f.at(L,.19,-w),f.at(0,.19,-w))}}
 const track:readonly Corner[]=[[2,136],[-6,152],[-8.5,180],[-14,226],[-13,244],[-5,262],[-1.5,284],[-3,303],[-7,324],[-15,343],[-26,361],[-42,382],[-59,400]]
 line(track);line([[9,141],[1.1,152.5],[-2,180],[-10,240],[-4,249.5],[7,262],[9.8,285],[6.8,305],[1.8,325],[-6.2,343],[-18,362],[-33,383],[-51,403]])
 // The boulevard behind the pines, four lanes, with a pavement towards the houses.
 {const near:readonly Corner[]=[[60,-30],[62,-8],[67.5,8],[70.5,30],[72.5,60],[74.5,92],[74,150],[72,200],[68,240],[61,275],[54.5,300]],away=near.map(([x,z]):Corner=>[x+13.2,z+(z>240?3:0)]);lay(near,away,terrace+.13,-30,300,0,A,road);lay(away,away.map(([x,z]):Corner=>[x+4.4,z]),terrace+.20,-30,300,0,P,stone)
  for(let i=1;i<near.length;i++)for(const [t,dash] of [[.02,0],[.27,1],[.51,0],[.76,1],[.98,0]] as const){const q=(j:number):Corner=>[near[j][0]+(away[j][0]-near[j][0])*t,near[j][1]+(away[j][1]-near[j][1])*t],{f,L}=facing(b,q(i-1),q(i),terrace);for(let u=0;u<L;u+=dash?7:L)b.quad(W,f.at(u,.17,.07),f.at(min(L,u+(dash?3:L)),.17,.07),f.at(min(L,u+(dash?3:L)),.17,-.07),f.at(u,.17,-.07))}}
 // ---- the wall of the terrace: raw concrete with a rail, and the garages under it stand open
 for(let i=1;i<wall.length;i++){const [a,c]=[wall[i-1],wall[i]],{f,L}=facing(b,a,c),n=max(1,round(L/7.4)),H=terrace+.35
  for(let j=0;j<n;j++){const u=L*j/n,v=L*(j+1)/n,open=a[1]>240&&lot([i,j,76])<.74,t=.80+.16*lot([i,j,77]);washed(b,grey(t),()=>{
   if(!open){f.box(C,u,v,0,H,-.5,0,'kb');return}
   f.box(C,u,u+.75,0,H,-.5,0,'kb');f.box(C,v-.75,v,0,H,-.5,0,'kb');f.box(C,u+.75,v-.75,2.75,H,-.5,0,'kb')})
   if(open){b.quad(D,f.at(u+.75,0,-.48),f.at(v-.75,0,-.48),f.at(v-.75,2.75,-.48),f.at(u+.75,2.75,-.48));if(lot([i,j,78])<.55)f.box(paint('sheet',[0x9aa0a2,0xd8d6cf,0x2c3a55][floor(3*lot([i,j,79]))]),u+.8,v-.8,.05,1.0+1.7*lot([i,j,80]),-.4,-.32,'kb')}}
  f.box(paint('concrete',0xd8d3c6),0,L,H,H+.12,-.6,.08,'b');if(!low)handrail(k,[f.at(.1,H+.12,-.2),f.at(L-.1,H+.12,-.2)],.95,paint('zinc',0xb9bec0),a[1]>240?3.6:2.4)}
 // ---- the horses' tents: gable beside gable, their backs to the pines, a blue skirt towards the road
 const row=(a:Corner,c:Corner,n:number,d:number,y:number,q:Work,seed:number)=>{const {f,L}=facing(b,a,c,y),w=L/n
  for(let i=0;i<n;i++){const r=(j:number)=>lot([seed,i,j]),h=2.75+.10*r(1);hall(q,f,{u0:i*w+.03,u1:(i+1)*w-.03,d:d-.5*r(2),h,rise:1.75+.15*r(3),roof:'deep',bay:4.8,sides:r(4)<.42?'owww':'wwww',cloth:r(5)<.2?0xe3e1d8:0xeeeeea,inner:0xcfcdc4,wall:0xe6e6e1,hem:.3})
   if(r(4)<.42){f.box(D,i*w+.3,(i+1)*w-.3,.02,h-.2,-1.3,-1.25,'b');b.leaf(paint('canvas',0x24345c),f.at(i*w+.2,.05,-.3),f.at((i+1)*w-.2,.05,-.3),f.at((i+1)*w-.2,.95,-.3),f.at(i*w+.2,.95,-.3))}
   // A fan stands on a crate, straw and a barrow by the door.
   if(!low&&r(6)<.6){f.box(paint('canvas',0xc8a95e),i*w+1,i*w+2.1,.02,.52,.5,1.0,'b');f.box(paint('timber',0x3c5a44),(i+1)*w-2.2,(i+1)*w-1.1,.02,.62,.4,1.0,'b')}}}
 row([41.5,153],[36.2,206],8,18.6,terrace,k,81);row([15.5,304],[11,321],2,17.6,terrace,far,82);row([8.5,326],[1.2,343.5],2,18.6,terrace,far,83);row([-.6,346.5],[-17.4,376],4,18.4,terrace,far,84);row([-19,381.5],[-35.5,404.5],3,18,terrace,far,85)
 // What is left of the frame of a ninth and a tenth, not covered yet.
 {const {f}=facing(b,[36.2,207],[35.2,218],terrace),Z=paint('zinc',0x9fa5a5);for(const u of [0,5.4,10.8])for(const o of [0,-6,-12,-18]){b.bar(Z,f.at(u,0,o),f.at(u,2.75,o),.1,.1,false);if(o)b.bar(Z,f.at(u,2.75,o),f.at(u,2.75,o+6),.1,.1,false);if(u)for(const [p,q] of [[-5.4,-2.7],[-2.7,0]])b.bar(Z,f.at(u+p,p<-3?2.75:4.4,o),f.at(u+q,q<0?4.4:2.75,o),.1,.1,false)}}
 // Where the riders wait for the upper ring: one white tent with its open side to the sand.
 {const {f,L}=facing(b,[61.2,86.4],[46.2,85.6],terrace);hall(k,f,{u0:0,u1:L,d:10.6,h:3,rise:1.7,roof:'along',bay:5,sides:'oggw',cloth:0xeeeeea,wall:0xb3202a,hem:.35})}
 // The end of the upper ring: small white points and the horses' water.
 {const {f}=facing(b,[59.5,142.6],[44,141.4],terrace);for(let i=0;i<4;i++)pagoda(k,f,{u:2+3.85*i,s:3.7,h:2.3,rise:1.5+.2*lot([i,1,86]),walls:'k',wall:0xe3e4e2});const g=facing(b,[60,133],[60,141],terrace).f;for(let i=0;i<2;i++)pagoda(k,g,{u:2+3.9*i,s:3.6,h:2.3,rise:1.6,walls:'k',wall:0x26304f})}
 // ---- the pool
 const Q=[[10.5,177],[28,178.6],[22,226],[3,224]] as const,Y=.17,blue=paint('glass',night?0x0d2f3a:0x3fb7c8),pale=paint('stone',0xf0f1ec)
 b.quad(blue,[Q[0][0],Y+.03,Q[0][1]],[Q[3][0],Y+.03,Q[3][1]],[Q[2][0],Y+.03,Q[2][1]],[Q[1][0],Y+.03,Q[1][1]])
 for(let i=0;i<4;i++){const {f,L}=facing(b,Q[i],Q[(i+1)%4],Y);f.box(pale,-.3,L+.3,0,.14,-.45,.15,'b')}
 // Steps of concrete for two thousand on the side of the town.
 {const {f,L}=facing(b,[28.6,180],[24.2,227],.15);for(let i=0;i<6;i++)washed(b,grey(.96-.03*i+.05*lot([i,5,87])),()=>f.box(P,i*.2,L-i*.3,0,.55*(i+1),-1.1*(i+1)-.02,-1.1*i,'kb'));for(let i=0;i<(low?0:5);i++)handrail(k,[f.at(4+i*9.6,.2,.1),f.at(4+i*9.6,3.5,-6.4)],.9,W,3)}
 // The diving tower: two tall fins the colour of sand that lean away from each other, boards at three, five and ten metres between them, a ladder behind.
 {const S=paint('render',0xd9c594),{f}=facing(b,[24.6,173.6],[18.4,172.6],.15),n=low?5:12,fin=(u0:number,lean:number,H:number)=>{const p=(t:number):P3=>f.at(u0+lean*(t*t*1.5-.35*sin(PI*t)),H*t,-1.6+1.1*sin(PI*t*.9));const q=(t:number,e:number,w:number):P3=>{const a=p(t),d=f.way(w*.21,0,e*(.95-.55*t));return [a[0]+d[0],a[1],a[2]+d[2]]};for(let i=0;i<n;i++){const t=i/n,v=(i+1)/n;b.quad(S,q(t,1,-1),q(t,1,1),q(v,1,1),q(v,1,-1));b.quad(S,q(t,-1,1),q(t,-1,-1),q(v,-1,-1),q(v,-1,1));for(const w of [-1,1])w>0?b.quad(S,q(t,1,1),q(t,-1,1),q(v,-1,1),q(v,1,1)):b.quad(S,q(t,-1,-1),q(t,1,-1),q(v,1,-1),q(v,-1,-1))}b.quad(S,q(1,1,-1),q(1,1,1),q(1,-1,1),q(1,-1,-1))}
  fin(1.1,-1,13.4);fin(5.0,1,12.2);for(const [v,o,w] of [[3,2.6,1.9],[5,2.9,2.1],[10,3.3,2.6]] as const){f.box(pale,3.05-w/2,3.05+w/2,v-.22,v,-2.2,o,'');if(!low)for(const e of [-1,1])handrail(k,[f.at(3.05+e*w/2,v,-2),f.at(3.05+e*w/2,v,o-.9)],1,W,2)}
  for(const u of [2.7,3.4])b.pipe(W,[f.at(u,0,-2.4),f.at(u,10.6,-2.1)],.05,5);if(!low)for(let i=1;i<30;i++)b.bar(W,f.at(2.7,i*.34,-2.37),f.at(3.4,i*.34,-2.37),.04,.04,false)}
 // The slide: two turns of pale blue fibre on posts.
 {const T=paint('fibre',0xa9cbd8),pts:P3[]=[],n=low?16:46;for(let i=0;i<=n;i++){const t=i/n,a=-.4-2*2*PI*t,one=t<.5,cx=one?15.6:9.6;pts.push([cx+3.1*cos(one?a:PI-a)*(one?1:-1)*-1,6.4-5.6*t,168.6+3.1*sin(a)+(t>.93?(t-.93)*60:0)])}b.pipe(T,pts,.55,low?6:9,.55,true);for(let i=3;i<n;i+=low?5:7)b.pipe(paint('steel',0xcfd6d8),[[pts[i][0],.15,pts[i][2]],[pts[i][0],pts[i][1]-.4,pts[i][2]]],.09,5)}
 // The bar by the tower under a flat black roof, open to three sides.
 {const {f,L}=facing(b,[26.2,160],[25.4,172],.15);f.box(D,-.4,L+.4,3.3,3.72,-6.4,.6,'');f.box(paint('render',0x3a3f45),0,L,0,3.3,-6.1,-5.8,'b');for(const u of [.2,L/3,2*L/3,L-.2])for(const o of [-.1,-3])f.box(W,u-.08,u+.08,0,3.3,o-.08,o+.08,'bt');f.box(paint('timber',0x8d7a62),1.4,L-1.4,0,1.1,-3.9,-3.2,'b');f.box(pale,1.3,L-1.3,1.1,1.16,-4.0,-3.0,'')}
 // The changing rooms across the end under a long white roof, blue beds before them in three rows, parasols along the sea side.
 {const {f,L}=facing(b,[22.6,243.4],[-7.4,240.6],.15);f.box(paint('render',0xe9e6dc),0,L,0,2.7,-6,-3,'b');f.box(paint('sheet',0xf1f1ee),-.6,L+.6,2.75,3.05,-6.6,.4,'');const n=9;for(let i=0;i<=n;i++)f.box(W,L*i/n-.07,L*i/n+.07,0,2.75,-.2,-.06,'bt');for(let i=0;i<n;i++)f.box(i%3===1?paint('glass',0x33434a):paint('timber',0x3f6f9a),L*(i+.28)/n,L*(i+.72)/n,.02,2.15,-3,-2.95,'kb')
  if(!low)for(let j=0;j<3;j++)for(let i=0;i<17;i++){if(lot([i,j,88])<.1)continue;const u=1.4+i*1.66+.2*lot([i,j,89]),o=4.2+3.1*j+.2*lot([j,i,90]);f.box(paint('canvas',lot([i,j,91])<.8?0x2f5fa3:0xe8e6dd),u-.31,u+.31,.24,.32,o-.95,o+.55,'b');b.quad(paint('canvas',0x2f5fa3),f.at(u-.31,.32,o-.45),f.at(u+.31,.32,o-.45),f.at(u+.31,.78,o-.98),f.at(u-.31,.78,o-.98))}}
 for(const [x,z,s] of [[4.6,158.4,3.6],[8.6,159,3.6],[17,157.6,4.2]] as const)pagoda(k,facing(b,[x-s/2,z],[x+s/2,z],.15).f,{u:s/2,s,h:2.3,rise:1.8,walls:''})
 // ---- on the quay: the long white tent beside the water, two lorries at the wall of the pool, and the people of the port
 {const {f,L}=facing(b,[-14.6,146],[-18.6,178.6],.1);hall(k,f,{u0:0,u1:L,d:5.6,h:2.6,rise:1.35,roof:'along',bay:4.1,sides:'gwgw',cloth:0xe9e9e4,wall:0xe6e6e1})}
 lorry(k,-3.6,.14,176,PI+.11,0xe8e8e4,0xb3202a);lorry(k,-5.4,.14,193,PI+.11,0xe8e8e4,0xb3202a);lorry(k,-34,.14,190.5,-1.45,0x2a3f68,0xe8e8e4);lorry(k,33,terrace+.02,247,.5,0xe2e2dd,0x2a3f68);lorry(k,38,terrace+.02,263,-.9,0x9a2027,0xe8e8e4)
 // Fences of other classes lean at the end of the lower ring.
 for(let i=0;i<(low?6:20);i++){const r=(j:number)=>lot([i,j,92]),x=1.5+25*r(1),z=131.6+3.4*r(2),y=.02,a=.5*(r(3)-.5),q=(u:number,v:number):P3=>[x+u*cos(a),y+v,z-u*sin(a)],m=paint('timber',[0xb01c26,0x20407a,0xe9e6dc,0xd59b2a,0x3c7a4a][floor(5*r(4))]);for(const e of [-1,1]){b.slab(m,q(e*1.6,0)[0],y+.75,q(e*1.6,0)[2],.5,1.5,.08,'b');b.slab(D,q(e*1.6,0)[0],y+.05,q(e*1.6,0)[2],.5,.1,.6,'b')}for(const v of [.35,.75,1.15])b.pipe(r(5+v)<.5?W:m,[q(-1.5,v),q(1.5,v)],.05,5)}
 // The heap of quarry stone before the bend, thrown and not laid.
 {const S=paint('stone',0xc4b8a2),bank=edge.filter(([,z])=>z>205&&z<303);for(let i=1;i<bank.length;i++){const [a,c]=[bank[i-1],bank[i]],l=hypot(c[0]-a[0],c[1]-a[1]),n=round(l/(low?3.2:1.25));for(let j=0;j<n;j++)for(let e=0;e<(low?2:4);e++){const r=(q:number)=>lot([i*97+j,e,q]),t=(j+r(1))/n,nx=(c[1]-a[1])/l,nz=-(c[0]-a[0])/l,o=(low?.6+2.6*e:.3+1.45*e)+1.1*r(2),s=.62+.62*r(3)**2,x=a[0]+(c[0]-a[0])*t+nx*o,z=a[1]+(c[1]-a[1])*t+nz*o,y=-.55+.34*min(e,2)+.35*r(4)
  washed(b,grey(.66+.38*r(5)),()=>{const m=5,turn=r(6)*6,v=(k:number,h:number,w:number):P3=>{const g=turn+k%m*2*PI/m+.5*(r(20+k%m)-.5);return [x+s*w*cos(g)*(.75+.5*r(7+k%m)),y+s*(h+.22*(r(13+k%m)-.5)),z+s*w*sin(g)*(.75+.5*r(7+k%m))]},top:P3=[x+.3*s*(r(30)-.5),y+.86*s,z+.3*s*(r(31)-.5)];for(let k=0;k<m;k++){const p=v(k,-.5,.95),q=v(k+1,-.5,.95),g=v(k,.45,.88),h=v(k+1,.45,.88);b.quad(S,q,p,g,h);b.tri(S,h,g,top)}})}}}
 for(let i=0;i<(low?14:46);i++){const r=(j:number)=>lot([i,j,93]);if(i%3===0)k.person(39-6*r(1)*.4,terrace+.02,154+50*r(2),false,6.283*r(3));else if(i%3===1)k.person(-1+26*r(1),.17,r(2)<.5?160+14*r(4):229+8*r(4),false,6.283*r(3));else{const z=150+90*r(2);k.person(at(edge,z)+5+4*r(1),.15,z,false,r(3)<.5?PI+.1:.1)}}
}
// Poles of nineteen metres between the pool and the tents.
export const tallPoles=()=>Array.from({length:9},(_,i)=>({x:37.4-1.02*i,z:178+5.55*i+.5*sin(i*4),y:terrace-.05,h:18.6+.25*sin(i*3),w:3.5,team:'house'}))
// Cars where the aerial picture has them: along the wall of the pool, on the mole, on the terrace, and round the bend.
export const parked=():Parked[]=>{const out:Parked[]=[],r=(i:number,j:number)=>lot([i,j,94])
 for(let i=0,z=204;z<238;i++,z+=5.4+1.6*r(i,1))out.push({x:at(foot,z)-1.5,z,yaw:-.12+(r(i,2)<.5?PI:0),y:.14,kind:r(i,3)<.3?2:undefined})
 for(let i=0;i<11;i++)if(r(i,4)<.85)out.push({x:-28-4.6*i,z:184.5+.12*i*4.6*-.9+(i%2?11:0),yaw:.12+(r(i,5)<.5?PI:0),y:.0})
 for(let i=0;i<17;i++)out.push({x:30+15*r(i,6),z:234+3.4*i,yaw:[.45,-.9,1.6,.1][i%4]+.2*r(i,7),y:terrace+.02,kind:r(i,8)<.5?2:undefined})
 for(let i=0;i<9;i++)out.push({x:-21+1.7*i+2*r(i,9),z:258+3.8*i+3*r(i,10),yaw:.9*(r(i,11)-.5)+(i%2?PI/2:0),y:.15,tone:i===4?0x8f2a22:undefined,kind:i%3===1?1:2})
 for(let i=0;i<8;i++){const z=300+12.5*i+5*r(i,12);out.push({x:at(edge,z)+9+2*r(i,13),z,yaw:-.45-.3*i/8,y:.15})}
 // On the terrace beside the ring: vans of the television and of the farriers behind the jury, guests' cars under the pines.
 for(const [x,z,yaw,kind] of [[34,-31,.5,1],[38,-27.5,.55,0],[39.4,-24.8,.55,1],[21,-34.6,1.1,2],[21.6,-41.2,.2,2],[33.2,-33.4,1.1,2],[34.8,-14.6,.45,2],[45.2,-14.2,.5,2],[46.8,-8.6,.4,2],[55,-18.4,.1,1],[55.6,-12.4,.1,0],[54.8,21.6,.35,1],[54.4,26,.35,0],[57.6,42.2,-1.2,1],[59.8,54.4,.1,2],[60.2,65.6,1.5,1],[58.2,61,1.4,0],[56,47.2,1.2,1]] as const)out.push({x,z,yaw,y:terrace+.02,kind})
 return out}
// After dark: a lamp in every third tent, bulkheads on the wall over the road, the street lamps of the quay.
export const quayLamps=():Lit[]=>{const warm=[1,.66,.34] as const,white=[1,.90,.72] as const,out:Lit[]=[]
 for(let i=0;i<8;i++)if(lot([i,1,95])<.62)out.push({at:[41.2-.66*i,terrace+2.3,156.4+6.6*i],dye:white,size:.8})
 for(let z=262;z<402;z+=8.5)if(lot([floor(z),2,95])<.7)out.push({at:[at(wall,z)-.4,2.7,z],dye:warm,size:.6})
 for(let z=150;z<400;z+=27)out.push({at:[at(edge,z)+4.2,7.4,z],dye:warm,size:1.0})
 for(const [x,z] of [[26,162],[25.7,166],[25.4,170],[18,243],[8,242],[-2,241]] as const)out.push({at:[x,3,z],dye:white,size:.55});return out}
