// What the florist of the South Grounds sets down: black planters with a lattice on them, blue and white over the rim, red ones with
// ferns between, spirals and cones of box, balls of bay on a bare stem, terracotta with yellow for the bridge.
import * as T from 'three'
import {fern} from './fence-plants'
import {iron,M,painted,type Craft} from './fences-craft'
import {coat} from './planters'
import type {Leaves} from './planters-leaves'
import {head} from './planters-trees'
import {print,type Forms} from './real/forms'

const {PI,sin,cos,min}=Math
type P3=[number,number,number]
const lead=M('plaster',0x3a3d42,{size:.5,rough:.7,wear:.2}),dark=painted(0x24262a,{wear:.2,rough:.6}),earth=M('soil',0x3f3227,{size:.4,rough:1,wear:0}),terra=M('clay',0xb0603c,{rough:.8}),bark=M('bark',0x6a5a48,{size:.4}),leafy=M('hedge',0x33521f,{rough:.9,wear:0})
export const milk=[new T.Color(1.06,1.04,.98),new T.Color(.96,.98,.92)],blues=[new T.Color(.16,.22,.66),new T.Color(.30,.38,.80),new T.Color(.46,.42,.82)],reds=[new T.Color(.62,.03,.03),new T.Color(.72,.08,.05),new T.Color(.52,.02,.05)],pinks=[new T.Color(.82,.30,.44),new T.Color(.90,.52,.62),new T.Color(.74,.14,.32)],golds=[new T.Color(.92,.64,.08),new T.Color(.94,.76,.18),new T.Color(.88,.42,.05)],green=new T.Color(.50,.58,.40)
// A trough half a metre long, wider at its rim, with the lattice pressed into its front.
export function trough(k:Craft,x:number,z:number,ry:number,w=.50,h=.30,d=.28){
 k.in(x,0,z,()=>{const b=d/2,e=.92;k.box(lead,0,h/2,0,w*e,h,d*e,{b:.01});k.box(dark,0,h-.012,0,w,.035,d,{b:.006});k.box(dark,0,.02,0,w*e+.02,.04,d*e+.02,{b:.004});k.box(earth,0,h+.004,0,w-.05,.01,d-.05,{b:0});if(k.low)return
  for(const s of [1,-1]){const n=5;for(let i=0;i<n;i++)for(const q of [1,-1]){const c=(i-(n-1)/2)*w*e/n;k.beam(dark,[c-q*.045,.05],[c+q*.045,h-.05],s*(b*e+.004),.009,.010,0)}}},{ry})
}
// Heads in cushions that touch, a leaf here and there, some of them over the rim.
export function heads(l:Leaves,x:number,y:number,z:number,w:number,d:number,ry:number,dyes:readonly T.Color[],age=.3){
 const r=l.r,n=l.low?5:11,c=cos(ry),s=sin(ry);for(let i=0;i<n;i++){const u=((i+.5)/n-.5)*w*1.05+.04*(r()-.5),v=(r()-.5)*d*1.15,X=x+u*c+v*s,Z=z-u*s+v*c,R=.066+.030*r(),e=Math.abs(v)/(d*.6),N:P3=[(X-x)*1.8,1,(Z-z)*2.4],Y=y+.12-.07*e+.04*(r()-.5),q=[dyes[(r()*dyes.length)|0],dyes[(r()*dyes.length)|0]];l.low?l.knob('hydrangeas',X,Y,Z,R*1.15,N,{tint:q[0],sway:.06}):l.mophead(X,Y,Z,R,N,q,age+.2*r(),{sway:.06})}
 for(let i=0,m=l.low?4:13;i<m;i++){const a=i*2.4+r(),X=x+.5*w*cos(a)*c,Z=z+.62*d*sin(a);l.card('bigleaf',X,y-.01+.05*r(),Z,.14,.14,{yaw:PI/2-a,pitch:.5+.6*r(),tint:green,ao:.62,sway:.1})}
}
// Small flowers in a mound, loose stalks above it.
export const mound=(k:Craft,l:Leaves,x:number,y:number,z:number,s:number,dyes:readonly T.Color[],name:Parameters<Leaves['dome']>[0]='petunias')=>{l.dome('broad',[x,y,z],[.24*s,.15*s,.18*s],l.low?8:34,.10,{shade:.5,tint:green});l.dome(name,[x,y+.03,z],[.25*s,.17*s,.19*s],l.low?9:44,.085,{shade:.7,tints:[...dyes],from:-.05})}
export const larkspur=(l:Leaves,x:number,y:number,z:number,n:number)=>{const r=l.r;for(let i=0;i<n;i++)l.card(i%3?'foxgloves':'salvia',x+.26*(r()-.5),y,z+.16*(r()-.5),.10,.30+.16*r(),{yaw:r()*6.3,roll:.3*(r()-.5),tint:blues[(r()*3)|0],bloom:true,ao:.95,sway:.4})}
export const green_=(l:Leaves,x:number,z:number,y:number,s:number)=>fern(l,l.r,y,.40*s,l.low?18:72,x,z,[.50,.74,.42],1.1)
// Box that was grown up a stick in a screw, a metre and a half of it.
function spiral(k:Craft,l:Leaves,x:number,z:number,h:number){
 trough(k,x,z,.1*sin(x*9),.42,.34,.40);k.rod(bark,[x,.30,z],[x,.40+h,z],.016,.010,l.low?4:6);const n=l.low?18:46,T_=3.4,p=(t:number):[P3,number]=>{const a=t*T_*2*PI,R=.155*(1-t)+.012;return [[x+R*cos(a),.40+h*t,z+R*sin(a)],.115*(1-.62*t)]}
 for(let i=0;i<n;i+=l.low?1:2){const [q,r]=p(i/n);k.ball(leafy,...q,r*.86,l.low?4:6)}coat({l},2*PI*.085*(T_*2*PI*.10+h)*1.5,l.low?.11:.065,(a,b)=>{const [q,r]=p(a),g=b*2*PI,e=a*T_*2*PI,N:P3=[cos(e)*cos(g),sin(g),sin(e)*cos(g)];return {p:[q[0]+N[0]*r,q[1]+N[1]*r,q[2]+N[2]*r],n:N}})
}
// A ball of bay on a stem that has been wound round another one.
function standard(k:Craft,l:Leaves,x:number,z:number,h:number,R:number){
 const r=l.r;k.turn(terra,[[.13,0],[.17,.02],[.20,.24],[.215,.24],[.215,.29],[.19,.29]],x,0,z,{n:l.low?8:16});k.turn(earth,[[.19,.27],[0,.28]],x,0,z,{n:l.low?6:10});for(const q of [0,PI]){let a:P3=[x+.018*cos(q),.26,z+.018*sin(q)];for(let i=1,n=l.low?3:9;i<=n;i++){const t=i/n,b:P3=[x+.022*cos(q+t*9)+.02*sin(t*4),.26+(h-.26)*t,z+.022*sin(q+t*9)];k.rod(bark,a,b,.014,.013,l.low?4:5);a=b}}
 head({k,l,r},[x+.01,h+R*.7,z],R,.96,'bay',{size:.8})
}
// 0048, 0061: hydrangeas that were dug out of a border with all they have, waist high, more flower than leaf.
const petals=[pinks,milk,blues] as const
function shrub(l:Leaves,x:number,z:number,s:number,dyes:readonly T.Color[]){
 const r=l.r,n=34;l.dome('broad',[x,.24*s,z],[.40*s,.36*s,.34*s],60,.13,{shade:.45,tint:green,from:-.6});for(let i=0;i<n;i++){const t=(i+.5)/n,a=i*2.39996+.4*r(),e=-.28+1.24*t,c=Math.sqrt(Math.max(0,1-e*e)),N:P3=[c*cos(a),e+.25,c*sin(a)],q=[dyes[(r()*dyes.length)|0],dyes[(r()*dyes.length)|0]];l.mophead(x+.43*s*N[0],.30*s+.38*s*e+.03*(r()-.5),z+.37*s*N[2],(.066+.034*r())*s,N,q,.25+.35*r(),{sway:.08})}
 for(let i=0;i<16;i++){const a=i*2.4+r();l.card('bigleaf',x+.42*s*cos(a),.05+.20*r(),z+.38*s*sin(a),.17,.17,{yaw:PI/2-a,pitch:.4+.6*r(),tint:green,ao:.6,sway:.12})}
}
const tub_=painted(0xe9e7df,{rough:.6,wear:.12})
// A standard in a white box with a ball on every corner, as in an orangery.
function boxed(k:Craft,l:Leaves,x:number,z:number,h:number,R:number){standard(k,l,x,z,h,R);k.in(x,0,z,()=>{k.box(tub_,0,.23,0,.46,.38,.46,{b:.004});k.box(earth,0,.422,0,.40,.01,.40,{b:0});for(const u of [-1,1])for(const v of [-1,1]){k.box(tub_,u*.225,.235,v*.225,.06,.47,.06,{b:.004});k.ball(tub_,u*.225,.50,v*.225,[.036,.036,.036],8)}},{ry:.2*(l.r()-.5)})}
type Put=(k:Craft,l:Leaves,x:number,z:number,n:number,side:number)=>void
const sets:Record<string,Put>={
 // 0477: a trough of blue and white at each corner of a spiral, a fern spilling between them.
 blue(k,l,x,z,n,side){const r=l.r;for(let i=0;i<n;i++){const u=x+side*(.10+[0,.62,.34][i]),v=z+[.20,.10,-.34][i],a=.3*(r()-.5);if(i===2){spiral(k,l,u,v,1.10+.2*r());continue}trough(k,u,v,a);heads(l,u,.28,v,.46,.24,a,i?milk:blues);larkspur(l,u,.32,v,l.low?3:9);if(!l.low)heads(l,u+.05,.27,v+.06,.40,.14,a,i?blues:milk)}green_(l,x+side*.40,z+.30,.06,.85)},
 // 0001: red as sealing wax, ferns between.
 red(k,l,x,z,n,side){const r=l.r;for(let i=0;i<n;i++){const u=x+side*(.08+[0,.52,.98][i]),v=z+[.16,.24,.10][i],a=.3*(r()-.5);if(i===1){green_(l,u,v,.12,1.05);k.box(dark,u,.07,v,.34,.14,.24,{b:.01});continue}trough(k,u,v,a,.46,.20,.26);mound(k,l,u,.24,v,.98,reds,'geraniums')}},
 pink(k,l,x,z,n,side){const r=l.r;for(let i=0;i<n;i++){const u=x+side*(.10+[0,.55,.30][i]),v=z+[.18,.06,-.28][i],a=.3*(r()-.5);trough(k,u,v,a,.46,.24,.28);i===1?mound(k,l,u,.28,v,1,milk):mound(k,l,u,.28,v,1.05,pinks,i?'petunias':'geraniums')}green_(l,x+side*.32,z+.34,.05,.8)},
 // 1061: pots of clay in a crowd, and out of them orange and yellow, spears of laurel, ferns that hang over the rim.
 clay(k,l,x,z,n,side){const r=l.r,m=n+(l.low?0:1);for(let i=0;i<m;i++){const u=x+side*(.04+.40*i),v=z+[.20,.34,.16,.30][i%4],R=.165+.03*r();k.turn(terra,[[R*.72,0],[R*.78,.02],[R*.98,.17],[R*1.10,.17],[R*1.10,.225],[R*.96,.225]],u,0,v,{n:l.low?8:18});k.turn(earth,[[R*.97,.205],[0,.215]],u,0,v,{n:l.low?6:10})
  l.dome('broad',[u,.27,v],[.21,.15,.20],l.low?5:26,.11,{shade:.45,tint:new T.Color(.46,.54,.34)});for(let q=0,e=l.low?3:9;q<e;q++){const a=q*2.4+i,s=.05+.14*r();l.card(q%3?'bigleaf':'foxgloves',u+s*cos(a),.26,v+s*sin(a),q%3?.13:.09,.30+.22*r(),{yaw:a,roll:.45*(r()-.5),tint:q%3?new T.Color(.50,.58,.34):new T.Color(.92,.62,.10),bloom:q%3===0,ao:.85,sway:.25})}
  mound(k,l,u,.31,v,.92+.2*r(),golds,(['marigolds','dahlias','petunias'] as const)[i%3]);if(i%2===0)fern(l,r,.24,.30,l.low?9:34,u+side*.05,v+.10,[.52,.72,.36],1.1)}},
 yellow(k,l,x,z,n,side){const r=l.r;for(let i=0;i<min(n,2);i++){const u=x+side*(.12+.56*i),v=z+.16-.10*i,a=.3*(r()-.5);trough(k,u,v,a);mound(k,l,u,.30,v,1.1,golds,i?'petunias':'dahlias')}green_(l,x+side*.42,z+.26,.05,.9)},
 // 0480, 0618: a ball of bay, and nothing else but what stands at its foot.
 bay(k,l,x,z,n,side){standard(k,l,x+side*.16,z+.10,1.10+.12*l.r(),.27);if(n>1){const u=x+side*.62,v=z+.16;trough(k,u,v,.1);heads(l,u,.28,v,.46,.24,.1,milk)}if(n>2)green_(l,x+side*.40,z+.34,.05,.85)}
}
const planted:Partial<Record<string,readonly (keyof typeof sets)[]>>={disc:['blue'],ring:['blue','pink'],hex:['blue'],league:['red','bay'],hedge:['pink','red'],ribs:['pink','blue'],slab:['pink'],farrier:['pink','red'],cabs:['red'],kiosk:['pink','yellow'],sentry:['red','bay'],guard:['pink'],tower:['clay'],rose:['bay'],fret:['bay'],lattice:['bay'],heads:['pink'],horns:['bay','yellow'],scrolls:['bay','clay'],twist:['red'],roofs:['yellow'],shields:['clay']}
const reach:Partial<Record<string,number>>={disc:1.18,ring:1.05,hex:.98,league:.98,hedge:1.18,ribs:.88,slab:1.32,farrier:.66,cabs:1.02,kiosk:.86,sentry:.96,guard:.90,tower:1.06,rose:1.0,fret:.58,lattice:.58,heads:1.02,horns:1.02,scrolls:1.08,twist:.78,roofs:1.24,shields:.80}
export const foot:NonNullable<Forms['foot']>=(k,l,x,z,n,side,seed,form)=>{const list=form&&planted[form]||(['blue','pink','red','yellow','bay'] as const);const at=x+(form?side*((reach[form]??1.22)-1.06):0);sets[list[seed%list.length]](k,l,at,z,n,side)
 if(!form||n<2||k.low||seed%3===2)return
 // Behind it what was over from the gate: a ball of bay in white, a bush of hydrangeas, or both.
 if(seed%2)boxed(k,l,at+side*.98,z-.34,1.34+.16*l.r(),.31);if(seed%3===0)shrub(l,at+side*(seed%2?1.62:1.06),z-.16,1.0+.16*l.r(),petals[seed%5%3])}
// One end of the line: a navy cloth on a frame at the height of a hip, the watch company's cell on its tripod, a trough of blue.
const black=painted(0x17181b,{rough:.5,wear:.1}),navy=painted(0x1f3158,{wear:.2,rough:.4})
export const line:NonNullable<Forms['line']>=(k,l,x,side,end,site)=>{
 const X=x+side*.16,h=1.12;k.box(navy,X,.10+h/2,0,.50,h,.05,{b:.004});for(const b of [1,-1])k.in(X,.10+h/2,b*.0262,()=>k.face(print(site,end?'finish':'start'),0,0,0,.49,h-.02),{ry:b<0?PI:0});for(const u of [-.19,.19])k.box(navy,X+u,.04,0,.06,.08,.62,{b:.006})
 const u=X+side*.52,v=.12,top=1.12,at=(a:number,q:number,y:number):P3=>[u+q*cos(a),y,v+q*sin(a)];for(let i=0;i<3;i++){const a=i*2.09+.5;k.rod(black,at(a,.34,0),at(a,.02,top-.30),.011,.016,5)}k.rod(black,[u,top-.42,v],[u,top,v],.013,.013,6);k.box(black,u,top+.05,v,.075,.12,.10,{b:.004});k.rod(iron(0x2a2d31),[u-side*.04,top+.06,v],[u-side*.07,top+.06,v],.022,.024,8)
 trough(k,X+side*.95,-.06,.05);heads(l,X+side*.95,.28,-.06,.46,.24,.05,end?blues:milk);larkspur(l,X+side*.95,.32,-.06,l.low?2:7)
}
