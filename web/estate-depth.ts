// The houses that look down on a harbour, as far as one sees into their balconies: floors that stand out from the wall and show their
// undersides, rails and panes in front of the rooms, awnings let down over the edge, hedges in troughs, screens of cane, a bay that
// somebody has glazed in. And what stands on such a roof: the flat set back behind its terrace, pergolas, chimneys, aerials, a rail.
// Everything goes into the mesh of the houses, so it costs triangles and not one call more. web/estate-fronts.ts paints what is
// farther away than this.
import * as T from 'three'
import {front} from './estate-fronts'

const {floor,max,min,abs,hypot,PI,cos,sin}=Math
const part=(n:number)=>n-floor(n)
const lot=(...k:number[])=>{let h=.371;for(const v of k)h=part(sin(h*57.3+v*91.7+3.1)*43758.5453);return h}
export type Put=(P:number[][],N:number[],uv:number[][],L:number,H:number,kind:number,layer:number,col:T.Color,shade:number[],storey?:number)=>void
// How far the rooms lie behind the edge of the floor.
export const depth:Record<number,number>={[front.long]:1.5,[front.loggia]:1.15,[front.frame]:.32}
const plain=-5,render=2,leaf=9
// Says of a piece that starts at zero of its own that it hangs high over the street, where no lamp lights it.
const aloft=[-1000,-1000,-1000,-1000]
const flat=(P:number[][],n:number[])=>{const [a,b,c]=P,u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];return (u[1]*w[2]-u[2]*w[1])*n[0]+(u[2]*w[0]-u[0]*w[2])*n[1]+(u[0]*w[1]-u[1]*w[0])*n[2]<0?[...P].reverse():P}
const face=(put:Put,P:number[][],n:number[],col:T.Color,layer=render,kind=plain)=>{const Q=flat(P,n);put(Q,n,abs(n[1])>.7?Q.map(p=>[p[0],p[2]]):Q.map(p=>[p[0]*abs(n[2])+p[2]*abs(n[0]),p[1]]),1,1,kind,layer,col,[])}
const dyes=[[.030,.17,.50],[.80,.53,.05],[.70,.67,.60],[.62,.20,.05],[.04,.19,.11],[.46,.38,.26],[.60,.27,.27],[.66,.65,.63],[.030,.17,.50]] as const
const tone=(c:T.Color,k:number)=>c.clone().multiplyScalar(k)
const green=(k:number)=>new T.Color(.040,.072,.022).multiplyScalar(k)

// One straight piece of a front: from [x0,z0] to [x1,z1], u0 to u1 along the whole of it, which is L long and H high.
export type Front={x0:number,z0:number,x1:number,z1:number,nx:number,nz:number,u0:number,u1:number,L:number,H:number,y:number,low:number,style:number,layer:number,storey:number,seed:number,tint:T.Color,trim:T.Color,near:boolean,
 // At an end where the balcony goes on round the corner nothing closes it.
 round:readonly [boolean,boolean]}
export function frontage(put:Put,f:Front){
 const {nx,nz,u0,u1,L,H,y,seed,tint,trim,near}=f,l=u1-u0,kin=f.style%100,awn=floor(f.style%1000/100),shut=floor(f.style/1000),ex=(f.x1-f.x0)/l,ez=(f.z1-f.z0)/l
 const P=(u:number,v:number,o:number)=>[f.x0+ex*(u-u0)+nx*o,y+v,f.z0+ez*(u-u0)+nz*o],n=[nx,0,nz],down=[0,-1,0],up=[0,1,0]
 const rows=max(1,floor(H/f.storey+.3)),s=H/rows,pitch=kin===front.long?6.2:kin===front.loggia?3.7:kin===front.frame?3.1:3,cols=max(1,floor((L-.9)/pitch+.35)),w=L/cols
 const band=(a:number,b:number,v0:number,v1:number,o:number,col:T.Color,layer=render)=>face(put,[P(b,v0,o),P(a,v0,o),P(a,v1,o),P(b,v1,o)],n,col,layer)
 if(kin===front.glass){
  // A tower of glass has a blade at every floor.
  const edge=tone(trim,.92);for(let c=1;c<=rows;c++){const v=c*s-(c===rows?.2:0);band(u0,u1,v-.06,v+.14,.52,edge);face(put,[P(u0,v-.06,0),P(u1,v-.06,0),P(u1,v-.06,.52),P(u0,v-.06,.52)],down,tone(trim,.42))}
  return
 }
 const D=depth[kin],lip=kin===front.long?.10:0,edge=kin===front.long?.24:kin===front.loggia?.26:.40,own=lot(seed,1)
 // The wall behind.
 const a0=u0<.01&&f.round[0]?D:u0,a1=L-u1<.01&&f.round[1]?L-D:u1
 if(a1>a0)put([P(a1,f.low,-D),P(a0,f.low,-D),P(a0,H,-D),P(a1,H,-D)],n,[[a1,f.low],[a0,f.low],[a0,H],[a1,H]],L,H,f.style+10000,f.layer,tint,[],s)
 const under=tone(trim,.50),pale=trim
 for(let c=0;c<=rows;c++){
  const last=c===rows,v=last?H-.34:c*s,h=last?.34:edge
  if(c||kin===front.frame)band(u0,u1,v,v+h,lip,last?tone(pale,1.02):tone(pale,.95+.07*lot(seed,c,3)))
  if(c)face(put,[P(u0,v,-D),P(u1,v,-D),P(u1,v,lip),P(u0,v,lip)],down,under)
  if(!last&&c&&y+v<9)face(put,[P(u0,v+h,-D),P(u1,v+h,-D),P(u1,v+h,lip),P(u0,v+h,lip)],up,tone(pale,.62))
 }
 // What divides the bays.
 const pier=(u:number,wide:number,col:T.Color,o:number,sides:number)=>{const a=max(u0,u-wide/2),b=min(u1,u+wide/2);if(b>a)band(a,b,0,H,o,col,f.layer);for(const e of [-1,1]){const q=u+e*wide/2;if(sides&e+2&&q>=u0-.01&&q<=u1+.01)face(put,[P(q,0,-D),P(q,H,-D),P(q,H,o),P(q,0,o)],[ex*e,0,ez*e],tone(col,.78),f.layer)}}
 for(let k=0;k<=cols;k++){
  const u=k*w,first=!k,end=k===cols;if(u<u0-w*.1||u>u1+w*.1)continue
  if(first&&f.round[0]||end&&f.round[1])continue
  if(kin===front.long){if(first||end||k%2===(own<.5?0:1))pier(first?.1:end?L-.1:u,.2,first||end?tint:/* Between two flats stands a screen in the shade of the floor above, no white pillar (Monaco 0183). */tone(tint,.62),-.30,first?2:end?1:3)}
  else if(kin===front.loggia)pier(first?.2:end?L-.2:u,first||end?.4:.8,tint,0,first?2:end?1:3)
  else pier(first?.15:end?L-.15:u,.3,pale,0,first?2:end?1:3)
 }
 // What stands at the edge of the floor, flat by flat.
 const kr=shut>2.5?.9:shut>1.5?.6:shut>.5?.1:own*.8,metal=new T.Color(.52,.52,.53),/* Panes of smoked glass with the room behind them: 86, 91, 105 for the front as a whole on 0183 of Monaco. */pane=new T.Color(.285,.300,.305),choice=awn>.5?awn:floor(lot(seed,7)*9),some=awn>7.5?.06:awn>.5?.27:.18
 for(let c=0;c<rows;c++)for(let k=floor(u0/w+.02);k<cols&&k*w<u1-.02;k++){
  const a=max(u0,k*w),b=min(u1,(k+1)*w),q=(i:number)=>lot(seed*31,c+1.5,k+2.5,i),v=c*s+edge,room=s-edge,head=(c+1)*s-(c===rows-1?.36:.03),mid=(a+b)/2,t=.93+.12*q(1)
  if(kin===front.frame){band(a+.15,b-.15,v,v+.86,-.16,tone(tint,t),f.layer);if(near)band(a+.15,b-.15,v+.86,v+.92,-.14,metal);continue}
  const in0=kin===front.loggia?a+(a>k*w-.01?.4:0):a,in1=kin===front.loggia?b-(b<(k+1)*w+.01?.4:0):b;if(in1-in0<.3)continue
  const glazed=kin===front.long?q(2)<.055+.05*(own>.6?1:0):q(2)<.04
  if(glazed){put([P(in1,v,-.06),P(in0,v,-.06),P(in0,head,-.06),P(in1,head,-.06)],n,[[in1-in0,0],[0,0],[0,room],[in1-in0,room]],in1-in0,head-v,front.glass,f.layer,tone(tint,.6),aloft,head-v);continue}
  const kf=kr>=.36&&kr<.70&&lot(seed*5,floor(k/2),c>>1)<.38?.8:kr,solid=kin===front.loggia?q(3)<.55:kf<.36,tall=1.0
  if(solid)band(in0,in1,v,v+tall,lip-.03,kin===front.loggia?tone(tint,t):tone(pale,.93*t),f.layer)
  else if(kin===front.loggia){band(in0,in1,v,v+.42,lip-.03,tone(tint,t),f.layer);if(near)for(const e of [.68,1.0])band(in0,in1,v+e-.025,v+e+.025,lip-.03,metal)}
  else if(kf<.70){band(in0,in1,v+.05,v+tall-.02,lip-.05,tone(pane,.8+.5*q(4)));band(in0,in1,v+tall-.02,v+tall+.05,lip-.02,metal)}
  else if(near)for(const e of [.20,.46,.72,1.0])band(in0,in1,v+e-(e>.9?.035:.018),v+e+(e>.9?.035:.018),lip-.04,tone(metal,e>.9?1.05:.8))
  else band(in0,in1,v+tall-.06,v+tall+.04,lip-.04,tone(metal,.9))
  if(solid&&near&&kin===front.long)band(in0,in1,v+tall,v+tall+.05,lip,metal)
  // Awnings, where somebody was at home while the sun was on them: one here, three in a row there. Wound up they are a white tube.
  if((choice<6.5||awn>6.5)&&choice>.5){
   const row=lot(seed*17,c,floor(k/2+q(5)*.4))<some*1.35,dye=new T.Color(...dyes[choice-1])
   for(const [i,g0,g1] of (kin===front.long?[[0,.05,.48],[1,.53,.96]]:[[0,.04,.96]]) as readonly (readonly [number,number,number])[]){
    const p0=in0+(in1-in0)*g0,p1=in0+(in1-in0)*g1,r=(j:number)=>lot(seed*13,c,k,i,j);if(p1-p0<.8)continue
    if(!row||r(1)>.78){if(near&&r(2)<.45)band(p0,p1,head-.16,head-.03,lip-.10,new T.Color(.52,.51,.49));continue}
    const out=lip+.35+.85*r(3),fall=min(room-.4,(.55+.75*r(3))*(.8+.5*r(4))),m=hypot(out+.1,fall),N=[nx*fall/m,(out+.1)/m,nz*fall/m],hang=head-.07-fall,shade=tone(dye,.9+.25*r(5)),Q=[P(p1,head-.07,-.1),P(p0,head-.07,-.1),P(p0,hang,out),P(p1,hang,out)]
    face(put,Q,N,shade);face(put,Q,N.map(x=>-x),tone(shade,.62));band(p0,p1,hang-.17,hang,out,tone(shade,.92));if(near)face(put,[P(p1,hang-.17,out-.01),P(p0,hang-.17,out-.01),P(p0,hang,out-.01),P(p1,hang,out-.01)],[-nx,0,-nz],tone(shade,.5))
   }
  }
  // Hedges in troughs, most of them on the top floor, and what hangs over the rail.
  if(near&&q(6)<(c===rows-1?.62:.15)){
   const l0=.8+(in1-in0-1)*(.25+.75*q(7)),g0=in0+.1+(in1-in0-l0-.2)*q(8),m=max(2,Math.round(l0/.55)),base=v+(solid?tall-.12:.35),hold=tone(green(1),.7+.9*q(9));let was=.25+.35*q(10)
   for(let i=0;i<m;i++){const nextH=.18+.55*lot(seed,c,k,i,11),A=g0+l0*i/m,B=g0+l0*(i+1)/m;if(B>u1||A<u0)break;face(put,[P(B,base-.3*lot(seed,c,k,i,12),lip+.05),P(A,base-.3*lot(seed,c,k,i-1,12),lip+.05),P(A,base+was,lip-.12),P(B,base+nextH,lip-.12)],n,tone(hold,.8+.5*lot(seed,i,k,c)),leaf);was=nextH}
  }
  // A screen of cane against the neighbours, washing, a parasol tied up for the night.
  else if(near&&q(12)<.13){const kind=q(13),A=in0+(in1-in0)*(.08+.6*q(14));if(kind<.45)band(A,min(in1,A+1.1+1.4*q(15)),v,v+min(room-.4,1.7+.4*q(16)),-.35,new T.Color(.34,.28,.19));else if(kind<.7)band(A,min(in1,A+1.3),v+.75,v+1.55,-.30,new T.Color(...([[.50,.50,.49],[.20,.26,.42],[.44,.20,.17]] as const)[floor(q(17)*3)]));else{band(A,A+.16,v+.2,v+2.2,-.45,new T.Color(.55,.52,.44))}}
 }
}

// What stands on a flat roof. `ring` gives the outline drawn in by so many metres, `box` puts a box on [x,z].
export type Roof={ring:(d:number)=>number[][],lid:(p:number[][],H:number,layer:number,col:T.Color)=>void,box:(x:number,z:number,w:number,d:number,y0:number,y1:number,col:T.Color,layer:number,kind:number)=>void,cabin:(x:number,z:number,w:number,d:number,y0:number,y1:number,col:T.Color,layer:number)=>void,within:(x:number,z:number)=>boolean,at:(a:number,e:number)=>number[],lo:number[],hi:number[],area:number,y:number,h:number,seed:number,tint:T.Color,trim:T.Color,near:boolean,tower:boolean,layer:number}
export function roofline(put:Put,r:Roof){
 const {ring,y,h,seed,tint,trim,near}=r,long=r.hi[0]-r.lo[0],wide=r.hi[1]-r.lo[1],q=(...k:number[])=>lot(seed*23,...k),metal=new T.Color(.50,.50,.51),o=ring(0),n=o.length
 const side=(p:number[][],i:number)=>{const j=(i+1)%p.length,dx=p[j][0]-p[i][0],dz=p[j][1]-p[i][1],l=hypot(dx,dz)||1;return {l,N:[dz/l,0,-dx/l],at:(t:number,v:number,out=0)=>[p[i][0]+dx*t+dz/l*out,y+h+v,p[i][1]+dz*t-dx/l*out]}}
 const wall=(p:number[][],i:number,t0:number,t1:number,v0:number,v1:number,col:T.Color,out=0,layer=render)=>{const e=side(p,i);face(put,[e.at(t1,v0,out),e.at(t0,v0,out),e.at(t0,v1,out),e.at(t1,v1,out)],e.N,col,layer)}
 const sound=(p:number[][])=>o.every((_,i)=>{const j=(i+1)%n;return (o[j][0]-o[i][0])*(p[j][0]-p[i][0])+(o[j][1]-o[i][1])*(p[j][1]-p[i][1])>=-1e-6})
 let top=h
 // The flat of the owner, set back behind a terrace, with a thin roof that stands over its glass.
 if(r.area>230&&min(long,wide)>11.5&&q(1)<(r.tower?.45:.72)){
  const back=2.3+1.2*q(2),p=ring(back),over=ring(back-1.1);if(sound(p)&&sound(over)){
   const H=2.9;for(let i=0;i<n;i++){const e=side(p,i);if(e.l<.6)continue;put([e.at(1,-.2),e.at(0,-.2),e.at(0,H),e.at(1,H)],e.N,[[e.l,0],[0,0],[0,H],[e.l,H]],e.l,H,q(3)<.6?3:front.glass,r.layer,tone(tint,.9),aloft,H)
    wall(over,i,0,1,H,H+.24,trim);const f=side(over,i);face(put,[f.at(0,H),f.at(1,H),e.at(1,H),e.at(0,H)],[0,-1,0],tone(trim,.45))}
   r.lid(over,H+.24,9,tone(trim,.8));top=h+H+.24}
 }
 // A rail along the edge. The towers wear theirs like a crown.
 if(near||r.tower){const crown=r.tower&&q(4)<.7,p=ring(crown?.05:.22),H=crown?2.5:1.05,step=crown?2.8:2.1;for(let i=0;i<n;i++){const e=side(p,i);if(e.l<.4)continue
  for(const v of crown?[1.25,H]:[.55,H])wall(p,i,0,1,v-(crown?.05:.022),v+(crown?.05:.022),metal)
  const m=max(1,Math.round(e.l/step));for(let k=0;k<m;k++){const t=k/m,d=(crown?.05:.022)/e.l;wall(p,i,max(0,t-d),t+d,0,H,tone(metal,.9))}}}
 // Hedges and trees in pots along the terrace.
 if(near)for(let i=0;i<n;i++){const p=ring(.62),e=side(p,i);if(e.l<4||q(5,i)>.62)continue;const m=Math.round(e.l/.7);let was=.5,grown=q(6,i)<.5
  for(let k=0;k<m;k++){if(q(7,i,floor(k/5))<.38){was=.35;continue}const nextH=.45+(grown?1.2:.55)*q(8,i,k);const A=e.at(k/m,0),B=e.at((k+1)/m,0);face(put,[B,A,[A[0],A[1]+was,A[2]],[B[0],B[1]+nextH,B[2]]],e.N,green(.7+.8*q(9,i,k)),leaf);was=nextH}
  if(q(10,i)<.75)for(let k=0,z=1+floor(3*q(23,i));k<z;k++){
   // An olive or a citrus in a pot: leaves in all directions round a short stem.
   const c=e.at(q(11,i,k),.9+.5*q(12,i,k),-.1-.9*q(24,i,k)),R=.45+.45*q(13,i,k),hue=green(.8+.6*q(14,i,k));r.box(c[0],c[2],.30,.30,y+h-.1,y+h+.42,new T.Color(.17,.08,.05),render,plain)
   for(let j=0;j<16;j++){const a=2*PI*q(15,i,k,j),v=q(16,i,k,j)*2-1,s=R*(.45+.55*q(17,i,k,j)),m=Math.sqrt(1-v*v),o=[c[0]+s*m*cos(a),c[1]+s*v*.9,c[2]+s*m*sin(a)],g=.16+.22*q(25,j,k),t=q(26,j,i)*PI,T1=[e.N[2]*cos(t)*g,sin(t)*g,-e.N[0]*cos(t)*g],T2=[-e.N[2]*sin(t)*g*.7,cos(t)*g*.7,e.N[0]*sin(t)*g*.7];face(put,[[o[0]-T1[0],o[1]-T1[1],o[2]-T1[2]],[o[0]+T2[0],o[1]+T2[1],o[2]+T2[2]],[o[0]+T1[0],o[1]+T1[1],o[2]+T1[2]],[o[0]-T2[0],o[1]-T2[1],o[2]-T2[2]]],e.N,tone(hue,(.65+.6*(v*.5+.5))*(.8+.4*q(27,j))),leaf)}}}
 // A frame of white posts over a part of the terrace, half of them with cloth on it.
 for(let i=0;i<n;i++){const p=ring(.7),e=side(p,i);if(e.l<9||q(18,i)>.5||!near)continue
  const len=min(e.l-2,4+7*q(19,i)),t0=.1+(1-len/e.l-.15)*q(20,i),t1=t0+len/e.l,m=max(2,Math.round(len/2.6)),H=2.45+.25*q(21,i),white=tone(trim,1.02),cloth=q(22,i)
  wall(p,i,t0,t1,H,H+.13,white);wall(p,i,t0,t1,H,H+.13,tone(white,.8),-2.4)
  for(let k=0;k<=m;k++){const t=t0+(t1-t0)*k/m,d=.055/e.l;wall(p,i,t-d,t+d,0,H,white);wall(p,i,t-d,t+d,0,H,tone(white,.75),-2.4);const A=e.at(t,H,0),B=e.at(t,H,-2.4),x=[(p[(i+1)%n][0]-p[i][0])/e.l,0,(p[(i+1)%n][1]-p[i][1])/e.l];for(const g of [-1,1])face(put,[A,B,[B[0],B[1]+.12,B[2]],[A[0],A[1]+.12,A[2]]],x.map(v=>v*g),white)}
  if(cloth<.5){const sag=.10,Q=[e.at(t0,H+.13,.25),e.at(t1,H+.13-sag,.25),e.at(t1,H+.16,-2.5),e.at(t0,H+.16+sag,-2.5)],col=cloth<.3?new T.Color(.62,.60,.55):new T.Color(.44,.40,.32);face(put,Q,[0,1,0],col);face(put,Q,[0,-1,0],tone(col,.6))}}
 // Lift, stairs and plant, chimneys in a row, and aerials.
 const spot=(i:number,j:number)=>{const [x,z]=r.at(r.lo[0]+long*(.18+.64*q(i,j)),r.lo[1]+wide*(.28+.44*q(i+1,j)));return r.within(x,z)?[x,z] as const:undefined}
 const lift=r.area>150?spot(30,0):undefined;if(lift)r.cabin(lift[0],lift[1],3+2.4*q(32),2.6+1.6*q(33),y+top-.3,y+top+1.9+1.3*q(34),tone(tint,.80),r.layer)
 for(let k=0,m=floor(1+3.4*q(35));k<m;k++){const p=spot(36,k);if(p)r.box(p[0],p[1],.5+.5*q(38,k),.5+.3*q(39,k),y+top-.3,y+top+.8+.9*q(40,k),k%3?tone(tint,.72):new T.Color(.20,.085,.045),render,-3)}
 if(near)for(let k=0,m=floor(3*q(41));k<m;k++){const p=spot(42,k);if(p)r.box(p[0],p[1],1.1,.8,y+top-.2,y+top+.95,new T.Color(.36,.37,.37),6,plain)}
 for(let k=0,m=near?1+floor(2.6*q(44)):r.tower?1:0;k<m;k++){const p=spot(45,k);if(!p)continue;const H=2.2+3.2*q(47,k)+(r.tower&&k===0?3:0),g=.03+(near?0:.03);r.box(p[0],p[1],g*2,g*2,y+top-.2,y+top+H,metal,render,plain)
  for(let j=0,z=2+floor(3*q(48,k));near&&j<z;j++)r.box(p[0],p[1],.9-.12*j,.035,y+top+H-.35-j*.32,y+top+H-.31-j*.32,metal,render,plain)}
}
