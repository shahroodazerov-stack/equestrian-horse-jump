// What stands at the water in a harbour town: the great arch, sheds on piles, warehouses of yellow
// stone, a turret on a mast, and a quay for the ships.
import {luck,part,type Kit,type P3,Site} from './kit'
import {fringe,ring} from './roofs'
import {stained,type Look} from './towers'

const {sin,cos,abs,max,round,hypot,atan2,PI}=Math
type XZ=[number,number]
// A square bar with all its sides, so that it has a lit one and a dark one.
export function beam(k:Kit,a:P3,b:P3,w:number,h:number,skin:number,tint:number,kind:number=part.plain){
 const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hypot(...d)||1,t=d.map(v=>v/l),s=abs(t[1])>.985?[1,0,0]:(()=>{const q=hypot(t[0],t[2]);return [-t[2]/q,0,t[0]/q]})(),u=[s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]]
 const at=(p:P3,i:number,j:number):P3=>[p[0]+s[0]*i*w/2+u[0]*j*h/2,p[1]+s[1]*i*w/2+u[1]*j*h/2,p[2]+s[2]*i*w/2+u[2]*j*h/2],c=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let i=0;i<4;i++){const [e,f]=[c[i],c[(i+1)%4]];k.wall([at(a,e[0],e[1]),at(a,f[0],f[1]),at(b,f[0],f[1]),at(b,e[0],e[1])],skin,kind,tint)}
}
// ---------------------------------------------------------------- the arch
// Two ribs of steel sixteen metres deep at the crown and sixty at the foot, laced and braced, and the
// road hung below them on rods. Four towers of granite that carry nothing.
export function archway(k:Kit,A:XZ,B:XZ,low:boolean){
 const L=hypot(B[0]-A[0],B[1]-A[1]),s=new Site(k,(A[0]+B[0])/2,(A[1]+B[1])/2,atan2(-(B[1]-A[1])/L,(B[0]-A[0])/L),'arch'),n=low?14:28,o=14,deck=39,S=k.skin({form:4,wall:0x59656c,storey:6,bay:6,wide:3,tall:3,aged:.6,flood:[deck,70,.22,3.4]}),G=k.skin({form:4,wall:0xb5a488,trim:0x9c8c72,storey:2.4,bay:3,wide:2,tall:2,aged:.9,flood:[0,78,.8,3.0]})
 const p=(t:number,y:number,w:number)=>s.at((t-.5)*L,y,w),lo=(t:number)=>9+85*4*t*(1-t),hi=(t:number)=>47+63*(4*t*(1-t))**.90,iron=0x66737a,dark=0x4b565c,pale=0x7b888e
 for(const w of [o,-o])for(let i=0;i<n;i++){
  const a=i/n,b=(i+1)/n;beam(k,p(a,lo(a),w),p(b,lo(b),w),2.2,3.4,S,iron);beam(k,p(a,hi(a),w),p(b,hi(b),w),1.8,2.6,S,pale);beam(k,p(a,lo(a),w),p(a,hi(a),w),1.3,1.5,S,iron)
  // The slopes lean to the crown from either side.
  beam(k,i<n/2?p(a,hi(a),w):p(a,lo(a),w),i<n/2?p(b,lo(b),w):p(b,hi(b),w),1.1,1.3,S,iron)
  if(i&&lo(a)>deck+4)beam(k,p(a,lo(a),w),p(a,deck,w),.55,.55,S,dark);else if(i)beam(k,p(a,lo(a),w),p(a,deck,w),1.2,1.4,S,dark)
 }
 // Wind bracing between the ribs, over the heads of the trains.
 for(let i=0;i<=n;i++){const t=i/n;for(const y of [lo(t),hi(t)])if(y>deck+9||y===hi(t))beam(k,p(t,y,-o),p(t,y,o),.9,1,S,dark);if(i<n&&!low){const e=(i+1)/n;beam(k,p(t,hi(t),-o),p(e,hi(e),o),.6,.6,S,dark);beam(k,p(t,hi(t),o),p(e,hi(e),-o),.6,.6,S,dark);if(lo(t)>deck+9&&lo(e)>deck+9)beam(k,p(t,lo(t),-o),p(e,lo(e),o),.6,.6,S,dark)}}
 // The road: a girder on each side with its lattice, dark below, a fence and its lamps on top.
 const a0=-.5*L-190,a1=.5*L+190;for(const w of [o+3,-o-3]){s.box(a0,a1,w-.4,w+.4,deck-3.4,deck-2.4,S,part.plain,iron);s.box(a0,a1,w-.4,w+.4,deck+.4,deck+1.2,S,part.plain,pale);if(w>0||!low)for(let u=a0,i=0;u<a1;u+=low?16:8,i++){const q=low?16:8;s.strut([u,i%2?deck-2.4:deck+.4,w+.3],[u+q,i%2?deck+.4:deck-2.4,w+.3],.32,S,iron);s.strut([u,deck-2.4,w+.3],[u,deck+.4,w+.3],.26,S,iron)}s.box(a0,a1,w-.1,w+.1,deck+1.2,deck+3.1,S,part.plain,0x8d979a)}
 s.box(a0,a1,-o-2.6,o+2.6,deck-2.2,deck-.6,S,part.plain,0x2e3538);if(!low)for(let u=-L*.46;u<L*.46;u+=L/n)s.box(u-.5,u+.5,-o-2,o+2,deck-3.6,deck-2.2,S,part.plain,dark)
 for(const e of [-1,1])for(let i=0;i<4;i++){const u=e*(L/2+50+i*44);for(const w of [-9,9]){s.lump(u-2.6,u+2.6,w-3,w+3,-3,deck-3.4,G,0xb09e80);s.lump(u-3.2,u+3.2,w-3.6,w+3.6,deck-5,deck-3.4,G,0xc2b193)}}
 // The towers stand in pairs. Each has two steps, a slit for the stair, a crown with a deep edge.
 for(const e of [-1,1])for(const w of [-22,22]){const u=e*(L/2+13);s.box(u-10,u+10,w-9,w+9,-4,deck-8,G);s.lump(u-10.6,u+10.6,w-9.6,w+9.6,deck-8.6,deck-7,G,0xc8b798);s.box(u-8.4,u+8.4,w-7.4,w+7.4,deck-7,70,G);for(const [y,g,h] of [[deck+4,.7,1.2],[69,1.5,1.9],[70.9,.8,2.6]])s.lump(u-8.4-g,u+8.4+g,w-7.4-g,w+7.4+g,y,y+h,G,0xc6b596);s.box(u-6.4,u+6.4,w-5.6,w+5.6,73,78.5,G);s.lump(u-7,u+7,w-6.2,w+6.2,78.3,79.6,G,0xcdbd9f)
  for(const q of [-4.2,0,4.2])s.lump(u+q-.8,u+q+.8,w+7.3,w+7.55,q?52:47,q?64:66,G,0x2a2622);for(const q of [-1,1])s.lump(u+q*7.2-1.1,u+q*7.2+1.1,w+7.2,w+8,deck+5.2,69,G,0xbcab8c);s.lump(u-2.6,u+2.6,w+8.9,w+9.2,4,18,G,0x2a2622)}
 for(let i=0;i<(low?8:20);i++){const t=(i+.5)/(low?8:20);s.lamp((t-.5)*(L+300),deck+5,o+3,0xffd9a0,1.3)}for(const e of [-1,1]){s.lamp(0,hi(.5)+4,e*o,0xff2a14,4,1,1.2);s.strut([e*3,hi(.5),o],[e*3,hi(.5)+16,o],.25,S,0xd8d8d0);k.wall([s.at(e*3,hi(.5)+9.6,o),s.at(e*3+9,hi(.5)+9,o+1),s.at(e*3+9,hi(.5)+15,o+1),s.at(e*3,hi(.5)+15.6,o)],S,part.plain,e<0?0x27407a:0xa8392e)}
}
// ---------------------------------------------------------------- sheds on piles
// Two floors of old boards two hundred metres out over the water, with sliding doors, and the gable that everybody paints.
export function wharf(s:Site,o:Look){
 const {W,D,low,seed}=o,k=s.k,a=W/2,d=D/2,y=2.6,wall=o.wall??0x5f7f86,trim=0xe6dfcc,roof=0x8d918d,f=k.skin({form:0,wall,trim,glass:0x232c30,storey:4.6,bay:5.2,wide:2.6,tall:2.4,sill:1.1,reveal:.2,foot:0,aged:.95,use:2,lit:.5,warm:3,seed:luck(seed,7),away:o.away??0}),p=part.plain
 s.box(-a,a,-d,d,y,y+9.4,f);for(let u=-a,i=0;u<=a;u+=low?9:4.5,i++)for(const w of [d-.4,-d+.4])s.lump(u-.32,u+.32,w-.3,w+.3,-3,y,f,0x3c342c);s.lump(-a-1,a+1,-d-3,d+3,y-.5,y,f,0x857663);s.lump(-a-1,a+1,d+2.8,d+3,-.6,y-.5,f,0x1c1a18)
 // Long roofs with a row of lights along the ridge, gables on the end and over every fourth door.
 const P=(u:number,v:number,w:number)=>s.at(u,v,w),e=y+9.4,h=D*.26;k.wall([P(-a-.8,e,d+.9),P(a+.8,e,d+.9),P(a+.8,e+h,0),P(-a-.8,e+h,0)],f,p,roof);k.wall([P(a+.8,e,-d-.9),P(-a-.8,e,-d-.9),P(-a-.8,e+h,0),P(a+.8,e+h,0)],f,p,roof);for(const q of [-1,1]){const t:P3[]=[P(q*a,e,d),P(q*a,e,-d),P(q*a,e+h,0)];k.wall(q>0?t:[t[1],t[0],t[2]],f,p,stained(wall,1.1))}
 s.lump(-a*.8,a*.8,-1.6,1.6,e+h-.5,e+h+1.7,f,trim);if(!low)for(let i=0,n=round(W/26);i<n;i++){const u=-a+(i+.5)*W/n,g=4.6;k.wall([P(u-g,e-.2,d+.3),P(u+g,e-.2,d+.3),P(u,e+4,d+.3)],f,p,i%3?trim:stained(wall,1.2));k.wall([P(u,e+4.2,d+.6),P(u,e+4.2,d*.1),P(u-g-.4,e-.3,d*.4),P(u-g-.4,e-.3,d+.6)],f,p,stained(roof,.86));k.wall([P(u,e+4.2,d*.1),P(u,e+4.2,d+.6),P(u+g+.4,e-.3,d+.6),P(u+g+.4,e-.3,d*.4)],f,p,stained(roof,1.06));s.lump(u-1.7,u+1.7,d,d+.3,y,y+3.8,f,[0x7d3a2c,0x35545c,0x6f6a58][i%3])}
 s.lump(-a-.3,a+.3,d,d+.5,y+4.4,y+4.9,f,trim);for(let i=0;i<6;i++)s.lamp(-a+(i+.5)*W/6,y+3.8,d+2,0xffd49a,.9)
}
// ---------------------------------------------------------------- the turret
// A basket of gold on a stalk of tubes, tied to the roof below it by a net of cables. For ten years nothing was higher.
export function lookout(s:Site,o:Look){
 const {H,low}=o,k=s.k,n=low?10:22,c=k.skin({form:4,wall:0xb9a06a,storey:6,bay:3,wide:2,tall:2,aged:.5,away:o.away??0,flood:[H*.2,H*.6,.3,3]}),g=k.skin({form:3,wall:0x8a7038,trim:0xb7954a,glass:0x5f5330,shine:.3,storey:3,bay:1.6,wide:1.5,tall:2.1,sill:.4,reveal:.05,use:0,lit:.8,warm:3,power:1.2,seed:.3,away:o.away??0}),q=H/260,Y=H*.80,p=part.plain,b=H*.30
 s.round(0,0,[[2.6*q,0],[2.6*q,Y]],low?7:12,c,0xffffff,part.face);s.solid(ring(3*q,3*q),0,Y,c);for(let i=0,m=low?6:14;i<m;i++){const t=i*2*PI/m,u=t+.9;s.strut([10*q*cos(t),b,10*q*sin(t)],[3.4*q*cos(u),H*.52,3.4*q*sin(u)],.16,c,0xa8a294);s.strut([3.4*q*cos(u),H*.52,3.4*q*sin(u)],[7.5*q*cos(u+.6),Y,7.5*q*sin(u+.6)],.14,c,0xa8a294)}
 s.round(0,0,[[4*q,Y-6*q],[9.5*q,Y],[10.4*q,Y+2*q]],n,c,0x8d7436);s.round(0,0,[[10.4*q,Y+2*q],[12.6*q,Y+8.6*q]],n,g,0xffffff,part.face);s.round(0,0,[[12.9*q,Y+8.4*q],[13*q,Y+9.8*q]],n,c,0xd2ab55);s.round(0,0,[[12.6*q,Y+9.8*q],[10.6*q,Y+16*q]],n,g,0xffffff,part.face);s.round(0,0,[[10.9*q,Y+15.8*q],[10.9*q,Y+17*q],[7*q,Y+20*q],[6.6*q,Y+24*q],[3*q,Y+25.4*q]],n,c,0xc49c48)
 s.round(0,0,[[1.3*q,Y+25*q],[1.0*q,H*.95],[.25,H]],6,c,0xd8d3c6);s.lamp(0,H+1,0,0xff2a14,5,1,1.3);for(let i=0;i<(low?4:10);i++){const a=i*2*PI/(low?4:10);s.lamp(13*q*cos(a),Y+9*q,13*q*sin(a),0xffcf90,1.3)}
}
// Stores of the wool brokers: five floors of quarry stone, a hoist in every gable.
export function stores(s:Site,o:Look){
 const {W,D,H,low,seed}=o,k=s.k,r=(n:number)=>luck(seed,n),a=W/2,d=D/2,wall=o.wall??0xb8955f,n=max(2,round(W/13)),w=W/n,f=k.skin({form:0,wall,trim:stained(wall,1.14),glass:0x1f2629,storey:4.1,bay:3.2,wide:1.35,tall:2.3,sill:1,reveal:.5,foot:4.8,aged:1,use:r(1)<.5?1:2,lit:.4,warm:2.9,seed:r(2),away:o.away??0}),P=(u:number,v:number,q:number)=>s.at(u,v,q),p=part.plain
 s.box(-a,a,-d,d,0,H,f);for(let i=0;i<n;i++){const u=-a+(i+.5)*w,g=w*.32;k.wall([P(u-w/2,H,d),P(u+w/2,H,d),P(u,H+g,d)],f,p,stained(wall,1.02+.08*r(i+9)));k.wall([P(u,H+g,d),P(u,H+g,-d),P(u-w/2,H,-d),P(u-w/2,H,d)],f,p,0x6d6a66);k.wall([P(u,H+g,-d),P(u,H+g,d),P(u+w/2,H,d),P(u+w/2,H,-d)],f,p,0x7d7a75);if(!low){s.lump(u-.9,u+.9,d-.1,d+.2,5.2,H-1,f,0x2a2521);s.lump(u-.25,u+.25,d,d+2,H+g*.42,H+g*.42+.5,f,0x3b342e);s.lump(u-1.5,u+1.5,d,d+.35,H-.8,H-.4,f,stained(wall,1.18))}}
 s.lump(-a-.3,a+.3,d,d+.4,4.5,5,f,stained(wall,1.16));if(!low)for(const e of [-1,1])s.lump(e*a*.7-.7,e*a*.7+.7,-1,1,H+1,H+w*.32+2.6,f,0x8a5a44);if(r(5)<.3)fringe(s,W*.6,D*.5,H+w*.2,f,seed,true)
}
