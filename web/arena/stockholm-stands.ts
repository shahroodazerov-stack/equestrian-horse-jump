// The stands of the Olympic Stadium: a low bank of grey benches under the sky, a way with a white rail, a steeper bank under the
// roof, posts of tarred wood with their painted rings, the lean-to roof of clay tiles with its lamps. Heights and widths from
// photographs 0144, 0584, 0632 and 0954, the plan from stockholm-plan.ts. Stockholm, arenas/real/stockholm/venue.md.
import type {P3} from './body'
import {lot} from './lived'
import {taken,words} from './parts'
import {G,at,back,bay,gang,inner,lower,middle,roof,rounds,sideAt,under,upper,way} from './stockholm-plan'
import {banner,banners} from './stockholm-signs'
import type {Works} from './real/works'
import {yawAt} from './real/bowl'
import {paint} from './surfaces'

const {round,max,min,floor,abs,PI,sin,cos}=Math
export const brick=()=>paint('brick',0x82766f),wood=0x2e2622,tar=()=>paint('timber',wood),white=()=>paint('steel',0xe6e7e4)
// Between full rows the concrete lies in the shade of legs and coats.
const slab_=()=>paint('concrete',0x8f887c),edge=()=>paint('precast',0xd8b13c)
// Where a house of brick leads down through the upper bank, where steps run between the benches, and how far from the middle the
// marathon gate has the place to itself.
export const gate=13.2,inside=7.7,holes=[4,8,12,16,20,24,28].flatMap(i=>[middle-i*bay,middle+i*bay]),aisles=[6,10,14,18,22,26,30].flatMap(i=>[middle-i*bay,middle+i*bay])
const wide=1.9
export type Part={from:number,to:number,seed:number,full:number,far?:boolean}
export function stand(k:Works,p:Part){
 const {b,low}=k,{from,to,far}=p,step=bay/(far||low?1:2),S=rounds(from,to,step),n=S.length-1,C=slab_(),r=k.r,seat=paint('timber',0xffffff)
 const within=(q:number)=>q>from+.5&&q<to-.5,H=holes.filter(within),A=aisles.filter(within),atGate=(s:number)=>abs(s-middle)<gate,nearHole=(s:number,d:number)=>d>upper.d-.2&&d<upper.d+4.2&&H.some(h=>abs(h-s)<wide)
 const quad=(m:ReturnType<typeof paint>,s0:number,s1:number,d0:number,y0:number,d1:number,y1:number)=>b.quad(m,at(s0,d0,y0),at(s1,d0,y0),at(s1,d1,y1),at(s0,d1,y1),way((s0+s1)/2))
 // Concrete of 1912, mended in many years: every piece has its own grey.
 const tone=(s:number,j:number,k_=.16)=>{const t=1+k_*(lot([s,j,p.seed])-.55);b.hue=[t,t*.99,t*.965]}
 for(let i=0;i<n;i++){
  const a=S[i],c=S[i+1],m=(a+c)/2
  if(!atGate(m)){tone(a,1);quad(C,a,c,0,G-.1,0,lower.y-.02);quad(paint('precast',0xcfc8b8),a,c,-.04,lower.y,.30,lower.y);quad(paint('precast',0xcfc8b8),a,c,-.04,lower.y-.07,-.04,lower.y);quad(C,a,c,.30,lower.y,lower.d,lower.y)}
  for(const [t,e] of [[lower,0],[upper,1]] as const)for(let j=0;j<t.rows;j++){
   if(!e&&atGate(m))break
   const d=t.d+j*t.back,y=t.y+(j+(e?1:.55))*t.up,y0=j?y-t.up:e?gang:lower.y
   if(e&&nearHole(m,d+.4)&&!low){for(const [x0,x1] of cut(a,c,H)){tone(x0,j);quad(C,x0,x1,d,y0,d,y);quad(C,x0,x1,d,y,d+t.back+.01,y)}continue}
   if(e&&nearHole(m,d+.4))continue
   tone(a,j+e*9);quad(C,a,c,d,y0,d,y);quad(C,a,c,d,y,d+t.back+.01,y)
  }
  const top=lower.y+(lower.rows-.45)*lower.up,D=lower.d+lower.rows*lower.back;tone(a,30);if(atGate(m)){b.hue=[.86,.83,.80];quad(brick(),a,c,D,G-.1,D,gang)}else quad(C,a,c,D,top,D,gang);quad(C,a,c,D,gang,upper.d,gang)
  // The wall behind the last bench: brick between piers, two small windows with round heads in every bay.
  const w=upper.d+upper.rows*upper.back,y=upper.y+upper.rows*upper.up;b.hue=undefined;const t=.86+.2*lot([a,4,1]);b.hue=[t,t*.97,t*.94];b.quad(brick(),at(a,w,y-.4),at(c,w,y-.4),at(c,w,under(w)+.3),at(a,w,under(w)+.3),way(m));b.hue=undefined
  if(!far&&!low){const v=.36,z=y+.55,q=(u:number,h:number)=>at(m+u,w-.10,z+h),D_=paint('render',0x15120f);b.quad(D_,q(-v,0),q(v,0),q(v,.7),q(-v,.7));for(let g=0;g<5;g++)b.tri(D_,q(0,.7),q(v*cos(g*PI/5),.7+v*sin(g*PI/5)),q(v*cos((g+1)*PI/5),.7+v*sin((g+1)*PI/5)))}
 }
 b.hue=undefined
 // Benches. The low bank has bare planks gone grey, the upper one slats with a back.
 const cuts=(j:number,e:number)=>{const d=(e?upper.d+j*upper.back:0)+.4,gaps:[number,number][]=[...A.map(q=>[q-.62,q+.62] as [number,number]),...(e?[]:[[middle-gate-.1,middle+gate+.1] as [number,number]]),...H.map(q=>e?(nearHole(q,d)?[q-wide-.12,q+wide+.12]:[q-.62,q+.62]) as [number,number]:[q-.62,q+.62] as [number,number])].sort((x,y)=>x[0]-y[0]),out:[number,number][]=[];let x=from+.15;for(const [a,c] of gaps){if(a>x+.6)out.push([x,a]);x=max(x,c)}if(to-.15>x+.6)out.push([x,to-.15]);return out}
 for(const [t,e] of [[lower,0],[upper,1]] as const)for(let j=0;j<t.rows;j++){
  const d=t.d+j*t.back,y=t.y+(j+(e?1:.55))*t.up
  for(const [a,c] of cuts(j,e)){
   // The horseshoe is wider farther out, so a metre of the wall is more than a metre of bench.
   const A_=at((a+c)/2-.5,d+.5,0),C_=at((a+c)/2+.5,d+.5,0),grow=Math.hypot(A_[0]-C_[0],A_[2]-C_[2]),len=(c-a)*grow,N=max(1,round(len/(far||low?6:2.75)))
   for(let i=0;i<N;i++){
    const s0=a+(c-a)*i/N+.02,s1=a+(c-a)*(i+1)/N-.02,o=lot([s0,j,e+p.seed]),fresh=lot([j,s0,3])<.05?.16:0,v=(e?.40:.50)+.17*o+fresh,W=way((s0+s1)/2)
    b.hue=e?[v*1.02,v*.90,v*.78]:[v*1.06,v*.99,v*.90]
    const y0=y+.40,y1=y+.45,d0=d+.36,d1=d+.68
    b.quad(seat,at(s0,d0,y1),at(s1,d0,y1),at(s1,d1,y1),at(s0,d1,y1),W);b.quad(seat,at(s0,d0,y0),at(s1,d0,y0),at(s1,d0,y1),at(s0,d0,y1),W)
    if(e&&!far)for(const [h0,h1] of low?[[.60,.90]]:[[.58,.72],[.76,.90]])b.quad(seat,at(s0,d1+h0*.12,y+h0),at(s1,d1+h0*.12,y+h0),at(s1,d1+h1*.12,y+h1),at(s0,d1+h1*.12,y+h1),W)
    if(!low&&!far){b.hue=undefined;const L=paint('steel',e?0x35383a:0x8d8f8c);for(const s of [s0+.35,s1-.35])b.quad(L,at(s-.04,d0+.05,y),at(s+.04,d0+.05,y),at(s+.04,d0+.05,y0),at(s-.04,d0+.05,y0),[0,1,0])}
   }
   b.hue=undefined
   if(p.full<=0)continue
   const M=floor(len/.52);let here=r()<p.full,left=floor(r()*4)
   for(let i=0;i<M;i++){if(--left<0){left=floor(r()*4.6);here=r()<p.full}if(here&&taken(low,i,j)){const s=a+(c-a)*(i+.5)/M,q=at(s,d+.50,y);k.person(q[0],q[1],q[2],true,yawAt(inner,s))}}
  }
 }
 // Steps between the benches, with the yellow edge, and the number of the row on a white plate.
 if(!far)for(const [q,e] of [...A.map(q=>[q,0] as const),...H.map(q=>[q,0] as const),...A.map(q=>[q,1] as const)]){const t=e?upper:lower;for(let j=0;j<t.rows;j++){
  const y=t.y+(j+(e?1:.55))*t.up,d=t.d+j*t.back;const h=y-t.up/2,o=.5
  b.quad(C,at(q-o,d-.30,y-t.up),at(q+o,d-.30,y-t.up),at(q+o,d-.30,h),at(q-o,d-.30,h),way(q));b.quad(C,at(q-o,d-.30,h),at(q+o,d-.30,h),at(q+o,d+.01,h),at(q-o,d+.01,h),way(q))
  if(!low){b.quad(edge(),at(q-o,d-.29,h+.007),at(q+o,d-.29,h+.007),at(q+o,d-.22,h+.007),at(q-o,d-.22,h+.007),way(q));if(e)b.quad(edge(),at(q-o,d+.01,y+.007),at(q+o,d+.01,y+.007),at(q+o,d+.08,y+.007),at(q-o,d+.08,y+.007),way(q))
   if(e){const f=k.print.face('row'+(j+8),48,36,words(String(j+8),'#e9e7e0','#23272c','700',.8));k.print.quad(at(q+.66,d+.35,y+.06),at(q+1.10,d+.35,y+.06),at(q+1.10,d+.35,y+.36),at(q+.66,d+.35,y+.36),f)}}
 }}
 // The rails: white pipe on the wall and along the way. Between the ways up hang the cloths of whoever pays for the week.
 rail(k,max(from,from<middle?0:middle+gate),min(to,from<middle?middle-gate:1e9),.12,lower.y,1.0,far?3:2,[]);const E=lower.d+lower.rows*lower.back-.06,ups=[...A,...H];rail(k,from,to,E,gang,1.02,far?3:2,ups)
 if(!far)for(const [i,s] of S.entries())if(i+1<S.length&&i%(low?1:2)===0){const c=min(to,s+bay);if(ups.some(q=>q>s-.7&&q<c+.7)||lot([i,p.seed,5])<.24)continue;const f=banner(k,floor(lot([i,p.seed,6])*banners));k.print.quad(at(s+.12,E-.05,gang+.16),at(c-.12,E-.05,gang+.16),at(c-.12,E-.05,gang+.94),at(s+.12,E-.05,gang+.94),f)}
 for(const h of H)house(k,h,!!far)
 if(!far&&p.full>0){for(let i=0;i<(to-from)/(low?9:3.2);i++){const s=from+r()*(to-from),q=at(s,E+.7+.6*r(),gang);if(!H.some(h=>abs(h-s)<1)&&s>from+1&&s<to-1)k.person(q[0],q[1],q[2],false,yawAt(inner,s)+(r()<.7?0:PI*r()))}}
}
const cut=(a:number,c:number,H:readonly number[])=>{let out:[number,number][]=[[a,c]];for(const h of H)out=out.flatMap(([x,y])=>{const p=h-wide,q=h+wide;return q<=x||p>=y?[[x,y] as [number,number]]:[[x,p],[q,y]].filter(([u,v])=>v-u>.03) as [number,number][]});return out}
export function rail(k:Works,from:number,to:number,d:number,y:number,h:number,every:number,gaps:readonly number[]){
 const {b,low}=k,W=white(),E=[from,...gaps.flatMap(q=>[q-.7,q+.7]).sort((x,z)=>x-z),to],n=low?3:5
 for(let g=0;g<E.length;g+=2){if(E[g+1]-E[g]<.4)continue;const S=rounds(E[g],E[g+1],every*1.12);for(const s of S)b.pipe(W,[at(s,d,y),at(s,d,y+h)],.026,n);for(const t of low?[1]:[1,.55,.12])b.pipe(W,S.map(s=>at(s,d,y+h*t)),t>.9?.030:.018,n)}
}
// A way down to the street: two walls of brick that slope with the seats, a lintel, the dark behind it.
function house(k:Works,s:number,far:boolean){
 const {b}=k,B=brick(),d0=upper.d-.35,d1=upper.d+4.15,y1=7.15,line:[number,number][]=[[d0,gang],[d1,gang],[d1,y1],[d1-1.3,y1],[d0,gang+1.05]],cap=paint('precast',0xa8988a)
 for(const e of [-1,1]){const o=s+e*wide,i=s+e*(wide-.34),face=(q:number,turn:boolean)=>{for(let j=1;j<line.length-1;j++){const T=[line[0],line[j],line[j+1]].map(([d,y])=>at(q,d,y)) as [P3,P3,P3];turn?b.tri(B,T[0],T[2],T[1],[0,1,0]):b.tri(B,T[0],T[1],T[2],[0,1,0])}}
  face(o,e<0);face(i,e>0);b.quad(B,at(min(o,i),d0,gang),at(max(o,i),d0,gang),at(max(o,i),d0,gang+1.05),at(min(o,i),d0,gang+1.05),way(s))
  const a=min(o,i)-.04,c=max(o,i)+.04;b.quad(cap,at(a,d0-.04,gang+1.07),at(c,d0-.04,gang+1.07),at(c,d1-1.3,y1+.03),at(a,d1-1.3,y1+.03),way(s));b.quad(cap,at(a,d1-1.3,y1+.03),at(c,d1-1.3,y1+.03),at(c,d1,y1+.03),at(a,d1,y1+.03),way(s))}
 const a=s-wide+.34,c=s+wide-.34;b.quad(paint('render',0x14110f),at(a,d1-.3,gang),at(c,d1-.3,gang),at(c,d1-.3,y1-.9),at(a,d1-.3,y1-.9));b.quad(B,at(a,d1-1.3,y1-1.35),at(c,d1-1.3,y1-1.35),at(c,d1-1.3,y1),at(a,d1-1.3,y1),way(s));b.quad(tar(),at(a,d1,y1-1.35),at(c,d1,y1-1.35),at(c,d1-1.3,y1-1.35),at(a,d1-1.3,y1-1.35));b.quad(cap,at(a,d1-1.3,y1+.02),at(c,d1-1.3,y1+.02),at(c,d1,y1+.02),at(a,d1,y1+.02),way(s));b.quad(slab_(),at(a,d0,gang+.01),at(c,d0,gang+.01),at(c,d1-.3,gang+.01),at(a,d1-.3,gang+.01),way(s))
 if(!far){const f=k.print.face('way out',96,36,c_=>{c_.fillStyle='#2c7a4a';c_.fillRect(0,0,96,36);c_.fillStyle='#eef3ee';c_.fillRect(10,9,18,18);c_.fillRect(38,15,40,6);c_.beginPath();c_.moveTo(74,8);c_.lineTo(88,18);c_.lineTo(74,28);c_.fill()});k.print.quad(at(s-.42,d1-1.36,y1-.62),at(s+.42,d1-1.36,y1-.62),at(s+.42,d1-1.36,y1-.30),at(s-.42,d1-1.36,y1-.30),f)}
}
// ---------------------------------------------------------------- posts and roof
// The rings on the posts were painted for the Games of 1912 and are never the same twice: black and white zigzag, yellow, green.
const rings=[[0xd2a63a,0x1b1a1a],[0x5f7f63,0xd9d6cb],[0xd9d6cb,0x1b1a1a],[0x8b3b2c,0xd9d6cb],[0x1b1a1a,0xc9a045]] as const
// The gutter is a board a metre high, painted white: how far it reaches above and below the line of the roof.
export const face={up:.40,down:.60}
export function cover(k:Works,from:number,to:number,far=false){
 const {b,low}=k,{d0,y0,d1,y1}=roof,T=tar(),D=8.75,steps=rounds(from,to,low?bay:bay/2),posts:number[]=[];for(let i=-40;i<40;i++){const s=middle+(i+.5)*bay;if(s>from+.05&&s<to+.05)posts.push(s)}
 const tile=paint('tile',0xb0603f),skin=paint('steel',0xf0efe8),deck=paint('sheet',0x8f908c),soffit=paint('timber',0x37302b),lead=paint('zinc',0xa9adac)
 const quad=(m:typeof tile,a:number,c:number,e0:number,h0:number,e1:number,h1:number)=>b.quad(m,at(a,e0,h0),at(c,e0,h0),at(c,e1,h1),at(a,e1,h1),way((a+c)/2))
 for(let i=0;i+1<steps.length;i++){const a=steps[i],c=steps[i+1],t=.90+.2*lot([a,1,9]);b.hue=[t,t*.985,t*.97];quad(skin,a,c,d0,y0-face.down,d0,y0+face.up);b.hue=[t,t,t];quad(deck,a,c,d0,y0+face.up,d0+.75,y0+face.up);b.hue=undefined
  b.quad(deck,at(c,d0+.75,y0+.12),at(a,d0+.75,y0+.12),at(a,d0+.75,y0+face.up),at(c,d0+.75,y0+face.up))
  const m=(d0+d1)/2,h=(y0+y1)/2+.06;for(const [e0,h0,e1,h1] of [[d0+.75,y0+.12,m,h],[m,h,d1,y1]] as const){const u=.88+.24*lot([a,e0,2]);b.hue=[u,u*.97,u*.94];quad(tile,a,c,e0,h0,e1,h1)}b.hue=undefined
  quad(lead,a,c,d1,y1,d1+.12,y1-.03);b.quad(skin,at(c,d1+.12,y1-.16),at(a,d1+.12,y1-.16),at(a,d1+.12,y1),at(c,d1+.12,y1))
  // The dark boards one sees from below.
  b.quad(soffit,at(c,d0,y0-face.down),at(a,d0,y0-face.down),at(a,d1-.3,under(d1-.3)),at(c,d1-.3,under(d1-.3)),way(a))
  // The street sees brick, and the arch through it.
  const foot=abs((a+c)/2-middle)<3?4.7:G-.2;b.quad(brick(),at(c,d1-.35,foot),at(a,d1-.35,foot),at(a,d1-.35,y1-.1),at(c,d1-.35,y1-.1),way(a))}
 // Beams along the roof, and in every bay a frame with its struts.
 for(const d of low?[10.4,13]:[8.9,10,11.1,12.2,13.3])for(let i=0;i+1<posts.length;i++)b.bar(T,at(posts[i],d,under(d)-.09),at(posts[i+1],d,under(d)-.09),.10,.17,false)
 for(const [i,s] of posts.entries()){
  const top=under(D)-.18;b.bar(T,at(s,d0+.1,under(d0+.1)-.24),at(s,13.95,under(13.95)-.24),.15,.24,false);if(!far)for(const e of [-1,1])b.bar(T,at(s,D,top-1.5),at(s+e*1.5,D,top-.05),.11,.14,false)
  if(!low||!far){b.bar(T,at(s,D,top-1.55),at(s,d0+.2,under(d0+.2)-.32),.11,.14,false);b.bar(T,at(s,D,top-1.9),at(s,D+2.7,under(D+2.7)-.30),.11,.14,false)}
  const p=at(s,D,0),y=gang+.35,R=.125,n=low?5:8;b.turn(T,p[0],p[2],[[R,y-.4],[R,top]],n)
  // Two painted stretches, one at the height of a head and one high up.
  if(!far)for(const [q,h] of [[y+.12,.95],[y+3.75,1.15]] as const){const [c0,c1]=rings[floor(lot([i,q,4])*rings.length)],c2=rings[floor(lot([i,q,8])*rings.length)][0],pale=0xd9d6cb,row=low?1:4,put=(c:number,a:number,z:number,e:number)=>b.turn(paint('render',c),p[0],p[2],[[R+e,a],[R+e,z]],n)
   put(0x171615,q-.08,q+h+.08,.006);put(pale,q-.02,q+.05,.012);put(pale,q+h-.05,q+h+.02,.012)
   for(let j=0;j<row;j++){const a=q+.12+(h-.24)*j/row,z=a+(h-.24)/row;if(low){put(c0,a,z,.012);continue}
    // A zigzag round the post: every tooth is two triangles.
    for(let g=0;g<n;g++){const an=(g_:number)=>g_*2*PI/n,P=(g_:number,y_:number):P3=>[p[0]+(R+.014)*sin(an(g_)),y_,p[2]+(R+.014)*cos(an(g_))],C=paint('render',j%2?c1:c0),F=paint('render',j%2?c0:c2);b.tri(C,P(g,a),P(g+1,a),P(g+.5,z),[0,1,0]);b.tri(F,P(g+1,a),P(g+1.5,z),P(g+.5,z),[0,1,0])}}}
  // Lamps on the edge, a grey box each, turned down to the ring; every fourth bay a loudspeaker hangs in the dark.
  if(far&&low)continue
  const u=way(s),o=inner.out(min(inner.length-.01,s)),L=(du:number,dd:number,y_:number):P3=>{const q=at(s+.8,d0,0);return [q[0]+u[0]*du+o[0]*dd,y_,q[2]+u[2]*du+o[1]*dd]},K=paint('steel',0x9a9d9b),yT=y0+face.up,yy=yT+.42
  b.bar(K,L(0,.25,yT),L(0,.05,yy),.06,.06,false);const q=(a:number,c:number,e:number):P3=>L(a*.26,-.1+c*.10-e*.13,yy+c*.17+e*.20);b.quad(paint('fibre',0xe9ecec),q(-1,-1,-1),q(1,-1,-1),q(1,1,-1),q(-1,1,-1));b.quad(K,q(1,-1,1),q(-1,-1,1),q(-1,1,1),q(1,1,1));for(const e of [-1,1])b.leaf(K,q(e,-1,-1),q(e,-1,1),q(e,1,1),q(e,1,-1));b.quad(K,q(-1,1,-1),q(1,1,-1),q(1,1,1),q(-1,1,1));b.quad(K,q(-1,-1,1),q(1,-1,1),q(1,-1,-1),q(-1,-1,-1))
  if(!far&&i%4===1){const h=at(s+1.6,d0+.9,9.35);b.slab(paint('fibre',0x17181a),h[0],h[1],h[2],.62,.72,.55);b.bar(T,at(s+1.6,d0+.9,9.7),at(s+1.6,d0+.9,10.6),.03,.03,false)}
  // A tube of light under every other frame.
  if(!far&&!low&&i%2){const c=at(s+bay/2-.7,D+1.6,under(D+1.6)-.42),e=at(s+bay/2+.7,D+1.6,under(D+1.6)-.42);b.bar(paint('fibre',0xdfe4e2),c,e,.12,.07)}
 }
 // Up there a rail of scaffold pipe runs along the edge, and the cables of the week lie behind it.
 const Z=paint('steel',0x9ea19e),R=rounds(from,to,low||far?bay:bay/2);for(const s of R)b.pipe(Z,[at(s,d0+.62,y0+face.up),at(s,d0+.62,y0+face.up+1.05)],.022,3);for(const h of low?[1.05]:[1.05,.55])b.pipe(Z,R.map(s=>at(s,d0+.62,y0+face.up+h)),.017,3)
}
// The cables on the roof of the bow, in a loose bundle, and the red pipe of the water for the lawn.
export function cables(k:Works,from:number,to:number){
 const {b,low}=k,S=rounds(from,to,low?5:2.2);for(const [j,c] of [0xb9b3bd,0x8d8794,0xcac6cc,0x5f6470,0xa7a2ad].entries())if(!low||j<2)b.pipe(paint('fibre',c),S.map((s,i)=>at(s,roof.d0+1.0+j*.085+.05*sin(i*1.7+j*2.1),roof.y0+.16+.03*sin(i*2.3+j))),.034,low?3:4)
 b.pipe(paint('steel',0x9c5140),S.map(s=>at(s,roof.d0+1.62,roof.y0-.02)),.07,low?4:6)
}
export const ends=[sideAt(back,-1),sideAt(back,1)]
