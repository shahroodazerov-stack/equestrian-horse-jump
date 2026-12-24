// What the smiths added to the wall of the great hall: scrolls over the arches,
// the railing of the balcony, curled brackets where a rib leaves its pier.
import * as T from 'three'
import {canvasTexture} from '../mesh'
import {bay,cross,ribs,type P3} from './palais-form'
import type {Iron} from './palais-iron'
import {volute} from './palais-stair'
import type {Work} from './parts'
import {paint} from './surfaces'

const {sin,cos,PI,abs}=Math
const U:P3=[0,1,0]
// The piers that carry a pair of ribs.
export const paired=[-1,1].flatMap(s=>[0,2,4].map(j=>s*(cross.pier+j*bay)))
const carries=(z:number)=>paired.some(p=>abs(p-z)<.1)

// ---------------------------------------------------------------- thin work, drawn once
// Too fine for bars at fifty metres. A drawing of our own, cut out of a sheet.
const W=1024,H=1024,TOP=555,M=W/8.667
function pattern(low:boolean){
 return canvasTexture(low?512:W,low?512:H,c=>{
  if(low)c.scale(.5,.5)
  c.clearRect(0,0,W,H);c.lineCap='round';c.lineJoin='round'
  // Every strip is laid on three times: shade, iron, the light along its upper edge.
  const strokes:[number,(q:CanvasRenderingContext2D)=>void][]=[],lay=(w:number,f:(q:CanvasRenderingContext2D)=>void)=>strokes.push([w,f])
  const curl=(x:number,y:number,r:number,from:number,turns:number,w:number)=>lay(w,q=>{for(let i=0;i<=40;i++){const t=i/40,a=from+turns*2*PI*t,k=r*(.16)**t;i?q.lineTo(x+k*cos(a),y-k*sin(a)):q.moveTo(x+k*cos(a),y-k*sin(a))}}),line=(w:number,...p:number[])=>lay(w,q=>{q.moveTo(p[0],p[1]);if(p.length===8)q.bezierCurveTo(p[2],p[3],p[4],p[5],p[6],p[7]);else q.lineTo(p[2],p[3])}),dot=(x:number,y:number,r:number)=>lay(2*r,q=>{q.moveTo(x,y);q.lineTo(x+.1,y)})
  const ink=()=>{for(const [d,col,k] of [[2.5,'#6d6d66',1.25],[0,'#d8d8d0',1],[-1.6,'#ffffff',.34]] as const)for(const [w,f] of strokes){c.save();c.translate(0,d);c.strokeStyle=col;c.lineWidth=w*k;c.beginPath();f(c);c.stroke();c.restore()}strokes.length=0}
  // Over the pier: a stem, and tendrils that fill the room between two arches.
  c.save();c.beginPath();c.rect(0,0,W,TOP);c.clip();c.fillStyle='#fff'
  const X=W/2,Y=(m:number)=>TOP-m*M
  line(16,X,TOP,X,0)
  for(const s of [-1,1]){const x=(m:number)=>X+s*m*M,f=s>0?0:PI,d=s
   line(9,x(.05),Y(.2),x(.1),Y(1.6),x(.5),Y(2.2),x(1.62),Y(3.3));curl(x(1.12),Y(3.28),.52*M,f,d*1.6,9);curl(x(.52),Y(2.02),.27*M,f+d*.6,d*-1.5,8)
   line(8,x(.05),Y(2.3),x(.2),Y(3.5),x(.7),Y(4.35),x(1.9),Y(4.42));curl(x(2.02),Y(4.02),.34*M,PI/2,d*-1.5,8);curl(x(.42),Y(3.98),.28*M,f,d*1.45,7)
   line(7,x(1.6),Y(3.4),x(2.0),Y(3.7),x(2.5),Y(4.25),x(3.5),Y(4.5));curl(x(2.82),Y(4.30),.20*M,PI/2,d*-1.4,6);curl(x(.24),Y(1.28),.15*M,f,d*1.4,6);for(const [a,b,r] of [[1.12,3.28,9],[2.02,4.02,7],[.52,2.02,7],[.42,3.98,6],[2.82,4.30,5]])dot(x(a),Y(b),r)
  }
  // The arch itself throws no scrolls: cut them along its back.
  ink();c.globalCompositeOperation='destination-out';for(const x of [0,W]){c.beginPath();c.arc(x,TOP,4.52*M,0,7);c.fill()}c.globalCompositeOperation='source-over'
  for(const x of [0,W]){c.lineWidth=10;c.strokeStyle='#b9b9b0';c.beginPath();c.arc(x,TOP,4.60*M,0,7);c.stroke()}c.restore()
  // Railing: four panels to half a bay, each with a pair of volutes and a fern between.
  const y0=TOP+40,h=H-y0-10,n=4,w=W/n;for(let i=0;i<n;i++){const x=i*w,m=x+w/2,v=(t:number)=>y0+h*(1-t);line(11,x,v(0),x,v(1));line(11,x+w,v(0),x+w,v(1));for(const s of [-1,1]){curl(m+s*w*.25,v(.60),w*.20,PI/2,s*-1.6,10);curl(m+s*w*.28,v(.22),w*.13,-PI/2,s*1.4,9);line(8,m,v(.04),m+s*w*.02,v(.3),m+s*w*.12,v(.6),m+s*w*.05,v(.95));dot(m+s*w*.25,v(.60),9)}dot(m,v(.5),11)}
  line(14,0,y0+4,W,y0+4);line(9,0,y0+h*.13,W,y0+h*.13);line(12,0,y0+h-6,W,y0+h-6);ink()
 })
}
export function smithwork(low:boolean){
 const p:number[]=[],n:number[]=[],uv:number[]=[],ix:number[]=[],v1=1-TOP/H,v0=v1-40/H
 for(const [side,half,count] of [[0,63,14],[1,78,18],[2,63,14],[3,78,18]]){const d=side%2?63:78,a=side*PI/2,pitch=2*half/count,at=(u:number,y:number,o:number)=>{p.push(-(d-o)*sin(a)+u*cos(a),y,-(d-o)*cos(a)-u*sin(a));n.push(sin(a),0,cos(a))}
  const sheet=(u0:number,u1:number,y0:number,y1:number,o:number,q:number[])=>{const k=p.length/3;at(u0,y0,o);at(u1,y0,o);at(u1,y1,o);at(u0,y1,o);uv.push(q[0],q[1],q[2],q[1],q[2],q[3],q[0],q[3]);ix.push(k,k+1,k+2,k,k+2,k+3)}
  for(let j=0;j<count;j++){const u=-half+j*pitch;if(!(side===0&&abs(u+pitch/2)<9))for(const e of [0,.5])sheet(u+e*pitch,u+(e+.5)*pitch,10.56,11.40,1.05,[0,.01,1,v0])
   if(j&&!(side%2&&abs(u)<cross.pier-1))sheet(u-pitch/2,u+pitch/2,12.746,17.446,-.02,[0,v1,1,1])}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix)
 const map=pattern(low);map.anisotropy=low?2:8;const m=new T.Mesh(g,new T.MeshStandardMaterial({map,color:0x647c66,roughness:.55,alphaTest:.34,side:T.DoubleSide}));m.name='Scrolled iron';m.castShadow=false;m.userData.noShadow=true;return m
}

// ---------------------------------------------------------------- piers and brackets
export function piers(w:Work,k:Iron,globe:(x:number,y:number,z:number,r:number)=>void,low:boolean){
 const {b}=w,S=paint('stone',0xcdbf9d),[xo]=ribs.outer,[xi]=ribs.inner
 for(const s of [-1,1])for(const [j,z] of paired.entries()){
  const great=abs(z)===cross.pier,e=great?1.15:.85,X=(x:number)=>s*x,y0=ribs.foot
  // Three courses of stone with a chamfered shoulder, and base plates held by nuts.
  b.slab(S,X(61.8),.42,z,3.5,.84,2*e+2.0,'b');b.slab(S,X(61.8),1.0,z,3.1,.36,2*e+1.6,'b');k.tone=(j*.31+.2)%1;for(const q of [-e,e])for(const x of [xi,xo])k.bar([X(x),y0,z+q-.45],[X(x),y0,z+q+.45],.8,.09)
  // Collars: where the balcony is hung from the pier, and where the arch begins.
  for(const [y,h,o] of [[9.45,.5,.16],[10.6,.16,.10],[11.35,.34,.14]]){const a=xi-o,c=xo+o,q=e+.46+o*.4,P:P3[]=[[X(a),y,z-q],[X(a),y,z+q],[X(c),y,z+q],[X(c),y,z-q]];for(let i=0;i<4;i++)k.bar(P[i],P[(i+1)%4],.10,h)}
  if(low)continue
  const N:P3=[s,0,0]
  for(const f of [-1,1]){
   const F:P3=[0,0,f],q=z+f*(e+.42),x=X(61.0),R=great?1.18:1,at=(u:number,y:number,o=0):P3=>[X(61.0+o),y,q+f*u*R]
   // A strap leaves the pier, leans out over the balcony and ends in a curl, as fern does.
   const lean=(h:number,r:number,t:number)=>Array.from({length:12},(_,i):P3=>{const a=PI/2*.96*i/11;return at(r*(1-cos(a)),11.5+t+h*sin(a))})
   for(const [h,r,t,c] of [[4.6,2.7,0,.46],[3.2,1.65,.3,.34],[1.9,.85,.5,.24]] as const){const l=lean(h,r,t);k.ribbon(l,.26,.09,N);const g=l[11];k.ribbon(volute([x,g[1]-c,g[2]+f*.05],F,U,c,c*.22,PI/2,-1.35,14),.20,.07,N)}
   k.ribbon(volute(at(.62,13.55),F,U,.40,.09,PI,1.5,13),.16,.06,N);k.ribbon(volute(at(.30,12.35),F,U,.24,.07,PI,-1.4,10),.16,.05,N)
   // On the face towards the ring two volutes lean on each other.
   const h=e*.50,c=X(xi-.09),g=(y:number):P3=>[c,y,z+f*h];k.ribbon(volute(g(12.7),F,U,h*.86,.10,-PI/2,1.5,15),.10,.055,N);k.ribbon(volute(g(14.25),F,U,h*.80,.09,PI/2,-1.5,15),.10,.055,N);k.ribbon([[c,11.6,z+f*h*.2],[c,12.3,z+f*h*1.7],[c,13.5,z+f*h*1.95],[c,14.8,z+f*h*1.5],[c,15.8,z+f*.05]],.10,.06,N)}
  // Three lamps on an arm in front of the pair.
  const y=12.05,x=X(xi-1.15);b.pipe(paint('steel',0x36544a),[[X(xi),y-.7,z],[X(xi-.5),y-.72,z],[x,y-.45,z],[x,y,z]],.055,6);b.pipe(paint('steel',0x36544a),[[x,y+.28,z-.66],[x,y-.02,z-.4],[x,y-.02,z+.4],[x,y+.28,z+.66]],.036,5);for(const q of [-.66,0,.66])globe(x,y+(q?.50:.42)+(q?0:.12),z+q,q?.26:.33)
 }
}
export const spared=(side:number,u:number)=>side%2===1&&carries(u)
