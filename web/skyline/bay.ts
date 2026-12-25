// What people have put up on the inside of a river bend in thirty years, and the stone houses that
// looked across at the fields before that. None of these towers exists; all of them could.
import {luck,part,Site,type Skin} from './kit'
import {eight,fringe,mast,ring} from './roofs'
import {stained,type Look} from './towers'

const {sin,cos,max,min,round,floor,sqrt,PI}=Math
type XZ=[number,number]
const oval=(a:number,d:number,n:number,turn=0,wave=0,m=3):XZ[]=>Array.from({length:n},(_,i)=>{const t=-2*PI*i/n+PI/2,q=1+wave*cos(m*(t-turn));return [a*q*cos(t),d*q*sin(t)]})
const glass=(o:Look,more:Partial<Skin>={}):Skin=>({form:3,wall:o.wall??0x6d8088,trim:o.trim??0x7f949c,glass:o.glass??0x4a6a78,shine:.26,storey:4.1,bay:1.6,wide:1.5,tall:3.1,sill:.5,reveal:.04,foot:9,plant:26,blinds:.25,aged:.05,use:0,lit:o.lit??.34,warm:4,power:1.05,seed:luck(o.seed,7),away:o.away??0,...more})
// ---------------------------------------------------------------- the one with the spheres
// A mast for the television on three shafts. The lower ball rests on splayed legs, a string of small ones hangs between.
export function pearls(s:Site,o:Look){
 const {H,low}=o,k=s.k,n=low?12:24,c=k.skin({form:4,wall:0xb7b1a6,storey:9,bay:4,wide:2,tall:2,aged:.5,away:o.away??0,flood:[0,300,.28,3.4]}),g=k.skin(glass(o,{storey:3.4,bay:2,wide:1.8,tall:2.6,foot:0,plant:0,glass:0x6a7f74,wall:0xa8a08c,trim:0xc0a86a,shine:.34,lit:.8,warm:3.2,power:1.3})),u=H/330
 const ball=(y:number,r:number,skin=g)=>{const m=low?6:12;s.round(0,0,Array.from({length:m+1},(_,i):XZ=>{const t=-PI/2+.12+(PI-.24)*i/m;return [r*cos(t),y+r*sin(t)]}),n,skin,0xffffff,part.face);for(const [e,q] of [[-.05,1.015],[.32,.965]] as const)s.round(0,0,[[r*q,y+r*e],[r*q,y+r*(e+.07)]],n,c,0xe4d3a2,part.lamp,.35);s.solid(ring(r*.8,r*.8),y-r*.8,y+r*.8,skin)}
 for(let i=0;i<3;i++){const a=i*2*PI/3+.4,x=8.6*u*cos(a),z=8.6*u*sin(a);s.round(x,z,[[4.2*u,0],[4*u,205*u]],low?7:12,c,0xc9c2b4);const p=(q:number,y:number):[number,number,number]=>[q*cos(a+PI/3),y,q*sin(a+PI/3)];for(const e of [-1,1])s.strut([p(47*u,0)[0]+e*2,0,p(47*u,0)[2]],[p(10*u,66*u)[0]+e*2,66*u,p(10*u,66*u)[2]],2.6*u,c,0xb9b2a4)}
 s.solid(ring(9*u,9*u),0,205*u,c);ball(78*u,21*u);for(let i=0;i<5;i++){const y=(112+i*17)*u,a=i*2.2;s.round(6*u*cos(a),7*u*sin(a)+4,[[.6,y-4.4*u],[3.4*u,y-3*u],[4.6*u,y],[3.4*u,y+3*u],[.6,y+4.4*u]],low?6:12,c,0x9c8f6c)}
 ball(212*u,14.5*u);s.round(0,0,[[3.6*u,226*u],[3.2*u,262*u]],low?7:12,c,0xc9c2b4);ball(266*u,5.6*u);s.round(0,0,[[2.2*u,271*u],[1.7*u,292*u],[1.0*u,294*u],[.7*u,312*u],[.2,H]],8,c,0xb8b3a8);for(const y of [H,292*u])s.lamp(0,y+1,0,0xff2a14,4,1,1.2);for(let i=0;i<8;i++){const a=i*PI/4;s.lamp(21*u*cos(a),78*u,21*u*sin(a),0xffc98a,1.6)}
}
// ---------------------------------------------------------------- the one that turns
// Three rounded corners that climb once a third round the tower. A seam runs up it like a fold in cloth.
export function twisted(s:Site,o:Look){
 const {W,H,low}=o,k=s.k,f=k.skin(glass(o,{storey:4.5,plant:0,foot:0,glass:0x7d99a2,wall:0xa6b4b7,trim:0xb9c4c4,shine:.40})),N=low?14:34,n=low?12:24,top=H*.955
 const at=(y:number):XZ[]=>{const t=y/H,a=W/2*(1-.46*t**1.15),turn=t*2.1;return Array.from({length:n},(_,i)=>{const e=-2*PI*i/n,w=a*(1+.13*cos(3*e)-(Math.abs(((e+2*PI)%(2*PI))-2.1)<.16?.10:0));return [w*cos(e+turn),w*sin(e+turn)]})}
 for(let i=0;i<N;i++){const y0=top*i/N,y1=top*(i+1)/N;s.tube(at(y0),at(y1),y0,y1,f);if(!low&&i%4===3)s.tube(at(y1).map(([u,w])=>[u*1.012,w*1.012]),at(y1).map(([u,w])=>[u*1.012,w*1.012]),y1-1.6,y1+.4,f,part.plain,0x7d898b)}
 // The skin goes on over the last floor and is cut on a slant.
 const a=at(top),b=at(H),h=(i:number)=>H*.965+(H*.035)*(.5+.5*cos(-2*PI*i/n+1));for(let i=0;i<n;i++){const j=(i+1)%n;s.k.wall([s.at(a[i][0],top,a[i][1]),s.at(a[j][0],top,a[j][1]),s.at(b[j][0],h(j),b[j][1]),s.at(b[i][0],h(i),b[i][1])],f,part.pane,0xa9bcc2,.5)}
 s.solid(eight(W*.38,W*.38,W*.14),0,H,f);s.lamp(0,H+2,0,0xff2a14,4,1,1.2)
}
// ---------------------------------------------------------------- the one with a round gate
export function moongate(s:Site,o:Look){
 const {W,D,H,low}=o,k=s.k,f=k.skin(glass(o,{form:2,wall:0xa9aca6,trim:0x5e6a6e,glass:0x3c5562,storey:4.2,bay:3,wide:2.9,tall:2.3,sill:1,shine:.24,foot:0,plant:21})),R=W*.33,Y=H-R*1.75,n=low?8:20,A=(y:number)=>W/2*(1-.16*y/H),d=(y:number)=>D/2*(1-.55*(y/H)**1.6)
 const face=(u0:(y:number)=>number,u1:(y:number)=>number,y0:number,y1:number)=>{for(const e of [1,-1]){const q=[s.at(u0(y0),y0,e*d(y0)),s.at(u1(y0),y0,e*d(y0)),s.at(u1(y1),y1,e*d(y1)),s.at(u0(y1),y1,e*d(y1))];k.wall(e>0?q:[q[1],q[0],q[3],q[2]],f,part.face,0xffffff,0,u0(y0)+W/2,W)}}
 const side=(u:(y:number)=>number,e:number,y0:number,y1:number,kind:number,tint:number,glow=0)=>{const q=[s.at(u(y0),y0,e*d(y0)),s.at(u(y0),y0,-e*d(y0)),s.at(u(y1),y1,-e*d(y1)),s.at(u(y1),y1,e*d(y1))];k.wall(q,f,kind,tint,glow)},l=(y:number)=>-A(y),r=A
 for(const [a,b] of [[0,H*.35],[H*.35,Y-R],[Y+R,H]]){face(l,r,a,b);side(r,1,a,b,part.face,0xffffff);side(l,-1,a,b,part.face,0xffffff)}
 for(let i=0;i<n;i++){const y0=Y-R*cos(PI*i/n),y1=Y-R*cos(PI*(i+1)/n),g=(y:number)=>sqrt(max(0,R*R-(y-Y)**2));face(l,y=>-g(y),y0,y1);face(g,r,y0,y1);side(r,1,y0,y1,part.face,0xffffff);side(l,-1,y0,y1,part.face,0xffffff);side(y=>-g(y),1,y0,y1,part.lamp,0xffd9a4,.42);side(g,-1,y0,y1,part.lamp,0xffd9a4,.42)}
 s.solid(ring(W/2,D/2),0,Y-R,f);for(const e of [-1,1])s.solid([[e>0?R:-W/2,D*.3],[e>0?W/2:-R,D*.3],[e>0?W/2:-R,-D*.3],[e>0?R:-W/2,-D*.3]],Y-R,H,f);for(const e of [-1,1])s.lamp(e*A(H),H+1,0,0xff2a14,3.4,1)
}
// ---------------------------------------------------------------- the one like a pagoda
// Floors in bundles of twelve, eight and so on; each leans out over the one below and carries a lip of steel.
export function budded(s:Site,o:Look){
 const {W,H,low}=o,k=s.k,f=k.skin(glass(o,{form:1,wall:0xa7a598,trim:0x74736a,glass:0x36474c,storey:3.9,bay:1.7,wide:.95,tall:2.5,foot:0,plant:0,warm:3.2,lit:.4,flood:[H*.72,60,.7,3.2]})),n=low?7:12;let y=0
 for(let i=0;i<n;i++){const a=W/2*(1-.60*(i/n)**1.3),h=H*.84*(1.62-1.2*i/n)/n/1.07,lo=eight(a*.93,a*.93,a*.30),hi=eight(a,a,a*.30),lip=eight(a*1.06,a*1.06,a*.32);s.tube(lo,hi,y,y+h,f);s.tube(lip,lip,y+h-.9,y+h+.9,f,part.plain,0xc9c5b6);if(!low)for(const [u,w] of lip)if(w>0||u<0)s.strut([u*.99,y+h,w*.99],[u*1.10,y+h+3.4,w*1.10],.5,f,0xd4d0c0);s.solid(eight(a*.9,a*.9,a*.3),y,y+h,f);y+=h}
 s.round(0,0,[[W*.13,y],[W*.10,y+H*.03],[W*.04,y+H*.05],[W*.03,y+H*.09],[.2,H]],8,f,0xc7c4b6);s.lamp(0,H+1,0,0xff2a14,4,1,1.2)
}
// ---------------------------------------------------------------- a round one, cut on a slant
export function sliced(s:Site,o:Look){
 const {W,D,H,low}=o,k=s.k,f=k.skin(glass(o)),n=low?14:26,p=oval(W/2,D/2,n),cut=(u:number)=>H*(.86+.14*(.5+.5*u/(W/2)));s.tube(p,p,0,H*.84,f);for(let i=0;i<n;i++){const j=(i+1)%n,[a,b]=[p[i],p[j]];k.wall([s.at(a[0],H*.84,a[1]),s.at(b[0],H*.84,b[1]),s.at(b[0],cut(b[0]),b[1]),s.at(a[0],cut(a[0]),a[1])],f,part.pane,0x8fa6ad,.35)}
 for(const e of [.3,.62])s.tube(oval(W/2+.3,D/2+.3,n),oval(W/2+.3,D/2+.3,n),H*e,H*e+3.4,f,part.plain,0x5b6669);s.solid(eight(W*.42,D*.42,W*.12),0,H*.92,f);fringe(s,W*.6,D*.6,H*.84,f,o.seed,true,'glass');s.lamp(W*.45,H+1,0,0xff2a14,3,1)
}
// ---------------------------------------------------------------- one of a pair
export function peaked(s:Site,o:Look){
 const {W,D,H,low}=o,k=s.k,a=W/2,d=D/2,f=k.skin(glass(o,{form:1,wall:o.wall??0x9f9484,trim:0x6d6459,bay:2.2,wide:1.4,tall:2.5,storey:3.8,plant:19})),Y=H*.86,c=eight(a,d,3);s.tube(c,c,0,Y,f);s.solid(ring(a,d),0,Y,f);const e=ring(a*.8,d*.8);s.tube(e,e,Y-1,Y+H*.03,f);s.tube(e,ring(a*.12,d*.12),Y+H*.03,H,f,part.pane,0x94a8ad,.6);if(!low)for(const u of [-1,1])for(const w of [-1,1])s.strut([u*a*.8,Y+H*.03,w*d*.8],[u*a*.1,H,w*d*.1],.7,f,0xb8b1a2);s.lump(-a-.4,a+.4,-d-.4,d+.4,Y-.8,Y+.6,f,0x8a8276);mast(s,0,0,H-1,H*.09,1,f)
}
// ---------------------------------------------------------------- thirty plain ones
// Flats and offices of the boom: tile and strips of blue glass, a crown that somebody thought festive.
export function boom(s:Site,o:Look){
 const {W,D,H,low,seed}=o,k=s.k,r=(n:number)=>luck(seed,n),home=r(1)<.5,a=W/2,d=D/2,wall=o.wall??[0xb8b0a2,0xa79b8d,0x9ea5a6,0xb2a08c,0x8f979a,0xc0bab0][floor(6*r(2))],S=home?3:3.9
 const f=k.skin(home?{form:r(3)<.6?0:2,wall,trim:stained(wall,.75),glass:0x33474f,shine:.12,storey:S,bay:3.2,wide:1.9,tall:1.6,sill:.9,reveal:.14,foot:6,aged:.8,blinds:.4,use:1,lit:o.lit??.34,warm:3.1+.7*r(4),power:1,seed:r(7),away:o.away??0}:glass(o,{wall:stained(wall,.7),glass:[0x3f5f6e,0x4a6a66,0x54707c][floor(3*r(5))],form:r(3)<.55?3:2,sill:.8,tall:2.6}))
 if(home){const n=2+floor(2*r(6));for(let i=0;i<n;i++){const u=-a+(i+.5)*W/n,q=W/n*.40;s.box(u-q,u+q,-d,d*(.75+.25*r(10+i)),0,H-S*floor(3*r(14+i)),f)}s.box(-a*.92,a*.92,-d*.8,d*.55,0,H-S*1.5,f)}else{const c=eight(a,d,1.5+4*r(8));s.tube(c,c,0,H,f);s.solid(ring(a,d),0,H,f)}
 if(!low)for(let i=1;i<4;i++){const y=H*i/4+S*r(20+i);s.lump(-a-.3,a+.3,d*.9,d+.35,y,y+1.1,f,stained(wall,1.05))}
 const kind=floor(5*r(9)),t=stained(wall,.92);if(kind===0){s.box(-a*.6,a*.6,-d*.6,d*.6,H-1,H+7,f,part.plain,t);s.tube(ring(a*.6,d*.6),ring(a*.1,d*.1),H+7,H+17,f,part.plain,0x5f7370)}else if(kind===1){for(const e of [-1,1])s.lump(e*a*.5-a*.32,e*a*.5+a*.32,-d*.5,d*.6,H-1,H+5+4*r(16),f,t);s.lump(-a*.8,a*.8,d*.3,d*.5,H+8,H+9.4,f,t)}else if(kind===2){s.round(0,0,[[a*.55,H-1],[a*.55,H+6],[a*.62,H+6.6],[a*.62,H+7.6],[.4,H+9]],low?8:14,f,t);mast(s,0,0,H+8,12+10*r(17),.6,f)}else{s.lump(-a*.7,a*.4,-d*.6,d*.6,H-1,H+4+3*r(18),f,t);if(!low)fringe(s,W*.9,D*.8,H,f,seed,true,'glass')}
 if(H>90)s.lamp(0,H+9,0,0xff2a14,2.2,1)
}
// ---------------------------------------------------------------- the old waterfront
// Banks and shipping houses of 1910 to 1930: a base of rough stone, columns three floors high, a deep
// cornice, and on the roof whatever the board could agree on. way: 0 nothing, 1 a tower with a clock, 2 a dome, 3 a steep roof of copper.
export function counting(s:Site,o:Look&{way:0|1|2|3}){
 const {W,D,H,low,seed,way}=o,k=s.k,r=(n:number)=>luck(seed,n),wall=o.wall??0xab9f8b,trim=stained(wall,1.12),a=W/2,d=D/2,S=4.3,foot=7.6,p=part.plain,bay=3.6+.6*r(1),n=max(3,round(W/bay)),w=W/n
 const f=k.skin({form:0,wall,trim:stained(wall,.7),glass:0x232c30,storey:S,bay:w,wide:w*.42,tall:2.6,sill:.8,reveal:.6,foot,aged:.9,blinds:.35,use:0,lit:.4,warm:3,power:1,seed:r(7),away:o.away??0,flood:[foot,26,.85,3.0]})
 s.box(-a,a,-d,d,0,H,f);
 for(const [y,h,q] of [[foot-.6,.7,.5],[H-S-1.2,.7,.55],[H-1.1,1.4,1.3]])for(const e of [1,-1]){s.lump(-a-q,a+q,e>0?d:-d-q,e>0?d+q:-d,y,y+h,f,trim);s.lump(e>0?a:-a-q,e>0?a+q:-a,-d,d,y,y+h,f,trim)}
 // Columns stand in front of the middle, piers at the corners.
 if(!low)for(let i=0;i<=n;i++){const u=-a+i*w,mid=Math.abs(u)<a*.62,y1=H-S-1.2;if(mid)for(const e of [1,-1])s.round(u,e*(d+.5),[[.85,foot],[.72,foot+1],[.62,y1-1],[.95,y1]],8,f,trim);else for(const e of [1,-1])s.lump(u-.7,u+.7,e>0?d-.1:-d-.45,e>0?d+.45:-d+.1,foot,y1,f,trim)}
 if(!low)for(let i=0,m=round(D/bay);i<=m;i++)for(const e of [1,-1])s.lump(e>0?a-.1:-a-.45,e>0?a+.45:-a+.1,-d+i*D/m-.6,-d+i*D/m+.6,foot,H-S-1.2,f,trim)
 s.box(-a*.9,a*.9,-d*.86,d*.86,H,H+S*.9,f);if(way===0){if(r(3)<.6)s.lump(-a*.25,a*.25,d*.7,d*.95,H,H+4,f,trim);s.strut([0,H+3,0],[0,H+13,0],.22,f,0x6a6a66);return}
 const y=H+S*.9;if(way===1){
  const q=min(W,D)*.21,h=H*.5;s.box(-q*1.35,q*1.35,-q*1.35,q*1.35,y-1,y+h*.42,f);s.box(-q,q,-q,q,y+h*.42,y+h,f,p,trim);for(const [e,b] of [[.41,1.45],[.99,1.12]])s.lump(-q*b,q*b,-q*b,q*b,y+h*e,y+h*e+.9,f,trim)
  // The clock looks four ways, and by night it is a moon.
  for(const e of [0,1,2,3]){const c=cos(e*PI/2),z=sin(e*PI/2),P=(u:number,v:number,g:number):[number,number,number]=>s.at(u*c+g*z,v,-u*z+g*c),m=low?10:18,R=q*.62,Y=y+h*.74,disc=(rr:number,g:number,tint:number,glow:number)=>{for(let i=0;i<m;i++)k.wall([P(0,Y,g),P(rr*cos(2*PI*i/m),Y+rr*sin(2*PI*i/m),g),P(rr*cos(2*PI*(i+1)/m),Y+rr*sin(2*PI*(i+1)/m),g)],f,glow?part.lamp:p,tint,glow)};disc(R*1.16,q+.12,stained(wall,.6),0);disc(R,q+.2,0xf3e6c4,1.1);for(const [t,l] of [[1.1,.8],[2.5,.55]])k.wall([P(-.2*sin(t),Y,q+.3),P(R*l*cos(t)-.2*sin(t),Y+R*l*sin(t),q+.3),P(R*l*cos(t)+.2*sin(t),Y+R*l*sin(t)+.2,q+.3),P(.2*sin(t),Y+.2,q+.3)],f,p,0x1f1c18)}
  s.box(-q*.72,q*.72,-q*.72,q*.72,y+h,y+h*1.2,f,p,stained(wall,.95));s.tube(ring(q*.8,q*.8),ring(q*.1,q*.1),y+h*1.2,y+h*1.46,f,p,0x7f8f86);s.strut([0,y+h*1.46,0],[0,y+h*1.66,0],.2,f,0x6a6a66)
 }else if(way===2){
  const R=min(W,D)*.30,m=low?12:20;s.round(0,0,[[R*1.08,y-1],[R*1.08,y+1.4],[R*.92,y+1.4],[R*.92,y+R*.62],[R*1.06,y+R*.62],[R*1.06,y+R*.7]],m,f,trim);s.round(0,0,Array.from({length:8},(_,i):XZ=>{const t=i/7*1.4;return [R*cos(t),y+R*.7+R*1.02*sin(t)]}),m,f,0x8a8d84);for(let i=0;i<m;i+=2){const t=2*PI*i/m;s.lump(R*.98*cos(t)-.35,R*.98*cos(t)+.35,R*.98*sin(t)-.35,R*.98*sin(t)+.35,y+1.4,y+R*.62,f,trim)}s.round(0,0,[[R*.2,y+R*1.68],[R*.2,y+R*1.95],[.1,y+R*2.2]],8,f,trim)
 }else{
  const q=min(W,D)*.30;s.box(-q,q,-q,q,y-1,y+S*1.6,f);s.tube(ring(q*1.06,q*1.06),ring(q*.2,q*.2),y+S*1.6,y+S*1.6+q*2.1,f,p,0x6f9c88);s.lump(-q*.22,q*.22,-q*.22,q*.22,y+S*1.6+q*2.1,y+S*1.6+q*2.4,f,trim);s.strut([0,y+S*1.6+q*2.4,0],[0,y+S*1.6+q*3,0],.18,f,0x6a6a66)
 }
}
