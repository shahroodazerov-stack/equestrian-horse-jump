// The house in the north west corner of Campo Marte, where the firm that pays for the show receives: two frames of painted board
// side by side, the left one taupe with a counter of dark wood and plants in it, the right one with orange legs and a blue
// head, stepped seats under a black ceiling, and a blue wall with names before them. Measured from photographs of April 2026.
import {boarded} from './real/boarded'
import {Face} from './joinery'
import {bleacher} from './real/bleacher'
import type {garden} from './real/garden'
import {lot} from './real/garden'
import type {Works} from './real/works'
import {paint} from './surfaces'
type Pic=number[]
export function house(k:Works,g:ReturnType<typeof garden>,x:number,z:number,yaw:number,pic:{head:Pic,wall:(i:number)=>Pic,side:Pic}){
 const {b,low}=k,f=new Face(b,x,0,z,yaw),G=paint('render',0x77736f),O=paint('sheet',0xe06a20),B=paint('sheet',0x2450a4),K=paint('canvas',0x17181c),W=paint('timber',0x6b3524),N=paint('timber',0x4a2c20)
 const show=(q:Face,u0:number,u1:number,v0:number,v1:number,p:Pic,o:number)=>k.print.quad(q.at(u0,v0,o),q.at(u1,v0,o),q.at(u1,v1,o),q.at(u0,v1,o),p as never)
 // ---- the right half: legs, head, and the raised board with the name ----
 const R0=-.6,R1=8.7,D=-7.6,H=5.5,M=4.25
 for(const u of [R0,R1-.75])f.box(O,u,u+.75,0,M,D,.15,'');f.box(K,R0,R1,M,H,D,.02,'');f.box(K,R0,R1,.2,M,D-.1,D,'')
 // The head is blue in the middle; from its lower corners two orange wedges run up, and outside them the board is dark wood.
 {const A=(u:number,v:number,o=.16)=>f.at(u,v,o),c=(R0+R1)/2;b.quad(B,A(c-2.2,M),A(c+2.2,M),A(R1-.4,H),A(R0+.4,H));b.tri(O,A(R0+.6,M),A(c-2.2,M),A(R0+1.0,H-.18));b.tri(N,A(R0,M),A(R0+.6,M),A(R0,H));b.tri(N,A(R0+.6,M),A(R0+.4,H),A(R0,H));b.tri(O,A(c+2.2,M),A(R1-.6,M),A(R1-1.0,H-.18));b.tri(N,A(R1-.6,M),A(R1,M),A(R1,H));b.tri(N,A(R1-.6,M),A(R1,H),A(R1-.4,H))
  f.box(O,R0,R1,H,H+.07,D,.2,'');f.box(paint('sheet',0xe9eaec),c-1.78,c+1.78,M+.18,M+1.98,.18,.36,'');show(f,c-1.72,c+1.72,M+.24,M+1.92,pic.head,.365);for(let i=0;i<(low?2:6);i++)b.turn(paint('render',0xfff6e2),...((q:readonly number[])=>[q[0],q[2]] as const)(f.at(R0+1.6+1.2*i,0,-1.2-1.6*(i%3))),[[.05,M-.03],[.04,M-.05],[0,M-.05]],6)}
 // Six steps of seats, and the wall before them with a row of green behind its edge.
 const s=f.at((R0+R1)/2,0,-1.3);bleacher(k,{x:s[0],z:s[2],yaw,ground:1.25,long:R1-R0-1.8,rows:5,first:.2,up:.40,back:1.05,full:.96,seat:()=>0x2c2e33});f.box(B,R0+.75,R1-.75,0,1.62,-.22,.0,'');for(let i=0;i<4;i++){const w=(R1-R0-1.5)/4,u=R0+.75+i*w;show(f,u,u+w,.02,1.60,pic.wall(i),.012)}
 {const a=f.at(R0+.9,0,-.45),c=f.at(R1-.9,0,-.45);g.row([a[0],a[2]],[c[0],c[2]],{leaf:'croton',h:.62,wide:.35,thick:4,y:1.45,tint:0x8fa77c})}
 // ---- the left half ----
 const L0=-9.6,L1=R0;f.box(G,L0,L0+1.05,0,H-.05,D,.1,'');f.box(G,L1-.95,L1-.02,0,H-.05,D,.1,'');f.box(G,L0,L1-.02,M-.35,H-.05,D,.1,'');
 // It is faced with sheets of fibre cement, screwed on with a gap between them, and an angle of black steel runs round the edge and the opening.
 for(const [a,c,v,w] of [[L0,L0+1.05,0,M-.35],[L1-.95,L1-.02,0,M-.35],[L0,L1-.02,M-.35,H-.05]] as const)boarded(f,'render',0x77736f,a,c,v,w,{low,out:.125,wide:1.5,high:1.25,even:.09});{const S=paint('steel',0x1f2124);f.box(S,L0-.02,L1,H-.07,H-.01,.0,.15,'');f.box(S,L0+1.03,L1-.93,M-.40,M-.34,.02,.15,'');for(const u of [L0+1.05,L1-.95])f.box(S,u-.03,u+.03,0,M-.35,.02,.15,'b');f.box(S,L0-.03,L0+.01,0,H-.03,.0,.15,'b')}
f.box(K,L0+1,L1-.9,.2,M-.3,D-.1,D,'');show(f,L0+.5,L0+3.4,M+.0,M+.80,pic.side,.137);f.box(paint('timber',0x6d5a47),L0+1,L1-.9,.86,.94,D,-.1,'')
 f.box(W,L0+1.05,L1-.95,0,2.0,-.35,-.05,'');if(!low)for(let i=1;i<9;i++)f.box(N,L0+1.05+i*.76-.006,L0+1.05+i*.76+.006,.04,1.96,-.05,-.046,'k')
 for(let i=0;i<(low?4:11);i++){const q=f.at(L0+1.6+6*lot(i,3),.94,-.9-3.2*lot(i,4)**1.6);k.person(q[0],q[1],q[2],false,yaw+.8*(lot(i,5)-.5),'loge')}{const a=f.at(L0+1.2,0,-.6),c=f.at(L0+4.6,0,-.6);g.row([a[0],a[2]],[c[0],c[2]],{leaf:'fern',h:1.05,wide:.5,thick:3,y:1.7,cards:7})}
 // A shelf with photographs along the back, and the white shaft of the lift for the cameras.
 for(let i=0;i<4;i++)f.box(paint('canvas',[0x9aa3a8,0xb59a78,0x7c8790,0xc7c3b8][i]),L0+1.6+i*1.75,L0+2.8+i*1.75,2.35,3.25,D,D+.03,'k')
 k.shades.push((X,Y,Z)=>{const c=Math.cos(yaw),q=Math.sin(yaw),u=c*(X-x)-q*(Z-z),o=q*(X-x)+c*(Z-z);return u>L0&&u<R1&&o<-.2&&o>D-.2&&Y<M?.16+.55*Math.max(0,1+o/3.2):undefined})
 return f
}
