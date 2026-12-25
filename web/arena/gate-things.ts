// What people leave, park, hang up and lean against something at the gate of a show:
// a barrow, a hose, somebody's bicycle, a dog. Each piece is built about its own middle
// in metres, +z is its face. gate-scenes.ts says which place has which of them.
import * as T from 'three'
import {arc,Craft,gilt,iron,lamp,M,painted,pantiles,type Mat,type P2,type P3} from './fences-craft'
import {spareWings,stripes} from './fences'
import {grow,limb,stonePine} from './planters-trees'
import {fronds,pot,type G} from './planters'
const {PI,sin,cos,min,max,round,abs,hypot,floor}=Math
export const cloth=(c:number,glow=.03)=>M('canvas',c,{rough:.88,wear:.12,glow}),timber=(c=0x9a7650,wear=.75)=>M('oak',c,{rough:.75,wear}),steel=M('zinc',0xaab2b5,{rough:.42,metal:.65,wear:.5}),black=iron(0x1d2124),rubber=M('rust',0x1d1c1b,{rough:.95,wear:.1}),hide=(c=0x4a2516)=>M('glaze',c,{rough:.42,wear:.15})
const rope=M('reed',0xd9cba6,{rough:1,wear:.1})
// A soft body along a line: x y z and two radii at each knot, rounded between them.
type Knot=[number,number,number,number,number]
export function loft(k:Craft,m:Mat,a:Knot[],n=12,steps=3){
 const N=a.length-1,at=(v:number)=>{const s=min(N-1e-6,max(0,v*N)),i=floor(s),t=s-i,q=(j:number)=>a[max(0,min(N,i+j))];return [0,1,2,3,4].map(c=>{const p0=q(-1)[c],p1=q(0)[c],p2=q(1)[c],p3=q(2)[c];return .5*(2*p1+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3)})}
 const up=new T.Vector3(0,1,0),d=new T.Vector3(),s=new T.Vector3(),u=new T.Vector3()
 k.skin(m,n,N*steps,(w,v)=>{const p=at(v),b=at(min(1,v+.02)),c=at(max(0,v-.02));d.set(b[0]-c[0],b[1]-c[1],b[2]-c[2]).normalize();s.crossVectors(abs(d.y)>.97?new T.Vector3(0,0,1):up,d).normalize();u.crossVectors(d,s);const g=2*PI*w,x=max(.001,p[3])*cos(g),y=max(.001,p[4])*sin(g);return [p[0]+s.x*x+u.x*y,p[1]+s.y*x+u.y*y,p[2]+s.z*x+u.z*y]},{t:.0005,back:false,scale:[.5,1]})
}
const line=(k:Craft,m:Mat,p:P3[],r:number,n=6)=>{for(let i=1;i<p.length;i++)k.rod(m,p[i-1],p[i],r,r,n)}
const curve=(p:P3[],n=6):P3[]=>{const out:P3[]=[];for(let i=0;i<p.length-1;i++)for(let j=0;j<n;j++){const t=j/n,q=(o:number)=>p[max(0,min(p.length-1,i+o))];out.push([0,1,2].map(c=>.5*(2*q(0)[c]+(q(1)[c]-q(-1)[c])*t+(2*q(-1)[c]-5*q(0)[c]+4*q(1)[c]-q(2)[c])*t*t+(3*q(0)[c]-q(-1)[c]-3*q(1)[c]+q(2)[c])*t**3)) as P3)}out.push(p[p.length-1]);return out}

// ---------------------------------------------------------------- animals
// A dog that has seen many shows. Awake it holds its head up, else it lies on its paws.
export const dog=(coat:number,mark:number,awake:boolean,ears:'up'|'down'='down')=>({k}:G)=>{
 const m=M('canvas',coat,{rough:1,wear:0}),w=M('canvas',mark,{rough:1,wear:0}),y=awake?.20:0
 loft(k,m,[[0,.10,-.47,.02,.02],[0,.14,-.42,.095,.10],[0,.165,-.28,.135,.145],[0,.155,-.08,.125,.135],[0,.165,.10,.13,.15],[0,.17+.35*y,.25,.095,.125],[0,.18+.8*y,.36,.07,.078],[0,.17+1.12*y,.43,.062,.066]],14)
 loft(k,m,[[0,.165+1.12*y,.375,.03,.03],[0,.185+1.2*y,.41,.068,.066],[0,.185+1.2*y,.47,.068,.062],[0,.150+1.18*y,.535,.044,.042],[0,.125+1.18*y,.60,.033,.030],[0,.120+1.18*y,.635,.016,.016]],12)
 k.ball(M('glaze',0x15110f,{rough:.3,wear:0}),0,.137+1.18*y,.632,[.018,.014,.014],8);for(const s of [-1,1])k.ball(M('glaze',0x1a120c,{rough:.15,wear:0}),s*.036,.198+1.19*y,.512,.0095,7)
 for(const s of [-1,1]){
  if(ears==='up')k.in(s*.048,.235+1.2*y,.415,()=>k.skin(m,4,4,(u,v)=>[(u-.5)*.055*(1-v),.085*v,.012*sin(PI*u)],{t:.006}),{rz:-s*.25,rx:-.1});else k.in(s*.058,.225+1.2*y,.415,()=>k.skin(M('canvas',new T.Color(coat).multiplyScalar(.7).getHex(),{rough:1,wear:0}),5,5,(u,v)=>[s*(.022+.018*sin(PI*v)),-.10*v,(u-.5)*(.040+.035*sin(PI*v))],{t:.008}))
  // Folded hind leg, long fore leg, paws.
  k.ball(m,s*.115,.115,-.27,[.062,.115,.135],12);loft(k,m,[[s*.15,.045,-.36,.03,.03],[s*.165,.035,-.22,.028,.026],[s*.17,.030,-.06,.032,.026],[s*.17,.024,-.02,.01,.01]],8,2);loft(k,m,[[s*.10,.12,.12,.045,.06],[s*.105,.05,.24,.034,.036],[s*.085,.034,.42,.027,.027],[s*.08,.030,.50,.032,.026],[s*.08,.026,.535,.012,.012]],8,2)
 }
 k.ball(w,0,.15+.35*y,.285,[.055,.085,.045],10);loft(k,m,[[0,.10,-.44,.03,.03],[.10,.045,-.52,.026,.026],[.24,.032,-.50,.024,.026],[.35,.03,-.40,.02,.02],[.40,.028,-.34,.006,.006]],8,2)
 k.in(0,.215+.95*y,.352,()=>k.turn(hide(0x7a2a20),[[.073,-.011],[.077,0],[.073,.011]],0,0,0,{n:14}),{rx:awake?.6:1.35})
}

// ---------------------------------------------------------------- to sit on, to drink from
export const slats=(k:Craft,m:Mat,w:number,h:number,d:number,y=0,rows=4)=>{for(const s of [-1,1])for(const e of [-1,1])k.box(m,s*(w/2-.02),y+h/2,e*(d/2-.02),.035,h,.035);for(let i=0;i<rows;i++){const v=y+h*(i+.5)/rows,q=h/rows-.018,t=.004*sin(i*9+w*31);for(const e of [-1,1])k.box(m,t,v,e*(d/2),w,q,.012,{b:.002,rz:t});for(const s of [-1,1])k.box(m,s*(w/2),v,-t,.012,q,d,{b:.002})}}
// A crate from the market, bottom up, with what helps through a long day.
export const crateSeat=(c=0xb08a58)=>({k,paint}:G)=>{
 slats(k,timber(c),.52,.44,.38);for(let i=0;i<4;i++)k.box(timber(c),0,.447,-.14+i*.093,.52,.012,.084,{b:.002,ry:.01*sin(i*5)})
 k.in(.46,0,.10,()=>{k.turn(painted(0x2f5a4c,{rough:.35}),[[.045,0],[.047,.01],[.047,.24],[.036,.265],[.036,.275]],0,0,0,{n:16});k.turn(steel,[[.040,.275],[.042,.33],[.036,.345],[0,.345]],0,0,0,{n:16});k.turn(steel,[[.048,.015],[.0485,.03]],0,0,0,{n:16})});k.turn(painted(0xf2ede0),[[.030,0],[.038,.075],[.034,.075],[.028,.012]],.60,0,.22,{n:12});k.turn(M('glaze',0x2a1710,{rough:.08}),[[.033,.058],[0,.058]],.60,0,.22,{n:12})
 k.in(-.42,.006,.12,()=>{k.box(M('plaster',0xe6e0d0,{wear:.3}),0,.006,0,.22,.012,.30,{b:0});k.box(M('plaster',0xefeada,{wear:.3}),.006,.013,.004,.21,.004,.29,{b:0,ry:.05})},{ry:.5});void paint
}
export const bench=(c:number,w=1.7)=>({k}:G)=>{
 const m=timber(c,.85);for(const s of [-1,1]){k.box(m,s*(w/2-.12),.21,.13,.07,.42,.06);k.box(m,s*(w/2-.12),.42,-.17,.07,.86,.05,{rx:-.10});k.box(m,s*(w/2-.12),.39,-.01,.06,.06,.40);k.box(m,s*(w/2-.12),.60,.02,.05,.035,.42)}
 for(let i=0;i<4;i++)k.box(m,0,.435+.003*(i%2),-.13+i*.098,w,.026,.085,{b:.004});for(let i=0;i<3;i++)k.box(m,.006*(i-1),.56+i*.125,-.185-.012*i,w,.085,.022,{b:.004,rx:-.10})
}
// ---------------------------------------------------------------- work
// Tray of beaten sheet, one tyre, long handles. In it what a gateway collects in a day.
export const workBarrow=(c:number,tool:'broom'|'fork')=>(g:G)=>{
 const {k,l,r}=g,t=painted(c,{wear:.95,rough:.6}),f=iron(0x3a3f42,{wear:.9})
 k.in(.62,.19,0,()=>{k.turn(rubber,[[.12,-.045],[.17,-.045],[.19,-.02],[.19,.02],[.17,.045],[.12,.045]],0,0,0,{n:20,rx:PI/2});k.turn(t,[[.125,-.03],[.03,-.035],[.03,.035],[.125,.03]],0,0,0,{n:14,rx:PI/2})})
 for(const s of [-1,1]){k.rod(f,[.66,.19,s*.055],[.10,.30,s*.18],.016,.016,7);k.rod(f,[.10,.30,s*.18],[-.55,.52,s*.27],.016,.016,7);k.rod(f,[-.55,.52,s*.27],[-.92,.60,s*.29],.016,.016,7);k.rod(rubber,[-.74,.562,s*.281],[-.93,.602,s*.291],.021,.021,8);k.rod(f,[-.12,.36,s*.21],[-.30,0,s*.24],.015,.015,6);k.rod(f,[-.30,0,s*.24],[-.36,.44,s*.25],.015,.015,6)}k.rod(f,[-.30,.02,-.24],[-.30,.02,.24],.013,.013,6)
 k.in(0,.34,0,()=>{const R=(u:number,v:number):P3=>{const a=u*2*PI,q=.62+.38*v,e=.55,x=Math.sign(cos(a))*abs(cos(a))**e,z=Math.sign(sin(a))*abs(sin(a))**e;return [(.08+.44*x*q)+(x>0?.10*v:0),.27*v+.02*x*v,.30*z*q]};k.skin(t,24,3,R,{t:.008,scale:[1.6,.3]});k.turn(t,[[0,0],[.62,0]],.08,0,0,{n:16,s:[.44,1,.30]});k.ball(M('soil',0x5a4030,{wear:0}),.06,.17,0,[.40,.17,.24],12);for(let i=0;i<34;i++){const a=i*2.4,q=.36*((i*.618)%1)**.5;l.card('dune',.06+q*cos(a),.48+.28*(1-q),q*.6*sin(a),.10,.22,{yaw:a,pitch:1.1+.6*r(),sway:.1})}},{rz:.03})
 if(tool==='broom'){k.rod(timber(0xc2a070),[-.85,.66,.02],[.55,.70,-.05],.013,.013,7);k.in(.62,.70,-.05,()=>{k.box(timber(0x8a5a34),0,0,0,.055,.05,.42);k.box(M('reed',0xa8442c,{rough:1,wear:.3}),.055,-.004,0,.09,.045,.40,{b:.01})},{rz:.03})}
 else{k.rod(timber(0xb99a6c),[-.70,.74,-.12],[.42,.66,.10],.014,.014,7);for(let i=0;i<5;i++)k.bar(steel,[[.42,.66],[.52,.655],[.66,.62],[.76,.63]],.04+i*.03,.007,.007)}
}
export const broom=(c=0xb99a6c,red=0x8a3a28)=>({k}:G)=>{k.rod(timber(c),[0,.10,0],[.02,1.42,-.16],.013,.012,7);k.box(timber(0x7a5236),0,.095,.004,.36,.04,.055);k.box(M('reed',red,{rough:1,wear:.4}),0,.04,.008,.35,.085,.05,{b:.008})}
// A standpipe in its post, the hose off its hook and across the ground.
export const tap=(way:P3[],c=0x2f6b4a)=>({k}:G)=>{
 const o=timber(0x8a7355,.9),b=M('brass',0xb08a45,{rough:.4,metal:1,wear:.5});k.box(o,0,.55,0,.11,1.10,.11,{b:.008});k.rod(steel,[.07,0,.02],[.07,.86,.02],.013,.013,7);k.rod(b,[.07,.86,.02],[.07,.86,.12],.015,.013,7);k.rod(b,[.07,.86,.11],[.07,.80,.135],.013,.013,7);k.rod(b,[.07,.89,.06],[.07,.925,.06],.008,.008,5);k.box(painted(0x9b2f28),.07,.93,.06,.075,.012,.018)
 const h=M('glaze',c,{rough:.55,wear:.35});line(k,h,curve([[.07,.79,.135],[.09,.55,.20],[.14,.12,.26],...way],7),.0135,6);const e=way[way.length-1],q=way[way.length-2],l=hypot(e[0]-q[0],e[2]-q[2])||1;k.rod(b,e,[e[0]+(e[0]-q[0])/l*.11,.022,e[2]+(e[2]-q[2])/l*.11],.016,.010,8)
 for(let i=0;i<3;i++)k.in(-.02,.98-.012*i,.075+.028*i,()=>k.bar(h,arc(0,-.17,.13+.01*i,.18,0,2*PI,18).slice(0,-1),0,.026,0,true))
 k.turn(steel,[[.13,0],[.135,.01],[.165,.30],[.172,.31],[.160,.31],[.152,.24]],-.30,0,.16,{n:18});k.turn(M('glaze',0x2a4048,{rough:.03,wear:0}),[[.150,.24],[0,.24]],-.30,0,.16,{n:16})
}
// Half a stack of poles and what is left of last year's wings.
export const poleStack=(rows=4)=>({k,site,r}:G)=>{
 for(const x of [-1.15,1.05]){k.box(timber(0x8a7a66),x,.05,0,.10,.10,1.15);for(const s of [-1,1])k.rod(timber(0x7a6852),[x,0,s*.56],[x+.01,.62,s*.58],.032,.028,7)}
 for(let j=0;j<rows;j++)for(let i=0;i<8-j;i++){if(j===rows-1&&i>2)continue;const z=(i-(7-j)/2)*.128+.012*(r()-.5),y=.155+j*.105,s=.35*(r()-.5);stripes(k,[-1.72+s,y,z],[1.62+s,y,z+.02*(r()-.5)],site)}
}
export const oldWings=(n=3)=>({k,l,site}:G)=>{k.in(0,0,0,()=>spareWings(k,l,site,1,n),{rx:-.10})}
// A wing that was painted this morning: it leans on two blocks, the tins stand on an old
// board, the brush lies across one of them, and a strip of tape says it is not dry.
export const wetWing=({k,l,site,paint}:G)=>{
 for(const x of [-.42,.42])k.box(timber(0x8a7a66),x,.035,.02,.12,.07,.42);k.in(0,.07,0,()=>spareWings(k,l,site,0,1),{rx:-.13});k.box(timber(0x9b8a70,.95),.30,.012,.78,1.05,.022,.42,{ry:.12})
 const tin=(x:number,z:number,c:number,h:number)=>{k.turn(M('zinc',0xb4babc,{metal:.6,rough:.4,wear:.4}),[[.085,0],[.085,h],[.092,h+.006],[.080,h+.006],[.078,h-.03]],x,.022,z,{n:18});k.turn(painted(c,{rough:.2,wear:0}),[[.079,h-.028],[0,h-.028]],x,.022,z,{n:18});k.turn(painted(c,{wear:.3}),[[.0862,.03],[.0862,h-.03]],x,.022,z,{n:18});k.bar(steel,arc(x,.022+h*.8,.09,.10,-.2,PI+.2,9),z+.03,.006,.006)}
 tin(.05,.74,paint[0],.20);tin(.32,.86,paint[1],.14);k.box(timber(0xb98a50),.33,.175,.86,.24,.016,.03,{ry:.5,b:.005});k.box(M('reed',paint[1],{rough:.6,wear:0}),.20,.176,.93,.075,.018,.055,{ry:.5});for(let i=0;i<5;i++)k.turn(painted(paint[i%2],{rough:.3,wear:0}),[[0,.003],[.012+.007*(i%3),.002],[.016+.007*(i%3),0]],.52+.09*sin(i*3),.0235,.66+.07*i,{n:9})
}
// Steps with a saw and an apron over the top tread, for whoever clips the trees.
export const ladder=({k,l}:G)=>{const w=timber(0xc09a64,.7),P=(s:number,t:number,f:number):P3=>[s*(.30-.10*t),2.05*t,f*(.52*(1-t))+.02*f];for(const f of [-1,1])for(const s of [-1,1])k.rod(w,P(s,0,f),P(s,1,f),.024,.020,6);for(let i=1;i<7;i++){const t=i/7.2,a=P(-1,t,1),b=P(1,t,1);k.box(w,0,a[1],a[2],b[0]-a[0]+.04,.028,.10,{b:.004})}k.box(w,0,2.06,0,.46,.035,.20,{b:.006});k.rod(rope,P(-1,.35,1),P(-1,.35,-1),.005,.005,4);k.skin(cloth(0x4a6650),5,5,(u,v)=>[-.02+.24*(u-.5),2.085-.42*Math.max(0,v-.35),.02+.16*Math.min(1,v/.35)+.03*sin(u*9)*v],{t:.008});for(let i=0;i<14;i++)l.twig('limeS',.75*sin(i*2.4),.03,.15+.6*cos(i*1.7),[cos(i),.08,sin(i)],.42,i)}
// ---------------------------------------------------------------- wheels
const tyre=(k:Craft,x:number,y:number,z:number,R:number,w:number,hub:Mat)=>k.in(x,y,z,()=>{k.turn(rubber,[[R*.52,-w/2],[R*.90,-w/2],[R,-w*.28],[R,w*.28],[R*.90,w/2],[R*.52,w/2]],0,0,0,{n:22});for(let i=0;i<16;i++){const a=i*PI/8;k.box(rubber,R*cos(a),(i%2-.5)*w*.4,R*sin(a),.03,w*.46,.05,{ry:-a,b:0})}for(const s of [-1,1])k.turn(hub,[[R*.54,s*w*.34],[R*.22,s*w*.24],[0,s*w*.30]],0,0,0,{n:12})},{rx:PI/2})
// The four-wheeler of the crew with poles on its trailer. It looks along +x.
export const quad=({k,paint,site,r}:G)=>{
 const c=painted(site%2?paint[0]:0x35523c,{rough:.35,wear:.7}),d=iron(0x26292b)
 for(const x of [-.58,.60])for(const s of [-1,1])tyre(k,x,.29,s*.42,.29,.25,steel)
 k.box(d,0,.42,0,1.25,.16,.36,{b:.03});k.box(d,.02,.60,0,.62,.24,.30,{b:.04})
 for(const [x,l] of [[-.60,.62],[.62,.58]])for(const s of [-1,1])k.skin(c,8,3,(u,v)=>{const a=PI*(.92-.84*u);return [x+l*.56*cos(a),.36+.30*sin(a),s*(.24+.32*v)]},{t:.02})
 k.skin(c,6,6,(u,v)=>[.30+.62*v,.74+.13*sin(PI*v*.8)-.16*v*v,(u-.5)*(.42-.12*v)-0],{t:.03});loft(k,M('glaze',0x1e1d1c,{rough:.6}),[[-.52,.70,0,.02,.02],[-.48,.77,0,.15,.05],[-.20,.80,0,.15,.06],[.08,.77,0,.11,.06],[.22,.80,0,.06,.03]],12)
 k.rod(d,[.52,.78,0],[.30,1.02,0],.028,.024,7);for(const s of [-1,1]){k.rod(d,[.30,1.02,0],[.22,1.05,s*.36],.014,.014,7);k.rod(rubber,[.24,1.045,s*.26],[.215,1.052,s*.39],.02,.02,7);k.ball(lamp(0xfff0cc,.25),.92,.62,s*.17,[.035,.055,.06],9)}
 for(const [x,w] of [[-.66,.50],[.66,.42]])for(let i=0;i<5;i++)k.rod(steel,[x-w/2,.86-(x>0?.04:0),(i-2)*.16],[x+w/2,.86-(x>0?.04:0),(i-2)*.16],.009,.009,5)
 slats(k,timber(0xb08a58),.42,.22,.34,.87,2)
 // The trailer: a flat bed on two wheels.
 k.beam(d,[-.92,.42],[-1.75,.40],0,.05,.05);const o=timber(0x9b7d58,.95);for(let i=0;i<6;i++)k.box(o,-2.85,.47,-.43+i*.172,2.3,.03,.16,{b:.004});k.box(d,-2.85,.43,0,2.3,.05,.92,{b:0});for(const s of [-1,1]){tyre(k,-3.0,.24,s*.60,.24,.16,steel);k.box(o,-2.85,.58,s*.52,2.3,.16,.025);k.skin(painted(paint[2],{wear:.9}),6,1,(u,v)=>{const a=PI*u;return [-3.0-.32*cos(a),.28+.27*sin(a),s*(.52+.17*v)]},{t:.012})}k.box(o,-1.70,.62,0,.025,.26,1.0)
 for(let i=0;i<9;i++){const row=i<5?0:1,z=(row?i-6.5:i-2)*.165,s=.25*(r()-.5);stripes(k,[-4.55+s,.545+row*.11,z],[-1.35+s,.555+row*.11,z+.03*(r()-.5)],site)}
 k.rod(painted(0xc9472c),[-4.62,.60,.05],[-4.62,.62,.05],.05,.05,4)
}
// The white cart of the course designer: he knows where he left the key.
export const golfCart=({k,paint}:G)=>{
 const w=painted(0xf4f1e8,{rough:.25,wear:.35}),d=iron(0x2a2d30),s0=M('glaze',0xd8c8a4,{rough:.6,wear:.35});for(const x of [-.78,.82])for(const s of [-1,1])tyre(k,x,.23,s*.50,.23,.17,painted(0xe6e2d6));k.box(d,.02,.30,0,2.1,.10,.92,{b:.02});k.box(d,.28,.36,0,.9,.03,.98,{b:0})
 k.skin(w,10,8,(u,v)=>{const x=.62+.62*v;return [x,.40+.40*(1-v**2.2)-.02,(u-.5)*(1.08-.18*v*v)]},{t:.03});k.box(w,.66,.56,0,.06,.44,1.06,{b:.02});for(const s of [-1,1])k.ball(lamp(0xfff4d8,.2),1.16,.52,s*.34,[.04,.05,.07],9)
 k.box(w,-.62,.46,0,1.05,.36,1.10,{b:.06});k.box(s0,-.28,.70,0,.52,.13,1.02,{b:.05});k.box(s0,-.58,.96,0,.12,.42,1.02,{b:.05,rz:.12});k.box(black,-.98,.62,0,.38,.05,.96,{b:.01})
 for(const x of [.62,-.92])for(const s of [-1,1])k.rod(d,[x,.72,s*.50],[x>0?.44:-.88,1.84,s*.47],.017,.017,7);k.box(w,-.24,1.87,0,1.66,.055,1.16,{b:.025});k.box(cloth(paint[1]),-.24,1.905,0,1.5,.012,1.0,{b:0})
 k.in(.42,.92,-.25,()=>{k.bar(rubber,arc(0,0,.17,.17,0,2*PI,18).slice(0,-1),0,.026,0,true);k.rod(d,[0,0,-.02],[0,-.02,-.36],.014,.014,6);for(let i=0;i<3;i++)k.beam(d,[0,0],[.16*cos(i*2.1+.5),.16*sin(i*2.1+.5)],0,.02,.01)},{ry:PI/2,rx:-.45})
 // What he needs: a measuring wheel, a roll of plans, a hat.
 k.in(-1.02,.66,.12,()=>{k.bar(painted(0xe8b62e),arc(0,.16,.16,.16,0,2*PI,18).slice(0,-1),0,.02,.03,true);k.rod(steel,[0,.16,0],[.18,1.0,.08],.010,.010,6);for(let i=0;i<4;i++)k.beam(steel,[0,.16],[.15*cos(i*1.57),.16+.15*sin(i*1.57)],0,.007,.007)},{ry:.5});k.rod(M('plaster',0xf3efe2),[-.95,.68,-.38],[-.70,.72,.05],.035,.035,10)
 k.turn(M('wicker',0xe0c896),[[.17,0],[.165,.012],[.095,.02],[.085,.095],[.03,.11],[0,.105]],-.22,.77,.26,{n:18})
}
const spokes=(k:Craft,x:number,R:number,m:Mat)=>k.in(x,R,0,()=>{k.bar(rubber,arc(0,0,R-.015,R-.015,0,2*PI,26).slice(0,-1),0,.034,0,true);k.bar(steel,arc(0,0,R-.038,R-.038,0,2*PI,26).slice(0,-1),0,.012,.026,true);for(let i=0;i<14;i++){const a=i*2*PI/14,b=a+(i%2?.35:-.35);k.rod(steel,[.02*cos(b),.02*sin(b),i%2?.02:-.02],[(R-.04)*cos(a),(R-.04)*sin(a),0],.0016,.0016,3)}k.rod(m,[0,0,-.055],[0,0,.055],.016,.016,8)})
// Upright, black or green, the crate in front tied on with string. It looks along +x.
export const bicycle=(c:number,crate:number|undefined)=>({k}:G)=>{
 const f=painted(c,{rough:.3,wear:.6}),R=.355;spokes(k,-.54,R,f);spokes(k,.56,R,f)
 const bb:P3=[-.06,.30,0],seat:P3=[-.27,.80,0],head:P3=[.38,.86,0],low:P3=[.42,.72,0];line(k,f,[bb,seat],.015,8);line(k,f,curve([head,[.20,.55,0],[.02,.36,0],bb],4),.015,8);line(k,f,curve([low,[.22,.42,0],[0,.27,0],bb],4),.014,8);line(k,f,[[.36,.94,0],[.43,.66,0]],.019,8);for(const s of [-1,1]){line(k,f,[bb,[-.54,R,s*.05]],.010,6);line(k,f,[seat,[-.54,R,s*.05]],.009,6);line(k,f,curve([[.43,.66,s*.035],[.47,.52,s*.045],[.56,R,s*.05]],3),.011,6)}
 for(const [x,a,b] of [[-.54,.15*PI,.98*PI],[.56,.25*PI,.95*PI]] as const)k.bar(f,arc(x,R,R+.03,R+.03,a,b,12),0,.012,.045)
 k.rod(steel,[-.27,.80,0],[-.285,.93,0],.012,.012,7);loft(k,hide(0x5a3520),[[-.42,.955,0,.075,.02],[-.36,.96,0,.10,.03],[-.24,.955,0,.05,.022],[-.12,.95,0,.02,.012]],10);k.rod(steel,[.355,.94,0],[.33,1.06,0],.012,.012,7);for(const s of [-1,1]){line(k,steel,curve([[.33,1.06,0],[.34,1.08,s*.16],[.22,1.07,s*.27],[.10,1.05,s*.28]],3),.010,6);k.rod(hide(0x3a2418),[.20,1.066,s*.275],[.08,1.048,s*.28],.017,.017,8);k.box(black,-.06+s*.15,.30-s*.08,s*.10,.09,.02,.08)}
 k.in(-.06,.30,.05,()=>k.bar(black,arc(0,0,.09,.09,0,2*PI,14).slice(0,-1),0,.010,.006,true));k.box(black,-.62,.76,0,.36,.02,.13);k.rod(black,[-.76,.76,.05],[-.56,.36,.06],.006,.006,4)
 if(crate!==undefined){k.in(.62,.84,0,()=>slats(k,timber(crate),.40,.24,.30,0,3));for(const s of [-1,1])k.rod(steel,[.62,.84,s*.10],[.56,.38,s*.06],.007,.007,5)}else{k.turn(M('wicker',0xb98a52,{rough:.9}),[[.12,0],[.17,.22],[.18,.235],[.15,.22]],.60,.84,0,{n:16})}
 k.rod(steel,[-.10,.28,.03],[-.02,0,.22],.009,.009,5)
}
// ---------------------------------------------------------------- trade
// A two-wheeled counter with its own roof. What it sells stands on it.
export type Trade='ices'|'fruit'
export const stall=(what:Trade,a:number,b:number,board?:(at:(x:number,y:number,z:number)=>void)=>void)=>(g:G)=>{
 const {k,r}=g,m=painted(a,{wear:.75}),t=painted(b,{wear:.6}),o=timber(0xb98d5a),big=(z:number)=>k.in(-.42,.44,z,()=>{k.bar(t,arc(0,0,.40,.40,0,2*PI,24).slice(0,-1),0,.045,.05,true);k.bar(iron(0x4a4440),arc(0,0,.43,.43,0,2*PI,24).slice(0,-1),0,.012,.052,true);for(let i=0;i<12;i++)k.beam(t,[.05*cos(i*PI/6),.05*sin(i*PI/6)],[.39*cos(i*PI/6),.39*sin(i*PI/6)],0,.026,.026);k.ball(gilt(),0,0,.04*Math.sign(z),.05,8)})
 for(const s of [-1,1])big(s*.52);k.box(o,.62,.22,.36,.07,.44,.07);k.box(o,.62,.22,-.36,.07,.44,.07);k.box(o,0,.46,0,1.62,.06,.84)
 for(const e of [-1,1])for(let i=0;i<9;i++)k.box(i%2&&what==='ices'?t:m,(i-4)*.176,.74,e*.42,.170,.50,.022,{b:.003});for(const s of [-1,1])for(let i=0;i<5;i++)k.box(m,s*.80,.74,(i-2)*.166,.022,.50,.160,{b:.003});k.box(o,0,1.01,0,1.78,.045,1.0,{b:.012});for(const s of [-1,1]){k.rod(o,[-.80,.60+.1*0,s*.34],[-1.42,.72,s*.34],.02,.018,7)}k.rod(o,[-1.40,.715,-.36],[-1.40,.715,.36],.018,.018,7)
 for(const x of [-.78,.78])for(const s of [-1,1])k.rod(t,[x,1.03,s*.42],[x,2.18,s*.42],.018,.018,7)
 const n=8;for(let i=0;i<n;i++){const c=cloth(i%2?b:a,.08);for(const s of [-1,1]){k.skin(c,2,4,(u,v)=>{const x=-1.0+2.0*(s>0?i+u:i+1-u)/n;return [x,2.52-.32*v-.05*sin(PI*v),s*.64*v]},{t:.006,scale:[.25,.7]});k.skin(cloth(i%2?a:b,.08),4,1,(u,v)=>{const x=-1.0+2.0*(s>0?i+u:i+1-u)/n;return [x,2.20-(.15+.05*sin(PI*u))*v,s*.645]},{t:.004,scale:[.25,.2]})}}k.rod(t,[-1.0,2.52,0],[1.0,2.52,0],.018,.018,7)
 if(what==='ices'){for(let i=0;i<4;i++){const x=-.52+i*.27;k.turn(steel,[[.11,0],[.115,.05],[.09,.10],[.02,.13],[.02,.155],[0,.16]],x,1.03,-.08,{n:16})}for(let i=0;i<3;i++)k.in(.58,1.03,-.18+i*.17,()=>{for(let j=0;j<5;j++)k.turn(M('wicker',0xd9a35c,{rough:.9}),[[.008,0],[.034,.11],[.030,.11]],.0,.03*j,0,{n:9})});k.turn(M('glaze',0xf4efe2,{rough:.2}),[[.05,0],[.06,.12],[.05,.12]],.30,1.03,.28,{n:12});for(let i=0;i<6;i++)k.rod(M('wicker',0xe8c078),[.30,1.10,.28],[.30+.05*cos(i*2.4),1.33+.02*(i%3),.28+.05*sin(i*2.4)],.007,.007,5)}
 else{const juice=[0xb5202c,0xe8a02a,0xf2e7c4,0x6d1f3a];for(let i=0;i<4;i++){const x=-.60+i*.29;k.turn(M('glaze',juice[i],{rough:.06,wear:0}),[[.10,0],[.115,.02],[.12,.20],[.115,.26],[0,.262]],x,1.035,-.20,{n:18});k.turn(M('glaze',0xd8e4e0,{rough:.04,wear:0}),[[.116,.262],[.085,.34],[.088,.36]],x,1.035,-.20,{n:18});k.turn(painted(juice[(i+1)%4]),[[.09,.36],[.09,.385],[0,.39]],x,1.035,-.20,{n:14})}
  for(const [x,c,q] of [[-.52,0xe8791b,.052],[-.02,0xd8b52a,.045],[.46,0x7fa03a,.042]] as const){k.in(x,1.035,.22,()=>slats(k,o,.42,.09,.32,0,1));for(let i=0;i<22;i++)k.ball(M('glaze',c,{rough:.5,wear:0}),x+((i*.618)%1-.5)*.34,1.09+(i>13?.075:0)+.01*r(),.22+((i*.755)%1-.5)*.24,q,8)}
  k.ball(M('glaze',0x4f7a34,{rough:.4,wear:0}),.66,1.17,-.22,[.17,.14,.14],14)}
 board?.((x,y,z)=>k.box(o,x,y,z-.02,.62,.42,.025))
}
// ---------------------------------------------------------------- bags, cases, clothes
// Cases of the light crew, one still open, a coil of cable on top.
export const roadCases=({k,paint}:G)=>{
 const c=(x:number,y:number,z:number,w:number,h:number,d:number,ry:number,col=0x232629,open=false)=>k.in(x,y,z,()=>{const m=painted(col,{rough:.6,wear:.6});k.box(m,0,h/2+.11,0,w,h,d,{b:.006});for(const s of [-1,1])for(const e of [-1,1]){k.box(steel,s*w/2,h/2+.11,e*d/2,.034,h+.012,.034,{b:.003});k.box(steel,0,.11+(s>0?h:0),e*d/2,w,.032,.034,{b:.003});k.box(steel,s*w/2,.11+(e>0?h:0),0,.034,.032,d,{b:.003});k.in(s*(w/2-.09),.05,e*(d/2-.09),()=>k.turn(rubber,[[0,-.018],[.05,-.018],[.05,.018],[0,.018]],0,0,0,{n:12,rx:PI/2}));k.ball(steel,s*w/2,.11+(e>0?h:0),d/2,.026,7)}
  if(!open){k.box(steel,0,.11+h*.66,d/2+.004,w,.028,.010);for(const s of [-1,1])k.box(steel,s*w*.27,.11+h*.66,d/2+.012,.10,.11,.014)}k.box(black,0,.11+h*.36,d/2+.006,.20,.10,.014);k.box(M('plaster',0xf2ead2),w*.30,.11+h*.22,d/2+.007,.16,.07,.004,{b:0,rz:.05})},{ry})
 c(-.35,0,0,1.15,.62,.62,.05);c(-.28,.74,-.02,.92,.42,.56,-.09,0x2a3038);c(.82,0,.16,.72,.52,.56,-.24,paint[0])
 for(let i=0;i<5;i++)k.in(.80,.66+i*.017,.14,()=>k.bar(rubber,arc(0,0,.20-.008*i,.19-.01*(i%2),0,2*PI,18).slice(0,-1),0,.018,0,true),{rx:PI/2});k.in(-.55,1.29,.02,()=>k.turn(painted(0xe9e4d2),[[.028,-.022],[.055,-.022],[.055,.022],[.028,.022]],0,0,0,{n:14}));k.turn(painted(0x1c1d1f),[[.028,-.02],[.05,-.02],[.05,.02],[.028,.02]],-.42,1.29,.10,{n:14})
}
// Coat on a peg, still wet: the shoulders fall in, the hem hangs away from the wall.
export const coat=(k:Craft,x:number,y:number,z:number,c:number,L=1.02,yaw=0,hood=false)=>k.in(x,y,z,()=>{
 const m=M('canvas',c,{rough:.55,wear:.15}),d=M('canvas',new T.Color(c).multiplyScalar(.55).getHex(),{rough:.7,wear:0}),f=(u:number,v:number)=>(.016*sin(u*13+x*9)+.010*sin(u*27+2))*v
 k.skin(m,18,10,(u,v)=>{const a=(u-.5)*PI*1.25,W=.10+.13*min(1,v*5)+.05*v,D=.05+.05*min(1,v*4)+.03*v;return [W*sin(a),-.03-L*v+.05*abs(sin(a))*(1-v)*0-(1-min(1,v*6))*.05*abs(sin(a))*3,.02+D*cos(a)+f(u,v)*cos(a)]},{t:.010,scale:[.7,1]})
 for(const s of [-1,1])loft(k,m,[[s*.11,-.07,.05,.03,.05],[s*.20,-.16,.055,.055,.065],[s*.245,-.40,.05,.052,.058],[s*.25,-.62,.075,.058,.05],[s*.245,-.68,.08,.05,.045]],10,2)
 k.skin(d,8,3,(u,v)=>{const a=(u-.5)*PI*1.1;return [.095*sin(a),.03-.07*v,.02+.06*cos(a)]},{t:.012});if(hood)loft(k,m,[[0,.04,.02,.05,.03],[0,-.03,.06,.09,.05],[0,-.15,.075,.085,.045],[0,-.22,.07,.03,.02]],10,2);for(let i=0;i<3;i++)k.ball(M('brass',0x9c7a3c,{metal:.8}),.012,-.17-.19*i,.115+.012*i,.012,6);k.rod(steel,[0,.02,-.03],[0,.045,.05],.007,.007,5)
},{ry:yaw})
export const wellies=(k:Craft,x:number,z:number,c:number,ry:number,fallen=false)=>k.in(x,fallen?.05:0,z,()=>{const m=M('glaze',c,{rough:.35,wear:.3});loft(k,m,[[0,.335,-.02,.058,.066],[0,.24,-.02,.052,.060],[0,.12,-.015,.046,.052],[0,.06,.0,.046,.056],[0,.05,.07,.048,.044],[0,.045,.14,.040,.034],[0,.035,.18,.012,.012]],12);k.box(rubber,0,.010,.055,.088,.022,.25,{b:.006});k.turn(M('glaze',0x1a1714,{wear:0}),[[.050,.331],[0,.30]],0,0,-.02,{n:12})},{ry,rz:fallen?1.45:0})
export const umbrella=(k:Craft,x:number,z:number,c:number,lean:number)=>k.in(x,0,z,()=>{k.rod(steel,[0,0,0],[0,.08,0],.005,.007,5);k.turn(cloth(c),[[.008,.07],[.030,.20],[.040,.55],[.022,.70],[.012,.73]],0,0,0,{n:10});k.rod(timber(0x7a4a2a),[0,.72,0],[0,.86,0],.009,.009,6);k.bar(timber(0x7a4a2a),arc(.035,.86,.035,.045,PI,0,8),0,.016,0)},{rz:lean})
// A long bag somebody dropped where he stood.
export const kitBag=(c:number,trim:number)=>({k}:G)=>{const m=M('canvas',c,{rough:.8,wear:.3}),t=M('canvas',trim,{rough:.8,wear:.2});loft(k,m,[[-.40,.14,0,.03,.03],[-.385,.15,0,.13,.125],[-.15,.155,.01,.15,.14],[.14,.14,0,.155,.13],[.375,.14,-.01,.135,.12],[.39,.13,0,.03,.03]],16);for(const x of [-.17,.17])k.in(x,.15,0,()=>k.turn(t,[[.157,-.018],[.160,0],[.157,.018]],0,0,0,{n:18,rz:PI/2,s:[.92,1,1]}));for(const s of [-1,1])line(k,t,curve([[-.16,.27,s*.05],[-.10,.39+.03*s,s*.09],[.08,.37,s*.12],[.16,.27,s*.05]],4),.010,6);k.box(steel,0,.285,0,.56,.006,.012,{b:0})}
const helmet=(k:Craft,x:number,y:number,z:number,ry:number)=>k.in(x,y,z,()=>{k.turn(M('glaze',0x16181c,{rough:.42}),[[.125,0],[.128,.03],[.118,.085],[.085,.13],[.04,.152],[0,.156]],0,0,0,{n:20,s:[.86,1,1.06]});k.skin(M('glaze',0x101114,{rough:.3}),8,3,(u,v)=>{const a=(u-.5)*2;return [.095*a,.018-.012*v+.012*(1-a*a),.115*Math.sqrt(1-a*a*.8)+.055*v*(1-a*a*.8)]},{t:.006});k.box(steel,0,.085,0,.020,.146,.255,{b:.01});for(const s of [-1,1])line(k,hide(0x1c1410),curve([[s*.10,.02,.02],[s*.085,-.09,.05],[s*.01,-.15,.07]],3),.006,5)},{ry})
export {helmet}
export const camGear=({k}:G)=>{
 const c=painted(0x34373a,{rough:.55,wear:.4});k.box(c,0,.20,0,.52,.34,.24,{b:.03});for(const y of [.13,.27])k.box(painted(0x26292b),0,y,.122,.50,.03,.012);k.box(steel,0,.39,0,.22,.02,.03);for(const s of [-1,1])k.in(s*.18,.035,-.08,()=>k.turn(rubber,[[0,-.018],[.035,-.018],[.035,.018],[0,.018]],0,0,0,{n:10,rz:PI/2}))
 loft(k,M('canvas',0x2f3a44,{rough:.9}),[[.42,.02,.0,.10,.04],[.42,.12,.0,.14,.10],[.42,.28,-.01,.13,.09],[.42,.38,-.01,.08,.05],[.42,.40,-.01,.01,.01]],12);k.in(.12,.40,.02,()=>{k.turn(painted(0xe9e5da),[[.045,0],[.05,.02],[.05,.16],[.058,.17],[.058,.26],[.05,.26]],0,0,0,{n:16});k.turn(black,[[.050,.262],[.040,.255],[0,.25]],0,0,0,{n:14})},{rz:PI/2-.02,ry:.3})
 k.skin(cloth(0xb9b2a0),6,5,(u,v)=>[-.30+.26*u,.385-.24*v+.01*sin(u*9),.135+.02*sin(u*11)*v],{t:.006})
}
// ---------------------------------------------------------------- by the sea
export const shade=(a:number,b:number)=>({k}:G)=>{
 const n=8;k.rod(painted(0xf0ebde),[-.55,0,-.25],[-.38,2.28,-.40],.020,.018,8);k.in(-.38,2.25,-.40,()=>{for(let i=0;i<n;i++)k.skin(cloth(i%2?a:b,.10),3,4,(u,v)=>{const g=(i+u)*2*PI/n,R=1.18*v,q=1-.05*sin(PI*u)*v;return [R*q*sin(g),.03-.40*v**1.6-.03*sin(PI*u)*v,R*q*cos(g)]},{t:.005,scale:[.8,1.2]});for(let i=0;i<n;i++)k.skin(cloth(i%2?b:a,.10),2,1,(u,v)=>{const q=(i+u)*2*PI/n;return [1.17*sin(q),-.37-.10*(1-v),1.17*cos(q)]},{t:.004,scale:[.8,.1]})},{rz:-.16,rx:.10})
 const w=timber(0xc9a875,.6);k.in(.25,0,.05,()=>{for(const s of [-1,1]){k.beam(w,[-.32,.02],[.36,.34],s*.28,.035,.025);k.beam(w,[.30,.02],[-.42,.88],s*.26,.035,.025);k.box(w,.02,.50,s*.29,.44,.025,.05)}k.skin(cloth(a,.05),10,4,(v,u)=>{const t=v;return [.34-.72*t,.33-.14*sin(PI*min(1,t*1.5))+.58*max(0,t-.35)**1.2*1.45,(u-.5)*.50]},{t:.008,scale:[1,.5]})},{ry:PI/2-.35});k.skin(cloth(b,.05),6,6,(u,v)=>[.02+.42*u,.92-.55*v+.01*sin(u*12),-.42+.03*sin(u*8)*v+.09*v],{t:.012})
 k.in(-.72,0,.42,()=>{k.box(painted(0xf4f1ea,{rough:.3}),0,.17,0,.52,.34,.34,{b:.03});k.box(painted(a),0,.365,0,.55,.06,.37,{b:.025});k.bar(painted(0xf4f1ea),[[-.24,.34],[-.24,.46],[.24,.46],[.24,.34]],0,.02,.03)},{ry:.35});for(const s of [0,1])k.in(-.15+s*.14,.008,.62+.08*s,()=>k.skin(cloth(a),5,6,(u,v)=>[(u-.5)*(.085+.02*sin(PI*v)),0,(v-.5)*.25],{t:.014}),{ry:.3-.5*s})
}
// ---------------------------------------------------------------- what hides and what shades
// A wall as high as a rider, with a hole that shows a little. It runs from x 0 to `w`.
export const screenWall=({k}:G)=>{
 // Doha: slabs of pale stone pierced with stars, a lamp in the niche.
 const s=M('plaster',0xf1e2c2,{wear:.25,rough:.9}),d=M('sandstone',0xdcc79c,{wear:.3}),br=M('brass',0xb98a45,{rough:.35,metal:1,wear:.3});for(let i=0;i<3;i++){const x=1.0+i*1.95,H=3.35-.32*i;k.box(d,x-.98,H/2,0,.20,H+.10,.42,{b:.015});const holes:P2[][]=[];for(let a=-2;a<=2;a++)for(let b=0;b<round((H-1.42)/.335);b++){const R=(a+b)%2?.112:.158,cx=a*.335,cy=1.18+b*.335,o:P2[]=[];for(let j=0;j<16;j++){const t=j*PI/8+PI/8,q=j%2?R:R*.70;o.push([cx+q*cos(t),cy+q*sin(t)])}holes.push(o)}
  k.in(x,0,0,()=>{k.cut(s,[[-.90,.0],[.90,.0],[.90,H-.16],[-.90,H-.16]],0,.12,{holes,b:.006});k.box(d,0,.18,0,1.80,.36,.24,{b:.015});k.box(d,0,.93,0,1.80,.09,.18,{b:.01});k.box(d,0,H-.10,0,1.86,.20,.26,{b:.015})})}k.box(d,5.9,1.45,0,.24,2.9,.42,{b:.015})
 k.turn(br,[[.20,0],[.21,.03],[.10,.07],[.09,.12],[.24,.20],[.28,.34],[.25,.36]],.42,0,.62,{n:20});k.box(lamp(0xffc27a,1.0),.42,.37,.62,.26,.05,.26)
}
export const moonWall=({k}:G)=>{
 // Shanghai: lime and dark tiles, the round door set off its middle.
 const w=M('plaster',0xeee9dc,{wear:.8,rough:.9}),t=M('stone',0x3f4643,{wear:.4}),g=M('granite',0x8f8c84,{wear:.4}),cx=2.35,R=1.02,H=2.95;k.cut(w,[[0,.0],[5.8,.0],[5.8,H],[0,H]],0,.34,{holes:[arc(cx,1.32,R,R,0,2*PI,40).slice(0,-1)],b:.004});k.in(cx,1.32,0,()=>k.bar(g,arc(0,0,R+.05,R+.05,0,2*PI,40).slice(0,-1),0,.12,.44,true));k.box(g,2.9,.13,0,5.86,.26,.42,{b:.015})
 for(const e of [0,PI])k.in(2.9,0,0,()=>pantiles(k,t,-2.98,2.98,H+.24,0,.42,.20,.17),{ry:e});k.rod(t,[-.08,H+.32,0],[5.88,H+.32,0],.075,.075,9);for(const x of [-.08,5.88])k.rod(t,[x,H+.32,0],[x+(x<0?-.14:.14),H+.52,0],.075,.02,8)
}
export const limeWall=(g:G)=>{
 // Vejer: forty coats of lime, a barred window, pots that hang from nails.
 const {k,l,d,r}=g,w=M('plaster',0xffffff,{wear:.28,rough:.95}),b=M('plaster',0xe0cfa8,{wear:.9,rough:.95}),ir=iron(0x23282a),t=M('clay',0xbd6b41,{wear:.55,rough:.85}),H=3.25;k.skin(w,20,4,(u,v)=>[5.6*u,H*v+.05*sin(u*9)*v,.20+.02*sin(u*13+v*5)],{t:.002,back:false,scale:[5.6,H]});k.box(w,2.8,H/2,.0,5.6,H,.38,{b:.05});k.box(b,2.8,.22,.02,5.62,.44,.42,{b:.02})
 for(const e of [0,PI])k.in(2.8,0,.02,()=>pantiles(k,t,-2.86,2.86,H+.20,0,.36,.14,.15),{ry:e});k.rod(t,[-.06,H+.26,.02],[5.66,H+.26,.02],.07,.07,8)
 k.box(M('glaze',0x1d2a30,{rough:.15,wear:0}),1.45,1.95,.205,.66,.86,.02,{b:0});for(let i=0;i<5;i++)k.rod(ir,[1.15+i*.15,1.46,.33],[1.15+i*.15,2.44,.33],.009,.009,5);for(const y of [1.52,1.95,2.38])k.box(ir,1.45,y,.33,.74,.02,.012);for(const s of [-1,1])for(const y of [1.52,2.38])k.rod(ir,[1.45+s*.36,y,.20],[1.45+s*.36,y,.33],.008,.008,4)
 for(const [x,y] of [[.42,2.35],[.62,1.55],[2.35,2.55],[2.62,1.85],[2.30,1.30],[3.4,2.30]] as const){k.in(x,y,.36,()=>{pot(k,t,0,0,.12,.17);k.bar(ir,arc(0,.10,.125,.02,0,2*PI,12).slice(0,-1),0,.01,.01,true)});l.dome('geranium',[x,y+.24,.36],[.19,.15,.17],22,.15,{from:-.5,shade:.45});if(r()<.85)l.dome('geraniums',[x,y+.28,.37],[.20,.16,.18],20,.13,{from:-.4,bloom:true,tints:d[x>2.4?1:0],shade:.65})}
}
// An old stem so close that one could touch it, and a branch over the way.
export type Stem='olive'|'pine'|'palm'|'gum'
export const stem=(kind:Stem)=>(g:G)=>{
 const {k,l,r}=g
 if(kind==='palm'){const m=M('bark',0x9a7a56,{wear:.1}),n=15;for(let i=0;i<n;i++){const y=i*.38,x=.10*(y/5)**2;k.turn(m,[[.24,0],[.30,.06],[.265,.30],[.22,.40]],x,y,0,{n:14,ry:i*.7});for(let j=0;j<7;j++){const a=j*.9+i*.45;k.box(m,x+.27*cos(a),y+.17,.27*sin(a),.10,.17,.05,{ry:-a+PI/2,rx:-.35,b:.01})}}fronds(g,.12,n*.38+.05,0,2.3,17);return}
 // An old olive is three stems that grew into one, with holes between them.
 if(kind==='olive'){const m=M('bark',0xa59a86,{wear:.2});for(let i=0;i<4;i++){const a=i*1.65,o=(t:number,q:number,y:number):P3=>[q*cos(a+t)-.10*y,y,q*sin(a+t)];limb(k,m,[o(0,.30,0),o(.5,.20,.42),o(1.1,.17,.95),o(1.6,.22,1.45),o(1.9,.36,2.05)],.20,.09,9,{roots:.55,dark:.2})}for(const [y,a] of [[.55,1.0],[1.15,2.6]] as const)k.ball(M('bark',0x4a4036,{wear:0}),.22*cos(a)-.1*y,y,.22*sin(a),[.07,.13,.07],8);grow(g,[-.16,1.2,0],2.35,1.75,{kind:'olive',stems:3,flat:.62,size:.9});return}
 const m=M('bark',{pine:0x86634e,gum:0xc9bda8}[kind],{wear:.05}),R={pine:.30,gum:.34}[kind]
 const p:P3[]=kind==='pine'?[[0,0,0],[-.05,1.2,0],[-.16,2.6,.02],[-.34,4.0,.04],[-.6,5.6,.05]]:[[0,0,0],[.04,1.0,0],[-.05,2.2,.03],[-.32,3.5,.0],[-.62,4.9,-.05]]
 limb(k,m,p,R,R*.42,14,{roots:.5,dark:.25})
 // Its roof is above the picture for whoever stands beside it, and in the sky for whoever comes up the lane.
 if(kind==='pine'){for(const [y,a] of [[2.9,2.6],[3.6,3.5]] as const)k.rod(m,[-.2,y,0],[-.2+.5*cos(a),y+.12,.4*sin(a)],.05,.02,6);stonePine(g,4.3,2.9,[-.6,5.5,.05])}
 // Long strips of old bark hang where the new one has pushed them off, and lie at the foot.
 if(kind==='gum'){const b=M('bark',0x8f7256,{wear:0});for(let i=0;i<9;i++){const a=.4+i*2.4,y=1.5+.32*(i%6),n=.6+.12*(i%4),q=R*(1-.11*y);limb(k,b,[[q*cos(a)-.02*y,y,q*sin(a)],[(q+.03)*cos(a+.05)-.02*y,y-n*.5,(q+.03)*sin(a+.05)],[(q+.10)*cos(a+.02),y-n,(q+.10)*sin(a+.02)]],.022,.006,4)}for(let i=0;i<7;i++){const a=i*2.4,q=.55+.12*(i%4);limb(k,b,[[q*cos(a),.02,q*sin(a)],[q*cos(a+.35),.035,q*sin(a+.35)],[q*1.15*cos(a+.7),.018,q*1.15*sin(a+.7)]],.020,.008,4)}for(let i=0;i<34;i++){const t=(i*.618)%1,a=i*2.4,q=.25+.7*r();l.twig('oliveT',-1.0-1.5*t+q*cos(a)*.5,4.95+.35*t-.15*r(),q*sin(a),[cos(a)*.3,-1,sin(a)*.3],1.2+.5*r(),i,{sag:.1})}k.rod(m,[-.42,3.9,0],[-2.3,4.75,-.1],.10,.03,8)}
}
// Loose ends of a rope over a post, a bucket on its side.
export const tipped=(c:number)=>({k}:G)=>k.in(0,.155,0,()=>k.turn(painted(c,{rough:.35,wear:.7}),[[0,0],[.115,0],[.118,.012],[.150,.29],[.158,.295],[.158,.31],[.146,.31],[.142,.24],[.11,.02],[0,.02]],0,-.15,0,{n:20}),{rz:PI/2-.12})
export const ropeOver=({k}:G)=>{line(k,rope,curve([[0,1.42,.17],[-.03,1.30,.20],[.02,.8,.19],[-.02,.25,.18],[.10,.03,.26],[.42,.025,.36],[.66,.025,.20],[.52,.026,.02]],6),.014,6);for(let i=0;i<3;i++)k.in(0,1.40-.03*i,0,()=>k.bar(rope,arc(0,0,.185,.185,0,2*PI,16).slice(0,-1),0,.026,0,true),{rx:PI/2+.06*i})}
export {line,curve,rope}
