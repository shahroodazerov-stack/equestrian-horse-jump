// What the florist of the stadium sets down: everything in black pots. Long grass that hangs over the arms of the crew, sage, balls of
// box, ferns, white hydrangeas in ivy, and by the gate palms.
import * as T from 'three'
import {fern} from './fence-plants'
import {M,painted,iron,type Craft} from './fences-craft'
import {green_,heads,milk,trough} from './london-pots'
import {coat,palm} from './planters'
import {head} from './planters-trees'
import type {Leaves} from './planters-leaves'
import {print,type Forms} from './real/forms'

const {PI,sin,cos}=Math
const tub=M('clay',0x1b1c1e,{rough:.55,wear:.15}),earth=M('soil',0x3a2e24,{size:.4,rough:1,wear:0}),leafy=M('hedge',0x2f4d1e,{rough:.9,wear:0}),white=M('clay',0xdedcd4,{rough:.6})
const pinks=[new T.Color(.86,.34,.50),new T.Color(.92,.60,.70),new T.Color(.78,.20,.38)],lime=[new T.Color(.84,.94,.66),new T.Color(.96,1.0,.86)],sage=[new T.Color(.46,.24,.80),new T.Color(.60,.36,.96),new T.Color(.36,.18,.66)],blade=[new T.Color(.66,.78,.42),new T.Color(.52,.66,.32),new T.Color(.80,.84,.52)],dark=new T.Color(.62,.74,.42)
const pot=(k:Craft,x:number,z:number,R:number,h:number,m=tub)=>{k.turn(m,[[R*.70,0],[R*.74,.02],[R*.96,h*.86],[R*1.05,h*.86],[R*1.05,h],[R*.94,h]],x,0,z,{n:k.low?8:20});k.turn(earth,[[R*.95,h-.03],[0,h-.015]],x,0,z,{n:k.low?6:12})}
// 0061: grass as long as an arm and a half, in a tub that takes two men.
function grass(k:Craft,l:Leaves,x:number,z:number,s:number){
 const r=l.r,R=.21*s,h=.32*s;pot(k,x,z,R,h);for(let i=0,n=l.low?22:120;i<n;i++){const t=(i+.5)/n,a=i*2.39996+r(),q=R*.55*Math.sqrt(t),e=1.45-.85*t*r()-.25*t;l.strap(x+q*cos(a),h-.02,z+q*sin(a),(.62+.55*r())*s,.013+.007*r(),PI/2-a,e,.10+.62*t*r(),{tint:blade[(r()*3)|0],ao:.62+.38*r(),sway:.45})}
}
// 0921: sage in bloom, five or six spikes to a hand, dark leaves under it.
function spikes(k:Craft,l:Leaves,x:number,z:number,s:number){
 const r=l.r,R=.15*s,h=.25*s;pot(k,x,z,R,h);l.dome('broad',[x,h+.05,z],[R*1.25,.17*s,R*1.25],l.low?5:26,.10,{shade:.5,tint:dark});for(let i=0,n=l.low?6:26;i<n;i++){const a=i*2.4+r(),q=R*1.15*Math.sqrt((i+.5)/n);l.card('salvia',x+q*cos(a),h+.10+.05*r(),z+q*sin(a),.085,(.27+.20*r())*s,{yaw:r()*6.3,roll:.34*(r()-.5)*(q/R),tint:sage[(r()*3)|0],bloom:true,ao:.9,sway:.35})}
}
// 0001: a ball of box as high as a hip.
function box(k:Craft,l:Leaves,x:number,z:number,R:number){
 const h=.26;pot(k,x,z,R*.66,h);const y=h+R*.86;k.ball(leafy,x,y,z,[R*.95,R*.93,R*.95],l.low?8:14);coat({l},4*PI*R*R*.95,l.low?.13:.078,(u,v)=>{const e=1-1.88*v,c=Math.sqrt(1-e*e),a=u*2*PI;return {p:[x+R*c*cos(a),y+R*.97*e,z+R*c*sin(a)],n:[c*cos(a),e,c*sin(a)]}})
}
const ivy=(l:Leaves,x:number,z:number,w:number,s=1)=>{const r=l.r;for(let i=0,n=l.low?7:30;i<n;i++){const u=(i/n-.5)*w*1.15;l.card(i%5?'ivy':'vine',x+u+.05*(r()-.5),.02+.10*r(),z+(.16+.10*r())*s,.15,.17,{yaw:.8*(r()-.5),pitch:-.5-.5*r(),roll:1.4*(r()-.5),tint:dark,ao:.72+.25*r(),sway:.12})}}
type Put=(k:Craft,l:Leaves,x:number,z:number,n:number,side:number)=>void
const sets:Record<string,Put>={
 grass(k,l,x,z,n,side){const r=l.r;grass(k,l,x+side*.26,z+.06,n>1?1.42:1.18);if(n>1){pot(k,x+side*.72,z+.20,.17,.22);heads(l,x+side*.72,.22,z+.20,.36,.30,0,lime);for(let i=0;i<(l.low?3:9);i++)l.card('bigleaf',x+side*(.60+.26*r()),.16+.06*r(),z+.20+.22*(r()-.3),.15,.15,{yaw:r()*6.3,pitch:.7,tint:dark,ao:.7,sway:.1})}if(n>2)grass(k,l,x+side*.70,z-.46,1.05)},
 sage(k,l,x,z,n,side){for(let i=0;i<n+1;i++)spikes(k,l,x+side*(.10+[0,.40,.74,.26][i]),z+[.20,.34,.10,-.34][i],1.15+.30*l.r());if(n>2)grass(k,l,x+side*.60,z-.40,1.0)},
 box(k,l,x,z,n,side){box(k,l,x+side*.24,z+.08,.32+.03*l.r());if(n>1){spikes(k,l,x+side*.76,z+.28,1.2);heads(l,x+side*.46,.02,z+.52,.34,.26,.2,lime)}if(n>2)box(k,l,x+side*.90,z-.28,.26)},
 ferns(k,l,x,z,n,side){const r=l.r;for(let i=0;i<n;i++){const u=x+side*(.06+.42*i),v=z+[.18,.26,.02][i];pot(k,u,v,.135,.20);fern(l,r,.17,.46+.07*r(),l.low?22:84,u,v,[1.25,1.62,.86],1.05)}},
 white(k,l,x,z,n,side){const r=l.r;for(let i=0;i<n;i++){const u=x+side*(.14+.52*i),v=z+[.16,.24,.10][i],a=.24*(r()-.5);trough(k,u,v,a,.50,.20,.26);heads(l,u,.18,v,.48,.30,a,i===1?lime:milk);ivy(l,u,v,.5)}if(n>1)grass(k,l,x+side*.40,z-.34,1.05)},
 pink(k,l,x,z,n,side){const r=l.r;for(let i=0;i<n;i++){const u=x+side*(.12+.50*i),v=z+[.18,.10,-.16][i],a=.24*(r()-.5);trough(k,u,v,a,.48,.20,.26);heads(l,u,.19,v,.46,.26,a,i===1?milk:pinks);ivy(l,u,v,.5)}if(n>1)green_(l,x+side*.36,z+.40,.06,.7)},
 // 0070: palms with thin stems in white tubs, hydrangeas at their feet.
 palms(k,l,x,z,n,side){const r=l.r;for(let i=0;i<Math.min(2,n);i++){const u=x+side*(.20+.62*i),v=z-.05+.20*i;pot(k,u,v,.20,.36,white);palm({k,l,r},u,.33,v,.50+.22*r(),1.0+.15*r(),l.low?9:16,.05*(r()-.5))}if(n>1){trough(k,x+side*.42,z+.36,.1,.46,.18,.24);heads(l,x+side*.42,.17,z+.36,.44,.24,.1,milk)}},
 // 0148: a bush with white trumpets that somebody has tied to a stick.
 bush(k,l,x,z,n,side){const r=l.r,u=x+side*.26,v=z+.12;pot(k,u,v,.19,.30);k.rod(M('bark',0x6a5a48,{size:.4}),[u,.26,v],[u+.02,1.15,v],.012,.008,5);for(const [y,R] of [[.60,.23],[.98,.21]] as const){head({k,l,r},[u,y,v],R,1.15,'bay',{size:.72,core:false});for(let i=0,m=l.low?4:11;i<m;i++){const a=i*2.4,e=.7*(r()-.4);l.card('hibiscus',u+R*1.02*cos(a),y+R*e,v+R*1.02*sin(a),.10,.10,{yaw:PI/2-a,pitch:-.2,tint:milk[i&1],bloom:true,ao:.97,sway:.15})}}if(n>1)sets.white(k,l,x+side*.52,z+.10,1,side)}
}
const planted:Partial<Record<string,readonly string[]>>={boxes:['grass'],house:['box','white'],watch:['white','box'],lantern:['pink','white'],lattice:['sage'],slant:['white','grass'],league:['box'],wheel:['white'],rearing:['ferns'],ice:['box'],hall:['grass'],splash:['bush'],birch:['box','sage'],timber:['palms','grass']}
const reach:Partial<Record<string,number>>={boxes:.84,house:.80,watch:1.05,lantern:.60,lattice:.78,slant:.98,league:.84,wheel:1.24,rearing:.70,ice:.84,hall:.86,splash:1.06,birch:.52,timber:.78}
export const foot:NonNullable<Forms['foot']>=(k,l,x,z,n,side,seed,form)=>{const list=form&&planted[form]||['palms','white','grass','box','sage'];sets[list[seed%list.length]](k,l,x+(form?side*((reach[form]??1.1)-1.06):0),z,n,side)}
// One end of the line: a navy board as high as a hip, the cell of the watchmaker on its tripod, a trough of white.
const black=painted(0x17181b,{rough:.5,wear:.1}),navy=painted(0x1f3567,{wear:.2,rough:.4})
export const line:NonNullable<Forms['line']>=(k,l,x,side,end,site)=>{
 const X=x+side*.16,h=1.12;k.box(navy,X,.10+h/2,0,.50,h,.05,{b:.004});for(const b of [1,-1])k.in(X,.10+h/2,b*.0262,()=>k.face(print(site,end?'finish':'start'),0,0,0,.49,h-.02),{ry:b<0?PI:0});for(const u of [-.19,.19])k.box(navy,X+u,.04,0,.06,.08,.62,{b:.006})
 const u=X+side*.54,v=.10,top=1.08;for(let i=0;i<3;i++){const a=i*2.09+.5;k.rod(black,[u+.34*cos(a),0,v+.34*sin(a)],[u+.02*cos(a),top-.30,v+.02*sin(a)],.011,.016,5)}k.rod(black,[u,top-.42,v],[u,top,v],.013,.013,6);k.box(black,u,top+.05,v,.075,.12,.10,{b:.004});k.rod(iron(0x2a2d31),[u-side*.04,top+.06,v],[u-side*.07,top+.06,v],.022,.024,8)
 sets.white(k,l,X+side*.86,-.16,end?2:1,side)
}
