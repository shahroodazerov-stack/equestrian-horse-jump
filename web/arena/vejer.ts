// Vejer: the great lawn of the Dehesa de Montenmedio in the weeks of the Sunshine Tour, on a Sunday in March. The sizes come from
// the aerial picture of the PNOA, heights and colours from 366 pictures of the tour; docs/venues/vejer.md has them. The gate is a white
// portal in the fence at +z. On the right a white hall with tables behind glass, a covered and an open stand; on the left a wall of
// cypresses with the flags of the nations before it, the screen on its bank, the stables under pale green cloth behind; tents ahead.
import * as T from 'three'
import {aloft} from './real/aloft'
import type {Corner} from '../../content/small'
import type {Plant as Grown} from '../groves'
import {hedgerow,type Hedge} from '../nature/hedge-face'
import type {Body,P3} from './body'
import {Face} from './joinery'
import {lot,washed} from './lived'
import type {Work} from './parts'
import type {Setting} from './places'
import {barrier,facing} from './real/bits'
import {truck} from './real/trailer-truck'
import {cars,lane} from './real/cars'
import {pavement} from './real/edge'
import {garden} from './real/hedge'
import {cypressWall} from './real/cypress-wall'
import {group} from '../mesh'
import {fill,sans,serif,sign,slope,word,type Pen} from './real/craft'
import {hallScreen} from './real/screen'
import {curtain,dining,front,hall,handrail,pagoda,parasol,skin,stairs} from './real/marquee'
import {fanPalms,type Fan} from './real/fan-palm'
import {along,ribbon,type Panel} from './real/ribbon'
import {cable,crewCorner,edge,gear,mike,press,remote,speaker,steward,tap,tv,type Put} from './real/ringside'
import {today,type Stage} from './real/stage'
import {thujas,type Thuja} from './real/thuja'
import {flags,scaffoldStand,type Pole} from './real/truss'
import {waters} from './real/water'
import {atHome,aside,slabs,under,yard,type Lid} from './real/yard'
import {cabin,container,roofOver,type Opening} from './real/cabins'
import {boardsAt} from './sponsors'
import {mound,turfed} from './sward'
import {paint} from './surfaces'
import {panes} from './real/panes'
import {passers} from './real/ways'

const {sin,cos,PI,max,min,round,floor,abs,hypot}=Math
const navy='#1c2d52'
const white=()=>paint('steel',0xf1f1ec),lime=()=>paint('sheet',0xefeee8),jade=()=>paint('sheet',0xa3b9ad),pale=()=>paint('canvas',0xa7bbae),alu=()=>paint('zinc',0xb2b7b8),cloth=()=>paint('canvas',0xf2f1ec)
const grey=(t:number):P3=>[t,t,t]
const steps=(a:number,b:number,n:number)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n)

// ---------------------------------------------------------------- the white hall
// Fifty metres of it stand between the lawn and the ring of sand, and one looks out on both sides: a base in white boards, a band of
// glass between white posts, and over it cloth that is stretched from arch to arch.
const long={x:36.1,z:12,L:25.5,d:14.4} as const
function whiteHall(k:Work,s:Stage){
 const {b,low}=k,f=new Face(b,long.x,0,long.z,-PI/2),{L,d}=long,v=1.95,W=white(),bay=5.1,n=10
 f.box(paint('fibre',0x8d887d),-L,L,v-.16,v,-d+.3,-.3,'');for(const [g,o] of [[f,-.30],[f.turned(0,0,-d+.3,PI),0]] as const){for(let u=-L;u<L-.1;u+=low?bay:bay/2){const t=.80+.07*lot([round(u*3),o,30]),u1=u+(low?bay:bay/2),rows=low?1:9,rise=(v-.10)/rows;
   // Boards a hand wide, painted every other spring: each has gone its own grey, the lowest are green and brown from the hose.
   for(let i=0;i<rows;i++){const q=t*(.93+.12*lot([round(u*3),i+20*(o?1:0),31]))*(low?1:min(1,.62+.16*i));washed(b,[q,q*(i<2&&!low?1.0:.995),q*(i<2&&!low?.90:.975)],()=>g.box(paint('timber',0xf1efe8),u+.012,u1-.012,.06+i*rise,.06+(i+1)*rise-(low?0:.012),o-.055+(low?0:.010*(lot([round(u*3),i,32])-.5)),o+(low?0:.010*(lot([round(u*3),i,33])-.5)),'kb'))}
   if(!low)g.box(paint('timber',0x3a372f),u+.02,u1-.02,.05,v-.04,o-.062,o-.05,'kb')}front(k,g,-L,L,v,v+2.35,o,W,low);for(let i=0;i<=n;i++){const u=-L+bay*i;g.box(W,u-.07,u+.07,0,v+2.9,o-.04,o+.16,'b')}}
 for(const e of [-1,1]){const g=f.turned(e*L,0,-d/2,e*PI/2);curtain(k,g,-d/2+.3,d/2-.3,.04,v+2.6,0,cloth(),2.4)}
 // Every arch is a pleat in the cloth, between them it hangs a hand lower.
 const top=(u:number,o:number)=>{const t=min(1,max(0,(.9-o)/(d+1.8))),p=((u+L)/bay)%1,e=min(p,1-p)*2;return v+2.55+3.05*sin(PI*t)**.82-.34*sin(PI*min(1,e))**.7*(.35+.65*sin(PI*t))}
 const us:number[]=[];for(let i=0;i<n;i++)for(const q of low?[0,.5]:[0,.06,.2,.5,.8,.94])us.push(-L-.3+(bay+.06)*(i+q));us.push(L+.3)
 skin(k,f,{us,os:steps(.9,-d-.9,low?6:14),h:(u,o)=>top(min(L-.01,max(-L,u)),o),cloth:cloth(),inner:paint('canvas',0xe4e1d8),tone:(u,_o)=>.95+.05*lot([floor((u+L)/bay),3,30])})
 for(let i=0;i<=n;i++){const u=-L+bay*i,m=low?5:10;for(let j=0;j<m;j++){const a=.7-(d+1.4)*j/m,c=.7-(d+1.4)*(j+1)/m;b.bar(W,f.at(u,top(-L,a)-.10,a),f.at(u,top(-L,c)-.10,c),.10,.14,false)}}
 b.bar(W,f.at(-L-.3,v+2.52,.86),f.at(L+.3,v+2.52,.86),.10,.16,false)
 // One looks through it: tables, people who stand up, and the umbrella pines beyond the other glass.
 if(!low)panes(aside(s),[{f,a:-L,c:L,v0:v+.08,v1:v+2.28,o:-.30},{f:f.turned(0,0,-d+.3,PI),a:-L,c:L,v0:v+.08,v1:v+2.28,o:0}],{dim:.24})
 dining(k,f,{u0:-L+1,u1:L-1,o0:-1.2,o1:-6.4,v,rows:low?1:2,w:1.8,gap:1.5,full:.86,seed:321,stand:.15,waiters:5,round:true});
 // Those who stand talk to one another in threes and fours, glass in hand, and only some of them look out: at the pane, elbows on the rail.
 for(let i=0;i<(low?5:19);i++){const r=(j:number)=>lot([i,j,322]),u=-L+1.4+(2*L-2.8)*(i+.75*r(1))/(low?5:19),o=-1.35-1.1*r(2),n=2+floor(3.4*r(3)),R=.42+.10*n;for(let j=0;j<n;j++){const a=2*PI*(j+.35*r(j+10))/n+r(4)*6;k.person(...f.at(u+R*sin(a),v,o+R*cos(a)),false,f.yaw+a+PI+.5*(r(j+20)-.5),'loge')}}
 for(let i=0;i<(low?5:17);i++){const r=(j:number)=>lot([i,j,319]);if(r(4)<.25)continue;k.person(...f.at(-L+1+(2*L-2)*r(1),v,-.62-.12*r(2)),false,f.yaw+.7*(r(3)-.5),r(5)<.45?'leans':'loge')}
 // At its southern end they built a landing with steps, and somebody always stands there with a telephone.
 const g=f.turned(-L-1.7,0,-2.4,0);g.box(paint('timber',0x9a8d78),-1.5,1.5,v-.15,v,-3,0,'b');stairs(k,g.at(0,0,1.9),g.at(0,v,0),1.6,alu());handrail(k,[g.at(-1.5,v,0),g.at(-1.5,v,-3),g.at(1.4,v,-3)],1.0,W);for(let i=0;i<4;i++)k.person(...g.at(-1+.62*i,v,-1.4-.4*lot([i,2,323])),false,f.yaw+(lot([i,1,323])-.5))
}
// ---------------------------------------------------------------- the stands on the right
function rightSide(k:Work){
 const {b,low}=k,W=white(),f=new Face(b,40.7,0,-44,-PI/2)
 // The covered one: five rows under a pale green roof that lies on white posts, its gables open.
 scaffoldStand(k,{x:41.0,z:-44,yaw:-PI/2,w:19.4,rows:5,up:.34,back:.86,first:1.0,full:.92,seed:324,skirt:0xefeee8,aisles:[-3.3,3.3],seat:(u,j)=>lot([round(u*4),j,324])<.05?0xd9d9d2:0xeceae2})
 const J=jade(),I=paint('sheet',0xd8ddd4);slope(k,f,-10.3,10.3,[.9,4.55],[-2.7,5.75],J,I,{rib:.7,edge:W});slope(k,f,-10.3,10.3,[-6.3,4.55],[-2.7,5.75],J,I,{rib:.7,edge:W})
 for(let i=0;i<=4;i++){const u=-9.8+4.9*i;for(const o of [.45,-5.8])f.box(W,u-.06,u+.06,0,4.62,o-.06,o+.06,'b');b.bar(W,f.at(u,4.6,.45),f.at(u,5.62,-2.7),.08,.10);b.bar(W,f.at(u,4.6,-5.8),f.at(u,5.62,-2.7),.08,.10);b.bar(W,f.at(u,4.55,.45),f.at(u,4.55,-5.8),.07,.09)}
 // The open one stands nearer to the tents. On a Sunday it is full an hour before the first horse.
 scaffoldStand(k,{x:41.4,z:-67.4,yaw:-PI/2,w:20.6,rows:8,up:.38,back:.78,first:1.35,full:1.0,seed:325,skirt:0xf0efe9,aisles:[0],plank:0xa7a9a6})
 const o=new Face(b,41.4,0,-67.4,-PI/2);for(let i=0;i<4;i++){const u=-8.2+5.4*i;sign(k,o,'rosette of the tour',u-.5,u+.5,.22,1.22,.14,(c,w,h)=>{fill(c,w,h,'#f0efe9');c.fillStyle='#244a8f';c.beginPath();c.arc(w/2,h/2,w*.44,0,2*PI);c.fill();c.fillStyle='#f0efe9';c.beginPath();c.arc(w/2,h/2,w*.32,0,2*PI);c.fill();word(c,'M',w/2,h*.55,h*.42,'#244a8f',serif,'700')},110)}
 // The cabins of the judges and of the speaker, one on top of the other, and what grew around them.
 const cab=(u:number,o:number,w:number,d:number,v:number,h:number,glass:string,flat=true)=>{const g=f.turned(u,v,-o,0),W2=w/2-.14
  // Where somebody works there are walls round a room, with a shelf for the papers under the window, and not a painted pane.
  if(glass.includes('f')){for(const [u0,u1,v0,v1,o0,o1] of [[-w/2,w/2,0,.95,-.09,0],[-w/2,w/2,h-.28,h,-.09,0],[-w/2,-W2,.95,h-.28,-.09,0],[W2,w/2,.95,h-.28,-.09,0],...(glass.includes('s')?[-1,1].flatMap(e=>{const a=e<0?-w/2:W2,c=e<0?-W2:w/2;return [[a,c,0,.95,-d,-.09],[a,c,h-.28,h,-d,-.09],[a,c,.95,h-.28,-d,-d+.75],[a,c,.95,h-.28,-1.34,-1.24]]}) as [number,number,number,number,number,number][]:[[-w/2,-W2,0,h,-d,-.09],[W2,w/2,0,h,-d,-.09]] as [number,number,number,number,number,number][]),[-W2,W2,0,h,-d,-d+.1]] as (readonly [number,number,number,number,number,number])[])g.box(lime(),u0,u1,v0,v1,o0,o1,'');g.box(paint('timber',0x86745a),-W2,W2,0,.06,-d+.1,-.09,'b');g.box(paint('timber',0xb8ab92),-W2,W2,.80,.84,-.62,-.09,'')
   for(let i=0;i<4;i++){const x=-W2+.35+(2*W2-.7)*(i+lot([i,u,5])*.5)/3.6;if(i%2)g.box(paint('sheet',0x1d1f22),x-.24,x+.24,.86,1.16,-.42,-.39,'b');else g.box(paint('render',0xf2f1ea),x-.12,x+.10,.84,.87,-.40,-.12,'b')}}
  if(glass.includes('s'))for(const e of [-1,1]){const u0=e<0?-w/2-.02:w/2-.02;for(const o of [-.12,-.68])g.box(W,u0,u0+.04,.95,h-.28,o-.035,o+.035,'');g.box(W,u0-.03,u0+.07,.93,.98,-d+.7,-.05,'');g.box(paint('steel',0x9aa09e),u0+.005,u0+.035,.98,h-.3,-1.80,-1.76,'');g.box(paint('sheet',0xd7d3c6),e<0?-W2+.02:W2-.05,e<0?-W2+.05:W2-.02,1.05,1.75,-d+.12,-d+.62,'')}
  if(flat)g.box(paint('sheet',0xd9dad4),-w/2-.12,w/2+.12,h,h+.12,-d-.12,.35,'');if(glass.includes('f')){for(let i=0;i<=3;i++){const x=-w/2+.2+(w-.4)*i/3;g.box(W,x-.035,x+.035,.95,h-.28,.03,.06,'kb')}}}
 // Below a room of white panels with the marks of the tour on it, above one that is open to the ring, and over both a hipped roof of green sheet on dark
  // posts, wide enough that nobody up there needs to shut a window when it rains (0112, 0132).
  const badge=(at:number,h=1.5,v=.62):Opening=>({kind:'print',at,w:.44,h,v,name:'badge on the cabins',draw:(c,w,h)=>{fill(c,w,h,'#24468c');c.fillStyle='#f1f0ea';c.beginPath();c.ellipse(w/2,h*.36,w*.33,w*.42,0,0,2*PI);c.fill();word(c,'M',w/2,h*.365,w*.46,'#24468c',serif,'700');c.fillStyle='rgba(241,240,234,.75)';for(let i=0;i<3;i++)c.fillRect(w*.26,h*(.66+.07*i),w*(.48-.10*i),h*.018)}})
  const D=paint('steel',0x33373a),low_=f.turned(14.2,0,-1.0,0);cabin(k,low_,{w:5.6,d:4.0,h:2.7,wall:0xefeee8,skin:'panels',seed:3241,front:[badge(-2.1),badge(-.75),{kind:'window',at:.75,w:1.15,v:1.0,h:1.05,bars:true},badge(2.2)],left:[badge(-1.2),{kind:'door',at:.7,w:.92}],right:[{kind:'window',at:.2,w:1.2,v:1.0,h:1.05},{kind:'grille',at:-1.4,w:.6}],roof:false})
  f.box(paint('timber',0x8d8676),11.2,17.2,2.70,2.82,-5.2,-.8,'');/* Windows round three sides, as on 0112 and 0132: from the middle of the ring one looks at it from the side. */cab(14.2,1.55,4.5,2.9,2.82,2.35,'fs',false);for(const u of [11.35,14.2,17.05])for(const o of [-.92,-5.08])f.box(D,u-.055,u+.055,2.82,5.35,o-.055,o+.055,'tb');handrail(k,[f.at(11.3,2.82,-.86),f.at(17.1,2.82,-.86)],.95,W);for(const u of [11.3,17.1])handrail(k,[f.at(u,2.82,-.86),f.at(u,2.82,-5.1)],.95,W)
  roofOver(k,f.turned(14.2,0,-.85,0),5.9,4.3,5.45,{kind:'hip',rise:1.35,eave:.85,cover:0x9cb8aa,trim:0xeff0ea,pipes:[0,2]})
  cab(18.95,.6,2.4,2.6,0,2.6,'f',false);roofOver(k,f.turned(18.95,0,-.6,0),2.4,2.6,2.62,{kind:'hip',rise:.62,eave:.34,cover:0x9cb8aa,trim:0xeff0ea,pipes:[1]})
  cabin(k,f.turned(21.9,0,-2.6,0),{w:2.6,d:4.6,h:2.55,wall:0xe9e8e1,skin:'panels',seed:3242,machines:1,front:[{kind:'door',at:-.55,w:.88,colour:0xc8ccca},{kind:'grille',at:.75,w:.5,v:1.7}],right:[{kind:'window',at:.6,w:1.3},badge(-1.3)],left:[badge(1.2)]});stairs(k,f.at(17.2,0,-6.6),f.at(17.2,2.8,-3.4),.9,alu());for(let i=0;i<4;i++)k.person(...f.at(12.7+1.0*i+.2*lot([i,7,341]),i===2?2.88:2.98,-2.5-.25*lot([i,8,341])),i!==2,f.yaw+.3*(lot([i,9,341])-.5));k.person(...f.at(18.7,.06,-1.6),false,f.yaw+.2)
 b.pipe(W,[f.at(22.6,0,-1),f.at(22.6,6.4,-1)],.05,6);f.box(paint('steel',0x2a2e30),22.35,22.85,5.5,6.4,-1.2,-.7,'')
 // Two long roofs towards the gate, the flat white house behind the open stand, and the one with the kitchen.
 const g=new Face(b,40.2,0,59,-PI/2);for(let i=0;i<=5;i++)for(const q of [0,-5.2])g.box(W,-9.8+3.92*i-.06,-9.8+3.92*i+.06,0,3.3,q-.06,q+.06,'b');slope(k,g,-10.2,10.2,[.5,3.3],[-2.6,4.35],J,I,{rib:.7,edge:W});slope(k,g,-10.2,10.2,[-5.8,3.3],[-2.6,4.35],J,I,{rib:.7,edge:W});dining(k,g,{u0:-9.4,u1:9.4,o0:-.7,o1:-4.8,rows:1,w:1.7,gap:1.5,full:.7,seed:326,stand:.2,waiters:2})
 // The office of the tour: cream plaster, barred windows, a low roof of pale sheet with its gutters (0158).
 const row=(n:number,every:number,kinds:readonly Opening['kind'][],w=1.25):Opening[]=>Array.from({length:n},(_,i)=>{const kind=kinds[i%kinds.length];return {kind,at:(i-(n-1)/2)*every,w:kind==='door'?.95:kind==='shutter'?2.6:w,...(kind==='window'?{v:1.15,h:.85,bars:true,panes:2}:{})}})
 cabin(k,new Face(b,46.2,0,-74.5,-PI/2),{w:21,d:5.9,h:3.1,wall:0xd8d2c2,skin:'plaster',seed:3243,plinth:0x8f887a,front:row(7,2.9,['window','window','door']),left:row(2,2.4,['window']),right:row(1,2,['door']),back:row(5,3.8,['window']),roof:{kind:'gable',rise:1.35,eave:.5,cover:0xd6d0be,trim:0xe9e7de,pipes:[0,1,2]}})
 cabin(k,new Face(b,69.1,0,-65.6,PI),{w:25,d:6.2,h:2.9,wall:0xeceae3,skin:'panels',seed:3244,machines:0,front:row(8,3,['door','window','window']),back:row(7,3.4,['window','grille']),right:[badge(-1.4),badge(1.4)],left:[badge(-1.4),badge(1.4)],roof:{kind:'hip',rise:1.5,eave:.6,cover:0x9cb8aa,trim:0xeff0ea,pipes:[0,1,2,3]}})
 hall(k,new Face(b,83,0,-56,PI/2),{u0:-2.4,u1:2.4,d:29.8,h:2.7,rise:1.1,bay:4.9,roof:'along',sides:'wwww',inner:0xe9e6dc,hem:.4});hall(k,new Face(b,76.5,0,58,PI/2),{u0:-2,u1:2,d:19.5,h:2.5,rise:1.0,bay:4.9,roof:'along',sides:'wwww',inner:0xe9e6dc,hem:.4})
 // The shed for the poles and the tractors: ribbed sheet, three gates that roll up.
 cabin(k,new Face(b,85.5,0,-67.5,-PI/2),{w:23,d:20.5,h:5.2,wall:0xe4e3da,skin:'ribs',seed:3245,plinth:0x8d8a82,front:[{kind:'shutter',at:-7,w:4.2,h:3.9},{kind:'shutter',at:0,w:4.2,h:3.9},{kind:'shutter',at:7,w:4.2,h:3.9}],right:row(5,3.6,['window','grille'],1.6),left:row(5,3.6,['window','door','window'],1.6),roof:{kind:'gable',rise:2.3,eave:.5,cover:0x9cb8aa,trim:0xe7e8e2,pipes:[0,1]}})
 // The kiosk behind the clipped hedge: white boards, a hipped roof of grey felt, a green lantern on top (0037). The picture does not say where; there is room for it by the way in.
 cabin(k,new Face(b,43.6,0,76,-PI/2),{w:7.6,d:7.6,h:2.55,wall:0xf0eee6,skin:'boards',seed:3246,front:[{kind:'shutter',at:-1.5,w:2.4,h:2.2,colour:0xe7e5dc},{kind:'door',at:1.9,w:.92}],right:[{kind:'window',at:0,w:1.5}],left:[{kind:'window',at:-1.2,w:1.2},{kind:'window',at:1.4,w:1.2}],roof:{kind:'hip',rise:1.75,eave:.75,cover:0x7f7a72,skin:'felt',trim:0xe9e6dd,pipes:[1],lantern:{s:1.7,h:.62,rise:.72,wall:0x5d7d6b}}})
}
// ---------------------------------------------------------------- the tents at the far end
const ends:readonly Corner[]=[[-38.3,-110.0],[-15.9,-105.4],[12.6,-96.9],[26.2,-92.8],[36.8,-89.9]]
function tents(k:Work){
 const {b,low}=k,W=white(),part=(i:number)=>{const q=facing(b,ends[i],ends[i+1],0,1.8);return {f:q.f,L:q.L}}
 const a=part(0);hall(k,a.f,{u0:.2,u1:a.L-.2,d:5.6,h:3.0,rise:.8,bay:4.6,roof:'along',sides:'owww',inner:0xe9e6dc,hem:.45});dining(k,a.f,{u0:.8,u1:a.L-.8,o0:-.8,o1:-4.6,rows:1,w:1.8,gap:1.4,full:.8,seed:327,stand:.2,waiters:2})
 const c=part(1);hall(k,c.f,{u0:.2,u1:c.L-.2,d:8.6,h:3.2,rise:2.3,bay:4.9,roof:'along',sides:'owww',inner:0xe9e6dc,hem:.45});dining(k,c.f,{u0:1,u1:c.L-1,o0:-1,o1:-6.6,rows:low?1:2,w:1.8,gap:1.5,full:.86,seed:328,stand:.2,waiters:4,round:true})
 // Between the tents a roof of grey sheets on thin posts, benches under it and the counter of the bar.
 const e=part(2);for(let i=0;i<=4;i++)for(const o of [-.1,-5.3])e.f.box(W,.3+(e.L-.6)*i/4-.05,.3+(e.L-.6)*i/4+.05,0,3.1-.05*o*-.4,o-.05,o+.05,'b');slope(k,e.f,0,e.L,[.4,3.22],[-5.8,2.92],paint('sheet',0x8b959a),paint('sheet',0xb8bfbf),{rib:1.05,edge:W});e.f.box(paint('timber',0x7c5f42),3,10.6,0,1.08,-4.9,-4.3,'b');e.f.box(paint('timber',0xb18d64),2.9,10.7,1.08,1.14,-5.0,-4.2,'');for(let i=0;i<(low?10:34);i++){const r=(j:number)=>lot([i,j,329]);k.person(...e.f.at(.8+(e.L-1.6)*r(1),.03,-.5-3.4*r(2)),false,e.f.yaw+(r(3)-.5)*2.6,'loge')}
 const g=part(3);for(const u of [2.6,7.9])pagoda(k,g.f,{u,s:5.1,h:2.6,rise:2.9,walls:'k'});for(let i=0;i<(low?5:16);i++){const r=(j:number)=>lot([i,j,330]);k.person(...g.f.at(.6+9.6*r(1),.03,-.6-3*r(2)),false,g.f.yaw+(r(3)-.5)*2)}
 // Chairs on the grass before them, behind boxes with flowers.
 for(const [q,w,seed] of [[a,a.L,331],[c,c.L,332]] as const)for(let u=1.2;u<w-1;u+=low?2.6:1.3){const t=lot([round(u*7),seed,1]);if(t<.68)k.person(...q.f.at(u,.02,1.0+.5*lot([round(u*7),seed,2])),t<.34,q.f.yaw+(t-.3)*.8,'loge')}
 parasol(k,...c.f.at(5,.0,1.0),1.7,2.5,0xf0ede4,333);parasol(k,...c.f.at(22,.0,1.1),1.7,2.5,0xf0ede4,334)
}
// ---------------------------------------------------------------- the left side
// Letters a metre high, sawn from foam and painted white, stand on the bank under the screen. [x, y] of each stroke in a cell of 1 by 1.
const strokes:Record<string,readonly (readonly [number,number])[][]>={M:[[[.06,0],[.06,1]],[[.06,1],[.5,.34]],[[.5,.34],[.94,1]],[[.94,1],[.94,0]]],O:[[[.30,0],[.08,.26],[.08,.74],[.30,1],[.70,1],[.92,.74],[.92,.26],[.70,0],[.30,0]]],N:[[[.10,0],[.10,1]],[[.10,1],[.90,0]],[[.90,0],[.90,1]]],T:[[[.5,0],[.5,.92]],[[.02,.92],[.98,.92]]],E:[[[.14,0],[.14,1]],[[.14,.08],[.90,.08]],[[.14,.5],[.80,.5]],[[.14,.92],[.90,.92]]],D:[[[.10,.0],[.10,1]],[[.10,.92],[.55,.92],[.90,.66],[.90,.34],[.55,.08],[.10,.08]]],I:[[[.5,0],[.5,1]]]}
function letters(k:Work,f:Face,text:string,u:number,v:number,o:number,H:number){
 const m=paint('fibre',0xf7f6f2),w=H*.70;let x=u;for(const c of text){const W=c==='I'?w*.42:c==='M'?w*1.12:w;for(const line of strokes[c]??[])for(let i=1;i<line.length;i++){const p=line[i-1],q=line[i],at=([a,e]:readonly [number,number])=>f.at(x+(c==='I'?W/2:a*W),v+e*H,o);p[0]===q[0]?k.b.bar(m,at(p),at(q),H*.21,.22):k.b.bar(m,at(p),at(q),.22,H*.19)}x+=W+H*.32}return x-u
}
const hump=(x:number,z:number)=>{const e=(a:number,c:number,t:number)=>{const q=min(1,max(0,(t-a)/(c-a)));return q*q*(3-2*q)};return .95*e(-31.9,-34.6,x)*e(9.5,6,abs(z))-.05}
const wall={x:-37.6,z:0,w:7.2,h:3.2,v:2.25} as const
function leftSide(k:Work,s:Stage){
 const {b,low}=k,f=new Face(b,wall.x,0,wall.z,PI/2),W=white(),w=wall.w/2
 mound(aside(s),turfed('gades',{as:'vejer',bare:0x9a8a5e,wild:.06}),{x0:-40,x1:-31.6,z0:-10,z1:10,nx:low?8:18,nz:low?10:26,h:hump,name:'Bank under the screen'})
 // Behind the gate the lawn goes on to the sand. It is mown less there, and the way of the horses is trodden to the earth in places.
 const swell=(x:number,z:number)=>.014+.02*(sin(x*.31+z*.17)+1)*(sin(z*.43-x*.12)+1)*.25*min(1,(z-60.1)/3)
 mound(aside(s),turfed('gades',{as:'vejer',bare:0x9a8a5e,wild:.22,scar:[gateway+.1,77.5,1.35,15.5]}),{x0:-44,x1:36.4,z0:60.1,z1:93,nx:low?20:54,nz:low?10:30,h:swell,name:'Turf behind the gate'})
 // The screen in a frame like that of a picture, five boards of plain white, the name of the place over it (0182). It has stood there for some winters.
 const side=1.42,over=1.66,top=wall.v+wall.h;f.box(paint('steel',0x15181b),-w-.10,w+.10,wall.v-.10,top+.10,-.30,-.03,'')
 for(const e of [-1,1])f.box(cloth(),e<0?-w-side:w+.03,e<0?-w-.03:w+side,wall.v-1.30,top+over,-.55,.10,'b');f.box(cloth(),-w-.03,w+.03,top+.03,top+over,-.55,.10,'');f.box(cloth(),-w-.03,w+.03,wall.v-1.30,wall.v-.03,-.55,.10,'b')
 sign(k,f,'over the screen',-3.1,3.1,top+.34,top+1.50,.105,(c,W_,H)=>{fill(c,W_,H,'#f2f1ec');word(c,'MONTENMEDIO',W_*.50,H*.40,H*.50,'#2c3f63',sans,'700',.04);word(c,'Vejer de la Frontera, Cádiz',W_*.50,H*.80,H*.22,'#5d6a7e',sans,'400',.02)},90)
 for(let i=0;i<(low?0:4);i++){const u=-w-side+(2*w+2*side)*[.14,.36,.63,.86][i];f.box(paint('steel',0xc9c7bf),u-.006,u+.006,i%3?top+.05:wall.v-1.25,top+over,.10,.103,'')}
 for(const e of [-1,1])for(const u of [1.4,3.2])b.bar(alu(),f.at(e*u,wall.v+3.4,-.5),f.at(e*u,.1,-2.6),.08,.08)
 const g=new Face(b,-33.35,0,0,PI/2),L=letters(k,g,'MONTENMEDIO',0,60,0,.92);letters(k,g,'MONTENMEDIO',-L/2+.05,.40,.0,.92);
 // The small stand of scaffold near the tents, and the yard with the cabin where they keep the poles.
 scaffoldStand(k,{x:-38.6,z:-84.6,yaw:PI/2,w:16.6,rows:4,up:.36,back:.82,first:.7,full:.62,seed:335,plank:0xb1b2ae})
 const c=new Face(b,-31.0,0,46.8,PI-.72);container(k,c,{w:6.06,wall:0xe6e4da,doors:'side',seed:3247});for(let i=0;i<4;i++)b.bar(paint('timber',[0xf0efe8,0xc62f2a,0xf0efe8,0x2f63b0][i]),c.at(-3+.05*i,.10+.11*(i%2),1.0+.16*i),c.at(.6,.10+.11*(i%2),1.0+.16*i),.10,.10);for(let i=0;i<5;i++)c.box(paint('timber',[0x3f7d4a,0xe8e6dc,0xc3482c,0xe8e6dc,0x24457f][i]),1.4+.36*i,1.62+.36*i,0,1.5,.7+.2*i,.78+.2*i,'b')
 barrier(k,[[-39,58],[-39,40]])
}
// Left of the screen a fence of heather stems, bound on wire between posts, and before it the row of small cypresses that were to hide it one
// day and are each a different size (0182). Behind it lies the roof under which they feed.
const heath=(c:Pen,W:number,H:number)=>{const r=(i:number,j:number)=>lot([i,j,361]);fill(c,W,H,'#877561');for(let i=0;i<W*3.8;i++){const x=r(i,1)*W,t=r(i,2),y=H*(.02+.06*r(i,5)),lean=(r(i,3)-.5)*7;c.strokeStyle=t<.22?`rgba(54,40,36,${.4+.4*r(i,4)})`:t<.62?`rgba(146,123,100,${.4+.5*r(i,4)})`:t<.88?`rgba(190,167,138,${.35+.5*r(i,4)})`:`rgba(126,112,104,.7)`;c.lineWidth=.5+1.1*r(i,6);c.beginPath();c.moveTo(x,H+2);c.quadraticCurveTo(x+lean*.3,H*.5,x+lean,y);c.stroke()}
 const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(40,28,20,.0)');g.addColorStop(.8,'rgba(40,28,20,.10)');g.addColorStop(1,'rgba(30,22,16,.62)');c.fillStyle=g;c.fillRect(0,0,W,H);for(const y of [.13,.48,.84]){c.strokeStyle='rgba(48,38,32,.75)';c.lineWidth=2.4;c.beginPath();c.moveTo(0,H*y);for(let x=0;x<=W;x+=W/6)c.lineTo(x,H*(y+.008*sin(x*.05+y*20)));c.stroke()}}
const screenFence=[[-37.75,10.8],[-37.55,38.2]] as const
function heather(k:Work,s:Stage){
 const {b,low}=k,[[ax,az],[cx,cz]]=screenFence,L=hypot(cx-ax,cz-az),f=new Face(b,(ax+cx)/2,0,(az+cz)/2,PI/2-Math.atan2(cx-ax,cz-az)),n=round(L/2.6),stem=paint('timber',0x85786a),post=paint('timber',0xc9bfa6)
 for(let i=0;i<n;i++){const u=-L/2+L*i/n,w=L/n,h=1.86+.10*(lot([i,1,362])-.5),t=.88+.24*lot([i,2,362]);f.box(stem,u,u+w,.02,h-.03,-.05,0,'b');washed(b,[t,t*(.97+.05*lot([i,3,362])),t*.97],()=>sign(k,f,'heather '+i%3,u,u+w,0,h,.012,heath,110));f.box(post,u-.045,u+.045,0,1.98,-.14,-.05,'b')
  // The ends of the stems stand out over the wire, no two as high.
  if(!low)for(let j=0;j<26;j++){const q=u+w*(j+lot([i,j,363]))/26;b.bar(stem,f.at(q,h-.10,-.02),f.at(q+.06*(lot([i,j,364])-.5),h+.02+.13*lot([i,j,365]),-.02),.014,.014,false)}}
 const trees:Thuja[]=[];for(let i=0;i<(low?12:30);i++){const r=(j:number)=>lot([i,j,366]);if(r(1)<.16)continue;const p=f.at(-L/2+.7+(L-1.4)*(i+.5*r(2))/(low?12:30),0,.40+.10*r(3));trees.push({x:p[0],z:p[2],w:.36+.17*r(4),h:1.52+.52*r(5)*r(7),seed:i+40,lean:.10*(r(8)-.5),upright:true,tint:r(6)<.25?[.50,.53,.66]:[.34,.40,.62]})}thujas(aside(s),trees,low)
 const g=new Face(b,-40.75,0,20.5,PI/2),J=paint('sheet',0xbccab6);slope(k,g,-3.6,3.6,[1.1,2.35],[-1.5,3.75],J,paint('sheet',0xa9b5a4),{rib:.33,edge:white()});for(const u of [-3.3,0,3.3])g.box(paint('timber',0x3b342e),u-.06,u+.06,0,2.5,.7,.82,'b');g.box(paint('timber',0x2b2723),-3.5,3.5,0,3.5,-1.6,-1.5,'')
}
// The stables: ten long roofs of pale green cloth side by side, white walls, an alley between the two halves.
function stables(k:Work){
 const {b,low}=k,C=pale(),W=paint('canvas',0xe9ebe4)
 for(const [x0,x1,z0] of [[-59.4,-50,-78],[-70.2,-59.8,-68.4],[-82,-70.6,-59.6],[-93.6,-82.4,-50.4],[-105.2,-94,-46]] as const)for(const [a,c] of [[z0,30],[42.4,118]] as const){
  const xm=(x0+x1)/2,n=max(1,round((c-a)/(low?18:6))),e=5.0,h=3.0,H=5.5
  for(let i=0;i<n;i++){const p=a+(c-a)*i/n,q=a+(c-a)*(i+1)/n,t=.93+.10*lot([i,x0,336]),P=max(a+e,min(c-e,p)),Q=max(a+e,min(c-e,q)),yp=(z:number)=>h+(H-h)*min(1,min(z-a,c-z)/e);washed(b,[t,t,t],()=>{for(const [x,s] of [[x0,1],[x1,-1]] as const){const A:P3=[x,h,p],B:P3=[x,h,q],D:P3=[xm,yp(q),q],E:P3=[xm,yp(p),p];s>0?b.quad(C,A,B,D,E):b.quad(C,B,A,E,D)}});void P;void Q}
  const f=new Face(b,xm,0,c,0);f.box(W,x0-xm+.1,x1-xm-.1,0,h,-(c-a),0,'bt');for(let z=a;z<c;z+=low?24:12)b.bar(alu(),[xm,H+.04,z],[xm,H+.04,min(c,z+11.8)],.3,.05,false)
 }
}
// ---------------------------------------------------------------- the gate
const gateway=-15.1
function gate(k:Work){
 // The panels are stiff: cloth lets the sun through, and the frame behind it lay on it as torn shade.
 const {b,low}=k,f=new Face(b,gateway,0,60.7,PI),C=paint('sheet',0xeeece6),w=3.55,v=4.35
 for(const e of [-1,1]){f.box(C,e<0?-w:w-1.35,e<0?-w+1.35:w,0,v+1.15,-1.1,0,'b');sign(k,f,'pillar of the gate',e<0?-w+.12:w-1.23,e<0?-w+1.23:w-.12,.5,v-.1,.006,(c,W,H)=>{fill(c,W,H,'#f2f1ec');for(let i=0;i<5;i++){const y=H*(.12+.19*i);if(i%2)word(c,'VEJER',W/2,y,W*.26,'#c0532c',sans,'700',.02);else{c.fillStyle='#244a8f';c.beginPath();c.arc(W/2,y,W*.27,0,2*PI);c.fill();word(c,'M',W/2,y+W*.02,W*.30,'#f2f1ec',serif,'700')}}},80)}
 f.box(C,-w+1.35,w-1.35,v,v+1.15,-1.1,0,'');sign(k,f,'lintel of the gate',-w+.1,w-.1,v+.12,v+1.05,.008,(c,W,H)=>{fill(c,W,H,'#f2f1ec');word(c,'MONTENMEDIO',W/2,H*.54,H*.66,navy,serif,'600',.10)},80)
 // Cloth on a frame of aluminium: its corners and joints, plates and weights on the grass, and the same print for those who wait behind it.
 if(!low){const A=alu(),K=paint('steel',0x4a5054),R=f.turned(0,0,-1.1,PI);for(const q of [f,R])for(const e of [-1,1]){for(const u of [e*w,e*(w-1.35)])q.box(A,u-.03,u+.03,0,u===e*w?v+1.15:v,-.01,.022,'k');for(let y=1.08;y<v;y+=1.08)q.box(A,e>0?w-1.35:-w,e>0?w:-w+1.35,y-.006,y+.006,0,.010,'k')}
  for(const q of [f,R]){q.box(A,-w,w,v+1.10,v+1.16,-.01,.024,'k');q.box(A,-w+1.35,w-1.35,v-.02,v+.03,-.01,.022,'k');for(const u of [-1.1,1.1])q.box(A,u-.006,u+.006,v,v+1.12,0,.010,'k')}
  for(const e of [-1,1]){const s_=f.turned(e*(w-1.35),0,-.55,-e*PI/2);for(let y=1.08;y<v;y+=1.08)s_.box(A,-.55,.55,y-.006,y+.006,0,.010,'k');f.box(K,e>0?w-1.5:-w-.15,e>0?w+.15:-w+1.5,0,.025,-1.3,.2,'b');b.slab(paint('concrete',0xaaa69c),...f.at(e*(w-.42),.21,-1.42),.86,.38,.5,'b');b.slab(paint('concrete',0xa19d93),...f.at(e*(w-.98),.13,-1.38),.42,.22,.44,'b')}
  for(const u of [-1.3,0,1.3]){f.box(K,u-.10,u+.10,v-.10,v-.01,-.65,-.45,'');}}
 for(const q of [f.turned(0,0,-1.1,PI)]){sign(k,q,'lintel of the gate',-w+.1,w-.1,v+.12,v+1.05,.008,(c,W,H)=>{fill(c,W,H,'#f2f1ec');word(c,'MONTENMEDIO',W/2,H*.54,H*.66,navy,serif,'600',.10)},80);for(const e of [-1,1])sign(k,q,'back of the pillar',e<0?-w+.12:w-1.23,e<0?-w+1.23:w-.12,2.1,3.2,.012,(c,W,H)=>{fill(c,W,H,'#f2f1ec');c.fillStyle='#244a8f';c.beginPath();c.arc(W/2,H/2,H*.38,0,2*PI);c.fill();word(c,'M',W/2,H*.52,H*.42,'#f2f1ec',serif,'700')},80)}
 // Beach flags along the fence. The wind from the strait has them all lean one way.
 const feather=(x:number,z:number,i:number)=>{const g=new Face(b,x,0,z,PI+.18*(lot([i,1,337])-.5)),l=.18+.06*lot([i,2,337]);b.pipe(paint('steel',0x2b2e31),[g.at(0,0,0),g.at(l*.4,2.4,0),g.at(l*1.6,4.3,0),g.at(l*2.6+.35,4.7,0)],.018,4);for(const s of [0,1]){const q=s?g.turned(0,0,-.01,PI):g,m=s?-1:1;k.print.quad(...((m>0?[q.at(l*.2,1.1,.01),q.at(l*.2+.72,1.0,.01),q.at(l*2.5+.62,4.35,.01),q.at(l*1.6,4.35,.01)]:[q.at(-(l*.2+.72),1.0,.01),q.at(-l*.2,1.1,.01),q.at(-l*1.6,4.35,.01),q.at(-(l*2.5+.62),4.35,.01)]) as [P3,P3,P3,P3]),k.print.face('feather '+i%2,64,280,(c,W,H)=>{fill(c,W,H,i%2?'#1f3f7e':navy);c.save();c.translate(W/2,H*.52);c.rotate(-PI/2);word(c,'MONTENMEDIO',0,0,W*.50,'#eef0ee',serif,'600',.05);c.restore()}))}}
 for(let i=0;i<9;i++){const x=[-26,-20.6,-9.7,-5.2,3.4,11,19,27.4,34][i];if(!low||i%2)feather(x,61.4+.3*lot([i,3,337]),i)}
 // The white fence, and behind it the piece of lawn on which the next ones walk. Trainers lean on it.
 fence(k,[[-11.4,60.5],[36.2,60.5]]);fence(k,[[-18.9,60.4],[-38.6,58.2]]);/* open where the next one comes from the sand behind it, two posts with a bar that a groom has lifted out */fence(k,[[-38.6,92],[-18.4,92.1]]);fence(k,[[-11.6,92.15],[36,92.4]]);b.bar(white(),[-18.6,.09,92.5],[-15.3,.09,95.6],.045,.14)
 for(let i=0;i<(low?10:30);i++){const r=(j:number)=>lot([i,j,338]);k.person(-12+46*r(1)**1.4,.02,61.2+1.1*r(2),false,PI+.7*(r(3)-.5))}for(let i=0;i<7;i++){const r=(j:number)=>lot([i,j,339]),x=-19+7*r(1)-gateway;/* they wait on both sides of the way of the horses */k.person(gateway+(x<0?min(x,-1.9-r(4)):max(x,1.9+r(4))),.02,64+7*r(2),false,6.3*r(3))}
}
// Three rails of white plastic on posts of the same, as it stands round every paddock in the south.
function fence(k:Work,pts:readonly (readonly [number,number])[]){
 const {b,low}=k,W=white();for(let i=1;i<pts.length;i++){const p=pts[i-1],q=pts[i],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=max(1,round(l/(low?4.8:2.4))),at=(t:number,y:number):P3=>[p[0]+(q[0]-p[0])*t,y,p[1]+(q[1]-p[1])*t];for(let j=0;j<=n;j++)b.bar(W,at(j/n,0),at(j/n,1.36),.12,.12);for(const y of [.42,.82,1.22])b.bar(W,at(0,y),at(1,y),.045,.14)}
}
// ---------------------------------------------------------------- what stands in the lawn
// Two ditches, four and a half metres long, lined with blue. A hedge at each end leads the horse in. White poles lie over one of them, and
// beside the other lean five white staves that somebody once made for a derby.
const ditches=[[19.4,-26.8,0],[-6.6,-8.2,.70]] as const
function ditch(k:Work,wet:ReturnType<typeof waters>,x:number,z:number,yaw:number,staves:boolean){
 const {b,low}=k,f=new Face(b,x,0,z,yaw),E=paint('timber',0xeeeeea),r=(j:number)=>lot([round(x*3),j,346])
 // The lawn has worn down to the earth along its edge, the blue liner is folded over the lip, and it is as full as the last rain left it.
 const shore=(w:number,d:number,rag:number,n:number,s:number):Corner[]=>Array.from({length:n},(_,i)=>{const a=2*PI*i/n,c=cos(a),e=sin(a),q=(Math.abs(c)**7+Math.abs(e)**7)**(-1/7),m=1+rag*(r(i+s)-.5),p=f.at(w*c*q*m,0,d*e*q*m);return [p[0],p[2]]})
 pavement(k,shore(2.43,1.85,.09,38,1),'render',0x62563c,.012);pavement(k,shore(2.31,1.73,.03,30,50),'fibre',0x43708c,.020);wet.lay(shore(2.20,1.62,.03,22,90),{bed:'blue',tone:[.092,.200,.268],depth:.34,slope:.62,y:.026,wind:.6,near:11})
 for(const e of [-1,1]){for(let i=0;i<3;i++)f.box(E,e*2.1-.12,e*2.1+.12,.12+.30*i,.24+.30*i,-.45,.45,'');f.box(E,e*2.1-.07,e*2.1+.07,0,1.0,-.40,-.28,'b');f.box(E,e*2.1-.07,e*2.1+.07,0,1.0,.28,.40,'b')}
 b.bar(E,f.at(-2.0,.62,0),f.at(2.0,.62,0),.10,.10);b.bar(paint('timber',0x5aa4cf),f.at(-1.0,.62,.003),f.at(-.4,.62,.003),.104,.104);b.bar(paint('timber',0x5aa4cf),f.at(.5,.62,.003),f.at(1.1,.62,.003),.104,.104);b.bar(E,f.at(-2.0,.30,.12),f.at(2.0,.30,.12),.10,.10)
 if(staves)for(let i=0;i<(low?3:5);i++){const u=-5.0-.42*i,t=.10*i-.12;b.bar(E,f.at(u,0,-.7+.3*i),f.at(u-.5-t*2,3.0+.28*((i*3)%4),-.5+.24*i),.09,.09)}
}
// Leyland cypresses, planted two strides apart thirty years ago and grown into one (0174, 0182, 0206, 0232). Every few winters a tractor with a saw
// goes by; what has grown since stands out of the top. Behind the feeding roof they stand further back: their heads came up through its sheets. `back`: from the line of the stems to the dark behind them.
const rows:readonly {line:readonly (readonly [number,number])[],h:number,side:1|-1,back:readonly [number,number],seed:number,young?:readonly number[]}[]=[
 {line:[[-42.4,-103],[-42.3,-95]],h:7.0,side:1,back:[1.1,0],seed:3},{line:[[-42.3,-75],[-42.2,-20],[-42.15,13.4],[-45.1,15.2],[-45.1,25.8],[-42.1,27.2],[-42.1,29.2]],h:7.3,side:1,back:[1.1,0],seed:5,young:[14]},{line:[[-42.1,34.6],[-42.2,97]],h:7.1,side:1,back:[1.1,0],seed:8,young:[21]},
 {line:[[111,-48],[110,58]],h:5.4,side:-1,back:[-1,0],seed:11},{line:[[52,60],[108,59]],h:4.9,side:1,back:[0,1],seed:12,young:[9]},{line:[[-40,146],[40,146]],h:5.6,side:1,back:[0,1],seed:13}]
// The land lays every plant on the ground by itself; `up` is how far above that it stands, or below. No plant has a height of its own.
type Plant=Omit<Grown,'y'>&{up?:number}
function windbreak():Plant[]{
 const out:Plant[]=[]
 for(const q of rows){const L=q.line.slice(1).reduce((l,p,i)=>l+hypot(p[0]-q.line[i][0],p[1]-q.line[i][1]),0),far=q.seed>10,step=far?2.5:1.36,n=round(L/step)
  for(let i=0;i<=n;i++){const r=(j:number)=>lot([q.seed*31+i,j,3017]);let u=L*(i+.36*(r(1)-.5))/n,k=0;while(k<q.line.length-2&&u>hypot(q.line[k+1][0]-q.line[k][0],q.line[k+1][1]-q.line[k][1])){u-=hypot(q.line[k+1][0]-q.line[k][0],q.line[k+1][1]-q.line[k][1]);k++}
   const [a,b]=[q.line[k],q.line[k+1]],l=hypot(b[0]-a[0],b[1]-a[1]),t=max(0,min(1,u/l)),aside_=(i%2?.45:-.35)+.5*(r(2)-.5),/* the saw leaves one height, a hand over the frame of the screen on 0182 */h=q.h*(q.young?.includes(i)?.74:1)*(far?.93+.15*r(3):.955+.045*r(3)+.015*sin(i*.7+q.seed)),x=a[0]+(b[0]-a[0])*t+(b[1]-a[1])/l*aside_,z=a[1]+(b[1]-a[1])*t+(b[0]-a[0])/l*aside_
   // The lowest boughs lie on the grass, so the stem stands in the ground.
   out.push({kind:'pine',name:'monterey1',x,up:-.12*h,z,w:h*(far?.76:.50)*(.94+.20*r(4)),h:h*1.12,yaw:r(5)*6.3,open:true,/* (76, 83, 42) with the sun on it in 0182, and black between the boughs; it was (37, 43, 21) */tint:1.36+.95*r(6)**1.8,dye:r(7)<.16?[1.60,1.30,.76]:[1.16,1.09,.84]})
   // The leaders the saw has not met for some winters stand out of it like the teeth of an old comb (0229, 0069).
   if(!far&&r(41)<.50){const e=h*(1.10+.17*r(42)**1.7),d=(r(43)-.5)*1.5;out.push({kind:'pine',name:'monterey1',x:x+(b[0]-a[0])/l*d+.3,up:-.05*h,z:z+(b[1]-a[1])/l*d,w:e*(.13+.09*r(44)),h:e,yaw:6.3*r(46),open:true,tint:1.55+1.0*r(47),dye:[1.16,1.09,.84]})}}}
 return out
}
function hedges(s:Stage){
 const L:Hedge[]=[]
 // Those four one rides past at arm's length: they have real twigs, old wood below and shoots of this month on top.
 const near=garden(30,s.low,30);for(const [i,[x,z,yaw]] of ditches.entries())for(const e of [-1,1]){const r=(j:number)=>lot([i,e,j+30]),p=(u:number,w=0)=>[x+u*cos(yaw)+w*sin(yaw),z-u*sin(yaw)+w*cos(yaw)] as const,line=[0,.45,.9,1.35,1.8].map((u,j)=>[...p(e*(2.55+u),.05*(r(j)-.5)),0,1.42+.12*r(j+5),1.08+.10*r(j+10)] as const);near.bank(line,{loose:1.5,tint:0xe9efcb,heart:0x66793a,soft:.26})
  // The mower does not reach its foot.
  for(let j=0;j<(s.low?0:26);j++){const a=2*PI*j/26,w=e*3.45+1.12*cos(a),q=p(w,.66*Math.sign(sin(a))*Math.abs(sin(a))**.5);near.l.tuft('grass',q[0],0,q[1],.20,.10+.10*lot([j,i,e+40]),2,{ao:.85,tint:new T.Color(1.35+.3*lot([j,i,e+44]),1.22+.2*lot([j,i,e+45]),.55)})}}near.end(s.root)
 // The low one on the right, clipped on Fridays, and the tall one on the left, which nobody can reach any more.
 L.push([38.75,-74,37.95,-21,0,1.30,.85],[37.75,41,37.5,60,0,1.30,.85],[37.4,62,37.4,92,0,1.6,1.0],[-36.9,37,-29.4,48.4,0,1.2,.8],[-29.4,48.4,-21,58.6,0,1.2,.8],[36.7,-86.4,39.6,-80,0,2.6,2.2])
 hedgerow(aside(s),L,s.low)
 // The wall of cypresses behind the flags, open where the stands and the way to the stables are, and lower rows round the other rings: `windbreak` puts the
 // trees there. Behind their boughs it is dark, and no sky comes through below their heads.
 cypressWall(aside(s),rows.map(q=>({line:q.line.map(([x,z])=>[x-(q.back[0]),z+q.back[1]] as const),h:q.h-1.7,side:q.side,deep:.55,gap:2.2,wave:.5,seed:q.seed})),true,'Dark of the wind hedge',.26,true)
}
// ---------------------------------------------------------------- the ground
function ground(k:Work){
 const {b}=k,tar=paint('render',0xa29b90),dirt=paint('render',0xcdbf9f),sand=paint('render',0xd6c8ab),lawn=paint('render',0x66753f),t=(i:number,j:number)=>grey(.93+.12*lot([i,j,340]))
 slabs(b,lawn,[[-44,-111],[-38.4,-109.5],[-38.4,8],[-36,12],[-35.6,38],[-19.6,60],[36,60.2],[36.6,93],[-44,93]],.008,{w:5,d:5,tone:(i,j)=>grey(.90+.18*lot([i,j,341]))});slabs(b,lawn,[[35.4,-92],[38.4,-90],[38.6,60],[35.8,60]],.008,{w:3,d:3,tone:(i,j)=>grey(.88+.18*lot([i,j,342]))})
 slabs(b,dirt,[[-46.6,-160],[-44,-160],[-44,170],[-46.6,170]],.014,{w:2.6,d:6,tone:t});slabs(b,tar,[[-60,-79],[-46.6,-79],[-46.6,170],[-50,170],[-50,-78]],.01,{w:5,d:6,tone:t});slabs(b,tar,[[-110,30],[-46.6,30],[-46.6,42.4],[-110,42.4]],.012,{w:6,d:6,tone:t})
 slabs(b,tar,[[-44,-111],[-15.5,-105.6],[36.8,-90.2],[47,-96],[88,-86],[88,-79],[53,-86],[47,-54],[38.6,-54],[38.6,62],[48.6,62],[48.6,-54],[53,-54],[53,-64],[84,-66],[84,-88],[46,-98],[5,-126],[-4,-168],[-44,-168]],.006,{w:6,d:6,yaw:.2,tone:t})
 // The ring of sand on the other side of the hall, and the one behind the gate where they jump in.
 slabs(b,sand,[[49.4,-52.4],[96,-52.4],[108,-30],[106,55.6],[50.4,55.6]],.018,{w:7,d:6,yaw:.4,tone:(i,j)=>grey(.95+.09*lot([i,j,343]))});slabs(b,sand,[[-38,93],[36,93],[34,142],[-36,142]],.018,{w:7,d:6,yaw:.3,tone:(i,j)=>grey(.95+.09*lot([i,j,344]))});slabs(b,dirt,[[-38.4,38.6],[-36.2,38.6],[-21.2,57.6],[-38.4,57.6]],.02,{w:3,d:3,tone:t})
 fence(k,[[49.2,-52.6],[96,-52.6],[108.2,-30],[106.2,55.8],[50.2,55.8]])
}
// Far to the right the roof over the ring for wet days: padded white cloth between arches four metres apart, each field blown full, the
// seams grey from the rain that runs down them.
function loaf(k:Work){
 const {b,low}=k,D=60,L=38,bays=18,w=2*L/bays,f=new Face(b,139,0,-23,-PI/2),C=paint('canvas',0xe6e4dd),rows=9
 const seam=(q:number)=>{const e=q-floor(q);return min(e,1-e)*2},full=(q:number)=>sin(PI/2*min(1,seam(q)*1.6))**.7,arch=(t:number)=>13*sin(PI*min(1,max(0,t)))**.82
 const os:number[]=[];for(let i=0;i<=(low?7:27);i++)os.push(-D*(.5-.5*cos(PI*i/(low?7:27))))
 const us:number[]=[];for(let i=0;i<bays;i++)for(const q of low?[0,.5]:[0,.05,.2,.5,.8,.95])us.push(-L+w*(i+q));us.push(L)
 const along=(o:number)=>Math.acos(min(1,max(-1,1+2*o/D)))/PI*rows
 skin(k,f,{us,os,h:(u,o)=>arch(-o/D)*(.955+.045*full((u+L)/w)*(.55+.45*full(along(o)))),cloth:C,inner:C,
  tone:(u,o)=>(.80+.20*full((u+L)/w))*(.90+.10*full(along(o)))*(.93+.07*lot([floor((u+L)/w+.001),floor(along(o)),357]))*(.84+.16*min(1,arch(-o/D)/4))})
 // Both ends are upright: the same cloth in strips of five metres, one seam across.
 for(const e of [-1,1]){const g=f.turned(e*L,0,-D/2,e*PI/2),n=12,s=D/n;for(let i=0;i<n;i++){const u0=-D/2+s*i,v=(u:number)=>arch((u+D/2)/D)*.985,strip=(a:number,c:number,t:number)=>{for(const [y0,y1] of [[0,4.6],[4.6,99]]){const A=min(y1,v(a)),B=min(y1,v(c));if(max(A,B)<=y0)continue;washed(b,[t*(y0?1:.93),t*(y0?1:.93),t*(y0?.99:.92)],()=>b.quad(C,g.at(a,min(y0,A),0),g.at(c,min(y0,B),0),g.at(c,B,0),g.at(a,A,0)))}};const t=.95+.05*lot([i,e,358]);if(low)strip(u0,u0+s,t);else{strip(u0,u0+.22,t*.80);strip(u0+.22,u0+1.1,t*.93);strip(u0+1.1,u0+s-1.1,t);strip(u0+s-1.1,u0+s,t*.94)}}}
}
// The house of the club at the end of the lawn: white plaster, a green hipped roof with a lantern, a gallery on posts all along the front.
const house=(k:Work)=>{const f=new Face(k.b,-87,0,-76,.12),{b}=k,o=(n:number,e:number,g:(i:number)=>Opening)=>Array.from({length:n},(_,i)=>({...g(i),at:(i-(n-1)/2)*e})) as Opening[]
 const win=(i:number):Opening=>i%4===1?{kind:'door',at:0,w:1.7,h:2.3,colour:0x4f6f60}:{kind:'window',at:0,w:1.5,v:.75,h:1.45,panes:2,colour:0x4f6f60}
 cabin(k,f,{w:24,d:24,h:3.6,wall:0xf3f0e6,skin:'plaster',plinth:0xb9a98a,seed:3248,front:o(8,2.9,win),right:o(7,3.2,win),left:o(7,3.2,win),roof:{kind:'hip',rise:4.9,eave:2.2,cover:0x9cb8aa,trim:0xeff0ea,pipes:[0,1],lantern:{s:3.4,h:1.0,rise:1.0,wall:0xe9e8e0}}})
 const P=paint('timber',0xe9e6dc);for(let i=0;i<=9;i++)for(const [q,u,z] of [[0,-13.2+i*2.93,1.9],[1,13.9,1.2-i*2.9]] as const){void q;f.box(P,u-.08,u+.08,0,3.32,z-.08,z+.08,'b');if(!k.low)f.box(P,u-.13,u+.13,3.12,3.32,z-.13,z+.13,'b')}
 b.quad(paint('stone',0xb9a58c),f.at(-14,.05,2.1),f.at(14.1,.05,2.1),f.at(14.1,.05,0),f.at(-14,.05,0))}

// The palms of the lawn, two of them older than the show: head, width of the head, girth.
const palms:readonly Fan[]=[{x:-3.9,z:50.8,h:12.4,r:1.75,girth:.24,lean:.5},{x:-2.5,z:54.6,h:11.2,r:1.7,girth:.23,lean:-.3},{x:13.2,z:-23,h:4.3,r:2.05,girth:.36,lean:.1,skirt:8},{x:-37.6,z:12.7,h:5.5,r:2.0,girth:.27,lean:.15,skirt:4},{x:-37.0,z:17.6,h:7.9,r:1.85,girth:.20,lean:-.25,skirt:3},{x:12,z:88,h:6.4,r:1.8,girth:.30},{x:45.8,z:-53.2,h:3.4,r:1.8,girth:.32},{x:54.6,z:-61,h:3.2,r:1.7,girth:.30}]
const poles=():Pole[]=>['ESP','IRL','GBR','GER','BEL','SWE','NED','FRA','ITA','SUI','POR','USA','DEN','NOR','BRA','AUT','POL','CAN'].map((team,i)=>({x:-39.3+.14*lot([i,1,345]),z:i<13?-71+4.75*i+.3*lot([i,2,345]):20.9+4.4*(i-13),h:8.9+.3*lot([i,3,345]),team,w:1.7})).filter(p=>abs(p.z)>8.4)
// Boards of the tour: white with the word of the region in as many colours as it has letters, navy, black, and those of the firms from around.
const marks=(s:Stage):Panel[]=>{const l=boardsAt(s.site),p=(w:number,draw:(c:Pen,W:number,H:number)=>void):Panel=>({w,draw}),plain=(w:number,ground:string,ink:string,text:string,big:number,font=sans,face='700'):Panel=>p(w,(c,W,H)=>{fill(c,W,H,ground);c.font=`${face} ${H*big}px ${font}`;/* a long name in smaller letters, not cut off by the edge */const q=min(1,W*.86/(c.measureText(text).width*1.05));word(c,text,W/2,H*.54,H*big*q,ink,font,face,.03)});return [
 p(5.0,(c,W,H)=>{fill(c,W,H,'#f5f4ef');const t='Andalucía',k=['#d2372c','#e58a1f','#e3b81d','#5fa23a','#2b8f86','#2c6fb3','#5b4a9c','#a63a80','#d2372c'];c.font=`italic 700 ${H*.66}px ${serif}`;c.textBaseline='middle';c.textAlign='left';let x=(W-c.measureText(t).width)/2;[...t].forEach((q,i)=>{c.fillStyle=k[i];c.fillText(q,x,H*(.54+.05*sin(i*2.1)));x+=c.measureText(q).width})}),
 plain(4.8,navy,'#eef0ee','MONTENMEDIO',.62,serif,'600'),plain(3.8,'#17181b','#efece3',l[0].name,.46,serif,'600'),plain(4.0,'#f5f4ef','#244a8f',l[1].name,.40,sans,'700'),plain(3.6,'#f5f4ef','#7a4a24',l[2].name,.44,serif,'600'),plain(3.8,'#1f5b46','#f1efe4',l[3].name,.44,sans,'700'),
 p(4.6,(c,W,H)=>{fill(c,W,H,'#f5f4ef');c.fillStyle='#c0532c';c.beginPath();c.moveTo(W*.07,H*.78);c.lineTo(W*.13,H*.30);c.lineTo(W*.19,H*.78);c.fill();word(c,'Vejer de la Frontera',W*.58,H*.54,H*.42,'#2a2c30',serif,'600',.02)})]}
// Who works here: the crew in the long grass under the flags on the left, a camera before the white hall, photographers by the way in,
// boxes for the sound on the ground before the tents.
const crew=[[-35.0,-21.4,3.0],[33.7,4.6,1.5],[33.6,49.0,1.6],[4.6,-96.2,1.4]] as const
function atWork(k:Work,s:Stage,G:Put[]){
 const e=edge(s.floor),at=(x:number,z:number,by:number,turn=0)=>e.at(along(s.floor,x,z),by,turn)
 crewCorner(k,G,crew[0][0],crew[0][1],PI/2-.12,6,{poles:[0xc62f2a,0xf0efe8],people:4});tv(k,G,crew[1][0],crew[1][1],-PI/2-.1,3,{kind:'camera',shade:true});press(k,G,crew[2][0],crew[2][1],PI+.55,3,4);tv(k,G,crew[3][0],crew[3][1],-.1,8,{kind:'tripod'})
 steward(k,G,-11.7,58.8,PI+.2,7,{shade:0xf0efe8});steward(k,G,-37.0,-52.0,PI/2,12)
 for(const [x,z] of [[-38.5,-33],[-38.5,-66],[-26,-106.4],[-6,-101.7],[22,-93],[37.2,-60],[36.7,-30],[35.6,24],[14,60],[-30,46]] as const)mike(k,...at(x,z,-.55));for(const [x,z] of [[35.6,14],[-38.5,-60],[-2,-100.4]] as const)remote(k,...at(x,z,.14),1.06,x+z)
 for(const [x,z] of [[-19.4,-104.4],[10.6,-95.6],[27.6,-90.8]] as const){const p=at(x,z,-.7,.1);G.push({kind:'speaker',x:p[0],z:p[1],yaw:p[2]})}tap(G,-37.4,-47.6,1.0);cable(k,[[34.4,5.6],[35.1,9],[35.2,20],[35.2,36.4]],{y:.02,r:.012,seed:5})
 G.push({kind:'ambulance',x:41.0,z:44.4,yaw:-PI/2+.06},{kind:'golf',x:40.4,z:-17.0,yaw:-1.9},{kind:'quad',x:-33.4,z:51.4,yaw:2.3},{kind:'barrow',x:-35.2,z:-26.2,yaw:.5},{kind:'cone',x:38.0,z:41.4,yaw:1},{kind:'cone',x:38.1,z:46.6,yaw:2})
}
function* whole(asked:Stage){
 const s=atHome(asked,30)
 const lids:Lid[]=[{x:43.3,z:12,w:15.6,d:51.6,y:5,through:.52},{x:43.4,z:-44,w:7,d:20.6,y:4.6},{x:42.8,z:59,w:6.4,d:20.4,y:3.4},{x:-27,z:-110.4,w:23,d:6,y:3},{x:-2.6,z:-105,w:29.4,d:9,y:3.2},{x:18.4,z:-97.4,w:14,d:6.4,y:3}],open=under(lids),f=s.floor
 const base=yard(s,351,open);ground(base.k);base.end();hedges(s);fanPalms(s,palms);yield
 const big=yard(s,352,open);whiteHall(big.k,s);big.end();yield
 const right=yard(s,353,open);rightSide(right.k);right.end();yield
 const far=yard(s,354,open);tents(far.k);far.end();yield
 const left=yard(s,355,open);leftSide(left.k,s);const wind=flags(s,left.k,poles(),{wind:.5,force:.52});heather(left.k,s);left.end();yield
 const back=yard(s,356,open);stables(back.k);loaf(back.k);house(back.k);for(const [x,z,yaw,c,q] of [[-25,-138,1.4,0xe9e8e2,0x24457f],[-17,-137,1.45,0x2b3038,0x2b3038],[70,-100,1.2,0xe7e6e0,0x7a1f26]] as const)truck(back.k,x,0,z,yaw,{c,cab:q,horses:x<0});back.end();yield
 const in_=yard(s,357,open),wet=waters(s);gate(in_.k);ditches.forEach(([x,z,yaw],i)=>ditch(in_.k,wet,x,z,yaw,i===1));in_.end();yield
 const work=yard(s,359,open),G:Put[]=[];if(today(asked))atWork(work.k,s,G);work.end();gear(s,G);yield
 // The two on show stand where the horse goes by at ten metres.
 cars(s,[...lane([-10,-150],[-42,-150],1,.8),...lane([-6,-160],[-42,-160],2,.7),...lane([50,-90],[80,-80],3,.6)],.04,100);yield
 const b=yard(s,358),p=(x:number,z:number)=>along(f,x,z)
 ribbon(s,b.k.b,f,{panels:marks(s),foot:.05,h:1.0,out:.14,mud:'#6a5f3e',glow:0,back:0xdcdad2,cap:0xeeede7,runs:[
  {from:p(-38.5,-11),to:p(-38.5,-75),show:[0,1,3,0,2,1,6]},{from:p(-38.5,-94),to:p(-38.5,-108),show:[5,0]},{from:p(-38,-108.8),to:p(-16,-104.6),show:[1,1,0,4]},{from:p(-15,-104.3),to:p(12,-96.2),show:[6,2,0,1,5]},{from:p(13,-95.8),to:p(35.4,-89.6),show:[3,0,4]},
  {from:p(37.4,-74),to:p(36.6,-20.5),show:[1,0,5,2,6,0,3]},{from:p(35.6,-13.6),to:p(35.6,37.6),show:[0,1,4,0,3,1]},{from:p(36.3,48),to:p(36.1,59.6),show:[2,6]},{from:p(35.6,60),to:p(-12.4,60),show:[1,3,0,6,2,0,5]},{from:p(-20,59.4),to:p(-35.6,38.4),show:[0,1]}]});b.end()
 const by=passers(s,'vejer'),air=aloft(s,'vejer')
 return {screens:[{x:wall.x+.02,y:wall.v+wall.h/2,z:wall.z,yaw:PI/2,w:wall.w,h:wall.h}],board:hallScreen({aspect:wall.w/wall.h,side:0,bright:asked.night?1.35:1.12,dark:'#24427f',colour:'#d9762b',title:'Gran Premio de Vejer',crest:()=>{}}),seldom:(t:number)=>wind(t/60),step:(q:Float32Array)=>{wet.step(q);by(q[0]/120);air(q[0])},things:[...(today(asked)?crew:[]).map(([x,z,r])=>({x,z,r,h:1.7})),...ditches.map(([x,z])=>({x,z,r:4.4,h:1.1})),{x:13.2,z:-23,r:.5,h:7},{x:-3.9,z:50.8,r:.5,h:12},{x:-2.5,z:54.6,r:.5,h:12},{x:13.4,z:53.4,r:1.6,h:9},{x:15.4,z:55.4,r:1.5,h:8}]}
}
// ---------------------------------------------------------------- what grows
function growth():Plant[]{
 const out:Plant[]=[],r=(i:number,j:number)=>lot([i,j,30]),put=(kind:Plant['kind'],x:number,z:number,h:number,i:number,wide=.72,name?:string)=>out.push({kind,name,x,z,w:h*(wide+.10*(r(i,1)-.5)),h,yaw:r(i,2)*6.3,tint:.84+.24*r(i,3)})
 // Two cypresses beside the tall palms, which fan-palm.ts makes.
 put('cypress',13.4,53.4,10.4,20,.36);put('cypress',15.4,55.4,8.6,21,.40)
 out.push(...windbreak())
 // One old stone pine looks over the hedge just left of the screen, from the field behind it (0182), a smaller one further down.
 put('pine',-76,4.2,14.6,24,.90,'grove1');put('pine',-45,-37,8.8,25,1.05,'grove2')
 // Stone pines with crowns as wide as they are high stand along the road behind the tents. One of them shades the open stand all afternoon.
 ;[[14,-131,12.5],[41,-116.5,14],[51.5,-110,10.5],[65,-103,13],[96,-101,11],[-4,-178,12],[24,-186,13],[60,-150,12],[-60,-100,11],[-68,-92,12],[-76,-68,11],[-92,-66,12],[-58,-128,10],[112,-70,12],[118,10,11],[120,48,12]].forEach(([x,z,h],i)=>put('pine',x,z,h,i+30,1.02,'grove'+i%3));[[56.5,-97,12.2],[62,-84,11.4],[69,-71,12.8]].forEach(([x,z,h],i)=>put('pine',x,z,h,i+400,1.34,'grove'+(i+1)%3));[[28,-116.5,6],[27,-130.5,4.6],[41,-126,5],[73,-103,3.6],[-54,-104,7.5],[-66,-78,7]].forEach(([x,z,h],i)=>put('olive',x,z,h,i+50,.95))
 // Under the pines behind the open stand nobody mows: lentisk, wild olive and young pines whose boughs still reach the ground. From the ring
 // it is one dark mass, and the high crowns only stand out of it.
 for(let i=0;i<46;i++){const u=r(i,30),x=52+46*u+3*r(i,31),z=-112+(44-14*u)*r(i,32)-(x<58?8:0),h=3.4+3.6*r(i,33);if(x<62&&z>-92||z>-72&&x<86)continue;put(i%3===1?'olive':'scrub',x,z,h,i+500,1.25,i%3===1?'olive0':i%2?'bush2':'bush0')}
 ;[[61,-93,10.4],[72,-88,11.6],[80,-80,10.2],[88,-92,12.4],[76,-101,11.2],[101,-86,11.8],[93,-74,9.6]].forEach(([x,z,h],i)=>out.push({kind:'pine',name:'grove'+(i*2)%3,x,up:-h*.26,z,w:h*1.26,h:h*1.16,yaw:r(i,34)*6.3,tint:.74+.22*r(i,35)}))
 // The land falls to the marsh of the Barbate and rises again behind it, with single pines and thickets of oak in the fields.
 for(let i=0;i<54;i++){const a=-1.25+2.5*r(i,44),d=215+240*r(i,45)**1.3;put(i%3?'olive':'pine',cos(a)*d,sin(a)*d,6.5+4.5*r(i,46),i+560,i%3?1.05:1.15,i%3?['oak2+','olive0','oak1+'][i%3]:'grove'+i%2)}
 // The woods of the estate behind the stables and beyond the other rings: pine over cork oak.
 for(let i=0;i<70;i++){const a=i/70,x=-150+320*a+5*r(i,7),z=-196-26*r(i,8);put(i%3?'pine':'olive',x,z,8.5+4*r(i,9),i+150,i%3?.95:.9,i%3?'grove'+i%3:undefined)}for(let i=0;i<40;i++)put(i%2?'pine':'olive',-128-20*r(i,10),-150+8*i,8+4*r(i,11),i+230,.95,i%2?'grove'+i%3:undefined);for(let i=0;i<34;i++)put(i%3?'pine':'olive',-120+8*i,158+18*r(i,12),8+4*r(i,13),i+280,.95,i%3?'grove'+i%3:undefined)
 return out
}
export const vejer:Setting={fair:null,whole,land:{keep:(x,z)=>!(x>-124&&x<112&&z>-172&&z<146),plants:growth(),lawn:0x5f7a35,field:0x7f8a48,soil:0x8d8656}}
