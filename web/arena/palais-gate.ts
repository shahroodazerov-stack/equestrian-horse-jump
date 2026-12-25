// The way in at Paris, as a rider passes it at arm's length: two piers of riveted angle
// iron from the time of the hall, a girder between them with the name in letters of sheet
// brass, velvet drawn aside before the lane, and along the lane what a building crew puts
// up in two days: boards that have been kicked, felt over them, a cable under rubber.
// Frame of gate-frame.ts: metres from the middle of the gate, z away from the ring.
import * as T from 'three'
import {arc,iron,lamp,M,painted,type Craft,type Mat,type P2,type P3} from './fences-craft'
import {course,prism} from './fences-parts'
import {pic} from './fences-paint'
import type {G} from './planters'
import {Leaves} from './planters-leaves'
import {hortensia} from './planters-near'
const {PI,sin,cos,min,max,abs,hypot,round}=Math
// The plane of the gate, the middle of a pier, half its width.
const Z=3.55,CX=5.28,H=.47
const green=iron(0x46604f,{rough:.55,wear:.85}),lighter=iron(0x536d5a,{rough:.5,wear:.8}),dark=iron(0x1c2022,{rough:.5,wear:.6}),stone=M('stone',0xb9ad94,{rough:.92,wear:.8}),brass=M('brass',0xb98d45,{rough:.34,metal:1,wear:.6}),steel=M('zinc',0x9aa3a8,{rough:.4,metal:.75,wear:.4}),ply=(c=0xb58d5c)=>M('oak',c,{rough:.75,wear:.7}),rubber=M('rust',0x1a1918,{rough:.95,wear:.5}),sand=M('soil',0xb89c72,{rough:1,wear:0}),opal=lamp(0xffe3b4,1.5)
export const velvet=(c=0x641a22)=>M('canvas',c,{rough:.96,wear:0,size:.5})
const C=(r:number,g:number,b:number)=>new T.Color(r,g,b),cool=[C(.98,.95,.84),C(.80,.92,.62)],warm=[C(.98,.93,.80),C(.98,.62,.56)]
type R4=readonly [number,number,number,number]
const card=(name:string,rough=.8,part?:R4):Mat=>M('paint',0xffffff,{art:pic(5,name,part),rough,wear:.35})
const sides=(fn:(s:number)=>void)=>{fn(-1);fn(1)}
// The head of a rivet on a plate that looks along ry.
const rivet=(k:Craft,m:Mat,x:number,y:number,z:number,ry=0,r=.015)=>{if(!k.low)k.in(x,y,z,()=>k.turn(m,[[r,0],[0,r*.75]],0,0,0,{n:7,rx:PI/2}),{ry})}

// ---------------------------------------------------------------- the iron
function pier(k:Craft,s:number){
 const x=s*CX,face=(i:number,fn:()=>void)=>k.in(x,0,Z,fn,{ry:i*PI/2})
 // Two courses of limestone. Wheels, hooves and forklifts have been at the corners.
 course(k,stone,x-.70,x+.70,0,.33,Z,1.38,2,0,.010);course(k,stone,x-.62,x+.62,.33,.70,Z,1.22,1,0,.008);k.box(stone,x,.725,Z,1.30,.075,1.28,{b:.024})
 // Sand that the wind of the doors and a broom have pushed against it.
 for(const [u,v,a,b,h,t] of [[-s*.72,-.2,.20,.62,.09,.1],[s*.1,-.74,.70,.17,.07,-.05],[.30,.74,.44,.16,.06,.1]] as const)k.skin(sand,8,6,(p,q)=>{const e=p*2*PI,r=1-q;return [x+u+a*r*cos(e),.002+h*(1-r*r)*(1+.2*sin(e*3)),Z+v-b*r*sin(e)]},{t:0,back:false,scale:[1,.4]})
 // Shoe, ribs and the four nuts on each side.
 k.box(dark,x,.785,Z,1.10,.045,1.10,{b:.006});for(let i=0;i<4;i++)face(i,()=>{for(const u of [-.30,.30]){k.in(u,.81,H+.03,()=>k.cut(green,[[0,0],[.10,0],[.02,.26],[0,.26]],0,.016,{b:.002}),{ry:-PI/2});k.turn(steel,[[.034,0],[.034,.006],[.022,.006],[.022,.026],[.010,.026],[.010,.045],[0,.046]],u-.14*Math.sign(u),.807,H+.04,{n:6})}})
 // Angles at the corners, plates at three heights, flats laced between them.
 const y0=.81,y1=4.98
 for(const u of [-1,1])for(const v of [-1,1]){k.box(green,x+u*(H-.055),(y0+y1)/2,Z+v*H,.11,y1-y0,.014,{b:.002});k.box(green,x+u*H,(y0+y1)/2,Z+v*(H-.055),.014,y1-y0,.11,{b:.002})}
 const plates=[[y0+.17,.32],[2.92,.30],[y1-.15,.30]] as const,fields=[[y0+.33,2.77,4],[3.07,y1-.30,3]] as const
 for(let i=0;i<4;i++)face(i,()=>{
  for(const [y,h] of plates){k.box(lighter,0,y,H+.012,2*H-.04,h,.012,{b:.003});for(const e of [-1,1])for(const u of [-.40,-.24,.24,.40])rivet(k,lighter,u,y+e*(h/2-.045),H+.018)}
  if(k.low&&i%2===(s>0?0:1)&&i!==2)return
  for(const [a,b,n] of fields){const q=(b-a)/n;for(let j=0;j<n;j++)for(const e of [-1,1])if(!k.low||(j+(e>0?1:0))%2){k.beam(e>0?green:lighter,[-e*(H-.06),a+j*q],[e*(H-.06),a+(j+1)*q],H-.012+.012*e,.058,.010,.002)}
   if(i===0||i===2)for(let j=0;j<=n;j++)for(const u of [-1,1]){rivet(k,green,u*(H-.06),a+j*q,H+.008);if(j<n)rivet(k,green,0,a+(j+.5)*q,H+.008,0,.012)}}
 })
 // Consoles before and behind: a strap bent by a smith, thicker where it carries.
 for(const v of [-1,1])k.in(x,0,Z+v*H,()=>{const p:P2[]=[...arc(.12,4.16,.10,.12,-PI*.1,-PI*1.35,9),...arc(.50,4.42,.46,.42,PI*1.02,PI*.55,7)];for(const u of [-.30,.30])k.in(u,0,0,()=>{k.bar(green,p,0,.030,.055);k.bar(lighter,arc(.26,4.60,.10,.10,PI*1.5,-PI*.2,9),0,.020,.045)},{ry:-v*PI/2})})
 // Cornice of three plates, a gutter of cast leaves, a hood with a lantern on it.
 for(const [y,w,h] of [[5.02,1.12,.05],[5.09,1.24,.09],[5.17,1.42,.05]] as const)k.box(y>5.05&&y<5.1?lighter:green,x,y,Z,w,h,w,{b:.008})
 for(let i=0;i<4;i++)face(i,()=>{const n=k.low?3:7;for(let j=0;j<n;j++)k.cut(green,[[-.07,0],[.07,0],[.085,.06],[.055,.12],[0,.17],[-.055,.12],[-.085,.06]].map(([a,b])=>[a+(j-(n-1)/2)*1.26/n,5.19+b] as P2),.66,.020,{b:.004})})
 prism(k,green,[[.88,5.20],[.62,5.33],[.30,5.52],[.24,5.60]],4,x,0,Z);prism(k,lighter,[[.24,5.60],[.24,5.66],[.15,5.74]],4,x,0,Z)
}
// One lantern on each pier. The glass of the left one was broken on Thursday and is clear now.
function lantern(k:Craft,s:number){
 const x=s*CX,y=5.72,m=k.low?6:8;prism(k,s<0?lamp(0xfff0d0,1.05):opal,[[.17,.03],[.25,.56]],m,x,y,Z);for(let i=0;i<m;i++){const a=(i+.5)*2*PI/m+PI/m*0;k.rod(green,[x+.175*cos(a+PI/m),y+.03,Z+.175*sin(a+PI/m)],[x+.256*cos(a+PI/m),y+.56,Z+.256*sin(a+PI/m)],.013,.013,4)}
 prism(k,green,[[.10,-.03],[.19,0],[.19,.035]],m,x,y,Z);prism(k,green,[[.30,.55],[.29,.60],[.16,.74],[.09,.78],[.10,.84],[.03,.90]],m,x,y,Z);k.ball(brass,x,y+.95,Z,.042,8)
}
// The letters are cut from brass a hand and a half high in the first drawing, 1 stands for the full height.
const bowl=(x:number,y:number,rx:number,ry:number,a:number,b:number,n=9)=>arc(x,y,rx,ry,a,b,n)
const stem:P2[]=[[-.02,0],[.215,0],[.175,.045]],back:P2[]=[[-.02,1],[.015,.955],[.015,.045]]
// A line written with a broad pen: `w` is half its width at t from 0 to 1.
export const pen=(spine:readonly P2[],w:(t:number)=>number):P2[]=>{const l:P2[]=[],r:P2[]=[],n=spine.length;spine.forEach(([x,y],i)=>{const a=spine[max(0,i-1)],b=spine[min(n-1,i+1)],q=hypot(b[0]-a[0],b[1]-a[1]),h=w(i/(n-1));l.push([x-(b[1]-a[1])/q*h,y+(b[0]-a[0])/q*h]);r.push([x+(b[1]-a[1])/q*h,y-(b[0]-a[0])/q*h])});return [...l,...r.reverse()]}
const bump=(t:number,m:number,s:number)=>Math.exp(-(((t-m)/s)**2)),ess=()=>pen([...bowl(.29,.735,.205,.215,.30,PI*1.42,12),...bowl(.285,.265,.225,.215,PI*.36,-PI*.90,13)],t=>.036+.056*bump(t,.5,.17)+.030*(bump(t,0,.05)+bump(t,1,.05)))
type Glyph={w:number,o:P2[],h?:P2[][]}
const glyphs:Record<string,Glyph>={
 P:{w:.60,o:[...stem,[.175,.40],[.30,.40],...bowl(.30,.70,.30,.30,-PI/2,PI/2,12).slice(1),...back],h:[[[.175,.47],[.26,.47],...bowl(.26,.70,.165,.23,-PI/2,PI/2,9).slice(1),[.175,.93]]]},
 A:{w:.76,o:[[-.04,0],[.17,0],[.125,.045],[.172,.20],[.455,.20],[.50,.045],[.455,0],[.80,0],[.745,.045],[.44,1.015],[.335,1.015],[.045,.045]],h:[[[.195,.275],[.432,.275],[.316,.68]]]},
 R:{w:.68,o:[...stem,[.175,.42],[.25,.42],[.47,.09],[.50,.03],[.60,-.01],[.74,.005],[.73,.05],[.66,.07],[.43,.455],...bowl(.29,.715,.30,.285,-PI*.32,PI/2,11),...back],h:[[[.175,.49],[.25,.49],...bowl(.25,.715,.165,.215,-PI/2,PI/2,9).slice(1),[.175,.93]]]},
 I:{w:.20,o:[...stem,[.175,.955],[.215,1],...back]},
 S:{w:.56,o:ess()}
}
function name(k:Craft,text:string,h:number,y:number,z:number,gap:number,side:number){
 const all=[...text].map(c=>glyphs[c]),W=all.reduce((a,g)=>a+g.w*h,0)+gap*(all.length-1);let x=-W/2
 for(const [i,g] of all.entries()){const at=x,q=(p:P2[])=>p.map(([a,b])=>[at+a*h,b*h] as P2)
  // The last letter was taken down once and does not hang quite straight.
  k.in(at+g.w*h/2,y,z,()=>k.in(-at-g.w*h/2,0,0,()=>{k.cut(M('brass',i===3?0xa98044:0xba8f48,{rough:.30+.05*(i%3),metal:1,wear:.5}),q(g.o),.030,.012,{b:.003,holes:(g.h??[]).map(q)});if(!k.low||side>0)k.cut(dark,q(g.o),0,.050,{b:0,holes:(g.h??[]).map(q)})}),{rz:side>0&&i===text.length-1?-.012:0})
  for(const v of [.16,.86])k.rod(dark,[at+.09*h,y+v*h,z-.02],[at+.09*h,y+v*h,z-.17],.010,.010,5)
  x+=g.w*h+gap}
}
function girder(k:Craft){
 const L=CX+.40,yb=5.10,n=k.low?8:14,yt=(x:number)=>6.12+.42*(1-(x/L)**2)
 for(const v of [-1,1])k.in(0,0,Z+v*.30,()=>{
  k.box(green,0,yb,0,2*L,.10,.014,{b:.002});k.box(green,0,yb-.045,-v*.05,2*L,.014,.11,{b:.002})
  k.bar(green,Array.from({length:n+1},(_,i):P2=>{const x=-L+i*2*L/n;return [x,yt(x)]}),0,.10,.016);k.bar(lighter,Array.from({length:n+1},(_,i):P2=>{const x=-L+i*2*L/n;return [x,yt(x)+.055]}),-v*.05,.014,.12)
  for(let i=0;i<=n;i++){const x=-L+i*2*L/n;k.box(lighter,x,(yb+yt(x))/2,v*.008,.055,yt(x)-yb,.012,{b:.002});if(v>0||i%2)for(const y of [yb+.02,yb-.02,yt(x)])rivet(k,lighter,x+(y<yb?.03:-.01),y,v*.014,v<0?PI:0);if(i<n&&(!k.low||v>0)){const b=x+2*L/n;k.beam(green,[x,yb+.03],[b,yt(b)-.03],v*.002,.048,.010,.002);if(!k.low)k.beam(lighter,[x,yt(x)-.03],[b,yb+.03],-v*.010,.048,.010,.002)}}
 })
 for(let i=0;i<=n;i+=k.low?4:2){const x=-L+i*2*L/n;k.box(green,x,yb-.02,Z,.05,.05,.60);k.box(green,x,yt(x),Z,.05,.05,.60)}
 // Boards behind the name, so that it stands before green and not before glass. One is newer than the rest.
 const N=k.low?4:9,w=8.7/N;for(let i=0;i<N;i++){const x=-4.35+(i+.5)*w;k.box(painted(i===6?0x2c5141:0x274839,{rough:.6,wear:.8}),x,5.62,Z-.02+.004*(i%2),w-.008,.90+.012*((i*5)%3),.024,{b:.003});if(!k.low)for(const e of [-1,1])for(const u of [-.3,.3])k.turn(steel,[[.010,0],[0,.0035]],x+u*w,5.62+e*.38,Z-.007,{n:6,rx:PI/2})}
 for(const y of [5.34,5.90])for(const v of [-1,1])k.box(dark,0,y,Z+v*.33,5.9,.045,.022,{b:.004})
 name(k,'PARIS',.80,5.215,Z+.50,.50,1);k.in(0,0,Z-.50,()=>name(k,'PARIS',.80,5.215,0,.50,-1),{ry:PI})
 // Four shades on swan necks look down on it. One has slipped round.
 for(const [i,x] of [-2.7,-.95,.85,2.62].entries())k.in(x,0,Z+.34,()=>{const p:P3[]=[[0,yt(x)-.03,0],[0,yt(x)+.26,.10],[.0,yt(x)+.32,.34],[0,yt(x)+.20,.58]];for(let j=1;j<4;j++)k.rod(dark,p[j-1],p[j],.013,.013,6);k.in(0,yt(x)+.20,.58,()=>{k.turn(painted(0x20382e,{rough:.35,wear:.7}),[[.032,.05],[.040,0],[.10,-.06],[.155,-.12]],0,0,0,{n:14});k.turn(M('glaze',0xefe9da,{rough:.3,wear:.2}),[[.150,-.121],[.09,-.062],[.03,-.02]],0,0,0,{n:14});k.ball(lamp(0xffe0b0,2.4),0,-.10,0,.040,6)},{rx:.38})},{ry:i===2?.30:0})
 // The cable of the lamps, tied to the lower flange, and down the inside of the right pier.
 let q:P3=[-3.2,5.035,Z+.12];for(let i=1;i<=12;i++){const e:P3=[-3.2+i*.66,5.035-.022*abs(sin(i*1.7)),Z+.12];k.rod(rubber,q,e,.010,.010,5);if(i%2&&!k.low)k.box(M('plaster',0xe8e4d8),e[0],e[1]+.012,e[2],.012,.050,.030,{b:0});q=e}
 for(const [a,b] of [[[CX-.36,5.03,Z+.12],[CX-.30,4.6,Z+.30]],[[CX-.30,4.6,Z+.30],[CX-.31,1.62,Z+.33]],[[CX-.24,1.40,Z+.33],[CX-.20,.86,Z+.30]]] as [P3,P3][])k.rod(rubber,a,b,.011,.011,5)
}

// ---------------------------------------------------------------- the velvet
// One side of the curtain: it hangs from a tube, is caught by a rope at the height of a
// hand and falls straight from there. `reach` is how far it comes in at the top.
export function curtain(k:Craft,s:number,z:number,out:number,wall:number,top:number,reach:number,tie:number,c:number,seed=0){
 const n=k.low?16:40,m=k.low?6:10,folds=8,span=(y:number):[number,number]=>{const up=max(0,(y-tie)/(top-tie)),lo=max(0,(tie-y)/tie),a=wall+(reach-wall)*up**2.1-.02*lo,b=wall+(out-wall)*(.50+.50*up**.8+.24*lo);return [min(a,b-.12),b]}
 k.skin(velvet(c),n,m,(u,v)=>{const y=.03+(top-.03)*v,[a,b]=span(y),w=u*folds*2*PI,near=Math.exp(-(((y-tie)/.22)**2)),deep=(.075+.030*sin(u*17+seed))*(1-.45*near)*(1+.25*sin(y*1.9+u*8)),x=a+(b-a)*(u+.030*sin(w*.5+seed+y));return [s*x,y+.018*sin(w+seed)*(v<.03?1:0),z+deep*sin(w+.55*sin(y*1.3+seed))+.03*sin(y*2.2+u*5)]},{t:.010,scale:[3.4,top]})
 // The rope: two strands round the waist, a hook in the wall, a tassel that hands have thinned.
 const rope=M('reed',0xb08a48,{rough:.9,wear:.2}),[a,b]=span(tie);for(const e of [0,1])k.skin(rope,k.low?8:18,5,(u,v)=>{const t=PI*2*u,g=v*2*PI,x=(a+b)/2+((b-a)/2+.035)*cos(t),q=.135*sin(t);return [s*x+.016*cos(g)*cos(t),tie+.012-.05*e+.05*cos(t)+.016*sin(g),z+q+.016*cos(g)*sin(t)]},{t:0,back:false,scale:[.8,.1]})
 k.in(s*(a+.10),tie-.06,z+.16,()=>{k.ball(rope,0,-.03,0,.035,9);k.turn(rope,[[.030,-.03],[.026,-.07],[.045,-.10],[.055,-.28],[.040,-.33],[0,-.335]],0,0,0,{n:10})})
 return span
}
function mouth(k:Craft){
 const z=13.12,top=4.99,wine=0x6a1b24
 k.rod(brass,[-4.35,top+.03,z],[4.35,top+.03,z],.030,.030,10);sides(s=>k.ball(brass,s*4.40,top+.03,z,.055,10))
 if(!k.low)for(let i=0;i<17;i++)sides(s=>{const x=s*(2.35+i*.12);k.in(x,top+.03,z,()=>k.bar(brass,arc(0,0,.044,.044,0,2*PI,9).slice(0,-1),0,.009,0,true),{ry:PI/2+.2*sin(i*3)})})
 curtain(k,-1,z,4.32,2.99,top,2.05,1.62,wine,.4);curtain(k,1,z,4.26,3.00,top,2.42,1.50,wine,2.1)
 // The pelmet over it: three swags that are not of one length, a fringe, the board of the house.
 const yt=6.30,W=4.36;k.box(painted(0x24392f,{wear:.7}),0,yt+.05,z-.02,2*W+.16,.14,.34,{b:.02});k.box(M('brass',0xa9823f,{rough:.42,metal:1,wear:.7}),0,yt-.03,z+.155-.33*0,2*W+.10,.030,.030);k.box(M('brass',0xa9823f,{rough:.42,metal:1,wear:.7}),0,yt-.03,z-.195,2*W+.10,.030,.030)
 k.skin(velvet(0x57161e),k.low?24:64,2,(u,v)=>{const x=-W+2*W*u;return [x,5.02+.10*abs(sin(u*11))+(yt-5.02)*v,z-.12+.030*sin(u*150)+.02*sin(u*37)]},{t:.012,scale:[12,1.3]})
 for(const [a,b,d] of [[-W,-1.42,.62],[-1.55,1.50,.72],[1.36,W,.60]] as const){k.skin(velvet(wine),k.low?8:16,k.low?5:10,(u,v)=>{const t=4*u*(1-u),y=yt-.04-(1-v)*(.16+d*t**.8)-.10*(1-t)*(1-v);return [a+(b-a)*u,y,z-.17-.10*t*sin(PI*(1-v)*.9)-.022*sin((1-v)*26+t*3)]},{t:.010,scale:[3,1]})
  const n=k.low?0:round((b-a)/.085);for(let i=0;i<n;i++){const u=(i+.5)/n,t=4*u*(1-u),y=yt-.20-d*t**.8-.10*(1-t);k.box(M('reed',i%9===4?0x8a6c38:0xb8934e,{rough:.9,wear:0}),a+(b-a)*u,y-.045,z-.19,.060,.10+.012*(i%3),.012,{b:0,rz:.10*sin(i*5)})}}
}

// ---------------------------------------------------------------- the lane behind it
// What a crew screws to a frame of battens in two days. Hooves and elbows below, felt above.
function lining(k:Craft){
 const z0=13.28,z1=21.15,n=6,w=(z1-z0)/n,ya=1.58
 sides(s=>{const X=2.985
  k.box(ply(0x7a6246),s*X,.055,(z0+z1)/2,.05,.11,z1-z0,{b:.01})
  for(let i=0;i<n;i++){const z=z0+(i+.5)*w,raw=s>0?i===3:i===1,m=raw?ply(0xb8966a):M('oak',i%3===1?0x2d5040:0x284836,{rough:.60,wear:.6});k.box(m,s*(X+.012+.006*((i*7+(s>0?1:0))%3)),ya/2+.10,z,.018,ya-.02,w-.010,{b:.003});if(!k.low)for(const y of [.24,.90,1.56])for(const u of [-.44,.44])k.turn(steel,[[.009,0],[0,.003]],s*(X+.002),y,z+u*w*1.02,{n:6,rz:s*PI/2});k.box(ply(raw?0x94744c:0x8a6c4a),s*(X+.02),ya/2,z0+i*w,.030,ya+.10,.062,{b:.004})}
  // The rail is ash that sleeves have polished.
  k.box(M('oak',0xa27a4a,{rough:.34,wear:.6}),s*(X-.012),ya+.10,(z0+z1)/2,.075,.085,z1-z0,{b:.022})
  // The foot of the old door case is boxed in.
  k.box(M('oak',0x274635,{rough:.6,wear:.6}),s*3.215,.53,13.97,.62,1.06,1.42,{b:.012});k.box(M('oak',0xa27a4a,{rough:.4,wear:.7}),s*3.205,1.075,13.97,.66,.034,1.46,{b:.008})
  // Grey felt, sewn in lengths, in shallow folds, with a seam that has given way.
  const m=k.low?10:46;for(const [a,b,c] of [[z0-.02,z0+(s>0?.38:.52)*(z1-z0),0x39423c],[z0+(s>0?.375:.515)*(z1-z0),z1+.02,0x353e3a]] as const)k.skin(M('canvas',c,{rough:.98,wear:0}),m,5,(u,v)=>{const z=s>0?a+(b-a)*u:b-(b-a)*u,y=ya+.13+(4.93-ya-.13)*v;return [s*(X+.030-.024*sin(z*9.5+.4*sin(y*1.2))-.012*sin(z*23)),y,z]},{t:.006,back:false,scale:[b-a,3.3]})
  // Bracket lamps, not opposite one another.
  for(const z of s>0?[15.1,19.4]:[17.2])k.in(s*(X-.005),2.92,z,()=>{k.turn(brass,[[.07,0],[.06,.012],[.03,.02],[0,.02]],0,0,0,{n:14,rz:s*PI/2});k.bar(brass,[[0,0],[-s*.10,-.05],[-s*.13,.02],[-s*.13,.07]],0,.014,0);k.turn(brass,[[.018,.06],[.045,.075],[.045,.085]],-s*.13,0,0,{n:12});k.turn(opal,[[.040,.085],[.075,.14],[.062,.21],[.045,.23]],-s*.13,0,0,{n:12})})
 })
 // Where riders wait: the order of the class on a clip, twice, one corner torn.
 k.in(-2.948,1.98,18.6,()=>{k.box(ply(0x9a7a50),0,0,-.012,.50,.66,.018,{b:.004});k.face(card('order'),0,-.02,.004,.42,.56,{rz:.012});k.box(steel,0,.27,.010,.16,.030,.020,{b:.004});k.rod(M('reed',0xd8ceb0),[.19,-.05,.02],[.21,-.42,.03],.003,.003,4);k.rod(M('oak',0xc23a2c),[.21,-.42,.03],[.205,-.55,.03],.006,.005,6)},{ry:PI/2})
 k.in(2.972,1.02,16.6,()=>{k.face(card('silence',.3),0,0,.004,.46,.23);for(const e of [-1,1])k.turn(steel,[[.008,0],[.006,.004],[0,.005]],e*.21,0,.004,{n:6,rx:PI/2})},{ry:-PI/2})
}

// ---------------------------------------------------------------- the ground and what stands about
function threshold(k:Craft){
 // Planks over the channel of the old hall, as wide as the lane. The sand comes out on every hoof.
 const n=k.low?9:17,z0=1.72,w=.215;for(let i=0;i<n;i++){const z=z0+(i+.5)*w*(k.low?17/9:1),W=k.low?w*17/9:w;k.box(M('oak',[0x8f7350,0x84694a,0x9b7f5a,0x7a6046,0x8a7052][(i*7)%5],{rough:.9,wear:.9}),.012*sin(i*5),.012+.003*((i*3)%2),z,5.72+.05*sin(i*2.3),.030,W-.009,{b:.004,ry:.002*sin(i*9)});if(!k.low)for(const x of [-2.72,-.9,.95,2.70])for(const e of [-.05,.05])k.turn(steel,[[.009,0],[0,.004]],x+.02*sin(i*3),.0275+.003*((i*3)%2),z+e,{n:5})}
 for(const z of [z0-.06,z0+17*w+.06])k.box(M('zinc',0x8b9092,{rough:.5,metal:.6,wear:.8}),0,.016,z,5.76,.024,.10,{b:.006})
 const drift=(x:number,z:number,a:number,b:number,h:number,t:number)=>k.skin(sand,k.low?7:14,k.low?3:6,(p,q)=>{const e=p*2*PI,r=(1-q)*(1+.18*sin(e*3+x*5)+.10*sin(e*7+z*3)),u=a*r*cos(e),v=b*r*sin(e);return [x+u*cos(t)-v*sin(t),.024+h*q*(1.6-.6*q)*.9+.004*sin(e*9)*q*(1-q),z-u*sin(t)-v*cos(t)]},{t:0,back:false,scale:[1.4,.5]})
 for(const [x,z,a,b,h,t] of [[-.5,1.78,1.9,.42,.020,.04],[1.5,1.95,1.1,.40,.018,-.1],[-2.55,3.2,.30,1.3,.030,.05],[2.62,3.5,.24,1.2,.034,-.03],[.35,3.0,.75,.30,.010,.3],[-.9,4.0,.60,.24,.009,-.3],[1.15,4.6,.52,.22,.009,.1],[-1.6,5.05,.8,.24,.012,.1],[.5,5.3,1.2,.20,.012,0]] as const)drift(x,z,a,b,h,t)
 // The cable for the cameras goes across under rubber, and where the rubber ended there was tape.
 const c=6.55;for(let i=0;i<7;i++)k.in(-2.94+.84*(i+.5),0,c+.012*sin(i*4),()=>{k.box(rubber,0,.016,0,.835,.032,.30,{b:.010});k.box(M('plaster',i===4?0xb99b3a:0xc9a92f,{rough:.8,wear:.9}),0,.034,0,.80,.012,.12,{b:.004})},{ry:.015*sin(i*3)});for(const [x,l] of [[3.35,.8],[-3.45,1.0]] as const){k.rod(rubber,[x-l/2,.012,c],[x+l/2,.012,c+.05],.014,.014,6);for(const u of [-.25,.22])k.box(M('canvas',0x23262a,{rough:.6,wear:.3}),x+u,.020,c+.02,.09,.006,.24,{b:0,ry:.2*u})}
}
// A folding chair of beech, the slats of one kind of wood and one of another.
const chair=(k:Craft)=>{const w=(c=0xa87a48)=>M('oak',c,{rough:.5,wear:.7});sides(s=>{k.beam(w(),[0,0],[0,0],0,.01,.01);k.in(s*.20,0,0,()=>{k.box(w(),0,.42,-.055,.022,.90,.036,{rx:-.24,b:.005});k.box(w(),0,.225,.02,.020,.52,.036,{rx:.62,b:.005});k.rod(dark,[-.02,.27,-.02],[.02,.27,-.02],.008,.008,6)})});for(let i=0;i<5;i++)k.box(w(i===3?0xc09a68:0xa87a48),0,.452-.004*i,.19-.082*i,.40,.014,.066,{b:.004,rx:-.05});for(const y of [.66,.79])k.box(w(),0,y,-.105-.24*(y-.42)-.03,.40,.075,.014,{b:.004,rx:-.24})}
const hook=(k:Craft)=>{k.rod(painted(0x2a5fa0,{wear:.6}),[0,.010,0],[.10,.010,.01],.010,.008,7);k.bar(steel,[[.10,.010],[.15,.012],[.165,-.012]],.01,.007,0);k.box(M('reed',0x2a2320),-.02,.014,0,.05,.022,.022)}
export function palaisGate(g:G){
 const {k,l,r}=g,fine=k.fine;if(!k.low)k.fine=.66
 // What hangs over the head of a rider keeps fewer facets than what he passes at arm's length.
 sides(s=>pier(k,s));const near=k.fine,far=(fn:()=>void)=>{k.fine=min(near,.5);fn();k.fine=near};far(()=>{sides(s=>lantern(k,s));girder(k)});const lit=k.cast.length;mouth(k);k.cast.length=lit;threshold(k);k.cast.length=lit
 // No sun gets into the lane, and what lies flat throws no shade: the lamp need not see either.
 const seen=k.cast.length;far(()=>lining(k));k.cast.length=seen
 // The number of the door, and the sheet that hangs at every gate.
 k.face(card('door',.2),-CX,2.92,Z+H+.026,.46,.24);k.in(CX,2.92,Z-H-.026,()=>k.face(card('door',.2),0,0,0,.46,.24),{ry:PI})
 k.in(CX-H-.03,1.62,Z+.02,()=>{k.box(ply(0xa3835a),0,0,-.012,.40,.54,.016,{b:.004});k.face(card('order'),.004,-.02,.002,.34,.455,{rz:-.02});k.box(steel,0,.235,.012,.13,.026,.018,{b:.004})},{ry:-PI/2})
 // Left: a broom against the stone, a shovel, the pail with its sponge. Right: the seat of the steward.
 k.in(-4.36,0,3.30,()=>{k.rod(ply(0xc2a070),[0,.10,0],[-.13,1.48,.02],.013,.012,7);k.box(ply(0x7a5236),0,.095,.004,.40,.04,.055);k.box(M('reed',0x7a5a34,{rough:1}),0,.04,.008,.39,.085,.05,{b:.008})},{ry:-.35})
 k.in(-4.33,0,3.92,()=>{k.rod(ply(0xa98254),[0,.30,0],[-.16,1.42,-.03],.015,.014,7);k.skin(M('zinc',0x7c8284,{rough:.5,metal:.6,wear:.8}),6,5,(u,v)=>[(u-.5)*.25*(1-.25*v*v),.02+.32*v,.03-.035*(1-(2*u-1)**2)+.02*v],{t:.004})},{ry:.4})
 k.in(-3.66,0,2.15,()=>{k.turn(M('zinc',0xaab2b5,{metal:.65,rough:.45,wear:.7}),[[.115,0],[.118,.012],[.150,.29],[.158,.295],[.158,.31],[.146,.31],[.142,.24]],0,0,0,{n:18});k.turn(M('glaze',0x2b3c40,{rough:.03}),[[.141,.235],[0,.236]],0,0,0,{n:14});k.in(0,.29,0,()=>k.bar(dark,arc(0,0,.150,.150,.25,PI-.25,10),0,.010,0),{rx:1.2});k.ball(M('plaster',0xd9a94a,{rough:1,wear:.6}),.11,.33,.06,[.075,.045,.055],8)})
 k.in(-3.40,.003,2.42,()=>hook(k),{ry:.8})
 k.in(3.80,0,1.05,()=>chair(k),{ry:PI-.35});k.in(4.36,0,1.22,()=>{k.box(M('canvas',0x2c3a34,{rough:.9,wear:.5}),0,.15,0,.34,.29,.19,{b:.04});k.bar(M('canvas',0x1f2a26),arc(0,.28,.10,.12,0,PI,8),.06,.022,.006);k.turn(M('zinc',0xb0452f,{rough:.35,metal:.3,wear:.6}),[[.038,0],[.040,.01],[.040,.20],[.030,.22],[.030,.27],[0,.272]],.27,0,.05,{n:12})},{ry:.4})
 // Two iron tubs at the foot of the piers, planted by the florist of the hall. One is fuller.
 for(const [x,z,ry,n] of [[-3.96,2.92,.1,6],[4.28,2.42,-.25,4]] as const){k.in(x,0,z,()=>{for(const a of [-1,1])for(const b of [-1,1])k.ball(dark,a*.27,.035,b*.13,.038,7);k.skin(green,k.low?16:36,5,(u,v)=>{const a=-u*2*PI,q=.86+.14*v+.05*sin(v*PI),c=cos(a),e=sin(a),m=max(abs(c),abs(e))**.35;return [.36*q*c/m*(1+.012*cos(a*24)),.06+.32*v,.19*q*e/m*(1+.02*cos(a*24))]},{t:.012,scale:[1.4,.3]});k.box(lighter,0,.385,.195,.76,.028,.022,{b:.006});k.box(lighter,0,.385,-.195,.76,.028,.022,{b:.006});sides(e=>k.box(lighter,e*.37,.385,0,.022,.028,.40,{b:.006}));k.box(M('soil',0x3a2a1e),0,.352,0,.68,.02,.34)},{ry})
  const own=new Leaves(l.low,round(x*31+90),l.fine),q:G={...g,l:own};k.in(x,0,z,()=>hortensia(q,[0,.36,0],[.36,.30,.20],n>5?cool:warm,{heads:n+3,age:.35+.3*r()}),{ry});own.trail('ivy',0,.38,.06,.34,.16,.22,6,{arc:[-1.4,1.4]});l.take(own,new T.Matrix4().makeRotationY(ry).setPosition(x,0,z))}
 k.fine=fine
}
