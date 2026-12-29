// What a show hires and sets down behind the scenes: steel containers, generators, cold rooms on wheels, site offices, toilets and
// the lorries that brought it all. Each has the parts by which one knows it from afar: the folds of the steel, the bars of the doors, louvres,
// seams, feet, cables. The long side with the doors looks to +o, that is to +z for yaw 0. Measures from data sheets of the makers.
//
//   container(k,{x,z,yaw,colour})            6.06 metres, or long:12.19
//   genset(k,{x,z,yaw,colour})               on its skid, with a cable to the ground
//   cooler(k,{x,z,yaw})                      a cold room on two wheels, its unit on the front end
//   office(k,{x,z,yaw,colour})               two windows, a door with its step, a unit for the air
//   loos(k,{x,z,yaw,n:4,colour})             a row of plastic cabins
//   haulier(k,{x,z,yaw,colour,cab})          a lorry with its trailer, the cab towards +o
import {Face} from '../joinery'
import {lot} from './garden'
import {words,type Work} from '../parts'
import {paint} from '../surfaces'
import type {P3} from '../body'

const {PI,cos,sin,round,max,min}=Math
export type Set={x:number,z:number,y?:number,yaw?:number,colour?:number,long?:number}
const black=()=>paint('steel',0x1a1c1e),rubber=()=>paint('fibre',0x191a1b),galva=()=>paint('zinc',0xa9afb2),chassis=()=>paint('steel',0x2a2d30)
const mix=(c:number,f:number)=>[16,8,0].reduce((a,q)=>a|min(255,round((c>>q&255)*f))<<q,0)
// The four walls of a box of 2L by 2W, seen from outside: front, right, back, left. Every wall has its own middle.
const walls=(f:Face,L:number,W:number)=>[f.turned(0,0,W,0),f.turned(L,0,0,PI/2),f.turned(0,0,-W,PI),f.turned(-L,0,0,-PI/2)] as const
// Steel folded into flutes that stand upright. in_: how deep they go.
export function fluted(f:Face,m:ReturnType<typeof paint>,u0:number,u1:number,v0:number,v1:number,low:boolean,in_=.036,pitch=.278){
 if(low){f.sheet(m,u0,v0,u1,v1,-in_/2);return}
 const n=max(1,round((u1-u0)/pitch)),w=(u1-u0)/n,line:[number,number][]=[[u0,0]];for(let i=0;i<n;i++){const u=u0+w*i;line.push([u+w*.25,0],[u+w*.5,-in_],[u+w*.75,-in_],[u+w,0])}
 for(let i=1;i<line.length;i++){const [a,o]=line[i-1],[c,q]=line[i];f.b.quad(m,f.at(a,v0,o),f.at(c,v0,q),f.at(c,v1,q),f.at(a,v1,o),[0,1,0])}
}
// Flaps over an opening, each tilted so that the rain runs off, in a frame.
export function louvres(f:Face,m:ReturnType<typeof paint>,u0:number,u1:number,v0:number,v1:number,low:boolean,step=.075){
 f.sheet(black(),u0,v0,u1,v1,.004);const n=low?3:max(2,round((v1-v0)/step)),h=(v1-v0)/n;for(let i=0;i<n;i++){const v=v0+h*i;f.b.quad(m,f.at(u0,v+h*.12,.034),f.at(u1,v+h*.12,.034),f.at(u1,v+h*.92,.006),f.at(u0,v+h*.92,.006),[1,0,0])}
 if(!low)for(const [a,c,d,e] of [[u0-.03,u0,v0-.03,v1+.03],[u1,u1+.03,v0-.03,v1+.03],[u0,u1,v1,v1+.03],[u0,u1,v0-.03,v0]] as const)f.box(m,a,c,d,e,0,.038,'k')
}
// A door or a flap in a panel: a dark seam round it, hinges on one side and a lock on the other.
export function flap(f:Face,m:ReturnType<typeof paint>,u0:number,u1:number,v0:number,v1:number,low:boolean,hinge:1|-1=1,out=.012){
 if(low)return;f.sheet(black(),u0-.012,v0-.012,u1+.012,v1+.012,.002);f.box(m,u0,u1,v0,v1,.002,out,'k')
 const h=hinge>0?u0:u1,l=hinge>0?u1-.09:u0+.09;for(const v of [v0+.14*(v1-v0),v1-.14*(v1-v0)])f.box(black(),h-.022,h+.022,v-.05,v+.05,0,out+.016,'k');f.box(black(),l-.035,l+.035,(v0+v1)/2-.07,(v0+v1)/2+.07,0,out+.018,'k')
}
const wheel=(k:Work,f:Face,o:number,r:number,u:number,w:number,rim=0xb9bdbf)=>{
 // Tyre, its shoulder, the dished rim and the hub. u is the outer face, the sign says which side.
 const {b,low}=k,s=Math.sign(u),n=low?8:18,T=rubber(),R=paint('zinc',rim),P=(a:number,q:number,d:number):P3=>f.at(s*(Math.abs(u)-d),r+q*sin(a),o+q*cos(a))
 const rows=low?[[r,w],[r,0],[r*.56,.03]]:[[r,w],[r,.03],[r*.95,0],[r*.62,.008],[r*.58,.012]],disc=low?[[r*.56,.03],[0,.05]]:[[r*.58,.012],[r*.54,.05],[r*.36,.075],[r*.22,.035],[r*.16,.01],[0,.008]]
 for(const [m,L] of [[T,rows],[R,disc]] as const)for(let j=1;j<L.length;j++)for(let i=0;i<n;i++){const a=2*PI*i/n,c=2*PI*(i+1)/n,[p,d]=L[j-1],[q,e]=L[j],A=P(a,p,d),B=P(c,p,d),C=P(c,q,e),D=P(a,q,e);s>0?b.quad(m,B,A,D,C):b.quad(m,A,B,C,D)}
}
export function container(k:Work,p:Set&{name?:string}){
 const {b,low}=k,f=new Face(b,p.x,p.y??0,p.z,p.yaw??0),c=p.colour??0x8a3a2c,S=paint('steel',c),D=paint('steel',mix(c,.93)),L=(p.long??6.058)/2,W=1.219,H=2.591,[front,right,back,left]=walls(f,L,W),z=.12
 for(const w of [front,back]){fluted(w,S,-L+.10,L-.10,z+.16,z+H-.10,low);w.box(D,-L+.09,L-.09,z,z+.16,-.10,.004,'k');w.box(D,-L+.09,L-.09,z+H-.10,z+H,-.10,.004,'k');for(const u of [-1.03,1.03])w.sheet(black(),u-.17,z+.02,u+.17,z+.13,.006)}
 fluted(left,S,-W+.10,W-.10,z+.16,z+H-.10,low,.045);left.box(D,-W+.09,W-.09,z,z+.16,-.10,.004,'k');left.box(D,-W+.09,W-.09,z+H-.10,z+H,-.10,.004,'k')
 for(const x of [-1,1])for(const o of [-1,1]){f.box(D,x*L-(x>0?.11:0),x*L+(x>0?0:.11),z,z+H,o*W-(o>0?.11:0),o*W+(o>0?0:.11),'b');if(!low)for(const v of [z-.004,z+H-.115])f.box(D,x*(L-.08)-.096,x*(L-.08)+.096,v,v+.119,o*(W-.075)-.082,o*(W-.075)+.082,v>1?'b':'')}
 // The roof has flutes across and lies a finger below its frame.
 const n=low?1:round(2*L/.22);for(let i=0;i<n;i++){const a=-L+.1+(2*L-.2)*i/n,d=-L+.1+(2*L-.2)*(i+1)/n,v=z+H-.03-(i%2?.02:0);b.quad(S,f.at(a,v,W-.09),f.at(d,v,W-.09),f.at(d,v,-W+.09),f.at(a,v,-W+.09),f.way(0,0,1))}
 // Two doors on the right end with four bars, their cams, handles and hinges.
 right.box(D,-W+.09,W-.09,z,z+.12,-.10,.01,'k');right.box(D,-W+.09,W-.09,z+H-.13,z+H,-.10,.01,'k')
 for(const s of [-1,1]){const u0=s>0?.006:-W+.12,u1=s>0?W-.12:-.006,v0=z+.13,v1=z+H-.14;right.sheet(rubber(),u0-.012,v0-.012,u1+.012,v1+.012,-.022);right.box(S,u0+.01,u1-.01,v0,v1,-.04,-.008,'k')
  if(low)continue;for(let i=0;i<4;i++){const v=v0+(v1-v0)*(.10+.215*i);right.box(S,u0+.07,u1-.07,v,v+(v1-v0)*.13,-.02,.012,'k')}
  for(const u of [s*.20,s*.78]){b.pipe(galva(),[right.at(u,v0-.05,.045),right.at(u,v1+.06,.045)],.017,6);for(const v of [v0-.05,v1+.03])right.box(galva(),u-.05,u+.05,v,v+.05,-.01,.06,'k');for(const v of [v0+.35,v1-.40,(v0+v1)/2])right.box(galva(),u-.04,u+.04,v,v+.05,0,.066,'k');b.bar(galva(),right.at(u,v0+.98,.07),right.at(u+s*.42,v0+.95,.075),.035,.016)}
  for(let i=0;i<4;i++){const v=v0+.18+(v1-v0-.36)*i/3;right.box(D,s*(W-.13)-.05,s*(W-.13)+.05,v-.06,v+.06,-.01,.028,'k')}}
 if(!low&&'print' in k){const mark=p.name??`${'KLMNRST'[round(6*lot(p.x,p.z,1))]}CXU ${100000+round(899999*lot(p.x,p.z,2))} ${round(9*lot(p.x,p.z,3))}`,ink=((c>>16&255)*.3+(c>>8&255)*.6+(c&255)*.1)>140?'#22262a':'#eceae2',q=k.print.face('crate'+mark,320,40,words(mark,'#'+c.toString(16).padStart(6,'0'),ink,'600',.8));right.box(S,.16,1.0,z+H-.50,z+H-.37,0,.013,'k');k.print.quad(right.at(.17,z+H-.49,.016),right.at(.99,z+H-.49,.016),right.at(.99,z+H-.385,.016),right.at(.17,z+H-.385,.016),q)}
 for(const x of [-1,1])for(const o of [-1,1])f.box(paint('timber',0x6d5b45),x*(L-.25)-.18,x*(L-.25)+.18,0,z,o*(W-.12)-.12,o*(W-.12)+.12,'tb')
}
export function genset(k:Work,p:Set&{high?:number}){
 const {b,low}=k,f=new Face(b,p.x,p.y??0,p.z,p.yaw??0),c=p.colour??0xe0ae22,S=paint('steel',c),L=(p.long??3.6)/2,W=.62,H=p.high??1.92,z=.20,r=.11,[front,right,back,left]=walls(f,L,W)
 // The skid: two rails with the slots for the fork, the tank between them.
 for(const w of [front,back]){w.box(chassis(),-L-.10,L+.10,0,z,-.14,.02,'b');if(!low)for(const u of [-.55,.55])w.sheet(paint('render',0x060707),u-.13,.045,u+.13,.155,.024)}for(const w of [left,right])w.box(chassis(),-W,W,0,z,-.05,.10,'b')
 // The hood, its long edges rounded.
 const q=low?1:4,edge=(s:number):[number,number][]=>Array.from({length:q+1},(_,i)=>{const a=PI/2*i/q;return [s*(W-r+r*cos(a)),H-r+r*sin(a)]}),line:[number,number][]=[[W,z],...edge(1),...edge(-1).reverse(),[-W,z]]
 for(let i=1;i<line.length;i++){const [o,v]=line[i-1],[e,t]=line[i];b.quad(S,f.at(-L,v,o),f.at(L,v,o),f.at(L,t,e),f.at(-L,t,e),f.way(1,0))}
 for(const [w,s] of [[right,1],[left,-1]] as const){const mid=w.at(0,H*.5,0);for(let i=1;i<line.length;i++){const P=([o,v]:[number,number]):P3=>f.at(s*L,v,o);s>0?b.tri(S,mid,P(line[i]),P(line[i-1])):b.tri(S,mid,P(line[i-1]),P(line[i]))}}
 const t=H-.24;for(const w of [front,back]){flap(w,S,-L+.10,-L+.10+L*.62,z+.10,t,low,1);flap(w,S,-L+.16+L*.62,-L+.16+L*1.18,z+.10,t,low,-1);louvres(w,S,L*.30,L-.14,z+.22,t-.05,low)}
 // Where the fan blows out, and the panel with the switch behind a pane at the other end.
 louvres(right,S,-W+.14,W-.14,z+.24,t,low,.06);flap(left,S,-W+.12,W-.12,z+.12,t,low,1);if(!low){left.box(paint('glass',0x141a1d),-.24,.24,1.12,1.50,.010,.018,'k');left.box(paint('fibre',0xc4261f),.32,.39,1.27,1.34,.01,.045,'k');for(const [u,h] of [[-.12,0x59d07a],[.10,0xe8e2c8]] as const)left.box(paint('fibre',h),u-.03,u+.03,1.28,1.34,.018,.022,'k')
  for(const w of [front,back]){w.box(paint('fibre',0xf0c21c),L*.30+.02,L*.30+.20,z+.04,z+.18,0,.004,'k');w.box(S,-L,L,z,z+.05,0,.012,'k')}
  // Exhaust with its rain flap, the eye for the crane, the filler.
  b.turn(paint('zinc',0x6e6a64),...(([X,,Z])=>[X,Z] as const)(f.at(L*.62,0,.18)),[[.055,H-.02],[.055,H+.26],[.045,H+.26],[.045,H+.10]],10);{const h=f.at(L*.62-.05,H+.27,.18),g=f.at(L*.62+.05,H+.33,.18);b.bar(paint('zinc',0x57544f),h,g,.12,.008)}
  b.pipe(black(),[f.at(-.09,H,0),f.at(-.08,H+.09,0),f.at(.08,H+.09,0),f.at(.09,H,0)],.016,6);b.turn(black(),...(([X,,Z])=>[X,Z] as const)(f.at(-L*.6,0,-.3)),[[.05,H-.01],[.05,H+.04],[0,H+.045]],10)
  for(let i=0;i<4;i++){const u=-.20+.13*i,a=left.at(u,.30,.02),d=left.at(u*1.6,.02,.42+.1*lot(i,p.x)),e=left.at(u*3+.4*(lot(i,p.z)-.5),.02,2.1+1.2*lot(i,p.x,4));b.pipe(paint('fibre',[0x1c1d1f,0x1c1d1f,0x243a63,0x3b2a22][i]),[a,left.at(u*1.2,.16,.22),d,e],.021,6)}}
}
export function cooler(k:Work,p:Set){
 const {b,low}=k,f=new Face(b,p.x,p.y??0,p.z,p.yaw??0),c=p.colour??0xeceeec,S=paint('fibre',c),L=(p.long??5.2)/2,W=1.14,z=.56,H=2.72,A=galva(),[front,right,back,left]=walls(f,L,W)
 f.box(S,-L,L,z,H,-W,W,'b');for(const w of [front,back]){w.box(A,-L,L,z-.05,z+.07,-.02,.014,'k');w.box(A,-L,L,H-.08,H+.012,-.05,.014,'k');if(!low)for(let u=-L+.9;u<L-.4;u+=1.15)w.box(paint('fibre',mix(c,.90)),u-.004,u+.004,z+.07,H-.08,0,.0025,'k')}for(const w of [left,right]){w.box(A,-W,W,z-.05,z+.07,-.02,.014,'k');w.box(A,-W,W,H-.08,H+.012,-.05,.014,'k');for(const s of [-1,1])w.box(A,s*W-.05,s*W+.05,z,H,-.05,.014,'k')}
 // The door: thick, with three long hinges and a lever.
 const d0=-L+.55,d1=-L+1.55;if(low)front.box(S,d0,d1,z+.10,H-.20,0,.05,'k');else{front.sheet(rubber(),d0-.03,z+.07,d1+.03,H-.17,.004);front.box(S,d0,d1,z+.10,H-.20,.004,.075,'k');for(const v of [z+.35,(z+H)/2,H-.45])front.box(A,d0-.10,d0+.36,v-.035,v+.035,.0,.092,'k');front.box(A,d1-.14,d1+.10,1.55,1.61,0,.10,'k');b.pipe(black(),[front.at(d1-.10,1.40,.13),front.at(d1-.02,1.55,.12),front.at(d1-.01,1.74,.13)],.016,6)
  front.box(chassis(),d0+.05,d1-.05,.30,.34,.02,.34,'');for(const u of [d0+.10,d1-.10])b.pipe(chassis(),[front.at(u,z,-.02),front.at(u,.32,.10)],.018,5)}
 // The unit that makes the cold hangs on the end with the drawbar: a white hood, a grille with its fan, pipes.
 left.box(S,-.72,.72,1.55,H-.12,0,.42,'k');const g=left.turned(0,0,.42,0);louvres(g,paint('steel',0x9aa0a3),-.60,.12,1.68,H-.24,low);if(!low){for(let i=0;i<16;i++){const a=2*PI*i/16,e=2*PI*(i+1)/16,P=(r:number,t:number):P3=>g.at(.42+r*cos(t),2.12+r*sin(t),.012);b.quad(black(),P(.0,a),P(.22,a),P(.22,e),P(0,e));b.pipe(paint('steel',0x8b9093),[P(.22,a),P(.22,e)],.008,4)}for(const r of [.07,.14])for(let i=0;i<16;i++){const a=2*PI*i/16,e=2*PI*(i+1)/16;b.pipe(paint('steel',0x8b9093),[g.at(.42+r*cos(a),2.12+r*sin(a),.03),g.at(.42+r*cos(e),2.12+r*sin(e),.03)],.005,3)}}
 // Frame, drawbar with its wheel, one axle with mudguards, legs, lamps.
 for(const o of [-.55,.55])b.bar(chassis(),f.at(-L,z-.10,o),f.at(L,z-.10,o),.08,.12);for(const s of [-1,1])b.bar(chassis(),f.at(-L,z-.10,s*.55),f.at(-L-1.35,z-.12,0),.07,.10);b.pipe(A,[f.at(-L-1.05,.10,0),f.at(-L-1.05,z+.32,0)],.028,6);b.pipe(chassis(),[f.at(-L-1.3,z-.12,0),f.at(-L-1.55,z-.12,0)],.045,7)
 const side=new Face(b,...f.at(0,0,0),(p.yaw??0)+PI/2);for(const u of [-1,1])for(const o of [-.42,.42]){wheel(k,side,o-.25,.33,u*(W+.02),.2);if(!low){const M=paint('fibre',0x202224);for(let i=0;i<7;i++){const a=PI*(.02+.96*i/7),e=PI*(.02+.96*(i+1)/7),P=(t:number,w:number):P3=>side.at(u*w,.33+.40*sin(t),o-.25+.40*cos(t));b.leaf(M,P(a,W-.18),P(e,W-.18),P(e,W+.07),P(a,W+.07))}}}
 for(const s of [-1,1])for(const x of [-L+.25,L-.25]){b.pipe(A,[f.at(x,z,s*(W-.2)),f.at(x,.03,s*(W-.2))],.03,6);f.box(chassis(),x-.10,x+.10,0,.03,s*(W-.2)-.1,s*(W-.2)+.1,'b')}if(!low)for(const s of [-1,1]){right.box(paint('fibre',0xa5201c),s*.92-.10,s*.92+.10,z-.02,z+.08,0,.03,'k');right.box(paint('fibre',0xe08a1e),s*.92-.10,s*.92-.02,z+.08,z+.12,0,.03,'k')}
}
export function office(k:Work,p:Set&{lit?:boolean}){
 const {b,low}=k,f=new Face(b,p.x,p.y??0,p.z,p.yaw??0),c=p.colour??0xe7e8e4,S=paint('steel',c),F=paint('steel',mix(c,.72)),L=(p.long??6.06)/2,W=1.22,z=.24,H=2.84,all=walls(f,L,W)
 all.forEach((w,i)=>{const e=i%2?W:L;w.sheet(S,-e+.12,z+.16,e-.12,H-.16,-.03);if(!low)for(let u=-e+.42;u<e-.2;u+=.30){w.sheet(paint('steel',mix(c,.86)),u-.006,z+.16,u+.006,H-.16,-.026)}
  w.box(F,-e+.10,e-.10,z,z+.17,-.14,.004,'k');w.box(F,-e+.10,e-.10,H-.17,H,-.14,.004,'k')});for(const x of [-1,1])for(const o of [-1,1])f.box(F,x*L-(x>0?.15:0),x*L+(x>0?0:.15),z,H,o*W-(o>0?.15:0),o*W+(o>0?0:.15),'b');f.box(paint('steel',mix(c,.86)),-L+.1,L-.1,H-.03,H-.008,-W+.1,W-.1,'b')
 // A door, two windows with the box of their shutter, a lamp, the unit for the air, the downpipe.
 const w=all[0],D=paint('steel',mix(c,.94)),fr=paint('fibre',0xf4f4f1);w.box(fr,-L+.55,-L+1.53,z+.16,z+2.28,-.03,.022,'k');w.box(D,-L+.61,-L+1.47,z+.20,z+2.22,0,.034,'k');w.box(black(),-L+1.33,-L+1.40,z+1.10,z+1.24,.03,.075,'k');if(!low){w.box(paint('glass',0x2a363c),-L+.80,-L+1.28,z+1.35,z+1.95,.034,.038,'k')}
 for(const [u,g] of [[-L+2.95,1.25],[L-1.15,1.25]] as const){w.window(k,u,z+.98,g,1.0,{frame:fr,bars:[2,1],wide:.06,out:.02,sill:true});w.box(fr,u-g/2-.07,u+g/2+.07,z+2.04,z+2.24,0,.085,'k');if(!low&&lot(p.x,p.z,u)<.4)for(let i=0;i<9;i++)w.box(fr,u-g/2,u+g/2,z+1.98-.045*i-.04,z+1.98-.045*i,.05,.06,'k')}
 const a=all[1];a.box(fr,-.42,.42,z+1.50,z+2.10,.02,.32,'k');louvres(a.turned(0,0,.32,0),paint('fibre',0xdfe0dc),-.34,.34,z+1.56,z+2.04,low,.05);if(!low){b.pipe(fr,[a.at(.36,z+1.52,.06),a.at(.36,.1,.05)],.022,5);b.pipe(galva(),[w.at(-L+.07,H-.05,.05),w.at(-L+.07,.06,.05)],.03,6);w.box(paint('fibre',0xf3f0e2),-L+.95,-L+1.13,z+2.33,z+2.42,0,.08,'k')}
 for(let i=0;i<2;i++)w.box(galva(),-L+.55,-L+1.53,(z+.12)*(1-i)/2+.02,(z+.12)*(1-i)/2+.06+i*0,.04+.30*i,.34+.30*i,'');for(const x of [-1,0,1])for(const o of [-1,1])f.box(paint('blocks',0x8d8c86),x*(L-.25)-.2,x*(L-.25)+.2,0,z,o*(W-.16)-.14,o*(W-.16)+.14,'tb')
}
export function loos(k:Work,p:Set&{n?:number}){
 const {b,low}=k,n=p.n??3,all=new Face(b,p.x,p.y??0,p.z,p.yaw??0),w=1.13,W=.56,H=2.04
 for(let i=0;i<n;i++){const q=all.at((i-(n-1)/2)*(w+.07),0,.05*(lot(i,p.x)-.5)),f=new Face(b,...q,(p.yaw??0)+.03*(lot(i,p.z,3)-.5)),c=mix(p.colour??0x2d6f9c,.94+.1*lot(i,p.x,6)),S=paint('fibre',c),e=w/2,[front,right,back,left]=walls(f,e,W),R=paint('fibre',0xe9ece8)
  f.box(chassis(),-e,e,0,.12,-W,W,'b');for(const [g,m] of [[right,W],[back,e],[left,W]] as const){g.sheet(S,-m+.05,.12,m-.05,H,-.02);if(!low){for(const [v0,v1] of [[.22,.95],[1.05,1.80]])g.box(S,-m+.13,m-.13,v0,v1,-.02,.012,'k');for(let j=0;j<5;j++)g.box(black(),-m*.6,m*.6,1.86+.026*j,1.872+.026*j,-.02,-.012,'k')}}
  for(const x of [-1,1])for(const o of [-1,1])f.box(S,x*e-(x>0?.07:0),x*e+(x>0?0:.07),.12,H+.02,o*W-(o>0?.07:0),o*W+(o>0?0:.07),'b')
  // The door with its raised field, a strip of hinge, the sign that says whether somebody is in there.
  front.box(S,-e+.07,e-.07,H-.13,H+.02,-.05,-.004,'k');front.sheet(rubber(),-e+.07,.12,e-.07,H-.13,-.03);front.box(paint('fibre',mix(c,1.12)),-e+.09,e-.09,.15,H-.15,-.03,.0,'k');if(!low){front.box(paint('fibre',mix(c,1.12)),-e+.20,e-.20,.32,1.12,0,.016,'k');front.box(paint('fibre',mix(c,1.12)),-e+.20,e-.20,1.24,1.76,0,.016,'k');front.box(black(),e-.19,e-.12,1.02,1.20,0,.03,'k');front.box(paint('fibre',lot(i,p.z)<.4?0xb5281f:0x2f8f45),e-.185,e-.125,1.215,1.245,0,.02,'k');front.box(R,-.09,.09,1.44,1.62,.016,.02,'k')}
  // A dome that lets the light through, and the pipe of the vent at the back.
  const m=low?2:5;for(let j=0;j<m;j++){const a=PI*j/m,d=PI*(j+1)/m,P=(t:number,s:number):P3=>f.at(s*(e-.01),H+.02+.17*sin(t),(W+.01)*cos(t));b.quad(R,P(a,-1),P(a,1),P(d,1),P(d,-1));for(const s of [-1,1]){const g=f.at(s*(e-.01),H+.02,0);s>0?b.tri(R,g,P(a,1),P(d,1)):b.tri(R,g,P(d,-1),P(a,-1))}}
  b.pipe(paint('fibre',0x3c4144),[f.at(-e+.14,H,-W+.12),f.at(-e+.14,H+.42,-W+.12)],.05,low?5:9,.05,true)}
}
export function haulier(k:Work,p:Set&{cab?:number,name?:string}){
 const {b,low}=k,f=new Face(b,p.x,p.y??0,p.z,p.yaw??0),c=p.colour??0xeceded,T=paint('steel',c),A=galva(),C=paint('steel',p.cab??0xe6e7e4),G=paint('glass',0x10181c),K=chassis(),N=p.long??13.4,hw=1.25,y0=1.18,y1=3.98
 // The trailer runs from o=-N to 0, the cab stands before it. Its walls are plates between posts, held by rails above and below.
 for(const e of [-1,1]){const g=f.turned(e*hw,0,-N/2,e*PI/2);g.sheet(T,-N/2+.08,y0+.12,N/2-.08,y1-.10,-.012);g.box(A,-N/2,N/2,y0,y0+.13,-.05,.012,'k');g.box(A,-N/2,N/2,y1-.11,y1,-.05,.012,'k')
  if(!low){for(let u=-N/2+.62;u<N/2-.3;u+=.61)g.box(T,u-.030,u+.030,y0+.13,y1-.11,-.012,.004,'k');for(let u=-N/2+.25;u<N/2;u+=1.62){g.box(paint('fibre',0xd98a1e),u-.05,u+.05,y0+.045,y0+.085,.012,.022,'k')}
   // Guards between the wheels, the feet it stands on when the cab is gone, a box for the straps.
   for(const v of [.52,.82])g.box(A,-N/2+3.9,N/2-3.3,v,v+.10,-.08,-.05,'');for(const u of [-N/2+4.0,0,N/2-3.4])g.box(A,u-.03,u+.03,.52,y0,-.12,-.08,'');g.box(paint('fibre',0x25282b),N/2-2.95,N/2-2.25,.55,1.08,-.62,-.05,'')
   b.pipe(K,[g.at(N/2-2.0,y0,-.35),g.at(N/2-2.0,.06,-.35)],.055,6);g.box(K,N/2-2.16,N/2-1.84,.0,.05,-.52,-.18,'b')}}
 b.quad(paint('steel',mix(c,.92)),f.at(-hw,y1,0),f.at(hw,y1,0),f.at(hw,y1,-N),f.at(-hw,y1,-N),f.way(0,0,1));const n_=f.turned(0,0,0,0),r_=f.turned(0,0,-N,PI);n_.box(T,-hw,hw,y0,y1,-.05,0,'b');for(const s of [-1,1])for(const [g,o] of [[n_,0],[r_,0]] as const)g.box(A,s*hw-(s>0?.07:0),s*hw+(s>0?0:.07),y0,y1,-.07,o+.012,'k')
 // The doors at the back: two leaves, four bars, hinges, the bumper with its lamps, the plate.
 for(const s of [-1,1]){const u0=s>0?.008:-hw+.08,u1=s>0?hw-.08:-.008;r_.box(T,u0,u1,y0+.10,y1-.08,-.05,-.006,'k');if(low)continue;for(const u of [s*.30,s*.86]){b.pipe(A,[r_.at(u,y0+.02,.04),r_.at(u,y1-.02,.04)],.016,6);b.bar(A,r_.at(u,y0+.80,.06),r_.at(u+s*.30,y0+.78,.065),.03,.014)}for(let i=0;i<5;i++)r_.box(A,s*(hw-.10)-.05,s*(hw-.10)+.05,y0+.28+.53*i,y0+.38+.53*i,-.01,.02,'k');r_.box(paint('fibre',0xa5201c),s*.98-.17,s*.98+.17,.72,.84,-.05,.02,'');r_.box(paint('fibre',0xe08a1e),s*.98+s*.10-.06,s*.98+s*.10+.06,.72,.84,-.05,.024,'')}
 r_.box(K,-hw+.06,hw-.06,.50,.66,-.12,0,'');r_.box(K,-.5,-.42,.6,y0,-.10,-.02,'');r_.box(K,.42,.5,.6,y0,-.10,-.02,'');r_.box(paint('fibre',0xe8d44a),-.26,.26,.70,.82,-.03,.004,'')
 for(const s of [-.45,.45])b.bar(K,f.at(s,y0-.12,-N+.1),f.at(s,y0-.12,-.2),.12,.24)
 for(const o of [-N+1.35,-N+2.66,-N+3.97,-.95])for(const e of [-1,1]){wheel(k,f,o,.505,e*1.24,.36);if(!low){const M=paint('fibre',0x17181a);for(let i=0;i<8;i++){const a=PI*(.05+.9*i/8),d=PI*(.05+.9*(i+1)/8),P=(t:number,w:number):P3=>f.at(e*w,.505+.58*sin(t),o+.58*cos(t));b.leaf(M,P(a,.86),P(d,.86),P(d,1.25),P(a,1.25))}}}
 // The cab: a tall face that leans back a little and is round at its corners, two big panes, doors, steps, tanks, the shield on the roof.
 const o0=.62,o1=2.78,w=1.23,r=low?.16:.24,line:[number,number][]=[[o1+.02,.95],[o1+.05,1.50],[o1+.03,2.00],[o1-.08,2.95],[o1-.20,3.25],[o1-.55,3.52],[o0+.35,3.66],[o0,3.62]],q_=low?1:4
 // The outline from above: a quarter round of the radius r at each corner. Place across, how far back it lies there, and where it looks.
 const across:number[][]=[];for(let i=0;i<=q_;i++){const a=PI/2*i/q_;across.push([-(w-r)-r*cos(a),r*(1-sin(a)),-cos(a),sin(a)])}for(let i=q_;i>=0;i--){const [u,d,n,o]=across[i];across.push([-u,d,-n,o])}
 const N_=across.length,skin=(m:ReturnType<typeof paint>,A_:[number,number],B_:[number,number],i0=1,i1=N_-1,out=0)=>{for(let i=i0;i<=i1;i++){const P=([u,d,n,g]:number[],[o,v]:[number,number])=>f.at(u+n*out,v,o-d+g*out);b.quad(m,P(across[i-1],A_),P(across[i],A_),P(across[i],B_),P(across[i-1],B_),f.way(1,0))}}
 for(let i=1;i<line.length;i++)skin(C,line[i-1],line[i])
 const on=(v:number):[number,number]=>{for(let i=1;i<line.length;i++)if(v<=line[i][1]){const [a,c]=line[i-1],[d,e]=line[i],t=(v-c)/(e-c);return [a+(d-a)*t,v]}return line[line.length-1]}
 for(const e of [-1,1]){const P=([o,v]:[number,number]):P3=>f.at(e*w,v,max(o0,o-r));for(let i=1;i<line.length;i++)e>0?b.quad(C,P(line[i-1]),f.at(w,line[i-1][1],o0),f.at(w,line[i][1],o0),P(line[i])):b.quad(C,f.at(-w,line[i-1][1],o0),P(line[i-1]),P(line[i]),f.at(-w,line[i][1],o0))
  const g=f.turned(e*w,0,(o0+o1)/2,e*PI/2),U=(o:number)=>e>0?(o0+o1)/2-o:o-(o0+o1)/2,at=(o:number,v:number,d=.006)=>g.at(U(o),v,d),pane=(m:ReturnType<typeof paint>,q:[number,number][],d:number)=>{const Q=q.map(([o,v])=>at(o,v,d));e>0?b.quad(m,Q[0],Q[3],Q[2],Q[1]):b.quad(m,Q[3],Q[0],Q[1],Q[2])}
  pane(black(),[[o1-r-.03,2.00],[o1-r-.14,2.90],[1.42,2.90],[1.42,1.92]],.004);pane(G,[[o1-r-.08,2.06],[o1-r-.18,2.84],[1.48,2.84],[1.48,1.99]],.010);if(low)continue
  const seam=(a:[number,number],d:[number,number])=>b.bar(paint('steel',mix(p.cab??0xe6e7e4,.5)),at(a[0],a[1],.001),at(d[0],d[1],.001),.010,.008,false);seam([1.36,1.06],[1.36,2.98]);seam([1.36,2.98],[o1-r-.12,2.98]);seam([o1-r-.02,1.06],[o1-r-.02,2.0]);seam([1.36,1.06],[o1-r-.02,1.06]);b.bar(black(),at(1.46,1.74,.03),at(1.64,1.74,.03),.05,.04);pane(paint('steel',mix(p.cab??0xe6e7e4,.90)),[[o1-r-.10,1.16],[o1-r-.10,1.24],[1.44,1.24],[1.44,1.16]],.008)
  // The skirt over the front wheel, two steps, the tank with its straps, both mirrors on one arm.
  const M=paint('fibre',0x1b1d1f);for(let i=0;i<9;i++){const a=PI*(.03+.94*i/9),d=PI*(.03+.94*(i+1)/9),Q=(t:number,u:number):P3=>f.at(e*u,.505+.60*sin(t),1.42+.60*cos(t));b.leaf(M,Q(a,.82),Q(d,.82),Q(d,w+.02),Q(a,w+.02))}wheel(k,f,1.42,.505,e*(w+.0),.34)
  for(const [i,v] of [.40,.72].entries())g.box(K,U(2.32)-.22,U(2.32)+.22,v-.02,v+.02,-.28+.04*i,-.02+.02*i,'');for(let i=0;i<12;i++){const a=2*PI*i/12,d=2*PI*(i+1)/12,Q=(t:number,o:number):P3=>f.at(e*(.93+.29*cos(t)),.78+.29*sin(t),o);e>0?b.quad(A,Q(a,-.58),Q(d,-.58),Q(d,.46),Q(a,.46)):b.quad(A,Q(d,-.58),Q(a,-.58),Q(a,.46),Q(d,.46));for(const [o,s] of [[-.58,-1],[.46,1]] as const)s*e>0?b.tri(A,f.at(e*.93,.78,o),Q(a,o),Q(d,o)):b.tri(A,f.at(e*.93,.78,o),Q(d,o),Q(a,o))}
  b.pipe(black(),[at(o1-r-.05,2.92,.0),at(o1-.06,2.90,.20),at(o1-.02,2.78,.27),at(o1-.02,2.06,.27),at(o1-r-.03,1.98,.0)],.018,6);const m=f.turned(e*(w+.27),0,o1-.03,e*.22);m.box(black(),-.11,.11,2.34,2.86,-.05,.05,'');m.box(black(),-.11,.11,2.04,2.28,-.05,.05,'');m.sheet(paint('glass',0x9fb0ba),-.095,2.36,.095,2.84,.0);m.turned(0,0,-.052,PI).sheet(paint('glass',0x9fb0ba),-.095,2.36,.095,2.84,.002)}
 skin(black(),on(2.00),on(2.90),1,N_-1,.004);skin(G,on(2.05),on(2.48),1,N_-1,.010);skin(G,on(2.48),on(2.84),1,N_-1,.010);skin(K,[o1+.05,.36],[o1+.08,.62],1,N_-1,.02);skin(paint('steel',mix(p.cab??0xe6e7e4,.62)),[o1+.08,.62],[o1+.04,.96],1,N_-1,.02)
 const F=f;if(!low){F.box(paint('fibre',0x17191b),-.86,.86,1.06,1.88,o1-.1,o1+.052,'kb');for(let i=0;i<7;i++){const v=1.12+.105*i;F.box(i===6?A:paint('steel',mix(p.cab??0xe6e7e4,.86)),-.84,.84,v,v+.030,o1,o1+.080,'k')}
  for(const s of [-1,1]){F.box(paint('fibre',0x111315),s*.86-.24,s*.86+.24,.64,.92,o1,o1+.095,'k');for(const q of [-.10,.09])F.box(paint('glass',0xdfe4e4),s*.86+q-.075,s*.86+q+.075,.70,.86,o1,o1+.105,'k');F.box(paint('fibre',0xe08a1e),s*.86+s*.20-.025,s*.86+s*.20+.025,.70,.86,o1,o1+.103,'k');b.bar(black(),F.at(s*.62,2.03,o1+.07),F.at(s*.04,2.40,o1+.015),.020,.018)}
  F.box(paint('fibre',0xe9ebe8),-.27,.27,.44,.55,o1,o1+.115,'k');F.box(paint('fibre',0x15181a),-w+.10,w-.10,2.98,3.10,o1-.24,o1+.16,'');for(const s of [-.8,0,.8])F.box(paint('fibre',0xe39a35),s-.06,s+.06,3.46,3.52,o1-.52,o1-.36,'b')
  // The shield that leads the wind over the trailer, closed at its sides, and the lines between the two.
  const top:[number,number][]=[[o0+1.35,3.60],[o0+.80,3.86],[o0+.10,4.02]];for(let i=1;i<top.length;i++)b.leaf(C,F.at(-w+.10,top[i-1][1],top[i-1][0]),F.at(w-.10,top[i-1][1],top[i-1][0]),F.at(w-.10,top[i][1],top[i][0]),F.at(-w+.10,top[i][1],top[i][0]));for(const s of [-1,1])for(let i=1;i<top.length;i++)b.leaf(C,F.at(s*(w-.10),top[i-1][1],top[i-1][0]),F.at(s*(w-.10),top[i][1],top[i][0]),F.at(s*(w-.10),3.55,top[i][0]),F.at(s*(w-.10),3.55,top[i-1][0]))
  for(const [i,h] of [0x2456a6,0xb3261f,0x1b1c1e].entries())b.pipe(paint('fibre',h),[F.at(-.2+.15*i,2.0,o0),F.at(-.2+.15*i,1.55,o0-.28),F.at(-.15+.13*i,1.75,.02)],.016,5)}
 F.sheet(K,-w,.95,w,3.6,o0+.002);b.quad(K,F.at(-w,.95,o0),F.at(w,.95,o0),F.at(w,.95,o1-.05),F.at(-w,.95,o1-.05))
 f.box(K,-.45,.45,.62,.90,-1.9,o1-.3,'')
}
