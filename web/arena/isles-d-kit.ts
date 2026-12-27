// What the isles of Rio, Wellington, Shanghai, Cascais and New York share: rocks that water
// has rounded, leaves with a rib and a brown tip, water that falls, writing done with a brush.
import * as T from 'three'
import {M,type Craft,type Mat,type P2,type P3} from './fences-craft'
import type {G} from './planters'
import {aged,blend,C,clip,noise,rough,step} from './isles-a-kit'
const {PI,sin,cos,abs,min,max,hypot,round,sqrt,atan2}=Math
export const dice=(i:number,k=0)=>{const s=sin(i*12.9898+k*78.233+4.1)*43758.5453;return s-Math.floor(s)}
export const mix3=(a:P3,b:P3,t:number):P3=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
// ---- rock ----
// Half egg, half loaf: steep flanks, a flat brow, and no side like the other. `at` gives a place on it.
// `peel` is how thick the skins are that the sun has split from it, one over the other.
export type Rock={p:P3,r:P3,seed:number,ry?:number,lean?:P2,flute?:number,square?:number,peel?:number}
const skins=[.40,.53,.66],bed=(X:number,s:number,Z:number,e:number)=>noise(X*1.35+e*1.7,s*1.9+Z*.5,Z*1.35+4)*.72+noise(X*4.1,s*4.6+e,Z*4.1)*.28
export const face=(o:Rock,t:number,v:number):P3=>{
 const ph=-.42+v*(PI/2+.42),q=o.square??.62,c=max(0,cos(ph))**q,s=sin(ph)<0?sin(ph):sin(ph)**.92,X=c*cos(t),Z=c*sin(t),e=o.seed*7.3
 const f=1+.34*(noise(X*1.25+e,s*1.4+3,Z*1.25)-.5)+.17*(noise(X*2.9+e,s*2.6,Z*2.9+7)-.5)+.055*(noise(X*7+e,s*5,Z*7)-.5)-(o.flute??0)*step(.52,.80,noise(X*3.1+e,s*.5,Z*3.1+3))*step(0,.4,s)+(o.peel??0)*skins.reduce((a,l)=>a+step(l-.018,l+.018,bed(X,s,Z,e)),-1.5)
 const g=o.ry??0,x=o.r[0]*X*f+(o.lean?.[0]??0)*max(0,s)**1.4,z=o.r[2]*Z*f+(o.lean?.[1]??0)*max(0,s)**1.4,y=o.r[1]*s*(1+.12*(f-1))
 return [o.p[0]+x*cos(g)+z*sin(g),o.p[1]+y,o.p[2]-x*sin(g)+z*cos(g)]
}
export const on=(o:Rock,t:number,v:number):{p:P3,n:P3}=>{
 const e=.012,a=face(o,t+e,v),b=face(o,t-e,v),c=face(o,t,min(.999,v+e)),d=face(o,t,max(0,v-e)),u=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],w=[c[0]-d[0],c[1]-d[1],c[2]-d[2]],n:P3=[w[1]*u[2]-w[2]*u[1],w[2]*u[0]-w[0]*u[2],w[0]*u[1]-w[1]*u[0]],l=hypot(...n)||1
 return {p:face(o,t,v),n:l<1e-9?[0,1,0]:[n[0]/l,n[1]/l,n[2]/l]}
}
export const rock=(k:Craft,m:Mat,o:Rock,nu=34,nv=18,size=1.5)=>{
 if(k.low){nu=max(8,round(nu*.30));nv=max(4,round(nv*.32))}
 const pos:number[]=[],nor:number[]=[],uv:number[]=[],idx:number[]=[],dim:number[]=[],R=(o.r[0]+o.r[2])/2
 for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const t=2*PI*(i%nu)/nu,v=j/nv,q=on(o,t,v);
  // Dirt and water sit under the edge of every skin, and the edge itself is pale.
  const ph=-.42+v*(PI/2+.42),c=max(0,cos(ph))**(o.square??.62),s=sin(ph)<0?sin(ph):sin(ph)**.92,b=bed(c*cos(t),s,c*sin(t),o.seed*7.3);dim.push(o.peel?skins.reduce((a,l)=>a*(1-.62*Math.exp(-(((b-l+.034)/.026)**2))+.30*Math.exp(-(((b-l-.030)/.022)**2))),1):1)
  uv.push(-2*PI*i/nu*R/size,v*(o.r[1]*.8+R*.8)/size);pos.push(...q.p);nor.push(...q.n);if(i&&j){const a=(j-1)*(nu+1)+i-1,b=a+nu+1;idx.push(a,b,a+1,a+1,b,b+1)}}
 k.raw(m,pos,nor,idx,uv,dim)
}
// ---- leaves ----
// One long leaf with a gutter: pale where it leaves the heart, a rib, a droop, and a tip that
// has dried in the wind. `torn` gives the slits that wind makes in a broad one.
export type Lamina={yaw:number,rise:number,len:number,w:number,droop:number,c:T.Color,base?:T.Color,tip?:number,torn?:number,seed?:number,twist?:number}
const lam=M('plaster',0xffffff,{rough:.62,wear:0,size:.6}),brown=C(0x7a5a34),shade=new T.Color()
export const lamina=(k:Craft,x:number,y:number,z:number,o:Lamina)=>{
 const nv=k.low?2:o.torn?9:5,nu=2,s=o.seed??x*9+z*7+o.yaw,sy=sin(o.yaw),cy=cos(o.yaw),pos:number[]=[],nor:number[]=[],uv:number[]=[],idx:number[]=[],sh:P3[]=[],st=o.len/nv,b=o.base??o.c;let px=0,py=0,a=o.rise
 for(const back of [0,1]){px=0;py=0;a=o.rise
  for(let j=0;j<=nv;j++){
   const t=j/nv,w=o.w/2*sin(PI*min(1,.22+.78*t))**.75*(t>.98?.05:1),ca=cos(a),sa=sin(a),N:P3=[-sa*sy,ca,-sa*cy],tw=(o.twist??0)*t
   for(let i=-1;i<=1;i++){const e=i*w,u=abs(i),h=.34*w*u-(j%2&&o.torn?.10*w*u:0);pos.push(x+sy*px+cy*e*cos(tw)+N[0]*h,y+py+N[1]*h+e*sin(tw),z+cy*px-sy*e*cos(tw)+N[2]*h);const q=back?-1:1;nor.push(q*(N[0]-i*cy*.55),q*(N[1]+.05),q*(N[2]+i*sy*.55));uv.push(e*2+s,t*o.len*2)
    const d=step(1-(o.tip??.12)*(1.1+.8*dice(s*3+j,i+4)),1,t+.10*u*t),g=(.80+.24*t)*(i===0?1.12:.94)*(back?.80:1);shade.copy(b).lerp(o.c,step(.02,.40,t)).multiplyScalar(g).lerp(brown,d);sh.push([shade.r,shade.g,shade.b])}
   px+=st*ca;py+=st*sa;a-=o.droop/nv
  }
  const f=back*(nv+1)*3;for(let j=0;j<nv;j++)for(const i of [0,1]){
   if(o.torn&&j>1&&dice(s+j*3,i)<o.torn){const p=f+3*j+i,out=i?p+1:p,far=out+3,mid=i?p:p+1,up=mid+3;(i>0)!==!!back?idx.push(mid,out,up):idx.push(mid,up,out);void far;continue}
   const p=f+3*j+i;back?idx.push(p,p+3,p+1,p+1,p+3,p+4):idx.push(p,p+1,p+3,p+1,p+4,p+3)}
 }
 const from=k.col.length;k.raw(lam,pos,nor,idx,uv);for(let i=0;from+3*i<k.col.length;i++)for(let e=0;e<3;e++)k.col[from+3*i+e]*=sh[i][e]
}
// Bromeliad: a tight vase that holds rain. Old leaves lie down and bleach, the heart colours when it flowers.
export const bromeliad=(k:Craft,x:number,y:number,z:number,s:number,heart:number,seed=1,n=15,green=0x5f8a3c)=>{
 if(k.low)n=round(n*.42);const g=C(green),h=C(heart);for(let i=0;i<n;i++){const t=(i+.5)/n,d=dice(i,seed),in_=t>.62,c=in_?g.clone().lerp(h,step(.58,.95,t)*(.75+.3*d)):g.clone().multiplyScalar(.72+.5*d).lerp(C(0xa59a4a),t<.22?.6*d+.2:0)
  lamina(k,x+.03*s*sin(i*2.4),y+.02*s,z+.03*s*cos(i*2.4),{yaw:i*2.39996+seed,rise:.30+1.05*t+.18*(d-.5),len:s*(in_?.62:.98-.12*t)*(.84+.3*d),w:s*(.16+.02*d),droop:in_?.30:.95+.75*(1-t)+.3*d,c,base:in_?h.clone().multiplyScalar(.9):g.clone().lerp(C(0xc9cf96),.5),tip:t<.35?.34*d+.08:.09,seed:seed*13+i,twist:.5*(d-.5)})}
}
// A broad-leaved clump: stalks from one foot, leaves as long as an arm, the lowest already going.
export const clump=(g:Pick<G,'l'>&{k?:Craft},x:number,y:number,z:number,s:number,n:number,seed=1,o:{w?:number,tint?:T.Color,rise?:number}={})=>{
 const {l,k}=g;if(l.low)n=max(3,round(n*.6));for(let i=0;i<n;i++){
  const d=dice(i,seed),t=(i+.5)/n,yaw=i*2.39996+seed*1.7,rise=(o.rise??1.35)-.85*t+.2*(d-.5),stalk=s*(.34+.30*(1-t))*(.8+.4*d)*(l.low?.30:1),q=.10*s,sx=x+q*sin(yaw)*.3,sz=z+q*cos(yaw)*.3,ex=sx+sin(yaw)*stalk*cos(rise),ez=sz+cos(yaw)*stalk*cos(rise),ey=y+stalk*sin(rise),old=t>.72&&d<.55,f=.80+.45*dice(i,seed+3)
  if(k&&!k.low)k.rod(M('plaster',old?0x8a7a42:0x6f8a45,{rough:.6,wear:0}),[sx,y-.02,sz],[ex,ey,ez],.011*s+.004,.006*s+.003,5)
  l.folded(old?'oldleaf':'bigleaf',ex,ey,ez,yaw+.5*(d-.5),rise*.72-.10,s*(.62+.30*d)*(l.low?1.4:1),s*(o.w??.27)*(.85+.3*d)*(l.low?1.2:1),1.05+.7*t+.3*d,.30,{ao:.62+.38*(1-t)*(.8+.2*d),sway:.4,tint:old?undefined:new T.Color(f*(o.tint?.r??1),f*(o.tint?.g??1.04),f*(o.tint?.b??.82))})
 }
}
// ---- water ----
// A sheet that comes over a lip: whole at the top, torn into streaks on its way, white where it lands.
export const fall=(k:Craft,p:readonly P3[],w:number,seed=1)=>{
 const m=p.length-1,q=(i:number)=>p[max(0,min(m,i))],at=(t:number):P3=>{const u=t*m,j=min(m-1,Math.floor(u)),f=u-j,[a,b,c,d]=[q(j-1),q(j),q(j+1),q(j+2)];return [0,1,2].map(e=>.5*(2*b[e]+(c[e]-a[e])*f+(2*a[e]-5*b[e]+4*c[e]-d[e])*f*f+(3*b[e]-a[e]-3*c[e]+d[e])*f*f*f)) as P3}
 const nu=k.low?5:18,nv=k.low?6:16,half=(t:number)=>w*(.42+.20*t+.05*sin(t*9+seed)),tone=(a:number,t:number):P3=>{const s=noise(a*13+seed,t*1.5,seed*3)*.62+noise(a*31,t*3.4,seed)*.38,c=step(.40,.66,s+.16*step(.75,1,t)-.10*abs(a-.5));return blend([.30,.34,.33],[1.02,1.04,1.03],c)},from=k.col.length,ts:P3[]=[]
 const pos:number[]=[],nor:number[]=[],uv:number[]=[],idx:number[]=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const t=j/nv,a=i/nu,c=at(t),e=at(min(1,t+.03)),l=hypot(e[1]-c[1],e[2]-c[2])||1,edge=1-.30*step(.35,1,t)*dice(j*3+(i<nu/2?0:7),seed)*(i===0||i===nu?1:0);pos.push(c[0]+(a-.5)*2*half(t)*edge,c[1],c[2]+.035*sin(PI*a)+.018*(noise(a*9,t*4,seed)-.5));nor.push((a-.5)*.5,(e[2]-c[2])/l*.9+.1,-(e[1]-c[1])/l);uv.push(a,t);ts.push(tone(a,t));if(j<nv&&i<nu){const o=j*(nu+1)+i,d=o+nu+1;idx.push(o,d,o+1,o+1,d,d+1)}}
 k.raw(M('glaze',0xe2e9e7,{rough:.16,wear:0}),pos,nor,idx,uv);for(let i=0;from+3*i<k.col.length&&i<ts.length;i++)for(let e=0;e<3;e++)k.col[from+3*i+e]*=ts[i][e]
 // Foam where it lands.
 const e=at(1);if(!k.low)for(let i=0;i<13;i++){const a=i*2.4,d=w*.62*sqrt((i+.5)/13);k.ball(M('plaster',0xe9eeec,{rough:.6,wear:0}),e[0]+d*1.25*cos(a),e[1]+.004,e[2]+.05+d*.55*sin(a),[.05+.05*dice(i,seed),.022,.04+.03*dice(i,seed+1)],6)}
}
export const pond=(k:Craft,x:number,y:number,z:number,edge:(t:number)=>number,rz=1,c=0x20302b,n=28)=>{
 if(k.low)n=12;const pos=[x,y,z],nor=[0,1,0],uv=[x,z],idx:number[]=[];for(let i=0;i<=n;i++){const t=-2*PI*i/n,q=edge(t);pos.push(x+q*cos(t),y,z+q*rz*sin(t));nor.push(0,1,0);uv.push(x+q*cos(t),z+q*rz*sin(t));if(i)idx.push(0,i,i+1)}k.raw(M('glaze',c,{rough:.030,wear:0}),pos,nor,idx,uv)
}
// The usual fate of dark rock in the wet: black where water runs, grey lichen where it does not, moss below.
export const wetRock=(o:{moss?:number,run?:number,pale?:number,wet?:(p:P3)=>number}={})=>(p:P3,n:P3):P3=>{
 const [x,y,z]=p,a=rough(x*1.1+3,y*.8,z*1.1),s=noise(x*2.6+n[0]*1.5,y*.22,z*2.6+n[2]*1.5),f=noise(x*7,y*7,z*7),up=max(0,n[1]);let t:P3=[.80+.42*a,.80+.42*a,.80+.40*a]
 t=blend(t,[.24,.23,.23],(o.run??.8)*step(.50,.64,s*.86+a*.18)*(1-up*.5))
 t=blend(t,[1.75,1.70,1.52],(o.pale??.5)*step(.55,.72,noise(x*1.7+9,y*1.9,z*1.7+4)*.7+f*.3)*(1-up*.3))
 t=blend(t,[.42,.60,.20],(o.moss??.6)*step(.50,.74,a*.45+f*.25+.30*up+.18*clip(-n[2])+.42*Math.exp(-max(0,y)*1.3)))
 const w=o.wet?.(p)??0;return blend(t,[.24,.27,.25],w*.85)
}
// ---- letters with a flat brush ----
export const ring=(n:number,r:number,a0=0):P2[]=>Array.from({length:n},(_,i)=>[r*cos(a0+2*PI*i/n),r*sin(a0+2*PI*i/n)] as P2)
export {aged,blend,C,clip,noise,rough,step}
export const fine=(g:G,hi=.8)=>{g.k.fine=g.k.low?.45:hi;g.l.fine=g.l.low?.4:.56}
export {sqrt,atan2}
// ---- stone with holes in it ----
// What is inside is where `d` is below zero. A net is drawn over the edge of it: one corner in
// every cell that the edge goes through. Slow for a large piece, right for one that is eaten through.
export const netted=(k:Craft,m:Mat,lo:P3,hi:P3,cell:number,d:(x:number,y:number,z:number)=>number,uv:(p:P3)=>P2=p=>[p[0]+p[2],p[1]])=>{
 const n=[0,1,2].map(a=>Math.ceil((hi[a]-lo[a])/cell)+1),at=(i:number,j:number,l:number)=>i+n[0]*(j+n[1]*l),v=new Float32Array(n[0]*n[1]*n[2]),X=(i:number)=>lo[0]+i*cell,Y=(j:number)=>lo[1]+j*cell,Z=(l:number)=>lo[2]+l*cell
 for(let l=0;l<n[2];l++)for(let j=0;j<n[1];j++)for(let i=0;i<n[0];i++)v[at(i,j,l)]=i&&j&&l&&i<n[0]-1&&j<n[1]-1&&l<n[2]-1?d(X(i),Y(j),Z(l)):1
 const own=new Int32Array(v.length).fill(-1),pos:number[]=[],nor:number[]=[],to:number[]=[],idx:number[]=[],e=cell*.35
 for(let l=0;l<n[2]-1;l++)for(let j=0;j<n[1]-1;j++)for(let i=0;i<n[0]-1;i++){
  let s=0,x=0,y=0,z=0;for(let a=0;a<3;a++)for(let q=0;q<4;q++){const b=q&1,c=q>>1,p=a===0?[0,b,c]:a===1?[b,0,c]:[b,c,0],o=[...p];o[a]=1;const f=v[at(i+p[0],j+p[1],l+p[2])],g=v[at(i+o[0],j+o[1],l+o[2])];if(f<0===g<0)continue;const t=f/(f-g);s++;x+=p[0]+(o[0]-p[0])*t;y+=p[1]+(o[1]-p[1])*t;z+=p[2]+(o[2]-p[2])*t}
  if(!s)continue;const p:P3=[lo[0]+(i+x/s)*cell,lo[1]+(j+y/s)*cell,lo[2]+(l+z/s)*cell],g=[d(p[0]+e,p[1],p[2])-d(p[0]-e,p[1],p[2]),d(p[0],p[1]+e,p[2])-d(p[0],p[1]-e,p[2]),d(p[0],p[1],p[2]+e)-d(p[0],p[1],p[2]-e)],w=hypot(g[0],g[1],g[2])||1;own[at(i,j,l)]=pos.length/3;pos.push(...p);nor.push(g[0]/w,g[1]/w,g[2]/w);to.push(...uv(p))
 }
 for(let l=1;l<n[2]-1;l++)for(let j=1;j<n[1]-1;j++)for(let i=1;i<n[0]-1;i++)for(let a=0;a<3;a++){
  const f=v[at(i,j,l)],g=v[at(i+(a===0?1:0),j+(a===1?1:0),l+(a===2?1:0))];if(f<0===g<0)continue
  const c=a===0?[own[at(i,j,l)],own[at(i,j-1,l)],own[at(i,j-1,l-1)],own[at(i,j,l-1)]]:a===1?[own[at(i,j,l)],own[at(i,j,l-1)],own[at(i-1,j,l-1)],own[at(i-1,j,l)]]:[own[at(i,j,l)],own[at(i-1,j,l)],own[at(i-1,j-1,l)],own[at(i,j-1,l)]];if(c.some(q=>q<0))continue
  f<0?idx.push(c[0],c[2],c[1],c[0],c[3],c[2]):idx.push(c[0],c[1],c[2],c[0],c[2],c[3])
 }
 // The two halves of a facet lie the way that the surface says.
 for(let i=0;i<idx.length;i+=3){const [a,b,c]=[idx[i]*3,idx[i+1]*3,idx[i+2]*3],u=[0,1,2].map(q=>pos[b+q]-pos[a+q]),w=[0,1,2].map(q=>pos[c+q]-pos[a+q]);if((u[1]*w[2]-u[2]*w[1])*(nor[a]+nor[b]+nor[c])+(u[2]*w[0]-u[0]*w[2])*(nor[a+1]+nor[b+1]+nor[c+1])+(u[0]*w[1]-u[1]*w[0])*(nor[a+2]+nor[b+2]+nor[c+2])<0){const t=idx[i+1];idx[i+1]=idx[i+2];idx[i+2]=t}}
 k.raw(m,pos,nor,idx,to)
}
// ---- a cane of tall bamboo ----
// Hollow lengths with a ring between them, shorter at the foot; the tip bows under its own leaves.
export const cane=({k,l}:Pick<G,'k'|'l'>,x:number,z:number,h:number,R:number,o:{yaw:number,bow:number,c:number,leaves?:number,seed?:number,dead?:boolean})=>{
 const s=o.seed??x*7+z*3,n=k.low?3:10,at=(t:number):P3=>[x+o.bow*h*t**2.3*sin(o.yaw),h*t*(1-.10*o.bow*t*t*3),z+o.bow*h*t**2.3*cos(o.yaw)],m=M('plaster',o.c,{rough:.38,wear:0,size:.7}),pale=M('plaster',0xc8c7a4,{rough:.6,wear:0})
 for(let i=0;i<n;i++){const a=(i/n)**1.12,b=((i+1)/n)**1.12,r0=R*(1-.80*a),r1=R*(1-.80*b);k.rod(m,at(a),at(b),r0*.97,r1*1.0,k.low?3:R>.04&&a<.5?7:4);if(!k.low&&i&&a<.55){const p=at(a);k.turn(pale,[[r0*1.10,-.012],[r0*1.06,.014]],p[0],p[1],p[2],{n:6})}}
 if(o.dead)return
 for(let j=0,c=k.low?18:o.leaves??26;j<c;j++){const t=.34+.66*((j+.5)/c)**.8,d=dice(j,s),b=j*2.39996+s,p=at(t),q=min(.72,.26+.75*(1-t)*d+.25*d),e:P3=[p[0]+q*sin(b),p[1]+.12-.10*d,p[2]+q*cos(b)],f=.78+.5*dice(j,s+3);if(!k.low&&q>.60)k.rod(m,p,e,.006,.003,3)
  for(let i=0;i<(k.low?1:2);i++)l.twig('bambooT',p[0]+(e[0]-p[0])*(.55+.35*i),p[1]+(e[1]-p[1])*(.55+.35*i),p[2]+(e[2]-p[2])*(.55+.35*i),[sin(b+(i?.7:-.7)),.10-.5*d,cos(b+(i?.7:-.7))],(k.low?1.75:1.25)*(.8+.45*dice(j,s+i+5)),(d-.5)*1.6,{sag:.3,ao:.5+.5*t,sway:.35+.5*t,n:[sin(b)*.6,.6,cos(b)*.6],tint:new T.Color(f*1.0,f*1.02,f*.72)})}
}
