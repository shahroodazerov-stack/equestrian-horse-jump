// What stands round the ring and under one's feet beside it: a timber fence with its gates, rows of
// painted boards, plain rails, and the pavement between fence and stand. All in metres of the world.
import * as T from 'three'
import type {Corner} from '../../../content/small'
import {Body,type P3} from '../body'
import {group} from '../../mesh'
import {paving,type Paving} from './paving'
import {lot} from '../lived'
import {Print,type Work} from '../parts'
import {letter,type Sponsor} from '../sponsors'
import {paint,type Finish} from '../surfaces'
import type {Line} from './bowl'
const {hypot,max,min,round,floor,atan2}=Math
type Leaf={from:number,to:number,open?:number}
export type Paling={h?:number,rails?:number,every?:number,colour?:number,finish?:Finish,cap?:boolean,
 // Gates, in metres of the line. `open`: how far the leaves stand open, in radians.
 gates?:readonly Leaf[],gaps?:readonly [number,number][],wear?:number}
// Post and rail along a line. The posts are square with a cut top, the rails sit in front of them.
export function paling(k:Work,l:Line,o:Paling={}){
 const {b,low}=k,h=o.h??1.32,rails=o.rails??3,every=o.every??2.7,colour=o.colour??0x71695d,m=paint(o.finish??'timber',colour),wear=o.wear??1,stops:[number,number][]=[]
 const holes=[...(o.gates??[]).map(g=>[g.from,g.to] as [number,number]),...(o.gaps??[])].sort((a,c)=>a[0]-c[0]);let at=0;for(const [a,c] of holes){if(a>at)stops.push([at,a]);at=max(at,c)}if(at<l.length)stops.push([at,l.length])
 const tone=(p:P3,i:number)=>{const t=1+wear*.34*(lot(p,i)-.5);b.hue=[t,t*(1-.02*wear*lot(p,i+7)),t*(1-.05*wear*lot(p,i+7))]}
 const post=(p:P3,yaw:number,w:number,H:number)=>{
  tone(p,3);const c=Math.cos(yaw),s=Math.sin(yaw),q=(i:number,j:number,y:number):P3=>[p[0]+(i*c+j*s)*w/2,y,p[2]+(-i*s+j*c)*w/2],C=[[-1,1],[1,1],[1,-1],[-1,-1]]
  for(let i=0;i<4;i++){const [a,d]=C[i],[e,f]=C[(i+1)%4];b.quad(m,q(a,d,-.05),q(e,f,-.05),q(e,f,H),q(a,d,H),[0,1,0]);if(o.cap!==false)b.tri(m,q(a,d,H),q(e,f,H),[p[0],H+w*.38,p[2]],[1,0,0])}
  if(o.cap===false)b.quad(m,q(-1,1,H),q(1,1,H),q(1,-1,H),q(-1,-1,H))
 }
 const board=(a:P3,c:P3,w:number,t:number,i:number)=>{tone(a,i);b.bar(m,a,c,t,w,!low)}
 for(const [s0,s1] of stops){
  const n=max(1,round((s1-s0)/every)),P=Array.from({length:n+1},(_,i)=>l.at(s0+(s1-s0)*i/n)),lean=(p:P3)=>wear*.012*(lot(p,5)-.5)
  P.forEach((p,i)=>post(p,atan2(...l.out(min(l.length-.01,s0+(s1-s0)*i/n))),.15,h+lean(p)))
  for(let i=0;i<n;i++)for(let j=0;j<rails;j++){const y=h*(.94-j*(.72/max(1,rails-1)*1)),[x,z]=l.out(s0+(s1-s0)*(i+.5)/n),d=-.09;board([P[i][0]+x*d,y+lean(P[i])*2,P[i][2]+z*d],[P[i+1][0]+x*d,y+lean(P[i+1])*2,P[i+1][2]+z*d],.135,.036,j+11)}
 }
 for(const g of o.gates??[]){
  const A=l.at(g.from),C=l.at(g.to),d=hypot(C[0]-A[0],C[2]-A[2]),two=d>3.6,[ox,oz]=l.out((g.from+g.to)/2)
  for(const p of [A,C])post(p,atan2(ox,oz),.24,h+.28)
  for(const s of two?[0,1]:[0]){
   const foot=s?C:A,ux=(s?A[0]-C[0]:C[0]-A[0])/d,uz=(s?A[2]-C[2]:C[2]-A[2])/d,a=(g.open??0),w=(two?d/2:d)-.18,vx=ux*Math.cos(a)+ox*Math.sin(a),vz=uz*Math.cos(a)+oz*Math.sin(a),q=(t:number,y:number):P3=>[foot[0]+vx*(.12+w*t),y,foot[2]+vz*(.12+w*t)]
   for(const [i,y] of [.22,.48,.74,1.0,h-.06].entries())board(q(0,y),q(1,y),.10,.05,i+21)
   for(const t of [0,.5,1])board(q(t,.16),q(t,h),.09,.06,t*4+31)
   for(const [t0,t1] of [[0,.5],[.5,1]]){board(q(t0,.2),q(t1,h-.1),.08,.04,41);board(q(t1,.2),q(t0,h-.1),.08,.04,43)}
  }
 }
 b.hue=undefined
}
// Painted boards along a line, each with a name. `each` is the length of a board, `list` goes round.
// `side` 1 looks into the ring, -1 out of it.
export type Hoarding={from:number,to:number,d:number,y:number,h:number,each:number,list:readonly Sponsor[],lean?:number,side?:1|-1,gap?:number,shift?:number,back?:number,scale?:number,key?:string,
 // How often a name stands on one board.
 often?:number}
// Two rows of boards in one place flicker into each other, and a pair of ends the wrong way about runs round the whole ring.
const rows=new WeakMap<Line,{d:number,y:number,h:number,from:number,to:number}[]>()
export function hoarding(k:Work,l:Line,o:Hoarding){
 const had=rows.get(l)??[];if(had.some(q=>Math.abs(q.d-o.d)<.2&&Math.min(q.y+q.h,o.y+o.h)>Math.max(q.y,o.y)&&Math.min(q.to,o.to)-Math.max(q.from,o.from)>.1))Print.lost.push(`boards over boards, ${o.from.toFixed(1)} to ${o.to.toFixed(1)}`);rows.set(l,[...had,{d:o.d,y:o.y,h:o.h,from:o.from,to:o.to}])
 const {b,low,print}=k,n=max(1,floor((o.to-o.from)/o.each)),each=(o.to-o.from)/n,gap=o.gap??.03,back=paint('steel',o.back??0x5a5f61),H=low?64:96,W=min(1024,round(H*(each-gap)/o.h/16)*16)
 for(let i=0;i<n;i++){
  const a=o.from+i*each+gap/2,c=a+each-gap,s=o.list[(i+(o.shift??0))%o.list.length],f=print.face('board'+(o.key??'')+s.name+W+(o.often??''),W,H,g=>{g.fillStyle=s.paper;g.fillRect(0,0,W,H);const m=o.often??1;for(let j=0;j<m;j++){g.save();g.beginPath();g.rect(j*W/m,0,W/m,H);g.clip();g.translate(j*W/m,0);letter(g,s,W/m,H,.5,o.scale??1.15);g.restore()}})
  const q=(t:number,y:number,e=0):P3=>{const p=l.at(t,o.d+(o.lean??0)*(y-o.y)+e);return [p[0],y,p[2]]},y0=o.y,y1=o.y+o.h
  // On a curve a board stays straight; on a long one it takes two or three pieces.
  const m=1;for(let j=0;j<m;j++){const u=a+(c-a)*j/m,v=a+(c-a)*(j+1)/m;if((o.side??1)>0){print.quad(q(u,y0,-.025),q(v,y0,-.025),q(v,y1,-.025),q(u,y1,-.025),f);b.quad(back,q(v,y0,.02),q(u,y0,.02),q(u,y1,.02),q(v,y1,.02))}else{print.quad(q(v,y0,.025),q(u,y0,.025),q(u,y1,.025),q(v,y1,.025),f);b.quad(back,q(u,y0,-.02),q(v,y0,-.02),q(v,y1,-.02),q(u,y1,-.02))}}
  b.quad(back,q(a,y1,-.025),q(c,y1,-.025),q(c,y1,.025),q(a,y1,.025))
 }
}
// One line of letters over many boards, as long as a side of the ring: `text` stands once between from and to.
export function legend(k:Work,l:Line,o:{from:number,to:number,d:number,y:number,h:number,text:string,paper:string,ink:string,font?:string,each?:number,fill?:number,back?:number}){
 const {b,low,print}=k,L=o.to-o.from,W=low?1024:2048,H=max(24,round(W*o.h/L)),n=max(1,round(L/(o.each??3))),back=paint('steel',o.back??0x5a5f61)
 const f=print.face('legend'+o.text,W,H,g=>{g.fillStyle=o.paper;g.fillRect(0,0,W,H);g.fillStyle=o.ink;const words=o.text.split('|'),C=W/words.length;g.textAlign='center';g.textBaseline='middle'
  // One text over all boards, or with a bar between them one word to a board, printed before it was hung up.
  words.forEach((w,i)=>{let s=H*(o.fill??.74);const font=()=>{g.font=(o.font??'500 #px "Barlow",sans-serif').replace('#',String(s))};font();const m=g.measureText(w).width,most=words.length>1?.84:.96;if(m>C*most){s*=C*most/m;font()}g.fillText(w,C*(i+.5),H*.54)})})
 for(let i=0;i<n;i++){const a=o.from+L*i/n+.012,c=o.from+L*(i+1)/n-.012,q=(t:number,y:number,e:number):P3=>{const p=l.at(t,o.d+e);return [p[0],y,p[2]]},y0=o.y,y1=o.y+o.h
  print.quad(q(a,y0,-.025),q(c,y0,-.025),q(c,y1,-.025),q(a,y1,-.025),f,[i/n,(i+1)/n]);b.quad(back,q(c,y0,.02),q(a,y0,.02),q(a,y1,.02),q(c,y1,.02));b.quad(back,q(a,y1,-.025),q(c,y1,-.025),q(c,y1,.025),q(a,y1,.025))}
}
// A flat piece of ground: pavement, asphalt, gravel. Cut into cells, so that light and wear have corners to sit on.
export function pavement(k:Work,p:readonly Corner[],finish:Finish,colour:number,y=.02,holes:readonly (readonly Corner[])[]=[],lay:P3=[1,0,0]){flat(k.b,paint(finish,colour),p,y,holes,lay)}
// Asphalt and gravel near enough to count the stones (paving.ts). They go into the scene by themselves, one mesh for all shapes of a kind.
export function laid(s:{sc:T.Object3D,low:boolean},o:Omit<Paving,'low'>,shapes:readonly (readonly Corner[])[],y=.012){
 const b=new Body(),m=paving({...o,low:s.low});for(const p of shapes)flat(b,m,p,y);const g=b.into(group(s.sc));g.name=o.kind==='asphalt'?'Asphalt':'Gravel';for(const q of g.children)q.castShadow=false
}
function flat(b:Body,m:T.Material,p:readonly Corner[],y:number,holes:readonly (readonly Corner[])[]=[],lay:P3=[1,0,0]){
 const v=p.map(q=>new T.Vector2(q[0],q[1])),h=holes.map(r=>r.map(q=>new T.Vector2(q[0],q[1])))
 if(T.ShapeUtils.isClockWise(v))v.reverse();for(const r of h)if(!T.ShapeUtils.isClockWise(r))r.reverse()
 const all=[...v,...h.flat()],n:P3=[0,1,0];for(const [i,j,l] of T.ShapeUtils.triangulateShape(v,h)){const q=(i:number):P3=>[all[i].x,y,all[i].y];b.tri(m,q(i),q(l),q(j),lay,n,n,n)}
}
// A curb of cast stone along a line.
export function curb(k:Work,l:Line,from:number,to:number,d:number,w:number,h:number,colour=0xb4b0a6,step=2){
 const m=paint('precast',colour),n=max(1,round((to-from)/step)),q=(s:number,e:number,y:number):P3=>{const p=l.at(s,d+e);return [p[0],y,p[2]]}
 for(let i=0;i<n;i++){const a=from+(to-from)*i/n+.004,c=from+(to-from)*(i+1)/n-.004,t=1+.2*(lot(q(a,0,0),1)-.5);k.b.hue=[t,t,t];k.b.quad(m,q(a,-w/2,-.05),q(c,-w/2,-.05),q(c,-w/2,h),q(a,-w/2,h));k.b.quad(m,q(a,-w/2,h),q(c,-w/2,h),q(c,w/2,h),q(a,w/2,h));k.b.quad(m,q(c,w/2,-.05),q(a,w/2,-.05),q(a,w/2,h),q(c,w/2,h))}
 k.b.hue=undefined
}
