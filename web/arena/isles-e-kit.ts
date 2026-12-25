// What the isles of Monaco, Versailles, Miami, Vejer and Barcelona share: chairs that somebody has
// just left, an agave that flowers once, a gull, prickly pear, iron that rusts from its joints.
import * as T from 'three'
import {iron,M,painted,type Craft,type Mat,type P2,type P3} from './fences-craft'
import {blend,C,noise,over,rough,step,strap} from './isles-a-kit'
import {dice,lamina} from './isles-d-kit'
import type {G} from './planters'
import {limb} from './planters-trees'
const {PI,sin,cos,abs,min,max,hypot,round}=Math
// Paint on cast iron: it goes at the joints and at the foot, brown under it, and the brown runs.
export const peeling=(from:number,o:{much?:number,to?:number}={})=>{const a=over(from,o.to??0x6b4630),b=over(from,0x3f2a1e);return ([x,y,z]:P3,n:P3):P3=>{const q=rough(x*2.1,y*1.6,z*2.1),s=noise(x*8,y*.6,z*8),f=noise(x*6+3,y*6,z*6),t=step(.58,.72,.48*q+.30*s+.14*f+(o.much??.05)+.05*max(0,n[1])),k=.80+.32*q;return blend([k,k,k],blend(a,b,step(.45,.8,f)),t*.9)}}
// Wood and wall that have seen weather: `foot` is how far the damp climbs.
export const worn=(o:{foot?:number,dark?:number,run?:number}={})=>([x,y,z]:P3,n:P3):P3=>{const a=rough(x*1.4+2,y*1.1,z*1.4),b=noise(x*6.1+n[0],y*.45,z*6.1+n[2]),k=.82+.32*a,t=blend([k,k*.99,k*.97],[.42,.39,.34],(o.run??.5)*step(.56,.84,b*.75+a*.3)*(1-max(0,n[1])));return blend(t,[.40,.38,.31],(o.dark??.6)*step((o.foot??.6)*(.6+.8*a),0,y))}
export const chair=(k:Craft,x:number,y:number,z:number,ry:number,frame:Mat,seat:Mat,o:{down?:boolean,rx?:number}={})=>k.in(x,y+(o.down?.23:0),z,()=>{
 for(const s of [-1,1]){k.box(frame,s*.20,.44,-.19,.032,.90,.030,{rx:-.10,b:0});k.box(frame,s*.20,.225,.17,.032,.47,.030,{rx:.16,b:0});k.box(frame,s*.20,.45,0,.030,.030,.42,{b:0})}
 k.box(seat,0,.475,.01,.42,.035,.42,{b:.008});for(const h of k.low?[.80]:[.68,.82])k.box(frame,0,h,-.225,.40,k.low?.18:.085,.018,{rx:-.10,b:0});if(!k.low)for(const e of [-.17,.15])k.box(frame,0,.20,e,.39,.022,.022,{b:0})
},{ry,rx:o.down?PI/2-.12:o.rx??0})
// Blue and stiff, a hand's breadth thick at the foot. Old ones flower once, on a mast as high as a house.
export const century=(k:Craft,x:number,y:number,z:number,s:number,seed:number,o:{n?:number,mast?:number,c?:number}={})=>{
 const n=round((o.n??26)*(k.low?.42:1)),c=C(o.c??0x7d9a8b),pale=C(0xb9c8a8);for(let i=0;i<n;i++){const t=(i+.5)/n,d=dice(i,seed);lamina(k,x+.10*s*sin(i*2.4),y+.02,z+.10*s*cos(i*2.4),{yaw:i*2.39996+seed,rise:.10+1.18*t+.14*(d-.5),len:s*(1.05-.28*t)*(.85+.28*d),w:s*.25*(1-.30*t),droop:t<.45?.55*(1-t)+.5*d*(1-t):-.12,c:c.clone().multiplyScalar(.72+.42*d),base:pale,tip:.05+.12*d*(1-t),seed:seed*7+i})}
 const H=o.mast;if(!H)return
 const at=(t:number):P3=>[x+.05*H*sin(t*1.7)*t,y+H*t,z+.03*H*t*t],stem=M('bark',0x8f9468,{wear:.1}),bud=M('moss',0xb4b052,{rough:.9,wear:0});limb(k,stem,[0,.25,.5,.75,1].map(at),.085,.022,k.low?5:9)
 if(!k.low)for(let i=0;i<13;i++){const t=.10+.42*i/13,p=at(t),a=i*2.4;k.box(M('oak',0xa08d62,{wear:.2}),p[0]+.075*sin(a),p[1],p[2]+.075*cos(a),.07,.17,.02,{ry:a,rx:-.22,b:0})}
 for(let i=0,m=k.low?6:15;i<m;i++){const t=.56+.42*(i+.5)/m,p=at(t),a=i*2.39996,L=(.95-.72*(t-.56)/.44)*(H/5.6),e:P3=[p[0]+L*sin(a),p[1]+.16*L,p[2]+L*cos(a)];limb(k,stem,[p,[p[0]+L*.55*sin(a),p[1]+.02*L,p[2]+L*.55*cos(a)],e],.022,.012,k.low?3:5);for(let j=0;j<(k.low?1:3);j++){const q=a+j*2.3;k.ball(bud,e[0]+(j?.10:0)*sin(q),e[1]+.05+(j?.02:.07),e[2]+(j?.10:0)*cos(q),[k.low?.20:.105,k.low?.09:.06,k.low?.20:.105],5)}}
}
// Pads on pads, spines as pale dots, fruit along the upper rim.
export const nopal=(k:Craft,x:number,y:number,z:number,s:number,seed:number,n=9,fruit=0xb5432f)=>{
 if(k.low)n=round(n*.55);const pads:{p:P3,yaw:number,lean:number,h:number}[]=[]
 for(let i=0;i<n;i++){const from=i<2?undefined:pads[Math.floor(dice(i,seed)*min(pads.length,6))],d=dice(i,seed+3),h=s*(from?.40+.12*d:.56),yaw=(from?from.yaw+1.1*(d-.5):seed+i*1.7),side=from?(dice(i,seed+5)-.5)*1.5:.15*(i-.5),b:P3=from?[from.p[0]+cos(from.yaw)*sin(side)*from.h*.42+sin(from.yaw)*sin(from.lean)*from.h*.86,from.p[1]+from.h*.88*cos(side*.6),from.p[2]-sin(from.yaw)*sin(side)*from.h*.42+cos(from.yaw)*sin(from.lean)*from.h*.86]:[x+.42*s*(i-.5)*cos(seed),y-.03,z-.42*s*(i-.5)*sin(seed)],lean=.35*(dice(i,seed+7)-.5),m=M('glaze',[0x7c935c,0x6d8752,0x8a9f69][i%3],{rough:.62,wear:.05});pads.push({p:b,yaw,lean,h})
  k.in(b[0],b[1],b[2],()=>{k.ball(m,0,h*.48,0,[h*.33,h*.52,h*.075],k.low?6:9);if(!k.low){for(let j=0;j<6;j++){const a=j*2.4,q=.24*h*Math.sqrt((j+.5)/6);for(const e of [-1,1])k.ball(M('stone',0xd9cfae,{wear:0}),q*cos(a),h*.50+1.5*q*sin(a),e*h*.070*Math.sqrt(1-(q/h/.33)**2),h*.016,3)}if(i>2)for(let j=0;j<4;j++){if(dice(i*5+j,seed)<.4)continue;const a=PI/2+(j-1.5)*.42;k.ball(M('glaze',j%3?fruit:0xc98a3a,{rough:.5,wear:0}),h*.33*cos(a),h*(.48+.55*sin(a)),0,[h*.052,h*.085,h*.052],6)}}},{ry:yaw,rx:lean,rz:-side*.55})}
}
// A gull that looks into the wind.
export const gull=(k:Craft,x:number,y:number,z:number,ry:number,s=1)=>k.in(x,y,z,()=>{const w=M('stone',0xe9e8e2,{wear:0,rough:.9}),q=M('stone',0x8f989e,{wear:0,rough:.9}),n=k.low?5:10,o=M('stone',0xd98a2c,{wear:0});k.ball(w,0,.16,0,[.075,.080,.17],n);k.ball(q,0,.185,-.05,[.080,.055,.19],n);k.ball(w,0,.28,.13,[.048,.055,.062],n);if(k.low)return;k.rod(o,[0,.275,.18],[0,.262,.255],.013,.005,5);for(const s of [-1,1]){k.rod(o,[s*.028,.09,0],[s*.03,0,.01],.007,.006,4);k.ball(M('glaze',0x15120f,{rough:.2,wear:0}),s*.040,.295,.150,.008,5)}},{ry,s})
// Plates that lap over each other in rows on the faces of a steep roof: `at(u,v)` runs from the eave (v=0) up.
export const scales=(k:Craft,m:Mat,rows:number,width:(v:number)=>number,at:(u:number,v:number)=>P3,size:number,tone:(row:number,i:number,p:P3)=>P3|undefined)=>{
 const pos:number[]=[],nor:number[]=[],uv:number[]=[],idx:number[]=[],tint:P3[]=[],form:P2[]=[[-.5,.32],[.5,.32],[.5,-.42],[.33,-.78],[0,-.95],[-.33,-.78],[-.5,-.42]]
 for(let j=0;j<rows;j++){const v=(j+.5)/rows,W=width(v),n=max(1,round(W/size)),dv=1/rows;for(let i=-1;i<=n;i++){const c=(i+.5+(j%2?.5:0))/n;if(c<.01||c>.99)continue;const p=at(c,v),e=tone(j,i,p);if(!e)continue
   const a=at(min(1,c+.01),v),b=at(max(0,c-.01),v),t=at(c,min(1,v+.01)),d=at(c,max(0,v-.01)),X=new T.Vector3(a[0]-b[0],a[1]-b[1],a[2]-b[2]).normalize(),Y=new T.Vector3(t[0]-d[0],t[1]-d[1],t[2]-d[2]),h=Y.length()/(min(1,v+.01)-max(0,v-.01))*dv;Y.normalize();const N=X.clone().cross(Y),base=pos.length/3,w=W/n*.97,tl=.10*(dice(i*7+j,1)-.5),tw=.10*(dice(i*5+j,2)-.5)
   for(const [f,g] of form){const x=max(-c*W,min((1-c)*W,f*w)),y=g*h*1.12,o=.020-.016*g+tl*y*.6;pos.push(p[0]+X.x*x+Y.x*y+N.x*o,p[1]+X.y*x+Y.y*y+N.y*o,p[2]+X.z*x+Y.z*y+N.z*o);nor.push(N.x+X.x*(f*.35+tw)+Y.x*(-.10+tl),N.y+X.y*(f*.35+tw)+Y.y*(-.10+tl),N.z+X.z*(f*.35+tw)+Y.z*(-.10+tl));uv.push(p[0]*2+x*2,p[1]*2+y*2);const q=g<-.6?1.10:g>0?.62:1;tint.push([e[0]*q,e[1]*q,e[2]*q])}
   for(let q=1;q<6;q++)idx.push(base,base+q+1,base+q)
   // The edge that lies in its own shade.
   const s=pos.length/3;for(const q of [3,4,5]){const o=(base+q)*3;for(const e_ of [0,1]){pos.push(pos[o]-N.x*.026*e_,pos[o+1]-N.y*.026*e_,pos[o+2]-N.z*.026*e_);nor.push(-Y.x,-Y.y,-Y.z);uv.push(q*.1,e_*.1);tint.push([e[0]*.42,e[1]*.42,e[2]*.42])}}for(let q=0;q<2;q++){const f=s+2*q;idx.push(f,f+1,f+2,f+1,f+3,f+2)}
  }}
 const from=k.col.length;k.raw(m,pos,nor,idx,uv);for(let i=0;from+3*i<k.col.length;i++)for(let e=0;e<3;e++)k.col[from+3*i+e]*=tint[i][e]
}
// Limestone as it breaks: beds that dip, joints across them, every block pushed out or lost a little.
// `at` gives a place on it. The seams are dark because nothing dries in them.
export type Crag={p:P3,r:P3,seed:number,ry?:number,bed?:number,dip?:number,lean?:P2,square?:number,rough?:number}
const crag_=(o:Crag,t:number,v:number):{p:P3,d:number}=>{
 const ph=-.36+v*(PI/2+.36),c=max(0,cos(ph))**(o.square??.46),s=sin(ph)<0?sin(ph):sin(ph)**.86,x=o.r[0]*c*cos(t),y=o.r[1]*s,z=o.r[2]*c*sin(t),B=o.bed??.62,e=o.seed*3.7,A=B*(o.rough??1)
 const w=(y+(o.dip??.22)*x+.12*z)/B+.55*(noise(x*.55+e,y*.4,z*.55)-.5)+40,b=Math.floor(w),f=w-b,len=B*(1.3+1.5*dice(b,o.seed)),n=max(3,round(2*PI*(o.r[0]+o.r[2])/2/len)),a=((t/(2*PI)%1+1)%1*n+dice(b,o.seed+1))%n,j=Math.floor(a),g=a-j
 const seam=max(Math.exp(-((min(f,1-f)*B/.085)**2)),.8*Math.exp(-((min(g,1-g)*len/.085)**2))),out=A*(.85*(dice(b*7+j,o.seed+2)-.5)+.45*(dice(b,o.seed+3)-.5)+.30*(f-.5)*(dice(b+j*3,o.seed+4)-.5)*2)*(1-.45*max(0,s)**4)-.10*seam+.16*(noise(x*1.9+e,y*1.9,z*1.9)-.5),k=1+out/(.6*(o.r[0]+o.r[2])/2+.4*o.r[1]),q=o.ry??0
 const X=x*k+(o.lean?.[0]??0)*max(0,s)**1.4,Y=y*(1+.4*(k-1)),Z=z*k+(o.lean?.[1]??0)*max(0,s)**1.4
 return {p:[o.p[0]+X*cos(q)+Z*sin(q),o.p[1]+Y,o.p[2]-X*sin(q)+Z*cos(q)],d:1-.62*seam+.10*out/A}
}
export const onCrag=(o:Crag,t:number,v:number)=>crag_(o,t,v).p
export const crag=(k:Craft,m:Mat,o:Crag,nu:number,nv:number,size=1.7)=>{
 if(k.low){nu=max(9,round(nu*.26));nv=max(4,round(nv*.28))}
 const pos:number[]=[],nor:number[]=[],uv:number[]=[],idx:number[]=[],dim:number[]=[],W=nu+1,R=(o.r[0]+o.r[2])/2
 for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=crag_(o,2*PI*(i%nu)/nu,j/nv);pos.push(...q.p);dim.push(q.d);nor.push(0,0,0);uv.push(-2*PI*i/nu*R/size,j/nv*(o.r[1]*.8+R*.8)/size);if(i&&j){const a=(j-1)*W+i-1,b=a+W;idx.push(a,b,a+1,a+1,b,b+1)}}
 const add=(i:number,x:number,y:number,z:number)=>{nor[3*i]+=x;nor[3*i+1]+=y;nor[3*i+2]+=z}
 for(let t=0;t<idx.length;t+=3){const [a,b,c]=[idx[t]*3,idx[t+1]*3,idx[t+2]*3],u=[0,1,2].map(e=>pos[b+e]-pos[a+e]),v=[0,1,2].map(e=>pos[c+e]-pos[a+e]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]] as P3;for(const e of [a,b,c])add(e/3,...n)}
 for(let j=0;j<=nv;j++){const a=j*W,b=a+nu;add(a,nor[3*b],nor[3*b+1],nor[3*b+2]);for(let e=0;e<3;e++)nor[3*b+e]=nor[3*a+e]}
 for(let i=0;i<=nu;i++){const a=nv*W+i;nor[3*a]=0;nor[3*a+1]=1;nor[3*a+2]=0}
 // Broken stone shows planes: each face keeps most of its own direction.
 const P:number[]=[],N:number[]=[],U:number[]=[],D:number[]=[],I:number[]=[]
 for(let t=0;t<idx.length;t+=3){const f=[idx[t],idx[t+1],idx[t+2]],[a,b,c]=f.map(e=>[pos[3*e],pos[3*e+1],pos[3*e+2]]),u=[0,1,2].map(e=>b[e]-a[e]),v=[0,1,2].map(e=>c[e]-a[e]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=hypot(n[0],n[1],n[2])||1
  for(const e of f){const s=hypot(nor[3*e],nor[3*e+1],nor[3*e+2])||1;I.push(P.length/3);P.push(pos[3*e],pos[3*e+1],pos[3*e+2]);const f_=k.low?.28:.62,w=[0,1,2].map(q=>f_*n[q]/l+(1-f_)*nor[3*e+q]/s),h=hypot(w[0],w[1],w[2])||1;N.push(w[0]/h,w[1]/h,w[2]/h);U.push(uv[2*e],uv[2*e+1]);D.push(dim[e])}}
 k.raw(m,P,N,I,U,D)
}
export const black=iron(0x24282a,{rough:.55,wear:.6}),brassy=M('brass',0xc39a4e,{rough:.32,metal:.95,wear:.35})
// Rope between posts, with the belly that rope has.
export const swagged=(k:Craft,m:Mat,p:readonly P3[],drop:number,r=.014)=>{for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],n=k.low?3:8;strap(k,m,Array.from({length:n+1},(_,j)=>{const t=j/n;return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-4*drop*t*(1-t),a[2]+(b[2]-a[2])*t] as P3}),r,k.low?3:5)}}
// A bed of flowers along a line, planted in groups, with gaps where people step over it.
export const border=({l,r}:G,at:(t:number)=>readonly [number,number],n:number,o:{leaf:'geranium'|'lavender'|'box'|'trail',flower:'geraniums'|'lavenders'|'daisies'|'lantana'|'petunias',dyes:readonly number[],h:number,gap?:number,tint?:number})=>{
 if(l.low)n=round(n*.42);const D=o.dyes.map(C);for(let i=0;i<n;i++){const t=(i+.6*r())/n;if(noise(t*23+3,1,o.h*9)<(o.gap??.30))continue;const [x,z]=at(t),h=o.h*(.72+.5*r()),d=D[Math.floor(noise(t*9,4,2)*1.6*D.length)%D.length],s=o.h*1.05*(l.low?1.4:1);l.tuft(o.leaf,x,h*.38,z,s,s*.9,3,{ao:.72,tint:o.tint===undefined?undefined:C(o.tint)});l.tuft(o.leaf,x+.10*(r()-.5),h*.62,z+.10*(r()-.5),s*.85,s*.8,2,{ao:.95,tint:o.tint===undefined?undefined:C(o.tint)});for(let j=0;j<(l.low?1:3);j++)l.card(o.flower,x+.22*(r()-.5),h*(.92+.22*r()),z+.20*(r()-.5),s*.62,s*.62,{yaw:r()*6.3,pitch:-.5-.6*r(),bloom:true,tint:d.clone().multiplyScalar(.82+.3*r()),sway:.3,n:[0,.9,.2]})}
}
