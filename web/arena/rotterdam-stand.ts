// The stand in the Kralingse Bos: a wall of white brick, eight rows of grey seats that fold up, a white box in the middle of them,
// the terrace with its hand rail of red wood, black columns, a long balcony before rooms of glass, and over it all a flat roof
// that eleven bays of glued timber carry out to the first row. Heights were taken from the photographs, see rotterdam-plan.ts.
import type {Body,P3} from './body'
import {Face} from './joinery'
import type {Cloths} from './rotterdam-cloth'
import {stand} from './rotterdam-plan'
import type {Stage} from './real/stage'
import {Tiers,alu,black,galv} from './real/tiers'
import {glazing,pane as room} from '../glazing'
import {group} from '../mesh'
import {paint} from './surfaces'
import {strolls} from './real/passing'

const {PI,abs,asin,floor,hypot,max,min,round}=Math
const BRICK=0xf0ede6,SEAT=0xa3a8ab,PINE=0xc49c7c,BEAM=0xc99668,NIGHT=0x333d44
export const levels={walk:1.28,first:1.72,rise:.335,tread:.82,rows:8,terrace:4.45,balcony:8.86,eave:13.55} as const
const {walk:W,first:Y0,rise,tread,rows,terrace:F,balcony:U,eave:R}=levels
const bay=7.04,half=38.7,back=-20.7
// The side of the house: rough boards upright, each with the grey of its own tree, black in the joints, on a foot of concrete that the
// rain has splashed. A steel door for the caterers with a lamp over it, a pipe from the gutter, a grille of the kitchen, and what leans there in a show week.
function cladding(b:Body,x:number,s:number,U:number,R:number,r:()=>number){
 const f=new Face(b,x,0,(back-12.6)/2,s*PI/2),D=(-12.6-back)/2,m=paint('timber',0x596167),top=R+.06,zinc=paint('zinc',0x9ea4a5),A=-1.5,B=-.45,w=.142
 for(let u=-D+.01;u<D-w;u+=w){const cut=2.4+(top-4)*r();for(const [v0,v1] of [[.42,cut],[cut+.006,top]] as const){const over=u+w>A&&u<B,from=over?max(2.32,v0):v0;if(v1<=from)continue;const k=(.74+.50*r())*(r()<.07?.72:1);b.hue=[k,k*(.98+.04*r()),k*(.97+.06*r())];f.box(m,u,u+w-.012,from,v1,.004,.022+.006*r(),'kb')}}b.hue=undefined
 f.box(paint('concrete',0x9d9a92),-D,D,0,.42,0,.05,'k');for(let i=0;i<20;i++){const u=-D+.2+(2*D-1.2)*r(),k=.80+.14*r();b.hue=[k,k*.98,k*.92];f.box(paint('concrete',0xa59f8e),u,u+.3+.7*r(),.05,.14+.16*r(),.05,.054,'klrb')}b.hue=undefined
 f.box(paint('steel',0x3b4348),A-.06,B+.06,.06,2.30,0,.045,'k');f.box(paint('steel',0x6b767b),A,B,.08,2.22,.045,.065,'k');f.box(zinc,B-.16,B-.12,1.0,1.18,.065,.11,'k');f.box(paint('steel',0x2f3436),A+.2,A+.62,2.46,2.58,0,.24,'k');b.hue=[3.4,3.1,2.4];f.box(paint('fibre',0xffffff),A+.23,A+.59,2.445,2.462,.03,.21,'t');b.hue=undefined
 f.box(paint('concrete',0xa8a59c),A-.15,B+.15,0,.08,.05,.95,'kb')
 b.pipe(zinc,[f.at(D-.35,top,.10),f.at(D-.35,.35,.10),f.at(D-.35,.14,.24)],.05,8);for(const v of [1.2,3.4,5.6,7.6,9.8,12])if(v<top)f.box(zinc,D-.43,D-.27,v-.02,v+.02,.02,.16,'k')
 f.box(zinc,1.0,1.9,U-1.4,U-.8,.02,.09,'k');for(let i=0;i<7;i++)f.box(paint('steel',0x50585b),1.05,1.85,U-1.36+.08*i,U-1.325+.08*i,.09,.10,'k');f.box(paint('fibre',0xb7bbb8),.35,.80,1.15,1.85,.02,.20,'k');b.pipe(paint('fibre',0x8d9393),[f.at(.58,1.85,.06),f.at(.58,top,.06)],.02,5)
 // Poles that were not needed today on two trestles, and gas for the kitchen behind its bars.
 for(const u of [1.0,3.2]){for(const [a,c] of [[.35,.62],[.89,.62]] as const)b.bar(paint('timber',0xa98c62),f.at(u,0,a),f.at(u,.52,c),.05,.05);b.bar(paint('timber',0xa98c62),f.at(u,.52,.30),f.at(u,.52,.98),.06,.05)}
 for(let i=0;i<9;i++){const row=i<5?0:1,o=.40+.115*(i-row*5)+row*.06,v=.60+row*.092,e=.06*(r()-.5),c=[0x1f3b74,0xe06a1b,0x1d6a45,0xb8262b,0xe0b21c][floor(5*r())];for(let j=0;j<7;j++)b.pipe(paint('sheet',j%2?c:0xf1efe8),[f.at(.35+e+.52*j,v,o),f.at(.35+e+.52*(j+1),v,o)],.049,7,.049,j===0||j===6)}
 for(let i=0;i<3;i++){const p=f.at(-3.1+.34*i,0,.32);b.turn(paint('steel',i===1?0x3f6d8a:0x6f7a55),p[0],p[2],[[.14,.02],[.15,.06],[.15,1.02],[.12,1.12],[.05,1.17],[.05,1.27],[0,1.27]],12)}for(let u=-3.45;u<-2.05;u+=.115)f.box(zinc,u,u+.012,.05,1.6,.58,.592,'k');for(const v of [.08,.85,1.58])f.box(zinc,-3.46,-2.06,v-.015,v+.015,.575,.60,'')
}
export function grandstand(stage:Stage,cloth:Cloths){
 const L=hypot(stand.x0-stand.x1,stand.z0-stand.z1),t=new Tiers(stage,{x:(stand.x0+stand.x1)/2,z:(stand.z0+stand.z1)/2,yaw:PI-asin((stand.z0-stand.z1)/L)},17),{b,low,r}=t
 const white=paint('render',BRICK),joint=paint('render',0xcfcbc1),dark=paint('steel',NIGHT),boards=paint('timber',0x2a3033),concrete=paint('concrete',0xbdb9af),soffit=paint('sheet',0x4b5054),tint=(k:number)=>{b.hue=[k,k*.995,k*.98]},hang=(p:P3,q:P3,h:number,what:string,u0=0)=>{const a=t.world(p),e=t.world(q);cloth.quad(a,e,[e[0],e[1]+h,e[2]],[a[0],a[1]+h,a[2]],what,u0)}
 const X0=-33.4,X1=31.8,aisles=[-20.5,-4.25,4.25,20.5] as const,Z=(j:number)=>-1.55-j*tread,Zb=Z(rows)
 // People come and go along the walk in front of the first row.
 {const way=([X0+1.2,-14,0,14,X1-1.2]).map(x=>{const [a,,c]=t.world([x,W,-.92]);return [a,c] as const});strolls(stage.sc,[{way,y:W+.01,n:9,wide:.36}],{low,seed:1948})}
 // ---- the wall at the foot, laid in courses and painted every other spring, and the walk on top of it
 for(let x=X0;x<X1-.1;){const w=min(X1-x,low?22:5.4),k=.95+.07*r();tint(k);b.quad(white,[x,0,0],[x+w,0,0],[x+w,W,0],[x,W,0],[1,0,0]);x+=w}
 // Splashes of wet sand dry on its foot.
 if(!low)for(let x=X0;x<X1;x+=1.1+2.2*r()){const w=min(.5+1.6*r(),X1-x),h=.12+.26*r();tint(.70+.12*r());b.quad(paint('render',0xd9cbb0),[x,0,.012],[x+w,0,.012],[x+w*.8,h,.012],[x+w*.15,h*.8,.012],[1,0,0])}b.hue=undefined
 b.slab(concrete,(X0+X1)/2,W+.02,-.09,X1-X0,.07,.24,'b',[1,0,0]);b.quad(concrete,[X0,W,-.2],[X1,W,-.2],[X1,W,Z(0)],[X0,W,Z(0)],[1,0,0]);b.quad(paint('concrete',0xa8a49a),[X0,W,Z(0)],[X1,W,Z(0)],[X1,Y0,Z(0)],[X0,Y0,Z(0)],[1,0,0])
 // Flat black bars, a hand apart, in frames of two metres and a half.
 const rail=(p:P3,q:P3,h:number,gap=.115)=>{const l=hypot(q[0]-p[0],q[2]-p[2]),n=max(1,round(l/2.35)),at=(s:number,y:number):P3=>[p[0]+(q[0]-p[0])*s,p[1]+y,p[2]+(q[2]-p[2])*s],dx=(q[0]-p[0])/l,dz=(q[2]-p[2])/l;b.bar(dark,at(0,h),at(1,h),.055,.035);b.bar(dark,at(0,.10),at(1,.10),.04,.02,false);for(let i=0;i<=n;i++)b.bar(dark,at(i/n,0),at(i/n,h),.05,.05,false)
  if(low){const m=round(l/.62);for(let i=0;i<m;i++){const o=at((i+.5)/m,0);b.leaf(dark,[o[0]-dx*.12,o[1]+.1,o[2]-dz*.12],[o[0]+dx*.12,o[1]+.1,o[2]+dz*.12],[o[0]+dx*.12,o[1]+h,o[2]+dz*.12],[o[0]-dx*.12,o[1]+h,o[2]-dz*.12],[0,1,0])}return}
  // The bars stand on edge: from the front one looks between them, from the side they close to a black wall.
  const m=round(l/gap);for(let i=1;i<m;i++){const o=at(i/m,0);for(const [x,z] of [[dx*.007,dz*.007],[-dz*.032,dx*.032]])b.leaf(dark,[o[0]-x,o[1]+.10,o[2]-z],[o[0]+x,o[1]+.10,o[2]+z],[o[0]+x,o[1]+h,o[2]+z],[o[0]-x,o[1]+h,o[2]-z],[0,1,0])}}
 rail([X0+.05,W+.04,-.09],[X1-.05,W+.04,-.09],1.2)
 // ---- the seats. The white box takes the place of four rows in the middle.
 const BX=3.52,BJ=4;t.rows({edges:[X0,...aisles,X1],aisle:1.15,gap:low?1.04:.52,tier:{z:Z(0),y:Y0,rows,tread,rise},cuts:[{x0:-BX,x1:BX,from:BJ,to:rows-1}],colour:(x,j)=>(floor(x*1.9)*5+j*11)%23===0?0xb4b8ba:SEAT,shell:true,full:(x,j)=>j<1?.86:.94,hoops:0,ends:false,deck:0xbab6ac})
 for(const x of aisles)if(!low)for(let j=1;j<rows-1;j+=1)t.hoop(x+(abs(x)<5?(x<0?-.45:.45):0),Y0+j*rise,Z(j)-.12,Y0+(j+1)*rise,Z(j+1)-.08)
 {const z=Z(BJ)+.02,y=Y0+rise*(BJ-1),h=F-y;tint(1);b.quad(white,[-BX,y,z],[BX,y,z],[BX,y+h,z],[-BX,y+h,z],[1,0,0]);for(const s of [-1,1])b.quad(white,...(s>0?[[BX,y,z],[BX,y,Zb],[BX,F,Zb],[BX,F,z]]:[[-BX,y,Zb],[-BX,y,z],[-BX,F,z],[-BX,F,Zb]]) as [P3,P3,P3,P3]);b.hue=undefined
  b.slab(concrete,0,F-.02,(z+Zb)/2,2*BX+.12,.10,z-Zb+.08,'b',[1,0,0]);t.guard([-BX,F+.03,z-.05],[BX,F+.03,z-.05],1.12,{bars:low?9:.12,every:1.75});for(const s of [-1,1])t.guard([s*BX,F+.03,z-.05],[s*BX,F+.03,Zb+.1],1.12,{bars:low?9:.12,every:1.7})
  // The guests of honour look out over begonias.
  for(let i=0;i<(low?4:9);i++)t.person(-3+6*(i+.5)/(low?4:9)+.2*(r()-.5),F,z-.75-.2*r(),true);for(let i=0;i<(low?2:7);i++)t.person(-3.1+6.2*r(),F,z-1.7-1.2*r(),r()<.5);b.slab(paint('fibre',0xf2f1ec),0,F+.72,z-1.35,5.6,.05,.7,'')}
 // ---- the terrace behind the last row: black panels, a hand rail of red wood in lengths of six metres, tables along it
 {const z=Zb-.06,y=Y0+rise*(rows-1),teak=paint('timber',0xa75f33);b.quad(paint('concrete',0x55565a),[-half,F,Zb-.1],[half,F,Zb-.1],[half,F,-12.6],[-half,F,-12.6],[1,0,0])
  const parts:[number,number][]=[];let a=X0;for(const x of aisles.concat() as number[]){if(x===4.25){a=x+.62;continue}parts.push([a,x-.62]);a=x+.62}parts.push([a,X1]);for(const [p,q] of parts.filter(([p,q])=>q-p>1)){const n=max(1,round((q-p)/6));for(let i=0;i<n;i++){const u=p+(q-p)*i/n+.04,v=p+(q-p)*(i+1)/n-.12,k=.86+.26*r();b.quad(dark,[u,y+.02,z],[v,y+.02,z],[v,F+.86,z],[u,F+.86,z],[1,0,0]);b.quad(dark,[v,y,z-.03],[u,y,z-.03],[u,F+.86,z-.03],[v,F+.86,z-.03]);b.hue=[k,k*.98,k*.95];b.slab(teak,(u+v)/2,F+.96,z-.04,v-u,.065,.17,'',[1,0,0]);for(const w of [u+.04,v-.04])b.slab(teak,w,F+.44,z-.04,.075,1.02,.13,'tb');b.hue=undefined}}
  for(let i=0;i<(low?16:58);i++){const x=X0+1+(X1-X0-2)*r();if(abs(x)<5||aisles.some(q=>abs(q-x)<1))continue;t.person(x,F,z-.62-.2*r(),true)}
  for(let i=0;i<(low?7:17);i++){const x=X0+2.5+3.75*i*(low?2.3:1);if(x>X1-1||abs(x)<5)continue;b.slab(paint('fibre',0x2a2624),x,F+.73,z-.55,1.7,.05,.62,'');b.slab(dark,x,F+.36,z-.55,.08,.7,.08,'tb')}
  for(let i=0;i<(low?10:46);i++){const x=X0+1+(X1-X0-2)*r();if(abs(x)>5)t.person(x,F,z-1.5-2.3*r(),r()<.22)}}
 // Behind the panes lie the rooms of the house, with the wood and the pale tents of the far side mirrored in them.
 const rooms=group(t.root)
 // ---- the wall of the first floor: rooms of glass on the west, the open hall behind the box, white brick with slits of black glass on the east
 {const z=-12.6,pane=paint('glass',0x2b373d),top=U-.76,glaze=(p:number,q:number)=>{const n=max(1,round((q-p)/1.6));for(let i=0;i<n;i++){const u=p+(q-p)*i/n,v=p+(q-p)*(i+1)/n;room(rooms,0x5d747c,(u+v)/2,(F+top)/2+.01,z-.03,v-u-.08,top-F-.22,.02);b.slab(dark,u,(F+top)/2,z+.03,.09,top-F,.1,'tb')}b.slab(dark,(p+q)/2,F+2.55,z+.03,q-p,.07,.08,'lr',[1,0,0])}
  const wall=(p:number,q:number)=>{tint(2.75+.10*r());b.quad(white,[p,F,z],[q,F,z],[q,top,z],[p,top,z],[1,0,0]);b.hue=undefined}
  for(const [p,q] of [[-37,-31.2],[-29.6,-24],[-22.6,-17],[-15.8,-10.8],[-9.6,-5.4]] as const)glaze(p,q);for(const [p,q] of [[-31.2,-29.6],[-24,-22.6],[-17,-15.8],[-10.8,-9.6],[-5.4,-3.3]] as const)wall(p,q);b.quad(paint('render',0x14181a),[-3.3,F,z-2.6],[3.3,F,z-2.6],[3.3,top,z-2.6],[-3.3,top,z-2.6]);for(const s of [-1,1])b.quad(white,...(s<0?[[-3.3,F,z],[-3.3,F,z-2.6],[-3.3,top,z-2.6],[-3.3,top,z]]:[[3.3,F,z-2.6],[3.3,F,z],[3.3,top,z],[3.3,top,z-2.6]]) as [P3,P3,P3,P3])
  b.slab(galv(),-1.4,(F+top)/2-.2,z-2.2,.12,3.4,.3,'');b.slab(galv(),1.2,(F+top)/2-.2,z-2.2,.12,3.4,.3,'')
  const slits=[8.6,10.0,11.3,13.6,15.0,16.3,19.4,20.8,22.1,24.4,25.8,27.1,29.6,31.0,32.4];let p=3.3;for(const s of slits){wall(p,s-.20);{const lit=r()<.55,q=.7+.9*r();b.hue=lit?[21*q,11.5*q,6.6*q]:[6.2*q,4.6*q,4.1*q]}b.quad(pane,[s-.20,F+.05,z-.12],[s+.20,F+.05,z-.12],[s+.20,top,z-.12],[s-.20,top,z-.12],[0,1,0]);b.hue=undefined;for(const q of [-1,1])b.quad(dark,...(q<0?[[s-.20,F,z],[s-.20,F,z-.12],[s-.20,top,z-.12],[s-.20,top,z]]:[[s+.20,F,z-.12],[s+.20,F,z],[s+.20,top,z],[s+.20,top,z-.12]]) as [P3,P3,P3,P3]);p=s+.20}wall(p,half)}
 // ---- black columns, the balcony on them with a pale edge of steel, and the rooms behind it
 const N=round(2*half/bay),X=(i:number)=>-bay*N/2+bay*i
 for(let i=0;i<=N;i++){b.pipe(dark,[[X(i),F,-10.5],[X(i),U-.7,-10.5]],.15,low?6:12);b.pipe(dark,[[X(i),U,-10.9],[X(i),R+.2,-10.9]],.12,low?5:10)}
 b.quad(soffit,[-half,U-.72,-12.6],[half,U-.72,-12.6],[half,U-.72,-8.7],[-half,U-.72,-8.7],[1,0,0]);if(!low)for(let z=-12.4;z<-8.8;z+=.32)b.slab(soffit,0,U-.74,z,2*half,.045,.10,'tlr',[1,0,0])
 // Small round lamps between the slats, one in twelve of them out.
 if(!low){for(let x=-half+1.1;x<half-.6;x+=2.35)for(const z of [-9.4,-11.1]){const out_=r()<.08,X=x+(z<-10?1.1:0);b.hue=out_?[.35,.35,.36]:[11,9.6,7.4];b.turn(white,X,z,[[0,U-.775],[.085,U-.772],[.095,U-.75]],10);b.hue=undefined}}
 b.quad(paint('zinc',0x9aa1a5),[-half,U-.74,-8.68],[half,U-.74,-8.68],[half,U-.20,-8.68],[-half,U-.20,-8.68],[1,0,0]);b.slab(dark,0,U-.10,-8.72,2*half,.22,.14,'k',[1,0,0]);b.quad(paint('timber',0x5b5650),[-half,U,-8.7],[half,U,-8.7],[half,U,-11.4],[-half,U,-11.4],[1,0,0])
 rail([-half+.05,U,-8.72],[half-.05,U,-8.72],1.16,.105);for(const s of [-1,1])rail([s*(half-.04),U,-8.76],[s*(half-.04),U,-11.3],1.16)
 // One looks between the bars at those who sit up there. Only the first bay on the left has the name of the house on it.
 hang([-half+.6,U-.02,-8.64],[-half+7.0,U-.02,-8.64],1.0,'terrace',0)
 if(!low)for(let x=-half+1.4;x<half-1;x+=2.35)b.slab(paint('fibre',0xe9ecec),x,U-.77,-9.9+(floor(x)%2?1.2:-.5),.16,.05,.16,'t')
 {const z=-11.4,y1=U+3.5;for(let i=0;i<N;i++){const p=X(i)+.12,q=X(i+1)-.12,cut=[0,.265,.5,.735,1];for(let k=0;k<4;k++){const u=p+(q-p)*cut[k],v=p+(q-p)*cut[k+1];room(rooms,0x5d747c,(u+v)/2,(U+.06+y1)/2,z-.03,v-u-.1,y1-U-.06,.02);b.slab(dark,u,U+1.75,z+.04,k?.08:.2,3.5,.1,'tb')
     // Curtains hang behind the outer panes, drawn a little or not at all.
     if((k===0||k===3)&&r()<.7&&!low){const c=paint('canvas',0x8f8878),m=5;for(let j=0;j<m;j++){const w0=u+.1+(v-u-.2)*j/m*(.6+.3*r());tint(.55+.3*(j%2));b.quad(c,[w0,U+.1,z+.012],[w0+.20,U+.1,z+.012],[w0+.20,y1-.06,z+.012],[w0,y1-.06,z+.012],[0,1,0])}b.hue=undefined}}
   b.slab(dark,(p+q)/2,U+2.72,z+.04,q-p,.08,.09,'lr',[1,0,0]);b.slab(dark,(p+q)/2,y1+.03,z+.05,q-p,.12,.12,'lr',[1,0,0])
   // Boards stained nearly black run from there up to the roof.
   const n=low?2:7,h=(R+.15-y1-.06)/n;b.quad(paint('render',0x101214),[p-.14,y1,z-.03],[q+.14,y1,z-.03],[q+.14,R+.2,z-.03],[p-.14,R+.2,z-.03],[1,0,0]);for(let j=0;j<n;j++){tint(.72+.5*r());b.quad(boards,[p-.12,y1+.06+h*j+.008,z+.02],[q+.12,y1+.06+h*j+.008,z+.02],[q+.12,y1+.06+h*(j+1)-.008,z+.02],[p-.12,y1+.06+h*(j+1)-.008,z+.02],[1,0,0])}b.hue=undefined}
  for(let i=0;i<(low?34:130);i++){const x=-half+.8+(2*half-1.6)*r();t.person(x,U,-8.72-.42-(r()<.72?.25*r():1.6*r()),r()<.25)}
  for(let i=0;i<(low?5:16);i++){const x=-half+3+(2*half-6)*(i+.5)/(low?5:16);b.slab(paint('fibre',0xf0efea),x,U+1.0,-9.35,.7,.04,.6,'');b.slab(dark,x,U+.5,-9.35,.06,1,.06,'tb')}
 }
 // ---- the roof: pine boards underneath, a beam over every column that grows thinner towards its cut end, a pale edge, black felt
 {const z0=back,z1=-1.6,pine=paint('timber',PINE),beam=paint('timber',BEAM),rake=(z:number)=>R+.012*(z1-z)
  const strips=low?3:50;for(let i=0;i<N;i++)for(let j=0;j<strips;j++){const a=z1-.12+(-11.3-z1)*j/strips,c=z1-.12+(-11.3-z1)*(j+1)/strips,parts=low?[0,1]:[0,.22+.5*r(),1];
   // No board is as long as a bay: where the next one was glued on, the tone changes.
   for(let q=1;q<parts.length;q++){const k=(.80+.30*r())*(r()<.10?.80:1),x0=X(i)+(X(i+1)-X(i))*parts[q-1],x1=X(i)+(X(i+1)-X(i))*parts[q];b.hue=[k,k*(.955+.055*r()),k*(.90+.15*r())];b.quad(pine,[x0,rake(c),c],[x1,rake(c),c],[x1,rake(a),a],[x0,rake(a),a],[1,0,0])}}
  // The joints between the boards.
  // They came to the site as plates of six boards: between two plates one sees a dark gap, between two boards hardly a line.
  b.hue=undefined;if(!low){const w=(-11.3-z1)/50;for(let j=1;j<50;j++){const z=z1-.12+w*j,wide=j%6===4;b.slab(paint('render',wide?0x2a1a0e:0x8a6845),0,rake(z)-.001,z,2*half,.004,wide?.013:.005,'tlrkf',[1,0,0])}}
  // Spruce from the sawmill has knots, some no larger than a coin, dark and with a paler ring, and they come in rows where a whorl of branches was.
  if(!low)for(let i=0;i<4300;i++){const x=-half+2*half*r(),z=-11.1+.186*(floor(r()*50)+.18+.64*r()),y=rake(z)-.004,w=.009+.017*r()*r()+.004*r(),l=w*(1.1+.7*r()),k=.55+.95*r();b.hue=[k,k*.92,k*.86];const m=paint('render',0x55351e),p=.42;b.quad(m,[x-l,y,z+w*p],[x-l,y,z-w*p],[x+l,y,z-w*p],[x+l,y,z+w*p]);b.quad(m,[x-l*p,y-.0005,z+w],[x-l*p,y-.0005,z-w],[x+l*p,y-.0005,z-w],[x+l*p,y-.0005,z+w])}
  b.hue=undefined
  for(let i=0;i<=N;i++){const x=min(half-.14,max(-half+.14,X(i))),k=.88+.22*r(),P=(z:number,d:number,s:number):P3=>[x+s*.12,rake(z)-d,z],cut:[number,number][]=[[-11.35,1.22],[-7.4,1.06],[-4.4,.72],[-2.35,.40]];b.hue=[k,k*.98,k*.94];for(let j=1;j<cut.length;j++){const [za,da]=cut[j-1],[ze,de]=cut[j];if(low){b.quad(beam,P(ze,de,1),P(za,da,1),P(za,0,1),P(ze,0,1),[0,0,1]);b.quad(beam,P(za,da,-1),P(ze,de,-1),P(ze,0,-1),P(za,0,-1),[0,0,1])}b.quad(beam,P(za,da,-1),P(za,da,1),P(ze,de,1),P(ze,de,-1),[0,0,1])}b.quad(beam,P(-2.35,.40,-1),P(-2.35,.40,1),P(-2.12,0,1),P(-2.12,0,-1));
   // Every beam is glued from boards laid flat on each other, and each board has the tone of its own tree. A thin line of glue between them.
   const reach=(d:number)=>{for(let j=1;j<cut.length;j++){const [za,da]=cut[j-1],[ze,de]=cut[j];if(d>=de&&d<=da)return za+(ze-za)*(da-d)/(da-de)}return d>1.22?-11.35:-2.35+.23*(1-d/.40)}
   if(!low)for(const s of [-1,1])for(let j=0;j<14;j++){const d0=1.22*j/14,d1=1.22*(j+1)/14,e0=reach(d0),e1=reach(d1),m=-11.35+(e1+11.35)*(.2+.6*r());for(const [a0,a1,c0,c1] of [[-11.35,-11.35,m,m],[m,m,e0,e1]]){const q=k*(.86+.24*r());b.hue=[q,q*(.95+.05*r()),q*(.90+.10*r())];const A=P(a1,d1,s),B=P(c1,d1,s),C=P(c0,d0,s),D=P(a0,d0,s);if(s>0)b.quad(beam,B,A,D,C,[0,0,1]);else b.quad(beam,A,B,C,D,[0,0,1])}
    if(j){b.hue=undefined;const g=P(-11.3,d0+.0025,s*1.006),h=P(e0-.03,d0+.0025,s*1.006),g2=P(-11.3,d0-.0025,s*1.006),h2=P(e0-.03,d0-.0025,s*1.006);if(s>0)b.quad(paint('render',0x7c5f42),h,g,g2,h2,[0,0,1]);else b.quad(paint('render',0x7c5f42),g,h,h2,g2,[0,0,1])}}
   b.hue=undefined
   // The cables run in a white channel along the foot of every second beam, and at its end sits the steel eye for the banners.
   if(!low&&i%2&&i<N){for(let j=1;j<cut.length;j++){const [za,da]=cut[j-1],[ze,de]=cut[j],q=j===cut.length-1?-.25:0;b.bar(paint('zinc',0xe3e1da),P(za,da-.045,1.26),P(ze+q,de-.045,1.26),.05,.075,j===cut.length-1)}b.bar(galv(),P(-2.62,.02,1.15),P(-2.62,.56,1.15),.05,.012);b.pipe(galv(),[P(-2.62,.56,1.15),P(-2.62,.66,1.0),P(-2.62,.60,.4)],.012,4)}
   // Glued beams of the same wood have their knots on both sides.
   if(!low)for(let j=0;j<64;j++){const t=j%2?1:-1,z=-11.2+8.6*r(),at=cut.findIndex(q=>q[0]>=z),[za,da]=cut[at-1],[ze,de]=cut[at],deep=da+(de-da)*(z-za)/(ze-za),w=.012+.017*r(),l=w*(1.2+.8*r()),y=rake(z)-.05-(deep-.10)*r(),c=.6+.7*r(),X_=x+t*.1215,p=.42,m=paint('render',0x55351e),face=(l:number,w:number,o:number)=>{const c4:P3[]=[[X_+t*o,y-w,z+l],[X_+t*o,y-w,z-l],[X_+t*o,y+w,z-l],[X_+t*o,y+w,z+l]];b.quad(m,...(t>0?c4:c4.reverse()) as [P3,P3,P3,P3])};b.hue=[c,c*.92,c*.86];face(l,w*p,0);face(l*p,w,.0005)}
   b.hue=undefined}
  // The edge: a gutter of pale metal and the black rim of the felt over it.
  b.quad(paint('zinc',0xdfe2e3),[-half,R-.03,z1],[half,R-.03,z1],[half,R+.30,z1],[-half,R+.30,z1],[1,0,0]);b.quad(paint('zinc',0xc8cccd),[-half,R-.03,z1-.13],[half,R-.03,z1-.13],[half,R-.03,z1],[-half,R-.03,z1],[1,0,0]);b.slab(dark,0,R+.36,z1-.02,2*half+.06,.12,.12,'k',[1,0,0])
  const felt=paint('render',0x33373a);b.quad(felt,[-half,R+.40,z1],[half,R+.40,z1],[half,R+.62,z0],[-half,R+.62,z0],[1,0,0]);for(const s of [-1,1]){const A:P3=[s*half,R-.03,z1],B_:P3=[s*half,R+.2,z0],C_:P3=[s*half,R+.64,z0],D_:P3=[s*half,R+.40,z1];b.quad(paint('zinc',0xd6dadb),...(s>0?[A,B_,C_,D_]:[B_,A,D_,C_]) as [P3,P3,P3,P3])}
  if(!low)for(const [x,z,w] of [[-29,-9,1.3],[-22,-16,.5],[-9,-8,.5],[-3,-14,.5],[6,-7.5,.9],[14,-15,.5],[26,-9,.5],[33,-13,1.3]] as const)b.slab(paint('zinc',0xd9dcdc),x,R+.75,z,w,.5,w,'b')
  // Floodlights for the winter lessons, dark, their glass clouded, and a grey loudspeaker by every other one.
  for(let i=0;i<N;i++)for(const [dx,z,k] of [[.16,-2.6,0],[.30,-6.1,2]] as const){if(k&&(low||i%3===1))continue;const x=X(i)+bay*dx,y=rake(z);b.pipe(galv(),[[x,y,z],[x,y-.22,z]],.016,low?3:4);b.slab(paint('steel',0x34383a),x,y-.27,z,.40,.10,.31,'');b.slab(paint('fibre',0xc9ccca),x,y-.325,z,.33,.012,.24,'t')
   if(!k&&i%2){const u=x+.55,v=z+.42,g=paint('render',0xa7a69f);b.pipe(galv(),[[u,y,v],[u,y-.14,v]],.014,low?3:4);b.pipe(g,[[u,y-.27,v-.17],[u,y-.27,v+.13]],.135,low?6:14,.135,true);b.pipe(paint('canvas',0x5b5c58),[[u,y-.27,v+.128],[u,y-.27,v+.136]],.115,low?6:14,.115,true)}}
 }
 // ---- both ends: blocks of the same brick with a rounded corner on the outside, a terrace on each, cloth in its rail
 for(const s of [-1,1] as const){
  const x0=s<0?X0:X1,x1=s<0?-37.4:37.6,R_=1.7,top=F,zb=-12.6,tone=.97+.05*r(),cx=x1-s*R_;tint(tone)
  const n=low?4:9,arc=(k:number,q=R_):[number,number]=>[cx+s*q*Math.sin(PI/2*k/n),-R_+q*Math.cos(PI/2*k/n)],face=(p:readonly [number,number],q:readonly [number,number],y0:number,y1:number,m=white)=>{b.quad(m,...(s>0?[[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]]]:[[q[0],y0,q[1]],[p[0],y0,p[1]],[p[0],y1,p[1]],[q[0],y1,q[1]]]) as [P3,P3,P3,P3],[1,0,0]);
   // The joints still show through six coats of white.
   if(!low){const l=hypot(q[0]-p[0],q[1]-p[1]),nx=s*-(q[1]-p[1])/l*.004,nz=s*(q[0]-p[0])/l*.004,at=(e:readonly [number,number],y:number):P3=>[e[0]+nx,y,e[1]+nz];for(let y=.09;y<y1;y+=.0833)b.quad(joint,...(s>0?[at(p,y),at(q,y),at(q,y+.009),at(p,y+.009)]:[at(q,y),at(p,y),at(p,y+.009),at(q,y+.009)]) as [P3,P3,P3,P3])}}
  face([x0,0],[cx,0],0,top);for(let k=0;k<n;k++)face(arc(k),arc(k+1),0,top);face([x1,-R_],[x1,zb],0,top)
  // Inside, towards the seats, the brick goes up in one plane; a door leads from the walk into it.
  b.quad(white,...(s<0?[[x0,W,0],[x0,W,Zb],[x0,top,Zb],[x0,top,0]]:[[x0,W,Zb],[x0,W,0],[x0,top,0],[x0,top,Zb]]) as [P3,P3,P3,P3],[0,0,1]);b.hue=undefined
  b.quad(paint('render',0x202427),...(s<0?[[x0+.012,W,-.35],[x0+.012,W,-1.3],[x0+.012,W+2.1,-1.3],[x0+.012,W+2.1,-.35]]:[[x0-.012,W,-1.3],[x0-.012,W,-.35],[x0-.012,W+2.1,-.35],[x0-.012,W+2.1,-1.3]]) as [P3,P3,P3,P3])
  {const u=(x0+cx)/2+s*.2;b.slab(dark,u,1.55,.02,1.7,2.3,.08,'k');b.quad(paint('glass',0x3a464c),[u-.76,.48,.07],[u+.76,.48,.07],[u+.76,2.6,.07],[u-.76,2.6,.07]);b.slab(dark,u,1.55,.075,.05,2.1,.03,'k')}
  b.quad(paint('concrete',0x6d6c6a),[min(x0,cx),top+.02,0],[max(x0,cx),top+.02,0],[max(x0,cx),top+.02,zb],[min(x0,cx),top+.02,zb],[1,0,0]);b.quad(paint('concrete',0x6d6c6a),[min(cx,x1),top+.02,-R_],[max(cx,x1),top+.02,-R_],[max(cx,x1),top+.02,zb],[min(cx,x1),top+.02,zb],[1,0,0])
  const line:P3[]=[[x0,top,-.08],[cx,top,-.08]];for(let k=1;k<=n;k++){const [x,z]=arc(k,R_-.08);line.push([x,top,z])}line.push([x1-s*.08,top,zb]);for(let i=1;i<line.length;i++){const [p,q]=[line[i-1],line[i]];if(i===1||i===line.length-1)rail(p,q,1.12);else{b.bar(dark,[p[0],top+1.12,p[2]],[q[0],top+1.12,q[2]],.055,.035);b.bar(dark,[q[0],top,q[2]],[q[0],top+1.12,q[2]],.03,.03,false)}
   const e=(o:P3):P3=>{const l=hypot(o[0]-cx,o[2]+R_)||1,m=i===1?[0,.07]:i===line.length-1?[s*.07,0]:[(o[0]-cx)/l*.07,(o[2]+R_)/l*.07];return [o[0]+m[0],top+.12,o[2]+m[1]]};if(i<line.length-1||s<0)if(i>1)s>0?hang(e(p),e(q),.9,'plain'):hang(e(q),e(p),.9,'plain');else if(s>0)hang(e(p),e(q),.9,'terrace',.55);else{const [u,v]=[t.world(e(q)),t.world(e(p))];cloth.slice(u,v,[v[0],v[1]+.9,v[2]],[u[0],u[1]+.9,u[2]],'arch',.35,.65)}}
  for(let i=0;i<(low?3:9);i++){const x=x0+(x1-x0)*(.12+.7*r());t.person(x,top,-.55-.5*r()-(i>5?2*r():0),false)}
  // A camera of the television stands on each of them.
  {const x=x0+(x1-x0)*.35;b.pipe(black(),[[x,top,-1.5],[x,top+1.35,-1.5]],.05,6);b.slab(black(),x,top+1.55,-1.4,.28,.32,.72,'')}
 }
 // ---- the back and the sides are closed with the same dark boards; there are the stairs, the kitchens and the offices
 for(const s of [-1,1]){const x=s*half,q=(p:P3[])=>b.quad(boards,p[0],p[1],p[2],p[3],[0,0,1]);if(!low)cladding(b,x,s,U,R,r);const A=(z0:number,z1:number,y0:number,y1:number)=>q(s>0?[[x,y0,z1],[x,y0,z0],[x,y1,z0],[x,y1,z1]]:[[x,y0,z0],[x,y0,z1],[x,y1,z1],[x,y1,z0]]);A(back,-12.6,0,R+.1);A(-12.6,-11.4,U-.7,R+.1);b.quad(white,...(s>0?[[x-.02,F,-12.4],[x-.02,F,-12.6],[x-.02,U,-12.6],[x-.02,U,-12.4]]:[[x+.02,F,-12.6],[x+.02,F,-12.4],[x+.02,U,-12.4],[x+.02,U,-12.6]]) as [P3,P3,P3,P3])}
 b.quad(boards,[half,0,back],[-half,0,back],[-half,R+.2,back],[half,R+.2,back],[1,0,0]);b.quad(white,[-half,0,-12.62],[half,0,-12.62],[half,F,-12.62],[-half,F,-12.62],[1,0,0])
 void alu
 // Under the balcony it is always dusk, and under the roof the light comes in from the ring.
 t.shells();t.end((x,y,z,nx,ny)=>{void x;void nx;if(z>-1.7)return y>R-.2?.62:1;const deep=max(0,min(1,(-z-1.7)/9.5));if(y>U-.9&&y<R+.2)return .80-.26*deep+(ny<-.5?-.04:0);if(y>=F-.3&&z<-8)return 1-.10*min(1,(-8-z)/4.5);return y>W-.1?.86-.22*deep:.9})
 glazing(stage.sc,rooms,false,false,'Rooms of the stand',false,.10,{line:.088,far:[.15,.18,.115]});rooms.removeFromParent()
}
