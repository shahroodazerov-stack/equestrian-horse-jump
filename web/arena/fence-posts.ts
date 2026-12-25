// What a fence hangs on. Eight ways to build an upright, because no show has bought all of
// them in one year from one carpenter. Drawn outwards from the inner edge of the jump in the
// frame of a wing (fences-parts.ts): the strip with the holes for the cups lies at .088 to
// .096 (web/standard.ts), so whatever carries it begins at .097. The front looks to +z.
import {iron,M,painted,type Craft,type Mat,type P2,type P3} from './fences-craft'
import {course,cos,max,min,PI,sin,steel,type Job} from './fences-parts'
import type {Make} from './fence-style'
export type Tones=readonly [number,number,number]
// How deep the front face of each lies, and where its wing may begin.
export const faces:Record<Make,number>={b:.08,n:.056,a:.043,t:.040,k:.104,p:.136,x:.096,i:.046}
export const begins:Record<Make,number>={b:.262,n:.215,a:.225,t:.285,k:.345,p:.365,x:.255,i:.225}
const rubber=M('rust',0x1b1a19,{rough:.95,wear:.2}),alu=M('zinc',0xc6ccce,{rough:.38,metal:.8,wear:.5}),dark=painted(0x17191b,{rough:.9,wear:0}),bark=M('bark',0x8d745c,{rough:.95,wear:.05}),heart=M('oak',0xd9b480,{rough:.8,wear:.35})
// Everything that is seen from the side is sawn in the plane of depth and height.
export const across=(k:Craft,x:number,fn:()=>void)=>k.in(x,0,0,fn,{ry:-PI/2})
// A flat figure without thickness: paint, a scratch, the mouth of a hole.
export const patch=(k:Craft,m:Mat,p:readonly P2[],z:number)=>{const pos=p.flatMap(([x,y])=>[x,y,z]),nor=p.flatMap(()=>[0,0,1]),idx:number[]=[];for(let i=1;i<p.length-1;i++)idx.push(0,i,i+1);k.raw(m,pos,nor,idx)}
const hole=(k:Craft,x:number,y:number,z:number,r=.0085)=>patch(k,dark,Array.from({length:k.low?4:7},(_,i):P2=>[x+r*cos(i*2*PI/(k.low?4:7)),y+r*sin(i*2*PI/(k.low?4:7))]),z)
// Numerals as a hand with a small brush sets them: strokes on a grid of four by six.
const strokes:Record<string,P2[][]>={'0':[[[1,0],[0,1.5],[0,4.5],[1,6],[3,6],[4,4.5],[4,1.5],[3,0],[1,0]]],'1':[[[.8,4.6],[2.4,6],[2.4,0]]],'2':[[[0,4.6],[1,6],[3,6],[4,4.6],[3.6,3.2],[0,0],[4,0]]],'3':[[[0,5.2],[1.4,6],[3.4,5.6],[3.6,4],[1.8,3.2],[3.8,2.2],[3.6,.6],[1.6,0],[0,.8]]],'4':[[[3,0],[3,6],[0,1.8],[4,1.8]]],'5':[[[3.8,6],[.5,6],[.2,3.4],[2.6,3.7],[4,2.2],[3.2,.3],[1.4,0],[0,.8]]],'6':[[[3.6,5.4],[2,6],[.4,4.2],[0,1.8],[1,0],[3,0],[4,1.5],[3,3.1],[.6,2.6]]],'7':[[[0,6],[4,6],[1.4,0]]],'8':[[[2,3.2],[.4,4.2],[.8,5.7],[2,6],[3.2,5.7],[3.6,4.2],[2,3.2],[.1,1.8],[.6,.3],[2,0],[3.4,.3],[3.9,1.8],[2,3.2]]],'9':[[[3.7,3.6],[1.4,2.9],[0,4.4],[1,6],[3,6],[4,4.4],[3.4,1.6],[1.6,0]]]}
export const numeral=(k:Craft,m:Mat,text:string,x:number,y:number,z:number,h:number)=>{const s=h/6,w=s*.42;let u=x-(text.length*5.4-1.4)*s/2;for(const c of text){for(const line of strokes[c]??[])for(let i=0;i<line.length-1;i++){const [a,b]=line[i],[d,e]=line[i+1],l=Math.hypot(d-a,e-b)||1,nx=-(e-b)/l*w,ny=(d-a)/l*w;patch(k,m,[[u+a*s-nx,y+b*s-ny],[u+d*s-nx,y+e*s-ny],[u+d*s+nx,y+e*s+ny],[u+a*s+nx,y+b*s+ny]],z)}u+=5.4*s}}
// Half filled with sand, tied with its own tail, thrown across a foot. Nobody straightens it.
export const sandbag=(k:Craft,x:number,y:number,z:number,ry:number,c=0xb9a679)=>k.in(x,y,z,()=>{const m=M('canvas',c,{rough:.95,wear:.6});k.skin(m,8,6,(u,v)=>{const a=2*PI*u,t=v*2-1,f=Math.sqrt(max(0,1-Math.abs(t)**3.2)),sag=.5-.5*cos(a);return [t*.21,.052+.050*f*sin(a)*(sin(a)<0?1.02:1)-.012*f*sag*t*t,.092*f*cos(a)+.008*sin(t*9)]},{t:0,back:false,scale:[.4,.45]});k.rod(M('reed',0x8a7a52),[.20,.050,0],[.225,.052,.004],.013,.010,5);k.skin(m,3,2,(u,v)=>[.222+.06*v,.050+.012*sin(u*7)-.022*v,(u-.5)*(.03+.09*v)],{t:.003,scale:[.1,.06]})},{ry})
// A ratchet strap over a foot and what stands on it.
export const strap=(k:Craft,x:number,y:number,w:number,d:number,c=0xc8672a)=>{const m=M('canvas',c,{rough:.8,wear:.5});for(const e of [-1,1])k.box(m,x,y,e*(d/2+.002),w,.036,.003,{b:0});k.box(steel,x+w*.18,y,d/2+.012,.070,.044,.018,{b:.003});k.box(m,x+w*.18+.03,y-.10,d/2+.008,.034,.17,.003,{b:0,rz:.10})}
const skid=(k:Craft,m:Mat,r:number,h:number,w:number,nose=.10)=>k.cut(m,[[-r,.018],[r,.018],[r,h*.5],[r-nose,h],[nose-r,h],[-r,h*.5]],0,w,{b:.006})
const soles=(k:Craft,x:number,r:number,w=.07)=>{for(const e of [-1,1])k.box(rubber,x,.010,e*r,w,.020,.11,{b:0})}
const rake=(k:Craft,m:Mat,r:number,top:number,t:number,w:number)=>{for(const e of [-1,1])k.beam(m,[e*r,.10],[e*.035,top],0,t,w)}
export type Upright={make:Make,H:number,level:number,front:boolean,tones:Tones,seed:number,pair:number,bag?:boolean,strap?:boolean}
// Where a pole has come down, the paint is gone to the wood, always on the side it fell.
function used(k:Craft,z:number,level:number,r:()=>number,x0:number,x1:number,metal:boolean){
 const wood=metal?M('zinc',0x767d80,{rough:.5,metal:.6}):M('wood',0x9a8465,{rough:.9,wear:.1});for(let i=0;i<(k.low?2:6);i++){const x=x0+(x1-x0)*(.1+.7*r()),y=level-.02-.62*r()*r()-(i%3?0:.30),l=.012+.045*r(),t=.0022+.004*r(),a=(r()-.35)*1.1,c=cos(a),s=sin(a);patch(k,wood,([[-l,-t*.3],[-l*.4,-t],[l*.6,-t*.7],[l,t*.4],[l*.2,t],[-l*.7,t*.6]] as P2[]).map(([u,v]):P2=>[min(x1-.003,max(x0+.003,x+u*c-v*s)),y+u*s+v*c]),z+.0007)}
}
export function upright(j:Pick<Job,'k'|'site'>,o:Upright){
 const {k,site}=j,{make,H,level,front,tones:[A,B,C],seed,pair}=o,r=k.r,R=front?.50:.40,fz=faces[make],T=H-.004
 if(make==='n'){
  const own=pair%3===0?M('wood',0xb79a72,{rough:.8,wear:.6}):painted(pair%3===1?B:A,{wear:.65}),foot=pair%3===0?M('wood',0x8d7450,{rough:.85,wear:.6}):own
  k.in(.137,0,0,()=>k.cut(own,[[-.040,.05],[.040,.05],[.040,T-.05],[.008,T],[-.040,T-.018]],0,.112,{b:.005}))
  across(k,.137,()=>{skid(k,foot,R,.085,.094);rake(k,foot,R-.17,.56,.062,.040);for(const e of [-1,1])for(const [d,h] of [[R-.18,.125],[.05,.53]])k.in(e*d,h,.021,()=>k.turn(steel,[[.013,0],[.013,.006],[.006,.010],[0,.010]],0,0,0,{n:6,rx:PI/2}))});soles(k,.137,R-.08)
 }else if(make==='a'){
  // A square section off the bar, drilled every hand's breadth, welded to its foot.
  k.box(alu,.139,(T+.05)/2,0,.084,T-.05,.084,{b:.008});k.box(rubber,.139,T+.001,0,.080,.012,.080,{b:.004})
  for(let y=.30;y<T-.06;y+=.1525)hole(k,.139,y,fz+.0006);if(!k.low)k.in(.139,0,0,()=>{for(let y=.30;y<T-.06;y+=.1525)hole(k,0,y,fz+.0006)},{ry:PI/2})
  k.box(alu,.139,.045,0,.084,.05,2*R,{b:.008});for(const e of [-1,1])k.box(rubber,.139,.034,e*(R-.012),.092,.066,.07,{b:.008});across(k,.139,()=>{for(const e of [-1,1])for(const x of [-.034,.034])k.cut(alu,e>0?[[.042,.07],[.24,.07],[.042,.34]]:[[-.24,.07],[-.042,.07],[-.042,.34]],x,.006,{b:0});for(const e of [-1,1])for(const [d,h] of [[.075,.11],[.17,.095],[.075,.24]])k.in(e*d,h,.038,()=>k.turn(steel,[[.010,0],[.010,.006],[0,.008]],0,0,0,{n:6,rx:PI/2}))})
  // A band of tape in the colour of the fence, so that the crew finds the pair.
  k.box(painted(A,{rough:.3,wear:.6}),.139,T-.16,0,.086,.055,.086,{b:0})
 }else if(make==='t'){
  const m=iron(pair%2?A:0x2d3236,{wear:.6,rough:.4}),x=.139,u=.245;k.rod(m,[x,.03,0],[x,T,0],.040,.040,12);k.rod(m,[u,.03,0],[u,T-.30,0],.021,.021,9);k.bar(m,Array.from({length:7},(_,i):P2=>[x+(u-x)*(.5+.5*cos(i*PI/6)),T-.30+.10*sin(i*PI/6)]),0,.040,0)
  for(let i=0;i<4;i++)k.rod(m,[x,.30+i*(T-.72)/3,0],[u,.30+i*(T-.72)/3,0],.013,.013,7);k.turn(rubber,[[.038,-.012],[.038,.010],[0,.014]],x,T,0,{n:12})
  for(const q of [x,u]){k.rod(m,[q,.024,-R],[q,.024,R],.022,.022,8);for(const e of [-1,1]){k.ball(rubber,q,.026,e*R,.026,8);k.rod(m,[q,.03,e*(R-.16)],[q,.42,e*.01],.014,.014,7)}}k.box(steel,(x+u)/2,.046,0,u-x+.07,.006,.10,{b:0})
 }else if(make==='k'){
  // A windfall, one side planed flat for the strip. It was never quite straight.
  const x=.214,q=(y:number,a:number)=>.114-.012*y/H+.006*sin(a*3+y*7+seed)+.005*sin(a*5-y*13)+.035*max(0,1-y/.16)**2;k.skin(bark,k.low?8:14,k.low?5:12,(u,v)=>{const a=2*PI*u,y=.004+(T-.008-.05*(1+cos(a)))*v,d=q(y,a);return [max(.0975,x+d*cos(a)+.014*sin(y*2.1)),y,d*sin(a)]},{t:0,back:false,scale:[.75,H]})
  k.in(x,0,0,()=>{const n=k.low?8:14;patch3(k,heart,Array.from({length:n},(_,i):P3=>{const a=-2*PI*i/n,y=T-.004-.05*(1+cos(a)),d=q(T,a)*.985;return [max(-.114,d*cos(a)+.014*sin(T*2.1)),y,d*sin(a)]}))})
  for(const [y,a,l] of [[.52,.8,.13],[1.02,-.4,.09],[1.24,1.9,.06]] as const)if(y<T-.2){const c=cos(a),s=sin(a),e:P3=[x+(.10+l)*c,y+.55*l,(.10+l)*s];k.rod(bark,[x+.07*c,y,.07*s],e,.030,.023,7);k.rod(heart,e,[e[0]+.004*c,e[1]+.002,e[2]+.004*s],.021,.020,7)}
  for(const [z,h] of [[.20,.055],[-.21,.062]] as const)k.in(x+.03,h*.85,z,()=>{k.rod(bark,[-.10,0,0],[.44,.004,.02],h,h*.9,9);for(const e of [-.10,.44])k.in(e,e>0?.004:0,e>0?.02:0,()=>k.turn(heart,[[h*.9,-.003],[h*.9,.003],[0,.004]],0,0,0,{n:9,rz:e>0?-PI/2:PI/2}))});for(const [y,c] of [[.20,1],[T-.22,1]] as const)k.in(x,y,0,()=>k.turn(iron(0x3a3632,{wear:.8}),[[.121*c,-.016],[.121*c,.016]],.008*sin(y*3),0,0,{n:12}))
 }else if(make==='p'){
  const [m,cap]=masonry(site),x0=.0975,x1=.345,n=k.low?4:max(5,Math.round((T-.17)/.19)),h=(T-.17)/n;k.box(cap,(x0+x1)/2+.012,.055,0,x1-x0+.022,.11,.35,{b:.014})
  for(let i=0;i<n;i++)course(k,m,x0,x1,.11+i*h,.11+(i+1)*h,0,.262,i%2?1:2,i%2?0:-.12+.2*r());k.box(cap,(x0+x1)/2+.012,T-.030,0,x1-x0+.022,.055,.335,{b:.016})
  for(const y of [.34,T-.24]){k.box(steel,(x0+x1)/2,y,0,x1-x0+.012,.035,.285,{b:0})}
 }else if(make==='x'){
  // Boards on a frame: two cheeks, a face let in between them, a cap that throws off rain.
  const m=painted(A,{wear:.6}),l=painted(B,{wear:.5}),x0=.0975,x1=.232,c=(x0+x1)/2;for(const x of [x0+.011,x1-.011])k.box(m,x,(T+.02)/2,0,.022,T-.10,.19,{b:.004});for(const e of [-1,1])k.box(l,c,(T+.02)/2,e*.080,x1-x0-.046,T-.11,.016,{b:.003});k.box(m,c,T-.030,0,x1-x0+.030,.026,.23,{b:.008});k.cut(painted(C,{wear:.5}),[[x0-.0,T-.017],[x1+.012,T-.017],[x1-.02,T+.012],[c,T+.03],[x0+.02,T+.012]],0,.20,{b:.005})
  across(k,c,()=>{const f:P2[]=[[-R,.02],[R,.02],[R,.055],[R-.05,.085],[R-.11,.080],[R-.17,.10],[.12,.235],[-.12,.235],[-R+.17,.10],[-R+.11,.080],[-R+.05,.085],[-R,.055]];for(const e of [-1,1])k.cut(m,f,e*.082,.026,{b:.004})});soles(k,c,R-.07,.19)
 }else if(make==='i'){
  const m=iron(A,{wear:.5,rough:.4}),x=.139;for(const a of [-1,1])for(const b of [-1,1])k.box(m,x+a*.034,(T+.03)/2,b*.036,.015,T-.03,.017,{b:0});const n=k.low?5:9,h=(T-.22)/n;for(let i=0;i<n;i++)for(const z of [-.040,.040])k.beam(m,[x+(i%2?.032:-.032),.14+i*h],[x+(i%2?-.032:.032),.14+(i+1)*h],z,.013,.006,0)
  for(const y of [.115,T-.05])k.box(m,x,y,0,.094,.055,.100,{b:.004});k.turn(m,[[.044,0],[.050,.012],[.030,.020],[.020,.032],[0,.036]],x,T-.022,0,{n:12});across(k,x,()=>{for(const e of [-1,1]){k.bar(m,[[e*.05,.40],[e*.075,.24],[e*.15,.13],[e*.28,.075],[e*(R-.02),.045]],0,.016,.040);k.bar(m,Array.from({length:8},(_,i):P2=>[e*(.115+.034*cos(i*PI/4)),.205+.034*sin(i*PI/4)]),0,.009,.024,true)}});k.box(m,x,.030,0,.075,.022,2*R,{b:.004});soles(k,x,R-.05)
 }
 const metal=make==='a'||make==='t'||make==='i',x0=make==='b'?.097:make==='t'?.115:.100,x1={b:.205,n:.172,a:.176,t:.163,k:.24,p:.30,x:.208,i:.176}[make]
 if(make!=='t'&&make!=='i'&&make!=='k'&&make!=='p')used(k,fz,level,r,x0,x1,metal)
 // Heights in hands of ten centimetres beside the holes. One or two have worn off.
 if(front&&!k.low&&make!=='k'&&make!=='i'){const ink=painted(make==='b'||make==='a'||(make==='n'&&pair%3!==2)?0x22262a:0xf3efe2,{wear:.8,rough:.8});for(const v of [60,80,100,120,140,160])if(v/100<T-.18&&(v+seed)%9){const x=x0+.026,z=make==='t'?.0408:fz+.0008;patch(k,ink,[[x0+.002,v/100-.001],[x0+.013,v/100-.001],[x0+.013,v/100+.002],[x0+.002,v/100+.002]],z);if(make!=='t')numeral(k,ink,String(v),x+.012,v/100-.010,z,.021)}}
 if(o.bag)sandbag(k,.19,.085,-(R-.17),1.35+.3*r(),seed%2?0xb9a679:0x8c9a86);if(o.strap&&!k.low)strap(k,(x0+x1)/2,.30,x1-x0+.03,2*fz+.014)
}
const patch3=(k:Craft,m:Mat,p:readonly P3[])=>{const idx:number[]=[];for(let i=1;i<p.length-1;i++)idx.push(0,i,i+1);k.raw(m,p.flat(),p.flatMap(()=>[.05,1,0]),idx)}
// Of what this place lays a wall, and its coping.
const st=(c:number,wear=.5)=>M('stone',c,{wear}),br=(c:number)=>M('brick',c,{wear:.5})
export const masonry=(site:number):[Mat,Mat]=>(({1:[st(0xb7b0a0),st(0xd8cfb9)],2:[st(0x8f8a80,.6),M('wood',0x9a8468,{rough:.85})],3:[st(0x97948b,.6),st(0xc9c3b4)],4:[M('travertine',0xe2d2b2,{wear:.55}),M('travertine',0xd2bf98,{wear:.6})],5:[st(0xd3cab6),st(0xe2dac8)],6:[M('plaster',0xf1e4cc,{wear:.5}),st(0xe8ddc6)],7:[M('sandstone',0xcdb48a,{wear:.4}),M('marble',0xe7dcc6)],8:[M('granite',0xa9abac),M('granite',0xc3c4c4)],9:[br(0xa4604a),st(0xe6dfcd)],10:[M('stone',0x8d8f8a,{wear:.6}),br(0x9a5a45)],11:[st(0xf0e6cf),st(0xe6d9ba)],12:[st(0xe6dabb),st(0xd9caa4)],13:[st(0xa49a8c),M('granite',0x8d8a86)],14:[br(0x8c4a3a),M('sandstone',0xf1eadb)],15:[M('granite',0x9d9a94),M('granite',0xb9b4ab)],16:[st(0xa29a8b,.6),M('wood',0x8d7450)],17:[br(0x7f4a3c),st(0xd6d2c6)],18:[st(0xb0aaa0),M('wood',0x9a8f80)],19:[M('coral',0xe9dcc0),M('plaster',0xf6f2e6)],20:[M('plaster',0xf2a7a0,{wear:.4}),M('plaster',0xfbf7ee)],21:[M('sandstone',0x8a5442),M('sandstone',0xb59a86)],22:[M('clay',0xc77a4c,{rough:.85}),M('plaster',0x1c6f9a)],23:[st(0xc9c4b8),painted(0x101418)],24:[M('brick',0x77756f),M('shingle',0x4a4c4e)],25:[M('granite',0x8b8d88),M('oak',0xb08a58)],26:[M('sandstone',0xcfa468),M('zinc',0xb4bcbd,{metal:.6,rough:.45})],27:[M('sandstone',0xc4764a,{rough:.95}),M('sandstone',0xd49a6a,{rough:.9})],28:[M('plaster',0xefc89a,{wear:.5}),st(0xe6dcc6)],29:[M('plaster',0xfaf8f1,{wear:.5}),painted(0xe5b444)],30:[M('plaster',0xfaf7ee,{wear:.55}),M('clay',0xc7693f,{rough:.8})],31:[M('stone',0xd9c9a6),M('glaze',0x1f7f95,{rough:.15})]} as Record<number,[Mat,Mat]>)[site]??[st(0xd9d3c3),st(0xe6dfcd)])
