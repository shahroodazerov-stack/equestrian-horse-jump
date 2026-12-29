// The boards along the rail of a real ring, whatever its shape: a ribbon of light panels on black
// frames, or printed boards on feet. The pictures on them are drawn by the place, in its own marks.
import * as T from 'three'
import {canvasTexture} from '../../mesh'
import {round as walk,type Floor} from '../../../content/small'
import type {Body} from '../body'
import {paint} from '../surfaces'
import {lot} from '../lived'
import type {Stage} from './stage'
import {aside} from './yard'

const {floor,round,max,min,ceil,sin}=Math
export type Pen=CanvasRenderingContext2D
// A picture of so many metres of board. The pen has 142 dots to the metre across and 128 up.
export type Panel={w:number,draw:(c:Pen,w:number,h:number)=>void}
export type Ribbon={
 // Which parts of the walk along the rail carry boards, in metres, and what they show, one after the other. hung: on a fence of the
 // place, without props of their own.
 runs:readonly {from:number,to:number,show:readonly number[],start?:number,hung?:boolean}[],panels:readonly Panel[],
 h?:number,foot?:number,out?:number,
 // How much of its own light a panel gives: 0 is print.
 glow?:number,/* Made of lamps on black: what falls on it from outside hardly shows. */led?:boolean,back?:number,cap?:number,name?:string,
 // The colour of the footing that horses have thrown at it since Wednesday.
 mud?:string}
export function ribbon(s:Stage,b:Body,f:Floor,o:Ribbon){
 const {h=.92,foot=.06,out=.10,glow=0}=o,way=walk(f),dots=s.low?64:128,per=dots*1.11,W=2048,at:number[][]=[]
 let x=0,row=0
 for(const p of o.panels){const w=min(W-4,round(p.w*per));if(x+w+4>W){x=0;row++}at.push([x,row,w]);x+=w+4}
 const H=2**ceil(Math.log2((row+1)*(dots+4)))
 const map=canvasTexture(W,H,c=>{c.fillStyle='#10151d';c.fillRect(0,0,W,H);o.panels.forEach((p,i)=>{const [X,r,w]=at[i];c.save();c.translate(X,r*(dots+4));c.beginPath();c.rect(0,0,w,dots);c.clip();c.save();p.draw(c,w,dots);c.restore()
  // Cabinets of a metre: one sees where they meet.
  if(glow>0){c.fillStyle='rgba(0,0,0,.34)';for(let e=1;e*per*.96<w;e++)c.fillRect(round(e*per*.96),0,1,dots)}
  if(o.mud){
   // A grey veil along the foot, higher where they canter past it close, then splashes: most of them low and small, with a run below the large ones.
   const r=(n:number)=>lot([i,n,71]);c.fillStyle=o.mud
   for(let x=0;x<w;x+=2){const t=.5+.5*sin(x*.011+i*2.1)*sin(x*.0043+i),up=dots*(.07+.16*t);for(let e=0;e<5;e++){c.globalAlpha=.10*(1-.12*e)*(.7+.6*lot([i,x,e]));c.fillRect(x,dots-up*(1-.19*e)*(.8+.4*lot([x,i,e+9])),2,dots)}}
   for(let n=0;n<w*.30;n++){const y=r(n*4)**2.4*dots*.85,q=.5+1.3*r(n*4+1)**3,x=r(n*4+2)*w;c.globalAlpha=.20+.45*r(n*4+3);c.beginPath();c.ellipse(x,dots-y,q,q*(.8+.8*r(n*4+1)),0,0,6.3);c.fill();if(q>1.3)c.fillRect(x-.4,dots-y,.8,3+9*r(n*4+3))}
   c.globalAlpha=1
  }c.restore()})})
 map.anisotropy=s.low?4:8
 const P:number[]=[],U:number[]=[],C:number[]=[],I:number[]=[],K=paint('steel',o.back??0x17191c),cap=paint('zinc',o.cap??0x8f9698)
 const put=(a:number,c:number,panel:number,p0:number,p1:number,hung=false)=>{
  const A=way.at(a),B=way.at(c),[X,r,w]=at[panel],t=.93+.12*lot([a,panel,1]),e=.004*lot([a,3,panel]),n=P.length/3
  const q=(S:typeof A,y:number,d:number):[number,number,number]=>[S.x+S.out[0]*d,y,S.z+S.out[1]*d]
  // Seen from inside: the way along the rail runs from left to right there.
  P.push(...q(A,foot,out-.05-e),...q(B,foot,out-.05-e),...q(B,foot+h,out-.05-e),...q(A,foot+h,out-.05-e))
  const u=(v:number)=>(X+.5+(w-1)*v)/W,v0=1-((r*(dots+4))+dots-.6)/H,v1=1-((r*(dots+4))+.6)/H
  U.push(u(p0),v0,u(p1),v0,u(p1),v1,u(p0),v1);for(let i=0;i<4;i++)C.push(t,t,t);I.push(n,n+1,n+2,n,n+2,n+3)
  // The box behind it, its cap and its feet.
  b.quad(K,q(B,.02,out+.06),q(A,.02,out+.06),q(A,foot+h,out+.06),q(B,foot+h,out+.06));b.quad(cap,q(A,foot+h+.004,out-.055),q(B,foot+h+.004,out-.055),q(B,foot+h+.004,out+.065),q(A,foot+h+.004,out+.065));b.quad(K,q(A,0,out-.05),q(B,0,out-.05),q(B,foot,out-.05),q(A,foot,out-.05))
  if(!s.low&&!hung){b.bar(K,q(A,.03,out+.05),q(A,.03,out+.62),.05,.04);b.bar(K,q(A,.05,out+.58),q(A,foot+h*.8,out+.08),.03,.03,false)}
 }
 for(const {from,to,show,start=0,hung} of o.runs){
  let a=from,i=start;while(a<to-.05){const panel=show[((i%show.length)+show.length)%show.length],w=o.panels[panel].w,cut=max(1,round(w/.96));for(let j=0;j<cut&&a<to-.05;j++){const c=min(to,a+w/cut);put(a,c,panel,j/cut,(j+(c-a)/(w/cut))/cut,hung);a=c}i++}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere()
 const m=new T.MeshStandardMaterial({map,vertexColors:true,roughness:glow?.42:.55,metalness:0,...(o.led?{color:0x4c4c4c}:{}),...(glow?{emissive:0xffffff,emissiveMap:map,emissiveIntensity:glow}:{})})
 const e=new T.Mesh(g,m);e.name=o.name??'Boards of the show';e.castShadow=!s.low;e.receiveShadow=true;aside(s).add(e);return e
}
// How far along the rail the point nearest to x, z lies.
export function along(f:Floor,x:number,z:number){const way=walk(f);let best=0,d=1e9;for(let a=0;a<way.length;a+=.25){const p=way.at(a),e=(p.x-x)**2+(p.z-z)**2;if(e<d){d=e;best=a}}return best}
