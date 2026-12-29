// The wings of the South Grounds, each with its measure from the photos of 2017 to 2025 (arenas/real/london/venue.md): see
// london-gear.ts for where they stand. Metres; x runs outwards from the end of the poles.
import * as T from 'three'
import {arc,gilt,M,painted,type Craft,type Mat,type P2} from './fences-craft'
import {foot,line} from './london-pots'
import {coat} from './planters'
import type {Leaves} from './planters-leaves'
import {pins,plate,print,type Forms,type Wing} from './real/forms'

const {PI,sin,cos,min,max,hypot}=Math
type P3=[number,number,number]
const chalk=0xf3f1ec,ink=0x213562,pale=painted(chalk,{wear:.34}),navy=painted(ink,{wear:.2,rough:.38}),alloy=M('iron',0xaab0b8,{rough:.26,metal:.85,wear:.12}),black=painted(0x15171a,{wear:.08,rough:.46}),leafy=M('hedge',0x3b5a22,{rough:.9,wear:0}),brass=gilt({rough:.36})
const coal_=painted(0x22252a,{wear:.16,rough:.34})
export const cups=(o:Wing,c:number,H=o.H)=>{const {k,side,w,z,site}=o;k.box(painted(c,{wear:.25}),side*(w+.012),H/2,z,.05,H,.07,{b:.003});for(const b of [1,-1])k.in(side*(w+.012),H/2,z+b*.0362,()=>k.face(print(site,'strip'),0,0,0,.034,H-.04),{ry:b<0?PI:0})}
// Timbers across, with their ends cut to a slope.
export const skid=(o:Wing,u:number,c=chalk,deep=.94,wide=.075)=>{const {k,side,w,z,low}=o,m=painted(c,{wear:.45});low?k.box(m,side*(w+u),.04,z,wide,.08,deep):k.in(side*(w+u),0,z,()=>k.cut(m,[[-deep/2,0],[deep/2,0],[deep/2,.035],[deep/2-.10,.085],[-deep/2+.10,.085],[-deep/2,.035]],0,wide,{b:.004}),{ry:PI/2})}
export const both=(k:Craft,m:Mat,o:readonly P2[],z:number,d:number)=>{for(const b of [1,-1])plate(k,m,o,z+b*(d/2+.0014),b<0)}
export const rect=(x0:number,x1:number,y0:number,y1:number):P2[]=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]
// An outline drawn from the poles outwards, on either side of the fence, anticlockwise.
export const turned=(p:P2[])=>{let a=0;p.forEach((q,i)=>{const n=p[(i+1)%p.length];a+=q[0]*n[1]-n[0]*q[1]});return a<0?[...p].reverse():p}
export const out=(o:Wing,p:readonly P2[])=>turned(p.map(([u,y])=>[o.side*(o.w+u),y] as P2))
export const round=(o:Wing,u:number,y:number,R:number,n:number)=>arc(o.side*(o.w+u),y,R,R,0,2*PI-2*PI/n,n-1)
// A box that gets narrower upwards, four flat sides and a lid.
export const frustum=(k:Craft,m:Mat,x:number,z:number,a0:number,y0:number,a1:number,y1:number)=>{for(let i=0;i<4;i++)k.in(x,0,z,()=>{const s=a0-a1,h=y1-y0,l=hypot(s,h),n=[0,s/l,h/l];k.raw(m,[-a0,y0,a0,a0,y0,a0,a1,y1,a1,-a1,y1,a1],[...n,...n,...n,...n],[0,1,2,0,2,3],m.art?[m.art[0],m.art[1],m.art[2],m.art[1],m.art[2],m.art[3],m.art[0],m.art[3]]:[-a0,y0,a0,y0,a1,y1,-a1,y1])},{ry:i*PI/2})}
// The watch without its strap: brushed steel, four lugs, a crown.
function watch(k:Craft,site:number,x:number,y:number,z:number,R:number,low:boolean){
 const n=low?14:30;k.in(x,y,z,()=>{k.turn(alloy,[[R,0],[R*1.05,.02],[R*1.05,.06],[R*.98,.085],[R*.90,.080],[R*.885,.062]],0,0,0,{n,rx:PI/2});plate(k,print(site,'watch'),arc(0,0,R*.89,R*.89,0,2*PI-2*PI/n,n-1),.063,false)
  for(const [a,b] of [[-1,1],[1,1],[-1,-1],[1,-1]])k.cut(alloy,turned(([[.26,.94],[.56,.80],[.62,1.18],[.54,1.34],[.38,1.34],[.27,1.12]] as P2[]).map(([p,q])=>[a*p*R,b*q*R] as P2)),.034,.05,{b:.010});k.rod(alloy,[R*1.03,0,.036],[R*1.16,0,.036],.024,.028,low?6:12)})
}
// 2025: a white tower with a navy lid and a navy sole, and on its outer edge a black disc as wide as an arm, on every second one a watch.
function disc(o:Wing){
 const {k,side,w,z,site,low,back}=o,H=1.62,W=.60,n=low?16:36,x=side*(w+.05+W/2),on=side<0!==back
 k.box(painted(chalk,{wear:.30,rough:.36}),x,H/2+.02,z,W,H-.20,.20,{b:.006});for(const [y,h] of [[H+.02,.16],[.07,.14]])k.box(navy,x,y,z,W+.03,h,.24,{b:.006})
 for(const b of [1,-1])k.in(x,H+.02,z+b*.1215,()=>k.face(print(site,'cap'),0,0,0,W-.06,.15),{ry:b<0?PI:0})
 const R=.44,u=.05+W+.06,c=out(o,round(o,u,.86,R,n).map(([a,b])=>[side*a-w,b]));k.cut(coal_,c,z,.26,{b:.006});both(k,print(site,'disc'),out(o,round(o,u,.86,R-.02,n).map(([a,b])=>[side*a-w,b])),z,.26)
 if(on)for(const b of low?[1]:[1,-1])k.in(side*(w+u),.86,z+b*.131,()=>watch(k,site,0,0,0,.34,low),{ry:b<0?PI:0})
 for(const v of [.14,W-.04])skid(o,v,ink,1.0,.10);cups(o,chalk,1.62);pins(o,1.72)
}
// 2022: a navy board on white skids with a white ring on it, in the ring the lantern or the watch.
export function ring(o:Wing){
 const {k,side,w,z,site,low,back}=o,W=.96,H=1.58,x0=w+.05,x=side*(x0+W/2);k.box(painted(ink,{wear:.10,rough:.34}),x,H/2+.05,z,W,H-.06,.085,{b:.02});both(k,print(site,'ring'),rect(x-W/2+.016,x+W/2-.016,.10,H-.002),z,.085)
 if(side>0!==back)for(const b of low?[1]:[1,-1])k.in(x,.10+(H-.10)*.54,z+b*.043,()=>watch(k,site,0,0,0,.33,low),{ry:b<0?PI:0});for(const u of [.14,W-.03])skid(o,u);cups(o,chalk,1.60);pins(o,1.62)
}
// White board cut in at the waist, a pointed field above and one below. Navy for the tour, red and white for the league.
const waist=(name:string)=>(o:Wing)=>{
 const {k,z,site,side,w}=o,W=.84,H=1.72,p:P2[]=[[.06,.10],[.06+W,.10],[.06+W,.62],[.06+W*.86,.82],[.06+W,1.10],[.06+W,H],[.06,H],[.06,1.10],[.06+W*.14,.82],[.06,.62]],q=out(o,p);k.cut(pale,q,z,.05,{b:.004});both(k,print(site,name),q,z,.05)
 k.box(pale,side*(w+.05),H/2,z,.075,H,.075,{b:.004});k.box(pale,side*(w+.06+W),H/2,z,.06,H,.06,{b:.004});for(const u of [.05,W+.04])skid(o,u);cups(o,chalk,1.62);pins(o,1.72)
}
// An arch of box as high as the posts, clipped, small white roses in it; a bottle taller than a child stands under it.
function hedge(o:Wing){
 const {k,l,side,w,z,low,back}=o,W=1.06,H=1.86,t=.24,D=.34,a=W/2,n=low?5:11,X=side*(w+.06+a),R=a,edge=(q:number):P2[]=>[[X-R+q,.06],...arc(X,H-R,R-q,R-q,PI,0,n),[X+R-q,.06]]
 k.cut(leafy,turned([...edge(0),...edge(t).reverse()]),z,D*.94,{b:0});k.box(painted(0x2f4a26,{wear:.4}),X,.03,z,W+.10,.06,.62,{b:.006})
 // Leaves all round: along the arch, then across its face, its outside and its inside.
 const L=(H-R)*2+PI*R,on=(s:number,q:number):[number,number,number,number]=>{const d=s*L;if(d<H-R)return [X-R+q,.06+d,-1,0];if(d>L-(H-R))return [X+R-q,.06+(L-d),1,0];const g=PI-(d-(H-R))/R;return [X+(R-q)*cos(g),H-R+(R-q)*sin(g),cos(g),sin(g)]}
 coat({l},L*(2*t+2*D)*(back?.6:1),low?.13:.085,(u,v)=>{const f=v*4,i=Math.floor(f),e=f-i;if(i<2){const [x,y]=on(u,e*t);return {p:[x,y,z+(i?-1:1)*D/2],n:[0,0,i?-1:1]}}const [x,y,nx,ny]=on(u,i===2?0:t),s=i===2?1:-1;return {p:[x,y,z+(e-.5)*D],n:[nx*s,ny*s,0]}})
 if(!low)for(let i=0;i<26;i++){const [x,y]=on(l.r(),t*(.15+.7*l.r()));l.card('roses',x,y-.04,z+D/2+.03,.09,.09,{yaw:.5*(l.r()-.5),roll:6*l.r(),tint:milk,ao:.95,sway:.05,bloom:true})}
 if(!back){const g=M('glaze',0xe7bfa2,{rough:.16,wear:.05}),m=low?8:20;k.turn(g,[[0,.07],[.125,.07],[.140,.09],[.140,.62],[.118,.74],[.060,.86],[.045,.94],[.045,1.16],[.052,1.17],[.052,1.21],[.0,1.215]],X,0,z,{n:m});k.turn(painted(0xf4f0e6,{rough:.5}),[[.055,.98],[.056,1.215],[0,1.225]],X,0,z,{n:m});k.in(X,.42,z,()=>k.turn(painted(0xf2ece0,{wear:0}),[[.1415,-.13],[.1415,.13]],0,0,0,{n:m}))}
 k.box(leafy,side*(w+.03),.82,z,.05,1.64,.07,{b:0});cups(o,chalk,1.62);pins(o,1.64)
}
const milk=new T.Color(1.1,1.08,1.0)
const box_=(k:Craft,site:number,w:number,F:number,l:Leaves)=>{const h=min(F-.03,.42),W=w-.02,top=min(h+.02,F-(k.low?.16:.10));k.box(leafy,0,h/2+.02,0,2*W,h,.28,{b:0});for(const b of [1,-1])k.in(0,h/2+.02,b*.156,()=>k.face(print(site,'hedge'),0,0,0,min(2*W,2.2),min(h*.8,.30)),{ry:b<0?PI:0});coat({l},2*W*(h*2+.28)*.62,k.low?.13:.085,(u,v)=>{const x=(u-.5)*2*W;if(v<.4)return {p:[x,top,(v/.4-.5)*.28],n:[0,1,0]};const s=v<.7?1:-1,e=(v-(v<.7?.4:.7))/.3;const side=Math.abs(x)>1.08||e>.86;return {p:[side?x:(x<0?-1:1)*(1.08+(W-1.08)*Math.abs(u-.5)*2),.02+(top-.02)*e,s*.14],n:[0,0,s]}})}
// Turquoise laths laid on each other, wide at the foot and at the head and narrow between.
function ribs(o:Wing){
 const {k,side,w,z,low}=o,n=low?9:22,H=1.74,m=painted(0x6fc0c4,{wear:.30,rough:.46}),dark=painted(0x4d9ca3,{wear:.2});for(let i=0;i<n;i++){const t=(i+.5)/n,a=.44+.30*Math.abs(t*2-1.05)**2.2+(i%2?.0:.03),d=.34+.12*Math.abs(t*2-1.05)**2;k.box(i%2?dark:m,side*(w+.05+.37),.03+H*t,z,a+(i%2?-.03:.02),H/n*(i%2?.96:1.0),d+(i%2?-.03:.02),{b:low?0:.006})}
 k.box(m,side*(w+.42),H+.05,z,.80,.05,.50,{b:.008});skid(o,.18,0x6fc0c4,.9,.10);skid(o,.66,0x6fc0c4,.9,.10);cups(o,0x6fc0c4,1.62);pins(o,1.78)
}
// Two pale blue slabs, one a step behind the other.
function slab(o:Wing){
 const {k,side,w,z,site,back,low}=o,m=painted(0xc9dfe8,{wear:.30,rough:.40});for(const i of back||low?[0]:[0,1]){const x=side*(w+.36+i*.66),Z=z-.20*i,H=1.66-.12*i;k.box(m,x,H/2+.02,Z,.58,H,.20,{b:.008});both(k,print(site,'slab'),rect(x-.28,x+.28,.04,H+.01),Z,.20);k.box(m,x,.03,Z,.50,.06,.56,{b:.006})}cups(o,chalk,1.62);pins(o,1.68)
}
// A post of dark red with a square head, a white frame hung on it, the firm on the head of the frame.
function farrier(o:Wing){
 const {k,side,w,z,site,low}=o,red=painted(0x86202c,{wear:.26,rough:.40}),s=(u:number)=>side*(w+u);k.box(red,s(.07),.90,z,.14,1.80,.16,{b:.006});k.box(red,s(.17),1.72,z,.36,.16,.17,{b:.006});k.box(pale,s(.36),1.40,z,.42,.52,.13,{b:.006});for(const b of [1,-1])k.in(s(.36),1.41,z+b*.0665,()=>k.face(print(site,'sign'),0,0,0,.40,.25),{ry:b<0?PI:0})
 k.box(pale,s(.48),.60,z,.18,1.12,.13,{b:.006});k.box(pale,s(.36),.06,z,.42,.10,.13,{b:.004});skid(o,.08,0x86202c,.98,.11);skid(o,.50,chalk,.98,.10);if(!low)for(const y of [.2,.5,.8,1.1])k.box(black,s(.145),y,z,.01,.03,.05,{b:0});cups(o,0x86202c,1.62);pins(o,1.80)
}
const arch=(k:Craft,site:number,w:number,F:number)=>{const W=w-.02,h=max(.24,F-.02),y=h*.55,n=k.low?5:12,p:P2[]=[[-W,.05],[W,.05],[W,y],[W*.44,y],...arc(0,y,W*.44,h-y,0,PI,n).slice(1,-1),[-W*.44,y],[-W,y]];k.cut(painted(0x86202c,{wear:.24,rough:.4}),p,0,.06,{b:.005});both(k,print(site,'arch'),p,0,.06);for(const s of [-.7,.7])k.box(black,s*W,.03,0,.06,.05,.34,{b:.004})}
// Black cabs stacked on a black post, the second one pushed out by half a cab. Sawn out of board round their roofs and mirrors.
const outline:P2[]=[[-.42,0],[.42,0],[.46,.10],[.50,.30],[.52,.42],[.42,.55],[.54,.60],[.53,.68],[.40,.66],[.36,.70],[.29,.92],[.17,.93],[.15,1],[-.15,1],[-.17,.93],[-.29,.92],[-.36,.70],[-.40,.66],[-.53,.68],[-.54,.60],[-.42,.55],[-.52,.42],[-.50,.30],[-.46,.10]]
function cabs(o:Wing){
 const {k,side,w,z,site,low}=o,S=.64,h=.60;k.box(black,side*(w+.04),.92,z,.08,1.84,.09,{b:.004});k.box(black,side*(w+.62),.62,z-.03,.05,1.24,.04,{b:.003})
 for(const [i,[u,y]] of ([[.46,1.24],[.62,.64],[.44,.04]] as const).entries()){const p=turned(outline.map(([a,b])=>[side*(w+u)+a*S,y+b*h] as P2)),Z=z+.055+(i%2?.03:0);k.cut(black,p,Z,.022,{b:0});both(k,print(site,'cab'),p,Z,.022);if(!low)k.box(black,side*(w+u*.5),y+h*.4,z+.02,u,.05,.04,{b:0})}
 skid(o,.04,0x15171a,.96,.09);skid(o,.62,0x15171a,.80,.08);cups(o,0x15171a,1.74);pins(o,1.84)
}
// The red kiosk, a hand smaller than the one at the corner of the street: glazing bars all round, a domed lid, the word on every side.
function kiosk(o:Wing){
 const {k,side,w,z,site,low}=o,S=.72,H=1.62,x=side*(w+.05+S/2),m=painted(0xc3201f,{wear:.30,rough:.36}),a=S/2;k.box(m,x,.06,z,S+.02,.12,S+.02,{b:.006});k.box(m,x,H-.02,z,S+.02,.26,S+.02,{b:.008});k.box(painted(0x8f1716,{wear:.3}),x,.80,z,.16,1.50,.16,{b:0})
 for(const s of [-1,1])for(const t of [-1,1])k.box(m,x+s*(a-.045),.82,z+t*(a-.045),.09,1.44,.09,{b:.004})
 // The lid: a shallow vault that is the same from all four sides.
 const n=low?3:8;k.skin(m,n,n,(u,v)=>{const p=2*u-1,q=1-2*v;return [x+p*(a+.01),H+.11+.13*sqrt_((1-p*p*.98)*(1-q*q*.98)),z-q*(a+.01)]},{back:false})
 for(let i=0;i<4;i++)k.in(x,0,z,()=>{k.in(0,H-.02,a+.012,()=>k.face(print(site,'tel'),0,0,0,.50,.10));if(low){for(const y of [.4,.8,1.2])k.box(m,0,y,a-.03,S-.16,.03,.03,{b:0});for(const u of [-.12,.12])k.box(m,u,.80,a-.03,.03,1.38,.03,{b:0})}else{for(let j=1;j<8;j++)k.box(m,0,.12+j*1.38/8,a-.03,S-.16,.024,.03,{b:0});for(const u of [-.20,.20])k.box(m,u,.80,a-.03,.024,1.38,.034,{b:0});k.box(m,0,.20,a-.03,S-.16,.16,.028,{b:0})}},{ry:i*PI/2})
 cups(o,0xc3201f,1.60);pins(o,H+.20)
}
const sqrt_=(v:number)=>Math.sqrt(max(0,v))
// The box of the sentry: grey-blue weatherboard, a gable with a gilt line, an arch, and in it the guardsman painted on the back wall.
function sentry(o:Wing){
 const {k,side,w,z,site,low}=o,S=.78,D=.62,H=1.52,x=side*(w+.05+S/2),a=S/2,m=painted(0x66788a,{wear:.30,rough:.52}),dark=painted(0x516274,{wear:.2}),n=low?5:12,R=.25
 const front=turned([[x-a,.10],[x+a,.10],[x+a,H],[x,H+.42],[x-a,H]]),hole=turned([[x-R,.16],[x+R,.16],...arc(x,H-.36,R,R,0,PI,n)]);for(const s of [1,-1]){k.cut(m,front,z+s*(D/2-.02),.04,{b:0,holes:[hole]});k.bar(brass,[[x-a+.09,H-.02],[x,H+.31],[x+a-.09,H-.02],[x-a+.09,H-.02]],z+s*(D/2+.002),.014,.006)
  k.in(x,0,z,()=>plate(k,print(site,'guard'),turned([[-R-.05,.14],[R+.05,.14],...arc(0,H-.36,R+.05,R+.05,0,PI,n)]),.03,false),{ry:s<0?PI:0})}
 for(const s of [-1,1])for(let i=0,q=low?4:11;i<q;i++){const h=(H-.10)/q;k.box(i%2?dark:m,x+s*(a-.012),.10+h*(i+.5),z,.030,h*.96,D-.06,{b:0,rz:-s*.09})}
 for(const s of [-1,1]){const l=hypot(a+.06,.42);k.in(x+s*(a+.03)/2,H+.225,z,()=>k.box(dark,0,0,0,l,.035,D+.10,{b:.004}),{rz:-s*Math.atan2(.42,a+.0)})}
 k.box(dark,x,.05,z,S+.10,.10,D+.10,{b:.008});for(const u of [.12,S-.02])skid(o,u,0x516274,1.05,.10);cups(o,0x66788a,1.60);pins(o,1.64)
}
// Guardsmen of plaster as tall as a man, on a round foot, blue posts beside them.
function guard(o:Wing){
 const {k,l,side,w,z,low}=o,x=side*(w+.52),red=painted(0xc02430,{rough:.62,wear:.05}),coal=M('canvas',0x15161b,{rough:.8,wear:0}),skin_=painted(0xd2a189,{rough:.6,wear:0}),n=low?7:14,white=painted(0xefece4,{wear:0}),blue=painted(0x243f9c,{wear:.24})
 k.box(blue,side*(w+.05),.92,z,.09,1.84,.09,{b:.005});skid(o,.05,0x243f9c,.98,.10);k.turn(black,[[.34,0],[.34,.05],[.30,.06],[0,.06]],x,0,z,{n:low?10:24})
 k.in(x,0,z,()=>{for(const s of [-1,1]){k.rod(coal,[s*.095,.12,0],[s*.105,.86,0],.062,.095,n);k.ball(black,s*.10,.115,.05,[.055,.05,.12],n);k.rod(red,[s*.215,1.42,0],[s*.285,1.15,.02],.062,.050,n);k.rod(red,[s*.285,1.15,.02],[s*.245,.93,.10],.050,.040,n);k.ball(white,s*.243,.89,.115,.046,n);k.ball(red,s*.20,1.43,0,.070,n);k.box(brass,s*.20,1.485,0,.11,.012,.07,{b:0})}
  k.turn(red,[[0,.80],[.235,.80],[.205,.98],[.180,1.10],[.205,1.28],[.215,1.40],[.13,1.49],[.062,1.52]],0,0,0,{n:low?9:20,s:[1,1,.70]});k.turn(white,[[.186,1.065],[.190,1.075],[.190,1.125],[.186,1.135]],0,0,0,{n:low?9:20,s:[1.02,1,.73]});k.turn(navy,[[.066,1.50],[.070,1.565],[.0,1.57]],0,0,0,{n})
  k.box(white,0,1.31,.150,.012,.36,.006,{b:0});for(let i=0;i<(low?0:7);i++)k.ball(brass,0,1.17+i*.045,.152-.0*i,.011,5);k.box(brass,0,1.10,.142,.06,.055,.012,{b:0});if(!low)for(let i=0;i<4;i++)for(const s of [-1,1])k.box(white,s*.075,1.20+i*.065,.146-.012*Math.abs(s),.09,.010,.004,{b:0,ry:s*.25})
  k.ball(skin_,0,1.645,.005,[.078,.105,.090],n);k.ball(skin_,0,1.64,.094,[.014,.022,.018],5);k.turn(M('hedge',0x0a0a0b,{rough:1,wear:0}),[[.105,1.70],[.150,1.76],[.165,1.90],[.140,2.02],[.075,2.08],[0,2.095]],0,0,-.005,{n:low?8:18});k.bar(brass,arc(0,1.70,.082,.115,PI,2*PI,low?4:9),.075,.010,.010)
 },{ry:side*-.18+.1*sin(z*3+w)})
 if(!low)for(let i=0;i<70;i++){const a=i*2.39996,t=(i+.5)/70,y=1.70+.40*t,R=.155*sqrt_(1-((t-.45)/.62)**2);l.twig('firS',x+R*cos(a),y,z+R*sin(a),[cos(a)*.6,.5-1.0*(1-t),sin(a)*.6],.14,i,{tint:soot,ao:.8,sway:.02})}
 cups(o,0x243f9c,1.70);pins(o,1.84)
}
const soot=new T.Color(.05,.05,.055)
// The clock tower, more than twice as high as the fence: printed board round a frame, the roof of grey board. On the other side the lamp
// of the bridge, cast iron in green, and between them the bridge itself.
function tower(o:Wing){
 const {k,side,w,z,site,low,back}=o,green=painted(0x2b483d,{wear:.30,rough:.42}),gold=brass
 if(side>0){
  // Four metres of it: the shaft no higher than the fence, the dial a metre across, then the roof in two steps.
  const a=back?.40:.50,x=side*(w+.10+a),stone=painted(0xb4a688,{wear:.1,rough:.75}),q=print(site,'shaft'),d=print(site,'clock'),tile=print(site,'tiles'),open=print(site,'louvre'),S=a/.50,Y=(y:number)=>y*S
  k.box(stone,x,Y(.05),z,2*a+.10,Y(.10),2*a+.10,{b:.006});frustum(k,q,x,z,a,Y(.10),a*.985,Y(1.52));k.box(stone,x,Y(1.545),z,2*a+.11,Y(.055),2*a+.11,{b:.008});const y0=Y(1.57),y1=y0+2.04*a;frustum(k,d,x,z,a*1.03,y0,a*1.03,y1)
  k.box(stone,x,y1+Y(.025),z,2*a*1.13,Y(.055),2*a*1.13,{b:.008});frustum(k,open,x,z,a*.99,y1+Y(.05),a*.99,y1+Y(.20));k.box(stone,x,y1+Y(.215),z,2*a*1.09,Y(.03),2*a*1.09,{b:0});const c=y1+Y(.23)
  for(const s of [-1,1])for(const t of [-1,1])k.turn(stone,[[.040*S,0],[.040*S,.17*S],[.055*S,.18*S],[.0,.36*S]],x+s*a*1.03,y1+Y(.05),z+t*a*1.03,{n:4,ry:PI/4});frustum(k,tile,x,z,a*.96,c,a*.52,c+Y(.50))
  k.box(stone,x,c+Y(.515),z,a*1.14,Y(.03),a*1.14,{b:0});frustum(k,open,x,z,a*.47,c+Y(.53),a*.47,c+Y(.69));k.box(gold,x,c+Y(.705),z,a*1.08,Y(.025),a*1.08,{b:0});frustum(k,tile,x,z,a*.50,c+Y(.715),.015,c+Y(1.42))
  k.rod(gold,[x,c+Y(1.40),z],[x,c+Y(1.62),z],.011,.004,5);k.ball(gold,x,c+Y(1.46),z,.028*S,low?5:9);if(!low)for(const s of [-1,1])for(const t of [-1,1])k.turn(gold,[[.014,0],[.014,.08],[0,.17]],x+s*a*.50,c+Y(.71),z+t*a*.50,{n:4})
 }else{
  const x=side*(w+.42),n=low?8:16;k.box(green,side*(w+.05),.86,z,.10,1.72,.12,{b:.006});k.turn(green,[[.24,0],[.24,.06],[.17,.12],[.15,.40],[.19,.46],[.10,.56],[.075,1.0],[.10,1.06],[.07,1.12],[.055,1.34],[.09,1.40],[.05,1.46]],x,0,z,{n});k.turn(gold,[[.105,1.045],[.108,1.06],[.105,1.075]],x,0,z,{n})
  const lamp_=M('glaze',0xb9b7a4,{rough:.22});for(const [u,y] of [[0,1.52],[-.24,1.30],[.24,1.30]] as const){if(u)k.bar(green,arc(x+u/2,y+.02,Math.abs(u)/2,.12,PI,2*PI,low?4:9),z,.03,.03);k.turn(lamp_,[[.045,0],[.085,.17],[.0,.175]],x+u,y,z,{n:6});k.turn(green,[[.10,.17],[.07,.23],[.03,.26],[.02,.32],[0,.36]],x+u,y,z,{n:6})}
  skid(o,.05,0x2b483d,.96,.11)
 }
 cups(o,side>0?0xc9bd9e:0x2b483d,1.64);pins(o,1.72)
}
// The bridge: a flat arch of cast iron, a parapet of quatrefoils along it, ribs that fill the corners.
const bridge=(k:Craft,_s:number,w:number,F:number)=>{const m=painted(0x6f9478,{wear:.30,rough:.46}),W=w-.02,h=F-.02,n=k.low?7:20,rise_=h-.26,p:P2[]=[[-W,.02],...arc(0,.02,W-.10,rise_,PI,0,n),[W,.02],[W,h-.03],[-W,h-.03]],holes:P2[][]=[],N=k.low?9:21
 for(let i=0;i<N;i++){const x=((i+.5)/N*2-1)*(W-.05);holes.push(k.low?arc(x,h-.125,.052,.052,0,2*PI-1.3,4):Array.from({length:16},(_,j)=>{const a=j/16*2*PI,r=.036+.020*Math.abs(cos(a*2));return [x+r*cos(a),h-.125+r*sin(a)] as P2}))}
 if(!k.low)for(const s of [-1,1])for(let i=0;i<4;i++){const x=s*(W-.07-.155*i),y=.02+rise_*sqrt_(1-(x/(W-.10))**2),t=h-.23;if(t-y<.07)continue;const e=min(.055,(t-y)*.42);holes.push(Array.from({length:10},(_,j)=>{const a=j/10*2*PI;return [x+e*cos(a),y+(t-y)/2+.01+min(.12,(t-y)*.40)*sin(a)] as P2}))}
 k.cut(m,turned(p),0,.05,{b:0,holes});k.box(m,0,h-.012,0,2*W,.036,.10,{b:.005});k.box(m,0,h-.215,0,2*W,.022,.075,{b:0});if(!k.low)k.bar(m,arc(0,.02,W-.085,rise_+.015,PI,0,n),0,.028,.078)}
// A rose of the county of Lancaster, sawn along its petals, a pale one below it.
function rose(o:Wing){
 const {k,side,w,z,site,low}=o,W=.92,H=1.70,n=low?1:2,cx=.05+W*.55,lob=(x:number,y:number,R:number,a0:number,a1:number,m:number)=>Array.from({length:m*n+1},(_,i)=>{const a=a0+(a1-a0)*i/(m*n),q=R*(.94+.06*Math.abs(sin(a*3.5)));return [x+q*cos(a),y+q*sin(a)] as P2}),Y=(t:number)=>.10+(H-.10)*(1-t)
 const p:P2[]=[[.05,Y(1)],[.05+W*.30,Y(1)],[.05+W*.42,Y(.93)],...lob(.05+W*.62,Y(.70),W*.33,-2.0,1.25,5),...lob(cx,Y(.245),W*.44,-.9,PI*.98,8),[.05,Y(.36)]],q=out(o,p);k.cut(pale,q,z,.04,{b:.003});both(k,print(site,'rose'),q,z,.04);k.box(pale,side*(w+.05),H/2+.02,z,.075,H,.075,{b:.004});k.box(pale,side*(w+.66),.24,z-.02,.05,.48,.04,{b:0});skid(o,.05);skid(o,.66);cups(o,chalk,1.62);pins(o,1.72)
}
// White fretwork: a hexagon over a hexagon between two posts. A ball of bay on a stem stands beside most of them.
function fret(o:Wing){
 const {k,side,w,z}=o,W=.44,H=1.68,s=(u:number)=>side*(w+.05+u),b=(a:number,y:number,c:number,d:number)=>k.beam(pale,[s(a),y],[s(c),d],z,.055,.045,.003);for(const u of [0,W])k.box(pale,s(u),H/2,z,.075,H,.075,{b:.004});for(const y of [.14,H-.06])k.box(pale,s(W/2),y,z,W,.08,.05,{b:.003})
 for(const y of [.55,1.18]){const h=.24,a=.13;b(W/2,y+h,W/2+a,y+h*.45);b(W/2+a,y+h*.45,W/2+a,y-h*.45);b(W/2+a,y-h*.45,W/2,y-h);b(W/2,y-h,W/2-a,y-h*.45);b(W/2-a,y-h*.45,W/2-a,y+h*.45);b(W/2-a,y+h*.45,W/2,y+h);for(const e of [-1,1])b(W/2+e*a,y,W/2+e*W/2,y)}b(W/2,.79,W/2,.94);b(W/2,1.42,W/2,H-.08);b(W/2,.18,W/2,.31)
 for(const u of [0,W])skid(o,.05+u);cups(o,chalk,1.64);pins(o,1.70)
}
// Turquoise board with a round head and lozenges sawn out of it, between two white posts.
function lattice(o:Wing){
 const {k,side,w,z,low}=o,W=.34,H=1.70,n=low?5:12,x=side*(w+.06+.04+W/2),m=painted(0x3fb9bd,{wear:.18,rough:.42}),holes:P2[][]=[],c=low?2:3,r=low?6:13;for(let j=0;j<r;j++)for(let i=0;i<c;i++){const X=x-W/2+.045+(W-.09)*(i+.5+(j%2?.5:0))/c,y=.16+j*(H-.30)/r;if(X>x+W/2-.05||y>H-.12)continue;const a=(W-.09)/c*.36,b=(H-.30)/r*.72;holes.push([[X-a,y],[X,y-b],[X+a,y],[X,y+b]])}
 k.cut(m,turned([[x-W/2,.06],[x+W/2,.06],...arc(x,H-.10,W/2,.17,0,PI,n)]),z,.03,{b:0,holes});for(const u of [.06,.10+W+.02])k.box(pale,side*(w+u),.82,z,.075,1.64,.075,{b:.004});for(const u of [.06,.12+W])skid(o,u);cups(o,chalk,1.62);pins(o,1.64)
}
// Navy board in the shape of a horse that looks outwards over the ring, white along its cut.
const mane:P2[]=[[0,.06],[.52,.06],[.50,.40],[.56,.66],[.64,.86],[.62,1.06],[.70,1.12],[.80,1.10],[.90,1.14],[.93,1.24],[.88,1.34],[.74,1.45],[.62,1.60],[.52,1.70],[.44,1.80],[.40,1.71],[.30,1.72],[.16,1.66],[.05,1.52],[0,1.30]]
function heads(o:Wing){
 const {k,z,site}=o,p=out(o,mane.map(([u,y])=>[.05+u,y] as P2)),q=out(o,mane.map(([u,y])=>[.05+.45+(u-.45)*.95,.06+(y-.06)*.975+.012] as P2));k.cut(pale,p,z,.05,{b:.003});both(k,print(site,'head'),q,z,.05);for(const u of [.10,.50])skid(o,u,ink);cups(o,chalk,1.62);pins(o,1.64)
}
const wave=(k:Craft,site:number,w:number,F:number)=>{const W=w-.03,h=min(F-.02,.36),n=k.low?6:16,p:P2[]=[];for(let i=0;i<=n;i++){const u=-1+2*i/n;p.push([u*W,h*(.42-.20*cos(u*PI*2))])}for(let i=n;i>=0;i--){const u=-1+2*i/n;p.push([u*W,h*(.80+.18*cos(u*PI*3))])}const q=turned(p);k.cut(navy,q,0,.05,{b:.004});k.in(0,h*.62,0,()=>{for(const b of [1,-1])k.in(0,0,b*.027,()=>k.face(print(site,'cap'),0,0,0,.62,h*.44),{ry:b<0?PI:0})});for(const s of [-1,1])k.box(navy,s*W*.72,.06,0,.06,.12,.34,{b:.004})}
// A horn as tall as a man, ivory over gold, that stands on its root and bends away from the poles and back.
function horns(o:Wing){
 const {k,side,w,z,low}=o,ivory=painted(0xefe6cf,{wear:.16,rough:.34}),gold=painted(0xc79a3f,{wear:.2,rough:.34}),n=low?7:20,m=low?6:14,at=(t:number):P2=>[side*(w+.30+.62*sin(t*PI*.86)*(1-.12*t)),.14+1.56*t**.92];k.box(black,side*(w+.05),.86,z,.09,1.72,.10,{b:.005})
 for(const [mat,u0,u1] of [[ivory,0,.72],[gold,.72,1]] as const)k.skin(mat,max(3,Math.round(m*(u1-u0))),n,(u,v)=>{const a=(u0+(u1-u0)*u)*2*PI+.6,c=at(v),d=at(min(1,v+.01)),e=at(max(0,v-.01)),x=d[0]-e[0],y=d[1]-e[1],l=hypot(x,y)||1,R=.155*(1-v)**.62+.006,q=side<0?-a:a;return [c[0]-y/l*R*cos(q),c[1]+x/l*R*cos(q),z+R*.86*sin(q)]},{back:true})
 k.turn(gold,[[.24,0],[.24,.05],[.19,.10],[.17,.16],[0,.17]],side*(w+.32),0,z,{n:low?8:20});k.box(black,side*(w+.30),.03,z,.62,.06,.14,{b:.004});skid(o,.05,0x15171a,.96,.09);skid(o,.56,0x15171a,.8,.09);cups(o,0x15171a,1.62);pins(o,1.72)
}
// Red scrolls of flat iron that climb down from the head of the post to a foot with white half rings.
function scrolls(o:Wing){
 const {k,side,w,z,low}=o,m=painted(0xc51f22,{wear:.24,rough:.38}),s=(u:number)=>side*(w+u),n=low?9:26;const curl=(u:number,y:number,R:number,a0:number,turns:number,wide:number)=>{const p:P2[]=[];for(let i=0;i<=n;i++){const t=i/n,a=a0+turns*2*PI*t,r=R*(1-.86*t);p.push([s(u+r*cos(a)),y+r*sin(a)])}k.bar(m,p,z,wide,.045)}
 k.box(m,s(.05),.90,z,.10,1.80,.10,{b:.006});curl(.34,1.50,.26,-1.2,1.5,.045);curl(.34,1.02,.20,2.0,-1.35,.040);curl(.54,.86,.16,-2.4,1.3,.036);k.bar(m,Array.from({length:n+1},(_,i)=>{const t=i/n;return [s(.10+.78*t*t),1.74-1.14*t+.10*sin(t*PI*2)] as P2}),z,.055,.05);k.bar(m,[[s(.10),1.24],[s(.18),1.10],[s(.14),.92]],z,.04,.045)
 // The board at the foot.
 k.cut(m,out(o,[[.10,.06],[.92,.06],[.88,.34],[.70,.56],[.46,.66],[.10,.68]]),z,.06,{b:.004});for(const [R,q] of [[.27,.045],[.17,.040],[.08,.036]] as const)for(const b of [1,-1])k.bar(pale,arc(s(.44),.10,R,R,0,PI,low?6:16),z+b*.033,q,.006)
 k.box(m,s(.52),.04,z,1.0,.08,.10,{b:.004});skid(o,.05,0xc51f22,.96,.10);skid(o,.86,0xc51f22,.8,.10);cups(o,0xc51f22,1.70);pins(o,1.80)
}
// A thick rope of resin that somebody has knotted and marbled by hand, standing on a brick of the same.
function twist(o:Wing){
 const {k,side,w,z,site,low}=o,m=print(site,'marble'),n=low?14:44,c=low?6:12,at=(t:number):P3=>{const a=t*4.6*PI;return [side*(w+.40+.21*sin(a)*(1-.15*t)-.10*t),.16+1.46*t+.075*sin(a*2+.5),z+.115*cos(a)]}
 k.skin(m,c,n,(u,v)=>{const p=at(v),d=at(min(1,v+.006)),e=at(max(0,v-.006)),x=d[0]-e[0],y=d[1]-e[1],q=d[2]-e[2],l=hypot(x,y,q)||1,T_:P3=[x/l,y/l,q/l],A:P3=[T_[1],-T_[0],0],al=hypot(...A)||1;A[0]/=al;A[1]/=al;const B:P3=[T_[1]*A[2]-T_[2]*A[1],T_[2]*A[0]-T_[0]*A[2],T_[0]*A[1]-T_[1]*A[0]],g=u*2*PI,R=.090*(1+.28*sin(v*17+1))*(v>.97?.75:1);return [p[0]+R*(A[0]*cos(g)+B[0]*sin(g)),p[1]+R*(A[1]*cos(g)+B[1]*sin(g)),p[2]+R*(A[2]*cos(g)+B[2]*sin(g))]},{back:true,uv:(u,v)=>[Math.abs((v*2.7)%2-1),Math.abs(u*2-1)]})
 k.ball(painted(0xe2701f,{rough:.36}),...at(1),[.09,.075,.09],low?6:12);for(const [u,y,W,h,d] of [[.40,.08,.62,.16,.40],[.36,.20,.40,.10,.28]])k.in(side*(w+u),y,z,()=>{k.box(painted(0xe08a2c,{wear:.2}),0,0,0,W,h,d,{b:.012});for(const b of [1,-1])k.in(0,0,b*(d/2+.0015),()=>k.face(m,0,0,0,W-.03,h-.03),{ry:b<0?PI:0})})
 k.box(alloy,side*(w+.045),.86,z,.07,1.72,.07,{b:.004});for(const y of [.5,1.0,1.5])k.box(alloy,side*(w+.14),y,z,.20,.03,.03,{b:0});skid(o,.05,0x8b8f94,.96,.09);cups(o,0xb9bdc2,1.66);pins(o,1.72)
}
// Boxes as high as a man's chin with the roofs of the town on every side of them.
function roofs(o:Wing){
 const {k,side,w,z,site,back,low}=o;for(const i of back||low?[0]:[0,1]){const S=.52,x=side*(w+.06+S/2+i*.60),Z=z-.16*i,H=1.70;k.box(painted(0x14313d,{wear:.2}),x,H/2+.02,Z,S-.004,H-.004,S*.8-.004,{b:0});for(let q=0;q<4;q++)k.in(x,H/2+.02,Z,()=>k.in(0,0,(q%2?S:S*.8)/2,()=>k.face(print(site,'sky',[q*.18%.5,0,q*.18%.5+.5,1]),0,0,0,q%2?S*.8:S,H)),{ry:q*PI/2});k.box(black,x,.02,Z,S-.08,.04,S*.8-.08,{b:0})}cups(o,0x14313d,1.62);pins(o,1.72)
}
// Two shields of old brass under each other in a white frame.
function shields(o:Wing){
 const {k,side,w,z,site,low}=o,W=.62,H=1.70,x=side*(w+.08+W/2),b=painted(0x8a6428,{wear:.3,rough:.4}),n=low?3:7;for(const u of [.05,W+.10])k.box(pale,side*(w+u),H/2,z,.075,H,.075,{b:.004});for(const y of [.12,.90,H-.05])k.box(pale,x,y,z,W,.06,.05,{b:.003})
 for(const y of [.52,1.27]){const a=W*.40,h=.62,p=turned([[x-a,y+h/2],...Array.from({length:n+1},(_,i)=>{const t=i/n;return [x-a+2*a*t,y+h/2-.05*sin(t*PI)] as P2}).slice(1),...Array.from({length:n},(_,i)=>{const t=(i+1)/n;return [x+a*cos(t*PI/2)**.7,y+h/2-h*t] as P2}),...Array.from({length:n-1},(_,i)=>{const t=1-(i+1)/n;return [x-a*cos(t*PI/2)**.7,y+h/2-h*t] as P2})]);k.cut(b,p,z,.09,{b:.008});both(k,print(site,'shield'),p,z,.09)}
 for(const u of [.05,W+.10])skid(o,u);cups(o,chalk,1.62);pins(o,1.72)
}
export const londonForms:Forms={wings:{disc,ring,hex:waist('hex'),league:waist('league'),hedge,ribs,slab,farrier,cabs,kiosk,sentry,guard,tower,rose,fret,lattice,heads,horns,scrolls,twist,roofs,shields},fills:{hedge:box_,arch,bridge,wave},set:{},room:{},line,foot}
