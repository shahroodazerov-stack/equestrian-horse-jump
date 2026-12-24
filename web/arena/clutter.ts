// What people leave lying about in a ring they have worked in since six: a pole that was
// one too many, the wheel the course was measured with, a chair with a radio. It stands
// off every line, five to eight pieces to a ring, and never the same ones next door.
import {arc,Craft,M,painted,type P3} from './fences-craft'
import {stripes} from './fences'
import {black,cloth,rope,steel,timber,wellies,line,curve} from './gate-things'
import {pot,type G} from './planters'
import type {Prop} from './ring-props'
const {PI,sin,cos}=Math
const pail=(k:Craft,x:number,z:number,c:number,s=1)=>{k.turn(painted(c,{rough:.35,wear:.7}),[[0,.012],[.115*s,0],[.120*s,.012],[.150*s,.27*s],[.158*s,.275*s],[.158*s,.29*s],[.146*s,.29*s],[.118*s,.03],[0,.03]],x,0,z,{n:18});k.turn(M('glaze',0x59676a,{rough:.08,wear:0}),[[.140*s,.20*s],[0,.20*s]],x,0,z,{n:14});k.bar(steel,arc(0,0,.155*s,.12*s,0,PI,10).map(([u,v])=>[x+u,v*.35+.285*s] as [number,number]),z+.10*s,.006,.006)}
export const extra:Record<string,Prop>={
 // One pole too many, laid where nobody trips over it.
 pole:({k,site})=>{stripes(k,[-1.72,.055,0],[1.72,.052,.05],site)},
 poles:({k,site,r})=>{stripes(k,[-1.75,.055,-.16],[1.70,.055,-.10],site);stripes(k,[-1.60,.055,.05+.05*r()],[1.82,.055,.12],site);stripes(k,[-1.70,.15,-.06],[1.70,.055,.30],site)},
 // The course builder's wheel, on its side beside a peg.
 wheel:({k})=>{const y=painted(0xe8a01e,{wear:.5});k.in(0,.045,0,()=>{k.turn(black,[[.150,-.016],[.160,-.016],[.160,.016],[.150,.016]],0,0,0,{n:26});for(let i=0;i<5;i++)k.rod(y,[0,0,0],[.152*cos(i*1.257),0,.152*sin(i*1.257)],.006,.006,5);k.turn(y,[[.026,-.022],[.026,.022],[0,.024]],0,0,0,{n:10})},{rx:.06});k.rod(y,[0,.05,.03],[.86,.035,.42],.010,.010,6);k.rod(black,[.80,.038,.392],[.96,.032,.468],.016,.016,7);k.box(black,.20,.062,.12,.07,.05,.05,{ry:-.43})},
 // A folding chair, the radio on it, a cup under it.
 chair:({k,paint})=>{const w=timber(0xb98a56,.7),c=cloth(paint[0],.04);for(const s of [-1,1]){k.beam(w,[-.20,.01],[.22,.45],s*.21,.03,.022);k.beam(w,[.20,.01],[-.24,.86],s*.19,.03,.022)}k.skin(c,5,4,(u,v)=>[-.18+.38*u,.445-.03*sin(PI*u),(v-.5)*.38],{t:.008});k.skin(c,4,3,(u,v)=>[-.225+.02*sin(PI*u),.66+.18*v,(u-.5)*.40],{t:.008});k.in(.02,.44,.02,()=>{k.box(painted(0x2f3338,{rough:.5}),0,.075,0,.10,.13,.24,{b:.015});for(const s of [-1,1])k.turn(steel,[[.042,0],[.042,.006],[0,.008]],.051,.075,s*.065,{n:12,rz:-PI/2});k.rod(steel,[0,.14,.10],[.03,.42,.20],.003,.002,4)},{ry:.25});k.turn(painted(0xf3efe4),[[.028,0],[.038,.09],[.034,.09],[.026,.01]],.16,0,.30,{n:12})},
 pail:({k})=>{pail(k,0,0,0x31506b);k.box(M('canvas',0xe7c65a,{rough:1,wear:.3}),.22,.035,.12,.15,.07,.10,{ry:.6,b:.02})},
 pails:({k,paint})=>{pail(k,0,0,paint[0]);pail(k,.36,.10,0x23282b,.92);k.in(.05,0,.42,()=>k.in(0,.14,0,()=>k.turn(painted(0xc9402f,{wear:.7}),[[0,0],[.105,0],[.138,.25],[.146,.26],[.134,.265],[.10,.02],[0,.02]],0,-.13,0,{n:18}),{rz:PI/2-.12}),{ry:1.1})},
 // A pot that the wind took, its earth beside it.
 fallen:(g:G)=>{const {k,l,d}=g,t=M('clay',0xb9683f,{wear:.6,rough:.85});k.in(0,.115,0,()=>pot(k,t,0,0,.135,.22),{rz:PI/2-.10,ry:.4});k.skin(M('bark',0x5a4330,{rough:1,wear:0}),8,3,(u,v)=>{const a=2*PI*u,q=.02+.24*v*(1+.25*sin(a*3));return [-.30+q*cos(a),.045*(1-v)**1.5+.004,.05+q*.75*sin(a)]},{t:.001,back:false});l.dome('geranium',[-.36,.08,.06],[.17,.10,.15],16,.15,{shade:.5});l.dome('geraniums',[-.38,.10,.06],[.17,.12,.15],9,.13,{bloom:true,tints:d[0],shade:.7})},
 // A leaf rake across its heap, or a sand rake with wooden teeth.
 rake:({k,site})=>{const w=timber(0xb99a6c);k.rod(w,[-.85,.03,0],[.80,.085,.06],.014,.013,7);k.box(w,.82,.075,.06,.045,.04,.62,{b:.006});for(let i=0;i<11;i++)k.rod(site%2?steel:w,[.82,.07,-.22+i*.056],[.835,.005,-.22+i*.056],.006,.004,4)},
 // A can with a long spout beside what it is for.
 can:({k})=>{const m=M('zinc',0xa9b2b2,{metal:.55,rough:.45,wear:.6});k.turn(m,[[0,0],[.12,0],[.125,.01],[.12,.25],[.10,.29],[.04,.30]],0,0,0,{n:16});k.rod(m,[.10,.06,0],[.42,.33,0],.022,.012,7);k.turn(m,[[.012,0],[.045,.05],[.0,.056]],.42,.325,0,{n:12,rz:-.85});k.bar(m,arc(-.06,.22,.12,.15,.5,PI+.6,10),0,.012,.02)},
 // Wellingtons that somebody changed out of, and a coil of line on the grass.
 boots:({k})=>{wellies(k,0,0,0x2f4633,.3);wellies(k,.17,.05,0x2f4633,.9,true)},
 rope:({k})=>{const P:P3[]=[];for(let i=0;i<34;i++){const a=i*.62,q=.13+.010*sin(i*2.3)+.0015*i;P.push([q*cos(a),.018+.0014*i,q*sin(a)])}P.push([.34,.02,.10],[.55,.016,-.05]);line(k,rope,curve(P,2),.013,5)},
 // The steel pins and the mallet of whoever ties down the tents.
 pins:({k})=>{for(let i=0;i<4;i++)k.rod(M('rust',0x6a4a38,{rough:.9}),[-.25,.012+.012*(i%2),i*.045],[.22,.012+.010*(i%3),i*.045+.05*sin(i*2)],.010,.008,6);k.rod(timber(),[.10,.05,-.20],[.52,.03,-.38],.016,.015,7);k.box(M('oak',0x8a6a48,{wear:.9}),.08,.055,-.19,.10,.10,.17,{ry:.4,b:.012})}
}
const pick=(s:string)=>s.split(' ')
// By the row of the arena: what lies about there.
const lists=[
 'can pole fallen pail','poles rake wheel chair','rope pole boots pails','boots pails poles rake can','fallen can rope','wheel poles','rope chair pail','rake','poles chair','pail wheel pole can',
 'rake pole can boots chair','can','fallen rake poles','chair pail pole','boots pins rope poles','wheel pail pole','can chair fallen','poles pails wheel boots','pins rope pole pail rake','wheel poles chair pail',
 'chair rope pail','poles pails pins','fallen can pole pail','boots pails rope','can rake','rake pail','poles boots pail chair','rope pole','fallen can chair','pole pails wheel','fallen can poles pail','rope chair pole'
].map(pick)
export const clutter=(site:number)=>(lists[site]??lists[0]).map(n=>extra[n])
