// Athens, Markopoulo in the Mesogeia. Behind the far terraces rises a hill of
// limestone and dry gold grass, with olives between stone walls. On its brow
// stand a white chapel and what is left of a temple. Two columns of marble
// flank the way in. Left of it the town climbs its slope, street over street.
import type {Making} from '../tribunes'
import {group} from '../mesh'
import {attica,town} from './behind'
import {Body,type P3} from './body'
import {Face,courses} from './joinery'
import {begin} from './parts'
import type {Setting} from './places'
import {polis,taken} from './polis'
import {ease,mound,turfed} from './sward'
import {paint} from './surfaces'

const {sin,cos,PI,abs,round,min,max,floor}=Math
const marble=()=>paint('stone',0xe6d8b8),honey=()=>paint('stone',0xd6bf92),rock=[0xc9bea6,0xb8ac93,0xd6ccb6],lime=()=>paint('render',0xf7f5ee),blue=()=>paint('steel',0x2f6fa5)

// ---------------------------------------------------------------- the hill
const temple={x:62,z:-150,yaw:-.62},chapel={x:-19,z:-132}
function hillAt(x:number,z:number){
 const along=ease(-92,-30,x)*ease(168,96,x),across=ease(-92,-124,z)*ease(-236,-178,z),ridge=15.5+3.2*sin(x*.041+.6)+1.4*sin(x*.11),top=Math.exp(-(((x-temple.x)/35)**4)-(((z-temple.z)/23)**4)),brow=Math.exp(-(((x-chapel.x)/15)**4)-(((z-chapel.z-1)/11)**4))
 let h=ridge*along*across;h+=(29.5-h)*top;h+=(22.6-h)*brow
 return h>.05?h+(1-max(top,brow))*(.5*sin(x*.31+z*.17)+.28*sin(x*.73-z*.51))*min(1,h/3):-.5
}
function crag(b:Body,x:number,z:number,s:number,r:()=>number,low:boolean){
 // A block of limestone, broken along its beds.
 const n=low?5:7,y=hillAt(x,z)-s*.35,m=paint('stone',rock[floor(r()*3)]),t=r()*6,q=Array.from({length:n},()=>.72+.5*r()),ring=(k:number,h:number)=>Array.from({length:n},(_,i):P3=>{const a=t+2*PI*i/n;return [x+s*k*q[i]*sin(a),y+h*s*(.86+.28*q[(i*3)%n]),z+s*.8*k*q[i]*cos(a)]}),R=[ring(1,0),ring(1.04,.5),ring(.9,.95),ring(.5,1.2)]
 for(let j=1;j<R.length;j++)for(let i=0;i<n;i++){const k=(i+1)%n;b.quad(m,R[j-1][i],R[j-1][k],R[j][k],R[j][i],[1,0,0])}for(let i=1;i<n-1;i++)b.tri(m,R[3][0],R[3][i],R[3][i+1])
}
// Walls of field stone laid dry along the slope hold the soil for the olives.
function terraces(b:Body,r:()=>number,low:boolean){
 for(const [z,x0,x1] of [[-103,-58,36],[-110,-66,24],[-117,-60,14],[-104,72,132],[-112,66,138],[-121,98,142]])for(let x=x0,n=low?3.6:.85;x<x1;x+=n){const w=(z0:number)=>z0+1.6*sin(x*.07+z0),y=hillAt(x,w(z));if(y<.4)continue;const u:P3=[x,y+.25,w(z)],v:P3=[x+n*.97,hillAt(x+n,w(z))+.25,z+1.6*sin((x+n)*.07+z)];for(let j=0;j<(low?1:3);j++)b.bar(paint('stone',rock[floor(r()*3)]),[u[0]+(j%2?.3:0),u[1]-.35+j*.34,u[2]],[v[0]+(j%2?.3:0),v[1]-.35+j*.34,v[2]],.55+.1*r(),low?1.3:.35)}
}

// ---------------------------------------------------------------- marble
// A Doric column of drums. Broken ones stop where they stop. n flutes.
function doric(b:Body,x:number,y:number,z:number,h:number,r0:number,low:boolean,full=1,m=marble()){
 const n=low?8:20,R=(t:number)=>r0*(1-.24*t+.03*sin(PI*t)),q=low?2:9,top=h*.93*full,flute=(k:number,r:number,s:number):P3=>[x+r*sin(k),y+s,z+r*cos(k)]
 // Two faces to a flute meet in a hollow, so the sun draws every one of them.
 for(let j=0;j<q;j++){const s0=j/q,s1=(j+1)/q;for(let i=0;i<n;i++){const a=2*PI*i/n,c=2*PI*(i+1)/n,g=(a+c)/2;for(const [p,o,kp,ko] of [[a,g,1,.9],[g,c,.9,1]])b.quad(m,flute(p,R(s0*full)*kp,top*s0),flute(o,R(s0*full)*ko,top*s0),flute(o,R(s1*full)*ko,top*s1),flute(p,R(s1*full)*kp,top*s1))}}
 const c=R(full);if(full<1){b.turn(m,x,z,[[c*.96,y+top],[0,y+top+.12]],n);return}
 b.turn(m,x,z,[[c*.98,y+h*.93],[c*1.04,y+h*.935],[c*1.04,y+h*.945],[c*1.34,y+h*.972]],low?12:24);b.slab(m,x,y+h*.986,z,c*2.9,h*.03,c*2.9)
}
function ruin(b:Body,r:()=>number,low:boolean){
 const {x,z,yaw}=temple,y=hillAt(x,z)-.1,M=marble(),H=honey(),f=new Face(b,x,y,z,yaw),W=8.6,L=19,h=10.4,s=1.6
 for(let i=0;i<3;i++)f.box(i%2?H:M,-W-2.6+i*.55,W+2.6-i*.55,-2.2*Number(!i)+i*.52*Number(!!i),.52*(i+1),-L-2.6+i*.55,L+2.6-i*.55,'b')
 // Six columns in front, eleven along the side. Some fell long ago.
 const Y=1.56,gapX=2*W/5,gapZ=2*L/10,stands:Record<string,number>={};for(let i=0;i<6;i++)for(let j=0;j<11;j++){if(i>0&&i<5&&j>0&&j<10)continue;let t=1;if(i===0&&j>5)t=j===7?.34:j===9?.5:j===6?.72:0;if(j===10&&i<4)t=[.0,.28,0,.6][i];if(i===5&&j===8)t=.62;if(i===5&&j===9)t=0;if(t){const p=f.at(-W+i*gapX,0,L-j*gapZ);doric(b,p[0],y+Y,p[2],h,.95,low,t,(i+j)%3?M:H);stands[i+','+j]=t}}
 // Architrave, triglyphs and cornice over the columns that still carry them.
 const beam=(i0:number,j0:number,i1:number,j1:number,rich:boolean)=>{const A=[-W+i0*gapX,L-j0*gapZ],B=[-W+i1*gapX,L-j1*gapZ],x0=min(A[0],B[0])-.86,x1=max(A[0],B[0])+.86,z0=min(A[1],B[1])-.86,z1=max(A[1],B[1])+.86,v=Y+h;f.box(M,x0,x1,v,v+1.15,z0,z1,'');if(rich){f.box(H,x0+.06,x1-.06,v+1.15,v+2.25,z0+.06,z1-.06,'b');f.box(M,x0-.34,x1+.34,v+2.25,v+2.62,z0-.34,z1+.34);const along=x1-x0>z1-z0,n=round((along?x1-x0:z1-z0)/1.72);for(let k=0;k<=n;k++)for(const e of [-.32,0,.32]){if(along)f.box(M,x0+.45+k*(x1-x0-.9)/n+e-.11,x0+.45+k*(x1-x0-.9)/n+e+.11,v+1.2,v+2.2,z1-.06,z1+.06,'k');else for(const w of [x0-.06,x1-.06])f.box(M,w,w+.12,v+1.2,v+2.2,z0+.45+k*(z1-z0-.9)/n+e-.11,z0+.45+k*(z1-z0-.9)/n+e+.11,'')}}}
 beam(0,0,5,0,true);beam(5,0,5,5,true);beam(5,5,5,7,false);beam(0,0,0,3,true);beam(0,3,0,5,false)
 // Of the pediment only the right-hand part is left, broken off past the middle.
 const v=Y+h+2.62,g=(u:number)=>v+3.3*(1-abs(u)/(W+1.2));for(const [o,flip] of [[L+.8,false],[L-.5,true]] as [number,boolean][]){const P=(u:number,q:number)=>f.at(u,q,o),t:[number,number][]=[[-4.4,v],[W+1.2,v],[0,g(0)],[-1.6,g(-1.6)-.7],[-3,v+1.1]];for(let i=1;i<4;i++)flip?b.tri(H,P(...t[0]),P(...t[i+1]),P(...t[i])):b.tri(H,P(...t[0]),P(...t[i]),P(...t[i+1]))}b.bar(M,f.at(W+1.4,v+.15,L+.2),f.at(-.2,g(0)+.2,L+.2),2,.5);b.quad(H,f.at(-4.4,v,L+.8),f.at(-3,v+1.1,L+.8),f.at(-3,v+1.1,L-.5),f.at(-4.4,v,L-.5))
 // Wall of the inner room, a few courses high, and drums that lie where they rolled.
 for(let i=0;i<9;i++)f.box(i%2?M:H,-4.6,-3.6,Y,Y+1.2+2.6*abs(sin(i*2.1)),L-7-i*2.6,L-4.5-i*2.6);for(let i=0,n=low?5:14;i<n;i++){const u=(r()<.5?-1:1)*(W+4.5+5*r()),w=(r()-.5)*2*(L+3),p=f.at(u,0,w),e=hillAt(p[0],p[2]),t=r()*3.1,a:P3=[p[0]-.6*cos(t),e+.7,p[2]-.6*sin(t)],c:P3=[p[0]+.6*cos(t),e+.7,p[2]+.6*sin(t)];b.pipe(i%2?M:H,[a,c],.84,low?8:14,.84,true)}
}
function church(b:Body,low:boolean){
 // Limewash a hand thick, a blue door, a drum with a dome of tiles, one bell.
 const {x,z}=chapel,y=hillAt(x,z)-.3,f=new Face(b,x,y,z,.3),W=lime(),B=blue(),clay=[0xb9714b,0xc68259,0xa8633f].map(c=>paint('brick',c)),w=3.6,D=5.2;f.box(W,-w-3,w+5,-2,.25,-D-2,D+3,'b');f.box(W,-w,w,.2,4.8,-D,D,'b')
 const g=(o:number)=>[f.at(-w,4.8,o),f.at(w,4.8,o),f.at(0,6.7,o)] as [P3,P3,P3];b.tri(W,...g(D));const q=g(-D);b.tri(W,q[1],q[0],q[2]);courses(b,clay,f.at(-w-.3,4.65,-D-.2),f.at(-w-.3,4.65,D+.25),f.at(0,6.8,D+.25),f.at(0,6.8,-D-.2),low?.8:.34);courses(b,clay,f.at(w+.3,4.65,D+.25),f.at(w+.3,4.65,-D-.2),f.at(0,6.8,-D-.2),f.at(0,6.8,D+.25),low?.8:.34)
 const c=f.at(0,0,-.8),n=low?8:16;b.turn(W,c[0],c[2],[[2,y+5.4],[2,y+8.2],[2.2,y+8.3],[2.2,y+8.5]],n);b.turn(paint('sheet',0x2f77b4),c[0],c[2],[[2.15,y+8.5],[2,y+9.3],[1.5,y+10.2],[.75,y+10.75],[0,y+10.9]],low?10:20);b.bar(W,[c[0],y+10.8,c[2]],[c[0],y+12,c[2]],.12,.12);b.bar(W,[c[0]-.35,y+11.6,c[2]],[c[0]+.35,y+11.6,c[2]],.12,.12);for(let i=0;i<8;i++){const a=i*PI/4,s=new Face(b,c[0]+2*sin(a),y,c[2]+2*cos(a),a);s.box(paint('glass',0x35434a),-.24,.24,6.4,7.7,0,.05,'k')}
 f.box(B,-.6,.6,.25,2.5,D,D+.07,'k');f.box(paint('stone',0xd8cdb4),-.85,.85,2.5,2.75,D,D+.12,'k');f.box(paint('glass',0x35434a),-.3,.3,3.5,4.4,D,D+.05,'k')
 // The bell hangs in an arch over the front.
 for(const s of [-1,1])f.box(W,s*.7-.24,s*.7+.24,6,8.3,D-.6,D);f.box(W,-1,1,8.3,8.7,-.7+D,D+.1);b.tri(W,f.at(-1,8.7,D),f.at(1,8.7,D),f.at(0,9.4,D));b.tri(W,f.at(1,8.7,D-.6),f.at(-1,8.7,D-.6),f.at(0,9.4,D-.6));const p=f.at(0,0,D-.3);b.turn(paint('zinc',0x8a7440),p[0],p[2],[[.36,y+7.2],[.3,y+7.35],[.2,y+7.9],[0,y+8.05]],low?8:14)
 for(const v of [-3.4,-1.2,2.6]){const e=f.turned(w,0,0,PI/2);e.box(B,-v-.35,-v+.35,1.7,2.9,0,.06,'k')}
}
// The way in: a pair of columns true to the old order, each with a bronze jar.
function propylon(b:Body,low:boolean){
 for(const x of [-35.1,-24.9]){const z=62.1,y=.42,M=marble();b.slab(M,x,.21,z,1.5,.42,1.5,'b');doric(b,x,y,z,6.2,.46,low);const t=y+6.2;b.slab(M,x,t+.12,z,1.15,.24,1.15);b.turn(paint('zinc',0x8b6a3c),x,z,[[.2,0],[.24,.06],[.1,.14],[.12,.24],[.36,.62],[.4,.9],[.3,1.12],[.14,1.26],[.13,1.42],[.24,1.5],[.22,1.56],[.0,1.56]].map(([r,h])=>[r,t+.24+h]),low?10:20);for(const s of [-1,1])b.pipe(paint('zinc',0x8b6a3c),[[x+s*.14,t+1.68,z],[x+s*.4,t+1.72,z],[x+s*.42,t+1.45,z],[x+s*.34,t+1.24,z]],.03,low?4:6)}
}
function build(m:Making){
 const {k,end}=begin(m,()=>1,59),{b,r}=k,low=m.low,land=group(m.sc);land.name='Limestone hill'
 mound(land,turfed('attica',{wild:.96,bare:0xd8ccb0}),{x0:-96,x1:172,z0:-240,z1:-90,nx:low?56:134,nz:low?28:70,h:hillAt,name:'Limestone hill'})
 for(let i=0,n=low?26:110;i<n;i++){const a=2*PI*i/(n*.62),on=i<n*.62,x=on?temple.x+(37+5*r())*cos(a)*1.05:-70+210*r(),z=on?temple.z+(26+4*r())*sin(a):-104-46*r();if(hillAt(x,z)>1.5)crag(b,x,z,on?1.8+2.6*r():.5+1.3*r()*r(),r,low)}
 terraces(b,r,low);ruin(b,r,low);church(b,low);propylon(b,low)
 for(let i=0,n=low?4:14;i<n;i++){const x=temple.x-24+34*r(),z=temple.z+19+6*r();k.person(x,hillAt(x,z),z,false,(r()-.5)*2)}
 attica(land,low);polis(land,low);const root=end();root.name='Temple hill';return root
}
const olive=(x:number,z:number,h:number)=>({kind:'olive' as const,x,z,h,w:h*.52,yaw:x*1.3+z,tint:.9+.25*sin(x*3+z)**2}),spire=(x:number,z:number,h:number)=>({kind:'cypress' as const,x,z,h,w:h*.18,yaw:x+z,tint:.8+.2*sin(x*5)**2})
// Trees on the hill grow from its slope.
const grove=[...Array.from({length:34},(_,i)=>{const row=i%4,x=-60+((i*29.7)%196),z=-99-row*7+1.5*sin(i*3);return olive(x,z,4.4+1.8*abs(sin(i*7)))}),spire(chapel.x-7,chapel.z+3,9),spire(chapel.x+8.6,chapel.z-2,10.5),spire(chapel.x-9.5,chapel.z-1,7.5),spire(28,-138,9),spire(31,-141,11)]
export const athens:Setting={
 build,
 // The hall behind the warm-up stands in a pit of its own, so it stays.
 land:{keep:(x,z,h)=>!taken(x,z,h)&&!(z<-90&&z>-262&&x>-104&&x<186)&&!(z>190&&abs(x)<330&&!(h>7.5&&abs(x-25)<4)),built:town,plants:grove.map(p=>({...p,up:max(0,hillAt(p.x,p.z)-.1)}))}
}
