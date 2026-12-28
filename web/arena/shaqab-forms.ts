// The wings of Al Shaqab, each with its measure from the photos of 2024 to 2026: see shaqab-gear.ts for where they
// stand. Metres; x runs outwards from the end of the poles.
import * as T from 'three'
import {arc,gilt,iron,M,painted,type Craft,type P2} from './fences-craft'
import {fern} from './fence-plants'
import {palm} from './planters'
import type {Leaves} from './planters-leaves'
import {canes} from './planters-trees'
import {pins,plate,print,type Forms,type Wing} from './real/forms'

const {PI,sin,cos,min,max}=Math
const white_=0xf3f1ec,pale=painted(white_,{wear:.3}),steel=painted(0x1b1c1e,{rough:.55,wear:.05}),alloy=M('iron',0xaab0b8,{rough:.26,metal:.85,wear:.12}),brass=gilt({rough:.34})
const cups=(o:Wing,ink:number,H=o.H)=>{const {k,side,w,z,site}=o;k.box(painted(ink,{wear:.25}),side*(w+.012),H/2,z,.05,H,.07,{b:.003});for(const b of [1,-1])k.in(side*(w+.012),H/2,z+b*.0362,()=>k.face(print(site,'strip'),0,0,0,.034,H-.04),{ry:b<0?PI:0})}
// A skid with its ends cut to a slope, as the white ones under the navy boards are.
const skid=(o:Wing,u:number,c=white_,deep=.94,wide=.075)=>{const {k,side,w,z,low}=o,m=painted(c,{wear:.45});low?k.box(m,side*(w+u),.04,z,wide,.08,deep):k.in(side*(w+u),0,z,()=>k.cut(m,[[-deep/2,0],[deep/2,0],[deep/2,.035],[deep/2-.10,.085],[-deep/2+.10,.085],[-deep/2,.035]],0,wide,{b:.004}),{ry:PI/2})}
const both=(k:Craft,m:ReturnType<typeof print>,o:readonly P2[],z:number,d:number)=>{for(const b of [1,-1])plate(k,m,o,z+b*(d/2+.0014),b<0)}
const rect=(x0:number,x1:number,y0:number,y1:number):P2[]=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]

// A watch without its strap: a rim of brushed steel, four lugs that bend back, a crown, a white face behind it.
function watch(k:Craft,site:number,x:number,y:number,z:number,R:number,low:boolean){
 const n=low?14:32,w=print(site,'watch');k.in(x,y,z,()=>{
  // Turned on its side: y runs out of the board.
  k.turn(alloy,[[R*1.0,0],[R*1.05,.02],[R*1.05,.055],[R*.98,.080],[R*.90,.076],[R*.885,.060]],0,0,0,{n,rx:PI/2})
  plate(k,w,arc(0,0,R*.89,R*.89,0,2*PI-2*PI/n,n-1),.061,false)
  for(const [a,b] of [[-1,1],[1,1],[-1,-1],[1,-1]])k.cut(alloy,([[.26,.94],[.56,.80],[.60,1.16],[.52,1.30],[.36,1.30],[.27,1.12]] as P2[]).map(([p,q])=>[a*p*R,b*q*R] as P2),.034,.045,{b:.010})
  k.rod(alloy,[R*1.03,0,.036],[R*1.16,0,.036],.024,.028,low?6:12)
 })
}
// Navy board on white skids, a rim of alloy round it. Beside the poles one side has the mark, the other one the watch.
function navy(o:Wing){
 const {k,side,w,z,site,low,back}=o,W=.94,H=1.60,x0=w+.05,x=side*(x0+W/2),ink=painted(0x14284f,{wear:.10,rough:.36}),with_=side>0!==back
 k.box(ink,x,H/2+.05,z,W,H-.06,.085,{b:.004});both(k,print(site,with_?'plain':'navy'),rect(x-W/2+.016,x+W/2-.016,.10,H-.002),z,.085)
 for(const u of [x0+.008,x0+W-.008])k.box(alloy,side*u,H/2+.05,z,.018,H-.05,.095,{b:.003});for(const y of [.085,H+.018])k.box(alloy,x,y,z,W,.018,.095,{b:.003})
 if(with_&&!back)for(const b of low?[1]:[1,-1])k.in(x,.72,z+b*.043,()=>watch(k,site,0,0,0,.315,low),{ry:b<0?PI:0})
 for(const u of [.14,W-.03])skid(o,u);cups(o,white_,1.60);pins(o,1.62)
}
// A white box as deep as a chair that grows narrower upwards, a navy field let into it with round lower corners.
function tall(o:Wing){
 const {k,side,w,z,site,low,back}=o,W=.86,H=1.70,D=.34,x=side*(w+.06+W/2),m=painted(white_,{wear:.34,rough:.38}),n=low?4:9
 const out:P2[]=[[x-W/2,.045],[x+W/2,.045],[x+W/2-.025,.62],[x+W/2-.075,H-.05],[x+W/2-.11,H],[x-W/2+.11,H],[x-W/2+.075,H-.05],[x-W/2+.025,.62]]
 k.cut(m,out,z,D,{b:.016});k.box(steel,x,.024,z,W-.10,.048,D-.06)
 // In the photos the field comes over the top edge like a tongue.
 const a=W/2-.13,q:P2[]=[...arc(x-a+.20,.62,.20,.20,PI,1.5*PI,n),...arc(x+a-.20,.62,.20,.20,1.5*PI,2*PI,n),[x+a-.012,H-.012],[x-a+.012,H-.012]];both(k,print(site,'tall'),q,z,D);k.box(painted(0x182c50,{wear:.2}),x,H+.004,z,2*a-.03,.012,D-.02,{b:0})
 if(side<0!==back)k.in(x+side*.06,.92,z+(back?-1:1)*(D/2+.002),()=>watch(k,site,0,0,0,.30,low),{ry:back?PI:0})
 if(!low)k.box(painted(0x202226,{wear:0}),x-side*(W/2-.10),.46,z+D/2+.003,.07,.03,.006,{b:0});cups(o,white_,1.66);pins(o,1.68)
}
// Royal blue posts; the roof hangs between them (roof below) and comes down to the sand a long step outside.
function bridge(o:Wing){
 const {k,side,w,z,low}=o,m=painted(0x1a4fc4,{wear:.22,rough:.4}),n=low?5:12
 k.box(m,side*(w+.045),.92,z,.09,1.84,.09,{b:.006});skid(o,.045,0x1a4fc4,.96,.10);k.box(m,side*(w+.30),.05,z,.60,.06,.09,{b:.004})
 const top=arc(side*(w-.02),0,side*1.02,.70,0,PI/2,n),low_=arc(side*(w-.02),0,side*.80,.50,PI/2,0,n);k.cut(m,side>0?[...top,...low_]:[...top,...low_].reverse(),z,.12,{b:.006});for(const u of [.88,1.0])k.box(m,side*(w+u),.03,z,.12,.06,.34,{b:.004})
 cups(o,white_,1.72);pins(o,1.84)
}
const roof=(k:Craft,site:number,w:number,F:number)=>{
 const h=F-.02,n=k.low?6:14,W=w-.02,o:P2[]=[];for(let i=0;i<=n;i++){const u=-1+2*i/n;o.push([u*W,h*(.42+.30*(1-u*u)*-1+.0)])}for(let i=n;i>=0;i--){const u=-1+2*i/n;o.push([u*W,h*(.86+.14*(1-u*u))])}
 k.cut(painted(0x1a4fc4,{wear:.2}),o,0,.10,{b:.004});both(k,print(site,'roof'),o,0,.10)
}
// A wheel from a cart, higher than the belt, its rim black: it leans on an orange post.
function wheels(o:Wing){
 const {k,side,w,z,site,low}=o,R=.66,n=low?16:40,x=side*(w+.13+R),y=R+.03,m=painted(0xf0621a,{wear:.24,rough:.4}),rim=painted(0x15161a,{wear:.28,rough:.34})
 plate(k,print(site,'wheel'),arc(x,y,R*.93,R*.93,0,2*PI-2*PI/n,n-1),z+.036,false);plate(k,print(site,'wheel'),arc(x,y,R*.93,R*.93,0,2*PI-2*PI/n,n-1),z-.036,true)
 k.bar(rim,arc(x,y,R*.965,R*.965,0,2*PI-2*PI/n,n-1),z,R*.085,.13,true);k.ball(brass,x,y,z+.04,[.05,.05,.03],low?6:12)
 k.box(m,side*(w+.05),.84,z,.10,1.68,.10,{b:.006});skid(o,.05,0xf0621a,.92,.10);for(const s of [-1,1])k.box(m,x+s*R*.62,.05,z,.20,.10,.42,{b:.01});cups(o,white_,1.62);pins(o,1.68)
}
// Three quarters of a rose window, each petal with its own point.
function petals(o:Wing){
 const {k,side,w,z,site,low}=o,R=.80,x=side*(w+.36),y=.84,pts:P2[]=[],n=low?1:3
 // Cut off straight on the side of the poles, so that the cups are free.
 for(let i=0;i<16;i++){const a0=i*PI/8-PI/16;for(let j=0;j<=n*2;j++){const t=j/(n*2),a=a0+t*PI/8,q=R*(.925+.075*sin(PI*t)**.7);pts.push([max(-.26,q*cos(a)),q*sin(a)])}}
 const line=pts.map(([a,b])=>[x+side*a,max(.05,y+b)] as P2),flat=line.filter((p,i)=>!i||Math.hypot(p[0]-line[i-1][0],p[1]-line[i-1][1])>.004),list=side>0?flat:[...flat].reverse()
 k.cut(painted(white_,{wear:.2}),list,z,.055,{b:.003})
 // The picture is that of the whole rose: only the part that is left of it is laid on.
 const [a,b,c,d]=print(site,'petals').art!,m=print(site,'petals');for(const s of [1,-1]){const idx:number[]=[],pos:number[]=[x,y,z+s*.029],uv=[(a+c)/2,(b+d)/2],nor=[0,0,s];list.forEach(([p,q])=>{pos.push(p,q,z+s*.029);nor.push(0,0,s);uv.push(a+(c-a)*(.5+(p-x)/(2*R)),b+(d-b)*(.5+(q-y)/(2*R)))});for(let i=0;i<list.length;i++){const e=1+i,f=1+(i+1)%list.length;s>0?idx.push(0,e,f):idx.push(0,f,e)}k.raw(m,pos,nor,idx,uv)}
 k.box(pale,side*(w+.05),.83,z,.075,1.66,.075,{b:.004});skid(o,.05);skid(o,.72);cups(o,white_,1.62);pins(o,1.66)
}
const half=(k:Craft,site:number,w:number,F:number)=>{
 // Half a rose lies on the sand in the middle, two smaller ones beside it.
 const m=print(site,'petals'),[a,b,c,d]=m.art!;for(const [x,R] of [[0,min(F,.5)],[-w*.62,min(F,.5)*.72],[w*.62,min(F,.5)*.72]] as const){const n=k.low?8:20,o=arc(x,.02,R,R,0,PI,n);k.cut(painted(white_,{wear:.2}),o,0,.05,{b:.003});for(const s of [1,-1]){const pos:number[]=[x,.02,s*.0265],uv=[(a+c)/2,(b+d)/2],nor=[0,0,s],idx:number[]=[];o.forEach(([p,q])=>{pos.push(p,q,s*.0265);nor.push(0,0,s);uv.push(a+(c-a)*(.5+(p-x)/(2*R)),b+(d-b)*(.5+(q-.02)/(2*R)))});for(let i=0;i<n;i++)s>0?idx.push(0,1+i,2+i):idx.push(0,2+i,1+i);k.raw(m,pos,nor,idx,uv)}}
}
// Black board with stars and lozenges sawn out of it. One can see the ring through the holes.
const holes=(x0:number,x1:number,y0:number,y1:number,nx:number,ny:number,fits:(x:number,y:number)=>boolean=()=>true)=>{
 const out:P2[][]=[],a=(x1-x0)/nx,b=(y1-y0)/ny;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const x=x0+(i+.5)*a,y=y0+(j+.5)*b,q=(i+j)%2;if(!fits(x,y))continue;out.push(q?[[x-a*.38,y],[x,y-b*.42],[x+a*.38,y],[x,y+b*.42]]:[[x-a*.36,y-b*.36],[x-a*.02,y-b*.12],[x+a*.36,y-b*.36],[x+a*.14,y],[x+a*.36,y+b*.36],[x-a*.02,y+b*.12],[x-a*.36,y+b*.36],[x-a*.14,y]])}
 return out
}
function screen(o:Wing){
 const {k,side,w,z,low}=o,W=.86,x=side*(w+.05+W/2),m=painted(0x17181b,{wear:.16,rough:.5}),a=W/2,y0=1.04,y1=1.50,yt=1.88
 for(const u of [.05,W+.01])k.box(m,side*(w+u),.76,z,.085,1.52,.085,{b:.005})
 // Its head runs up into a point between two shoulders.
 const head:P2[]=[[x-a,y0],[x+a,y0],[x+a,y1],[x+a*.90,y1+.03],[x+a*.72,y1+.10],[x+a*.50,y1+.17],[x+a*.26,y1+.23],[x+a*.10,y1+.29],[x,yt],[x-a*.10,y1+.29],[x-a*.26,y1+.23],[x-a*.50,y1+.17],[x-a*.72,y1+.10],[x-a*.90,y1+.03],[x-a,y1]]
 k.cut(m,head,z,.030,{b:0,holes:holes(x-a+.07,x+a-.07,y0+.05,y1+.17,low?3:6,low?3:6,(p,q)=>q<y1-.02||Math.abs(p-x)<a*.45)})
 k.cut(m,rect(x-a,x+a,.09,.60),z,.030,{b:0,holes:holes(x-a+.06,x+a-.06,.14,.56,low?3:6,low?2:4)});for(const y of [.09,.60,y0])k.box(m,x,y,z,W,.045,.06,{b:.003})
 for(const u of [.05,W+.01])skid(o,u,0x17181b,.90);cups(o,white_,1.50);pins(o,1.50)
}
const lattice=(k:Craft,_site:number,w:number,F:number)=>{const m=painted(0x17181b,{wear:.18,rough:.5}),W=w-.03,h=F-.02;for(const s of [-1,1])k.cut(m,rect(min(s*.02,s*W),max(s*.02,s*W),.05,h),0,.028,{b:0,holes:holes(min(s*.02,s*W)+.05,max(s*.02,s*W)-.05,.09,h-.04,k.low?4:9,k.low?1:3)});for(const y of [.05,h])k.box(m,0,y,0,2*W,.04,.055,{b:.003});for(const x of [-W,0,W])k.box(m,x,h/2,0,.05,h,.055,{b:.003})}
// Two white frames beside each other that end in a point like a window of the old town, dark teal in them.
function ogee(o:Wing){
 const {k,side,w,z,site,back}=o,m=painted(white_,{wear:.26,rough:.4}),W=.48
 const out=(x:number,a:number,H:number,y0:number):P2[]=>[[x-a,y0],[x+a,y0],[x+a,H-.52],[x+a*1.0,H-.40],[x+a*.86,H-.31],[x+a*.66,H-.25],[x+a*.50,H-.16],[x+a*.22,H-.06],[x,H],[x-a*.22,H-.06],[x-a*.50,H-.16],[x-a*.66,H-.25],[x-a*.86,H-.31],[x-a,H-.40],[x-a,H-.52]]
 for(const i of back?[0]:[0,1]){const x=side*(w+.07+W/2+i*(W+.07)),Z=z-.07*i;k.cut(m,out(x,W/2,1.84,.03),Z,.13,{b:.006});both(k,print(site,'ogee'),out(x,W/2-.05,1.76,.10),Z,.13);for(const u of [x-W*.34,x+W*.34])k.box(m,u,.03,Z,.07,.06,.62,{b:.004})}
 cups(o,white_,1.62);pins(o,1.62)
}
// A block of orange cut like a spool, a black line round it, and white plates for the cups.
function orange(o:Wing){
 const {k,side,w,z}=o,m=painted(0xf0621a,{wear:.22,rough:.36}),line=painted(0x1a1517,{wear:0}),W=.52,H=1.74,s=(u:number)=>side*(w+u),o_=(e:number):P2[]=>{const p:P2[]=[[s(.10-e),.05-e],[s(.10+W+.13+e),.05-e],[s(.10+W+.13+e),.14],[s(.10+W+.02+e),.26],[s(.10+W+.02+e),H-.22],[s(.10+W+.13+e),H-.10],[s(.10+W+.13+e),H+e],[s(.10-e),H+e]];return side>0?p:p.reverse()}
 k.cut(line,o_(.012),z,.13,{b:0});k.cut(m,o_(0),z,.156,{b:.006})
 for(const [y,h] of [[1.38,.40],[.86,.46],[.30,.40]])k.box(pale,s(.085),y,z,.13,h,.17,{b:.008});for(const u of [.20,.58])skid(o,u,0xf0621a);cups(o,white_,1.66);pins(o,1.70)
}
// Planed boards round a field of white stars.
function star(o:Wing){
 const {k,side,w,z,site}=o,m=M('oak',0xc79a66,{size:.9,rough:.6,wear:.12}),W=.90,H=1.62,x=side*(w+.07+W/2)
 for(const s of [-1,1])k.box(m,x+s*(W/2-.055),H/2+.03,z,.11,H-.06,.115,{b:.006});for(const [y,h] of [[H-.055,.11],[.13,.14]])k.box(m,x,y,z,W-.22,h,.115,{b:.006})
 k.box(m,x,H/2+.04,z,W-.20,H-.24,.03,{b:0});both(k,print(site,'star'),rect(x-W/2+.105,x+W/2-.105,.195,H-.105),z,.03);for(const u of [.14,W])skid(o,u,0xb98c58);cups(o,0xd9b88a,1.62);pins(o,1.62)
}
// White, straight beside the poles; outside its edge runs down from the ears over the nose and the throat to the foot.
const crest:P2[]=[[0,0],[1,0],[1,.10],[.97,.16],[.88,.25],[.76,.34],[.66,.43],[.595,.52],[.575,.60],[.60,.655],[.66,.695],[.735,.715],[.80,.722],[.835,.745],[.83,.785],[.78,.825],[.68,.875],[.56,.925],[.46,.952],[.445,.985],[.40,.958],[.35,1],[.30,.955],[.16,.945],[0,.93]]
function neck(o:Wing){
 const {k,side,w,z,site}=o,W=.80,H=1.82,s=(u:number)=>side*(w+.04+u),p:P2[]=[...crest.map(([u,y])=>[s(u*W),.10+y*(H-.10)] as P2)],list=side>0?p:[...p].reverse(),m=print(site,'neck'),[a,b,c,d]=m.art!
 k.cut(painted(white_,{wear:.3}),list,z,.05,{b:.004})
 // The nose looks outwards on both sides, so on the left the picture is turned over; the word on it has a plate of its own.
 for(const f of [1,-1]){const g=new T.ShapeGeometry(new T.Shape(crest.map(([u,y])=>new T.Vector2(u,y)))),q=g.getAttribute('position'),i=[...g.index!.array],pos:number[]=[],uv:number[]=[],nor:number[]=[];for(let j=0;j<q.count;j++){const u=q.getX(j),v=q.getY(j);pos.push(s(u*W),.10+v*(H-.10),z+f*.0265);nor.push(0,0,f);uv.push(a+(c-a)*u,b+(d-b)*v)}if(side*f<0)for(let j=0;j<i.length;j+=3)[i[j],i[j+1]]=[i[j+1],i[j]];k.raw(m,pos,nor,i,uv)
  k.in(s(.40*W),.52,z+f*.0275,()=>k.face(print(site,'word'),0,0,0,.50,.30),{ry:f<0?PI:0})}
 for(const u of [.10,W-.08])skid(o,u);cups(o,white_,1.66);pins(o,1.70)
}
// White ribs that lean on the post, with a band of holes in them, the same in dark green behind, a ball of box on top.
function sickle(o:Wing){
 const {k,l,side,w,z,low,back}=o,n=low?6:12,put=(c:number,u0:number,Z:number,h:number,open:boolean)=>{
  const at=(t:number,q:number):P2=>{const a=PI/2*t,R=q?1:.52;return [side*(w+u0+.66-(.64*(1-cos(a)))*R-(q?0:.15)),.08+(h-.08)*sin(a)*(q?1:.90)]},A:P2[]=[],B:P2[]=[];for(let i=0;i<=n;i++){A.push(at(i/n,1));B.push(at(i/n,0))}
  const list=[...A,...B.reverse()],gaps:P2[][]=[],m=low?4:9;if(open)for(let i=0;i<m;i++){const t0=(i+.16)/m*.94+.02,t1=(i+.84)/m*.94+.02,mix=(t:number,q:number):P2=>{const a=at(t,1),b=at(t,0);return [a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q]};gaps.push(i%2?[mix(t0,.24),mix(t1,.24),mix((t0+t1)/2,.80)]:[mix((t0+t1)/2,.20),mix(t1,.76),mix(t0,.76)])}
  k.cut(painted(c,{wear:.24,rough:.42}),side>0?list:[...list].reverse(),Z,.05,{b:open?0:.004,holes:gaps})}
 put(0x12463c,.22,z-.10,1.30,true);put(white_,0,z,1.62,true);k.box(pale,side*(w+.05),.84,z,.08,1.68,.08,{b:.004});k.box(pale,side*(w+.10),1.70,z,.26,.03,.22,{b:.004});k.box(pale,side*(w+.36),.09,z-.04,.66,.07,.10,{b:.004});for(const u of [.10,.62])skid(o,u)
 if(!back||!low){l.dome('box',[side*(w+.10),1.86,z],[.125,.125,.125],low?16:70,.085,{from:-1,shade:.45});k.ball(M('hedge',0x22381a,{rough:1,wear:0}),side*(w+.10),1.86,z,.118,low?6:10)}
 cups(o,white_,1.66);pins(o,1.66)
}
// Two leaves of a door each, from a house of merchants.
function doors(o:Wing){
 const {k,side,w,z,site,low,back}=o,m=M('oak',0x8a4a20,{size:.8,rough:.5,wear:.2}),W=.60,n=low?6:16
 for(const i of back?[0]:[0,1]){const x=side*(w+.06+W/2+i*(W+.05)),Z=z-.10*i,H=1.80,out:P2[]=[[x-W/2,.02],[x+W/2,.02],...arc(x,H-W/2,W/2,W/2,0,PI,n)],inn:P2[]=[[x-W/2+.025,.05],[x+W/2-.025,.05],...arc(x,H-W/2,W/2-.025,W/2-.025,0,PI,n)];k.cut(m,out,Z,.10,{b:.006});both(k,print(site,'door'),inn,Z,.10);k.bar(M('oak',0x6e3817,{size:.6,rough:.5}),[[x+W/2-.012,.02],...arc(x,H-W/2,W/2-.012,W/2-.012,0,PI,n),[x-W/2+.012,.02]],Z,.045,.135)
  for(const u of [x-W*.36,x+W*.36])k.box(m,u,.03,Z,.08,.06,.56,{b:.004})}
 cups(o,0x7a401b,1.60);pins(o,1.62)
}
// A boat of the pearl fishers as long as a man is wide with his arms out: ribs, a sheer that rises to the stem, two sails.
function dhow(o:Wing){
 const {k,side,w,z,low,back}=o,m=painted(0x3c8fd0,{wear:.55,rough:.6}),plank=M('oak',0xa9764a,{size:.55,rough:.7,wear:.3}),dark=M('oak',0x6a3f22,{size:.5,rough:.7}),cloth=M('canvas',0xf1ede4,{rough:.86,wear:.1})
 k.box(m,side*(w+.05),.92,z,.09,1.84,.09,{b:.006});skid(o,.05,0x3c8fd0,.94,.10);k.box(m,side*(w+.55),.05,z,1.0,.09,.14,{b:.006});skid(o,.96,0x3c8fd0,.70,.10)
 const L=1.16,x0=side*(w+.10),W=.21,sheer=(t:number)=>.44+.05*(1-t)*(1-t)+.34*t*t*t
 // Hull: u runs round its section, v from the stern to the stem.
 k.skin(plank,low?6:12,low?6:14,(u,v)=>{const a=PI*(u-.5),b=W*min(1,.62+1.6*v)*(1-v**3.2),y=sheer(v),keel=.10+.10*v*v;return [x0+side*(L*v+.10*v*v*(y-keel)*(1-Math.abs(a)*.2)),y-(y-keel)*cos(a)**.72,z+b*sin(a)*(1+.10*Math.abs(sin(a)))]},{back:true,scale:[.8,L]})
 for(const s of [-1,1]){const p:[number,number,number][]=[];for(let i=0;i<=8;i++){const v=i/8;p.push([x0+side*(L*v+.10*v*v*.3),sheer(v)+.012,z+s*W*min(1,.62+1.6*v)*(1-v**3.2)*1.08])}for(let i=0;i<8;i+=low?2:1)k.rod(dark,p[i],p[min(8,i+(low?2:1))],.016,.016,low?4:6)}
 k.rod(dark,[x0+side*L*1.02,.18,z],[x0+side*(L+.24),1.02,z],.022,.014,low?5:8);k.box(dark,x0+side*.12,.60,z,.22,.18,.30,{b:.006})
 for(const [u,h,q] of (back?[[.50,1.62,.52]]:[[.36,1.66,.44],[.70,1.86,.60]]) as [number,number,number][]){const X=x0+side*u,lean=side*.05;k.rod(dark,[X,.24,z],[X+lean,h,z],.024,.015,low?5:8);
  // A sail like a shark's fin: its long side hangs on a yard that slopes up and forwards.
  k.rod(dark,[X-side*q*.35,.78,z+.03],[X+side*q*.72,h+.05,z+.03],.013,.009,5);k.skin(cloth,low?3:6,low?3:7,(a,b)=>{const px=-q*.35+q*1.07*b,py=.78+(h-.73)*b,fx=q*.62*(1-b)+q*.72*b,fy=.72+.10*(1-b)+(h-.67)*b*b,t=a;return [X+side*(px+(fx-px)*t),py+(fy-py)*t,z+.03+.085*sin(PI*t)*sin(PI*min(1,b*1.05))]},{back:true,scale:[.6,.9]})}
 cups(o,0x3c8fd0,1.72);pins(o,1.84)
}
const beam=(k:Craft,_site:number,w:number,F:number)=>{const m=M('oak',0x5a3521,{size:.9,rough:.6}),y=min(F-.10,.34);k.box(m,0,y,0,2*w-.04,.15,.07,{b:.006});for(const s of [1,-1])k.box(brass,0,y+s*.066,0,2*w-.05,.014,.076,{b:0});for(let i=0;i<(k.low?0:9);i++)for(const f of [1,-1])k.ball(brass,(i-4)*w*.21,y,f*.036,[.012,.012,.008],6)
 // Half a plate of brass hangs below it in the middle.
 const R=min(.24,y-.10);if(R>.1){const n=k.low?8:18,o=arc(0,y-.075,R,R,PI,2*PI,n);k.cut(brass,o,0,.02,{b:0,holes:k.low?[]:[arc(-R*.42,y-.075-R*.36,R*.17,R*.17,0,2*PI-.8,7),arc(R*.42,y-.075-R*.36,R*.17,R*.17,0,2*PI-.8,7),arc(0,y-.075-R*.62,R*.17,R*.17,0,2*PI-.8,7),arc(0,y-.075-R*.25,R*.14,R*.14,0,2*PI-.8,7)]})}}
const sail=(k:Craft,site:number,w:number,F:number)=>{const m=M('oak',0xb98556,{size:.9,rough:.7,wear:.2}),y=min(F-.05,.30),W=w-.03,n=k.low?6:7,cloth:P2[]=[[W-.04,y-.05],[-W+.04,y-.05]];k.box(m,0,y,0,2*W,.10,.07,{b:.006})
 for(let i=0;i<n;i++){const a=-W+.04+(2*W-.08)*i/n,b=-W+.04+(2*W-.08)*(i+1)/n;for(let j=1;j<=(k.low?2:5);j++){const t=j/(k.low?2:5);cloth.push([a+(b-a)*t,y-.10-.075*sin(PI*t)])}}both(k,print(site,'sail'),cloth,0,.012)}
// The clock tower of the Corniche, built of board: a stage with green shutters, the clock, a balustrade, a dome.
function tower(o:Wing){
 const {k,side,w,z,site,low}=o,S=.58,x=side*(w+.10+S/2),red=painted(0xd2502a,{wear:.20,rough:.5}),wh=painted(white_,{wear:.22,rough:.45}),green=painted(0x2aa08c,{wear:.12}),n=low?8:20,dial=print(site,'dial')
 k.box(red,x,.36,z,S,.66,S,{b:.006});for(const y of [.05,.68,1.12,1.72])k.box(wh,x,y,z,S+(y===.68?.20:.08),y===.05?.10:.05,S+(y===.68?.20:.08),{b:.008});k.box(red,x,.90,z,S-.06,.42,S-.06,{b:0});k.box(red,x,1.42,z,S-.04,.56,S-.04,{b:0})
 for(const a of [-1,1])for(const c of [-1,1]){k.box(wh,x+a*(S/2-.02),.90,z+c*(S/2-.02),.075,1.62,.075,{b:.004});if(!low)k.rod(wh,[x+a*(S/2+.02),1.74,z+c*(S/2+.02)],[x+a*(S/2+.02),1.84,z+c*(S/2+.02)],.022,.016,6)}
 for(let q=0;q<4;q++){const a=q*PI/2;k.in(x,0,z,()=>{k.in(0,1.42,S/2-.018,()=>k.face(dial,0,0,0,S-.16,S-.16));for(const u of [-.12,.12]){k.box(green,u,.90,S/2-.028,.17,.34,.012,{b:0});if(!low)for(let i=0;i<7;i++)k.box(painted(0x1c7d6e,{wear:0}),u,.76+i*.045,S/2-.019,.15,.010,.010,{b:0})}
  k.cut(wh,[[-.17,.04],[.17,.04],[.17,.30],...arc(0,.30,.17,.24,0,PI,low?4:8),[-.17,.30]],S/2+.004,.014,{b:0});k.cut(painted(0x8c2f14,{wear:0}),[[-.12,.04],[.12,.04],[.12,.30],...arc(0,.30,.12,.18,0,PI,low?4:8),[-.12,.30]],S/2+.011,.010,{b:0})},{ry:a})}
 k.turn(wh,[[.25,1.745],[.25,1.80],[.265,1.87],[.255,1.97],[.21,2.06],[.13,2.13],[.045,2.165],[.030,2.21],[.042,2.25],[.022,2.29],[.030,2.33],[.012,2.38],[.018,2.42],[.004,2.52]],x,0,z,{n});cups(o,white_,1.66);pins(o,1.66)
}
// A screen of walnut with a scalloped head, slats in it, brass along every edge, half a rose of brass beside the poles.
function carved(o:Wing){
 const {k,side,w,z,site,low}=o,m=M('oak',0x5a3521,{size:.8,rough:.48,wear:.14}),W=.96,s=(u:number)=>side*(w+.05+u),H=1.72,n=low?3:7
 // The head: two waves and a slope down to the outside.
 const top:P2[]=[];for(let j=0;j<3;j++)for(let i=0;i<=n;i++){const t=i/n,u=(j+t)*W/3;top.push([u,H-.24*(u/W)**1.4+.055*sin(PI*t)])}
 const ring:P2[]=[[0,.06],[W,.06],...[...top].reverse()].map(([u,y])=>[s(u),y] as P2),hole:P2[]=[[s(.11),.52],[s(W-.11),.52],[s(W-.11),H-.40],[s(.11),H-.17]];k.cut(m,side>0?ring:[...ring].reverse(),z,.085,{b:.005,holes:[hole]})
 for(const f of [1,-1]){k.bar(brass,top.map(([u,y])=>[s(u),y-.022] as P2),z+f*.044,.022,.008);k.bar(brass,[...hole,hole[0]],z+f*.044,.020,.008);k.bar(brass,[[s(.03),.10],[s(W-.03),.10]],z+f*.044,.02,.008)
  if(!low)for(let i=0;i<8;i++)for(const y of [.22,.42])k.ball(brass,s(.12+i*(W-.24)/7),y,z+f*.044,[.012,.012,.007],5)}
 for(let i=0;i<(low?5:10);i++){const t=(i+.5)/(low?5:10),u=.11+(W-.22)*t;k.beam(m,[s(u),.52],[s(u-.05*(1-t)),H-.17-.23*t],z,.026,.040,.003)}
 const R=.34;for(const f of [1,-1])plate(k,print(site,'brass'),[[s(.11),.98-R],...arc(s(.11),.98,side*R,R,-PI/2,PI/2,low?6:14),[s(.11),.98+R]],z+f*.024,f<0)
 for(const u of [.12,W-.06])skid(o,u,0x4a2a18);cups(o,0x5a3521,1.62);pins(o,1.68)
}
// Brown boards with a round head, three behind each other, all with the same rider on them.
function riders(o:Wing){
 const {k,side,w,z,site,low,back}=o,m=painted(0x3b2a2b,{wear:.18,rough:.40}),rim=painted(0x6a5450,{wear:.2}),W=.74,n=low?6:16
 for(const i of back?[0]:[0,1]){const x=side*(w+.06+W/2+.20*i),Z=z-.34*i,H=1.76,a=W/2,R=.26,out:P2[]=[[x-a,.04],[x+a,.04],...arc(x+a-R,H-R,R,R,0,PI/2,n>>1),...arc(x-a+R,H-R,R,R,PI/2,PI,n>>1)];k.cut(rim,out,Z,.20,{b:.004});const inn=out.map(([p,q])=>[x+(p-x)*.965,.04+(q-.04)*.985] as P2);both(k,print(site,'rider'),inn,Z,.20);k.box(m,x,.02,Z,W-.06,.04,.30)}
 cups(o,0x3b2a2b,1.62);pins(o,1.62)
}
// A horse of gilded steel, only its forehand: the neck a bow, the head drawn in, long strands of mane that swing free of it
// and close to a ring under the throat, all of it on one leg over a violet button. Traced off the photo of the fence:
// [along, down, width] in points of that picture, thickness in metres.
type Bone=readonly [x:number,y:number,wide:number,thick:number]
const forehand:Record<string,readonly Bone[]>={
 leg:[[1122,1046,30,.034],[1118,1000,34,.036],[1106,930,40,.040],[1098,850,46,.046],[1104,770,58,.054],[1118,700,78,.066],[1134,640,116,.085],[1150,585,132,.10]],
 trunk:[[1178,672,60,.05],[1160,610,118,.10],[1128,540,150,.14],[1092,460,168,.17],[1072,390,172,.17],[1078,322,150,.15],[1112,268,112,.12],[1168,240,86,.095],[1236,240,74,.080],[1300,272,66,.070],[1346,322,62,.064],[1366,378,66,.066]],
 // A blade that stands out behind the elbow.
 blade:[[1000,392,6,.02],[1022,470,60,.045],[1062,560,84,.05],[1112,628,74,.05],[1190,664,52,.045],[1262,684,34,.04]],
 lifted:[[1150,618,96,.09],[1216,650,82,.074],[1286,684,62,.056],[1328,706,50,.048],[1312,742,44,.040],[1262,776,34,.032],[1222,812,28,.028],[1196,858,26,.026]],
 head:[[1352,330,34,.05],[1374,372,62,.066],[1362,430,56,.060],[1346,486,42,.046],[1338,536,36,.038],[1332,552,16,.03]],
 ear:[[1346,336,8,.012],[1368,326,20,.014],[1394,322,3,.006]],
 m1:[[1352,318,14,.018],[1290,238,26,.022],[1200,208,30,.024],[1120,212,26,.022],[1066,180,4,.008]],
 m2:[[1296,262,14,.018],[1200,226,24,.022],[1090,222,28,.022],[980,226,26,.022],[880,250,20,.018],[822,296,14,.014],[802,334,3,.006]],
 m3:[[900,398,4,.008],[940,300,18,.018],[1008,238,26,.022],[1086,236,28,.022],[1140,296,26,.022],[1176,384,24,.020],[1214,452,22,.018],[1276,486,16,.014],[1336,492,8,.010]],
 m4:[[1150,330,12,.014],[1196,344,18,.014],[1232,350,3,.006]],
 m5:[[1186,470,10,.012],[1218,424,20,.014],[1236,398,12,.012],[1256,390,3,.006]],
 m6:[[1290,480,8,.010],[1262,436,18,.014],[1272,384,16,.014],[1312,334,8,.010]],
 m7:[[1284,488,10,.012],[1276,520,14,.012],[1300,542,3,.006]],
 m8:[[1168,300,12,.014],[1190,392,22,.016],[1196,456,20,.016],[1188,520,3,.006]]
}
// A bar that follows these bones: round where it is thick, with an edge along the back and one along the belly.
function bend(k:Craft,m:ReturnType<typeof M>,b:readonly Bone[],at:(x:number,y:number)=>P2,z:number,s:number,nu:number,nv:number){
 const n=b.length-1,q=b.map(([x,y,w,t])=>[...at(x,y),w*s/2,t] as const)
 const get=(v:number)=>{const f=min(n-1e-6,max(0,v*n)),i=Math.floor(f),t=f-i,p=(j:number)=>q[min(n,max(0,j))];return [0,1,2,3].map(c=>{const [a,b_,d,e]=[p(i-1)[c],p(i)[c],p(i+1)[c],p(i+2)[c]];return .5*(2*b_+(d-a)*t+(2*a-5*b_+4*d-e)*t*t+(3*b_-a-3*d+e)*t*t*t)})}
 const flip=at(1,0)[0]<at(0,0)[0]
 k.skin(m,nu,nv,(u,v)=>{const c=get(v),d=get(min(1,v+.01)),e=get(max(0,v-.01)),x=d[0]-e[0],y=d[1]-e[1],l=Math.hypot(x,y)||1,a=(flip?-1:1)*u*2*PI,w=max(.0015,c[2])*cos(a),h=max(.0015,c[3])*sin(a)*(.72+.28*Math.abs(sin(a)));return [c[0]-y/l*w,c[1]+x/l*w,z+h]})
}
function horses(o:Wing){
 const {k,side,w,z,low}=o,m=painted(0x2b1656,{wear:.16,rough:.36}),fine=M('brass',0xecc256,{rough:.30,metal:.58,wear:.02}),s=.00181,at=(x:number,y:number):P2=>[side*(w+.05+(x-880)*s),(1240-y)*s],X=at(1122,0)[0]
 k.box(m,side*(w+.05),.88,z,.10,1.76,.10,{b:.006});for(const v of [.15,1.0])k.box(m,side*(w+v),.045,z,.10,.09,.60,{b:.006});k.box(m,side*(w+.52),.145,z,1.04,.11,.16,{b:.008})
 k.turn(painted(0xeeece6,{wear:.2}),[[.215,.20],[.165,.268],[0,.268]],X,0,z,{n:low?10:28});k.turn(fine,[[.170,.266],[.176,.280],[.168,.294],[0,.294]],X,0,z,{n:low?10:28});k.turn(m,[[.160,.292],[.158,.318],[.120,.352],[.05,.366],[0,.368]],X,0,z,{n:low?10:28})
 for(const [name,b] of Object.entries(forehand)){
  const strand=name[0]==='m';if(low&&(name==='m4'||name==='m5'||name==='m6'||name==='m7'))continue
  bend(k,fine,b,at,z,s,low?5:strand?8:18,low?b.length+1:(b.length-1)*(strand?6:5))
 }
 cups(o,0x2b1656,1.70);pins(o,1.76)
}
// ---------------------------------------------------------------- what grows at their feet, all of it in pots
const grey=M('plaster',0x74787b,{size:.6,rough:.86,wear:.2}),terra=M('clay',0xa9583a,{rough:.8}),chalk=M('plaster',0xe4e1da,{size:.6,rough:.8,wear:.2}),rust=M('clay',0x9a4632,{rough:.7}),earth=M('soil',0x3f3227,{size:.4,rough:1,wear:0})
const green=new T.Color(.52,.60,.42),deep=new T.Color(.40,.52,.36),milk=[new T.Color(1.02,1.0,.94),new T.Color(.95,.96,.86)]
const leafy=[new T.Color(.15,.27,.19),new T.Color(.20,.30,.17),new T.Color(.12,.23,.18)],dry=new T.Color(.62,.44,.26)
// Date palms are blue-green and dull; under white lamps a bright leaf would glow.
const crown=(l:Leaves,x:number,y:number,z:number,s:number,n:number)=>{const r=l.r;for(let i=0;i<n+2;i++){const old=i>=n,t=old?1:i/n;l.frond('frond',x,y-.02-(old?.08:0),z,s*(old?.58:.78+.34*r()),s*(old?.22:.34),i*2.4+r()*.5,old?-.55-.4*r():1.34-1.22*t+.12*(r()-.5),old?.75:1.05+.9*t,{ao:old?.5:.60+.40*(1-t),dull:.4,tint:old?dry:leafy[i%3]})}}
const crate=(k:Craft,m:ReturnType<typeof M>,x:number,z:number,w:number,h:number,ry:number)=>k.in(x,0,z,()=>{k.box(m,0,h/2,0,w,h,w,{b:.012});k.box(earth,0,h+.002,0,w-.06,.01,w-.06,{b:0})},{ry})
const bowl=(k:Craft,m:ReturnType<typeof M>,x:number,z:number,r:number,h:number)=>{k.turn(m,[[r*.66,0],[r*.80,.02],[r*1.0,h*.7],[r*1.02,h],[r*.92,h],[r*.90,h*.9]],x,0,z,{n:k.low?8:18});k.turn(earth,[[r*.92,h*.92],[0,h*.94]],x,0,z,{n:k.low?6:12})}
// White hydrangeas over the rim of a box.
function white(l:Leaves,x:number,y:number,z:number,s:number){const r=l.r,n=l.low?5:8,w=r()*6.3;for(let i=0;i<n;i++){const a=i*2.39996+w,q=(i?.05*Math.sqrt(i)+.03:0)*s*(.9+.25*r()),R=(.072+.022*r())*s,h=y+.10*s-q*q*2.2+.03*(r()-.5),N:[number,number,number]=[cos(a)*q*5,1,sin(a)*q*5];l.low?l.knob('hydrangeas',x+q*cos(a),h,z+q*sin(a),R*1.1,N,{tint:milk[i&1],sway:.06}):l.mophead(x+q*cos(a),h,z+q*sin(a),R,N,milk,.34+.24*r(),{sway:.06})}
 for(let i=0,m=l.low?3:9;i<m;i++){const a=i*2.4+w,q=(.12+.07*r())*s;l.card('bigleaf',x+q*cos(a),y-.03+.05*r(),z+q*sin(a),.14*s,.14*s,{yaw:PI/2-a,pitch:.5+.5*r(),tint:green,ao:.62,sway:.1})}}
// Fiddle leaves as large as a plate on one stem.
function fig(k:Craft,l:Leaves,x:number,y:number,z:number,h:number){const r=l.r,n=l.low?9:26,lean=.05*(r()-.5);k.rod(M('bark',0x6a5a48,{size:.4}),[x,y,z],[x+lean,y+h*.92,z],.018,.009,l.low?4:7);for(let i=0;i<n;i++){const t=(i+.4)/n,a=i*2.39996+.5*r(),s=.27*(1.05-.35*t)*(.85+.3*r()),q=.045;l.card('bigleaf',x+lean*t+q*cos(a),y+h*(.16+.80*t),z+q*sin(a),s*.92,s*1.15,{yaw:PI/2-a,pitch:1.05-.75*t+.3*(r()-.5),tint:i%3?deep:green,ao:.55+.45*t,sway:.12,bend:.05})}}
function low_(k:Craft,l:Leaves,x:number,z:number,s:number){fern(l,l.r,.24,.44*s,l.low?24:96,x,z,[.42,.55,.62],1.1)}
const sets:Record<string,(k:Craft,l:Leaves,x:number,z:number,n:number,side:number)=>void>={
 // Three young date palms, the middle one taller, white flowers at the feet of all of them.
 dates(k,l,x,z,n,side){const r=l.r;for(let i=0;i<n;i++){const u=x+side*(.14+[0,.50,.30][i]+.08*r()),v=z+[.02,-.10,.52][i]+.08*(r()-.5),h=[.78,1.05,.62][i]*(.9+.2*r()),q=.34;crate(k,i%2?chalk:grey,u,v,q,.30,(r()-.5)*.5);palm({k,l,r},u,.29,v,h,.5,0,.05*(r()-.5));crown(l,u,.29+h,v,.60+.10*r(),l.low?9:17);white(l,u+.04,.31,v+.10,.92);if(!l.low)white(l,u-.10,.30,v-.06,.7)}},
 // A palm without a stem in a box of clay.
 cycas(k,l,x,z,n,side){const r=l.r;for(let i=0;i<min(2,n);i++){const u=x+side*(.22+.62*i),v=z+.10*(i?-1:1);crate(k,terra,u,v,.42,.34,.2*(r()-.5));k.ball(M('bark',0x5d4a34,{size:.3}),u,.42,v,[.11,.13,.11],l.low?5:9);crown(l,u,.44,v,.86,l.low?10:22);if(n>1&&!i)white(l,u+side*.24,.30,v+.24,.8)}},
 // Bamboo that has been trimmed at shoulder height, ferns in white boxes before it.
 bamboo(k,l,x,z,n,side){const r=l.r,u=x+side*.30;bowl(k,terra,u,z-.10,.24,.42);canes({k,l,r},1.45+.2*r(),.46,l.low?5:14,[u,.38,z-.10],.46);for(let i=1;i<n;i++){const a=u+side*(i*.46-.2),v=z+.30;crate(k,chalk,a,v,.36,.24,.3*(r()-.5));low_(k,l,a,v,.95);if(i>1)white(l,a+.16,.26,v+.10,.8)}},
 // A tall fiddle leaf in a box of rust red, white flowers under it.
 figs(k,l,x,z,n,side){const r=l.r;for(let i=0;i<min(2,n);i++){const u=x+side*(.20+.50*i),v=z-.06+.22*i;crate(k,i?chalk:rust,u,v,.40,.34,.25*(r()-.5));fig(k,l,u,.33,v,i?.86:1.34+.2*r());white(l,u+.08,.36,v+.10,.86);if(!l.low)white(l,u-.12,.35,v+.02,.74)}},
 // Ferns and white hydrangeas in long white boxes on a mat of grass.
 ferns(k,l,x,z,n,side){const r=l.r;for(let i=0;i<n;i++){const u=x+side*(.20+.44*i),v=z+[.10,-.06,.18][i];crate(k,chalk,u,v,.38,.22,.2*(r()-.5));i===1||n===1?low_(k,l,u,v,1.15):(white(l,u-.07,.24,v,1.05),white(l,u+.13,.23,v+.08,.9))}},
 // A bowl of dark stone with a round bush in it.
 bush(k,l,x,z,n,side){const r=l.r,u=x+side*.34,s=.8+.1*n;bowl(k,M('granite',0x3c3d40,{size:.6,rough:.55}),u,z,.30*s,.44*s);k.ball(M('hedge',0x22381a,{rough:1,wear:0}),u,.66*s,z,[.26*s,.24*s,.26*s],l.low?6:10);l.dome('broad',[u,.62*s,z],[.33*s,.34*s,.33*s],l.low?14:80,.14,{from:-.3,shade:.45});if(n>1){const a=u+side*.52,v=z+.16;crate(k,grey,a,v,.36,.26,.3*r());white(l,a,.28,v,1.1)}}
}
const planted:Partial<Record<string,readonly (keyof typeof sets)[]>>={navy:['dates','dates','cycas'],tall:['ferns'],bridge:['bamboo'],wheels:['bamboo','figs'],petals:['ferns','dates'],screen:['dates','ferns'],ogee:['figs'],orange:['cycas'],star:['figs'],neck:['cycas'],sickle:['ferns','cycas'],doors:['figs','dates'],dhow:['bush'],tower:['cycas','ferns'],carved:['figs'],riders:['bush','ferns'],horses:['bush','ferns']}
// Which wings reach how far out from the poles, so that the pots stand clear of them.
const reach:Partial<Record<string,number>>={navy:1.02,tall:.98,bridge:1.12,wheels:1.48,petals:1.22,screen:.96,ogee:1.18,orange:.80,star:1.02,neck:.88,sickle:.98,doors:1.36,dhow:1.44,tower:.84,carved:1.08,riders:1.06,horses:1.14}
export function pots(k:Craft,l:Leaves,x:number,z:number,n:number,side:number,seed:number,form?:string){
 const list=(form&&planted[form])||(['dates','figs','ferns','bush','cycas','bamboo'] as const);sets[list[seed%list.length]](k,l,x+(form?side*((reach[form]??1.22)-1.22):0),z,n,side)
}
const set:Forms['set']={
 // The clock on a pyramid of navy board, twice as high as a man, violas round its foot.
 clock(k,l,site,low){
  const ink=painted(0x14284f,{wear:.12,rough:.36}),r=l.r,S=.62,h=1.10
  for(let q=0;q<4;q++)k.in(0,0,0,()=>k.raw(print(site,'plain',[.1,.72,.9,1]),[-S,.12,S,S,.12,S,.09,h,.09,-.09,h,.09],[0,.5,.86,0,.5,.86,0,.5,.86,0,.5,.86],[0,1,2,0,2,3],[0,0,0,0,0,0,0,0]),{ry:q*PI/2})
  k.box(ink,0,.06,0,2*S+.06,.12,2*S+.06,{b:.01});k.rod(ink,[0,h-.05,0],[0,1.86,0],.07,.07,low?6:12);k.box(ink,0,2.34,0,.94,1.24,.16,{b:.02});for(const b of [1,-1])k.in(0,2.44,b*.082,()=>watch(k,site,0,0,0,.40,low),{ry:b<0?PI:0})
  for(let i=0,m=low?8:22;i<m;i++){const a=i*2*PI/m,q=.98+.10*r();l.dome(i%3?'petunias':'broad',[q*cos(a)*.92,.05,q*sin(a)*.92],[.15,.11+.04*r(),.15],low?3:8,.09,{shade:.7,tint:i%3?milk[i&1]:green})}
 }
}
export const shaqabForms:Forms={wings:{navy,tall,bridge,wheels,petals,screen,ogee,orange,star,neck,sickle,doors,dhow,tower,carved,riders,horses},fills:{roof,half,lattice,beam,sail},set,foot:pots,room:{clock:1.2}}
