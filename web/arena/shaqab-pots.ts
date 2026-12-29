// What grows in the ring of Al Shaqab, all of it in pots: young date palms, cycads, bamboo, fiddle leaves, white hydrangeas.
import * as T from 'three'
import {M,type Craft} from './fences-craft'
import {fern} from './fence-plants'
import {palm} from './planters'
import type {Leaves} from './planters-leaves'
import {canes} from './planters-trees'

const {PI,sin,cos,min}=Math
export const grey=M('plaster',0x74787b,{size:.6,rough:.86,wear:.2}),terra=M('clay',0xa9583a,{rough:.8}),chalk=M('plaster',0xe4e1da,{size:.6,rough:.8,wear:.2}),rust=M('clay',0x9a4632,{rough:.7}),earth=M('soil',0x3f3227,{size:.4,rough:1,wear:0})
export const green=new T.Color(.52,.60,.42),deep=new T.Color(.40,.52,.36),milk=[new T.Color(1.02,1.0,.94),new T.Color(.95,.96,.86)]
const leafy=[new T.Color(.095,.165,.125),new T.Color(.125,.185,.115),new T.Color(.075,.14,.115)],dry=new T.Color(.62,.44,.26)
// Date palms are blue-green and dull; under white lamps a bright leaf would glow.
export const crown=(l:Leaves,x:number,y:number,z:number,s:number,n:number)=>{const r=l.r;for(let i=0;i<n+2;i++){const old=i>=n,t=old?1:i/n;l.frond('frond',x,y-.02-(old?.08:0),z,s*(old?.58:.78+.34*r()),s*(old?.22:.34),i*2.4+r()*.5,old?-.55-.4*r():1.34-1.22*t+.12*(r()-.5),old?.75:1.05+.9*t,{ao:old?.5:.60+.40*(1-t),dull:.4,tint:old?dry:leafy[i%3]})}}
export const crate=(k:Craft,m:ReturnType<typeof M>,x:number,z:number,w:number,h:number,ry:number)=>k.in(x,0,z,()=>{k.box(m,0,h/2,0,w,h,w,{b:.012});k.box(earth,0,h+.002,0,w-.06,.01,w-.06,{b:0})},{ry})
export const bowl=(k:Craft,m:ReturnType<typeof M>,x:number,z:number,r:number,h:number)=>{k.turn(m,[[r*.66,0],[r*.80,.02],[r*1.0,h*.7],[r*1.02,h],[r*.92,h],[r*.90,h*.9]],x,0,z,{n:k.low?8:18});k.turn(earth,[[r*.92,h*.92],[0,h*.94]],x,0,z,{n:k.low?6:12})}
// White hydrangeas over the rim of a box.
export function white(l:Leaves,x:number,y:number,z:number,s:number){const r=l.r,n=l.low?5:8,w=r()*6.3;for(let i=0;i<n;i++){const a=i*2.39996+w,q=(i?.05*Math.sqrt(i)+.03:0)*s*(.9+.25*r()),R=(.072+.022*r())*s,h=y+.10*s-q*q*2.2+.03*(r()-.5),N:[number,number,number]=[cos(a)*q*5,1,sin(a)*q*5];l.low?l.knob('hydrangeas',x+q*cos(a),h,z+q*sin(a),R*1.1,N,{tint:milk[i&1],sway:.06}):l.mophead(x+q*cos(a),h,z+q*sin(a),R,N,milk,.34+.24*r(),{sway:.06})}
 for(let i=0,m=l.low?3:9;i<m;i++){const a=i*2.4+w,q=(.12+.07*r())*s;l.card('bigleaf',x+q*cos(a),y-.03+.05*r(),z+q*sin(a),.14*s,.14*s,{yaw:PI/2-a,pitch:.5+.5*r(),tint:green,ao:.62,sway:.1})}}
// Fiddle leaves as large as a plate on one stem.
function fig(k:Craft,l:Leaves,x:number,y:number,z:number,h:number){const r=l.r,n=l.low?9:26,lean=.05*(r()-.5);k.rod(M('bark',0x6a5a48,{size:.4}),[x,y,z],[x+lean,y+h*.92,z],.018,.009,l.low?4:7);for(let i=0;i<n;i++){const t=(i+.4)/n,a=i*2.39996+.5*r(),s=.27*(1.05-.35*t)*(.85+.3*r()),q=.045;l.card('bigleaf',x+lean*t+q*cos(a),y+h*(.16+.80*t),z+q*sin(a),s*.92,s*1.15,{yaw:PI/2-a,pitch:1.05-.75*t+.3*(r()-.5),tint:i%3?deep:green,ao:.55+.45*t,sway:.12,bend:.05})}}
export function low_(k:Craft,l:Leaves,x:number,z:number,s:number){fern(l,l.r,.24,.44*s,l.low?24:96,x,z,[.42,.55,.62],1.1)}
const sets:Record<string,(k:Craft,l:Leaves,x:number,z:number,n:number,side:number)=>void>={
 // Three young date palms, the middle one taller, white flowers at the feet of all of them.
 dates(k,l,x,z,n,side){const r=l.r;for(let i=0;i<n;i++){const u=x+side*(.14+[0,.50,.30][i]+.08*r()),v=z+[.02,-.10,.52][i]+.08*(r()-.5),h=[1.02,1.42,.70][i]*(.9+.2*r()),q=.36;crate(k,i%2?chalk:grey,u,v,q,.30,(r()-.5)*.5);palm({k,l,r},u,.29,v,h,.5,0,.05*(r()-.5));crown(l,u,.29+h,v,.60+.10*r(),l.low?9:17);white(l,u+.04,.31,v+.10,.92);if(!l.low)white(l,u-.10,.30,v-.06,.7)}},
 // A palm without a stem in a box of clay.
 cycas(k,l,x,z,n,side){const r=l.r;for(let i=0;i<min(2,n);i++){const u=x+side*(.22+.62*i),v=z+.10*(i?-1:1);crate(k,terra,u,v,.42,.34,.2*(r()-.5));k.ball(M('bark',0x5d4a34,{size:.3}),u,.42,v,[.11,.13,.11],l.low?5:9);crown(l,u,.44,v,.86,l.low?10:22);if(n>1&&!i)white(l,u+side*.24,.30,v+.24,.8)}},
 // Bamboo that has been trimmed at shoulder height, ferns in white boxes before it.
 bamboo(k,l,x,z,n,side){const r=l.r,u=x+side*.30;bowl(k,terra,u,z-.10,.24,.42);canes({k,l,r},1.45+.2*r(),.46,l.low?5:14,[u,.38,z-.10],.46);for(let i=1;i<n;i++){const a=u+side*(i*.46-.2),v=z+.30;crate(k,chalk,a,v,.36,.24,.3*(r()-.5));low_(k,l,a,v,.95);if(i>1)white(l,a+.16,.26,v+.10,.8)}},
 // A tall fiddle leaf in a box of rust red, white flowers under it.
 figs(k,l,x,z,n,side){const r=l.r;for(let i=0;i<min(2,n);i++){const u=x+side*(.20+.50*i),v=z-.06+.22*i;crate(k,i?chalk:rust,u,v,.40,.34,.25*(r()-.5));fig(k,l,u,.33,v,i?.98:1.56+.24*r());white(l,u+.08,.36,v+.10,.86);if(!l.low)white(l,u-.12,.35,v+.02,.74)}},
 // Ferns and white hydrangeas in long white boxes on a mat of grass.
 ferns(k,l,x,z,n,side){const r=l.r;for(let i=0;i<n;i++){const u=x+side*(.20+.44*i),v=z+[.10,-.06,.18][i];crate(k,chalk,u,v,.38,.22,.2*(r()-.5));i===1||n===1?low_(k,l,u,v,1.15):(white(l,u-.07,.24,v,1.05),white(l,u+.13,.23,v+.08,.9))}},
 // A bowl of dark stone with a round bush in it.
 bush(k,l,x,z,n,side){const r=l.r,u=x+side*.34,s=.8+.1*n;bowl(k,M('granite',0x3c3d40,{size:.6,rough:.55}),u,z,.30*s,.44*s);k.ball(M('hedge',0x22381a,{rough:1,wear:0}),u,.66*s,z,[.26*s,.24*s,.26*s],l.low?6:10);l.dome('broad',[u,.62*s,z],[.33*s,.34*s,.33*s],l.low?14:80,.14,{from:-.3,shade:.45});if(n>1){const a=u+side*.52,v=z+.16;crate(k,grey,a,v,.36,.26,.3*r());white(l,a,.28,v,1.1)}}
}
const planted:Partial<Record<string,readonly (keyof typeof sets)[]>>={navy:['dates','dates','cycas'],tall:['ferns'],bridge:['bamboo'],wheels:['bamboo','figs'],petals:['ferns','dates'],screen:['dates','ferns'],ogee:['figs'],orange:['cycas'],star:['figs'],neck:['cycas'],sickle:['ferns','cycas'],doors:['figs','dates'],dhow:['bush'],tower:['cycas','ferns'],carved:['figs'],riders:['bush','ferns'],horses:['bush','ferns']}
// Which wings reach how far out from the poles, so that the pots stand clear of them.
const reach:Partial<Record<string,number>>={navy:1.02,tall:.98,bridge:1.12,wheels:1.48,petals:1.22,screen:.96,ogee:1.18,orange:.80,star:1.02,neck:.88,sickle:.98,doors:1.36,dhow:1.44,tower:.84,carved:1.08,riders:1.06,horses:1.14}
export function pots(k:Craft,l:Leaves,x:number,z:number,n:number,side:number,seed:number,form?:string){
 const list=(form&&planted[form])||(['dates','figs','ferns','bush','cycas','bamboo'] as const);const own=list[seed%list.length],at=x+(form?side*((reach[form]??1.22)-1.22):0);sets[own](k,l,at,z,n,side)
 // 0588: at every second fence a taller one behind, that had been in the hall of the stables the day before.
 if(form&&n>1&&!k.low&&seed%3!==1)sets[(['figs','dates','bamboo'] as const).filter(q=>q!==own)[seed%2]](k,l,at+side*1.02,z-.42,1,side)
}
