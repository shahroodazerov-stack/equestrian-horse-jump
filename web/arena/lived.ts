// What people and weather do to a building once it is handed over. A place has
// a habit (surfaces.ts), and every window, roof and stand draws its own lot
// from where it stands, so the same house twice never has the same afternoon.
// Everything goes into the buffers that are there already: no call of its own.
import type * as T from 'three'
import {stops} from '../../content/circuit'
import {identities} from './identity'
import {along,type Body,type P3} from './body'
import type {Face} from './joinery'
import {ageing,habit,paint,type Habit,looksOver} from './surfaces'

const {sin,cos,PI,abs,max,min,round,floor,hypot}=Math
type M=T.Material
const usual:Omit<Habit,'low'>={body:1,age:.7,sag:.05,box:.05,wash:0,cool:0,dish:0,awn:0,cloth:[],thin:0}
// The grand new ones stay clean: dust and rain only.
const habits:Record<string,Partial<Habit>>={
 dublin:{age:.95,sag:.06,box:.07,dish:.03},vejer:{airs:.05,age:.8,sag:.09,box:.10,wash:.06,cool:.03,dish:.03},cascais:{airs:.04,age:.8,sag:.07,box:.08,wash:.04,cool:.04},ramatuelle:{airs:.045,thin:.7,age:.85,sag:.1,box:.10,wash:.07,dish:.02},
 monaco:{airs:.035,age:.6,sag:.03,box:.09,wash:.03,cool:.06,awn:.08,cloth:[0xc0202c,0xf1e6cf,0x3d6b74]},rome:{age:.85,sag:.08,box:.05,cool:.02},rio:{age:.9,wash:.07,cool:.12},mexico:{age:.8,wash:.04,cool:.03},newyork:{age:1,cool:.13},miami:{age:.6,cool:.10},stockholm:{airs:.035,age:.9,sag:.04},
 hamburg:{age:.8,sag:.09,box:.12},rotterdam:{age:.5,sag:.02,box:0},stgallen:{age:.75,sag:.07,box:.12},london:{airs:.04,age:.9,sag:.05,box:.09},versailles:{age:.6,sag:.02,box:0},chantilly:{thin:.6,age:.6,sag:.02,box:0},
 doha:{airs:.03,age:.25,sag:0,box:0},shanghai:{age:.35,sag:0,box:0},glass:{body:0,age:.35,sag:0,box:0},hall:{body:0,age:.15,sag:0,box:0},alula:{age:.6,sag:0,box:0},tokyo:{age:.6,sag:0,box:0},falsterbo:{airs:.045,age:.95,sag:.07,box:.06},sydney:{age:1,sag:.07},
 wellington:{age:.35,sag:.02},labaule:{age:.6,sag:.02,box:0},barcelona:{airs:.03,age:.6,box:.04},athens:{age:.7},hickstead:{age:.9,sag:.08,box:.12},calgary:{age:.75,sag:.05,box:.08},aachen:{age:.4,sag:0,box:0}}
let here=0
export const site=()=>here
export function live(site:number,low:boolean){if(here!==site)looksOver();here=site;const s=stops[site];ageing({...usual,...habits[s?.place??s?.scene??'']??{},low})}

// One lot out of [0,1) for a spot.
export const lot=(p:P3,k=0)=>{const s=sin(p[0]*12.9898+p[1]*39.346+p[2]*78.233+k*21.17)*43758.5453;return s-floor(s)}
const grey=(t:number):P3=>[t,t,t],pick=<Q>(a:readonly Q[],t:number)=>a[floor(t*a.length)%a.length]
export const washed=(b:Body,h:P3|undefined,draw:()=>void)=>{const was=b.hue;b.hue=h;draw();b.hue=was}

// ---------------------------------------------------------------- windows
const cloths=[0xcfc8b6,0xb3ad9e,0xd8d3c6,0x9c9484,0xc7b898],drapes=[0xb9ae9a,0x9a7358,0x7f8c90,0xa25c4c,0x8e8f6c,0xc3b9a5]
const blooms=[0xc9303c,0xd9516b,0xe7e0d6,0xd9702e,0x9c4a9a],shirts=[0xf1eee4,0x9db4c8,0xc8574a,0xe6d28c,0x5b7894,0xdcd6c8]
function tuft(b:Body,p:P3,r:number,c:number){b.turn(paint('canvas',c),p[0],p[2],[[0,p[1]-r],[r,p[1]-r*.1],[r*.7,p[1]+r*.7],[0,p[1]+r]],5)}
// u, v: middle of the sill. w, h: the pane. g: how far the glass stands out of
// the face. rooms: the glass draws its own blinds, so only what hangs outside is added.
export function lived(f:Face,u:number,v:number,w:number,h:number,g:number,rooms=false){
 const {b}=f,p=f.at(u,v,g);if(habit.low||w<.55||w>3||h<.8||h>4.2||hypot(p[0],p[2])>210)return
 const r=(k:number)=>lot(p,k),e=g+(rooms?.016:.005),old=habit.age;for(const s of [-1,1])if(r(3+s)<.7*old+.1)b.drip(f.yaw,f.at(u+s*(w/2+.02-.12*r(6+s)),v-.16,0),.12+.2*r(8+s),.4+1.5*r(9+s)**2,.32+.3*r(1))
 if(rooms){
  // The glass has blinds and lamps of its own behind it. Half curtains, drapes and shades hang close to it.
  const q=r(20);if(q<.09)hang(f,u-w/2,u+w/2,v+.02,v+h*(.42+.1*r(21)),e,pick(cloths,r(22)),.75,r(23));else if(q<.30){const c=pick(drapes,r(22)),k=.12+.2*r(24),j=.12+.2*r(25);hang(f,u-w/2,u-w/2+w*k,v,v+h,e,c,.6,r(23));hang(f,u+w/2-w*j,u+w/2,v,v+h,e,c,.6,r(26))}
  else if(q<.50){const c=pick(cloths,r(22)),d=h*(.15+.7*r(24)**1.4),t=.62+.2*r(25);washed(b,grey(t),()=>b.quad(paint('canvas',c),f.at(u-w/2,v+h-d,e),f.at(u+w/2,v+h-d+.02*(r(26)-.5),e),f.at(u+w/2,v+h,e),f.at(u-w/2,v+h,e),f.way(1,0)))}
 }else if(r(10)<.36){
  // A blind, stopped wherever somebody let go of the cord. Two sashes, two blinds.
  const c=pick(cloths,r(11)),t=.5+.22*r(12),n=w>1.7?2:1;for(let i=0;i<n;i++){const d=h*min(1,.12+.95*r(13+i)**1.6),a=u-w/2+i*w/n+.015,z=u-w/2+(i+1)*w/n-.015,q=.02*(r(15+i)-.5);washed(b,grey(t),()=>b.quad(paint('canvas',c),f.at(a,v+h-d+q,e),f.at(z,v+h-d-q,e),f.at(z,v+h,e),f.at(a,v+h,e),f.way(1,0)));washed(b,grey(t*.55),()=>b.quad(paint('canvas',c),f.at(a,v+h-d+q-.03,e),f.at(z,v+h-d-q-.03,e),f.at(z,v+h-d-q,e),f.at(a,v+h-d+q,e),f.way(1,0)))}
 }else if(r(10)<.62){
  const c=pick(drapes,r(11)),k=.10+.16*r(12),j=.10+.16*r(13);hang(f,u-w/2,u-w/2+w*k,v,v+h,e,c,.55,r(14));hang(f,u+w/2-w*j,u+w/2,v,v+h,e,c,.55,r(15));if(r(16)<.4)hang(f,u-w/2,u+w/2,v+h*.88,v+h,e+.003,c,.5,r(17))
 }else if(r(10)<.67){const x=u+w*(r(12)-.5)*.45,s=min(.17,w*.14);f.box(paint('glass',0xf0c07c),x-s,x+s,v+h*.26,v+h*.26+s*1.5,g,e,'klrtb');f.box(paint('timber',0x4a3626),x-.02,x+.02,v+.04,v+h*.26,g,e,'klr')}
 // A sash pushed up on a warm morning: a dark gap over the sill and a doubled rail.
 if(r(30)<.07&&w<1.7){const y=h*(.16+.22*r(31));f.box(paint('render',0x17181a),u-w/2+.02,u+w/2-.02,v+.02,v+y,g,g+.045,'klrtb');f.box(paint('timber',0xe4e0d4),u-w/2,u+w/2,v+y,v+y+.075,g,g+.06,'klr')}
 if(w>1.9||p[1]<2.2||p[1]>34)return
 const s=r(40);if(s<habit.box)flowers(f,u,v-.1,w*.94,g+.05,r(41));else if(s<habit.box+habit.wash)washing(f,u,v-.25,w+.9,.5,r(42));else if(s<habit.box+habit.wash+habit.cool)cooler(f,u+(r(43)-.5)*.3,v-.78,g);else if(s<habit.box+habit.wash+habit.cool+habit.dish)dish(f,u+w/2+.42,v+h*.7,0,r(44));else if(habit.awn&&r(45)<habit.awn&&h<3)sunblind(f,u,v,w,h,g,pick(habit.cloth!,r(46)),r(47)**.7,r(48))
}
// A blind on two arms outside the window, let down as far as the sun asked for. Rain has run off its corners for years.
function sunblind(f:Face,u:number,v:number,w:number,h:number,o:number,c:number,t:number,s:number){
 const {b}=f,C=paint('canvas',c),q=w/2+.12,d=h*(.22+.62*t),out=.25+.75*t,top=v+h+.12,n=5,k=.9+.14*s;for(let i=0;i<n;i++){const a=u-q+2*q*i/n,e=u-q+2*q*(i+1)/n,g=k*(i%2?.97:1.03);washed(b,grey(g),()=>{b.leaf(C,f.at(a,top-d,o+out),f.at(e,top-d,o+out),f.at(e,top,o+.02),f.at(a,top,o+.02),f.way(0,1));b.leaf(C,f.at(a,top-d-.19,o+out+.01),f.at(e,top-d-.17-.03*(i%2),o+out+.01),f.at(e,top-d,o+out),f.at(a,top-d,o+out),f.way(0,1))})}
 for(const e of [-q,q])b.bar(paint('steel',0x9ba1a2),f.at(u+e,top-d,o+out),f.at(u+e,top-d*1.02-.06,o),.025,.025,false);f.box(paint('sheet',0xd9d8d0),u-q,u+q,top-.02,top+.13,0,o+.12,'k')
}
// What climbs a brick wall when nobody cuts it for thirty years: thick at the foot, in fingers above, round every window.
export function creeper(f:Face,u0:number,u1:number,v0:number,v1:number,seed:number,clear:(u:number,v:number)=>boolean=()=>true,hues=[0x4a7032,0x638644,0x7f9447,0x93512c]){
 if(habit.low)return
 const {b}=f,w=u1-u0,n=round(w*(v1-v0)*11);for(let i=0;i<n;i++){const r=(k:number)=>lot([seed,i,k]),u=u0+w*r(1),e=(u-u0)/w,edge=min(1,5*min(e,1-e)),hi=v0+(v1-v0)*edge*(.66+.26*sin(u*.6+seed)+.16*sin(u*2.3+seed*3)),v=v0+(v1-v0)*r(2)**1.25;if(v>hi*1||!clear(u,v))continue
  const s=.24+.34*r(3),a=6.28*r(4),o=.05+.16*r(5)*(1-.5*(v-v0)/(v1-v0)),q=(k:number):P3=>f.at(u+s*cos(a+k*PI/2)*(k%2?.8:1),v+s*sin(a+k*PI/2),o+.05*(k%2?1:-.4)+.03*sin(a));const t=.8+.75*r(6);washed(b,grey(t),()=>b.quad(paint('canvas',pick(hues,r(7)**1.7)),q(0),q(1),q(2),q(3),f.way(0,1)))}
}
// Cloth in folds: strips in turn light and dark.
function hang(f:Face,u0:number,u1:number,v0:number,v1:number,o:number,c:number,t:number,s:number){
 const n=max(2,round((u1-u0)/.16)),w=(u1-u0)/n;for(let i=0;i<n;i++)washed(f.b,grey(t*(i%2?.8:1.05)*(.95+.1*lot([i,s,u0]))),()=>f.b.quad(paint('canvas',c),f.at(u0+i*w,v0+.02*sin(i*2+s*9),o),f.at(u0+(i+1)*w,v0+.02*sin(i*2+2+s*9),o),f.at(u0+(i+1)*w,v1,o),f.at(u0+i*w,v1,o),f.way(0,1)))
}
export function flowers(f:Face,u:number,v:number,w:number,o:number,s:number){
 const {b}=f,c=pick(blooms,s*7.3%1);f.box(paint(s<.5?'timber':'render',pick([0x6d5136,0xa8593a,0x3f5a48,0xded8c8],s*3.7%1)),u-w/2,u+w/2,v,v+.2,o,o+.22,'k');b.drip(f.yaw,f.at(u+w*.3*sin(s*40),v-.02,0),.3,1.1,.66)
 for(let i=0,n=max(4,round(w/.17));i<n;i++){const t=lot([i,s,3]),p=f.at(u-w/2+(i+.5)*w/n,v+.2+.1*t,o+.06+.14*t);tuft(b,p,.09+.06*t,i%3===1||t<.25?pick([0x4f7034,0x3f5d2c,0x668043],t):c)}
}
// A line below the sill, and what was in the machine this morning.
export function washing(f:Face,u:number,v:number,w:number,o:number,s:number){
 const {b}=f,K=paint('steel',0x55585a);for(const e of [-1,1])b.bar(K,f.at(u+e*w/2,v,0),f.at(u+e*w/2,v,o),.025,.025);b.pipe(paint('fibre',0xd8d4c6),[f.at(u-w/2,v,o),f.at(u,v-.05,o),f.at(u+w/2,v,o)],.008,3)
 let a=-w/2+.1;for(let i=0;a<w/2-.35&&i<6;i++){const t=lot([i,s*50,1]),q=.22+.4*t,h=.38+.5*lot([i,s*50,2]),z=min(w/2-.05,a+q),y=(x:number)=>v-.05*(1-(2*x/w)**2);if(t>.12)washed(b,grey(.86+.2*t),()=>b.leaf(paint('canvas',pick(shirts,lot([i,s*50,3]))),f.at(u+a+.02,y(a)-h,o+.05*(t-.5)),f.at(u+z-.02,y(z)-h*(.92+.1*t),o+.06*(t-.4)),f.at(u+z,y(z),o),f.at(u+a,y(a),o),f.way(0,1)));a=z+.06}
}
// The box of an air conditioner on two brackets, the rust under it, a pipe into the wall.
export function cooler(f:Face,u:number,v:number,o:number){
 const {b}=f,W=paint('steel',0xd9d8d0),K=paint('steel',0x4a4d4e);f.box(W,u-.4,u+.4,v,v+.56,.06,.36,'k');const n=9,c=(t:number,r:number)=>f.at(u-.1+r*cos(t),v+.28+r*sin(t),.365);for(let i=0;i<n;i++)b.tri(K,f.at(u-.1,v+.28,.365),c(2*PI*i/n,.21),c(2*PI*(i+1)/n,.21));for(const e of [-.3,.3])b.bar(K,f.at(u+e,v-.03,0),f.at(u+e,v-.03,.38),.03,.04);b.pipe(paint('fibre',0xcfcabb),[f.at(u+.36,v+.1,.05),f.at(u+.52,v+.3,.03),f.at(u+.5,v+.9+o,.03)],.022,4);for(const e of [-.22,.26])b.drip(f.yaw,f.at(u+e,v-.05,0),.16,1.7,.6)
}
export function dish(f:Face,u:number,v:number,o:number,s:number){
 const {b}=f,W=paint('steel',pick([0xdad9d2,0xb9bab6,0xc9c2b2],s)),n=9,a=.5+.6*s,D:P3=f.way(sin(a)*cos(.6),sin(.6),cos(a)*cos(.6)),c:P3=f.at(u,v,o+.42),X:P3=f.way(cos(a),0,-sin(a)),Y:P3=[D[1]*X[2]-D[2]*X[1],D[2]*X[0]-D[0]*X[2],D[0]*X[1]-D[1]*X[0]],R=.33
 const q=(t:number,r:number):P3=>[0,1,2].map(i=>c[i]+(X[i]*cos(t)+Y[i]*sin(t))*r*R+D[i]*.12*r*r) as unknown as P3;for(let i=0;i<n;i++){const t=2*PI*i/n,z=2*PI*(i+1)/n;b.tri(W,c,q(t,1),q(z,1));b.tri(W,c,q(z,1),q(t,1))}
 b.pipe(paint('steel',0x55585a),[f.at(u,v-.2,0),f.at(u,v-.2,o+.36),c],.022,4);b.pipe(paint('steel',0x55585a),[q(-PI/2,1),[0,1,2].map(i=>c[i]+D[i]*.42) as unknown as P3],.012,3);b.pipe(paint('steel',0x232527),[f.at(u,v-.2,.02),f.at(u+.05,v-1.2,.02),f.at(u-.05,v-2.4-s,.02)],.009,3)
}

// Two shutters on their hinges. Most stand open against the wall, some half,
// some closed, one in twenty has dropped on its lower hinge, one is gone.
export function shutters(f:Face,u:number,v:number,w:number,h:number,m:M,o=.03,louvred=true){
 const {b}=f,p=f.at(u,v,o),r=(k:number)=>lot(p,k),both=r(50),lw=w/2;for(const s of [-1,1]){
  const q=r(52+s);if(!habit.low&&r(55+s)<.025*habit.age)continue
  const shut=both<.13,open=shut?.02+.05*q:both<.2?.35+.5*q:both<.29&&s>0?.04:PI-.03-.16*q*q,drop=!habit.low&&r(58+s)<.06*habit.age?(q-.4)*.12:0,t=1-.2*habit.age*r(60+s)
  const A=(x:number,y:number,z=0):P3=>{const X=lw*x;return f.at(u+s*(w/2-X*cos(open)-z*sin(open)),v+y+drop*x,o+.03+X*sin(open)-z*cos(open))},side=(z:number,flip:boolean,x0:number,x1:number,y0:number,y1:number)=>{const c=[A(x0,y0,z),A(x1,y0,z),A(x1,y1,z),A(x0,y1,z)] as [P3,P3,P3,P3];flip?b.quad(m,c[3],c[2],c[1],c[0],f.way(0,1)):b.quad(m,c[0],c[1],c[2],c[3],f.way(0,1))}
  washed(b,[t,t*1.01,t*1.02],()=>{for(const z of [0,.045])side(z,(s>0)===(z>0),.03,.98,0,h);b.leaf(m,A(.98,0,0),A(.98,0,.045),A(.98,h,.045),A(.98,h,0),f.way(0,1))})
  if(!habit.low&&louvred)washed(b,grey(t*.72),()=>{const n=max(3,round(h/.3));for(const z of [-.006,.051])for(let i=0;i<n;i++)side(z,(s>0)===(z>0),.16,.86,h*(.06+.9*i/n),h*(.06+.9*(i+.45)/n))})
 }
}

// ---------------------------------------------------------------- roofs and gables
// How far an old roof has moved at a spot. Everything on it moves with it.
export const settled=(p:P3):P3=>habit.sag?[p[0],p[1]+habit.sag*(.62+.42*sin(p[0]*.31+p[2]*.27+1.3*sin(p[0]*.11-p[2]*.17))+.2*sin(p[0]*.93-p[2]*1.07)),p[2]]:p
// A ridge follows its roof.
export function crest(b:Body,m:M,a:P3,c:P3,w:number,h:number){const n=habit.sag?max(1,round(hypot(c[0]-a[0],c[2]-a[2])/2.6)):1;for(let i=0;i<n;i++){const p=settled(along(a,c,i/n)),q=settled(along(a,c,(i+1)/n)),t=.86+.26*lot(p,4);washed(b,habit.low?b.hue:grey(t),()=>b.bar(m,p,q,w,h,i===0||i===n-1))}}
// Brick or render, a collar of lead where it leaves the slates, pots that were never bought together.
export function stack(f:Face,u:number,v:number,o:number,w:number,h:number,d:number,m:M,pots:number,cap:M=paint('stone',0xa9a294)){
 const {b}=f,p=f.at(u,v,o),r=(k:number)=>lot(p,k);f.box(m,u-w/2,u+w/2,v,v+h,o-d/2,o+d/2,'bt');f.box(cap,u-w/2-.1,u+w/2+.1,v+h,v+h+.16,o-d/2-.1,o+d/2+.1)
 if(!habit.low)washed(b,grey(.8+.3*r(1)),()=>f.box(paint('zinc',0x8d9599),u-w/2-.05,u+w/2+.05,v+h*.18,v+h*.18+.22,o-d/2-.05,o+d/2+.05,'b'))
 for(let i=0;i<pots;i++){const along_=d>w,t=(i+.5)/pots-.5,q=f.at(along_?u:u+t*w,v+h+.16,along_?o+t*d:o),k=r(10+i),y=.32+.5*k*k,R=.12+.05*r(20+i);if(k<.09)continue;b.turn(paint('brick',pick([0xb9704e,0xa55c3e,0xcdb186,0x8f5138],r(30+i))),q[0],q[2],[[R*1.15,q[1]],[R*.86,q[1]+y*.85],[R*1.08,q[1]+y*.9],[R*1.05,q[1]+y],[R*.7,q[1]+y]],habit.low?5:7)}
 if(!habit.low&&r(5)<.45)aerial(b,f.at(u+w*.3,v+h+.1,o+d*.3),1.5+1.2*r(6),r(7)*6)
}
export function aerial(b:Body,p:P3,h:number,yaw:number){
 const K=paint('steel',0x6f7476),c=cos(yaw),s=sin(yaw),q=(u:number,y:number,t=0):P3=>[p[0]+u*c+t*s,p[1]+y,p[2]-u*s+t*c];b.pipe(K,[p,q(.03,h)],.018,4);b.pipe(K,[q(-.35,h-.12),q(.65,h-.05)],.012,3);for(let i=0;i<5;i++)b.pipe(K,[q(-.3+i*.22,h-.115+i*.014,-.26+.03*i),q(-.3+i*.22,h-.115+i*.014,.26-.03*i)],.007,3)
}
// A cable between two houses hangs in its own curve.
export function wire(b:Body,a:P3,c:P3,drop:number,r=.014){b.pipe(paint('steel',0x1d1f20),Array.from({length:7},(_,i)=>{const t=i/6,p=along(a,c,t);return [p[0],p[1]-drop*4*t*(1-t),p[2]] as P3}),r,3)}
// Water on its way down: a hopper, a pipe with its clips, a piece that was renewed.
export function downpipe(f:Face,u:number,v0:number,v1:number,o=.02,m:M=paint('steel',0x3b4042)){
 const {b}=f,p=f.at(u,v1,o),r=lot(p),z=o+.07,cut=v0+(v1-v0)*(.2+.3*r),n=habit.low?4:6;f.box(m,u-.13,u+.13,v1-.3,v1,o,o+.2,'k');b.pipe(m,[f.at(u,v1-.3,z),f.at(u,cut,z)],.05,n);b.pipe(r<.45?paint('zinc',0xa9b0b1):m,[f.at(u,cut,z),f.at(u,v0+.25,z),f.at(u+.06,v0+.06,z+.14)],.053,n);if(!habit.low){for(let v=v0+1;v<v1-.5;v+=2.1)f.box(m,u-.09,u+.09,v,v+.05,o,z+.055,'k');b.drip(f.yaw,f.at(u+.1,v1-.35,0),.35,2.4,.68)}
}

// Tubes, planks and a torn net before a wall that is being done up this year.
export function scaffold(f:Face,u0:number,u1:number,h:number,o:number,net=0x5f8d78,print=false){
 const {b}=f,low=habit.low,n=max(1,round((u1-u0)/2.4)),w=(u1-u0)/n,m=max(1,round(h/2)),K=paint('zinc',0xa8adae),T=paint('timber',0xb08f62),d=1.05,s=low?4:5
 for(let i=0;i<=n;i++)for(const z of [o,o+d])b.pipe(K,[f.at(u0+i*w,-.2,z),f.at(u0+i*w,h+.4+.8*lot([i,z,h]),z)],.03,s);for(let j=1;j<=m;j++){const v=j*h/m;for(const z of [o,o+d])b.pipe(K,[f.at(u0-.3,v-.08,z),f.at(u1+.3+.3*lot([j,u0,z]),v-.08,z)],.026,s);b.pipe(K,[f.at(u0-.2,v+.95,o+d),f.at(u1+.2,v+.95,o+d)],.024,s);for(let i=0;i<n;i++){if(lot([i,j,u0])<.12)continue;for(let q=0;q<(low?1:4);q++){const z=o+.06+q*(low?0:.24),t=.8+.35*lot([i,j,q]);washed(b,[t,t,t],()=>f.box(T,u0+i*w-.12,u0+(i+1)*w+.1*lot([q,i,j]),v,v+.045,z,z+(low?.95:.22)))}}}
 for(let i=0;i<n;i+=2)b.pipe(K,[f.at(u0+i*w,.1,o+d+.04),f.at(u0+min(n,i+1)*w,h/m*min(m,2),o+d+.04)],.024,s)
 // Netting in lengths of two storeys, tied at the tubes. The wind fills it, the ties hold it, dust and rain lie in the folds.
 // print: the front as it will look, on the sheet in front of it, a little faded and never quite hung straight.
 const C=paint('canvas',print?0xffffff:net),brick:P3=[.27,.095,.06],lime:P3=[.52,.48,.40],dark:P3=[.06,.075,.085],z0=o+d+.05,v0=print?h/m*1.02:0;for(let i=0;i<n;i++)for(let j=print?1:0;j<m;j+=2){const t=lot([i,j,h],7),q=lot([j,i,u0],3);if(!print&&t<.22)continue
  const loose=t>.82,y0=j*h/m+.12,y1=min(h+.35,(j+2)*h/m+.1),x=u0+i*w,nu=low?2:print?8:6,nv=low?3:print?14:9,blow=.10+.2*q,P=(a:number,c:number):P3=>{const held=min(1,6*min(a,1-a)),hem=max(0,1-c*5),swing=loose?hem*hem*(.5+.5*sin(a*5+q*7)):0;return f.at(x+.02+(w-.04)*a+(print?.05*(q-.5)*c:0),y0+(y1-y0)*c-.10*sin(PI*a)*c+swing*.55+.03*sin(a*17+q*9)*(1-c),z0+blow*sin(PI*a)*sin(PI*min(1,c*2%1.001))+.045*sin(a*21+c*5+q*20)*held+swing*.7)}
  const ink=(a:number,c:number):P3=>{const U=x+w*a-u0,V=y0+(y1-y0)*c-v0,W_=u1-u0,k=round(W_/2.5),e=(U/W_*k)%1,r=V%3.05,win=abs(e-.5)<.21&&r>.7&&r<2.6,frame=abs(e-.5)<.29&&r>.5&&r<2.85;return V<.25||frame&&!win?lime:win?(abs(e-.5)<.03||abs(r-1.62)<.1?lime:dark):brick}
  for(let g=0;g<nu;g++)for(let c=0;c<nv;c++){const a0=g/nu,a1=(g+1)/nu,c0=c/nv,c1=(c+1)/nv,tone=(a:number,v:number):P3=>{const y=y0+(y1-y0)*v,tube=min(abs((y/(h/m)+.04)%1-.04)*h/m,min(a,1-a)*w),k=(.80+.2*sin(a*21+v*5+q*20+1.2)*min(1,6*min(a,1-a))+.12*(lot([i,j,8])-.5))*(tube<.06?.84:1)*(1-.34*max(0,1-v*3.2)*(.6+.4*sin(a*9+q*8)))*(1-.16*max(0,1-abs(v-.5)*22)),I=print?low?brick:ink((a0+a1)/2,(c0+c1)/2):[1,1,1] as P3,g_=print?.88:1;return [I[0]*k*g_+(print?.024:0),I[1]*k*g_*.99+(print?.024:0),I[2]*k*g_*.96+(print?.026:0)]}
   const A=P(a0,c0),B=P(a1,c0),D=P(a1,c1),E=P(a0,c1),l=f.way(1,0),T_:[P3,P3,P3,P3]=[tone(a0,c0),tone(a1,c0),tone(a1,c1),tone(a0,c1)];b.tri(C,A,B,D,l,undefined,undefined,undefined,[T_[0],T_[1],T_[2]]);b.tri(C,A,D,E,l,undefined,undefined,undefined,[T_[0],T_[2],T_[3]]);if(loose&&c<3){b.tri(C,A,D,B,l,undefined,undefined,undefined,[T_[0],T_[2],T_[1]]);b.tri(C,A,E,D,l,undefined,undefined,undefined,[T_[0],T_[3],T_[2]])}}}
 // Few folds on Performance, so the windows of the print lie on the cloth one by one.
 if(print&&low){const W_=u1-u0,q=round(W_/2.5),z=z0+.36;for(let i=0;i<q;i++)for(let r=0;v0+r*3.05+2.85<h+.2;r++){const u=u0+(i+.5)*W_/q,v=v0+r*3.05,a=.21*W_/q,t=.8+.22*lot([i,r,h]),lay=(c:P3,e:number,y0:number,y1:number,o:number)=>washed(b,[c[0]*t,c[1]*t,c[2]*t],()=>b.quad(C,f.at(u-e,y0,o),f.at(u+e,y0,o),f.at(u+e,y1,o),f.at(u-e,y1,o),f.way(1,0)));if(v<.5)continue;lay(lime,a*1.38,v+.5,v+2.85,z);lay(dark,a,v+.7,v+2.6,z+.02);lay(lime,.05,v+.7,v+2.6,z+.04)}}
}

// ---------------------------------------------------------------- around the stands
export function bin(b:Body,x:number,y:number,z:number,c=0x3d5146){const p:P3=[x,y,z],t=lot(p);washed(b,grey(.85+.3*t),()=>b.turn(paint('fibre',c),x,z,[[.21,y],[.27,y+.82],[.29,y+.84],[.29,y+.9],[.24,y+.9],[.22,y+.7],[0,y+.7]],9));if(t<.5)b.turn(paint('canvas',0x1e2021),x,z,[[.285,y+.72],[.3,y+.86],[.3,y+.92],[.26,y+.93]],9)}
export function extinguisher(b:Body,x:number,y:number,z:number){const R=paint('steel',0xb8231f),K=paint('steel',0x17191a);b.turn(R,x,z,[[0,y+.02],[.085,y+.03],[.085,y+.42],[.05,y+.5],[.03,y+.52]],8);b.turn(K,x,z,[[.035,y+.5],[.035,y+.57],[0,y+.58]],6);b.bar(K,[x-.02,y+.57,z],[x+.12,y+.6,z],.02,.02);b.pipe(K,[[x+.03,y+.54,z+.03],[x+.12,y+.4,z+.05],[x+.1,y+.14,z+.05]],.012,4)}
export function ladder(b:Body,a:P3,c:P3,side:P3){const m=paint('zinc',0xb5babb),q=(p:P3,k:number):P3=>[p[0]+side[0]*k,p[1],p[2]+side[2]*k],n=round(hypot(c[0]-a[0],c[1]-a[1],c[2]-a[2])/.3);for(const s of [-.2,.2])b.bar(m,q(a,s),q(c,s),.03,.07);for(let i=1;i<n;i++){const p=along(a,c,i/n);b.pipe(m,[q(p,-.2),q(p,.2)],.014,4)}}
// A car that has been parked in a field since nine. Local +u is its nose.
export function motor(b:Body,x:number,y:number,z:number,yaw:number,c:number,tall=0){
 const C=cos(yaw),S=sin(yaw),P=paint('steel',c),G=paint('glass',0x2a363c),K=paint('fibre',0x16181a),q=(u:number,v:number,o:number):P3=>[x+u*C+o*S,y+v,z-u*S+o*C],h=.25*tall
 const line=[[-2.1,.3],[-2.15,.75+h],[-2.0,1.0+h],[-1.5+.0*h,1.05+h],[1.0,.98+h],[1.85,.84+h],[2.12,.62+h*.6],[2.1,.3]],W=(v:number)=>.86-.06*max(0,v-.8),roof=[[-1.95+.35*(1-tall),1.0+h],[-1.55+.5*(1-tall),1.42+h*1.5],[.05,1.44+h*1.5],[.95,.99+h]],R=(v:number)=>.8-.3*max(0,v-1-h)
 for(const [l,w,m] of [[line,W,P],[roof,R,G]] as [number[][],(v:number)=>number,M][]){for(let i=0;i<l.length-1;i++){const [u0,v0]=l[i],[u1,v1]=l[i+1],top=m===G&&i===1;b.quad(top?P:m,q(u0,v0,w(v0)),q(u1,v1,w(v1)),q(u1,v1,-w(v1)),q(u0,v0,-w(v0)))}
  for(const s of [-1,1])for(let i=1;i<l.length-1;i++){const t=[q(l[0][0],l[0][1],s*w(l[0][1])),q(l[i][0],l[i][1],s*w(l[i][1])),q(l[i+1][0],l[i+1][1],s*w(l[i+1][1]))];b.tri(m,...(s>0?[t[0],t[2],t[1]]:t) as [P3,P3,P3])}}
 for(const u of [-1.32,1.32])for(const s of [-1,1]){const n=8,o=s*.88,r=.32+.04*tall;for(let i=0;i<n;i++){const a=2*PI*i/n,e=2*PI*(i+1)/n,A=q(u+r*cos(a),r+r*sin(a),o),B=q(u+r*cos(e),r+r*sin(e),o),M_=q(u,r,o);b.tri(K,...(s>0?[M_,A,B]:[M_,B,A]) as [P3,P3,P3])}}
 for(const s of [-.6,.6]){b.quad(paint('steel',0xa32420),q(-2.17,.72+h,s-.14),q(-2.17,.72+h,s+.14),q(-2.12,.88+h,s+.14),q(-2.12,.88+h,s-.14));b.quad(paint('steel',0xeeeadc),q(2.13,.6+h*.6,s+.16),q(2.13,.6+h*.6,s-.16),q(2.05,.73+h*.7,s-.16),q(2.05,.73+h*.7,s+.16))}
}
// A tent for hire: walls that do not quite hang straight, a roof that sags
// between its poles, guys and pegs. x, z is its middle, l runs along its ridge.
export function marquee(b:Body,x:number,y:number,z:number,yaw:number,l:number,w:number,h:number,rise:number,c=0xf4f2ea,flags=0xb3272d){
 const C=cos(yaw),S=sin(yaw),q=(u:number,v:number,o:number):P3=>[x+u*C+o*S,y+v,z-u*S+o*C],A=paint('canvas',c),low=habit.low,n=max(2,round(l/4)),m=low?2:5,K=paint('timber',0xa98a5e),dirt=lot([x,l,z])
 const P=(i:number,t:number,s:number):P3=>{const u=-l/2+l*i/n,sag=.28*sin(PI*t)+(i%1?.22*(1-t*.6):0);return q(u,h+rise*(1-t)-sag,s*w/2*t)}
 for(let i=0;i<n;i+=.5)for(let j=0;j<m;j++)for(const s of [-1,1]){const t0=j/m,t1=(j+1)/m,k=.93+.09*lot([i,j,s*3+x]);washed(b,[k,k,k*.985],()=>{const [a,d,e,g]=[P(i,t1,s),P(i+.5,t1,s),P(i+.5,t0,s),P(i,t0,s)];s>0?b.quad(A,a,d,e,g):b.quad(A,d,a,g,e)})}
 for(let i=0;i<n;i++)for(const s of [-1,1]){const u0=-l/2+l*i/n+.04,u1=-l/2+l*(i+1)/n-.04,open=lot([i,s,x],2)<.24,k=.86+.12*lot([i,s,z],3)-.08*dirt,v0=open?h*.62:.03,a=q(u0,v0,s*w/2),d=q(u1,v0+(open?.2:0),s*w/2),e=q(u1,h-.05,s*w/2),g=q(u0,h-.05,s*w/2);washed(b,[k,k,k*.97],()=>b.leaf(A,a,d,e,g,[0,1,0]));if(!open&&!low&&lot([i,s,z],4)<.5){const o=s*(w/2+.02),r=[q(u0+l/n*.2,h*.38,o),q(u1-l/n*.2,h*.38,o),q(u1-l/n*.2,h*.78,o),q(u0+l/n*.2,h*.78,o)] as [P3,P3,P3,P3];s>0?b.quad(paint('glass',0x6c7c80),...r):b.quad(paint('glass',0x6c7c80),r[1],r[0],r[3],r[2])}}
 for(const e of [-1,1]){const u=e*l/2,a=q(u,.03,-w/2),d=q(u,.03,w/2),g=q(u,h,-w/2),f=q(u,h,w/2),t=q(u,h+rise,0);b.leaf(A,a,d,f,g,[0,1,0]);b.tri(A,g,f,t);b.tri(A,g,t,f);b.pipe(K,[t,q(u,h+rise+.9,0)],.035,4);if(e>0)b.leaf(paint('canvas',flags),q(u,h+rise+.85,0),q(u+.1,h+rise+.35,.02),q(u+1.15,h+rise+.5,.15),q(u+1.1,h+rise+.75,.1))}
 if(!low)for(let i=0;i<=n;i++)for(const s of [-1,1]){const u=-l/2+l*i/n;b.pipe(paint('fibre',0xd9d2bd),[q(u,h,s*w/2),q(u+.2*(lot([i,s,1])-.5),.05,s*(w/2+1.7))],.016,3);b.pipe(K,[q(u,-.1,s*(w/2+1.7)),q(u,.3,s*(w/2+1.62))],.03,4)}
}
// A cloth in the colours of the place or of a nation that rides there, tied to the front of a stand
// between x0 and x1 by people who came early. At most places there is none, and never in the same
// spot. One knot has slipped, so it hangs askew and bellies where there is nothing to hold it.
const nations=[[0xb3262e,0xf1efe8,0x24427e],[0x1d1d20,0xb3262e,0xd9a92f],[0xb3262e,0xf1efe8,0xb3262e],[0xb3262e,0xdcb03a,0xb3262e],[0x3f86b8,0xf1efe8,0x3f86b8],[0xf1efe8,0xb3262e,0xf1efe8]]
export function tied(b:Body,x0:number,x1:number,y:number,z:number){
 const o=(k:number)=>lot([x0+here*1.7,x1,z+here*.61],k);if(o(5)>.34)return
 const [p,q_]=identities[here].paint,t=o(7),l=2.2+1.5*o(8),x=x0+l/2+.3+(x1-x0-l-.6)*o(6),two=(o(9)<.42?pick(nations,o(10)):o(11)<.5?[p,q_,p]:[q_,p,q_]).map(c=>paint('canvas',c)),s=t<.5?1:-1,n=12,h=.62,q=(u:number,v:number):P3=>{const e=s>0?u:1-u,drop=.3*max(0,(e-.62)/.38)**1.6;return [x+l*(u-.5)+.05*drop,y-drop*(1-.35*v)-.05*sin(PI*min(1,e/.62))-h*v*(1+.05*sin(u*11)),z+.05+.03*sin(u*13+v*2)*v+.05*sin(PI*u)*v]}
 for(let j=0;j<3;j++)for(let i=0;i<n;i++){const m=two[j],g=.92+.12*sin(i*2.1+j);washed(b,grey(g),()=>b.leaf(m,q(i/n,(j+1)/3),q((i+1)/n,(j+1)/3),q((i+1)/n,j/3),q(i/n,j/3),[0,0,1]))}
 for(const [u,v,up] of [[0,0,.12],[1,0,.12],[.62,0,.1]] as number[][]){const p=q(s>0?u:1-u,v);b.pipe(paint('fibre',0xd9d2bd),[p,[p[0]+(u===1?.12:.02)*s,y+up,z]],.008,3)}
}
// A face bent like cloth: at(u,v) from 0 to 1 is where it lies, dark(u,v) how far into a fold.
function cloth(b:Body,m:ReturnType<typeof paint>,n:number,k:number,at:(u:number,v:number)=>P3,dark:(u:number,v:number)=>number){
 const e=.004,slope=(u:number,v:number):P3=>{const p=at(u-e,v),q=at(u+e,v),r=at(u,v-e),s=at(u,v+e),a=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],c=[s[0]-r[0],s[1]-r[1],s[2]-r[2]],o=[a[1]*c[2]-a[2]*c[1],a[2]*c[0]-a[0]*c[2],a[0]*c[1]-a[1]*c[0]],l=Math.hypot(o[0],o[1],o[2])||1;return [o[0]/l,o[1]/l,o[2]/l]}
 const p:P3[]=[],q:P3[]=[],h:P3[]=[];for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){const u=i/n,v=j/k,d=dark(u,v);p.push(at(u,v));q.push(slope(u,v));h.push([d,d,d])}
 for(let j=0;j<k;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,c=a+1,d=c+n+1,f=d-1;b.tri(m,p[a],p[c],p[d],[0,1,0],q[a],q[c],q[d],[h[a],h[c],h[d]]);b.tri(m,p[a],p[d],p[f],[0,1,0],q[a],q[d],q[f],[h[a],h[d],h[f]])}
}
// A coat thrown over a rail: gathered where it bends, wider and in deeper folds further down, the hem no straight line,
// and its sleeves hang lower than the rest. What is narrow is a scarf, with both ends in front of each other.
export function thrown(b:Body,x:number,y:number,z:number,w:number,c:number,t:number){
 // Not canvas: the sun comes through that, and wool under the roof of a stand would shine like a lamp.
 const m=paint('fibre',c),scarf=w<.26,long=scarf?.40+.24*t:.30+.16*t,back=scarf?.30+.3*lot([x,t,1]):long*.86,r=.034,turn=PI*r
 // The way over the rail, from the hem in front to that behind: height, depth, and how far down it hangs there.
 const whole=long+turn+back,over=(v:number):[number,number,number]=>{const s=v*whole;if(s<long)return [y-(long-s),z+r,(long-s)/long];if(s>long+turn)return [y-(s-long-turn),z-r-.004,(s-long-turn)/back];const a=(s-long)/r;return [y+r*sin(a),z+r*Math.cos(a),0]}
 const fold=(u:number,down:number)=>(sin(u*(scarf?9:15)+t*40)+.55*sin(u*(scarf?17:27)+t*23+down*1.4))*(.25+.75*down)
 cloth(b,m,scarf?7:16,11,(u,v)=>{
  const [h,d,down]=over(v),front=v*whole<long+turn/2?1:-1,f=fold(front>0?u:1-u+.37,down),wide=w*(.80+.20*Math.sqrt(down)+.05*sin(t*30)),edge=.045*sin(u*5.1+t*20+front)-.10*max(0,1-abs(u-(t>.5?.10:.88))/.22)*(scarf?0:1)
  return [x+(u-.5)*wide+.010*sin(u*21+t*7)*down+(t-.5)*.05*down,h+edge*down**3,d+front*(.012+.020*f*down**.7+.016*down*(1-down)*4*.5)]
 },(u,v)=>{const [,,down]=over(v),front=v*whole<long+turn/2;return (.90+.17*fold(front?u:1-u+.37,down)*.7)*(front?1:.86)*(1-.12*max(0,1-abs(down-.96)/.04))})
 if(scarf)return
 // Sleeves, flat and empty, bent a little where an elbow was.
 for(const s of [-1,1]){const q=lot([s,x,t]);if(q<.22)continue
  const l=long*(.80+.55*q),X=x+s*w*(.40+.07*q),lean=s*(.05+.05*q),bend=.05*sin(q*20)
  cloth(b,m,9,6,(u,v)=>{const a=-2*PI*u,e=1-v,wide=.066-.022*e+.004*sin(e*13+q*9),thick=.020+.008*sin(e*9+q*5)+.006*e;return [X+lean*e+bend*sin(e*PI)+wide*Math.cos(a),y+r-.012-l*e+.010*sin(a),z+r+.030+.018*(1-e)*.4+thick*sin(a)*(e<.05?.6:1)]},(u,v)=>(.93+.07*sin(v*17+q*8))*(sin(-2*PI*u)<-.2?.72:1)*(1-.16*max(0,1-abs(v-.05)/.05)))
 }
}
void min
